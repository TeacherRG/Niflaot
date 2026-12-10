/**
 * «Хохма плиа» (src/core/chochma.ts): every level of every task gives a valid item — the answer is among the options, the
 * options differ, the matrix answer keeps its rule, the Ashrei words are the words of Tehillim with no Name of the Almighty,
 * an analogy's wrong options are not answers; the level rules and the store.
 */
import { readFileSync } from 'node:fs';
import {
  ASHREI_LINES,
  MAX_LEVEL,
  TASKS,
  VALUE,
  ALEPHBET,
  ashreiRight,
  ashreiWindows,
  emptyStore,
  finishBlock,
  isName,
  makeAnalogy,
  makeAshrei,
  makeMatrix,
  nextLevel,
  relationOf,
  spanOf,
  dayDone,
  levelSum,
} from '../src/core/chochma';
import { RELATIONS } from '../src/chochma/analogies';

let errors = 0;
const fail = (m: string) => {
  errors++;
  if (errors < 30) console.error('✗', m);
};
const SEEDS = 400;

// ——— Ашрей = Теґилим, без Имени в окнах ———
const strip = (w: string) => w.replace(/[֑-ֽ֯׀׃]/g, '');
for (const line of ASHREI_LINES) {
  const [c, v] = line.r.split(':').map(Number);
  const ch = JSON.parse(readFileSync(`public/reading/tehillim/${c}.json`, 'utf8')) as { v: string[] };
  const words = strip(ch.v[v - 1]).replace(/׀/g, ' ').split(/\s+/).filter((w) => /[א-ת]/.test(w)).map((w) => w.replace(/[^ְ-ת־]/g, ''));
  if (words.join(' ') !== line.w.join(' ')) fail(`Ashrei ${line.r}: words differ from Tehillim\n  ${words.join(' ')}\n  ${line.w.join(' ')}`);
}
const names = ASHREI_LINES.flatMap((l) => l.w).filter(isName);
if (names.length < 8) fail(`Ashrei: only ${names.length} Names found — the filter misses some`);
if (ASHREI_LINES.length !== 24) fail(`Ashrei: ${ASHREI_LINES.length} lines, not 24`);
for (let lv = 1; lv <= MAX_LEVEL; lv++) {
  if (ashreiWindows(spanOf(lv)).length < 30) fail(`Ashrei level ${lv}: too few windows`);
  for (let s = 0; s < SEEDS; s++) {
    const it = makeAshrei(lv, s);
    if (it.words.length !== spanOf(lv)) fail(`Ashrei ${lv}/${s}: ${it.words.length} words`);
    if (it.words.some(isName)) fail(`Ashrei ${lv}/${s}: a Name in the window`);
    if (!ashreiRight(it, [...it.words].reverse())) fail(`Ashrei ${lv}/${s}: the reverse is not right`);
    if (new Set(it.words).size === it.words.length && ashreiRight(it, it.words) && it.words.length > 1) fail(`Ashrei ${lv}/${s}: forward counted right`);
    if (!/^\d+:\d+(–\d+(:\d+)?)?$/.test(it.ref)) fail(`Ashrei ${lv}/${s}: ref ${it.ref}`);
  }
}

// ——— Матрицы ———
const key = (c: { l: string; n: number }) => c.l + c.n;
for (let lv = 1; lv <= MAX_LEVEL; lv++)
  for (let s = 0; s < SEEDS; s++) {
    const it = makeMatrix(lv, s);
    const id = `matrix ${lv}/${s} (${it.rule})`;
    if (it.cells.length !== 9 || it.cells.some((c) => !ALEPHBET.includes(c.l) || c.n < 1 || c.n > 3)) fail(`${id}: bad cells`);
    if (it.options.length !== 6) fail(`${id}: ${it.options.length} options`);
    if (new Set(it.options.map(key)).size !== it.options.length) fail(`${id}: options repeat`);
    if (key(it.options[it.answer] ?? { l: '', n: 0 }) !== key(it.cells[8])) fail(`${id}: the answer is not the missing cell`);
    const rows = [0, 1, 2].map((r) => it.cells.slice(r * 3, r * 3 + 3));
    const cols = [0, 1, 2].map((c) => rows.map((r) => r[c]));
    const idx = (c: { l: string }) => ALEPHBET.indexOf(c.l);
    if (it.rule === 'seq' || it.rule === 'step')
      rows.forEach((r, ri) =>
        r.forEach((c, ci) => {
          if (idx(c) !== idx(it.cells[0]) + ri * it.a! + ci * it.b!) fail(`${id}: the step breaks`);
        }),
      );
    if (it.rule === 'latin' || it.rule === 'latin2')
      for (const g of [...rows, ...cols]) {
        if (new Set(g.map((c) => c.l)).size !== 3) fail(`${id}: a letter repeats in a row or column`);
        if (it.rule === 'latin2' && new Set(g.map((c) => c.n)).size !== 3) fail(`${id}: a count repeats`);
      }
    if (it.rule === 'latin') rows.forEach((r, ri) => r.some((c) => c.n !== ri + 1) && fail(`${id}: count ≠ row`));
    if (it.rule === 'sum' || it.rule === 'diff')
      for (const r of rows) {
        const [x, y, z] = r.map((c) => VALUE[c.l]);
        if ((it.rule === 'sum' ? x + y : x - y) !== z) fail(`${id}: ${x} ${it.rule} ${y} ≠ ${z}`);
      }
    // no other option keeps the rule of the last row
    for (const [i, o] of it.options.entries()) {
      if (i === it.answer) continue;
      const r3 = [...rows[2].slice(0, 2), o];
      if (it.rule === 'sum' || it.rule === 'diff') {
        const [x, y, z] = r3.map((c) => VALUE[c.l]);
        if ((it.rule === 'sum' ? x + y : x - y) === z && o.n === it.cells[8].n) fail(`${id}: option ${key(o)} also fits`);
      }
    }
  }

