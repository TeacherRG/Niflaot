// temporary: one take of part 6 by each model — which one made the stored part, and what a raw take looks like
import { readFileSync, writeFileSync } from 'node:fs';
import { dropouts, forVoice } from '../../src/core/speech';
const text = readFileSync('hs-audio/2026-12-06-m5-3-ru-5.txt', 'utf8');
function pcmOf(b: Buffer): { pcm: Int16Array; rate: number } {
  if (b.toString('ascii', 0, 4) !== 'RIFF') return { pcm: new Int16Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~1))), rate: 24000 };
  let o = 12, rate = 24000, pcm = new Int16Array();
  while (o < b.length) { const id = b.toString('ascii', o, o + 4), n = b.readUInt32LE(o + 4); if (id === 'fmt ') rate = b.readUInt32LE(o + 12); if (id === 'data') pcm = new Int16Array(b.buffer.slice(b.byteOffset + o + 8, b.byteOffset + o + 8 + Math.min(n, b.length - o - 8) & ~1)); o += 8 + n + (n & 1); }
  return { pcm, rate };
}
function stats(name: string, pcm: Int16Array, rate: number) {
  let steps = 0; for (let i = 1; i < pcm.length; i++) if (Math.abs(pcm[i] - pcm[i - 1]) > 9000) steps++;
  // holes inside speech with abrupt edges (raw takes only): run of |x|<=3, 2..750 ms, edge sample > 500
  let run = 0, abrupt = 0, smooth = 0, micro = 0; const ev: string[] = [];
  for (let i = 1; i < pcm.length; i++) {
    if (Math.abs(pcm[i]) <= 3) { run++; continue; }
    if (run && i - run > rate * 0.2) {
      const edge = Math.max(Math.abs(pcm[i - run - 1]), Math.abs(pcm[i]));
      if (run < rate * 0.002) { if (edge > 500) micro++; }
      else if (run < rate * 0.75) { if (edge > 500) { abrupt++; if (ev.length < 15) ev.push(`${(i / rate).toFixed(2)}:${Math.round(run / rate * 1000)}ms/${edge}`); } else smooth++; }
    }
    run = 0;
  }
  console.log(`${name}: ${(pcm.length / rate).toFixed(1)}s rate ${rate} dropouts ${dropouts(pcm, rate)} steps/s ${(steps / (pcm.length / rate)).toFixed(1)} abrupt ${abrupt} smooth ${smooth} microAbrupt ${micro}  ${ev.join(' ')}`);
}
const stored = pcmOf(readFileSync('hs-audio/2026-12-06-m5-3-ru-5.wav'));
stats('stored part 6', stored.pcm, stored.rate);
for (const f of ['0', '3']) { const s = pcmOf(readFileSync(`hs-audio/2026-12-06-m5-3-ru-${f}.wav`)); stats(`stored part ${+f + 1}`, s.pcm, s.rate); }
for (const model of ['gemini-3.8-flash-tts', 'gemini-3.1-flash-tts-preview', 'gemini-3.8-flash-lite-tts']) {
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY! },
    body: JSON.stringify({ contents: [{ parts: [{ text: forVoice('ru', text) }] }], generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Charon' } }, languageCode: 'ru-RU' } } }),
  });
  if (!r.ok) { console.log(model, r.status, (await r.text()).slice(0, 300)); continue; }
  const j: any = await r.json();
  const parts = (j.candidates?.[0]?.content?.parts ?? []).filter((p: any) => p.inlineData?.data);
  const bufs = parts.map((p: any) => pcmOf(Buffer.from(p.inlineData.data, 'base64')));
  const all = new Int16Array(bufs.reduce((s: number, b: any) => s + b.pcm.length, 0)); let o = 0; for (const b of bufs) all.set(b.pcm, o), (o += b.pcm.length);
  console.log(model, 'mime', parts[0]?.inlineData?.mimeType, 'pieces', parts.length);
  stats(`raw ${model}`, all, bufs[0]?.rate ?? 24000);
}
