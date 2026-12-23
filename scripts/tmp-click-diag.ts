// temporary: where in time do clicks appear in the stored recordings? (run in Actions; removed before merge)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { tanakhNarration, type SpokenDay } from '../src/core/tanakhNarration';

const BASE = 'https://niflaot-assistant.niflaot.workers.dev';
const days = (process.env.DAYS ?? '2026-12-21,2026-12-22,2026-12-23').split(',');

function analyse(pcm: Int16Array, rate: number) {
  const win = rate * 5;
  const rows: string[] = [];
  for (let s = 0; s < pcm.length; s += win) {
    const e = Math.min(pcm.length, s + win);
    let jumps = 0, quietTicks = 0, hf = 0, sq = 0, clip = 0;
    // 1 ms frames: a "quiet tick" = frame peak > 8× rms of the 20 ms around it, while those are quiet
    const f = Math.round(rate / 1000);
    const frames: number[] = [], rms: number[] = [];
    for (let i = s; i + f <= e; i += f) {
      let p = 0, q = 0;
      for (let k = i; k < i + f; k++) { const v = Math.abs(pcm[k]); if (v > p) p = v; q += pcm[k] * pcm[k]; }
      frames.push(p); rms.push(Math.sqrt(q / f));
    }
    for (let k = 20; k < frames.length - 20; k++) {
      let a = 0; for (let j = k - 20; j < k - 2; j++) a += rms[j] * rms[j]; a = Math.sqrt(a / 18);
      let b = 0; for (let j = k + 3; j < k + 21; j++) b += rms[j] * rms[j]; b = Math.sqrt(b / 18);
      if (frames[k] > 400 && frames[k] > 6 * Math.max(a, b, 20)) quietTicks++;
    }
    for (let i = s + 2; i < e; i++) {
      const d2 = pcm[i] - 2 * pcm[i - 1] + pcm[i - 2];
      if (Math.abs(pcm[i] - pcm[i - 1]) > 9000) jumps++;
      if (Math.abs(d2) > 12000) hf++;
      if (Math.abs(pcm[i]) >= 32000) clip++;
      sq += pcm[i] * pcm[i];
    }
    rows.push(`${String(s / rate).padStart(4)}s rms=${Math.round(Math.sqrt(sq / (e - s)))} jumps=${jumps} d2=${hf} quietTicks=${quietTicks} clip=${clip}`);
  }
  return rows;
}

mkdirSync('diag', { recursive: true });
let out = '';
for (const date of days) {
  const day = JSON.parse(readFileSync(`public/tanakh/${date}.json`, 'utf8')) as SpokenDay;
  for (const section of ['neviim', 'ketuvim'] as const) {
    const n = await tanakhNarration(day, section, 'ru');
    if (!n) continue;
    for (let i = 0; i < n.parts.length; i++) {
      const p = n.parts[i];
      const url = `${BASE}/tts/ru/${section}-${date}/${p.h}.wav?c=6`;
      const r = await fetch(url, { headers: { Origin: 'https://niflaot.app' } });
      const head = `${section}-${date} part ${i} (${p.text.length} chars) ${r.status} ${r.headers.get('content-length')}`;
      console.log(head);
      out += `\n## ${head}\n`;
      if (!r.ok) { out += await r.text() + '\n'; continue; }
      const buf = new Uint8Array(await r.arrayBuffer());
      writeFileSync(`diag/${section}-${date}-${i}.wav`, buf);
      const [pcm, rate] = readWav(buf);
      out += analyse(pcm, rate).join('\n') + '\n';
    }
  }
}
writeFileSync('diag/report.txt', out);
console.log(out);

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
