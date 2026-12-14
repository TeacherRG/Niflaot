/**
 * «Хохма плиа · חָכְמָה פְּלִיאָה — дивная мудрость» (владелец, 10.12.2026): курс Академии — тренировка мышления на материале
 * Торы. Способности — по модели CHC (Кеттелл — Хорн — Кэрролл); честно: тренируется то, что тренируют, это не измерение IQ.
 * Задания (чистые функции — их проверяет scripts/check-chochma.ts):
 *  - «Матрицы мудрецов» (`matrix`, логика — по образцу матриц Равена): поле 3 × 3 из букв, правило рядов и столбцов, одной клетки нет;
 *  - «Ашрей наоборот» (`ashrei`, рабочая память — «обратный ряд» тестов интеллекта; идея владельца): слова строки Ашрей
 *    появляются по одному — назвать их в обратном порядке;
 *  - «Аналогии» (`analogy`, отношения): «A относится к B, как C — к ?» (src/chochma/analogies.ts).
 * Уровень каждого задания (1–10) подстраивается сам: блок из PER_BLOCK заданий, от 80 % верных — уровень выше, меньше 50 % — ниже.
 * Тренировка дня — по блоку каждого задания. localStorage `niflaot:chochma` = {lv: {задание: уровень}, d: {дата: {задание:
 * [верных, всего, уровень]}}, mx: {задание: самый высокий уровень}} — синхронизируется (mergeChochma).
 */
import ASHREI from '../chochma/ashrei.json';
import { CATEGORIES, RELATIONS, type Relation, type Term } from '../chochma/analogies';
import { excluded } from '../chochma/review';

export * from './chochmaStore';
import { MAX_LEVEL, type Task } from './chochmaStore';
export type Lang = 'ru' | 'en' | 'de';

