/**
 * «Четвёрки» (src/core/groups.ts) and «Слово дня» (src/core/wordDay.ts) — in `npm run check`:
 * - the puzzles of two years: 16 different words, every word fits exactly one of its groups, the gematria counted, no Name,
 *   a translation in ru/en/de; the same puzzle whatever the language;
 * - the word list public/tanakh/words/forms-4.json is the one scripts/word-day-forms.ts builds;
 * - the words of the day: enough for a year, all different, 4 letters, written so in the Prophets and Writings, translated;
 * - the colours of a try (letters twice), the keyboard, the final letters; the texts on all languages.
 */
import { readFileSync } from 'node:fs';
import { gematria } from '../src/core/gematria';
import { LEVEL_KINDS, LEVEL_MISTAKES, PEOPLES, PLAIN, fits, makePuzzle, pools, replay, shown, skeleton, valueOf, stats, type Puzzle } from '../src/core/groups';
import { answers, answerOf, display, keyLetter, lookalikeFix, score, squares, wordStats, LENGTH } from '../src/core/wordDay';
import { buildForms, formsFile, FORMS_FILE } from './word-day-forms';
import { AVOID, LEN, hintNext, ladderStats, ladderWords, makeLadder, neighbours, oneApart, rungs, shortest } from '../src/core/ladder';
import { HOUR_SIGNS } from '../src/core/kabbalahHours';
import { TRIBE_ATTRS, makeTribePuzzle, parseTile, tileText } from '../src/core/tribeGroups';
import type { Word } from '../src/core/words';
import ru from '../src/i18n/locales/ru';
import en from '../src/i18n/locales/en';
import de from '../src/i18n/locales/de';
import he from '../src/i18n/locales/he';
import uk from '../src/i18n/locales/uk';

const errors: string[] = [];
const err = (m: string) => errors.push(m);
const words: Word[] = JSON.parse(readFileSync('src/tanakh/words.json', 'utf8')).words;
const tr = Object.fromEntries((['ru', 'en', 'de'] as const).map((l) => [l, JSON.parse(readFileSync(`src/tanakh/words/${l}.json`, 'utf8'))])) as Record<'ru' | 'en' | 'de', Record<string, string>>;
const NAME = /יהוה|אדני|אלוה|אלהי|אלקי|יהוי/;

