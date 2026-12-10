/**
 * «Хохма плиа»: уровни, программа занятий, работа над ошибками, слияние двух устройств и ступени сертификата — без самих заданий
 * (их данные — в chochma.ts), чтобы синхронизация (sync.ts и сервер аккаунтов), «Мои курсы» и «Академия» не тянули строки «Ашрей»
 * и аналогии.
 */
import { COURSE_GAMES, gamesPlayed, practiceDays, type Practice } from './chochmaGames';

/** по два задания на способность: логика (матрицы, ряды), память («Ашрей» наоборот, память мест), мышление (аналогии, «найди лишнее») */
export type Task = 'matrix' | 'series' | 'ashrei' | 'places' | 'analogy' | 'odd';
export const TASKS: Task[] = ['matrix', 'series', 'ashrei', 'places', 'analogy', 'odd'];
export type Skill = 'logic' | 'memory' | 'relations';
export const SKILLS: Skill[] = ['logic', 'memory', 'relations'];
export const SKILL: Record<Task, Skill> = { matrix: 'logic', series: 'logic', ashrei: 'memory', places: 'memory', analogy: 'relations', odd: 'relations' };
export const MAX_LEVEL = 10;
/** вопросов в блоке задания; в контрольном занятии — по CONTROL_PER на задание */
export const PER_BLOCK = 5;
export const CONTROL_PER = 3;
/** каждое CONTROL_EVERY-е занятие — контрольное */
export const CONTROL_EVERY = 5;
/** работа над ошибками — в начале занятия, когда ошибок набралось столько */
export const REVIEW_FROM = 3;
export const REVIEW_MAX = 5;
export const MISTAKES_MAX = 30;
export const UP = 0.8;
export const DOWN = 0.5;

// ——— программа ———
export type Step = { k: 'task'; task: Task } | { k: 'review' } | { k: 'game'; id: string } | { k: 'control' };
/** игры по кругу — способности вперемешку */
export const GAME_ORDER = ['zip', 'chain', 'groups', 'patches', 'melt', 'word-day', 'ladder'];
export const isControl = (n: number) => n % CONTROL_EVERY === 0;
/**
 * План занятия `n` (с 1): в каждом — по заданию на каждую способность (нечётные занятия — матрицы, «Ашрей», аналогии;
 * чётные — ряды, память мест, «найди лишнее»), игра сайта по кругу и, если накопились ошибки, сначала работа над ними;
 * каждое пятое — контрольное: все шесть заданий по 3 вопроса.
 */
export function planOf(n: number, mistakes: number): Step[] {
  const game: Step = { k: 'game', id: GAME_ORDER[(n - 1) % GAME_ORDER.length] };
  if (isControl(n)) return [{ k: 'control' }, game];
  const odd = n % 2 === 1;
  const tasks: Step[] = (odd ? (['matrix', 'ashrei', 'analogy'] as Task[]) : (['series', 'places', 'odd'] as Task[])).map((task) => ({ k: 'task', task }));
  return [...(mistakes >= REVIEW_FROM ? [{ k: 'review' } as Step] : []), tasks[0], tasks[1], game, tasks[2]];
}

