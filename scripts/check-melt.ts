/**
 * «Тающий стих» (src/core/melt.ts, src/core/meltTexts.ts): the Hebrew of the collection is the Hebrew of the Torah codex,
 * the Tehillim and the siddur; translations on ru/en/de with the Names as the project writes them; the levels melt
 * the words in a steady order; learning and review follow the rules; the texts of the page exist in all languages.
 */
import { readFileSync } from 'node:fs';
import { MELT_TEXTS } from '../src/core/meltTexts';
import { INTERVALS, LEVELS, dayOf, dueUnits, finishLevel, hiddenAt, hiddenCount, splitWords, startLevel, tilesOf, bare, firstKey, isName, noNikud, addMine, removeMine, type MeltStore } from '../src/core/melt';
import { meltTile } from '../src/core/zipReminder';
import { meltSlug, meltSpoken } from '../src/core/meltSpeech';
import ru from '../src/i18n/locales/ru';
import en from '../src/i18n/locales/en';
import de from '../src/i18n/locales/de';
import he from '../src/i18n/locales/he';
import uk from '../src/i18n/locales/uk';

const errors: string[] = [];
const fail = (m: string) => errors.push(m);
const BOOKS: Record<string, string> = { Genesis: 'Genesis', Leviticus: 'Leviticus', Numbers: 'Numbers', Deuteronomy: 'Deuteronomy' };
const torah = new Map<string, Record<string, string>>();
const siddur = (JSON.parse(readFileSync('public/reading/siddur/shacharit-he.json', 'utf8')).sections as { lines: string[] }[])
  .flatMap((s) => s.lines)
  .map((l) => splitWords(l.replace(/⟦[^⟧]*⟧/g, ' ')).join(' '));

const ids = new Set<string>();
for (const x of MELT_TEXTS) {
  if (ids.has(x.id)) fail(`${x.id}: twice`);
  ids.add(x.id);
  if (!/^[a-z-]+$/.test(x.id) || x.id.startsWith('ps')) fail(`${x.id}: an id of letters and «-», not «ps…» (the Tehillim chapters)`);
  for (const l of ['ru', 'en', 'de'] as const) if (!x.title[l] || !x.ref[l]) fail(`${x.id}: no title / ref in ${l}`);
  if (!x.units.length) fail(`${x.id}: no units`);
  x.units.forEach((u, i) => {
    const w = splitWords(u.he).join(' ');
    let want: string | undefined;
    const m = u.src.match(/^(\w+) (\d+):(\d+)$/);
    if (u.src === 'siddur') {
      if (!siddur.some((line) => line.includes(w))) fail(`${x.id}[${i}]: not in the siddur: ${w}`);
    } else if (m && m[1] === 'Psalms') {
      const v = JSON.parse(readFileSync(`public/reading/tehillim/${m[2]}.json`, 'utf8')).v[Number(m[3]) - 1] as string;
      want = splitWords(v).join(' ');
    } else if (m && BOOKS[m[1]]) {
      if (!torah.has(m[1])) torah.set(m[1], JSON.parse(readFileSync(`public/reading/torah/text/${m[1]}.json`, 'utf8')));
      want = splitWords(torah.get(m[1])![`${m[2]}:${m[3]}`] ?? '').join(' ');
    } else fail(`${x.id}[${i}]: unknown source ${u.src}`);
    if (want !== undefined && want !== w) fail(`${x.id}[${i}]: ${u.src} differs:\n  ours  ${w}\n  text  ${want}`);
    if (/[֑-֯]/.test(u.he)) fail(`${x.id}[${i}]: cantillation left`);
    for (const l of ['ru', 'en', 'de'] as const) {
      const tr = u.tr[l];
      if (!tr) fail(`${x.id}[${i}]: no ${l} translation`);
      if (/<|>/.test(tr)) fail(`${x.id}[${i}] ${l}: HTML`);
      if (l === 'ru' && /(^|[^-])\b(Бог|Господ)/.test(tr)) fail(`${x.id}[${i}] ru: the Name — Б-г, Г-сподь`);
      if (l === 'en' && /\b(God|Lord)\b/.test(tr)) fail(`${x.id}[${i}] en: the Name — G-d, the L-rd`);
      if (l === 'de' && /\b(Gott|Herr|Psalm)\b/.test(tr)) fail(`${x.id}[${i}] de: G-tt, der Ewige, Tehillim`);
    }
  });
}