// ——— «Четвёрки» ———
const byLang = (['ru', 'en', 'de'] as const).map((l) => pools(words, tr[l]));
const DAYS = 730;
for (let n = 1; n <= DAYS; n++) {
  const ps = byLang.map((p) => makePuzzle(p, n));
  const pz: Puzzle = ps[0];
  if (ps.some((x) => JSON.stringify(x) !== JSON.stringify(pz))) err(`groups ${n}: not the same in all languages`);
  const all = pz.groups.flatMap((g) => g.ids);
  if (new Set(all).size !== 16 || pz.order.length !== 16 || new Set(pz.order).size !== 16 || !pz.order.every((id) => all.includes(id))) err(`groups ${n}: not 16 words`);
  if (pz.groups.map((g) => g.kind).join() !== 'topic,topic,root,gem') err(`groups ${n}: kinds ${pz.groups.map((g) => g.kind)}`);
  const p = byLang[0];
  for (const id of all) {
    const w = p.byId.get(id)!;
    const k = pz.groups.filter((g) => fits(g, w)).length;
    if (k !== 1) err(`groups ${n}: ${shown(w)} fits ${k} groups`);
    if (NAME.test(skeleton(w.he)) || /[-־]/.test(w.he)) err(`groups ${n}: a Name ${w.he}`);
    for (const l of ['ru', 'en', 'de'] as const) if (!tr[l][id]) err(`groups ${n}: ${w.he} — no ${l} translation`);
  }
  const gem = pz.groups[3];
  for (const id of gem.ids) {
    const w = p.byId.get(id)!;
    const v = gematria(shown(w).replace(/[^א-ת]/g, ''));
    if (v !== Number(gem.key) || v !== valueOf(w)) err(`groups ${n}: gematria ${shown(w)} = ${v}, not ${gem.key}`);
  }
  const root = pz.groups[2];
  if (new Set(root.ids.map((id) => skeleton(shown(p.byId.get(id)!)))).size !== 4) err(`groups ${n}: the root words look the same`);
}
// the easy and the normal level: their own puzzle of the day — topics (and a root), every word in one group, the same in all languages
{
  const place = new Map(words.map((w, k) => [w.id, k]));
  for (const level of ['easy', 'normal'] as const)
    for (let n = 1; n <= DAYS; n++) {
      const ps = byLang.map((p) => makePuzzle(p, n, level));
      const pz = ps[0];
      if (ps.some((x) => JSON.stringify(x) !== JSON.stringify(pz))) err(`groups ${level} ${n}: not the same in all languages`);
      const all = pz.groups.flatMap((g) => g.ids);
      if (new Set(all).size !== 16 || new Set(pz.order).size !== 16 || !pz.order.every((id) => all.includes(id))) err(`groups ${level} ${n}: not 16 words`);
      if (pz.groups.map((g) => g.kind).join() !== LEVEL_KINDS[level].join()) err(`groups ${level} ${n}: kinds ${pz.groups.map((g) => g.kind)}`);
      if (new Set(pz.groups.map((g) => g.kind + g.key)).size !== 4) err(`groups ${level} ${n}: a group twice`);
      for (const id of all) {
        const w = byLang[0].byId.get(id)!;
        const k = pz.groups.filter((g) => fits(g, w)).length;
        if (k !== 1) err(`groups ${level} ${n}: ${shown(w)} fits ${k} groups`);
        if (NAME.test(skeleton(w.he)) || /[-־]/.test(w.he)) err(`groups ${level} ${n}: a Name ${w.he}`);
        if (level === 'easy' && (place.get(id) ?? 9999) >= 1000) err(`groups easy ${n}: ${shown(w)} is a rare word`);
      }
    }
  const pz = makePuzzle(byLang[0], 1, 'easy');
  const [a, b] = pz.groups.map((g) => [...g.ids].sort());
  const near = [...a.slice(0, 3), b[0]].sort();
  if (replay(pz, [near, near, near, near], LEVEL_MISTAKES.easy).done || !replay(pz, Array(LEVEL_MISTAKES.easy).fill(near), LEVEL_MISTAKES.easy).done) err('groups: the easy level allows 6 mistakes');
  if (LEVEL_MISTAKES.easy <= LEVEL_MISTAKES.normal || LEVEL_MISTAKES.normal <= LEVEL_MISTAKES.hard) err('groups: mistakes by level');
}
{
  const pz = makePuzzle(byLang[0], 1);
  const [a, b, c, d] = pz.groups.map((g) => [...g.ids].sort());
  const near = [...a.slice(0, 3), b[0]].sort();
  const r = replay(pz, [near, a, b, c, d]);
  if (!r.won || r.mistakes !== 1 || r.found.join() !== '0,1,2,3') err(`groups: replay ${JSON.stringify(r)}`);
  const lost = replay(pz, [near, near, near, near]);
  if (!lost.done || lost.won || !lost.lastAway) err(`groups: lost ${JSON.stringify(lost)}`);
  // the streak: Saturday 2026-12-12 doesn't break it
  const s = stats({ '2026-12-10': [0, 1], '2026-12-11': [1, 1], '2026-12-13': [0, 1] }, '2026-12-14');
  if (s.streak !== 3 || s.played !== 3) err(`groups: stats ${JSON.stringify(s)}`);
}

// ——— «Четвёрки: колена» ———
for (const kids of [true, false]) {
  const pairs = new Set<string>();
  for (let n = 1; n <= DAYS; n++) {
    const pz = makeTribePuzzle(n, kids);
    if (JSON.stringify(pz) !== JSON.stringify(makeTribePuzzle(n, kids))) err(`tribes ${n}: not the same twice`);
    if (pz.groups.length !== 4 || new Set(pz.order).size !== 16 || pz.groups.some((g) => g.ids.length !== 4 || !g.ids.every((id) => pz.order.includes(id)))) err(`tribes ${n}: not 4 × 4`);
    if (!pz.attrs.includes('tribe') || !pz.attrs.includes('month') || (kids && pz.attrs.includes('sense'))) err(`tribes ${n}: ${pz.attrs}`);
    pairs.add(pz.attrs.join());
    // every tile fits one group: no two tiles of a puzzle read the same (Ephraim and Menashe have one stone)
    for (const ui of ['ru', 'en', 'de', 'uk', 'he']) if (new Set(pz.order.map((id) => parseTile(id).attr + tileText(id, ui).text)).size !== 16) err(`tribes ${n}: two equal tiles (${ui})`);
    if (n % 3 === 1 && new Set([0, 1, 2].flatMap((k) => makeTribePuzzle(n + k, kids).groups.map((g) => g.row))).size !== 12) err(`tribes ${n}: three days — not all 12`);
  }
  if (pairs.size !== (kids ? 1 : 6)) err(`tribes: ${pairs.size} sets of properties`);
}
HOUR_SIGNS.forEach((_, row) => {
  for (const a of TRIBE_ATTRS)
    for (const ui of ['ru', 'en', 'de', 'uk', 'he']) {
      const x = tileText(`${a}-${row}`, ui);
      if (!x.text || !x.he || (ui === 'uk' && /[ыэъё]/i.test(x.text))) err(`tribes: ${a}-${row} ${ui} «${x.text}»`);
    }
});