// ——— уровни и хранилище ———
export const CH_KEY = 'niflaot:chochma';
/** блоки дня по заданию: [верных, всего, уровень после последнего блока, время последнего блока (с)] */
export type Day = Partial<Record<Task, [number, number, number, number?]>>;
/** ошибка: задание, уровень, зерно — то же самое задание можно показать снова */
export type Mistake = [Task, number, number];
export interface ChStore {
  lv: Partial<Record<Task, number>>;
  /** самый высокий уровень, до которого дошли (для сертификата: уровень может и опуститься) */
  mx: Partial<Record<Task, number>>;
  d: Record<string, Day>;
  /** занятий пройдено; начатое — план и сделанные шаги */
  n: number;
  cur?: { plan: Step[]; done: number[] };
  /** работа над ошибками */
  mk: Mistake[];
  /** контрольные: номер занятия → % верных */
  ctl: Record<string, number>;
}
export const emptyStore = (): ChStore => ({ lv: {}, mx: {}, d: {}, n: 0, mk: [], ctl: {} });
const isTask = (t: unknown): t is Task => typeof t === 'string' && (TASKS as string[]).includes(t);
function normStep(x: unknown): Step | null {
  if (!x || typeof x !== 'object') return null;
  const o = x as Record<string, unknown>;
  if (o.k === 'task' && isTask(o.task)) return { k: 'task', task: o.task };
  if (o.k === 'game' && typeof o.id === 'string' && COURSE_GAMES.some((g) => g.id === o.id)) return { k: 'game', id: o.id };
  if (o.k === 'review' || o.k === 'control') return { k: o.k };
  return null;
}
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
          const e = (x as Day)[t] as unknown;
          // только правдоподобное: 0 ≤ верных ≤ всего ≤ 1000, уровень 1–10 (данные приходят и с другого устройства)
          if (!Array.isArray(e) || e.length < 3 || !e.every((n) => typeof n === 'number' && Number.isFinite(n))) continue;
          const [r, n, l, ts] = e as number[];
          if (r < 0 || r > n || n > 1000 || !lvl(l)) continue;
          out[t] = ts ? [r, n, lvl(l), ts] : [r, n, lvl(l)];
        }
        s.d[day] = out;
      }
  if (typeof o.n === 'number' && o.n >= 0) s.n = Math.floor(o.n);
  if (o.cur && Array.isArray(o.cur.plan)) {
    const plan = o.cur.plan.map(normStep).filter((x): x is Step => !!x);
    const done = Array.isArray(o.cur.done) ? o.cur.done.filter((i) => typeof i === 'number' && i >= 0 && i < plan.length) : [];
    if (plan.length) s.cur = { plan, done: [...new Set(done)].sort((a, b) => a - b) };
  }
  if (Array.isArray(o.mk))
    s.mk = o.mk.filter((m): m is Mistake => Array.isArray(m) && isTask(m[0]) && !!lvl(m[1]) && typeof m[2] === 'number').slice(-MISTAKES_MAX);
  if (o.ctl && typeof o.ctl === 'object')
    for (const [k, x] of Object.entries(o.ctl)) if (/^\d+$/.test(k) && typeof x === 'number' && x >= 0 && x <= 100) s.ctl[k] = x;
  // самый высокий — и из дней (старая запись без mx), и не ниже нынешнего
  for (const t of TASKS) {
    const m = Math.max(s.mx[t] ?? 0, s.lv[t] ?? 0, ...Object.values(s.d).map((x) => x[t]?.[2] ?? 0));
    if (m) s.mx[t] = m;
  }
  return s;
}
export const levelOf = (s: ChStore, t: Task) => s.lv[t] ?? 1;
export const maxLevelOf = (s: ChStore, t: Task) => s.mx[t] ?? levelOf(s, t);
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
  const ts = Math.floor(Date.now() / 1000);
  day[t] = was ? [was[0] + right, was[1] + total, to, ts] : [right, total, to, ts];
  const d = { ...s.d, [today]: day };
  // держим 400 дней тренировки
  const keep = Object.keys(d).sort().slice(-400);
  return { store: { ...s, lv: { ...s.lv, [t]: to }, mx: { ...s.mx, [t]: Math.max(s.mx[t] ?? 1, to) }, d: Object.fromEntries(keep.map((k) => [k, d[k]])) }, from, to };
}
/** ошибки: добавить (то же задание — один раз), убрать решённую */
const mkKey = (m: Mistake) => m.join(':');
export function addMistakes(s: ChStore, ms: Mistake[]): ChStore {
  const keys = new Set(ms.map(mkKey));
  const fresh = [...new Map(ms.map((m) => [mkKey(m), m])).values()];
  return { ...s, mk: [...s.mk.filter((m) => !keys.has(mkKey(m))), ...fresh].slice(-MISTAKES_MAX) };
}
export function dropMistakes(s: ChStore, ms: Mistake[]): ChStore {
  const keys = new Set(ms.map(mkKey));
  return { ...s, mk: s.mk.filter((m) => !keys.has(mkKey(m))) };
}
/** начать занятие (или продолжить начатое) */
export function startLesson(s: ChStore): ChStore {
  return s.cur ? s : { ...s, cur: { plan: planOf(s.n + 1, s.mk.length), done: [] } };
}
/** шаг занятия сделан; все шаги — занятие пройдено */
export function stepDone(s: ChStore, i: number): { store: ChStore; finished: boolean } {
  if (!s.cur) return { store: s, finished: false };
  const done = [...new Set([...s.cur.done, i])].sort((a, b) => a - b);
  if (done.length >= s.cur.plan.length) return { store: { ...s, n: s.n + 1, cur: undefined }, finished: true };
  return { store: { ...s, cur: { ...s.cur, done } }, finished: false };
}
/** дней тренировки */
export const daysTrained = (s: ChStore) => Object.values(s.d).filter((x) => TASKS.some((t) => x[t])).length;
/** все уровни вместе: 6 … 60 */
export const levelSum = (s: ChStore) => TASKS.reduce((n, t) => n + levelOf(s, t), 0);
/** продвижение по уровням: 0 у нетронутого курса … LEVELS_GAIN, когда все задания на 10 */
export const LEVELS_GAIN = TASKS.length * (MAX_LEVEL - 1);
export const levelGain = (s: ChStore) => levelSum(s) - TASKS.length;

