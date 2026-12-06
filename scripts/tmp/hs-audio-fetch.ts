// temporary: fetch today's «Ґемшех» parts from the TTS worker for analysis
import { writeFileSync, mkdirSync } from 'node:fs';
import { allPassages, passageDate } from '../../src/core/hemshech';
import { hemshechNarration, hemshechSlug } from '../../src/core/hemshechNarration';
const URL = 'https://niflaot-assistant.niflaot.workers.dev';
const days = (process.env.DAYS ?? '2026-12-06').split(',');
mkdirSync('hs-audio', { recursive: true });
const all = allPassages();
for (let i = 0; i < all.length; i++) {
  const d = passageDate(i);
  if (!days.includes(d)) continue;
  for (const lang of ['ru', 'en', 'de'] as const) {
    const { p } = all[i];
    const n = await hemshechNarration(p.title[lang], p[lang], lang);
    for (const [k, part] of n.parts.entries()) {
      const u = `${URL}/tts/${lang}/${hemshechSlug(p.id)}/${part.h}.wav?c=3`;
      const r = await fetch(u, { headers: lang === 'ru' ? { Origin: 'https://niflaot.app' } : {} });
      console.log(d, p.id, lang, k, r.status, r.headers.get('content-length'));
      if (r.ok) writeFileSync(`hs-audio/${d}-${p.id}-${lang}-${k}.wav`, Buffer.from(await r.arrayBuffer()));
      writeFileSync(`hs-audio/${d}-${p.id}-${lang}-${k}.txt`, part.text);
    }
  }
}
