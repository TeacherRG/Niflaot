/**
 * «Мишне Тора — глава в день» (src/core/rambam.ts, scripts/fetch-rambam.py): the cycle, the chapter texts, the slides,
 * the dictionary of the words. Also exports `rambamAhead` — till when chapters with text / words / slides are ready (ahead.ts).
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { HDate } from '@hebcal/core';
import { SICHOT } from '../src/sichot';
import { tanyaKey, tanyaWords, type TanyaText, type TanyaWords } from '../src/core/tanya';
import { BOOKS, addDays, chapterOn, heNum, wordKey, type RambamText, type Slide } from '../src/core/rambam';
import { styleErrors } from './style-rules';

const PUB = new URL('../public/rambam/', import.meta.url);
const read = <T>(p: string): T | null => (existsSync(new URL(p, PUB)) ? JSON.parse(readFileSync(new URL(p, PUB), 'utf8')) : null);
const dict: Record<string, unknown> = read('words/ru.json') ?? {};

/** the last day (from `from`) up to which every day passes `ok` */
function upTo(from: string, ok: (d: string) => boolean) {
  let d = from;
  let last = '—';
  for (let i = 0; i < 400 && ok(d); i++, d = addDays(d, 1)) last = d;
  return last;
}
const hasText = (d: string) => !chapterOn(d).book.path || existsSync(new URL(`text/${chapterOn(d).id}.json`, PUB));
const hasWords = (d: string) => {
  const t = read<RambamText>(`text/${chapterOn(d).id}.json`);
  return !!t && t.he.every((h) => h.split(/\s+/).every((w) => !wordKey(w) || wordKey(w) in dict));
};
const hasSlides = (d: string) => existsSync(new URL(`slides/${chapterOn(d).id}/slides.json`, PUB));
export const rambamAhead = (today: string) => ({ text: upTo(today, hasText), words: upTo(today, hasWords), slides: upTo(today, hasSlides) });

// «Тания — урок в день»: the portions of a date (as tanyaKeys in src/core/tanya.ts) and whether they have text / slides
// (owner, 11.12.2026: «слайды на Танию не готовы — делать их заранее и вместе с текстами»)
const tanyaIx = JSON.parse(readFileSync(new URL('../tanya/index.json', PUB), 'utf8')) as Record<'m' | 'p', Record<string, string>>;
export function tanyaPortions(iso: string): string[] {
  const h = new HDate(new Date(`${iso}T12:00:00`));
  const kind = h.isLeapYear() ? 'm' : 'p';
  const keys = [`${h.getMonth()}-${h.getDate()}`];
  if (h.getDate() === 29 && h.daysInMonth() === 29) keys.push(`${h.getMonth()}-30`);
  return keys.map((k) => tanyaIx[kind][k]).filter(Boolean);
}
const tyHas = (d: string, what: 'text' | 'slides') =>
  tanyaPortions(d).every((id) => existsSync(new URL(what === 'text' ? `../tanya/text/${id}.json` : `../tanya/slides/${id}/slides.json`, PUB)));
const TANYA_WORDS = Object.fromEntries(
  (['ru', 'en', 'de'] as const).map((l) => [l, JSON.parse(readFileSync(new URL(`../tanya/words/${l}.json`, PUB), 'utf8'))]),
) as Record<'ru' | 'en' | 'de', TanyaWords>;
const tanyaTokens = (id: string) => {
  const x = JSON.parse(readFileSync(new URL(`../tanya/text/${id}.json`, PUB), 'utf8')) as TanyaText;
  return x.sections.flatMap((s) => [s.title ?? '', ...s.paras]).flatMap((p) => tanyaWords(p.replace(/<[^>]*>/g, '')).filter((w) => w.w).map((w) => w.s));
};
/** the words of a portion that the window over a word knows nothing about */
export const tanyaUnknown = (id: string) => tanyaTokens(id).filter((w) => !(tanyaKey(w) in TANYA_WORDS.ru));
export const tanyaAhead = (today: string) => ({ words: upTo(today, (d) => tanyaPortions(d).every((id) => !tanyaUnknown(id).length)), text: upTo(today, (d) => tyHas(d, 'text')), slides: upTo(today, (d) => tyHas(d, 'slides')) });
/** the days of the next `n` days whose Tanya portion has no slides yet — with the portion id */
export const tanyaMissing = (today: string, n = 14) =>
  Array.from({ length: n }, (_, i) => addDays(today, i)).flatMap((d) => tanyaPortions(d).filter((id) => !tyHas(d, 'slides')).map((id) => `${d} ${id}`));

