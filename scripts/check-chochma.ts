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
  levelSum,
  makeSeries,
  makePlaces,
  makeOdd,
  seriesNext,
  heNum,
  placesRight,
  categoryOf,
  PLACES_COUNT,
  PLACES_GRID,
} from '../src/core/chochma';
import { CATEGORIES, HE, RELATIONS, UK } from '../src/chochma/analogies';
import { TIERS, mergeChochma, maxLevelOf, normStore, tierProgress, planOf, startLesson, stepDone, addMistakes, dropMistakes, isControl, levelGain, SKILL, GAME_ORDER, REVIEW_FROM, daysTrained } from '../src/core/chochmaStore';
import { COURSE_GAMES, gameOfRoute, mergePractice, normPractice, notePractice } from '../src/core/chochmaGames';
import ru from '../src/i18n/locales/ru';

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
    if ([...it.cells, ...it.options].some((c) => c.l === 'י' && c.n > 1)) fail(`${id}: «יי» — the way the Name is written`);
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
if (levelSum(st) !== 2 * TASKS.length) fail('store: the day');
st = finishBlock(st, 'matrix', 1, 5, '2026-12-10').store;
if (st.d['2026-12-10'].matrix?.slice(0, 3).join() !== '6,10,1') fail('store: two blocks of a day');

// ——— игры курса ———
const app = readFileSync('src/App.tsx', 'utf8');
for (const g of COURSE_GAMES) {
  if (!app.includes(`slug === '${g.id}'`)) fail(`game ${g.id}: no route in App.tsx`);
  if (!(g.name in ru)) fail(`game ${g.id}: no text ${g.name}`);
  if (gameOfRoute(`${g.href}/x/2`)?.id !== g.id) fail(`game ${g.id}: route not found`);
}
for (const k of ['logic', 'memory', 'relations']) if (COURSE_GAMES.filter((g) => g.skill === k).length < 2) fail(`skill ${k}: fewer than 2 games`);
if (gameOfRoute('#/zipper') || gameOfRoute('#/')) fail('gameOfRoute: wrong match');
let pr = notePractice('zip', '2026-12-10', {})!;
if (notePractice('zip', '2026-12-10', pr) !== null) fail('practice: the same game twice a day');
pr = notePractice('chain', '2026-12-10', pr)!;
const pm = mergePractice(pr, normPractice({ '2026-12-10': ['zip', 'melt', 'nope'], '2026-12-09': ['groups'], bad: ['zip'] }));
if (JSON.stringify(pm) !== JSON.stringify({ '2026-12-09': ['groups'], '2026-12-10': ['chain', 'melt', 'zip'] })) fail(`practice merge ${JSON.stringify(pm)}`);

// ——— ступени ———
for (let i = 1; i < TIERS.length; i++)
  for (const k of ['level', 'lessons', 'games', 'play'] as const) if (TIERS[i][k] < TIERS[i - 1][k]) fail(`tier ${i + 1}: ${k} lower than tier ${i}`);
