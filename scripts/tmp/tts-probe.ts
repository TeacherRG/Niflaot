// temporary: what the TTS worker answers for today's parts, one by one, as the player asks
import { readFileSync } from 'node:fs';
import { allPassages, passageDate } from '../../src/core/hemshech';
import { hemshechNarration, hemshechSlug } from '../../src/core/hemshechNarration';
import { tanakhNarration, tanakhSlug, type SpokenDay } from '../../src/core/tanakhNarration';
const URL = 'https://niflaot-assistant.niflaot.workers.dev';
const day = process.env.DAY ?? '2026-12-07';
const jobs: { slug: string; lang: string; h: string }[] = [];
const all = allPassages();
for (let i = 0; i < all.length; i++) if (passageDate(i) === day) {
  const { p } = all[i];
  for (const lang of ['ru'] as const) for (const part of (await hemshechNarration(p.title[lang], p[lang], lang)).parts) jobs.push({ slug: hemshechSlug(p.id), lang, h: part.h });
}
const d = JSON.parse(readFileSync(`public/tanakh/${day}.json`, 'utf8')) as SpokenDay;
for (const s of ['neviim', 'ketuvim'] as const) {
  const n = await tanakhNarration(d, s, 'ru');
  for (const part of n?.parts ?? []) jobs.push({ slug: tanakhSlug(s, day), lang: 'ru', h: part.h });
}
console.log('parts', jobs.length);
for (const j of jobs) {
  for (let a = 0; a < 2; a++) {
    const t = Date.now();
    const r = await fetch(`${URL}/tts/${j.lang}/${j.slug}/${j.h}.wav?c=3`, { headers: { Origin: 'https://niflaot.app' } });
    const body = r.ok ? `${(await r.arrayBuffer()).byteLength} B` : (await r.text()).slice(0, 80);
    console.log(`${j.slug} ${j.h} try${a} ${r.status} ${((Date.now() - t) / 1000).toFixed(1)}s ${body} RA=${r.headers.get('Retry-After')} Q=${r.headers.get('X-Quota')} E=${r.headers.get('X-Error')}`);
    if (r.ok) break;
  }
}