// the levels: the same melting order, more words a level; all words from level 4
for (const n of [1, 2, 3, 6, 9, 20]) {
  let prev = new Set<number>();
  for (let l = 0; l <= LEVELS; l++) {
    const h = hiddenAt('t:0', n, l);
    if (h.size !== hiddenCount(n, l)) fail(`hiddenAt ${n}/${l}: ${h.size}`);
    if (l >= 4 && h.size !== n) fail(`level ${l} hides all`);
    if (l >= 1 && !h.size) fail(`level ${l} hides at least one`);
    for (const i of prev) if (!h.has(i)) fail(`hiddenAt ${n}/${l}: word ${i} came back`);
    prev = h;
  }
}
const pool = MELT_TEXTS.flatMap((x) => x.units.flatMap((u) => splitWords(u.he)));
for (const x of MELT_TEXTS)
  x.units.forEach((u, i) => {
    const w = splitWords(u.he);
    for (let l = 1; l <= LEVELS; l++) {
      const h = hiddenAt(`${x.id}:${i}`, w.length, l);
      const tiles = tilesOf(w, h, l, pool, `${x.id}:${i}:${l}`);
      const need = [...h].map((k) => bare(w[k])).sort();
      const own = tiles.filter((t) => w.some((y) => bare(y) === bare(t))).map(bare).sort();
      if (need.join() !== own.join()) fail(`${x.id}:${i} level ${l}: tiles ≠ hidden words`);
      if (tiles.length !== h.size + (l >= 3 ? 2 : 0)) fail(`${x.id}:${i} level ${l}: ${tiles.length} tiles`);
    }
  });

// learning and review
const D = '2026-12-09';
const d0 = dayOf(D);
const at = (n: number) => new Date((d0 + n) * 864e5 + 12 * 3600e3).toISOString().slice(0, 10);
let s: MeltStore = { u: {} };
if (startLevel(s.u.a) !== 0) fail('a new unit starts by reading');
for (let l = 0; l < LEVELS; l++) {
  const r = finishLevel(s, 'a', l, 0, D);
  if (r.outcome !== 'level') fail(`level ${l}: ${r.outcome}`);
  s = r.store;
  if (startLevel(s.u.a) !== l + 1) fail(`after level ${l} — level ${l + 1}`);
}
const bad = finishLevel(s, 'a', LEVELS, 3, D);
if (bad.outcome !== 'fail' || bad.store.u.a[0] !== LEVELS - 1) fail('three mistakes — the level again');
let r = finishLevel(s, 'a', LEVELS, 2, D);
if (r.outcome !== 'learned' || r.store.u.a.join() !== [LEVELS, 1, d0 + 1].join()) fail(`learned: ${r.outcome} ${r.store.u.a}`);
s = r.store;
if (dueUnits(s, D).length || dueUnits(s, at(1)).join() !== 'a') fail('due tomorrow');
if (finishLevel(s, 'a', LEVELS, 0, D).outcome !== 'practice') fail('not due — practice');
r = finishLevel(s, 'a', LEVELS, 0, at(1));
if (r.outcome !== 'review' || r.store.u.a.join() !== [LEVELS, 2, d0 + 1 + INTERVALS[2]].join()) fail(`review: ${r.store.u.a}`);
r = finishLevel(r.store, 'a', LEVELS, 3, at(9));
if (r.outcome !== 'forgot' || startLevel(r.store.u.a) !== LEVELS - 1) fail('a failed review — back to level 4');
const tile = meltTile(JSON.stringify(s), at(1));
if (tile.due !== 1 || tile.learned !== 1) fail(`meltTile: ${JSON.stringify(tile)}`);


// the settings: no vowels keeps the letters, the first letter of «Первые буквы», no Name among the strange tiles
for (const x of MELT_TEXTS)
  for (const u of x.units)
    for (const w of splitWords(u.he)) {
      const n = noNikud(w);
      if (bare(n) !== bare(w) || /[\u05B0-\u05BD\u05C1\u05C2\u05C7]/.test(n)) fail(`noNikud ${w} → ${n}`);
      if (!/^[אבגדהוזחטיכלמנסעפצקרשת]$/.test(firstKey(w))) fail(`firstKey ${w}: ${firstKey(w)}`);
    }