if (TIERS.some((x) => x.games > COURSE_GAMES.length || x.level > MAX_LEVEL)) fail('tier: more than there is');
const ex = (s: string) => {
  const src = (ru as Record<string, unknown>)[s];
  return typeof src === 'string' ? src : '';
};
if (!/\{l1\}.*\{d1\}.*\{g1\}.*\{p1\}.*\{l3\}/.test(ex('hp.about.cert'))) fail('hp.about.cert: the tier numbers must come from TIERS');
const full = normStore({ lv: Object.fromEntries(TASKS.map((x) => [x, 10])), n: 60 });
const play = Object.fromEntries(Array.from({ length: 30 }, (_, i) => [`2026-03-${String(1 + i).padStart(2, '0')}`, COURSE_GAMES.map((g) => g.id)]));
for (const x of TIERS) if (!tierProgress(full, play, x).earned) fail(`tier ${x.n}: not earned with everything done`);
if (tierProgress(emptyStore(), {}, TIERS[0]).earned || tierProgress(emptyStore(), {}, TIERS[0]).share !== 0) fail('tier 1: progress with nothing');
if (levelGain(emptyStore()) !== 0) fail('level gain of an untouched course');
// уровень опустился — ступень, полученная раньше, остаётся
const down = finishBlock(normStore({ lv: { matrix: 7 }, mx: { matrix: 7 } }), 'matrix', 0, 5, '2026-12-10').store;
if (down.lv.matrix !== 6 || maxLevelOf(down, 'matrix') !== 7) fail('the best level is kept');
const old = normStore({ lv: { matrix: 3 }, d: { '2026-11-01': { matrix: [5, 5, 8] } } });
const bad = normStore({ lv: { matrix: 3 }, d: { '2026-11-01': { matrix: [5, 5, 99] }, '2026-11-02': { ashrei: [9, 5, 3] } } });
if (maxLevelOf(bad, 'matrix') !== 3 || bad.d['2026-11-02'].ashrei) fail('normStore: implausible day entries are kept');
if (maxLevelOf(old, 'matrix') !== 8) fail('the best level from the days');
// позже — главнее: A в 9:00 дошёл до 5, B раньше — до 3; после слияния — 5
const mA = normStore({ lv: { matrix: 5 }, mx: { matrix: 9 }, n: 4, mk: [['series', 3, 7]], ctl: { 5: 60 }, d: { '2026-12-01': { matrix: [5, 5, 5, 2000] } } });
const mB = normStore({ lv: { matrix: 3 }, mx: { matrix: 6 }, n: 2, mk: [['odd', 2, 1]], ctl: { 5: 80 }, d: { '2026-11-01': { matrix: [5, 5, 6] }, '2026-12-01': { matrix: [8, 10, 3, 1000] } } });
const mm = mergeChochma(mA, mB);
if (mm.mx.matrix !== 9 || mm.lv.matrix !== 5 || mm.d['2026-12-01'].matrix?.[3] !== 2000 || !mm.d['2026-11-01'] || mm.n !== 4 || mm.mk.length !== 2 || mm.ctl[5] !== 80) fail(`merge ${JSON.stringify(mm)}`);

