/**
 * «Цепочка вдвоём» (`#/chain-duel`; владелец, 16.12.2026: «Сделай так же «Цепочку» вдвоём» — как «Правда или ложь»).
 * Правила — чистые функции без API Cloudflare: ими живёт комната на сервере (assistant/src/chainDuel.ts, Durable Object
 * ChainRoom), ими же — игра одному и вдвоём на одном телефоне (src/components/ChainDuelPage.tsx); их проверяет
 * scripts/check-chain-duel.ts.
 *
 * Цепочка — часть списка «Цепочки» (src/core/chainLists.ts). Сначала оба смотрят всю цепочку (SHOW_MS, или пока оба
 * не нажали «Запомнил(а)»), потом она прячется, и каждый собирает её по памяти из одних и тех же плиток (звенья
 * вперемешку и две чужие): нажал верное следующее звено — оно встаёт на место, неверное — ошибка; третья ошибка —
 * цепочка рвётся, игрок остановлен. Звено — 100 очков, собрал всю — до 100 за скорость; ошибка — −30. Хеврута видит,
 * сколько звеньев у другого и сколько ошибок, но не какие звенья — иначе подсмотрел бы порядок. Сервер — единственный
 * судья: какая плитка чужая, игроки узнают в конце.
 */
import { CHAIN_LISTS, chainList, trOf, type ChainLang } from './chainLists';
import { cleanName } from './quizGame';
import { decodeFamily } from './chainFamily';

export { CODE_CHARS, validCode, validPid, cleanName } from './quizGame';

/** время посмотреть цепочку: 8 с и 4 с на звено */
export const showMs = (n: number) => 8_000 + 4_000 * n;
/** время собрать: 15 с и 6 с на звено */
export const recallMs = (n: number) => 15_000 + 6_000 * n;
/** отсчёт перед показом */
export const START_MS = 3_000;
/** ошибок, после которых цепочка рвётся */
export const LIVES = 3;
export const LINK_POINTS = 100;
export const MISS_POINTS = 30;
export const ROOM_TTL = 3 * 3600_000;
export const REACTIONS = ['👏', '🤔', '😅', '🔥', '🙏', '💡'] as const;
/** чужих плиток среди звеньев */
export const DECOYS = 2;

export interface Tile {
  he: string;
  tr: string;
}

export type Phase = 'lobby' | 'show' | 'recall' | 'final';

export interface Seat {
  pid: string;
  name: string;
  /** очки этой игры */
  score: number;
  /** очки прошлых игр в этой комнате (владелец, 31.12.2026: «очки сбросились с предыдущей игры») — копятся, пока жива комната */
  room?: number;
  /** поставленные звенья: номера плиток по порядку */
  got: number[];
  /** ошибки: [номер плитки, когда] */
  miss: [number, number][];
  /** собрал всё или цепочка порвалась: когда */
  end?: number;
  /** «Запомнил(а)» на показе / «Ещё раз» в конце */
  ready?: boolean;
  again?: boolean;
  react?: [number, number];
}

export interface ChainDuel {
  code: string;
  lang: ChainLang;
  list: string;
  part: number;
  /** звенья по порядку */
  links: Tile[];
  /** плитки: звенья вперемешку и чужие; `order[k]` — какое звено стоит на плитке k (−1 — чужая) */
  tiles: Tile[];
  order: number[];
  phase: Phase;
  /** когда начался показ / сборка и когда кончится */
  at: number;
  deadline: number;
  seats: Seat[];
  created: number;
  game: number;
  solo?: boolean;
  /** «Моя семья» (list `my`): код цепочки из ссылки — имена знает только эта комната, стирается вместе с ней */
  fam?: string;
}

/** «Моя семья» — своя цепочка имён (владелец, 21.12.2026: «продублируй в цепочке с друзьями»): list `my`, part 0, код — `fam` */
export const FAMILY = 'my';
export const validList = (list: unknown, part: unknown, fam?: unknown): boolean => {
  if (list === FAMILY) return part === 0 && typeof fam === 'string' && !!decodeFamily(fam);
  const l = typeof list === 'string' ? chainList(list) : undefined;
  return !!l && Number.isInteger(part) && (part as number) >= 0 && (part as number) < l.parts.length && l.parts[part as number].items.length >= 3;
};
export const validLang = (x: unknown): x is ChainLang => x === 'ru' || x === 'en' || x === 'de';