const errors: string[] = [];
// every word of the dictionary — in the Tanakh dictionary («Мои слова») or in «Слова ґалахи» with its general meaning
const lexicon: Record<string, [string, string]> = read('words/lexicon-ru.json') ?? {};
for (const [k, e] of Object.entries(dict as Record<string, string[]>)) {
  // '' — a fragment of a verse reference «(א», «כא)», or a word without vowels: translated where it stands, not a dictionary word
  if (!e[2] && e[2] !== '') errors.push(`word ${k}: neither in the Tanakh dictionary nor in «Слова ґалахи» (lexicon-ru.txt)`);
  else if (e[2].startsWith('h:') && !lexicon[e[2].slice(2)]?.[1]) errors.push(`word ${k}: «Слова ґалахи» has no ${e[2]}`);
}
// a verb — in the infinitive, in Hebrew and in translation (owner, 30.11.2026: וְחָזַר — «возвращаться», основная форма לַחְזֹר, не חָזַר)
const d = dict as Record<string, string[]>;
for (const [k, tr, base] of [['וחזר', 'возвращаться', 'לַחְזֹר'], ['נכנס', 'войти', 'לְהִכָּנֵס'], ['ושחט', 'зарезать', 'לִשְׁחֹט']])
  if (d[k] && ((d[k][3] ?? d[k][0]) !== tr || d[k][1] !== base)) errors.push(`word ${k}: «${d[k][3] ?? d[k][0]}», ${d[k][1]} — expected «${tr}», ${base}`);
// the window shows the translation of the form itself and, opposite the dictionary form, its own meaning (owner, 02.12.2026:
// «и придавит» was replaced by «надавить» and stood twice)
if (d['וידרס'] && d['וידרס'][0] === d['וידרס'][3]) errors.push('word וידרס: the translation of the form is the dictionary meaning again');
if (lexicon['חזר'] && (lexicon['חזר'] as string[])[3] !== 'לַחְזֹר') errors.push('«Слова ґалахи» חָזַר: no infinitive לַחְזֹר');
// homonyms are separate entries (owner, 30.11.2026): by the vowels of the text — חָלָב «молоко» ≠ חֵלֶב «жир», אֵם «мать» ≠ אִם «если»;
// a Tanakh namesake that is another word is not linked — כָּבֵד «печень» is 3516, not «тяжёлый» 3515
for (const [w, id] of [['חָלָב', '2461'], ['חלב', '2459'], ['אֵם', '517'], ['אם', '518'], ['הכבד', '3516']] as const)
  if (d[w]?.[2] !== id) errors.push(`homonym ${w}: ${d[w]?.[2]} — expected ${id}`);