// ——— программа ———
for (let n = 1; n <= 40; n++) {
  const plan = planOf(n, 0);
  if (isControl(n)) {
    if (plan[0].k !== 'control' || plan.length !== 2) fail(`lesson ${n}: a test lesson`);
  } else {
    const skills = plan.filter((x) => x.k === 'task').map((x) => SKILL[(x as { task: (typeof TASKS)[number] }).task]);
    if (new Set(skills).size !== 3) fail(`lesson ${n}: not every ability`);
  }
  if (!plan.some((x) => x.k === 'game')) fail(`lesson ${n}: no game`);
  if (planOf(n, REVIEW_FROM)[0].k !== (isControl(n) ? 'control' : 'review')) fail(`lesson ${n}: review of mistakes`);
}
const tasksIn = new Set(Array.from({ length: 4 }, (_, i) => planOf(i + 1, 0)).flat().filter((x) => x.k === 'task').map((x) => (x as { task: string }).task));
if (tasksIn.size !== TASKS.length) fail('program: not all six tasks in four lessons');
if (new Set(Array.from({ length: GAME_ORDER.length }, (_, i) => (planOf(i + 1, 0).find((x) => x.k === 'game') as { id: string }).id)).size !== COURSE_GAMES.length) fail('program: games do not go round');
let ls = startLesson(emptyStore());
const steps = ls.cur!.plan.length;
for (let i = 0; i < steps - 1; i++) ls = stepDone(ls, i).store;
const fin = stepDone(ls, steps - 1);
if (!fin.finished || fin.store.n !== 1 || fin.store.cur) fail('program: finishing a lesson');
let mk = addMistakes(emptyStore(), [['matrix', 3, 5], ['matrix', 3, 5], ['odd', 2, 9]]);
if (mk.mk.length !== 2) fail('mistakes: the same twice');
mk = dropMistakes(mk, [['matrix', 3, 5]]);
if (mk.mk.length !== 1 || mk.mk[0][0] !== 'odd') fail('mistakes: drop');
// решённая ошибка не возвращается со старой копии (сервер сливает отправленное с сохранённым, и обратно)
{
  const before = addMistakes(emptyStore(), [['matrix', 3, 5], ['odd', 2, 9], ['series', 4, 1]]);
  const after = dropMistakes(before, [['odd', 2, 9]]);
  for (const m of [mergeChochma(after, before), mergeChochma(before, after), normStore(JSON.parse(JSON.stringify(mergeChochma(before, after))))])
    if (m.mk.length !== 2 || m.mk.some((x) => x[0] === 'odd')) fail(`mistakes: a solved one came back ${JSON.stringify(m.mk)}`);
  // та же ошибка снова — уже после решения — снова в очереди
  const solvedLong = { ...after, fx: { 'odd:2:9': Math.floor(Date.now() / 1000) - 100 } };
  const again = addMistakes(solvedLong, [['odd', 2, 9]]);
  if (!mergeChochma(again, solvedLong).mk.some((x) => x[0] === 'odd') || !mergeChochma(solvedLong, again).mk.some((x) => x[0] === 'odd')) fail('mistakes: a new mistake after solving is lost');
}
// два устройства прошли каждое своё занятие — оба засчитаны; начатое на одном и пройденное на другом — не висит
{
  const base = startLesson(emptyStore());
  const finish = (st: typeof base) => {
    let x = startLesson(st);
    const steps = x.cur!.plan.length;
    for (let i = 0; i < steps; i++) x = stepDone(x, i).store;
    return x;
  };
  const A = finish({ ...base, cur: undefined });
  const B = finish({ ...base, cur: undefined });
  const AB = mergeChochma(A, B);
  if (AB.n !== 2 || mergeChochma(B, A).n !== 2) fail(`lessons: merge loses a lesson (${AB.n})`);
  const doneHere = finish(base);
  const stillThere = stepDone(base, 0).store;
  if (mergeChochma(doneHere, stillThere).cur || mergeChochma(stillThere, doneHere).cur) fail('lessons: a finished lesson stays started');
  // один шаг дважды — не засчитывается дважды
  const twice = stepDone(stepDone(base, 0).store, 0);
  if (twice.store.cur!.done.length !== 1 || twice.finished) fail('lessons: a step counted twice');
  // одно и то же начатое на двух устройствах — шаги вместе
  const c1 = stepDone(base, 0).store;
  const c2 = stepDone(base, 1).store;
  if (mergeChochma(c1, c2).cur?.done.length !== 2) fail('lessons: steps of the same lesson on two devices');
  if (JSON.stringify(mergeChochma(c1, c2)) !== JSON.stringify(mergeChochma(c2, c1))) fail('merge is not commutative');
}
// старые дни — только датой, дней тренировки столько же
{
  const d: Record<string, unknown> = {};
  for (let i = 0; i < 300; i++) d[new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10)] = { matrix: [3, 5, 4, 1000 + i] };
  const big = normStore({ d });
  if (Object.keys(big.d).length > 120 || daysTrained(big) !== 300) fail(`compaction: ${Object.keys(big.d).length} / ${daysTrained(big)}`);
  if (JSON.stringify(big).length > 12000) fail(`store too big: ${JSON.stringify(big).length}`);
}

// ——— Ряды ———
const HE_NUMS: Record<number, string> = { 1: 'א׳', 15: 'ט״ו', 16: 'ט״ז', 115: 'קט״ו', 345: 'שמ״ה', 613: 'תרי״ג', 999: 'תתקצ״ט' };
for (const [n, h] of Object.entries(HE_NUMS)) if (heNum(Number(n)) !== h) fail(`heNum ${n}: ${heNum(Number(n))}`);
for (let lv = 1; lv <= MAX_LEVEL; lv++)
  for (let s0 = 0; s0 < SEEDS; s0++) {
    const it = makeSeries(lv, s0);
    const id = `series ${lv}/${s0} (${it.rule})`;
    if (it.shown.length !== 5 || it.options.length !== 4 || new Set(it.options).size !== 4) fail(`${id}: shape`);
    const ans = it.options[it.answer];
    if (ans !== seriesNext(it.rule, it.shown, it.a, it.b)) fail(`${id}: answer`);
    for (let i = 2; i < 5; i++) if (it.shown[i] !== seriesNext(it.rule, it.shown.slice(0, i), it.a, it.b)) fail(`${id}: the rule breaks at ${i}`);
    if ([...it.shown, ...it.options].some((x) => x < 1 || x > 999)) fail(`${id}: out of 1–999`);
  }

