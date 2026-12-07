// temporary: the same part twice — freshly recorded, then from storage — and how they differ
import { readFileSync } from 'node:fs';
import { healDropouts } from '../../src/core/speech';
import { tanakhNarration, tanakhSlug, type SpokenDay } from '../../src/core/tanakhNarration';
// the worker writes a plain 44-byte header
const readWav = (b: Uint8Array): [Int16Array, number] => [new Int16Array(b.slice(44).buffer), new DataView(b.buffer).getUint32(24, true)];
const URL = 'https://niflaot-assistant.niflaot.workers.dev';
const day = process.env.DAY ?? '2026-12-08';
const d = JSON.parse(readFileSync(`public/tanakh/${day}.json`, 'utf8')) as SpokenDay;
const n = await tanakhNarration(d, 'neviim', 'ru');
const parts = n!.parts;
const pick = parts[Number(process.env.PART ?? parts.length - 1)];
const slug = tanakhSlug('neviim', day);
const get = async () => {
  const t = Date.now();
  const r = await fetch(`${URL}/tts/ru/${slug}/${pick.h}.wav?c=3&x=${t}`, { headers: { Origin: 'https://niflaot.app' } });
  if (!r.ok) throw new Error(`${r.status} ${await r.text()} ${r.headers.get('X-Error')}`);
  const b = new Uint8Array(await r.arrayBuffer());
  console.log('got', b.length, 'B in', (Date.now() - t) / 1000, 's');
  return readWav(b);
};
const stats = (name: string, pcm: Int16Array, rate: number) => {
  // edges of quiet runs ≥ 2 ms: the biggest jump into / out of them; jumps > 2000 next to a quiet sample per second
  let runs = 0, worst = 0, sharp = 0, q = -1;
  for (let i = 1; i < pcm.length; i++) {
    const quiet = Math.abs(pcm[i]) <= 3;
    if (quiet && q < 0) q = i;
    if (!quiet && q >= 0) { if (i - q >= rate * 0.002) runs++; q = -1; }
    const j = Math.abs(pcm[i] - pcm[i - 1]);
    if ((Math.abs(pcm[i]) <= 3 || Math.abs(pcm[i - 1]) <= 3) && j > 2000) sharp++;
    if (Math.abs(pcm[i]) <= 3 || Math.abs(pcm[i - 1]) <= 3) worst = Math.max(worst, j);
  }
  console.log(name, 'sec', (pcm.length / rate).toFixed(1), 'quietRuns', runs, 'sharpEdges', sharp, 'worstEdgeJump', worst);
};
console.log('part', pick.h, pick.text.length, 'chars');
const [a, rate] = await get();
const [b] = await get();
stats('first (fresh)', a, rate);
stats('second (stored)', b, rate);
const same = a.length === b.length && a.every((x, i) => x === b[i]);
const healed = healDropouts(a, rate);
const asHealed = healed.length === b.length && healed.every((x, i) => x === b[i]);
let diff = 0; for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i]) diff++;
console.log('identical', same, 'second == heal(first)', asHealed, 'samples differ', diff);
