/**
 * «Цепочка» (src/core/chain.ts, src/core/chainLists.ts): every link — Hebrew with vowels and a name on ru/en/de, no Name of the
 * Most High, no two links of a part alike; the kings — as in the chronology; the steps, learning and reviews follow the rules;
 * the tiles hold the chain and at most two strangers; the texts of the page exist in all languages.
 */
import { readFileSync } from 'node:fs';
import { CHAIN_GROUPS, CHAIN_LISTS, CHAIN_TR, chainList } from '../src/core/chainLists';
import { chainDueParts, chainLearned, chainTiles, finishStep, startStep, type ChainStore } from '../src/core/chain';
import { INTERVALS, bare, dayOf, firstKey, isName } from '../src/core/melt';
import { chainTile } from '../src/core/zipReminder';
import { decodeFamily, editIndex, encodeFamily, familyIndex, familyTiles, normFamily, putFamily } from '../src/core/chainFamily';
import { PARSHA_CHAINS, PLACES, chainsOf, type ChainRef } from '../src/core/chainInvite';
import { TORAH_BOOKS } from '../src/core/academy';
import { BOOKS } from '../src/core/tanakhCycle';
import timeline from '../src/tanakh/atlas/timeline.json';
import ru from '../src/i18n/locales/ru';
import en from '../src/i18n/locales/en';
import de from '../src/i18n/locales/de';
import he from '../src/i18n/locales/he';
import uk from '../src/i18n/locales/uk';

const errors: string[] = [];
const fail = (m: string) => errors.push(m);
const VOWELS = /[ְ-ׇּׁׂ]/;
const POOL = CHAIN_LISTS.flatMap((l) => l.parts.flatMap((p) => p.items.map((x) => x[0])));

let links = 0;
const ids = new Set<string>();
for (const l of CHAIN_LISTS) {
  if (ids.has(l.id)) fail(`${l.id}: twice`);
  ids.add(l.id);
  if (!CHAIN_GROUPS.includes(l.g)) fail(`${l.id}: group ${l.g}`);
  for (const k of ['ru', 'en', 'de'] as const) if (!l.title[k] || (l.parts.length > 1 && l.parts.some((p) => !p.t?.[k]))) fail(`${l.id}: no title ${k}`);
  if (!VOWELS.test(l.he)) fail(`${l.id}: the Hebrew title without vowels`);
  for (const [pi, p] of l.parts.entries()) {
    if (p.items.length < 5 || p.items.length > 12) fail(`${l.id}/${pi + 1}: ${p.items.length} links (5–12)`);
    const seen = new Set<string>();
    for (const x of p.items) {
      links++;
      const [w, r, e, d] = x;
      if (!/^[א-תְ-ׇ׳״ ]+$/.test(w)) fail(`${l.id}: «${w}» — not only Hebrew`);
      for (const part of w.split(' ')) if (!VOWELS.test(part) && part.replace(/[^א-ת]/g, '').length > 1) fail(`${l.id}: «${part}» without vowels`);
      if (isName(w)) fail(`${l.id}: «${w}» is a Name`);
      if (!/^[א-ת]$/.test(firstKey(w))) fail(`${l.id}: first letter of «${w}»`);
      // ה в начале слова по-русски — «ґ» (Ґод, Ґошеа), не «х» (владелец, 09.12.2026)
      if (w.startsWith('ה') && !/^[^—]*?Ґ/i.test(r) && /^[А-ЯЁ]/.test(r) && !r.startsWith(':')) fail(`${l.id}: «${w}» — ру «${r}»: ה пишется «ґ»`);
      if (!r || !e || !d || /[א-ת]/.test(r + e + d)) fail(`${l.id}: «${w}» — names ${x.slice(1).join(' | ')}`);
      if (/[a-z]/i.test(r.replace(/\b[IVX]+\b/g, ''))) fail(`${l.id}: latin in ru «${r}»`);
      if (seen.has(bare(w))) fail(`${l.id}/${pi + 1}: «${w}» twice`);
      seen.add(bare(w));
    }
  }
}

// «Ребеим Хабада»: each name is read as people call it, every word with a capital letter (owner, 21.12.2026)
for (const [w] of CHAIN_LISTS.find((l) => l.id === 'rebbeim')!.parts.flatMap((p) => p.items)) {
  const tr = CHAIN_TR[w];
  if (!tr) fail(`rebbeim: «${w}» — no reading`);
  else
    for (const [lng, r] of Object.entries(tr))
      for (const part of r.split(/[\s-]+/)) if (!/^(ми|мі|mi|ґа|га)$/.test(part) && !/^[A-ZА-ЯЁІЇЄҐ]/.test(part)) fail(`rebbeim ${lng}: «${r}» — «${part}» not capital`);
}