if (!d['עֻבָר'] || d['עֻבָר'][2] === d['עבר']?.[2]) errors.push('homonym עֻבָּר «плод» shares the entry of עָבַר');
// a dictionary form is a word without its prefix letters (30.11.2026: וְאִם, שֶׁאֵין were written as «Слова ґалахи» of their own);
// the keys they had — in src/rambam/words/renamed-keys.json, each to a key that is there now (the Tanakh dictionary or «Слова ґалахи»)
const PREFIXED = /^(?:[וּ]|ו[\u05B0\u05B4-\u05B8]|שׁ\u05B6)/;
const KEEP = new Set(['וֵשֶׁט', "וְגוֹ'", 'וַדַּאי', 'וַדָּאִי', 'וָלָד', 'וָו', 'וַרְדָּא', 'וֶרֶד', 'וָהָלְאָה', 'שֶׁמָּא', 'שֶׁלּוֹ', 'שֶׁלָּנוּ', 'שֶׁלָּהּ', 'שֶׁלָּהֶן', 'שֶׁלְּךָ', 'שֶׁלָּהֶם', 'שֶׁלִּי', 'שֶׁלָּךְ', 'שֶׁלָּכֶם', 'שֶׁלָּן']);
for (const [k, e] of Object.entries(lexicon))
  if (PREFIXED.test(e[0].normalize('NFC')) && !KEEP.has(e[0].normalize('NFC'))) errors.push(`«Слова ґалахи» ${k}: ${e[0]} — a dictionary form without the prefix (ו, שֶׁ)`);
const tanakhIds = new Set((JSON.parse(readFileSync(new URL('../src/tanakh/words.json', import.meta.url), 'utf8')) as { words: { id: string }[] }).words.map((w) => w.id));
const renamed: Record<string, string> = JSON.parse(readFileSync(new URL('../src/rambam/words/renamed-keys.json', import.meta.url), 'utf8'));
for (const [a, b] of Object.entries(renamed))
  if (!a.startsWith('h:') || (b.startsWith('h:') ? !lexicon[b.slice(2)] : !tanakhIds.has(b)) || renamed[b]) errors.push(`renamed-keys.json: ${a} → ${b}`);
