# temporary: find clicks in WAV / raw files
import sys, struct, glob, numpy as np
def read(path):
    b = open(path, 'rb').read()
    if b[:4] != b'RIFF':
        return np.frombuffer(b[: len(b) // 2 * 2], '<i2').astype(np.float64), 24000, 'raw-pcm'
    o, rate, ch, bits, fmt = 12, 24000, 1, 16, 1
    info = []
    while o + 8 <= len(b):
        cid = b[o:o+4]; size = struct.unpack('<I', b[o+4:o+8])[0]
        info.append(f"{cid.decode('latin1')}:{size}")
        if cid == b'fmt ':
            fmt, ch, rate = struct.unpack('<HHI', b[o+8:o+16]); bits = struct.unpack('<H', b[o+22:o+24])[0]
        elif cid == b'data':
            if size == 0 or size > len(b) - o - 8: size = len(b) - o - 8
            x = np.frombuffer(b[o+8:o+8+size//2*2], '<i2').astype(np.float64)
            if ch > 1: x = x[: len(x)//ch*ch].reshape(-1, ch).mean(1)
            return x, rate, f"fmt={fmt} ch={ch} rate={rate} bits={bits} chunks={' '.join(info)}"
        o += 8 + size + (size % 2)
    return np.zeros(0), rate, 'no data'
for path in sorted(sum([glob.glob(p) for p in sys.argv[1:]], [])):
    x, rate, info = read(path)
    if not len(x): print(path, info); continue
    # exact zero runs >= 5 ms
    z = (x == 0).astype(np.int8); d = np.diff(np.concatenate([[0], z, [0]])); s = np.where(d == 1)[0]; e = np.where(d == -1)[0]
    runs = (e - s); zr = int(((runs >= rate*0.005)).sum()); zr20 = int(((runs >= rate*0.02)).sum())
    # click: second difference far above its local level (10 ms median) and loud in absolute terms
    d2 = np.abs(np.diff(x, 2)); w = int(rate*0.01)
    k = np.ones(w)/w; local = np.convolve(d2, k, 'same') + 1
    cand = np.where((d2 > 8*local) & (d2 > 2500))[0]
    # merge within 5 ms
    clicks = []
    for c in cand:
        if not clicks or c - clicks[-1] > rate*0.005: clicks.append(int(c))
    # jumps: sample-to-sample step > 6000 next to near-quiet (edge of a cut)
    step = np.abs(np.diff(x)); env = np.convolve(np.abs(x), np.ones(w)/w, 'same')
    cuts = np.where((step > 4000) & (env[:-1] < 600))[0]
    dur = len(x)/rate
    print(f"{path}: {dur:.1f}s {info} | zero>=5ms {zr} zero>=20ms {zr20} | clicks {len(clicks)} ({len(clicks)/dur*60:.1f}/min) at {[round(c/rate,2) for c in clicks[:12]]} | cuts {len(cuts)} | peak {int(np.abs(x).max())} dc {x.mean():.1f}")
