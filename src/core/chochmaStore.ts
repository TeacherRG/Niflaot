/**
 * «Хохма плиа»: уровни, дни тренировки, слияние двух устройств и ступени сертификата — без самих заданий (их данные — в chochma.ts),
 * чтобы синхронизация (sync.ts, и сервер аккаунтов), «Мои курсы» и «Академия» не тянули строки «Ашрей» и аналогии.
 */
import { COURSE_GAMES, gamesPlayed, practiceDays, type Practice } from './chochmaGames';

export type Task = 'matrix' | 'ashrei' | 'analogy';
export const TASKS: Task[] = ['matrix', 'ashrei', 'analogy'];
export const SKILL: Record<Task, 'logic' | 'memory' | 'relations'> = { matrix: 'logic', ashrei: 'memory', analogy: 'relations' };
export const MAX_LEVEL = 10;
export const PER_BLOCK = 5;
export const UP = 0.8;
export const DOWN = 0.5;

// ——— уровни и хранилище ———
export const CH_KEY = 'niflaot:chochma';
export type Day = Partial<Record<Task, [number, number, number]>>;
export interface ChStore {
  lv: Partial<Record<Task, number>>;
  /** самый высокий уровень, до которого дошли (для сертификата: уровень может и опуститься) */
  mx: Partial<Record<Task, number>>;
  d: Record<string, Day>;
}
export const emptyStore = (): ChStore => ({ lv: {}, mx: {}, d: {} });
export function normStore(v: unknown): ChStore {
  const s = emptyStore();
  if (!v || typeof v !== 'object') return s;
  const o = v as Partial<ChStore>;
  const lvl = (n: unknown) => (typeof n === 'number' && n >= 1 && n <= MAX_LEVEL ? Math.round(n) : 0);
  for (const t of TASKS) {
    if (lvl(o.lv?.[t])) s.lv[t] = lvl(o.lv?.[t]);
    if (lvl(o.mx?.[t])) s.mx[t] = lvl(o.mx?.[t]);
  }
  if (o.d && typeof o.d === 'object')
    for (const [day, x] of Object.entries(o.d))
      if (/^\d{4}-\d{2}-\d{2}$/.test(day) && x && typeof x === 'object') {
        const out: Day = {};
        for (const t of TASKS) {
          const e = (x as Day)[t];
          if (Array.isArray(e) && e.length === 3 && e.every((n) => typeof n === 'number')) out[t] = e;
        }
        s.d[day] = out;
      }
  // самый высокий — и из дней (старая запись без mx), и не ниже нынешнего
  for (const t of TASKS) {
    const m = Math.max(s.mx[t] ?? 0, s.lv[t] ?? 0, ...Object.values(s.d).map((x) => x[t]?.[2] ?? 0));
    if (m) s.mx[t] = m;
  }
  return s;
}
export const levelOf = (s: ChStore, t: Task) => s.lv[t] ?? 1;
/** новый уровень после блока */
export function nextLevel(level: number, right: number, total: number) {
  const acc = total ? right / total : 0;
  return acc >= UP ? Math.min(MAX_LEVEL, level + 1) : acc < DOWN ? Math.max(1, level - 1) : level;
}
/** записать блок: верных из всего; уровень меняется */
export function finishBlock(s: ChStore, t: Task, right: number, total: number, today: string): { store: ChStore; from: number; to: number } {
  const from = levelOf(s, t);
  const to = nextLevel(from, right, total);
  const day = { ...(s.d[today] ?? {}) };
  const was = day[t];
  day[t] = was ? [was[0] + right, was[1] + total, to] : [right, total, to];
  const d = { ...s.d, [today]: day };
  // держим 400 дней тренировки
  const keep = Object.keys(d).sort().slice(-400);
  return { store: { lv: { ...s.lv, [t]: to }, mx: { ...s.mx, [t]: Math.max(s.mx[t] ?? 1, to) }, d: Object.fromEntries(keep.map((k) => [k, d[k]])) }, from, to };
}
/** тренировка дня сделана — по блоку каждого задания */
export const dayDone = (s: ChStore, today: string) => TASKS.every((t) => s.d[today]?.[t]);
/** сколько дней тренировались */
export const daysTrained = (s: ChStore) => Object.values(s.d).filter((x) => TASKS.some((t) => x[t])).length;
/** уровень задания месяц назад (последний записанный до этого дня) — чтобы показать рост */
export function levelBefore(s: ChStore, t: Task, day: string): number {
  const days = Object.keys(s.d)
    .filter((k) => k < day && s.d[k][t])
    .sort();
  return days.length ? s.d[days[days.length - 1]][t]![2] : 1;
}
/** все уровни вместе: 3 … 30 */
export const levelSum = (s: ChStore) => TASKS.reduce((n, t) => n + levelOf(s, t), 0);
export const maxLevelOf = (s: ChStore, t: Task) => s.mx[t] ?? levelOf(s, t);

/** два устройства: день — запись с бо́льшим числом вопросов; уровень — после последнего блока; самый высокий — больший */
export function mergeChochma(a: ChStore, b: ChStore): ChStore {
  const out = emptyStore();
  for (const k of new Set([...Object.keys(a.d), ...Object.keys(b.d)])) {
    const day: Day = {};
    for (const t of TASKS) {
      const x = a.d[k]?.[t];
      const y = b.d[k]?.[t];
      const e = !x ? y : !y ? x : y[1] > x[1] ? y : x;
      if (e) day[t] = e;
    }
    out.d[k] = day;
  }
  for (const t of TASKS) {
    // уровень сейчас — после последнего блока (день, оставшийся после слияния); нет дней — какой есть
    const last = Object.keys(out.d).filter((k) => out.d[k][t]).sort().pop();
    const lv = last ? out.d[last][t]![2] : (a.lv[t] ?? b.lv[t]);
    if (lv) out.lv[t] = lv;
    const m = Math.max(a.mx[t] ?? 0, b.mx[t] ?? 0, lv ?? 0);
    if (m) out.mx[t] = m;
  }
  return out;
}

// ——— сертификат: три ступени ———
/** что нужно для ступени: уровень каждого задания (самый высокий), дней тренировки, разных игр курса, дней практики играми */
export interface Tier {
  n: 1 | 2 | 3;
  level: number;
  days: number;
  games: number;
  play: number;
}
export const TIERS: Tier[] = [
  { n: 1, level: 4, days: 10, games: 4, play: 5 },
  { n: 2, level: 7, days: 30, games: COURSE_GAMES.length, play: 15 },
  { n: 3, level: MAX_LEVEL, days: 60, games: COURSE_GAMES.length, play: 30 },
];
export interface TierPart {
  k: 'level' | 'days' | 'games' | 'play';
  task?: Task;
  have: number;
  need: number;
}
/** прогресс ступени: части (у каждой «есть / нужно»), доля 0…1, получена ли */
export function tierProgress(s: ChStore, p: Practice, tier: Tier) {
  const parts: TierPart[] = [
    ...TASKS.map((t): TierPart => ({ k: 'level', task: t, have: maxLevelOf(s, t), need: tier.level })),
    { k: 'days', have: daysTrained(s), need: tier.days },
    { k: 'games', have: gamesPlayed(p).size, need: tier.games },
    { k: 'play', have: practiceDays(p), need: tier.play },
  ];
  const share = parts.reduce((a, x) => a + Math.min(1, x.have / x.need), 0) / parts.length;
  return { parts, share, done: parts.filter((x) => x.have >= x.need).length, earned: parts.every((x) => x.have >= x.need) };
}
