/**
 * «Кто быстрее» с друзьями — каждый на своём экране (`#/race/<код>`; владелец, 31.12.2026: «каждый на своём экране тоже»): одна комната
 * на все пять игр. Правила — чистые функции: ими живёт сервер (assistant/src/raceRoom.ts, Durable Object RaceRoom); проверка —
 * scripts/check-race.ts.
 *
 * Комната хранит только зерно `seed`: задание каждый экран строит сам — по зерну и своему месту (src/core/race.ts), поэтому у всех
 * оно разное, но одной трудности, а словарь серверу не нужен. Экран сообщает, сколько пройдено (0–99 %), и «готово»; кто первым готов —
 * победил, остальные получают свои проценты. Проверяет ответы экран игрока, не сервер: игра дружеская, очки ограничены SCORE.
 * Начинают вместе: после «Начать» и «Ещё раз» каждый нажимает «Я готов(а)» (`ready`), отсчёт — когда готовы все (владелец, 31.12.2026:
 * «один нажал начать и начал играть, а второй ещё не нажал — это нечестно»); кто не отвечает WAIT_MS — первый за столом может начать без него.
 * Змейка — вдвоём: поле считает экран первого за столом, комната только передаёт — его поле второму, повороты второго — ему (`relay`).
 */
import { cleanName } from './quizGame';

export { CODE_CHARS, validCode, validPid } from './quizGame';

export const ROOM_GAMES = ['word', 'ladder', 'melt', 'pics', 'snake'] as const;
export type RoomGame = (typeof ROOM_GAMES)[number];
export const validGame = (x: unknown): x is RoomGame => ROOM_GAMES.includes(x as RoomGame);
export const MAX_SEATS = 8;
export const SNAKE_SEATS = 2;
export const seatsMax = (g: RoomGame) => (g === 'snake' ? SNAKE_SEATS : MAX_SEATS);
export const START_MS = 4_000;
/** after this wait the host may start without those who don't answer */
export const WAIT_MS = 20_000;
/** nobody finished in this time — the race ends as it stands */
export const PLAY_MS = 10 * 60_000;
export const ROOM_TTL = 3 * 3600_000;
export const WIN_POINTS = 100;
/** a part eaten by the snake; the most parts a game of five words can have */
export const SNAKE_POINTS = 10;
export const SNAKE_MAX = 25;
/** nobody solves a task faster than this */
export const MIN_MS = 1_500;
export const REACTIONS = ['👏', '🤔', '😅', '🔥', '🙏', '💡'] as const;

export type Phase = 'lobby' | 'ready' | 'play' | 'final';
export interface Seat {
  pid: string;
  name: string;
  score: number;
  /** the games before this one in this room */
  room: number;
  /** 0–99 % on the way, 100 — done; the snake — parts eaten */
  p: number;
  /** out of tries */
  out?: boolean;
  /** pressed «Я готов(а)» */
  ready?: boolean;
  /** the race started without them */
  away?: boolean;
  /** an open page of the site before 31.12.2026: no such button there — always ready */
  old?: boolean;
  react?: [number, number];
}
export interface RaceRoom {
  code: string;
  game: RoomGame;
  seed: number;
  phase: Phase;
  /** the start of the race; in the end — when it ended */
  at: number;
  end: number;
  seats: Seat[];
  created: number;
  /** which game of the room it is */
  n: number;
  /** the order of words and verses in the room, and how many times each game was played */
  mix?: number;
  plays?: Partial<Record<RoomGame, number>>;
  /** when «Кто готов?» was asked */
  asked?: number;
}

const newSeed = (rnd: () => number) => 1 + Math.floor(rnd() * 2e9);
export const newRaceRoom = (code: string, game: RoomGame, now: number, rnd = Math.random): RaceRoom => ({ code, game, seed: newSeed(rnd), phase: 'lobby', at: 0, end: 0, seats: [], created: now, n: 1, mix: newSeed(rnd), plays: {} });
export const expired = (d: RaceRoom, now: number) => now >= d.created + ROOM_TTL;
const seatOf = (d: RaceRoom, pid: string) => d.seats.find((s) => s.pid === pid);
const isHost = (d: RaceRoom, pid: string) => d.seats[0]?.pid === pid;

export function join(d: RaceRoom, pid: string, name: unknown, knowsReady = true): 'ok' | 'same' | 'full' | 'busy' | 'name' {
  const n = cleanName(name);
  if (!n) return 'name';
  const s = seatOf(d, pid);
  if (s) {
    if (d.phase !== 'lobby' || s.name === n) return 'same';
    s.name = n;
    return 'ok';
  }
  if (d.seats.length >= seatsMax(d.game)) return 'full';
  if (d.phase !== 'lobby') return 'busy';
  d.seats.push({ pid, name: n, score: 0, room: 0, p: 0, ...(knowsReady ? {} : { old: true }) });
  return 'ok';
}

