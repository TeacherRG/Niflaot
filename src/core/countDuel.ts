/**
 * «Посчитай, кто быстрей» (`#/count`; владелец, 17.12.2026: «13-я игра… переделать под наш стиль; одиночная игра на время
 * и многопользовательская на наших комнатах»; «здесь написано Бааль Сулам — неправильно, Бааль ґа-Турим»). Слово или
 * выражение из проверенных гематрий уроков Бааль ґа-Турима (src/core/countWords.json, собирает scripts/count-words.ts) —
 * сосчитать сумму букв в уме и вписать число. Правила — чистые функции без API Cloudflare: ими живёт комната на сервере
 * (assistant/src/countDuel.ts, Durable Object CountRoom) и игра на этом устройстве (одному — на время, вдвоём на одном
 * телефоне); проверяет scripts/check-count.ts.
 *
 * ROUNDS слов за игру. Раунд: все считают одно слово; верно — 100 и до 100 за скорость; неверно — можно ещё (TRIES попытки
 * на слово), ошибка −10. Ответили все (или время вышло) — ответ: число, равенство урока и что оно значит; «Дальше» нажали
 * все (или NEXT_MS) — следующее слово. Сервер — единственный судья: число слова экраны показывают только после ответа.
 */
import WORDS from './countWords.json';
import { cleanName } from './quizGame';

export { CODE_CHARS, validCode, validPid, cleanName } from './quizGame';

export type CountLang = 'ru' | 'en' | 'de';
/** одно слово игры */
export interface CountWord {
  /** буквы без огласовок — то, что считают */
  h: string;
  /** с огласовками — что видно на экране */
  d: string;
  n: number;
  g: Record<CountLang, string>;
  /** чему учит равенство — одно предложение */
  t: Partial<Record<CountLang, string>>;
  /** равенство урока: «וילך = 66 = בו ביום» */
  e: string;
  /** карточка «Знаете ли вы?» */
  f: string;
  s: string;
}
export const COUNT_WORDS = WORDS as CountWord[];

export type Level = 1 | 2 | 3;
export const LEVELS: Level[] = [1, 2, 3];
export const levelOf = (n: number): Level => (n <= 100 ? 1 : n <= 500 ? 2 : 3);
export const validLevel = (x: unknown): x is Level => x === 1 || x === 2 || x === 3;
export const levelWords = (lv: Level) => COUNT_WORDS.map((w, k) => ({ w, k })).filter((x) => levelOf(x.w.n) === lv).map((x) => x.k);

export const ROUNDS = 8;
/** время на слово: чем больше число, тем дольше */
export const roundMs = (lv: Level) => (lv === 1 ? 25_000 : lv === 2 ? 40_000 : 60_000);
export const START_MS = 3_000;
/** после ответа — сам дальше через */
export const NEXT_MS = 20_000;
export const TRIES = 3;
export const RIGHT_POINTS = 100;
export const MISS_POINTS = 10;
export const ROOM_TTL = 3 * 3600_000;
export const MAX_SEATS = 8;
export const REACTIONS = ['👏', '🤔', '😅', '🔥', '🙏', '💡'] as const;

export type Phase = 'lobby' | 'count' | 'reveal' | 'final';

export interface Seat {
  pid: string;
  name: string;
  score: number;
  /** очки прошлых игр в этой комнате (владелец, 31.12.2026: «очки сохраняются») */
  room?: number;
  /** по раунду: [когда верно | 0, ошибок, последнее число, за сколько мс верно] */
  r: [number, number, number, number][];
  next?: boolean;
  again?: boolean;
  react?: [number, number];
}

export interface CountDuel {
  code: string;
  level: Level;
  /** номера слов в COUNT_WORDS */
  words: number[];
  round: number;
  phase: Phase;
  at: number;
  deadline: number;
  seats: Seat[];
  created: number;
  game: number;
  solo?: boolean;
}

/** ROUNDS слов уровня вперемешку */
export function dealWords(lv: Level, rnd = Math.random): number[] {
  const xs = levelWords(lv);
  for (let k = xs.length - 1; k > 0; k--) {
    const j = Math.floor(rnd() * (k + 1));
    [xs[k], xs[j]] = [xs[j], xs[k]];
  }
  return xs.slice(0, ROUNDS);
}

