// temporary: fetch stored parts of the passages of the day and two raw Gemini takes, for click analysis
import { mkdirSync, writeFileSync } from 'node:fs';
import { tanakhNarration, type SpokenDay } from '../../src/core/tanakhNarration';
import { forVoice } from '../../src/core/speech';
const W = process.env.ASSISTANT_URL!.replace(/\/$/, '');
mkdirSync('probe', { recursive: true });
let raw = '';
for (const date of ['2026-12-10', '2026-12-09']) {
  const day = (await (await fetch(`https://niflaot.app/tanakh/${date}.json`)).json()) as SpokenDay;
  for (const section of ['neviim', 'ketuvim'] as const)
    for (const lang of ['ru', 'he'] as const) {
      const n = await tanakhNarration(day, section, lang);
      if (!n) continue;
      const l = n.lang ?? lang;
      for (const [i, p] of n.parts.entries()) {
        const r = await fetch(`${W}/tts/${l}/${section}-${date}/${p.h}.wav?c=5`);
        console.log(date, section, l, i, r.status, r.headers.get('content-length'));
        if (r.ok) writeFileSync(`probe/stored-${date}-${section}-${l}-${i}.wav`, Buffer.from(await r.arrayBuffer()));
        if (!raw && l === 'ru' && p.text.length > 800) raw = p.text;
      }
    }
}
// two raw takes straight from Gemini, as the gate asks them
for (let t = 1; t <= 2 && raw; t++) {
  const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:generateContent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY! },
    body: JSON.stringify({ contents: [{ parts: [{ text: forVoice('ru', raw) }] }], generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Charon' } }, languageCode: 'ru-RU' } } }),
  });
  const j = (await r.json()) as any;
  const parts = j.candidates?.[0]?.content?.parts ?? [];
  console.log('raw take', t, r.status, parts.map((p: any) => p.inlineData?.mimeType + ' ' + (p.inlineData?.data?.length ?? 0)).join(' | '), j.error?.message ?? '');
  parts.forEach((p: any, k: number) => p.inlineData?.data && writeFileSync(`probe/raw-${t}-${k}.bin`, Buffer.from(p.inlineData.data, 'base64')));
}