// ——— Память мест ———
for (let lv = 1; lv <= MAX_LEVEL; lv++)
  for (let s0 = 0; s0 < SEEDS; s0++) {
    const it = makePlaces(lv, s0);
    const id = `places ${lv}/${s0}`;
    if (it.g !== PLACES_GRID[lv - 1] || it.cells.length !== PLACES_COUNT[lv - 1]) fail(`${id}: size`);
    if (new Set(it.cells.map((c) => c.i)).size !== it.cells.length || new Set(it.cells.map((c) => c.l)).size !== it.cells.length) fail(`${id}: repeats`);
    if (it.cells.some((c) => c.i < 0 || c.i >= it.g * it.g)) fail(`${id}: off the board`);
    if (!placesRight(it, Object.fromEntries(it.cells.map((c) => [c.l, c.i])))) fail(`${id}: right not right`);
    if (it.cells.length > 1 && placesRight(it, Object.fromEntries(it.cells.map((c, k) => [c.l, it.cells[(k + 1) % it.cells.length].i])))) fail(`${id}: wrong is right`);
    if (it.ms < 1000) fail(`${id}: shown too short`);
  }

// ——— Найди лишнее ———
const inCat = (cat: string, tid: string) => categoryOf(cat).terms.some((x) => x.id === tid);
for (let lv = 1; lv <= MAX_LEVEL; lv++)
  for (let s0 = 0; s0 < SEEDS; s0++) {
    const it = makeOdd(lv, s0);
    const id = `odd ${lv}/${s0} (${it.cat}/${it.other})`;
    if (it.options.length !== 4 || new Set(it.options.map((x) => x.id)).size !== 4) fail(`${id}: shape`);
    it.options.forEach((x, i) => {
      if (inCat(it.cat, x.id) === (i === it.answer)) fail(`${id}: ${x.id}`);
    });
    // три других не вместе ни в какой другой группе с лишним
    for (const c of CATEGORIES) if (it.options.every((x) => c.terms.some((y) => y.id === x.id))) fail(`${id}: all four in ${c.id}`);
    if (categoryOf(it.cat).avoid?.includes(it.other) || categoryOf(it.other).avoid?.includes(it.cat)) fail(`${id}: groups that are easy to confuse`);
    if (categoryOf(it.cat).from > lv || categoryOf(it.other).from > lv) fail(`${id}: category too early`);
  }
for (const k of [...RELATIONS.map((r) => `rel:${r.id}`), ...CATEGORIES.map((c) => `cat:${c.id}`)]) if (!HE[k] || /[a-z]/i.test(HE[k])) fail(`HE: no Hebrew label for ${k}`);
for (const c of CATEGORIES) {
  for (const o of c.avoid ?? []) if (!categoryOf(o).avoid?.includes(c.id)) fail(`category ${c.id}: avoid ${o} not mutual`);
  if (c.terms.length < 3) fail(`category ${c.id}: fewer than 3`);
  for (const o of CATEGORIES) if (o !== c) for (const x of c.terms) if (o.terms.some((y) => y.id === x.id)) fail(`${x.id} in ${c.id} and ${o.id}`);
}
// украинский — у каждого термина и подписи, без ы э ъ ё
const need = new Set<string>([...RELATIONS.map((r) => `rel:${r.id}`), ...CATEGORIES.map((c) => `cat:${c.id}`), ...RELATIONS.flatMap((r) => r.pairs.flat()).map((x) => x.id).filter((x) => !/^n\d|^l-/.test(x)), ...CATEGORIES.flatMap((c) => c.terms.map((x) => x.id))]);
for (const k of need) if (!UK[k]) fail(`uk: no name for ${k}`);
for (const [k, v] of Object.entries(UK)) if (/[ыэъё]/i.test(v)) fail(`uk: ${k} «${v}»`);

