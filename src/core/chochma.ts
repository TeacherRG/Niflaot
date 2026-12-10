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
import { RELATIONS, type Term } from '../chochma/analogies';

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
  /** числа для объяснения правила: шаг в ряду, шаг между рядами */
  a?: number;
  b?: number;
}
const key = (c: Cell) => `${c.l}${c.n}`;
/** правило по уровню */
export const MATRIX_RULES: MatrixRule[] = ['seq', 'step', 'step', 'latin', 'latin2', 'sum', 'sum', 'diff', 'latin2', 'diff'];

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
    const letters = shuffle(r, ALEPHBET).slice(0, 3);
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
      do {
        x = 1 + int(r, top - 1);
        y = 1 + int(r, top - 1);
      } while (rule === 'sum' ? x + y > top : x === y);
      if (rule === 'diff' && x < y) [x, y] = [y, x];
      const z = rule === 'sum' ? x + y : x - y;
      [x, y, z].forEach((v, col) => cells.push({ l: BY_VALUE[v * s], n: nOf(row, col) }));
    }
  }
  const ans = cells[8];
  // неверные варианты — похожие: соседняя буква, буква из поля, другое число
  const near = new Map<string, Cell>();
  const idx = ALEPHBET.indexOf(ans.l);
  const add = (c: Cell) => c.l && key(c) !== key(ans) && !near.has(key(c)) && near.set(key(c), c);
  for (const d of [1, -1, 2, -2, b ?? 3, -(b ?? 3)]) if (ALEPHBET[idx + d]) add({ l: ALEPHBET[idx + d], n: ans.n });
  for (const c of cells.slice(0, 8)) add({ l: c.l, n: ans.n });
  if (counts || rule === 'latin' || rule === 'latin2') for (const n of [1, 2, 3]) add({ l: ans.l, n });
  if (rule === 'sum' || rule === 'diff') {
    const v = VALUE[ans.l];
    for (const d of [1, -1, 10, -10, 100, -100]) if (BY_VALUE[v + d]) add({ l: BY_VALUE[v + d], n: ans.n });
  }
  for (let d = 3; near.size < 5 && d < ALEPHBET.length; d++) for (const x of [idx + d, idx - d]) if (ALEPHBET[x]) add({ l: ALEPHBET[x], n: ans.n });
  const wrong = shuffle(r, [...near.values()]).slice(0, 5);
  const options = shuffle(r, [ans, ...wrong]);
  cells = cells.slice();
  return { kind: 'matrix', cells, options, answer: options.findIndex((c) => key(c) === key(ans)), rule, a, b };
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
  for (let i = 0; i + span <= STREAM.length; i++) if (!STREAM.slice(i, i + span).some((x) => isName(x.w))) out.push(i);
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
  return { kind: 'ashrei', words: part.map((x) => x.w), ref, ms: Math.max(700, 1150 - level * 45) };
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
export const relationsFor = (level: number) => RELATIONS.filter((x) => x.from <= level);
export function makeAnalogy(level: number, seed: number): AnalogyItem {
  const r = rng(seed * 15485863 + level);
  const rel = pick(r, relationsFor(level));
  const back = level >= 7 && r() < 0.4;
  const pairs = rel.pairs.map(([x, y]) => (back ? [y, x] : [x, y]) as [Term, Term]);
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

export type Item = MatrixItem | AshreiItem | AnalogyItem;
export function makeItem(task: Task, level: number, seed: number): Item {
  return task === 'matrix' ? makeMatrix(level, seed) : task === 'ashrei' ? makeAshrei(level, seed) : makeAnalogy(level, seed);
}

