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

// click candidates: an isolated spike of the 2nd difference, far above its neighbourhood
console.log('\n=== clicks');
for (const f of readdirSync('hs-audio').filter((x) => x.endsWith('.wav')).sort()) {
  const { pcm, rate } = read(`hs-audio/${f}`);
  const d2 = new Float32Array(pcm.length);
  for (let i = 2; i < pcm.length; i++) d2[i] = Math.abs(pcm[i] - 2 * pcm[i - 1] + pcm[i - 2]);
  const W = Math.round(rate * 0.01);
  // prefix sums for local mean of d2
  const ps = new Float64Array(pcm.length + 1);
  for (let i = 0; i < pcm.length; i++) ps[i + 1] = ps[i] + d2[i];
  const out: Record<number, string[]> = { 6: [], 10: [], 20: [] };
  const cnt: Record<number, number> = { 6: 0, 10: 0, 20: 0 };
  const last: Record<number, number> = { 6: -1e9, 10: -1e9, 20: -1e9 };
  for (let i = W; i < pcm.length - W; i++) {
    const local = (ps[i + W] - ps[i - W] - d2[i]) / (2 * W - 1);
    if (d2[i] < 2000) continue;
    for (const k of [6, 10, 20]) if (d2[i] > k * Math.max(local, 30) && i - last[k] > rate * 0.03) {
      cnt[k]++; last[k] = i;
      if (out[k].length < 25) out[k].push(`${(i / rate).toFixed(2)}[${Math.round(d2[i])}/${Math.round(local)}]`);
    }
  }
  console.log(`${f}: x6 ${cnt[6]}  x10 ${cnt[10]}  x20 ${cnt[20]}`);
  console.log(`   x10: ${out[10].join(' ')}`);
  console.log(`   x20: ${out[20].join(' ')}`);
}

console.log('\n=== unhealed holes');
for (const f of readdirSync('hs-audio').filter((x) => x.endsWith('.wav')).sort()) {
  const { pcm, rate } = read(`hs-audio/${f}`);
  const res: Record<string, number> = {}; const ev: string[] = [];
  let run = 0;
  for (let i = 0; i < pcm.length; i++) {
    if (Math.abs(pcm[i]) <= 3) { run++; continue; }
    if (run >= 2 && i - run > 10) {
      const before = Math.abs(pcm[i - run - 1]), after = Math.abs(pcm[i]);
      const edge = Math.max(before, after);
      const b = run < 48 ? 'short' : run < 480 ? 'mid' : 'long';
      if (edge > 300) { res[`${b}>300`] = (res[`${b}>300`] ?? 0) + 1; if (edge > 1500 && ev.length < 20) ev.push(`${(i / rate).toFixed(2)}:${run}smp/${edge}`); }
      res[b] = (res[b] ?? 0) + 1;
    }
    run = 0;
  }
  // also abrupt sample jumps > 6000 in one step
  let big = 0; const bev: string[] = [];
  for (let i = 1; i < pcm.length; i++) if (Math.abs(pcm[i] - pcm[i - 1]) > 9000) { big++; if (bev.length < 10) bev.push((i / rate).toFixed(3)); }
  console.log(`${f}: ${JSON.stringify(res)} step>9000: ${big} ${bev.join(' ')}`);
  console.log(`   hard edges: ${ev.join(' ')}`);
}