const terms: { t: Record<string, [string, string]>; w: Record<string, string> } = read('words/terms-ru.json') ?? { t: {}, w: {} };
for (const [k, [name, what]] of Object.entries(terms.t)) if (!name || !what || what.length > 90) errors.push(`term ${k}: name and one short line (≤ 90)`);
for (const [w, k] of Object.entries(terms.w)) if (!terms.t[k] || !(w in dict)) errors.push(`term of ${w}: ${k}`);
// the English dictionary (owner, 02.12.2026: «давай английский»): the same words, bases and links as Russian, English text
{
  const en: Record<string, string[]> = read('words/en.json') ?? {};
  const lexEn: Record<string, string[]> = read('words/lexicon-en.json') ?? {};
  const termsEn: { t: Record<string, [string, string]> } = read('words/terms-en.json') ?? { t: {} };
  const latin = (s: string | undefined) => !!s && !/[\u0400-\u04FF\u0590-\u05FF]/.test(s);
  if (Object.keys(en).length !== Object.keys(d).length) errors.push(`en.json: ${Object.keys(en).length} words, ru.json ${Object.keys(d).length}`);
  for (const [k, e] of Object.entries(d)) {
    const x = en[k];
    if (!x || x[1] !== e[1] || x[2] !== e[2]) errors.push(`en.json ${k}: not the base and link of ru.json`);
    else if (!latin(x[0]) || (x.length > 3 && !latin(x[3]))) errors.push(`en.json ${k}: «${x[0]}» / «${x[3]}» — not English`);
    if (x && /\b(?:Satan|Psalms?|God|Lord)\b/.test(`${x[0]} ${x[3] ?? ''}`)) errors.push(`en.json ${k}: «${x[0]}» — G-d, L-rd, accuser, Tehillim`);
  }
  for (const [k, e] of Object.entries(lexicon)) if (!lexEn[k] || lexEn[k][0] !== e[0] || !latin(lexEn[k][1])) errors.push(`lexicon-en.json ${k}: no English meaning`);
  for (const k of Object.keys(terms.t)) if (!termsEn.t[k]?.[1] || /[\u0400-\u04FF]/.test(termsEn.t[k][1])) errors.push(`terms-en.json ${k}: no English line`);
  if (en['וידרס'] && en['וידרס'][0] === en['וידרס'][3]) errors.push('en.json וידרס: the translation of the form is the dictionary meaning again');
}
// the German dictionary (owner, 30.12.2026: «давай и Мишне Тора тоже»): the same words, bases and links, German text in the style of de.chabad.org
{
  const de: Record<string, string[]> = read('words/de.json') ?? {};
  const lexDe: Record<string, string[]> = read('words/lexicon-de.json') ?? {};
  const termsDe: { t: Record<string, [string, string]> } = read('words/terms-de.json') ?? { t: {} };
  const bad = (s: string | undefined) => (!s ? 'empty' : /[\u0400-\u04FF]/.test(s) ? 'Cyrillic' : styleErrors('de', s)[0]);
  if (Object.keys(de).length !== Object.keys(d).length) errors.push(`de.json: ${Object.keys(de).length} words, ru.json ${Object.keys(d).length}`);
  for (const [k, e] of Object.entries(d)) {
    const x = de[k];
    if (!x || x[1] !== e[1] || x[2] !== e[2]) errors.push(`de.json ${k}: not the base and link of ru.json`);
    else if (bad(x[0]) || (x.length > 3 && bad(x[3]))) errors.push(`de.json ${k}: «${x[0]}» / «${x[3]}» — ${bad(x[0]) ?? bad(x[3])}`);
  }
  for (const [k, e] of Object.entries(lexicon)) if (!lexDe[k] || lexDe[k][0] !== e[0] || bad(lexDe[k][1])) errors.push(`lexicon-de.json ${k}: no German meaning (${bad(lexDe[k]?.[1])})`);
  for (const [k, e] of Object.entries(lexicon)) if (lexDe[k] && (lexDe[k][2] ?? 0) !== (e[2] ?? 0)) errors.push(`lexicon-de.json ${k}: the «in Tanakh» mark is not that of lexicon-ru.json`);
  for (const k of Object.keys(terms.t)) if (bad(termsDe.t[k]?.[1]) || bad(termsDe.t[k]?.[0])) errors.push(`terms-de.json ${k}: no German line`);
}
if (BOOKS.reduce((a, b) => a + b.ch, 0) !== 1017) errors.push('the cycle is not 1017 days');
// 13–14 Kislev 5787 — chapters 13 and 14 of Forbidden Foods (as chabad.org, hebcal)
if (chapterOn('2026-11-23').id !== 'forbidden-foods-13' || chapterOn('2026-11-24').id !== 'forbidden-foods-14') errors.push('the cycle: 23.11.2026 must be Forbidden Foods 13');
if (heNum(15) !== 'טו' || heNum(16) !== 'טז' || heNum(28) !== 'כח') errors.push('heNum');
for (const f of readdirSync(new URL('text/', PUB))) {
  const t = read<RambamText>(`text/${f}`)!;
  if (!t.he.length || t.he.length !== t.en.length) errors.push(`${f}: Hebrew ${t.he.length}, English ${t.en.length} halachot`);
  if (t.he.some((h) => /[a-zA-Z<>]/.test(h))) errors.push(`${f}: Latin letters or tags in the Hebrew`);
  if (t.he.some((h) => /יהוה|אלהים/.test(h.replace(/[֑-ׇ]/g, '')))) errors.push(`${f}: a Name in full spelling (ה׳, אלקים — as in the lessons)`);
}
if (existsSync(new URL('slides/', PUB)))
  for (const id of readdirSync(new URL('slides/', PUB))) {
    const t = read<RambamText>(`text/${id}.json`);
    const s = read<{ slides: Slide[] }>(`slides/${id}/slides.json`)?.slides ?? [];
    if (!t) errors.push(`slides ${id}: no text of the chapter`);
    // a slide may cover several halachot and overlap its neighbours (NotebookLM groups them) — its label is kept as it is
    const covered = new Set<number>();
    s.forEach((x, k) => {
      const at = `slides ${id} #${k + 1}`;
      if (!x.title || !x.text) errors.push(`${at}: no title / text (the alt of the image, the AI teacher)`);
      if (x.h <= x.w) errors.push(`${at}: the slide lies down — a book page is A4 upright (npx tsx scripts/rambam-make-slides.ts ${id})`);
      if (!existsSync(new URL(`../../rambam-slides/${id}/${x.img}`, PUB))) errors.push(`${at}: no image rambam-slides/${id}/${x.img}`);
      if (!x.hl) return;
      const [a, b] = x.hl;
      if (!(a >= 1 && b >= a && (!t || b <= t.he.length))) errors.push(`${at}: halachot ${a}–${b} outside the chapter`);
      for (let n = a; n <= b; n++) covered.add(n);
    });
    const missed = t && covered.size ? t.he.map((_, i) => i + 1).filter((n) => !covered.has(n)) : [];
    if (missed.length) errors.push(`slides ${id}: no slide for halachot ${missed.join(', ')}`);
  }