// ——— случайность: одно зерно — одно и то же задание ———
export function rng(seed: number) {
  let a = seed >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
type R = () => number;
const int = (r: R, n: number) => Math.floor(r() * n);
const pick = <T,>(r: R, a: readonly T[]) => a[int(r, a.length)];
function shuffle<T>(r: R, a: T[]): T[] {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = int(r, i + 1);
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

/** с этого уровня аналогии бывают и в обратную сторону */
export const BACK_FROM = 7;

// ——— «Матрицы мудрецов» ———
export const ALEPHBET = 'אבגדהוזחטיכלמנסעפצקרשת'.split('');
export const VALUE: Record<string, number> = Object.fromEntries(ALEPHBET.map((l, i) => [l, i < 10 ? i + 1 : i < 19 ? (i - 8) * 10 : (i - 17) * 100]));
const BY_VALUE: Record<number, string> = Object.fromEntries(ALEPHBET.map((l) => [VALUE[l], l]));
/** клетка: буква `l`, сколько раз `n` (1–3) */
export interface Cell {
  l: string;
  n: number;
}
export type MatrixRule = 'seq' | 'step' | 'latin' | 'latin2' | 'sum' | 'diff';
export interface MatrixItem {
  kind: 'matrix';
  /** 9 клеток по рядам; последняя (ряд 3, столбец 3) — спрятана */
  cells: Cell[];
  options: Cell[];
  answer: number;
  rule: MatrixRule;
  level: number;
  /** числа для объяснения правила: шаг в ряду, шаг между рядами */
  a?: number;
  b?: number;
}
const key = (c: Cell) => `${c.l}${c.n}`;
/** «יי», «ייי» — так в сидурах пишут Имя: буква י не повторяется в клетке */
const nameLike = (c: Cell) => c.l === 'י' && c.n > 1;
/** правило по уровню */
export const MATRIX_RULES: MatrixRule[] = ['seq', 'step', 'step', 'latin', 'latin2', 'sum', 'sum', 'diff', 'sum', 'diff'];

export function makeMatrix(level: number, seed: number): MatrixItem {
  const r = rng(seed * 7919 + level);
  const rule = MATRIX_RULES[Math.min(MAX_LEVEL, Math.max(1, level)) - 1];
  const counts = level >= 9; // на высоких уровнях меняется и число букв в клетке
  let cells: Cell[] = [];
  let a: number | undefined;
  let b: number | undefined;
  const nOf = (row: number, col: number, sq?: number[][]) => (counts ? (sq ? sq[row][col] : ((row + col) % 3) + 1) : 1);
  if (rule === 'seq' || rule === 'step') {
    b = rule === 'seq' ? 1 : 1 + int(r, 2); // шаг в ряду: 1–2
    a = rule === 'seq' ? 3 : b * 3 + (level >= 3 ? int(r, 3) - 1 : 0); // шаг между рядами
    const max = 2 * a + 2 * b;
    const start = int(r, ALEPHBET.length - max);
    for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) cells.push({ l: ALEPHBET[start + row * a + col * b], n: 1 });
  } else if (rule === 'latin' || rule === 'latin2') {
    const letters = shuffle(
      r,
      ALEPHBET.filter((l) => l !== 'י'),
    ).slice(0, 3);
    const shift = int(r, 2) ? 1 : 2;
    const sq = [0, 1, 2].map((row) => [0, 1, 2].map((col) => (col + row * shift) % 3));
    const nsq = [0, 1, 2].map((row) => [0, 1, 2].map((col) => ((col + row * (3 - shift)) % 3) + 1));
    for (let row = 0; row < 3; row++)
      for (let col = 0; col < 3; col++) cells.push({ l: letters[sq[row][col]], n: rule === 'latin' ? row + 1 : nsq[row][col] });
  } else {
    // гематрия: третья клетка ряда — сумма (или разность) первых двух; ряд — в своих разрядах
    const scales = level >= 7 || rule === 'diff' ? shuffle(r, [1, 10, 100]) : [pick(r, [1, 10, 100])].flatMap((s) => [s, s, s]);
    for (let row = 0; row < 3; row++) {
      const s = scales[row];
      const top = s === 100 ? 4 : 9;
      let x: number, y: number;
      let z: number;
      do {
        x = 1 + int(r, top - 1);
        y = 1 + int(r, top - 1);
        if (rule === 'diff' && x < y) [x, y] = [y, x];
        z = rule === 'sum' ? x + y : x - y;
      } while ((rule === 'sum' ? x + y > top : x === y) || [x, y, z].some((v, col) => nameLike({ l: BY_VALUE[v * s], n: nOf(row, col) })));
      [x, y, z].forEach((v, col) => cells.push({ l: BY_VALUE[v * s], n: nOf(row, col) }));
    }
  }
  const ans = cells[8];
  // неверные варианты — похожие: соседняя буква, буква из поля, другое число
  const near = new Map<string, Cell>();
  const idx = ALEPHBET.indexOf(ans.l);
  const add = (c: Cell) => c.l && !nameLike(c) && key(c) !== key(ans) && !near.has(key(c)) && near.set(key(c), c);
  for (const d of [1, -1, 2, -2, b ?? 3, -(b ?? 3)]) if (ALEPHBET[idx + d]) add({ l: ALEPHBET[idx + d], n: ans.n });
  for (const c of cells.slice(0, 8)) add({ l: c.l, n: ans.n });
  if (counts || rule === 'latin' || rule === 'latin2') for (const n of [1, 2, 3]) add({ l: ans.l, n });
  // латинский квадрат: сначала — буквы самого поля с другим числом (их не отбросить, не подумав)
  if (rule === 'latin' || rule === 'latin2') for (const c of cells.slice(0, 3)) for (const n of [1, 2, 3]) add({ l: c.l, n });
  if (rule === 'sum' || rule === 'diff') {
    const v = VALUE[ans.l];
    for (const d of [1, -1, 10, -10, 100, -100]) if (BY_VALUE[v + d]) add({ l: BY_VALUE[v + d], n: ans.n });
  }
  for (let d = 3; near.size < 5 && d < ALEPHBET.length; d++) for (const x of [idx + d, idx - d]) if (ALEPHBET[x]) add({ l: ALEPHBET[x], n: ans.n });
  const pool = [...near.values()];
  const own = new Set(cells.map((c) => c.l));
  // в латинском квадрате — сперва буквы поля
  const wrong = (rule === 'latin' || rule === 'latin2' ? [...shuffle(r, pool.filter((c) => own.has(c.l))), ...shuffle(r, pool.filter((c) => !own.has(c.l)))] : shuffle(r, pool)).slice(0, 5);
  const options = shuffle(r, [ans, ...wrong]);
  cells = cells.slice();
  return { kind: 'matrix', cells, options, answer: options.findIndex((c) => key(c) === key(ans)), rule, a, b, level };
}

// ——— «Ашрей наоборот» ———
export interface AshreiLine {
  r: string;
  w: string[];
}
export const ASHREI_LINES = ASHREI as AshreiLine[];
const letters = (w: string) => w.replace(/[^א-ת]/g, '');
/** Имя Всевышнего — не плитка в игре: Четырёхбуквенное, Элоким, Йа (и в «ґалелуя») */
const NAME_WORDS = new Set(['אלוהי', 'אלהיו', 'יה', 'הללויה']);
export const isName = (w: string) => {
  const s = letters(w);
  return s.includes('יהוה') || NAME_WORDS.has(s);
};
/** сколько слов в ряду на уровне */
export const SPAN = [2, 3, 3, 4, 4, 5, 5, 6, 7, 8];
export const spanOf = (level: number) => SPAN[Math.min(MAX_LEVEL, Math.max(1, level)) - 1];
/** все слова Ашрей подряд: слово и его строка */
const STREAM = ASHREI_LINES.flatMap((l) => l.w.map((w) => ({ w, r: l.r })));
/** окна без Имени: начало — с начала строки или внутри неё; окно может перейти в следующую строку */
export function ashreiWindows(span: number): number[] {
  const out: number[] = [];
  for (let i = 0; i + span <= STREAM.length; i++) {
    const part = STREAM.slice(i, i + span);
    if (part.some((x) => isName(x.w))) continue;
    // пока слов немного — внутри одного стиха (не обрывать мысль)
    if (span <= 4 && part[0].r !== part[span - 1].r) continue;
    out.push(i);
  }
  return out;
}
export interface AshreiItem {
  kind: 'ashrei';
  words: string[];
  /** откуда: «145:4» или «145:4–5» */
  ref: string;
  /** мс на слово при показе */
  ms: number;
}
export function makeAshrei(level: number, seed: number): AshreiItem {
  const r = rng(seed * 104729 + level);
  const span = spanOf(level);
  const starts = ashreiWindows(span);
  const i = pick(r, starts);
  const part = STREAM.slice(i, i + span);
  const refs = [...new Set(part.map((x) => x.r))];
  const last = refs[refs.length - 1];
  const ref = refs.length < 2 ? refs[0] : `${refs[0]}–${last.split(':')[0] === refs[0].split(':')[0] ? last.split(':')[1] : last}`;
  return { kind: 'ashrei', words: part.map((x) => x.w), ref, ms: Math.max(900, 1600 - level * 70) };
}
/** верно ли названо в обратном порядке (одинаковые слова — взаимозаменяемы) */
export const ashreiRight = (item: AshreiItem, said: string[]) => said.length === item.words.length && said.every((w, k) => w === item.words[item.words.length - 1 - k]);

// ——— «Аналогии» ———
export interface AnalogyItem {
  kind: 'analogy';
  rel: string;
  a: Term;
  b: Term;
  c: Term;
  options: Term[];
  answer: number;
  /** связь в обратную сторону («месяц → праздник») */
  back: boolean;
}
/** пары связи без исключённых проверяющим (src/chochma/review.ts) */
export const pairsOf = (rel: Relation) => rel.pairs.filter(([x]) => !excluded(`rel:${rel.id}:${x.id}`));
export const relationsFor = (level: number) => RELATIONS.filter((x) => x.from <= level && pairsOf(x).length >= 3);
export function makeAnalogy(level: number, seed: number): AnalogyItem {
  const r = rng(seed * 15485863 + level);
  const rel = pick(r, relationsFor(level));
  const back = level >= BACK_FROM && r() < 0.4;
  const pairs = pairsOf(rel).map(([x, y]) => (back ? [y, x] : [x, y]) as [Term, Term]);
  const mixed = shuffle(r, pairs);
  const p = mixed[0];
  // вторая пара — без людей первой (в цепочке «Авраґам → Ицхак → Яаков» ответ иначе стоял бы в вопросе)
  const q = mixed.slice(1).find((x) => !x.some((y) => p.some((z) => z.id === y.id)))!;
  const [a, b] = p;
  const [c, d] = q;
  const used = new Set([a.id, b.id, c.id, d.id]);
  // неверные: правая сторона других пар этой связи; на высоких уровнях — и левая (кто «похож», но не ответ)
  const right = pairs.map((x) => x[1]).filter((x) => !used.has(x.id));
  const left = level >= 5 ? pairs.map((x) => x[0]).filter((x) => !used.has(x.id) && !right.some((y) => y.id === x.id)) : [];
  const pool = shuffle(r, right);
  const wrong: Term[] = [];
  if (left.length && level >= 5) wrong.push(pick(r, left));
  for (const x of pool) if (wrong.length < 3 && !wrong.some((y) => y.id === x.id)) wrong.push(x);
  const options = shuffle(r, [d, ...wrong.slice(0, 3)]);
  return { kind: 'analogy', rel: rel.id, a, b, c, options, answer: options.findIndex((x) => x.id === d.id), back };
}
export const relationOf = (id: string) => RELATIONS.find((x) => x.id === id)!;

// ——— «Ряды» (логика): какое число дальше? числа — буквами (гематрия) ———
/** число 1–999 еврейскими буквами: 15 — ט״ו, 16 — ט״ז; одна буква — с гершем */
export function heNum(n: number): string {
  const H: [number, string][] = [[400, 'ת'], [300, 'ש'], [200, 'ר'], [100, 'ק'], [90, 'צ'], [80, 'פ'], [70, 'ע'], [60, 'ס'], [50, 'נ'], [40, 'מ'], [30, 'ל'], [20, 'כ'], [10, 'י'], [9, 'ט'], [8, 'ח'], [7, 'ז'], [6, 'ו'], [5, 'ה'], [4, 'ד'], [3, 'ג'], [2, 'ב'], [1, 'א']];
  let s = '';
  let x = n;
  for (const [v, l] of H)
    while (x >= v) {
      if (x % 100 === 15 && v === 10) break;
      if (x % 100 === 16 && v === 10) break;
      s += l;
      x -= v;
    }
  // 15, 16 — ט״ו, ט״ז (а не יה, יו)
  if (x === 15) s += 'טו';
  if (x === 16) s += 'טז';
  return s.length === 1 ? s + '׳' : s.slice(0, -1) + '״' + s.slice(-1);
}
/** правило ряда по уровню */
export type SeriesRule = 'add' | 'sub' | 'alt' | 'mul' | 'grow' | 'fib' | 'sq' | 'two';
export const SERIES_RULES: SeriesRule[] = ['add', 'add', 'add', 'sub', 'alt', 'mul', 'grow', 'fib', 'sq', 'two'];
export interface SeriesItem {
  kind: 'series';
  rule: SeriesRule;
  /** пять чисел ряда */
  shown: number[];
  options: number[];
  answer: number;
  /** числа видны под буквами (до 5-го уровня) */
  hint: boolean;
  a: number;
  b: number;
}
/** следующий член ряда по правилу */
export function seriesNext(rule: SeriesRule, v: number[], a: number, b: number): number {
  const n = v.length;
  const last = v[n - 1];
  switch (rule) {
    case 'add':
      return last + a;
    case 'sub':
      return last - a;
    case 'alt':
      return last + (n % 2 === 1 ? a : b);
    case 'mul':
      return last * 2;
    case 'grow':
      return last + a + (n - 1);
    case 'fib':
      return v[n - 1] + v[n - 2];
    case 'sq':
      return (a + n + 1) ** 2;
    case 'two':
      return v[n - 2] + (n % 2 === 0 ? a : b);
  }
}
export function makeSeries(level: number, seed: number): SeriesItem {
  const r = rng(seed * 6007 + level);
  const lv = Math.min(MAX_LEVEL, Math.max(1, level));
  const rule = SERIES_RULES[lv - 1];
  for (;;) {
    let a = 1;
    let b = 0;
    let v: number[] = [];
    if (rule === 'add') {
      a = lv === 1 ? 1 : lv === 2 ? pick(r, [2, 3]) : pick(r, [5, 10, 20]);
      v = [1 + int(r, lv === 3 ? 30 : 12)];
    } else if (rule === 'sub') {
      a = pick(r, [1, 2, 3, 10]);
      v = [a * 6 + 1 + int(r, 30)];
    } else if (rule === 'alt') {
      a = 1 + int(r, 4);
      b = 5 + int(r, 6);
      v = [1 + int(r, 10)];
    } else if (rule === 'mul') v = [1 + int(r, 5)];
    else if (rule === 'grow') {
      a = 1 + int(r, 3);
      v = [1 + int(r, 10)];
    } else if (rule === 'fib') v = [1 + int(r, 4), 1 + int(r, 5)];
    else if (rule === 'sq') {
      a = int(r, 4);
      v = [(a + 1) ** 2];
    } else {
      a = 1 + int(r, 3);
      b = pick(r, [10, 20]);
      v = [1 + int(r, 5), 10 + int(r, 20)];
    }
    while (v.length < 5) v.push(seriesNext(rule, v, a, b));
    const ans = seriesNext(rule, v, a, b);
    if (v.some((x) => x < 1) || ans < 1 || ans > 999) continue;
    const step = Math.abs(ans - v[4]) || 1;
    const near = [ans + 1, ans - 1, ans + step, v[4], ans + 10, ans - 10, v[4] + (rule === 'alt' ? (v.length % 2 === 1 ? b : a) : 2 * step), 2 * v[4] - v[3]];
    const wrong = shuffle(r, [...new Set(near.filter((x) => x !== ans && x >= 1 && x <= 999 && !v.includes(x)))]).slice(0, 3);
    if (wrong.length < 3) continue;
    const options = shuffle(r, [ans, ...wrong]);
    return { kind: 'series', rule, shown: v, options, answer: options.indexOf(ans), hint: lv <= 5, a, b };
  }
}

// ——— «Память мест» (зрительная память): где стояла буква? ———
export const PLACES_GRID = [3, 3, 3, 4, 4, 4, 4, 5, 5, 5];
export const PLACES_COUNT = [2, 3, 3, 3, 4, 4, 5, 5, 6, 7];
export interface PlacesItem {
  kind: 'places';
  /** сторона поля */
  g: number;
  /** клетка (номер) → буква */
  cells: { i: number; l: string }[];
  /** в каком порядке спрашивать */
  ask: string[];
  /** сколько мс видно поле */
  ms: number;
}
export function makePlaces(level: number, seed: number): PlacesItem {
  const r = rng(seed * 7727 + level);
  const lv = Math.min(MAX_LEVEL, Math.max(1, level));
  const g = PLACES_GRID[lv - 1];
  const k = PLACES_COUNT[lv - 1];
  const spots = shuffle(r, Array.from({ length: g * g }, (_, i) => i)).slice(0, k);
  const ls = shuffle(r, ALEPHBET).slice(0, k);
  const cells = spots.map((i, j) => ({ i, l: ls[j] }));
  return { kind: 'places', g, cells, ask: shuffle(r, ls), ms: 900 + k * 700 - lv * 60 };
}
/** ответ: буква → нажатая клетка */
export const placesRight = (item: PlacesItem, taps: Record<string, number>) => item.cells.every((c) => taps[c.l] === c.i);

// ——— «Найди лишнее» (мышление): три слова из одной группы, одно — из другой ———
export interface OddItem {
  kind: 'odd';
  /** группа трёх и группа лишнего */
  cat: string;
  other: string;
  options: Term[];
  answer: number;
}
export const categoriesFor = (level: number) => CATEGORIES.filter((c) => c.from <= level && !excluded(`cat:${c.id}`));
export function makeOdd(level: number, seed: number): OddItem {
  const r = rng(seed * 9173 + level);
  const cats = categoriesFor(level);
  const a = pick(r, cats.filter((c) => c.terms.length >= 3));
  const bs = cats.filter((c) => c.id !== a.id && !a.avoid?.includes(c.id) && !c.avoid?.includes(a.id));
  const b = pick(r, bs);
  const ids = new Set(a.terms.map((x) => x.id));
  const three = shuffle(r, a.terms).slice(0, 3);
  const odd = pick(r, b.terms.filter((x) => !ids.has(x.id)));
  const options = shuffle(r, [...three, odd]);
  return { kind: 'odd', cat: a.id, other: b.id, options, answer: options.findIndex((x) => x.id === odd.id) };
}
export const categoryOf = (id: string) => CATEGORIES.find((c) => c.id === id)!;

export type Item = MatrixItem | SeriesItem | AshreiItem | PlacesItem | AnalogyItem | OddItem;
export function makeItem(task: Task, level: number, seed: number): Item {
  switch (task) {
    case 'matrix':
      return makeMatrix(level, seed);
    case 'series':
      return makeSeries(level, seed);
    case 'ashrei':
      return makeAshrei(level, seed);
    case 'places':
      return makePlaces(level, seed);
    case 'analogy':
      return makeAnalogy(level, seed);
    case 'odd':
      return makeOdd(level, seed);
  }
}