const bare = (w: string) => w.replace(/[^א-ת]/g, '');

/** Плитки: звенья и DECOYS чужих звеньев (из других частей и списков, не с теми же буквами), вперемешку. */
export function dealTiles(list: string, part: number, lang: ChainLang, rnd = Math.random, fam?: string): { links: Tile[]; tiles: Tile[]; order: number[] } {
  if (list === FAMILY) {
    // a family: only its own names — strangers would be other people's names (the order is what is learned)
    const links = decodeFamily(fam)!.n.map((he) => ({ he, tr: '' }));
    const order = links.map((_, k) => k);
    for (let k = order.length - 1; k > 0; k--) {
      const j = Math.floor(rnd() * (k + 1));
      [order[k], order[j]] = [order[j], order[k]];
    }
    return { links, tiles: order.map((o) => links[o]), order };
  }
  const l = chainList(list)!;
  const items = l.parts[part].items;
  const links = items.map((x) => ({ he: x[0], tr: trOf(x, lang) }));
  const mine = new Set(items.map((x) => bare(x[0])));
  // strangers: first from the same list (looks alike — the order is what is learned), then from the lists of the same kind, then any
  const same = l.parts.flatMap((p, k) => (k === part ? [] : p.items));
  const kin = CHAIN_LISTS.filter((x) => x.id !== list && x.g === l.g).flatMap((x) => x.parts.flatMap((p) => p.items));
  const other = CHAIN_LISTS.filter((x) => x.id !== list && x.g !== l.g).flatMap((x) => x.parts.flatMap((p) => p.items));
  const decoys: Tile[] = [];
  const seen = new Set(mine);
  for (const pool of [same, kin, other]) {
    const xs = pool.slice();
    while (decoys.length < DECOYS && xs.length) {
      const x = xs.splice(Math.floor(rnd() * xs.length), 1)[0];
      if (seen.has(bare(x[0]))) continue;
      seen.add(bare(x[0]));
      decoys.push({ he: x[0], tr: trOf(x, lang) });
    }
  }
  const order = [...links.map((_, k) => k), ...decoys.map(() => -1)];
  for (let k = order.length - 1; k > 0; k--) {
    const j = Math.floor(rnd() * (k + 1));
    [order[k], order[j]] = [order[j], order[k]];
  }
  let d = 0;
  const tiles = order.map((o) => (o >= 0 ? links[o] : decoys[d++]));
  return { links, tiles, order };
}

export function newChainDuel(code: string, lang: ChainLang, list: string, part: number, now: number, rnd = Math.random, solo = false, fam?: string): ChainDuel {
  return { code, lang, list, part, ...dealTiles(list, part, lang, rnd, fam), phase: 'lobby', at: 0, deadline: 0, seats: [], created: now, game: 1, ...(solo ? { solo } : {}), ...(list === FAMILY && fam ? { fam } : {}) };
}

export const seatsNeeded = (d: ChainDuel) => (d.solo ? 1 : 2);
/** онлайн — до MAX_SEATS друзей (владелец, 16.12.2026: «игры не только на двоих») */
export const MAX_SEATS = 8;
export const expired = (d: ChainDuel, now: number) => now >= d.created + ROOM_TTL;
const seatOf = (d: ChainDuel, pid: string) => d.seats.find((s) => s.pid === pid);

function show(d: ChainDuel, at: number) {
  d.phase = 'show';
  d.at = at;
  d.deadline = at + showMs(d.links.length);
  for (const s of d.seats) delete s.ready;
}

function recall(d: ChainDuel, now: number) {
  d.phase = 'recall';
  d.at = now;
  d.deadline = now + recallMs(d.links.length);
}

function finish(d: ChainDuel) {
  d.phase = 'final';
  d.deadline = 0;
  for (const s of d.seats) delete s.again;
}

/** Одному — показ сразу; с друзьями — когда первый нажмёт «Начать». `busy` — игра уже идёт. */
export function join(d: ChainDuel, pid: string, name: unknown, now: number): 'ok' | 'same' | 'full' | 'busy' | 'name' {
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
  d.seats.push({ pid, name: n, score: 0, got: [], miss: [] });
  if (d.solo) show(d, now + START_MS);
  return 'ok';
}

