// temporary: today's stored parts — which ones are clean, which crackle (run in Actions; removed before merge)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { tanakhNarration, type SpokenDay } from '../src/core/tanakhNarration';
import { allPassages, todayIndex } from '../src/core/hemshech';
import { hemshechSlug } from '../src/core/hemshechNarration';

const BASE = 'https://niflaot-assistant.niflaot.workers.dev';
const date = process.env.DATE ?? '2026-12-29';
mkdirSync('diag', { recursive: true });
let out = '';
const items: { slug: string; hs: string[] }[] = [];
const day = JSON.parse(readFileSync(`public/tanakh/${date}.json`, 'utf8')) as SpokenDay;
for (const s of ['neviim', 'ketuvim'] as const) {
  const n = await tanakhNarration(day, s, 'ru');
  if (n) items.push({ slug: `${s}-${date}`, hs: n.parts.map((p) => p.h) });
}
const { p } = allPassages()[todayIndex(date)];
const hn = await (await fetch(`https://niflaot.app/tts/ru/${hemshechSlug(p.id)}.json`)).json();
items.push({ slug: hemshechSlug(p.id), hs: hn.parts.map((x: { h: string }) => x.h) });
for (const it of items)
  for (let i = 0; i < it.hs.length; i++) {
    const r = await fetch(`${BASE}/tts/ru/${it.slug}/${it.hs[i]}.wav?c=6`); // no Origin: stored only, nothing recorded
    let line = `${it.slug} part ${i}: ${r.status}`;
    if (r.ok) {
      const buf = new Uint8Array(await r.arrayBuffer());
      const [pcm, rate] = readWav(buf);
      let steps = 0, zeros = 0, run = 0, maxAbs = 0;
      for (let k = 1; k < pcm.length; k++) {
        if (Math.abs(pcm[k] - pcm[k - 1]) > 9000) steps++;
        if (pcm[k] === 0) run++; else { if (run >= rate * 0.02) zeros++; run = 0; }
        maxAbs = Math.max(maxAbs, Math.abs(pcm[k]));
      }
      const sec = pcm.length / rate;
      line += ` rate=${rate} ${sec.toFixed(1)}s steps/s=${(steps / sec).toFixed(1)} zeroRuns=${zeros} peak=${maxAbs}`;
      if (i < 3) writeFileSync(`diag/${it.slug}-${i}.wav`, buf);
    }
    console.log(line);
    out += line + '\n';
  }
writeFileSync('diag/report.txt', out);

function readWav(file: Uint8Array): [Int16Array, number] {
  const v = new DataView(file.buffer, file.byteOffset, file.byteLength);
  let rate = 24000, o = 12;
  while (o + 8 <= file.length) {
    const id = String.fromCharCode(file[o], file[o + 1], file[o + 2], file[o + 3]);
    let size = v.getUint32(o + 4, true);
    if (id === 'fmt ') rate = v.getUint32(o + 12, true) || rate;
    else if (id === 'data') {
      if (!size || size > file.length - o - 8) size = file.length - o - 8;
      return [new Int16Array(file.slice(o + 8, o + 8 + (size & ~1)).buffer), rate];
    }
    o += 8 + size + (size % 2);
  }
  return [new Int16Array(0), rate];
}
