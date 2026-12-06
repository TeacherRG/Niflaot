// temporary: what is different in the part with clicks
import { readFileSync, readdirSync } from 'node:fs';
import { dropouts } from '../../src/core/speech';
function read(f: string) {
  const b = readFileSync(f);
  let o = 12, rate = 24000, pcm = new Int16Array();
  while (o < b.length) {
    const id = b.toString('ascii', o, o + 4), n = b.readUInt32LE(o + 4);
    if (id === 'fmt ') rate = b.readUInt32LE(o + 12);
    if (id === 'data') pcm = new Int16Array(b.buffer.slice(b.byteOffset + o + 8, b.byteOffset + o + 8 + Math.min(n, b.length - o - 8)));
    o += 8 + n + (n & 1);
  }
  return { pcm, rate };
}
for (const f of readdirSync('hs-audio').filter((x) => x.endsWith('.wav')).sort()) {
  const { pcm, rate } = read(`hs-audio/${f}`);
  const sec = (i: number) => (i / rate).toFixed(2);
  // runs of quiet at several thresholds, inside speech, 2 ms .. 750 ms
  const runs = (th: number) => {
    const ev: string[] = []; let run = 0, cnt = 0;
    for (let i = 0; i < pcm.length; i++) {
      if (Math.abs(pcm[i]) <= th) run++;
      else { if (run >= rate * 0.002 && run < rate * 0.75 && i - run > rate * 0.3) { cnt++; if (ev.length < 12) ev.push(`${sec(i - run)}(${Math.round(run / rate * 1000)}ms)`); } run = 0; }
    }
    return `${cnt} ${ev.join(' ')}`;
  };
  // sample jumps: |x[i]-x[i-1]| large relative to local level
  let jumps = 0; const jev: string[] = [];
  for (let i = 2; i < pcm.length; i++) {
    const d1 = pcm[i] - pcm[i - 1], d0 = pcm[i - 1] - pcm[i - 2];
    if (Math.abs(d1 - d0) > 12000) { jumps++; if (jev.length < 12) jev.push(sec(i)); }
  }
  let peak = 0, sum = 0; for (const x of pcm) { peak = Math.max(peak, Math.abs(x)); sum += x * x; }
  console.log(`\n${f}  ${sec(pcm.length)}s rate ${rate} peak ${peak} rms ${Math.round(Math.sqrt(sum / pcm.length))}`);
  console.log(`  dropouts(check) ${dropouts(pcm, rate)}`);
  for (const th of [0, 3, 20, 60]) console.log(`  quiet<=${th}: ${runs(th)}`);
  console.log(`  jumps ${jumps} ${jev.join(' ')}`);
}