// the kings — as in the chronology (after Shlomo)
const kings = JSON.parse(readFileSync('src/tanakh/atlas/timeline.json', 'utf8')).kings as { lane: string; he: string; y: number }[];
for (const [id, lane] of [
  ['kings-judah', 'judah'],
  ['kings-israel', 'israel'],
] as const) {
  const want = kings.filter((k) => k.lane === lane && k.y >= 2964).map((k) => k.he);
  const got = CHAIN_LISTS.find((l) => l.id === id)!.parts.flatMap((p) => p.items.map((x) => x[0]));
  if (want.join('|') !== got.join('|')) fail(`${id}: not as in the chronology`);
}
const count = (id: string) => CHAIN_LISTS.find((l) => l.id === id)!.parts.reduce((a, p) => a + p.items.length, 0);
for (const [id, n] of [
  ['parshiot', 54],
  ['books', 36],
  ['tribes', 12],
  ['amidah', 19],
  ['months', 12],
  ['plagues', 10],
  ['sefirot', 10],
  ['moshe', 52],
] as const)
  if (count(id) !== n) fail(`${id}: ${count(id)} links, not ${n}`);

// the tiles: the chain so far, from step 3 two strangers — never a link of the chain, never a Name
for (const l of CHAIN_LISTS)
  for (const [pi, p] of l.parts.entries()) {
    const items = p.items.map((x) => x[0]);
    for (let step = 1; step <= items.length; step++)
      for (let round = 0; round < 4; round++) {
        const tiles = chainTiles(items, step, POOL, `${l.id}:${pi}:${step}:${round}`);
        const own = items.slice(0, step);
        if (!own.every((w) => tiles.includes(w))) fail(`${l.id}/${pi + 1} step ${step}: a link missing`);
        const strange = tiles.filter((w) => !own.includes(w));
        if (strange.length !== (step >= 3 ? 2 : 0)) fail(`${l.id}/${pi + 1} step ${step}: ${strange.length} strangers`);
        for (const w of strange) if (own.some((o) => bare(o) === bare(w)) || isName(w)) fail(`${l.id} step ${step}: stranger «${w}»`);
        if (new Set(strange.map(bare)).size !== strange.length) fail(`${l.id} step ${step}: strangers alike`);
      }
  }