// ——— источники и проверка контента (этап 1) ———
import { CAT_SRC, DOUBT, PAIR_SRC, REVIEW, srcLabel } from '../src/chochma/sources';
import { execFileSync } from 'node:child_process';
import { nameSafe, BLOCKS, DIAG_MAX, DIAG_MAX_Q, MONTHS, READ_WORDS, diagStep, lettersOf, makeDQ, optId, type DAns } from '../src/core/chochmaDiag';
import { setKnowledge } from '../src/core/chochmaStore';
const pairKeys = new Set(RELATIONS.flatMap((r) => r.pairs.map(([a]) => `${r.id}:${a.id}`)));
for (const k of pairKeys) if (!PAIR_SRC[k]?.length) fail(`source: no source for the pair ${k}`);
for (const k of Object.keys(PAIR_SRC)) if (!pairKeys.has(k)) fail(`source: ${k} — no such pair`);
for (const c of CATEGORIES) if (!CAT_SRC[c.id]?.length) fail(`source: no source for the group ${c.id}`);
for (const k of Object.keys(CAT_SRC)) if (!CATEGORIES.some((c) => c.id === k)) fail(`source: ${k} — no such group`);
for (const r of [...Object.values(PAIR_SRC), ...Object.values(CAT_SRC)].flat())
  for (const l of ['ru', 'en', 'de']) {
    const x = srcLabel(r, l);
    if (x.label === r && l === 'ru') fail(`source «${r}»: not a known book or tractate (${l})`);
    if (!/^(#\/verse\/|https:\/\/www\.sefaria\.org\/)/.test(x.href)) fail(`source «${r}»: link ${x.href}`);
  }
const contentIds = new Set([...[...pairKeys].map((k) => `rel:${k}`), ...CATEGORIES.map((c) => `cat:${c.id}`)]);
for (const k of Object.keys(DOUBT)) if (!contentIds.has(k) && !contentIds.has(`rel:${k}`)) fail(`DOUBT: ${k} — no such item`);
for (const k of Object.keys(REVIEW)) if (!contentIds.has(k) && !k.startsWith('diag:')) fail(`REVIEW: ${k} — no such item`);
try {
  execFileSync('npx', ['tsx', 'scripts/chochma-content.ts', '--check'], { stdio: 'pipe' });
} catch {
  fail('docs/CHOCHMA-CONTENT.md is out of date — npx tsx scripts/chochma-content.ts');
}

// ——— входная диагностика (этап 2) ———
const pairOk = (rel: string, x: string, y: string) => relationOf(rel).pairs.some(([a, b]) => a.id === x && b.id === y);
for (const b of BLOCKS)
  for (let lv = 1; lv <= DIAG_MAX; lv++)
    for (let s0 = 0; s0 < 300; s0++) {
      const q = makeDQ(b, lv, s0);
      const id = `diag ${b} ${lv}/${s0} (${q.kind})`;
      if (q.opts.length < 3 || new Set(q.opts.map(optId)).size !== q.opts.length) fail(`${id}: options`);
      if (q.answer < 0 || q.answer >= q.opts.length) fail(`${id}: answer`);
      const right = q.opts[q.answer];
      const he = (i: number) => (q.opts[i] as { s: string }).s;
      const isRight = (i: number): boolean => {
        const o = q.opts[i];
        switch (q.kind) {
          case 'letterName':
            return he(i) === q.a;
          case 'letterValue':
            return o.k === 'n' && o.n === VALUE[{ ך: 'כ', ם: 'מ', ן: 'נ', ף: 'פ', ץ: 'צ' }[q.show!] ?? q.show!];
          case 'heNum':
            return o.k === 'n' && heNum(o.n) === q.show;
          case 'month':
          case 'symbol':
          case 'rel':
            return o.k === 'term' && pairOk(q.rel!, q.x!.id, o.x.id);
          case 'nextMonth':
            return o.k === 'term' && MONTHS.findIndex((m) => m.id === q.x!.id) + 1 === MONTHS.findIndex((m) => m.id === o.x.id);
          case 'group':
            return o.k === 'term' && categoryOf(q.cat!).terms.some((x) => x.id === o.x.id);
          case 'nextWord':
          case 'missing': {
            const line = ASHREI_LINES.find((l) => l.r === q.ref && (q.kind === 'missing' ? l.w.length === q.line!.length : true))!;
            const pos = q.kind === 'missing' ? q.blank! : q.line!.length;
            return he(i).replace(/[^א-ת]/g, '') === line.w[pos].replace(/[^א-ת]/g, '');
          }
          case 'nextLine': {
            const k = ASHREI_LINES.findIndex((l) => l.r === q.ref);
            return he(i) === ASHREI_LINES[k + 1].w.slice(0, 3).map(nameSafe).join(' ');
          }
          case 'nth':
            return he(i) === lettersOf(q.show!)[q.n! - 1];
          case 'read':
            return o.k === 'read' && o.w === q.show;
          case 'has':
            return lettersOf(he(i)).includes(q.a!) && !lettersOf(he(i)).includes(q.b!);
        }
      };
      q.opts.forEach((_, i) => {
        if (isRight(i) !== (i === q.answer)) fail(`${id}: option ${optId(q.opts[i])} ${i === q.answer ? 'is the answer but not right' : 'is right too'}`);
      });
      for (const o of q.opts) if (o.k === 'he' && o.s.split(' ').some(isName)) fail(`${id}: a Name of the Almighty as an option`);
      if (q.kind === 'read' && !READ_WORDS.includes(q.show!)) fail(`${id}: word`);
      if (right === undefined) fail(`${id}: no answer`);
    }
// не повторяет вопрос в блоке
for (const b of BLOCKS) {
  const seen: string[] = [];
  for (let k = 0; k < 6; k++) {
    const q = makeDQ(b, 1 + (k >> 1), 7, seen);
    if (seen.includes(q.key)) fail(`diag ${b}: repeats ${q.key}`);
    seen.push(q.key);
  }
}
// адаптивность: все верно — 3; все неверно — 0 после двух; одна ошибка на уровне не понижает; не больше DIAG_MAX_Q вопросов
const runDiag = (answer: (level: number, k: number) => boolean) => {
  const a: DAns[] = [];
  for (let k = 0; k < 20; k++) {
    const s = diagStep(a);
    if ('result' in s) return { result: s.result, n: a.length };
    a.push([s.level, answer(s.level, a.filter((x) => x[0] === s.level).length)]);
  }
  return { result: -1, n: 99 };
};
const all = runDiag(() => true);
if (all.result !== DIAG_MAX || all.n !== 6) fail(`diag: all right → ${all.result} after ${all.n}`);
const none = runDiag(() => false);
if (none.result !== 0 || none.n !== 2) fail(`diag: all wrong → ${none.result} after ${none.n}`);
const oneMiss = runDiag((_, k) => k !== 0);
if (oneMiss.result !== DIAG_MAX) fail(`diag: one mistake per level lowered the result to ${oneMiss.result}`);
const stuck2 = runDiag((lv) => lv < 2);
if (stuck2.result !== 1) fail(`diag: right on level 1 only → ${stuck2.result}`);
for (let m = 0; m < 512; m++) {
  const r = runDiag((lv, k) => !!((m >> ((lv - 1) * 3 + k)) & 1));
  if (r.result < 0 || r.n > DIAG_MAX_Q) fail(`diag: pattern ${m} → ${r.result} after ${r.n}`);
}
// профиль знаний: хранится, проверяется, сливается (позже — главнее), старое хранилище без него — без него
{
  const a = setKnowledge(emptyStore(), 'heb', 2, 100);
  const b = setKnowledge(setKnowledge(emptyStore(), 'heb', 3, 200), 'tan', 1, 50);
  const ab = mergeChochma(a, b);
  const ba = mergeChochma(b, a);
  if (JSON.stringify(ab.kp) !== JSON.stringify(ba.kp)) fail('kp: merge not commutative');
  if (ab.kp?.heb?.[0] !== 3 || ab.kp?.tan?.[0] !== 1) fail(`kp: merge ${JSON.stringify(ab.kp)}`);
  if (normStore(JSON.parse(JSON.stringify(ab))).kp?.heb?.[0] !== 3) fail('kp: lost in normStore');
  if (normStore({ kp: { heb: [9, 1], xyz: [1, 1], cal: ['a', 1] } }).kp) fail('kp: bad entries kept');
  if (normStore({ lv: { matrix: 3 } }).kp !== undefined) fail('kp: appeared in an old store');
  if (mergeChochma(emptyStore(), emptyStore()).kp !== undefined) fail('kp: appeared from nothing');
}
// сложность — не по возрасту: на странице курса нет режима «дети / взрослые» в заданиях
{
  const page = readFileSync('src/components/ChochmaPage.tsx', 'utf8');
  if (/useMode\(\) === 'kids'/.test(page)) fail('ChochmaPage: difficulty depends on age (kids)');
}

if (errors) {
  console.error(`check-chochma: ${errors} errors`);
  process.exit(1);
}
console.log(`✓ «Хохма плиа»: ${MAX_LEVEL} уровней × ${SEEDS} заданий × 6 видов, связей: ${RELATIONS.length}, групп: ${CATEGORIES.length}, строк «Ашрей»: ${ASHREI_LINES.length}; программа, ошибки, контрольные, слияние; источники у всех пар и групп, диагностика: ${BLOCKS.length} блоков × ${DIAG_MAX} уровня, профиль знаний`);