export function newCountDuel(code: string, level: Level, now: number, rnd = Math.random, solo = false): CountDuel {
  return { code, level, words: dealWords(level, rnd), round: 0, phase: 'lobby', at: 0, deadline: 0, seats: [], created: now, game: 1, ...(solo ? { solo } : {}) };
}

export const seatsNeeded = (d: CountDuel) => (d.solo ? 1 : 2);
export const expired = (d: CountDuel, now: number) => now >= d.created + ROOM_TTL;
const seatOf = (d: CountDuel, pid: string) => d.seats.find((s) => s.pid === pid);
const slot = (s: Seat, k: number) => (s.r[k] ??= [0, 0, 0, 0]);
const doneIn = (s: Seat, k: number) => !!s.r[k] && (s.r[k][0] > 0 || s.r[k][1] >= TRIES);

function count(d: CountDuel, at: number) {
  d.phase = 'count';
  d.at = at;
  d.deadline = at + roundMs(d.level);
  for (const s of d.seats) {
    delete s.next;
    slot(s, d.round);
  }
}

function reveal(d: CountDuel, now: number) {
  d.phase = 'reveal';
  d.at = now;
  d.deadline = now + NEXT_MS;
}

function finish(d: CountDuel) {
  d.phase = 'final';
  d.deadline = 0;
  for (const s of d.seats) delete s.again;
}

export function join(d: CountDuel, pid: string, name: unknown, now: number): 'ok' | 'same' | 'full' | 'busy' | 'name' {
  const n = cleanName(name);
  if (!n) return 'name';
  const s = seatOf(d, pid);
  if (s) {
    if (d.phase !== 'lobby' || s.name === n) return 'same';
    s.name = n;
    return 'ok';
  }
  if (d.solo ? d.seats.length >= 1 : d.seats.length >= MAX_SEATS) return 'full';
  if (d.phase !== 'lobby') return 'busy';
  d.seats.push({ pid, name: n, score: 0, r: [] });
  if (d.solo) count(d, now + START_MS);
  return 'ok';
}

export function start(d: CountDuel, pid: string, now: number): boolean {
  if (d.phase !== 'lobby' || d.seats[0]?.pid !== pid || d.seats.length < seatsNeeded(d)) return false;
  count(d, now + START_MS);
  return true;
}

export const wordOf = (d: CountDuel, k = d.round) => COUNT_WORDS[d.words[k]];

/** очки за верный ответ: 100 и до 100 за скорость */
export const rightPoints = (d: CountDuel, when: number) => RIGHT_POINTS + Math.round((100 * Math.max(0, d.deadline - when)) / roundMs(d.level));

/** Ответ числом. 'ok' — верно, 'miss' — неверно (попытки ещё есть или кончились), false — не принят. */
export function answer(d: CountDuel, pid: string, v: unknown, now: number): 'ok' | 'miss' | false {
  const s = seatOf(d, pid);
  if (!s || d.phase !== 'count' || now < d.at || now > d.deadline || doneIn(s, d.round)) return false;
  const n = typeof v === 'number' ? v : typeof v === 'string' ? Number(v) : NaN;
  if (!Number.isInteger(n) || n < 0 || n > 99_999) return false;
  const r = slot(s, d.round);
  r[2] = n;
  const right = n === wordOf(d).n;
  if (right) {
    r[0] = now;
    r[3] = Math.max(0, now - d.at);
    s.score += rightPoints(d, now);
  } else {
    r[1]++;
    s.score = Math.max(0, s.score - MISS_POINTS);
  }
  if (d.seats.every((x) => doneIn(x, d.round))) reveal(d, now);
  return right ? 'ok' : 'miss';
}

/** «Дальше» после ответа: нажали все — следующее слово или конец. */
export function next(d: CountDuel, pid: string, round: unknown, now: number): boolean {
  const s = seatOf(d, pid);
  if (!s || d.phase !== 'reveal' || round !== d.round || s.next) return false;
  s.next = true;
  if (d.seats.every((x) => x.next)) advance(d, now);
  return true;
}

function advance(d: CountDuel, now: number) {
  if (d.round + 1 >= d.words.length) return finish(d);
  d.round++;
  count(d, now + START_MS);
}

/** Новая игра в той же комнате: очки сыгранной — в счёт комнаты (`room`). */
function fresh(d: CountDuel, rnd: () => number) {
  d.words = dealWords(d.level, rnd);
  d.round = 0;
  d.game++;
  for (const x of d.seats) {
    x.room = (x.room ?? 0) + x.score;
    x.score = 0;
    x.r = [];
    delete x.again;
    delete x.next;
  }
}