// ——— «Слово дня» ———
const forms = new Set<string>(JSON.parse(readFileSync(FORMS_FILE, 'utf8')));
const built = buildForms();
if (built.length !== forms.size || !built.every((f) => forms.has(f))) err(`word-day: ${FORMS_FILE} is old — npx tsx scripts/word-day-forms.ts`);
for (const f of forms) if (f.length !== LENGTH || NAME.test(f) || /[ךםןףץ]/.test(f)) err(`word-day: a bad form ${f}`);
const lists = (['ru', 'en', 'de'] as const).map((l) => answers(words, tr[l], forms));
const list = lists[0];
if (lists.some((x) => x.map((w) => w.id).join() !== list.map((w) => w.id).join())) err('word-day: the words differ by language');
if (list.length < 365) err(`word-day: only ${list.length} words`);
if (new Set(list.map((w) => skeleton(w.he))).size !== list.length) err('word-day: two words with the same letters');
for (const w of list) {
  const k = skeleton(w.he);
  if (k.length !== LENGTH || !forms.has(k) || NAME.test(k)) err(`word-day: ${w.he}`);
  for (const l of ['ru', 'en', 'de'] as const) if (!tr[l][w.id]) err(`word-day: ${w.he} — no ${l} translation`);
}
// a people or a family has a capital letter in English: all of them are in PEOPLES (or a word to keep — Torah, Shabbat…)
const KEEP = new Set(['8451', '7676', '6453', '3064', '3881', '7585', '430', '410', '426', '433']);
words.slice(0, 2500).forEach((w) => {
  if (PLAIN.test(w.pos) && /^[A-Z]/.test(tr.en[w.id] ?? '') && !PEOPLES.has(w.id) && !KEEP.has(w.id)) err(`PEOPLES: add ${w.id} ${w.he} ${tr.en[w.id]}`);
});
if (answerOf(list, 1).id !== answerOf(list, list.length + 1).id) err('word-day: the cycle');
const eq = (a: unknown, b: unknown, m: string) => JSON.stringify(a) !== JSON.stringify(b) && err(`word-day: ${m} ${JSON.stringify(a)}`);
eq(score('שלום', 'שלום'), ['g', 'g', 'g', 'g'], 'all right');
eq(score('אבבב', 'בגדב'), ['b', 'y', 'b', 'g'], 'a letter twice');
eq(score('ממממ', 'אמתנ'), ['b', 'g', 'b', 'b'], 'one letter, four tries');
eq(score('דבר', 'ברד'), ['y', 'y', 'y'], 'all elsewhere');
eq([keyLetter('ם'), keyLetter('e'), keyLetter('t'), keyLetter('1'), keyLetter('Enter')], ['מ', 'ק', 'א', null, null], 'keys');
eq([display('מ', 3), display('מ', 1), display('צ', 3)], ['ם', 'מ', 'ץ'], 'finals');
eq(squares(['אבגד'], 'אבדג'), '🟨🟨🟩🟩', 'squares right to left');
const ws = wordStats({ '2026-12-10': 3, '2026-12-11': 0, '2026-12-13': 2 }, '2026-12-14');
if (ws.streak !== 1 || ws.won !== 2 || ws.dist[2] !== 1 || ws.dist[1] !== 1) err(`word-day: stats ${JSON.stringify(ws)}`);