// «Сиха Ребе — текст и слайды» (src/sichot): each talk of the list has its text; its slides cover every section; the images are there
const SICHOT_DIR = new URL('../sichot/', PUB);
for (const { id } of SICHOT) {
  const t = existsSync(new URL(`${id}/text.json`, SICHOT_DIR)) ? (JSON.parse(readFileSync(new URL(`${id}/text.json`, SICHOT_DIR), 'utf8')) as { sections: { paras: string[] }[] }) : null;
  if (!t || !t.sections.length || t.sections.some((x) => !x.paras.length)) {
    errors.push(`sicha ${id}: no text (public/sichot/${id}/text.json)`);
    continue;
  }
  if (!existsSync(new URL(`${id}/slides.json`, SICHOT_DIR))) continue; // slides may come later
  const s = (JSON.parse(readFileSync(new URL(`${id}/slides.json`, SICHOT_DIR), 'utf8')) as { slides: Slide[] }).slides;
  const covered = new Set<number>();
  s.forEach((x, k) => {
    const at = `sicha ${id} slide ${k + 1}`;
    if (!x.title || !x.text) errors.push(`${at}: no title / text`);
    if (!existsSync(new URL(`../../rambam-slides/sicha-${id}/${x.img}`, PUB))) errors.push(`${at}: no image rambam-slides/sicha-${id}/${x.img}`);
    if (!x.hl) return;
    if (!(x.hl[0] >= 1 && x.hl[1] >= x.hl[0] && x.hl[1] <= t.sections.length)) errors.push(`${at}: sections ${x.hl.join('–')} outside the talk`);
    for (let n = x.hl[0]; n <= x.hl[1]; n++) covered.add(n);
  });
  const missed = t.sections.map((_, i) => i + 1).filter((n) => !covered.has(n));
  if (missed.length) errors.push(`sicha ${id}: no slide for sections ${missed.join(', ')}`);
}
// the window over a word of the Tanya (scripts/tanya-words.py)
{
  const { ru, en, de } = TANYA_WORDS;
  const tanDe = JSON.parse(readFileSync(new URL('../src/tanakh/words/de.json', import.meta.url), 'utf8')) as Record<string, string>;
  const tan = JSON.parse(readFileSync(new URL('../src/tanakh/words/ru.json', import.meta.url), 'utf8')) as Record<string, string>;
  const lex = (read<Record<string, unknown>>('words/lexicon-ru.json') ?? {}) as Record<string, unknown>;
  if (Object.keys(ru).length !== Object.keys(en).length || Object.keys(ru).length !== Object.keys(de).length) errors.push('tanya words: ru, en and de differ');
  for (const [k, e] of Object.entries(ru)) {
    const [tr, base, id, , , own] = e;
    if (id && !(id.startsWith('h:') ? id.slice(2) in lex : id in tan)) errors.push(`tanya words: ${k} — no ${id} in the dictionaries`);
    if (!tr && !own && !id) errors.push(`tanya words: ${k} — no meaning`);
    if (base && /[а-яa-z]/i.test(base)) errors.push(`tanya words: ${k} — the base form is not Hebrew`);
    if (/(^|[^а-яё-])(Бог|бог[а-я]*|Господ|[Бб]ожеств)/.test(`${tr} ${own ?? ''}`) || /\b(God|Lord|Psalm)\b/.test(en[k].join(' '))) errors.push(`tanya words: ${k} — Divine Names`);
    if (/[а-яё]/i.test(`${en[k]?.[0]} ${en[k]?.[5] ?? ''}`)) errors.push(`tanya words: ${k} — Russian in English`);
    // German (src/tanya/words/de): the same word, a translation wherever the Russian file has one; a halachah word carries its German meaning
    const g = de[k];
    const gt = `${g?.[0] ?? ''} ${g?.[5] ?? ''}`;
    if (!g || !!g[0] !== !!tr || g[1] !== base || g[2] !== id || (own && !g[5])) errors.push(`tanya words: ${k} — German differs from Russian`);
    else if (id && (id.startsWith('h:') ? !g[5] : !(id in tanDe))) errors.push(`tanya words: ${k} — no German meaning of ${id}`);
    if (/[а-яё]/i.test(gt)) errors.push(`tanya words: ${k} — Russian in German`);
    for (const x of styleErrors('de', gt)) errors.push(`tanya words: ${k} — German style: ${x}`);
  }
  // the page finds the words by the same keys as the script; the words of a homograph — by their vowels
  for (const [w, want] of [['עוֹלָם', 'мир'], ['לִבְרָכָה:', 'благословенна'], ['פרק', 'глава'], ['יד', '14'], ['ה׳', 'Г-сподь']] as const)
    if (!ru[tanyaKey(w)]?.[0].includes(want)) errors.push(`tanya words: ${w} — not «${want}»`);
  const all = Object.values(tanyaIx.m).flatMap(tanyaTokens);
  const known = all.filter((w) => tanyaKey(w) in ru).length / all.length;
  if (known < 0.9) errors.push(`tanya words: only ${Math.round(known * 100)} % of the words are known`);
}