/** «Продолжить» (владелец, 31.12.2026): первый за столом после игры выбирает уровень — та же комната и ссылка, счёт
 * комнаты копится; комната возвращается к столу, начинает снова первый. */
export function nextLevel(d: CountDuel, pid: string, level: unknown, rnd = Math.random): boolean {
  if (d.solo || d.phase !== 'final' || d.seats[0]?.pid !== pid || !validLevel(level)) return false;
  d.level = level;
  fresh(d, rnd);
  d.phase = 'lobby';
  d.at = 0;
  d.deadline = 0;
  return true;
}

export function again(d: CountDuel, pid: string, now: number, rnd = Math.random): boolean {
  const s = seatOf(d, pid);
  if (!s || d.phase !== 'final' || s.again) return false;
  s.again = true;
  if (d.seats.length >= seatsNeeded(d) && d.seats.every((x) => x.again)) {
    fresh(d, rnd);
    count(d, now + START_MS);
  }
  return true;
}

export function react(d: CountDuel, pid: string, e: unknown, now: number): boolean {
  const s = seatOf(d, pid);
  if (!s || !Number.isInteger(e) || (e as number) < 0 || (e as number) >= REACTIONS.length) return false;
  s.react = [e as number, now];
  return true;
}

/** время вышло: счёт — ответ; ответ — следующее слово */
export function tick(d: CountDuel, now: number): boolean {
  if (d.phase === 'count' && now >= d.deadline) return reveal(d, now), true;
  if (d.phase === 'reveal' && now >= d.deadline) return advance(d, now), true;
  return false;
}

export const nextAt = (d: CountDuel) => (d.phase === 'count' || d.phase === 'reveal' ? Math.min(d.deadline, d.created + ROOM_TTL) : d.created + ROOM_TTL);

/* ───── what a screen sees ───── */

export interface SeatView {
  name: string;
  score: number;
  /** счёт в комнате: прошлые игры и эта */
  room: number;
  /** в этом раунде: верно, ошибок, за сколько мс */
  right: boolean;
  misses: number;
  ms?: number;
  /** верных за игру */
  total: number;
  next: boolean;
  again: boolean;
  react?: [number, number];
  /** в конце и на ответе — какое число вписал последним */
  last?: number;
  /** в конце: за сколько мс верно по каждому слову, −1 — не сосчитал */
  log?: number[];
}

export interface CountView {
  phase: Phase;
  code: string;
  level: Level;
  game: number;
  round: number;
  rounds: number;
  at: number;
  deadline: number;
  /** номер слова — на экране; его число — только на ответе и в конце */
  word: number;
  /** в конце — все слова игры */
  words?: number[];
  me?: SeatView;
  others: SeatView[];
  host: boolean;
  solo: boolean;
  now: number;
}

function seatView(d: CountDuel, s: Seat, show: boolean): SeatView {
  const r = s.r[d.round];
  const v: SeatView = { name: s.name, score: s.score, room: (s.room ?? 0) + s.score, right: !!r && r[0] > 0, misses: r?.[1] ?? 0, total: s.r.filter((x) => x && x[0] > 0).length, next: !!s.next, again: !!s.again };
  if (r && r[0] > 0) v.ms = r[3];
  if (show && r && (r[0] > 0 || r[1] > 0)) v.last = r[2];
  if (s.react) v.react = s.react;
  if (d.phase === 'final') v.log = d.words.map((_, k) => (s.r[k] && s.r[k][0] > 0 ? s.r[k][3] : -1));
  return v;
}

export function countView(d: CountDuel, now: number, pid?: string): CountView {
  const mine = pid ? seatOf(d, pid) : undefined;
  const show = d.phase === 'reveal' || d.phase === 'final';
  const v: CountView = {
    phase: d.phase, code: d.code, level: d.level, game: d.game, round: d.round, rounds: d.words.length, at: d.at, deadline: d.deadline,
    word: d.words[d.round], others: d.seats.filter((s) => s !== mine).map((s) => seatView(d, s, show)), host: !!mine && d.seats[0] === mine, solo: !!d.solo, now,
  };
  if (d.phase === 'final') v.words = d.words;
  if (mine) v.me = seatView(d, mine, true);
  return v;
}