export function start(d: RaceRoom, pid: string, now: number): boolean {
  if (d.phase !== 'lobby' || !isHost(d, pid) || d.seats.length < 2) return false;
  ask(d, now);
  return true;
}
/** «Кто готов?»: the host has just pressed the button — ready */
function ask(d: RaceRoom, now: number) {
  d.phase = 'ready';
  d.asked = now;
  // no start yet: an old page shows a long countdown instead of a board
  d.at = now + ROOM_TTL;
  d.seats.forEach((s, k) => {
    s.ready = k === 0 || !!s.old;
    delete s.away;
  });
  go(d, now);
}
function go(d: RaceRoom, now: number) {
  if (!d.seats.every((s) => s.ready || s.away)) return;
  d.phase = 'play';
  d.at = now + START_MS;
}
export function ready(d: RaceRoom, pid: string, now: number): boolean {
  const s = seatOf(d, pid);
  if (!s || d.phase !== 'ready' || s.ready) return false;
  s.ready = true;
  go(d, now);
  return true;
}
/** the host starts without those who don't answer: at least two are ready */
export function without(d: RaceRoom, pid: string, now: number): boolean {
  if (d.phase !== 'ready' || !isHost(d, pid) || now < (d.asked ?? 0) + WAIT_MS || d.seats.filter((s) => s.ready).length < 2) return false;
  for (const s of d.seats) if (!s.ready) s.away = s.out = true;
  go(d, now);
  return true;
}

function finish(d: RaceRoom, now: number) {
  d.phase = 'final';
  d.end = now;
  for (const s of d.seats) s.score = d.game === 'snake' ? s.p * SNAKE_POINTS : s.p >= 100 ? WIN_POINTS : s.p;
}

/** how far a player is: only forward */
export function progress(d: RaceRoom, pid: string, p: unknown, now: number): boolean {
  const s = seatOf(d, pid);
  if (!s || d.game === 'snake' || d.phase !== 'play' || now < d.at || !Number.isInteger(p) || (p as number) <= s.p || (p as number) > 99) return false;
  s.p = p as number;
  return true;
}
/** the first to finish ends the race */
export function done(d: RaceRoom, pid: string, now: number): boolean {
  const s = seatOf(d, pid);
  if (!s || d.game === 'snake' || d.phase !== 'play' || s.out || now < d.at + MIN_MS) return false;
  s.p = 100;
  finish(d, now);
  return true;
}
export function out(d: RaceRoom, pid: string, now: number): boolean {
  const s = seatOf(d, pid);
  if (!s || d.game === 'snake' || d.phase !== 'play' || s.out) return false;
  s.out = true;
  if (d.seats.every((x) => x.out)) finish(d, now);
  return true;
}
/** the snakes are over: the host's screen counted the parts */
export function snakeOver(d: RaceRoom, pid: string, parts: unknown, now: number): boolean {
  if (d.game !== 'snake' || d.phase !== 'play' || !isHost(d, pid) || !Array.isArray(parts) || parts.length !== d.seats.length) return false;
  if (!parts.every((x) => Number.isInteger(x) && x >= 0 && x <= SNAKE_MAX)) return false;
  d.seats.forEach((s, k) => (s.p = parts[k]));
  finish(d, now);
  return true;
}
/** after a game the host picks what is next (the same or another): the room, the link and the room score stay */
export function next(d: RaceRoom, pid: string, game: unknown, now: number, rnd = Math.random): boolean {
  if (d.phase !== 'final' || !isHost(d, pid) || !validGame(game) || d.seats.length > seatsMax(game)) return false;
  for (const s of d.seats) {
    s.room += s.score;
    s.score = 0;
    s.p = 0;
    delete s.out;
  }
  d.plays = { ...d.plays, [d.game]: (d.plays?.[d.game] ?? 0) + 1 };
  d.game = game;
  d.seed = newSeed(rnd);
  d.n++;
  ask(d, now);
  return true;
}
export function react(d: RaceRoom, pid: string, e: unknown, now: number): boolean {
  const s = seatOf(d, pid);
  if (!s || !Number.isInteger(e) || (e as number) < 0 || (e as number) >= REACTIONS.length) return false;
  s.react = [e as number, now];
  return true;
}
/** the snake: the seat a message goes to (null — not passed on) */
export function relayTo(d: RaceRoom, pid: string): string | null {
  if (d.game !== 'snake' || d.phase !== 'play') return null;
  const k = d.seats.findIndex((s) => s.pid === pid);
  return k < 0 ? null : (d.seats[1 - k]?.pid ?? null);
}
export function tick(d: RaceRoom, now: number): boolean {
  if (d.phase !== 'play' || now < d.at + PLAY_MS) return false;
  finish(d, now);
  return true;
}
export const nextAt = (d: RaceRoom) => (d.phase === 'play' ? Math.min(d.at + PLAY_MS, d.created + ROOM_TTL) : d.created + ROOM_TTL);

export interface SeatView {
  name: string;
  score: number;
  /** the score in the room: the games before and this one */
  room: number;
  p: number;
  out: boolean;
  /** absent — a server before 31.12.2026 */
  ready?: boolean;
  away?: boolean;
  react?: [number, number];
}
export interface RaceView {
  phase: Phase;
  code: string;
  game: RoomGame;
  seed: number;
  n: number;
  at: number;
  end: number;
  seats: SeatView[];
  /** my place at the table, −1 — not at it yet */
  me: number;
  now: number;
  /** the order of words and verses (race.ts Turn): the room's, and how many times this game was played in it */
  mix?: number;
  k?: number;
  /** when the host may start without the others */
  waitTill?: number;
}
export function raceView(d: RaceRoom, now: number, pid?: string): RaceView {
  return {
    phase: d.phase, code: d.code, game: d.game, seed: d.seed, n: d.n, at: d.at, end: d.end,
    seats: d.seats.map((s) => ({ name: s.name, score: s.score, room: s.room + s.score, p: s.p, out: !!s.out, ready: !!s.ready, away: !!s.away, ...(s.react ? { react: s.react } : {}) })),
    me: d.seats.findIndex((s) => s.pid === pid), now,
    mix: d.mix, k: d.plays?.[d.game] ?? 0, waitTill: (d.asked ?? 0) + WAIT_MS,
  };
}