/** два устройства: день — запись с бо́льшим числом вопросов; уровень — после последнего блока; самый высокий — больший;
 * занятия — где пройдено больше (с его начатым); ошибки — вместе; контрольные — лучший результат */
export function mergeChochma(a: ChStore, b: ChStore): ChStore {
  const out = emptyStore();
  for (const k of new Set([...Object.keys(a.d), ...Object.keys(b.d)])) {
    const day: Day = {};
    for (const t of TASKS) {
      const x = a.d[k]?.[t];
      const y = b.d[k]?.[t];
      // одно устройство — одна запись; оба тренировали в тот день: позже — главнее (её уровень — нынешний), а вопросы — больше из двух
      const e = !x ? y : !y ? x : (y[3] ?? 0) > (x[3] ?? 0) || ((y[3] ?? 0) === (x[3] ?? 0) && y[1] > x[1]) ? y : x;
      if (e) day[t] = e;
    }
    out.d[k] = day;
  }
  for (const t of TASKS) {
    // уровень сейчас — после последнего блока (день, оставшийся после слияния); нет дней — какой есть
    const last = Object.keys(out.d).filter((k) => out.d[k][t]).sort().pop();
    const raw = last ? out.d[last][t]![2] : (a.lv[t] ?? b.lv[t]);
    const lv = raw ? Math.min(MAX_LEVEL, Math.max(1, Math.round(raw))) : 0;
    if (lv) out.lv[t] = lv;
    const m = Math.min(MAX_LEVEL, Math.max(a.mx[t] ?? 0, b.mx[t] ?? 0, lv));
    if (m) out.mx[t] = m;
  }
  const lead = b.n > a.n || (b.n === a.n && !a.cur && b.cur) ? b : a;
  out.n = lead.n;
  if (lead.cur) out.cur = lead.cur;
  const seen = new Set<string>();
  out.mk = [...a.mk, ...b.mk].filter((m) => !seen.has(mkKey(m)) && !!seen.add(mkKey(m))).slice(-MISTAKES_MAX);
  for (const k of new Set([...Object.keys(a.ctl), ...Object.keys(b.ctl)])) out.ctl[k] = Math.max(a.ctl[k] ?? 0, b.ctl[k] ?? 0);
  return out;
}

// ——— сертификат: три ступени ———
/** что нужно для ступени: уровень каждого задания (самый высокий), занятий программы, разных игр курса, дней практики играми */
export interface Tier {
  n: 1 | 2 | 3;
  level: number;
  lessons: number;
  games: number;
  play: number;
}
export const TIERS: Tier[] = [
  { n: 1, level: 3, lessons: 10, games: 4, play: 5 },
  { n: 2, level: 6, lessons: 30, games: COURSE_GAMES.length, play: 15 },
  { n: 3, level: 9, lessons: 60, games: COURSE_GAMES.length, play: 30 },
];
export interface TierPart {
  k: 'level' | 'lessons' | 'games' | 'play';
  task?: Task;
  have: number;
  need: number;
}
/** прогресс ступени: части (у каждой «есть / нужно»), доля 0…1, получена ли */
export function tierProgress(s: ChStore, p: Practice, tier: Tier) {
  const parts: TierPart[] = [
    ...TASKS.map((t): TierPart => ({ k: 'level', task: t, have: maxLevelOf(s, t), need: tier.level })),
    { k: 'lessons', have: s.n, need: tier.lessons },
    { k: 'games', have: gamesPlayed(p).size, need: tier.games },
    { k: 'play', have: practiceDays(p), need: tier.play },
  ];
  // уровень 1 — начало, не продвижение: нетронутый курс — 0 %
  const frac = (x: TierPart) => Math.min(1, x.k === 'level' ? (x.have - 1) / (x.need - 1) : x.have / x.need);
  const share = parts.reduce((a, x) => a + Math.max(0, frac(x)), 0) / parts.length;
  return { parts, share, done: parts.filter((x) => x.have >= x.need).length, earned: parts.every((x) => x.have >= x.need) };
}