// ——— «Лестница слов» ———
const forms3 = new Set<string>(JSON.parse(readFileSync(formsFile(LEN), 'utf8')));
const built3 = buildForms(LEN);
if (built3.length !== forms3.size || !built3.every((f) => forms3.has(f))) err(`ladder: ${formsFile(LEN)} is old — npx tsx scripts/word-day-forms.ts`);
const ladderNodes = (['ru', 'en', 'de'] as const).map((l) => ladderWords(words, tr[l], forms3));
const nodes = ladderNodes[0];
if (ladderNodes.some((x) => [...x.keys()].join() !== [...nodes.keys()].join())) err('ladder: the words differ by language');
if (nodes.size < 600) err(`ladder: only ${nodes.size} words`);
for (const [k, w] of nodes) {
  if (k.length !== LEN || !forms3.has(k) || NAME.test(k) || AVOID.has(w.id) || PEOPLES.has(w.id) || w.aram) err(`ladder: a bad word ${w.he}`);
  for (const l of ['ru', 'en', 'de'] as const) if (!tr[l][w.id]) err(`ladder: ${w.he} — no ${l} translation`);
}
const all3 = { has: (k: string) => forms3.has(k) || nodes.has(k) };
const seenLadders = new Set<string>();
for (let n = 1; n <= DAYS; n++) {
  const ld = makeLadder(nodes, words, n, forms3);
  const ids = (['ru', 'en', 'de'] as const).map((_, i) => JSON.stringify(makeLadder(ladderNodes[i], words, n, forms3)));
  if (new Set(ids).size !== 1) err(`ladder ${n}: differs by language`);
  if (ld.best < 3 || ld.best > 4 || ld.path.length !== ld.best + 1 || ld.path[0] !== ld.from || ld.path[ld.best] !== ld.to) err(`ladder ${n}: ${ld.path.join(' ')}`);
  if (!ld.path.every((k, i) => nodes.has(k) && (!i || oneApart(ld.path[i - 1], k)))) err(`ladder ${n}: a bad rung ${ld.path.join(' ')}`);
  // no shorter way even through every word of the Prophets and Writings? then «минимум» is honest
  const any = shortest(ld.from, ld.to, all3);
  if (!any || any.length - 1 !== ld.best) err(`ladder ${n}: shortest ${any?.length}`);
  // the hints alone climb it, in the fewest steps of the dictionary
  const p = [ld.from];
  while (p[p.length - 1] !== ld.to && p.length < 12) {
    const nx = hintNext(p[p.length - 1], ld.to, nodes, forms3, p);
    if (!nx || !oneApart(p[p.length - 1], nx)) break;
    p.push(nx);
  }
  if (p[p.length - 1] !== ld.to || p.length - 1 !== ld.best) err(`ladder ${n}: hints ${p.join(' ')}`);
  seenLadders.add(`${ld.from}>${ld.to}`);
}
if (seenLadders.size < DAYS * 0.9) err(`ladder: only ${seenLadders.size} different ladders in ${DAYS} days`);
// a hint from a word off the dictionary still leads on; a dead end — none
const ld1 = makeLadder(nodes, words, 1, forms3);
const off = neighbours(ld1.from, forms3).find((k) => !nodes.has(k));
if (off && !hintNext(off, ld1.to, nodes, forms3, [ld1.from, off])) err('ladder: no hint from a form');
const eqL = (a: unknown, b: unknown, m: string) => JSON.stringify(a) !== JSON.stringify(b) && err(`ladder: ${m} ${JSON.stringify(a)}`);
eqL([oneApart('אבג', 'אבד'), oneApart('אבג', 'אדה'), oneApart('אבג', 'אבג')], [true, false, false], 'oneApart');
eqL(rungs(3, [2], false), '🟩🟨🟩', 'rungs');
eqL(rungs(0, [], true), '⬜', 'rungs, gave up');
const ls = ladderStats({ '2026-12-10': [3, 0], '2026-12-11': [4, 1], '2026-12-13': [0, 0] }, '2026-12-14');
if (ls.streak !== 0 || ls.won !== 2 || ls.played !== 3) err(`ladder: stats ${JSON.stringify(ls)}`);
const ls2 = ladderStats({ '2026-12-10': [3, 0], '2026-12-11': [4, 1], '2026-12-13': [3, 0] }, '2026-12-14');
if (ls2.streak !== 3) err(`ladder: streak over Shabbat ${JSON.stringify(ls2)}`);

// ——— «Слово дня»: a look-alike letter (владелец, 15.12.2026: набрал איכח — «איכה есть такое слово») ———
{
  const f4 = new Set<string>(JSON.parse(readFileSync(FORMS_FILE, 'utf8')));
  const fix = lookalikeFix('איכח', (w) => f4.has(w));
  if (fix?.word !== 'איכה') err(`word-day: איכח should suggest איכה, got ${JSON.stringify(fix)}`);
  if (lookalikeFix('אנוש', () => false)) err('word-day: no suggestion when no word fits');
}

// ——— the texts ———
const keys = Object.keys(ru).filter((k) => /^(grp|tg|wd|wl)\./.test(k) || /^home\.(wd|grp|wl)/.test(k));
if (keys.length < 60) err(`texts: only ${keys.length} keys`);
for (const [lang, m] of Object.entries({ en, de, he, uk }) as [string, Record<string, unknown>][]) for (const k of keys) if (!m[k]) err(`texts: ${lang} has no ${k}`);

if (errors.length) {
  console.error(errors.slice(0, 40).join('\n'));
  console.error(`check-word-games: ${errors.length} errors`);
  process.exit(1);
}
console.log(`check-word-games: «Четвёрки» — ${DAYS} days ok; «Слово дня» — ${list.length} words, ${forms.size} forms; «Лестница слов» — ${DAYS} days, ${nodes.size} words, ${forms3.size} forms`);