// the steps: link by link to learned, then the reviews
const D = '2026-12-09';
const at = (n: number) => new Date(Date.parse(`${D}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
const d0 = dayOf(D);
let s: ChainStore = { u: {} };
const N = 4;
for (let step = 1; step <= N; step++) {
  if (startStep(s.u.a, N) !== step) fail(`start step ${step}: ${startStep(s.u.a, N)}`);
  const f = finishStep(s, 'a', N, step, 3, D);
  if (f.outcome !== 'fail' || f.store.u.a?.join() !== s.u.a?.join()) fail(`step ${step}: three mistakes must fail and keep the progress`);
  const r = finishStep(s, 'a', N, step, 2, D);
  if (r.outcome !== (step < N ? 'step' : 'learned')) fail(`step ${step}: ${r.outcome}`);
  s = r.store;
}
if (!chainLearned(s.u.a) || s.u.a.join() !== [N, 1, d0 + 1].join()) fail(`learned: ${s.u.a}`);
if (startStep(s.u.a, N) !== N) fail('a review — the whole chain');
if (chainDueParts(s, D).length || chainDueParts(s, at(1)).join() !== 'a') fail('due tomorrow');
if (finishStep(s, 'a', N, N, 0, D).outcome !== 'practice') fail('not due — practice');
let r = finishStep(s, 'a', N, N, 0, at(1));
if (r.outcome !== 'review' || r.store.u.a.join() !== [N, 2, d0 + 1 + INTERVALS[2]].join()) fail(`review: ${r.store.u.a}`);
r = finishStep(r.store, 'a', N, N, 3, at(9));
if (r.outcome !== 'forgot' || chainLearned(r.store.u.a) || startStep(r.store.u.a, N) !== N) fail('a failed review — the last link again, then the chain');
const tile = chainTile(JSON.stringify(s), at(1));
if (tile.due !== 1 || tile.learned !== 1) fail(`chainTile: ${JSON.stringify(tile)}`);

// «Моя семья»: the link carries the names and comes back the same; bad links and too few / twice the same names — nothing
{
  const f = normFamily({ t: 'Семья Коэн', n: ['Авраґам', ' Sara ', 'דָּוִד', '', 'Лея'] })!;
  if (!f || f.n.join('|') !== 'Авраґам|Sara|דָּוִד|Лея') fail(`family: ${JSON.stringify(f)}`);
  const back = decodeFamily(encodeFamily(f));
  if (JSON.stringify(back) !== JSON.stringify(f)) fail('family: the link does not come back');
  if (decodeFamily('!!') || decodeFamily('e30') || normFamily({ n: ['a', 'b'] }) || normFamily({ n: ['Моше', 'моше', 'Sara'] })) fail('family: a bad one passed');
  if (!/^[A-Za-z0-9_-]+$/.test(encodeFamily(f))) fail('family: the code is not base64url');
  // several own chains: the editor addresses are never a chain code
  for (const x of ['new', 'e0', 'e19']) if (decodeFamily(x)) fail(`family: «${x}» reads as a chain`);
  if (editIndex('new') !== -1 || editIndex('e3') !== 3 || editIndex(encodeFamily(f)) !== null) fail('family: editIndex');
  const g = { t: 'Б', n: ['Аарон', 'Мирьям', 'Моше'] };
  let fams = putFamily([], f, -1);
  fams = putFamily(fams, g, -1);
  if (fams.length !== 2 || familyIndex(fams, g) !== 0 || familyIndex(fams, f) !== 1) fail('family: a new chain goes first');
  if (putFamily(fams, g, -1).length !== 2) fail('family: the same chain twice');
  const g2 = { ...g, n: [...g.n, 'Элазар'] };
  fams = putFamily(fams, g2, 0);
  if (fams.length !== 2 || familyIndex(fams, g2) !== 0 || familyIndex(fams, g) !== -1) fail('family: an edit stays in its place');
  for (let step = 1; step <= f.n.length; step++) {
    const t = familyTiles(f.n, step, 1);
    if (!f.n.slice(0, step).every((w) => t.includes(w)) || t.length !== Math.min(f.n.length, step >= 3 ? step + 2 : step)) fail(`family tiles step ${step}: ${t}`);
  }
}

// «А сейчас вы можете поиграть» (src/core/chainInvite.ts): the chains, the books and the chapters exist; every king stands where his chain is offered
{
  const refs = [...PLACES.map(([, , , l, p]) => [l, p] as ChainRef), ...Object.values(PARSHA_CHAINS).flat()];
  for (const [l, p] of refs) if (!chainList(l)?.parts[p - 1]) fail(`invite: no chain ${l}/${p}`);
  for (const [b, a, z] of PLACES) if (!(a >= 1 && z >= a && z <= (BOOKS.find((x) => x.slug === b)?.verses.length ?? 0))) fail(`invite: no place ${b} ${a}–${z}`);
  for (const id of Object.keys(PARSHA_CHAINS)) if (!TORAH_BOOKS.some((b) => (b.parshiot as readonly string[]).includes(id))) fail(`invite: no portion ${id}`);
  for (const lane of ['judah', 'israel'] as const) {
    const kings = timeline.kings.filter((k) => k.lane === lane && k.y >= 2964);
    kings.forEach((k, i) => {
      const [b, c] = k.ref.split(':')[0].split(' ');
      if (!PLACES.some(([book, a, z, l, p]) => book === b && a <= +c && +c <= z && l === `kings-${lane}` && p === (i < 10 ? 1 : 2))) fail(`invite: ${k.t.ru} (${k.ref}) — his chain is not offered`);
    });
  }
  if (JSON.stringify(chainsOf([{ b: 'joshua', from: 13, to: 17 }])) !== '[["tribes",1]]' || chainsOf([{ b: 'jonah', from: 1, to: 4 }]).length || chainsOf([{ b: 'ii-chronicles', from: 1, to: 36 }]).length !== 2) fail('invite: chainsOf');
}

// the texts of the page
const keys = Object.keys(ru).filter((k) => k.startsWith('ch.') || k.startsWith('home.ch'));
if (keys.length < 40) fail(`ch.* keys: ${keys.length}`);
for (const g of CHAIN_GROUPS) if (!keys.includes(`ch.g.${g}`)) fail(`no ch.g.${g}`);
for (const [lng, m] of Object.entries({ en, de, he, uk }) as [string, Record<string, string>][]) for (const k of keys) if (!m[k]) fail(`${lng}: no ${k}`);

if (errors.length) {
  console.error(`✗ chain: ${errors.length}\n` + errors.slice(0, 40).join('\n'));
  process.exit(1);
}
console.log(`✓ chain: ${CHAIN_LISTS.length} lists, ${links} links, steps and reviews`);
