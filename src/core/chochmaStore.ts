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
/** значки заданий (страница курса и «Академия»); «Ашрей» ≠ работа над ошибками (↻), «лишнее» ≠ «закрыть» (✕) */
export const TASK_ICON: Record<Task, string> = { matrix: '▦', series: '⋯', ashrei: '⇇', places: '⌗', analogy: '⇄', odd: '≠' };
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
/** ошибка: задание, уровень, зерно — то же самое задание можно показать снова; четвёртое — когда записана (с) */
export type Mistake = [Task, number, number, number?];
/** дней с подробной записью; более ранние дни тренировки — только датой (`od`): хранилище не растёт годами */
export const KEEP_DAYS = 120;
/** решённых ошибок помним (чтобы другое устройство не вернуло их при слиянии) */
export const FIXED_MAX = 60;
export interface ChStore {
  lv: Partial<Record<Task, number>>;
  /** самый высокий уровень, до которого дошли (для сертификата: уровень может и опуститься) */
  mx: Partial<Record<Task, number>>;
  d: Record<string, Day>;
  /** более ранние дни тренировки — только даты */
  od: string[];
  /** занятий пройдено (= ld.length); пройденные занятия — id, чтобы два устройства не теряли занятия друг друга;
   * начатое — id, план и сделанные шаги */
  n: number;
  ld: string[];
  cur?: { id: string; plan: Step[]; done: number[] };
  /** работа над ошибками; решённые — ключ → когда решена (с) */
  mk: Mistake[];
  fx: Record<string, number>;
  /** контрольные: номер занятия → % верных */
  ctl: Record<string, number>;
  /** профиль знаний (входная диагностика, src/core/chochmaDiag.ts): блок → [уровень 0–3, когда пройден (с)];
   * отдельно от способностей — уровней заданий */
  kp?: Partial<Record<KBlock, [number, number]>>;
}
/** блоки диагностики знаний — как `BLOCKS` в chochmaDiag.ts (здесь — без него: хранилище берёт и сервер) */
export type KBlock = 'heb' | 'cal' | 'tan' | 'teh' | 'read';
export const KBLOCKS: KBlock[] = ['heb', 'cal', 'tan', 'teh', 'read'];
/** записать итог блока */
export function setKnowledge(s: ChStore, b: KBlock, level: number, ts = nowSec()): ChStore {
  return { ...s, kp: { ...s.kp, [b]: [Math.max(0, Math.min(3, Math.round(level))), ts] } };
}
export const emptyStore = (): ChStore => ({ lv: {}, mx: {}, d: {}, od: [], n: 0, ld: [], mk: [], fx: {}, ctl: {} });
const nowSec = () => Math.floor(Date.now() / 1000);
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
/** старые дни — в даты, подробно — последние KEEP_DAYS */
function compact(s: ChStore): ChStore {
  const keys = Object.keys(s.d).sort();
  if (keys.length <= KEEP_DAYS) return s;
  const cut = keys.slice(0, keys.length - KEEP_DAYS);
  const d = Object.fromEntries(keys.slice(-KEEP_DAYS).map((k) => [k, s.d[k]]));
  const od = [...new Set([...s.od, ...cut.filter((k) => TASKS.some((t) => s.d[k][t]))])].sort().slice(-1000);
  return { ...s, d, od };
}
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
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
      if (DAY_RE.test(day) && x && typeof x === 'object') {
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
  if (Array.isArray(o.od)) s.od = [...new Set(o.od.filter((k): k is string => typeof k === 'string' && DAY_RE.test(k) && !s.d[k]))].sort().slice(-1000);
  const idOk = (x: unknown): x is string => typeof x === 'string' && /^[\w-]{1,24}$/.test(x);
  if (Array.isArray(o.ld)) s.ld = [...new Set(o.ld.filter(idOk))].slice(-5000);
  // старая запись — только число занятий
  else if (typeof o.n === 'number' && o.n > 0) s.ld = Array.from({ length: Math.min(5000, Math.floor(o.n)) }, (_, i) => `l${i + 1}`);
  s.n = s.ld.length;
  if (o.cur && Array.isArray(o.cur.plan)) {
    const plan = o.cur.plan.map(normStep).filter((x): x is Step => !!x);
    const done = Array.isArray(o.cur.done) ? o.cur.done.filter((i) => Number.isInteger(i) && i >= 0 && i < plan.length) : [];
    const id = idOk(o.cur.id) ? o.cur.id : 'c' + s.n;
    if (plan.length && !s.ld.includes(id)) s.cur = { id, plan, done: [...new Set(done)].sort((a, b) => a - b) };
  }
  if (Array.isArray(o.mk))
    s.mk = o.mk
      .filter((m): m is Mistake => Array.isArray(m) && isTask(m[0]) && !!lvl(m[1]) && Number.isInteger(m[2]) && (m[3] === undefined || Number.isFinite(m[3])))
      .map((m): Mistake => [m[0], lvl(m[1]), m[2], m[3] ?? 0])
      .slice(-MISTAKES_MAX);
  if (o.fx && typeof o.fx === 'object')
    s.fx = Object.fromEntries(
      Object.entries(o.fx)
        .filter(([k, x]) => /^[a-z]+:\d+:-?\d+$/.test(k) && typeof x === 'number' && Number.isFinite(x))
        .sort((a, b) => a[1] - b[1])
        .slice(-FIXED_MAX),
    );
  s.mk = s.mk.filter((m) => !(s.fx[mkKey(m)] >= (m[3] ?? 0)));
  if (o.ctl && typeof o.ctl === 'object')
    for (const [k, x] of Object.entries(o.ctl)) if (/^\d+$/.test(k) && typeof x === 'number' && x >= 0 && x <= 100) s.ctl[k] = x;
  if (o.kp && typeof o.kp === 'object')
    for (const b of KBLOCKS) {
      const e = (o.kp as Record<string, unknown>)[b];
      if (Array.isArray(e) && e.length === 2 && Number.isInteger(e[0]) && e[0] >= 0 && e[0] <= 3 && typeof e[1] === 'number' && Number.isFinite(e[1])) (s.kp ??= {})[b] = [e[0], e[1]];
    }
  // самый высокий — и из дней (старая запись без mx), и не ниже нынешнего
  for (const t of TASKS) {
    const m = Math.max(s.mx[t] ?? 0, s.lv[t] ?? 0, ...Object.values(s.d).map((x) => x[t]?.[2] ?? 0));
    if (m) s.mx[t] = m;
  }
  return compact(s);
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
  const ts = nowSec();
  day[t] = was ? [was[0] + right, was[1] + total, to, ts] : [right, total, to, ts];
  const d = { ...s.d, [today]: day };
  return { store: compact({ ...s, lv: { ...s.lv, [t]: to }, mx: { ...s.mx, [t]: Math.max(s.mx[t] ?? 1, to) }, d }), from, to };
}
/** ошибки: добавить (то же задание — один раз; записанная заново — свежая), убрать решённую (запомнив, когда решена) */
export const mkKey = (m: Mistake) => `${m[0]}:${m[1]}:${m[2]}`;
const byTime = (a: Mistake, b: Mistake) => (a[3] ?? 0) - (b[3] ?? 0);
export function addMistakes(s: ChStore, ms: Mistake[]): ChStore {
  const ts = nowSec();
  const keys = new Set(ms.map(mkKey));
  const fresh = [...new Map(ms.map((m): [string, Mistake] => [mkKey(m), [m[0], m[1], m[2], ts]])).values()];
  const fx = { ...s.fx };
  for (const k of keys) delete fx[k];
  return { ...s, fx, mk: [...s.mk.filter((m) => !keys.has(mkKey(m))), ...fresh].sort(byTime).slice(-MISTAKES_MAX) };
}
export function dropMistakes(s: ChStore, ms: Mistake[]): ChStore {
  const keys = new Set(ms.map(mkKey));
  const ts = nowSec();
  const fx = { ...s.fx };
  for (const m of s.mk) if (keys.has(mkKey(m))) fx[mkKey(m)] = Math.max(ts, (m[3] ?? 0) + 1);
  const trimmed = Object.entries(fx).sort((a, b) => a[1] - b[1]).slice(-FIXED_MAX);
  return { ...s, fx: Object.fromEntries(trimmed), mk: s.mk.filter((m) => !keys.has(mkKey(m))) };
}
/** начать занятие (или продолжить начатое) */
export function startLesson(s: ChStore): ChStore {
  return s.cur ? s : { ...s, cur: { id: newId(), plan: planOf(s.n + 1, s.mk.length), done: [] } };
}
/** шаг занятия сделан; все шаги — занятие пройдено */
export function stepDone(s: ChStore, i: number): { store: ChStore; finished: boolean } {
  if (!s.cur || s.cur.done.includes(i)) return { store: s, finished: false };
  const done = [...new Set([...s.cur.done, i])].sort((a, b) => a - b);
  if (done.length >= s.cur.plan.length) {
    const ld = [...s.ld, s.cur.id];
    return { store: { ...s, ld, n: ld.length, cur: undefined }, finished: true };
  }
  return { store: { ...s, cur: { ...s.cur, done } }, finished: false };
}
/** дней тренировки */
export const daysTrained = (s: ChStore) => s.od.length + Object.values(s.d).filter((x) => TASKS.some((t) => x[t])).length;
/** все уровни вместе: 6 … 60 */
export const levelSum = (s: ChStore) => TASKS.reduce((n, t) => n + levelOf(s, t), 0);
/** продвижение по уровням: 0 у нетронутого курса … LEVELS_GAIN, когда все задания на 10 */
export const LEVELS_GAIN = TASKS.length * (MAX_LEVEL - 1);
export const levelGain = (s: ChStore) => levelSum(s) - TASKS.length;
/** рост лучших уровней (не падает, когда уровень опустился) — одна мера на странице курса, в «Академии» и в «Моих курсах» */
export const bestGain = (s: ChStore) => TASKS.reduce((n, t) => n + maxLevelOf(s, t), 0) - TASKS.length;

