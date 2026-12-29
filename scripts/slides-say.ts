/**
 * What the voice says of a day's slides, block by block — for scripts/tanya-video.py (the same words as «Слушать слайды» on
 * the page: src/core/slidesNarration.ts, the Names said in words).
 *   npx tsx scripts/slides-say.ts <id>     → JSON [{slide, block, text, box | null}]
 */
import { readFileSync } from 'node:fs';
import { slideOfKey, slideUnits } from '../src/core/slidesNarration';
import { forVoice, spoken } from '../src/core/speech';

const id = process.argv[2];
const { slides } = JSON.parse(readFileSync(new URL(`../public/tanya/slides/${id}/slides.json`, import.meta.url), 'utf8'));
const out = slideUnits(slides).map(([k, t]) => {
  const [slide, block] = slideOfKey(k)!;
  return { slide, block, text: forVoice('ru', spoken(t, 'ru')), box: slides[slide].say?.[block]?.b ?? null };
});
console.log(JSON.stringify(out));