/** «Начать»: только первый за столом и когда друзей хотя бы двое. */
export function start(d: ChainDuel, pid: string, now: number): boolean {
  if (d.phase !== 'lobby' || d.seats[0]?.pid !== pid || d.seats.length < seatsNeeded(d)) return false;
  show(d, now + START_MS);
  return true;
}

/** «Запомнил(а)»: нажали все — цепочка прячется, сборка. */
export function ready(d: ChainDuel, pid: string, now: number): boolean {
  const s = seatOf(d, pid);
  if (!s || d.phase !== 'show' || now < d.at || s.ready) return false;
  s.ready = true;
  if (d.seats.every((x) => x.ready)) recall(d, now);
  return true;
}

const doneOf = (d: ChainDuel, s: Seat) => s.end !== undefined || s.got.length >= d.links.length || s.miss.length >= LIVES;

/** очки: 100 за звено, −30 за ошибку, собрал всё — до 100 за скорость */
export function scoreOf(d: ChainDuel, s: Seat): number {
  const n = d.links.length;
  let p = s.got.length * LINK_POINTS - s.miss.length * MISS_POINTS;
  if (s.got.length >= n && s.end !== undefined) {
    const span = recallMs(n);
    p += Math.round((100 * Math.max(0, d.at + span - s.end)) / span);
  }
  return Math.max(0, p);
}

/** Плитка `k` — следующим звеном. Верная — встаёт на место; неверная (не следующее звено или чужая) — ошибка. */
export function pick(d: ChainDuel, pid: string, k: unknown, now: number): 'ok' | 'miss' | false {
  const s = seatOf(d, pid);
  if (!s || d.phase !== 'recall' || doneOf(d, s) || now > d.deadline || !Number.isInteger(k) || (k as number) < 0 || (k as number) >= d.tiles.length) return false;
  const tile = k as number;
  if (s.got.includes(tile)) return false;
  const right = d.order[tile] === s.got.length;
  if (right) s.got.push(tile);
  else s.miss.push([tile, now]);
  if (s.got.length >= d.links.length || s.miss.length >= LIVES) s.end = now;
  s.score = scoreOf(d, s);
  if (d.seats.every((x) => doneOf(d, x))) finish(d);
  return right ? 'ok' : 'miss';
}

/** Новая игра в той же комнате: очки сыгранной уходят в счёт комнаты (`room`), места и ссылка — те же. */
function fresh(d: ChainDuel) {
  d.game++;
  for (const x of d.seats) {
    x.room = (x.room ?? 0) + x.score;
    x.score = 0;
    x.got = [];
    x.miss = [];
    delete x.end;
    delete x.again;
    delete x.ready;
  }
}

/** «Продолжить» (владелец, 31.12.2026: «остаёмся в этой комнате, просто выбираем другие игры, и очки сохраняются»):
 * первый за столом в конце игры выбирает другую цепочку — та же комната и ссылка, счёт комнаты копится; комната
 * возвращается к столу (можно впустить ещё друзей), начинает снова первый. */
export function next(d: ChainDuel, pid: string, list: unknown, part: unknown, fam?: unknown, rnd = Math.random): boolean {
  if (d.solo || d.phase !== 'final' || d.seats[0]?.pid !== pid || !validList(list, part, fam)) return false;
  d.list = list as string;
  d.part = part as number;
  if (list === FAMILY) d.fam = fam as string;
  else delete d.fam;
  Object.assign(d, dealTiles(d.list, d.part, d.lang, rnd, d.fam));
  fresh(d);
  d.phase = 'lobby';
  d.at = 0;
  d.deadline = 0;
  return true;
}

/** «Ещё раз»: нажали все — та же цепочка, плитки заново; счёт комнаты копится. */
export function again(d: ChainDuel, pid: string, now: number, rnd = Math.random): boolean {
  const s = seatOf(d, pid);
  if (!s || d.phase !== 'final' || s.again) return false;
  s.again = true;
  if (d.seats.length >= seatsNeeded(d) && d.seats.every((x) => x.again)) {
    Object.assign(d, dealTiles(d.list, d.part, d.lang, rnd, d.fam));
    fresh(d);
    show(d, now + START_MS);
  }
  return true;
}

export function react(d: ChainDuel, pid: string, e: unknown, now: number): boolean {
  const s = seatOf(d, pid);
  if (!s || !Number.isInteger(e) || (e as number) < 0 || (e as number) >= REACTIONS.length) return false;
  s.react = [e as number, now];
  return true;
}