/** два устройства: день — более поздняя запись; уровень — после последнего блока; самый высокий — больший; занятия — все пройденные
 * обоими (начатое — то, что ещё не пройдено, с бо́льшим числом шагов); ошибки — вместе, кроме решённых позже записи; контрольные — лучший
 * результат. Слияние перестановочно: от порядка a и b ничего не зависит */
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
  out.od = [...new Set([...a.od, ...b.od])].filter((k) => !out.d[k]).sort();
  out.ld = [...new Set([...a.ld, ...b.ld])].sort();
  out.n = out.ld.length;
  const curs = [a.cur, b.cur].filter((c): c is NonNullable<ChStore['cur']> => !!c && !out.ld.includes(c.id));
  if (curs.length === 2 && curs[0].id === curs[1].id) out.cur = { ...curs[0], done: [...new Set([...curs[0].done, ...curs[1].done])].sort((x, y) => x - y) };
  else if (curs.length) out.cur = [...curs].sort((x, y) => y.done.length - x.done.length || (x.id < y.id ? -1 : 1))[0];
  for (const k of new Set([...Object.keys(a.fx), ...Object.keys(b.fx)])) out.fx[k] = Math.max(a.fx[k] ?? 0, b.fx[k] ?? 0);
  out.fx = Object.fromEntries(Object.entries(out.fx).sort((x, y) => x[1] - y[1] || (x[0] < y[0] ? -1 : 1)).slice(-FIXED_MAX));
  const mk = new Map<string, Mistake>();
  for (const m of [...a.mk, ...b.mk]) {
    const k = mkKey(m);
    if ((mk.get(k)?.[3] ?? -1) < (m[3] ?? 0)) mk.set(k, m);
  }
  out.mk = [...mk.values()]
    .filter((m) => !(out.fx[mkKey(m)] >= (m[3] ?? 0)))
    .sort((x, y) => byTime(x, y) || (mkKey(x) < mkKey(y) ? -1 : 1))
    .slice(-MISTAKES_MAX);
  for (const k of new Set([...Object.keys(a.ctl), ...Object.keys(b.ctl)])) out.ctl[k] = Math.max(a.ctl[k] ?? 0, b.ctl[k] ?? 0);
  // профиль знаний: по блоку — более поздняя диагностика (при равном времени — больший уровень: слияние перестановочно)
  for (const k of KBLOCKS) {
    const x = a.kp?.[k];
    const y = b.kp?.[k];
    const e = !x ? y : !y ? x : y[1] > x[1] || (y[1] === x[1] && y[0] > x[0]) ? y : x;
    if (e) (out.kp ??= {})[k] = e;
  }
  return compact(out);
}