if (firstKey('מֶלֶךְ') !== 'מ' || firstKey('ךְ') !== 'כ') fail('firstKey: a final letter is typed as the regular one');
for (const w of ['יְהוָה', 'וַיהוָה', 'אֱלֹהִים', 'אֱלֹהֵינוּ', 'שַׁדַּי']) if (!isName(w)) fail(`isName ${w}`);
for (const w of ['שְׁמַע', 'יִשְׂרָאֵל', 'הַמַּלְאָךְ']) if (isName(w)) fail(`not a Name: ${w}`);
{
  const pool = MELT_TEXTS.flatMap((x) => x.units.flatMap((u) => splitWords(u.he)));
  for (const x of MELT_TEXTS)
    for (const [i, u] of x.units.entries()) {
      const words = splitWords(u.he);
      const own = new Set(words.map(bare));
      for (let lv = 3; lv <= LEVELS; lv++)
        for (let round = 0; round < 6; round++) {
          const tiles = tilesOf(words, hiddenAt(`${x.id}:${i}`, words.length, lv, round), lv, pool, `${x.id}:${lv}:${round}`);
          for (const w of tiles) if (!own.has(bare(w)) && isName(w)) fail(`${x.id}: a Name as a strange tile`);
        }
    }
}


// «Мои стихи из Мишлей»: added once, kept through the levels, taken out without losing the progress
{
  let m: MeltStore = addMine(addMine({ u: {} }, 'pr3:4'), 'pr3:4');
  m = addMine(m, 'pr1:6');
  if (m.m?.join() !== 'pr3:4,pr1:6') fail(`addMine: ${m.m}`);
  const r = finishLevel(m, 'pr3:4', 1, 0, D);
  if (r.store.m?.join() !== 'pr3:4,pr1:6' || !r.store.u['pr3:4']) fail('finishLevel keeps «my verses»');
  const x = removeMine(r.store, 'pr3:4');
  if (x.m?.join() !== 'pr1:6' || !x.u['pr3:4']) fail('removeMine keeps the progress');
}

// the texts of the page
const keys = Object.keys(ru).filter((k) => k.startsWith('ml.') || k.startsWith('home.ml'));
if (keys.length < 40) fail(`ml.* keys: ${keys.length}`);
for (const [l, m] of Object.entries({ en, de, he, uk }) as [string, Record<string, string>][])
  for (const k of keys) if (!m[k]) fail(`${l}: no ${k}`);

// the voice (src/core/meltSpeech.ts): every verse says something, no Name is said, no cantillation
{
  const say = (id: string, he: string) => {
    const s = meltSpoken(he);
    if (!s) fail(`${id}: nothing to say`);
    if (/[\u0591-\u05AF]/.test(s)) fail(`${id}: cantillation in the voice`);
    for (const w of s.split(/[\s־]+/).map((x) => x.replace(/[\u0591-\u05C7]/g, ''))) if (/יהוה|^[ובלכמהש]{0,2}אלהי/.test(w)) fail(`${id}: a Name said aloud — ${s}`);
  };
  for (const x of MELT_TEXTS) x.units.forEach((u) => say(x.id, u.he));
  for (let c = 1; c <= 31; c++) (JSON.parse(readFileSync(`public/reading/mishlei/${c}.json`, 'utf8')) as { v: string[][] }).v.forEach((v, i) => say(`pr${c}:${i + 1}`, v[0]));
  for (let c = 1; c <= 150; c++) (JSON.parse(readFileSync(`public/reading/tehillim/${c}.json`, 'utf8')) as { v: string[] }).v.forEach((v, i) => say(`ps${c}:${i + 1}`, v));
  if (meltSpoken('שְׁמַע יִשְׂרָאֵל יְהוָה אֱלֹהֵינוּ') !== 'שְׁמַע יִשְׂרָאֵל הַשֵּׁם אֱלֹקֵינוּ') fail('the Names in the voice');
  if (meltSlug('ps23') !== 'melt-ps23' || meltSlug('pr3') !== 'melt-pr3' || meltSlug('shema') !== 'melt-texts') fail('meltSlug');
}

if (errors.length) {
  console.error(`✗ melt: ${errors.length}\n` + errors.slice(0, 40).join('\n'));
  process.exit(1);
}
console.log(`✓ melt: ${MELT_TEXTS.length} texts, ${MELT_TEXTS.reduce((a, x) => a + x.units.length, 0)} verses, levels and reviews`);
