// TEMPORARY diagnostic (remove before merge): which stored parts click, and does the model matter
import { readFileSync, existsSync, writeFileSync, mkdirSync } from 'node:fs';
import { tanakhNarration } from '../../src/core/tanakhNarration';
import { dropouts, healDropouts, narrowBand, forVoice } from '../../src/core/speech';

const BASE = (process.env.ASSISTANT_URL ?? '').replace(/\/$/, '');
const SITE = 'https://niflaot.app';

function readWav(file: Uint8Array): [Int16Array, number] {
  const v = new DataView(file.buffer, file.byteOffset, file.byteLength);
  let rate = 24000, o = 12;
  while (o + 8 <= file.length) {
    const id = String.fromCharCode(...file.slice(o, o + 4));
    let size = v.getUint32(o + 4, true);
    if (id === 'fmt ') rate = v.getUint32(o + 12, true);
    else if (id === 'data') {
      if (!size || size > file.length - o - 8) size = file.length - o - 8;
      return [new Int16Array(file.slice(o + 8, o + 8 + (size >> 1) * 2).buffer), rate];
    }
    o += 8 + size + (size % 2);
  }
  return [new Int16Array(0), rate];
}

/** impulsive clicks: a jump far above the local "roughness" of the signal */
function analyze(pcm: Int16Array, rate: number) {
  const n = pcm.length;
  const e = new Float32Array(n);
  for (let i = 2; i < n; i++) e[i] = Math.abs(pcm[i] - 2 * pcm[i - 1] + pcm[i - 2]);
  const W = Math.round(rate * 0.01);
  let s = 0;
  const clicks: number[] = [];
  for (let i = 0; i < n; i++) {
    s += e[i];
    if (i >= W) s -= e[i - W];
    const c = i - (W >> 1);
    if (c > W && i >= W) {
      const local = (s - e[c]) / (W - 1);
      if (e[c] > 3000 && e[c] > 10 * local && (!clicks.length || c - clicks[clicks.length - 1] > rate * 0.02)) clicks.push(c);
    }
  }
  // near-silent gaps inside speech that start / end abruptly
  let gaps = 0, run = 0;
  const gapAt: number[] = [];
  for (let i = 1; i < n; i++) {
    if (Math.abs(pcm[i]) <= 40) run++;
    else {
      if (run >= rate * 0.004 && run < rate * 0.75) {
        const before = Math.abs(pcm[i - run - 1] ?? 0), after = Math.abs(pcm[i]);
        if (before > 1500 || after > 1500) gaps++, gapAt.push(i);
      }
      run = 0;
    }
  }
  return {
    sec: +(n / rate).toFixed(1),
    clicks: clicks.length,
    clickAt: clicks.slice(0, 8).map((c) => +(c / rate).toFixed(1)),
    hardGaps: gaps,
    gapAt: gapAt.slice(0, 6).map((c) => +(c / rate).toFixed(1)),
    holes: dropouts(pcm, rate),
    narrow: narrowBand(pcm, rate),
  };
}

async function probeStored() {
  const rows: string[] = [];
  const jobs: { slug: string; h: string; label: string }[] = [];
  for (let d = new Date('2026-11-29'); d <= new Date('2026-12-09'); d.setDate(d.getDate() + 1)) {
    const date = d.toISOString().slice(0, 10);
    const f = `public/tanakh/${date}.json`;
    if (!existsSync(f)) continue;
    const day = JSON.parse(readFileSync(f, 'utf8'));
    for (const section of ['neviim', 'ketuvim'] as const) {
      const nar = await tanakhNarration(day, section, 'ru').catch(() => null);
      nar?.parts.forEach((p, i) => jobs.push({ slug: `${section}-${date}`, h: p.h, label: `${i + 1}/${nar.parts.length}` }));
    }
  }
  const hs = JSON.parse(readFileSync('src/hemshech/5666.json', 'utf8'));
  for (const m of hs.maamarim)
    for (const p of m.passages) {
      const j = await fetch(`${SITE}/tts/ru/hemshech-${p.id}.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null);
      j?.parts?.forEach((q: { h: string }, i: number) => jobs.push({ slug: `hemshech-${p.id}`, h: q.h, label: `${i + 1}/${j.parts.length}` }));
    }
  let have = 0;
  for (const j of jobs) {
    const r = await fetch(`${BASE}/tts/ru/${j.slug}/${j.h}.wav?c=4`);
    if (!r.ok) continue;
    have++;
    const a = analyze(...readWav(new Uint8Array(await r.arrayBuffer())));
    rows.push(`${j.slug} ${j.label} ${JSON.stringify(a)}`);
  }
  console.log(`stored parts: ${have} of ${jobs.length}`);
  for (const r of rows) console.log(r);
}

async function probeModels() {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return console.log('no key');
  const day = JSON.parse(readFileSync('public/tanakh/2026-12-08.json', 'utf8'));
  const nar = await tanakhNarration(day, 'neviim', 'ru');
  const text = nar!.parts[0].text;
  console.log('text chars', text.length);
  mkdirSync('probe', { recursive: true });
  for (const model of ['gemini-3.8-flash-tts', 'gemini-3.8-flash-lite-tts'])
    for (let take = 1; take <= 2; take++) {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({
          contents: [{ parts: [{ text: forVoice('ru', text) }] }],
          generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Charon' } }, languageCode: 'ru-RU' } },
        }),
      });
      if (!r.ok) {
        console.log(model, take, r.status, (await r.text()).slice(0, 200));
        continue;
      }
      const out: any = await r.json();
      const d = out.candidates?.[0]?.content?.parts?.find((p: any) => p.inlineData)?.inlineData;
      if (!d) { console.log(model, take, 'no audio'); continue; }
      const bytes = Buffer.from(d.data, 'base64');
      const [pcm, rate] = /wav/i.test(d.mimeType) || bytes.toString('ascii', 0, 4) === 'RIFF' ? readWav(new Uint8Array(bytes)) : [new Int16Array(bytes.buffer, bytes.byteOffset, bytes.length >> 1), Number(d.mimeType.match(/rate=(\d+)/)?.[1] ?? 24000)];
      console.log(model, take, d.mimeType, 'raw', JSON.stringify(analyze(pcm, rate)));
      const twice = healDropouts(healDropouts(pcm, rate), rate);
      console.log(model, take, 'healed×2', JSON.stringify(analyze(twice, rate)));
      writeFileSync(`probe/${model}-${take}.pcm`, Buffer.from(pcm.buffer));
    }
}

await probeStored();
await probeModels();
