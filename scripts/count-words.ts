/**
 * «Посчитай, кто быстрей» (src/core/countDuel.ts): the words of the game — every Hebrew side of the checked equalities of
 * the Baal ha-Turim lessons (the same as «Знаете ли вы?», src/core/facts.ts), with vowels, its own sum of letters, the
 * translation and one sentence of what the equality teaches, ru / en / de. Written into src/core/countWords.json: the room
 * on the server (assistant/src/countDuel.ts) takes the words from there, not from the lessons (too big for the worker).
 *
 *   npx tsx scripts/count-words.ts           — write the file
 *   npx tsx scripts/count-words.ts --check   — the file is the same as the lessons give (in `npm run check`)
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { LESSONS } from '../src/lessons';
import { allEqFacts, gemLine, gemThought } from '../src/core/turimGems';
import { sidesOf } from '../src/core/facts';
import { gematria } from '../src/core/gematria';
import { voc, vocText, plainHe } from '../src/core/factNikud';
import { shortGloss } from '../src/core/glossShort';
import type { CountWord } from '../src/core/countDuel';

const FILE = 'src/core/countWords.json';
const LANGS = ['ru', 'en', 'de'] as const;
const NAME = /(^|[^א-ת])[והבכלמש]*(יהוה|אלהים|אלקים|אלהינו|שדי)(?![א-ת])/;
// «вода» — without its own quotes; «с приходом» («бе-во») — as it is
const clean = (g: string) => {
  const s = shortGloss(g).trim();
  return /^[«"“„][^«»"“”„]*[»"”“]$/.test(s) ? s.slice(1, -1) : s;
};

const out: CountWord[] = [];
const seen = new Set<string>();
for (const f of allEqFacts()) {
  // «с колелем» the number is not the sum of the letters on screen
  if (!f.lesson.slug.includes('baal-haturim') || f.kolel) continue;
  for (const side of [f.q, ...f.rest].filter((p) => /[א-ת]/.test(p))) {
    // not a word: a sum, a Name, an abbreviation (ו״ג ה), a word in atbash (בגץ)
    if (side.includes(' + ') || NAME.test(side) || /[״׳'"]/.test(side)) continue;
    if (sidesOf(f).some((x) => x.he === side && x.atbash)) continue;
    const h = plainHe(side).trim();
    const letters = h.replace(/[^א-ת]/g, '');
    if (letters.length < 2 || seen.has(h)) continue;
    const g: Record<string, string> = {};
    const t: Record<string, string> = {};
    for (const l of LANGS) {
      const text = f.lesson.texts[l];
      const gl = text?.glossary[side];
      if (gl) g[l] = clean(gl);
      const th = gemThought(f, text);
      if (th) t[l] = th;
    }
    if (LANGS.some((l) => !g[l])) continue;
    seen.add(h);
    // the player counts the letters on screen: a vowelled form spelt otherwise (עֹנִי for עוני) — the commentator's spelling
    const v = voc(side);
    const d = plainHe(v).replace(/[^א-ת ]/g, '') === h ? v : h;
    out.push({ h, d, n: gematria(h), g: g as CountWord['g'], t: t as CountWord['t'], e: vocText(gemLine(f)), f: f.id, s: f.lesson.slug });
  }
}
out.sort((a, b) => a.n - b.n || a.h.localeCompare(b.h));
const json = JSON.stringify(out, null, 0).replace(/\},\{/g, '},\n{') + '\n';
if (process.argv.includes('--check')) {
  let now = '';
  try { now = readFileSync(FILE, 'utf8'); } catch {}
  if (now !== json) {
    console.error(`✗ ${FILE} устарел — npx tsx scripts/count-words.ts`);
    process.exit(1);
  }
  const lv = [1, 2, 3].map((k) => out.filter((w) => levelOf(w.n) === k).length);
  console.log(`✓ Посчитай, кто быстрей: ${out.length} слов (уровни ${lv.join(' / ')})`);
} else {
  writeFileSync(FILE, json);
  console.log(`${FILE}: ${out.length} слов`);
}
function levelOf(n: number) {
  return n <= 100 ? 1 : n <= 500 ? 2 : 3;
}
void LESSONS;