// ——— Аналогии ———
for (let lv = 1; lv <= MAX_LEVEL; lv++)
  for (let s = 0; s < SEEDS; s++) {
    const it = makeAnalogy(lv, s);
    const id = `analogy ${lv}/${s} (${it.rel})`;
    const rel = relationOf(it.rel);
    if (rel.from > lv) fail(`${id}: relation from level ${rel.from}`);
    if (it.back && lv < 7) fail(`${id}: reversed before level 7`);
    const pairs = rel.pairs.map(([x, y]) => (it.back ? [y, x] : [x, y]));
    const fits = (a: string, b: string) => pairs.some(([x, y]) => x.id === a && y.id === b);
    if (!fits(it.a.id, it.b.id)) fail(`${id}: A → B is not a pair`);
    if (it.options.length !== 4) fail(`${id}: ${it.options.length} options`);
    if (new Set(it.options.map((o) => o.id)).size !== it.options.length) fail(`${id}: options repeat`);
    it.options.forEach((o, i) => {
      if (fits(it.c.id, o.id) !== (i === it.answer)) fail(`${id}: option ${o.id} ${i === it.answer ? 'is not' : 'is also'} an answer`);
      if (o.id === it.c.id || o.id === it.a.id || o.id === it.b.id) fail(`${id}: option ${o.id} is in the question`);
    });
    for (const x of [it.a, it.b, it.c, ...it.options]) if (!x.he || !x.ru || !x.en || !x.de) fail(`${id}: ${x.id} misses a language`);
  }
for (const r of RELATIONS) {
  if (r.pairs.length < 4) fail(`relation ${r.id}: fewer than 4 pairs`);
  if (new Set(r.pairs.map(([, b]) => b.id)).size !== r.pairs.length) fail(`relation ${r.id}: two pairs share an answer`);
  if (new Set(r.pairs.map(([a]) => a.id)).size !== r.pairs.length) fail(`relation ${r.id}: two pairs share a start`);
  for (const [a, b] of r.pairs) for (const x of [a, b]) for (const v of [x.ru, x.de]) if (/Бог\b|Господь|Gott\b/.test(v)) fail(`relation ${r.id}: the Name «${v}»`);
}

// ——— Уровни и хранилище ———
if (nextLevel(3, 4, 5) !== 4 || nextLevel(3, 2, 5) !== 2 || nextLevel(3, 3, 5) !== 3 || nextLevel(10, 5, 5) !== 10 || nextLevel(1, 0, 5) !== 1) fail('nextLevel');
let st = emptyStore();
for (const t of TASKS) st = finishBlock(st, t, 5, 5, '2026-12-10').store;
if (!dayDone(st, '2026-12-10') || levelSum(st) !== 6) fail('store: the day');
st = finishBlock(st, 'matrix', 1, 5, '2026-12-10').store;
if (st.d['2026-12-10'].matrix?.join() !== '6,10,1') fail('store: two blocks of a day');

if (errors) {
  console.error(`check-chochma: ${errors} errors`);
  process.exit(1);
}
console.log(`✓ «Хохма плиа»: ${MAX_LEVEL} уровней × ${SEEDS} заданий × 3 вида, ${RELATIONS.length} связей, строк «Ашрей»: ${ASHREI_LINES.length}`);
