/**
 * What the voice says of a day's slides, block by block — for scripts/tanya-video.py (the same words as «Слушать слайды» on
 * the page: src/core/slidesNarration.ts, the Names said in words).
 *   npx tsx scripts/slides-say.ts <id>           → JSON [{slide, block, text, box | null}]; the lesson's opening question
 *                                                  (`hook` in src/tanya/pages/<id>.json) comes first: {slide: 0, block: -1, hook: <as written>, text}
 *   npx tsx scripts/slides-say.ts --day <дата>   → JSON [id, …] — the lessons of this day that have slides
 */
import { existsSync, readFileSync } from 'node:fs';
import { slideOfKey, slideUnits } from '../src/core/slidesNarration';
import { forVoice, spoken } from '../src/core/speech';
import { tanyaKeys } from '../src/core/tanya';

const at = (p: string) => new URL(`../public/tanya/${p}`, import.meta.url);
if (process.argv[2] === '--day') {
  const ix = JSON.parse(readFileSync(at('index.json'), 'utf8'));
  const { kind, keys } = tanyaKeys(process.argv[3]);
  console.log(JSON.stringify(keys.map((k) => ix[kind][k]).filter((id) => id && existsSync(at(`slides/${id}/slides.json`)))));
} else {
  const { slides } = JSON.parse(readFileSync(at(`slides/${process.argv[2]}/slides.json`), 'utf8'));
  const out = slideUnits(slides).map(([k, t]) => {
    const [slide, block] = slideOfKey(k)!;
    return { slide, block, text: forVoice('ru', spoken(t, 'ru')), box: slides[slide].say?.[block]?.b ?? null };
  });
  const page = new URL(`../src/tanya/pages/${process.argv[2]}.json`, import.meta.url);
  const hook: string | undefined = existsSync(page) ? JSON.parse(readFileSync(page, 'utf8')).hook : undefined;
  console.log(JSON.stringify(hook ? [{ slide: 0, block: -1, hook, text: forVoice('ru', spoken(hook, 'ru')), box: null }, ...out] : out));
}