// «Тания — урок в день» (scripts/fetch-tanya.py): every day of both years has its portion, the slides fit the portion
{
  const TY = new URL('../tanya/', PUB);
  const ix = JSON.parse(readFileSync(new URL('index.json', TY), 'utf8')) as { m: Record<string, string>; p: Record<string, string> };
  if (Object.keys(ix.m).length < 383 || Object.keys(ix.p).length < 353) errors.push('tanya: the index lacks days');
  for (const id of new Set([...Object.values(ix.m), ...Object.values(ix.p)]))
    if (!existsSync(new URL(`text/${id}.json`, TY))) errors.push(`tanya: no text ${id}`);
  const dir = new URL('slides/', TY);
  for (const id of existsSync(dir) ? readdirSync(dir) : []) {
    const t = JSON.parse(readFileSync(new URL(`text/${id}.json`, TY), 'utf8')) as { sections: unknown[] };
    const sl = JSON.parse(readFileSync(new URL(`${id}/slides.json`, dir), 'utf8')).slides as Slide[];
    sl.forEach((x, k) => {
      const at = `tanya ${id} slide ${k + 1}`;
      if (!x.title || !x.text) errors.push(`${at}: no title / text`);
      if (x.h <= x.w) errors.push(`${at}: the slide lies down — a book page is A4 upright (tanya-make-pages.ts ${id}, or rambam-make-slides.ts tanya-${id} for the owner's pictures)`);
      if (!existsSync(new URL(`../../rambam-slides/tanya-${id}/${x.img}`, PUB))) errors.push(`${at}: no image`);
      if (x.hl && !(x.hl[0] >= 1 && x.hl[1] >= x.hl[0] && x.hl[1] <= t.sections.length)) errors.push(`${at}: paragraphs ${x.hl.join('–')} outside the portion`);
    });
  }
}
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
if (import.meta.url === `file://${process.argv[1]}`) console.log(`rambam: OK (${readdirSync(new URL('text/', PUB)).length} chapters, ${Object.keys(dict).length} words)`);
