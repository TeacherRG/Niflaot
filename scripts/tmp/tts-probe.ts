// TEMPORARY diagnostic (remove before merge): does our own softening carve gaps into clean speech?
import { readFileSync } from 'node:fs';
import { tanakhNarration } from '../../src/core/tanakhNarration';
import { dropouts, healDropouts, forVoice } from '../../src/core/speech';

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

/** silent runs (|x| ≤ 3) of ≥ 8 ms with speech (rms > 800) on both sides within 15 ms: a cut in the voice */
function cuts(pcm: Int16Array, rate: number) {
  const out: string[] = [];
  const w = Math.round(rate * 0.015);
  const rms = (a: number, b: number) => {
    let s = 0, n = 0;
    for (let i = Math.max(0, a); i < Math.min(pcm.length, b); i++) (s += pcm[i] * pcm[i]), n++;
    return n ? Math.sqrt(s / n) : 0;
  };
  let run = 0;
  for (let i = 0; i <= pcm.length; i++) {
    if (i < pcm.length && Math.abs(pcm[i]) <= 3) run++;
    else {
      if (run >= rate * 0.008 && run < rate * 0.75) {
        const s = i - run;
        if (rms(s - w, s) > 800 && rms(i, i + w) > 800) out.push(`${(s / rate).toFixed(2)}s/${Math.round((run / rate) * 1000)}ms`);
      }
      run = 0;
    }
  }
  return out;
}
/** exact zeros only: runs of 0 ≥ 1 ms */
function zeroRuns(pcm: Int16Array, rate: number) {
  let n = 0, run = 0;
  for (let i = 0; i <= pcm.length; i++) {
    if (i < pcm.length && pcm[i] === 0) run++;
    else {
      if (run >= rate * 0.001) n++;
      run = 0;
    }
  }
  return n;
}

const key = process.env.GEMINI_API_KEY!;
const day = JSON.parse(readFileSync('public/tanakh/2026-12-08.json', 'utf8'));
const nar = await tanakhNarration(day, 'neviim', 'ru');
const text = nar!.parts[1].text;
console.log('text chars', text.length);
for (const [model, takes] of [['gemini-3.8-flash-tts', 2], ['gemini-3.8-flash-lite-tts', 1]] as const)
  for (let take = 1; take <= takes; take++) {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        contents: [{ parts: [{ text: forVoice('ru', text) }] }],
        generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Charon' } }, languageCode: 'ru-RU' } },
      }),
    });
    if (!r.ok) { console.log(model, take, r.status, (await r.text()).slice(0, 200)); continue; }
    const out: any = await r.json();
    const d = out.candidates?.[0]?.content?.parts?.find((p: any) => p.inlineData)?.inlineData;
    if (!d) { console.log(model, take, 'no audio'); continue; }
    const bytes = Buffer.from(d.data, 'base64');
    const [raw, rate] = bytes.toString('ascii', 0, 4) === 'RIFF' ? readWav(new Uint8Array(bytes)) : [new Int16Array(bytes.buffer, bytes.byteOffset, bytes.length >> 1), 24000] as [Int16Array, number];
    const h1 = healDropouts(raw, rate), h2 = healDropouts(h1, rate);
    for (const [name, p] of [['raw', raw], ['heal1', h1], ['heal2', h2]] as const) {
      const c = cuts(p, rate);
      console.log(model, take, name, `sec ${(p.length / rate).toFixed(1)} holes ${dropouts(p, rate)} zeroRuns ${zeroRuns(p, rate)} cuts ${c.length}`, c.slice(0, 12).join(' '));
    }
    let changed = 0;
    for (let i = 0; i < raw.length; i++) if (raw[i] !== h1[i]) changed++;
    console.log(model, take, 'samples changed by one heal:', changed, `(${((changed / rate) * 1000).toFixed(0)} ms)`);
  }
