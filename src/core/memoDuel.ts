/**
 * «Memo с друзьями» (`#/memo-duel`; владелец, 31.12.2026: «мемо сделать по примеру, как и все остальные, чтобы это было
 * многопользовательское»). Как «Цепочка» и «Правда или ложь»: правила — чистые функции без API Cloudflare: ими живёт
 * комната на сервере (assistant/src/memoDuel.ts, Durable Object MemoRoom) и игра вдвоём на одном телефоне
 * (src/components/MemoDuelPage.tsx); их проверяет scripts/check-memo-duel.ts.
 *
 * Одно поле на всех, карточки — только картинки (пара — две одинаковые картинки урока). Ходят по очереди: открыл две
 * карточки — совпали: пара твоя (100 очков) и ещё ход; не совпали — карточки видны всем SHOW_MS и закрываются, ход —
 * следующему. На ход — TURN_MS: не успел — ход переходит (кто ушёл, тот не держит игру). Какая картинка под закрытой
 * карточкой, знает только комната.
 */
import { cleanName } from './quizGame';

export { CODE_CHARS, validCode, validPid, cleanName } from './quizGame';

/** на ход (на каждую карточку) */
export const TURN_MS = 25_000;
/** сколько видны две несовпавшие карточки */
export const SHOW_MS = 1_800;
/** отсчёт перед игрой */
export const START_MS = 3_000;
export const PAIR_POINTS = 100;
export const ROOM_TTL = 3 * 3600_000;
export const MAX_SEATS = 8;
export const REACTIONS = ['👏', '🤔', '😅', '🔥', '🙏', '💡'] as const;
/** пар в игре: лёгкая и полная (как у Memo одному) */
export const SIZES = [6, 12] as const;
/** пар в Memo урока — не больше */
export const MAX_PAIRS = 24;

export type Phase = 'lobby' | 'play' | 'final';

export interface Seat {
  pid: string;
  name: string;
  score: number;
  /** очки прошлых игр в этой комнате */
  room?: number;
  /** найденные пары (номера пар урока) и сколько ходов сделано */
  got: number[];
  moves: number;
  again?: boolean;
  react?: [number, number];
}

export interface MemoDuel {
  code: string;
  /** урок, чьи картинки на карточках, и сколько пар в его Memo */
  slug: string;
  total: number;
  /** карточки поля: номер пары урока на каждом месте */
  cards: number[];
  /** открытые сейчас карточки (места) */
  open: number[];
  /** найденные карточки: место → чьё (номер места за столом) */
  found: Record<number, number>;
  phase: Phase;
  /** чей ход (номер места за столом) */
  turn: number;
  /** когда начался ход и когда кончится */
  at: number;
  deadline: number;
  /** две несовпавшие карточки закроются в это время */
  hide?: number;
  seats: Seat[];
  created: number;
  game: number;
}

export const validSlug = (x: unknown): x is string => typeof x === 'string' && /^[a-z0-9-]{3,60}$/.test(x);
export const validTotal = (x: unknown): x is number => Number.isInteger(x) && (x as number) >= 3 && (x as number) <= MAX_PAIRS;
export const validSize = (x: unknown): x is number => Number.isInteger(x) && (x as number) >= 3 && (x as number) <= MAX_PAIRS;

/** `size` пар из `total` — по две карточки, вперемешку */
export function dealCards(total: number, size: number, rnd = Math.random): number[] {
  const all = [...Array(total).keys()];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }
  const cards = all.slice(0, Math.min(size, total)).flatMap((p) => [p, p]);
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

export function newMemoDuel(code: string, slug: string, total: number, size: number, now: number, rnd = Math.random): MemoDuel {
  return { code, slug, total, cards: dealCards(total, size, rnd), open: [], found: {}, phase: 'lobby', turn: 0, at: 0, deadline: 0, seats: [], created: now, game: 1 };
}

export const expired = (d: MemoDuel, now: number) => now >= d.created + ROOM_TTL;
const seatOf = (d: MemoDuel, pid: string) => d.seats.find((s) => s.pid === pid);

export function join(d: MemoDuel, pid: string, name: unknown, _now: number): 'ok' | 'same' | 'full' | 'busy' | 'name' {
  const n = cleanName(name);
  if (!n) return 'name';
  const s = seatOf(d, pid);
  if (s) {
    if (d.phase !== 'lobby' || s.name === n) return 'same';
    s.name = n;
    return 'ok';
  }
  if (d.seats.length >= MAX_SEATS) return 'full';
  if (d.phase !== 'lobby') return 'busy';
  d.seats.push({ pid, name: n, score: 0, got: [], moves: 0 });
  return 'ok';
}

function begin(d: MemoDuel, at: number, first: number) {
  d.phase = 'play';
  d.turn = first % Math.max(1, d.seats.length);
  d.at = at;
  d.deadline = at + TURN_MS;
  d.open = [];
  delete d.hide;
}

/** «Начать»: только первый за столом и когда друзей хотя бы двое. Первым ходит тот, чья очередь по номеру игры. */
export function start(d: MemoDuel, pid: string, now: number): boolean {
  if (d.phase !== 'lobby' || d.seats[0]?.pid !== pid || d.seats.length < 2) return false;
  begin(d, now + START_MS, d.game - 1);
  return true;
}

function pass(d: MemoDuel, now: number) {
  d.open = [];
  delete d.hide;
  d.turn = (d.turn + 1) % d.seats.length;
  d.at = now;
  d.deadline = now + TURN_MS;
}