/** Время вышло: показ — сборка; сборка — конец. */
export function tick(d: ChainDuel, now: number): boolean {
  if (d.phase === 'show' && now >= d.deadline) return recall(d, now), true;
  if (d.phase === 'recall' && now >= d.deadline) {
    for (const s of d.seats) if (!doneOf(d, s)) s.end = d.deadline;
    return finish(d), true;
  }
  return false;
}

export const nextAt = (d: ChainDuel) => (d.phase === 'show' || d.phase === 'recall' ? Math.min(d.deadline, d.created + ROOM_TTL) : d.created + ROOM_TTL);

/* ───── what a screen sees ───── */

export interface SeatView {
  name: string;
  score: number;
  /** счёт в комнате: прошлые игры и эта */
  room: number;
  /** сколько звеньев поставлено и ошибок */
  n: number;
  misses: number;
  /** собрал / порвалась / ещё собирает; за сколько мс */
  done: boolean;
  ms?: number;
  ready: boolean;
  again: boolean;
  react?: [number, number];
}

export interface MySeat extends SeatView {
  /** свои поставленные плитки и последняя ошибка: [плитка, когда] */
  got: number[];
  miss?: [number, number];
}

export interface ChainDuelView {
  phase: Phase;
  code: string;
  list: string;
  part: number;
  /** «Моя семья»: код цепочки (имена и название) */
  fam?: string;
  lang: ChainLang;
  game: number;
  /** звеньев в цепочке */
  size: number;
  at: number;
  deadline: number;
  /** на показе и в конце — вся цепочка */
  links?: Tile[];
  /** на сборке и в конце — плитки; в конце — и какие чужие */
  tiles?: Tile[];
  decoy?: boolean[];
  me?: MySeat;
  /** первый из друзей; все — `others` */
  them?: SeatView;
  others: SeatView[];
  host: boolean;
  now: number;
}

function seatView(d: ChainDuel, s: Seat): SeatView {
  const v: SeatView = { name: s.name, score: s.score, room: (s.room ?? 0) + s.score, n: s.got.length, misses: s.miss.length, done: doneOf(d, s), ready: !!s.ready, again: !!s.again };
  if (s.end !== undefined && d.at) v.ms = Math.max(0, s.end - d.at);
  if (s.react) v.react = s.react;
  return v;
}

export function chainDuelView(d: ChainDuel, now: number, pid?: string): ChainDuelView {
  const mine = pid ? seatOf(d, pid) : undefined;
  const others = d.seats.filter((s) => s.pid !== pid);
  const v: ChainDuelView = { phase: d.phase, code: d.code, list: d.list, part: d.part, ...(d.fam ? { fam: d.fam } : {}), lang: d.lang, game: d.game, size: d.links.length, at: d.at, deadline: d.deadline, now, others: others.map((s) => seatView(d, s)), host: !!mine && d.seats[0] === mine };
  // the screen keeps it hidden during the countdown (a room sends the view only on events — the links must be in it)
  if (d.phase === 'show' || d.phase === 'final') v.links = d.links;
  if (d.phase === 'recall' || d.phase === 'final') v.tiles = d.tiles;
  if (d.phase === 'final') v.decoy = d.order.map((o) => o < 0);
  if (mine) {
    const last = mine.miss[mine.miss.length - 1];
    v.me = { ...seatView(d, mine), got: mine.got, ...(last ? { miss: last } : {}) };
  }
  if (others.length) v.them = v.others[0];
  return v;
}

/** Тот же вид — на языке этого экрана: подписи звеньев и плиток берутся из списков на его языке (комната — на языке
 * того, кто её создал; владелец, 16.12.2026: «приглашение не должно влиять на язык»). Иврит остаётся тем же. */
export function localChainView(v: ChainDuelView, lang: ChainLang): ChainDuelView {
  if (v.lang === lang || v.list === FAMILY) return v;
  const own = chainList(v.list)?.parts[v.part]?.items ?? [];
  const tr = (t: Tile): Tile => {
    const x = own.find((y) => y[0] === t.he) ?? CHAIN_LISTS.flatMap((l) => l.parts.flatMap((p) => p.items)).find((y) => y[0] === t.he);
    return x ? { he: t.he, tr: trOf(x, lang) } : t;
  };
  return { ...v, lang, ...(v.links ? { links: v.links.map(tr) } : {}), ...(v.tiles ? { tiles: v.tiles.map(tr) } : {}) };
}
