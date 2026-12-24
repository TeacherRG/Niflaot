/**
 * Огласовки для карточек «Знаете ли вы?» (владелец, 08.12.2026: «везде Тора с огласовками»): слова Торы — из Ленинградского
 * кодекса (`public/reading/torah/text/`, без знаков кантилляции), слова комментария — вручную, `src/core/factNikudExtra.json`.
 * Пишет `src/core/factNikud.json` = {слово без огласовок: с огласовками}. `--check` — только проверить, что всё на месте.
 * Буквы — как в уроке (по ним считают); слово, которое стоит одно, — с точкой в первой букве בגדכפת (`standalone`,
 * как на карточках уроков — src/core/cardNikud.ts).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { LESSONS } from '../src/lessons';
import { collectFacts, sidesOf } from '../src/core/facts';
import { factPhrases, plainHe, stripTaamim } from '../src/core/factNikud';
import { standalone } from '../src/core/cardNikud';
import { placeOfId } from '../src/core/torahPlace';

const BOOKS = ['Genesis', 'Exodus', 'Leviticus', 'Numbers', 'Deuteronomy'];
const verses: [string, string[], string[]][] = []; // ref, voweled words, plain words
for (const b of BOOKS) {
  const t = JSON.parse(readFileSync(`public/reading/torah/text/${b}.json`, 'utf8')) as Record<string, string>;
  for (const [ref, v] of Object.entries(t)) {
    const words = stripTaamim(v).replace(/[׃׀]/g, ' ').split(/[\s־]+/).filter(Boolean);
    verses.push([`${b} ${ref}`, words, words.map(plainHe)]);
  }
}
const extra = JSON.parse(readFileSync('src/core/factNikudExtra.json', 'utf8')) as Record<string, string>;
const want = new Map<string, boolean>(); // phrase → is it Torah words
const near = new Map<string, Map<string, number>>(); // phrase → verses of its lesson («Genesis 44:18») and distance
const refsOf = (l: (typeof LESSONS)[number]) => {
  const r = new Map<string, number>();
  const ids = [...l.riddles.flatMap((x) => x.sources ?? []), ...(l.daily ?? []).map((d) => d.verse), ...(l.memo?.items ?? []).map((it) => it.source)];
  for (const id of ids) {
    // the verse of the lesson's own book: «bht-6-9-1» — Genesis 6:9, «bht-ex-3-20», «ex-3-20», «torah-ex-3-18» — Exodus
    const m = placeOfId(id);
    if (m) for (let d = -3; d <= 3; d++) { const k = `${m.book} ${m.c}:${m.v + d}`; r.set(k, Math.min(r.get(k) ?? 9, Math.abs(d))); }
  }
  return r;
};
for (const f of collectFacts(LESSONS)) {
  const add = (w: string, torah: boolean) => {
    want.set(w, want.get(w) || torah);
    const n = near.get(w) ?? new Map<string, number>();
    for (const [k, d] of refsOf(f.lesson)) n.set(k, Math.min(n.get(k) ?? 9, d));
    near.set(w, n);
  };
  if (f.kind === 'eq')
    for (const s of sidesOf(f)) {
      for (const w of s.he.split(' + ')) add(w, s.torah && !s.atbash);
      if (s.atbash) add(s.atbash, true); // the Torah word an atbash side is made from (שרה → בגץ)
    }
  else { add(f.from, true); add(f.word, false); }
}
for (const p of factPhrases(LESSONS)) if (!want.has(p)) want.set(p, false);
const out: Record<string, string> = {};
const miss: string[] = [];
for (const [p, torah] of want) {
  if (/^[א-ת]$/.test(p)) continue; // a single letter
  if (extra[p]) { out[p] = standalone(extra[p]); continue; }
  const ws = p.split(' ').map(plainHe);
  let hit: string | undefined;
  const close = near.get(p) ?? new Map<string, number>();
  const first = verses.filter((v) => close.has(v[0])).sort((a, b) => close.get(a[0])! - close.get(b[0])!);
  if (torah)
    for (const [, vw, pw] of [...first, ...verses]) {
      for (let i = 0; i + ws.length <= pw.length && !hit; i++) if (ws.every((w, k) => pw[i + k] === w)) hit = vw.slice(i, i + ws.length).join(' ');
      if (hit) break;
    }
  if (hit) out[p] = standalone(hit);
  else miss.push(p);
}
// only vowels are added: the letters on screen are the letters that are counted (לפוסלו מכהונה — with its ו)
const lettersOf = (x: string) => plainHe(x).replace(/[^א-ת ]/g, '').replace(/(^| )([והבכלמש]*)יהוה(?= |$)/g, '$1$2ה').replace(/אלק/g, 'אלה');
const other = Object.entries(out).filter(([p, v]) => lettersOf(v) !== lettersOf(p));
if (other.length) {
  console.error(`fact-nikud: буквы не те (${other.length}) — с огласовками слово пишется так же, как в уроке:\n  ${other.map(([p, v]) => `${p} → ${v}`).join('\n  ')}`);
  process.exit(1);
}
if (miss.length && !process.env.PARTIAL) {
  console.error(`fact-nikud: нет огласовок (${miss.length}) — добавить в src/core/factNikudExtra.json:\n  ${miss.join('\n  ')}`);
  process.exit(1);
}
const json = JSON.stringify(Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b))), null, 1) + '\n';
if (process.argv.includes('--check')) {
  if (readFileSync('src/core/factNikud.json', 'utf8') !== json) { console.error('fact-nikud: src/core/factNikud.json устарел — npx tsx scripts/fact-nikud.ts'); process.exit(1); }
} else writeFileSync('src/core/factNikud.json', json);
console.log(`fact-nikud: ${Object.keys(out).length} слов и выражений с огласовками`);