/** Открыть карточку на месте `i`: только тот, чей ход. Вторая карточка: пара — твоя и ещё ход; нет — видны SHOW_MS. */
export function flip(d: MemoDuel, pid: string, i: unknown, now: number): 'ok' | 'pair' | 'miss' | false {
  if (d.phase !== 'play' || now < d.at) return false;
  if (d.hide !== undefined) {
    if (now < d.hide) return false;
    pass(d, d.hide);
  }
  const s = d.seats[d.turn];
  if (!s || s.pid !== pid || !Number.isInteger(i) || (i as number) < 0 || (i as number) >= d.cards.length) return false;
  const k = i as number;
  if (d.open.includes(k) || d.found[k] !== undefined || d.open.length >= 2) return false;
  d.open.push(k);
  if (d.open.length < 2) {
    d.deadline = now + TURN_MS;
    return 'ok';
  }
  s.moves++;
  const [a, b] = d.open;
  if (d.cards[a] === d.cards[b]) {
    d.found[a] = d.turn;
    d.found[b] = d.turn;
    s.got.push(d.cards[a]);
    s.score = s.got.length * PAIR_POINTS;
    d.open = [];
    d.at = now;
    d.deadline = now + TURN_MS;
    if (Object.keys(d.found).length >= d.cards.length) {
      d.phase = 'final';
      d.deadline = 0;
      for (const x of d.seats) delete x.again;
    }
    return 'pair';
  }
  d.hide = now + SHOW_MS;
  d.deadline = d.hide;
  return 'miss';
}

/** Время: несовпавшие карточки закрываются и ход переходит; не успел походить — ход переходит. */
export function tick(d: MemoDuel, now: number): boolean {
  if (d.phase !== 'play') return false;
  if (d.hide !== undefined) {
    if (now < d.hide) return false;
    return pass(d, d.hide), true;
  }
  if (now >= d.deadline) return pass(d, now), true;
  return false;
}

export const nextAt = (d: MemoDuel) => (d.phase === 'play' ? Math.min(d.hide ?? d.deadline, d.created + ROOM_TTL) : d.created + ROOM_TTL);

/** Новая игра в той же комнате: очки сыгранной — в счёт комнаты (`room`). */
function fresh(d: MemoDuel, size: number, rnd: () => number) {
  d.cards = dealCards(d.total, size, rnd);
  d.open = [];
  d.found = {};
  delete d.hide;
  d.game++;
  for (const x of d.seats) {
    x.room = (x.room ?? 0) + x.score;
    x.score = 0;
    x.got = [];
    x.moves = 0;
    delete x.again;
  }
}

/** «Ещё раз»: нажали все — те же пары заново, начинает следующий по кругу; счёт комнаты копится. */
export function again(d: MemoDuel, pid: string, now: number, rnd = Math.random): boolean {
  const s = seatOf(d, pid);
  if (!s || d.phase !== 'final' || s.again) return false;
  s.again = true;
  if (d.seats.length >= 2 && d.seats.every((x) => x.again)) {
    fresh(d, d.cards.length / 2, rnd);
    begin(d, now + START_MS, d.game - 1);
  }
  return true;
}

/** «Продолжить»: первый за столом после игры выбирает Memo (урок) и число пар — та же комната и ссылка, счёт копится. */
export function next(d: MemoDuel, pid: string, slug: unknown, total: unknown, size: unknown, rnd = Math.random): boolean {
  if (d.phase !== 'final' || d.seats[0]?.pid !== pid || !validSlug(slug) || !validTotal(total) || !validSize(size)) return false;
  d.slug = slug;
  d.total = total;
  fresh(d, size, rnd);
  d.phase = 'lobby';
  d.turn = 0;
  d.at = 0;
  d.deadline = 0;
  return true;
}

export function react(d: MemoDuel, pid: string, e: unknown, now: number): boolean {
  const s = seatOf(d, pid);
  if (!s || !Number.isInteger(e) || (e as number) < 0 || (e as number) >= REACTIONS.length) return false;
  s.react = [e as number, now];
  return true;
}

/* ───── what a screen sees ───── */

export interface SeatView {
  name: string;
  score: number;
  /** счёт в комнате: прошлые игры и эта */
  room: number;
  /** сколько пар найдено и ходов сделано */
  n: number;
  moves: number;
  again: boolean;
  react?: [number, number];
}

export interface MemoDuelView {
  phase: Phase;
  code: string;
  slug: string;
  total: number;
  game: number;
  /** поле: номер пары на месте — только у открытых и найденных карточек, у закрытых −1 */
  cards: number[];
  open: number[];
  /** найденные: чьё место (номер в `seats`), у ненайденных −1 */
  owner: number[];
  /** все за столом по порядку; `me` — моё место в нём (−1 — зритель), `turn` — чей ход */
  seats: SeatView[];
  me: number;
  turn: number;
  host: boolean;
  at: number;
  deadline: number;
  /** две несовпавшие карточки закроются в это время */
  hide?: number;
  now: number;
}

export function memoDuelView(d: MemoDuel, now: number, pid?: string): MemoDuelView {
  const me = pid ? d.seats.findIndex((s) => s.pid === pid) : -1;
  const shown = (k: number) => d.open.includes(k) || d.found[k] !== undefined || d.phase === 'final';
  return {
    phase: d.phase, code: d.code, slug: d.slug, total: d.total, game: d.game,
    cards: d.cards.map((p, k) => (shown(k) ? p : -1)),
    open: d.open,
    owner: d.cards.map((_, k) => d.found[k] ?? -1),
    seats: d.seats.map((s) => ({ name: s.name, score: s.score, room: (s.room ?? 0) + s.score, n: s.got.length, moves: s.moves, again: !!s.again, ...(s.react ? { react: s.react } : {}) })),
    me, turn: d.turn, host: me === 0, at: d.at, deadline: d.deadline, ...(d.hide !== undefined ? { hide: d.hide } : {}), now,
  };
}
