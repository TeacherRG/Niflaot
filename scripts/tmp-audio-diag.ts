// временная диагностика щелчков: скачивает записи «Алеф-бет» и разбирает их (удалить после)
import { alefBet } from '../src/core/alefBet';
import { partHash, dropouts } from '../src/core/speech';
import { readFileSync } from 'node:fs';
import { tanakhNarration } from '../src/core/tanakhNarration';
const BASE = (process.env.ASSISTANT_URL ?? '').replace(/\/$/, '');
function parse(b: Uint8Array) {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const tag = (o: number) => String.fromCharCode(...b.slice(o, o + 4));
  let o = 12, rate = 0, ch = 0, bits = 0, data = -1, size = 0;
  const chunks: string[] = [];
  while (o + 8 <= b.length) {
    const id = tag(o), n = v.getUint32(o + 4, true);
    chunks.push(`${id}:${n}`);
    if (id === 'fmt ') { ch = v.getUint16(o + 10, true); rate = v.getUint32(o + 12, true); bits = v.getUint16(o + 22, true); }
    if (id === 'data') { data = o + 8; size = n; break; }
    o += 8 + n + (n & 1);
  }
  return { riff: tag(0), riffSize: v.getUint32(4, true), total: b.length, rate, ch, bits, data, size, chunks };
}
const items: { name: string; url: string }[] = [];
for (const x of alefBet('ru')) items.push({ name: x.he, url: `${BASE}/tts/he/lashon-abc/${await partHash('he', x.say)}.wav?c=6` });
for (const d of ['2026-12-11', '2026-12-14']) {
  const day = JSON.parse(readFileSync(`public/tanakh/${d}.json`, 'utf8'));
  const nar = await tanakhNarration(day, 'neviim', 'ru');
  for (const p of nar!.parts.slice(0, 4)) items.push({ name: `${d} ${p.label}`, url: `${BASE}/tts/ru/neviim-${d}/${p.h}.wav?c=6` });
}
for (const x0 of items) {
  const x = { he: x0.name };
  const url = x0.url;
  const r = await fetch(url, { headers: { Origin: 'https://niflaot.app' } });
  if (!r.ok) { console.log(x.he, r.status, await r.text()); continue; }
  const b = new Uint8Array(await r.arrayBuffer());
  const w = parse(b);
  const n = Math.min(w.size, b.length - w.data) >> 1;
  const pcm = new Int16Array(b.slice(w.data, w.data + n * 2).buffer);
  let out1 = 0, outAt: string[] = [];
  for (let i = 1; i + 1 < pcm.length; i++) { const e = Math.abs(pcm[i] - (pcm[i - 1] + pcm[i + 1]) / 2); if (e > 12000) { out1++; if (outAt.length < 5) outAt.push(`${(i / w.rate).toFixed(3)}:${pcm[i - 1]},${pcm[i]},${pcm[i + 1]}`); } }
  let clip = 0, jump = 0, jumpAt = 0, sum = 0, peak = 0;
  for (let i = 0; i < pcm.length; i++) {
    const a = Math.abs(pcm[i]); if (a > peak) peak = a; if (a >= 32000) clip++; sum += pcm[i];
    if (i) { const d = Math.abs(pcm[i] - pcm[i - 1]); if (d > jump) { jump = d; jumpAt = i; } }
  }
  // isolated spikes: 1 ms frame peak > 6× the rms of 20 ms around it
  const f = Math.round(w.rate / 1000), fr = Math.floor(pcm.length / f);
  const pk: number[] = [], rm: number[] = [];
  for (let k = 0; k < fr; k++) { let p = 0, s = 0; for (let i = k * f; i < (k + 1) * f; i++) { p = Math.max(p, Math.abs(pcm[i])); s += pcm[i] ** 2; } pk.push(p); rm.push(Math.sqrt(s / f)); }
  let spikes = 0;
  for (let k = 20; k < fr - 20; k++) { let s = 0; for (const j of [...Array(20).keys()]) s += rm[k - 20 + j] ** 2 + rm[k + 1 + j] ** 2; const env = Math.sqrt(s / 40); if (pk[k] > 6 * Math.max(env, 30) && pk[k] > 400) spikes++; }
  const edge = (a: number[]) => Math.max(...a.map(Math.abs));
  console.log([x.he, r.headers.get('content-type'), r.headers.get('content-length'), `dur ${(pcm.length / w.rate).toFixed(2)}s`, `peak ${peak}`, `clip ${clip}`, `dc ${(sum / pcm.length).toFixed(1)}`, `maxjump ${jump}@${(jumpAt / w.rate).toFixed(3)}s`, `first10ms ${edge([...pcm.slice(0, f * 10)])}`, `last10ms ${edge([...pcm.slice(-f * 10)])}`, `spikes ${spikes}`, `dropouts ${dropouts(pcm, w.rate)}`, `trailing ${b.length - w.data - w.size}`, `outliers ${out1} ${outAt.join(' ')}`].join(' | '));
}