// ——— сертификат: три ступени ———
/** что нужно для ступени: уровень каждого задания (самый высокий), занятий программы, разных игр курса, дней практики играми */
export interface Tier {
  n: 1 | 2 | 3;
  level: number;
  /** задания на память («Ашрей», память мест) — ниже: обратный ряд у взрослого в среднем ≈ 5 слов, у ребёнка 3–4 */
  memory: number;
  lessons: number;
  games: number;
  play: number;
}
export const TIERS: Tier[] = [
  { n: 1, level: 3, memory: 3, lessons: 10, games: 4, play: 5 },
  { n: 2, level: 6, memory: 5, lessons: 30, games: COURSE_GAMES.length, play: 15 },
  { n: 3, level: 9, memory: 7, lessons: 60, games: COURSE_GAMES.length, play: 30 },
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
    ...TASKS.map((t): TierPart => ({ k: 'level', task: t, have: maxLevelOf(s, t), need: SKILL[t] === 'memory' ? tier.memory : tier.level })),
    { k: 'lessons', have: s.n, need: tier.lessons },
    { k: 'games', have: gamesPlayed(p).size, need: tier.games },
    { k: 'play', have: practiceDays(p), need: tier.play },
  ];
  // уровень 1 — начало, не продвижение: нетронутый курс — 0 %
  const frac = (x: TierPart) => Math.min(1, x.k === 'level' ? (x.have - 1) / (x.need - 1) : x.have / x.need);
  const share = parts.reduce((a, x) => a + Math.max(0, frac(x)), 0) / parts.length;
  return { parts, share, done: parts.filter((x) => x.have >= x.need).length, earned: parts.every((x) => x.have >= x.need) };
}
