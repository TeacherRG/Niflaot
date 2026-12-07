/**
 * «Дрейдл» — the rules of a room, as pure functions (the worker's DreidelRoom uses them; scripts/check-dreidel.ts checks them).
 * Every player starts with 10 coins and antes one; on their turn a player spins: נ — nothing, ג — the whole pot, ה — half
 * (rounded up), ש — one coin into the pot. A player without coins is out: the turn skips them. Everyone still in antes one again
 * at the start of every round (the turn comes back to the first player) and whenever the pot is empty or holds one coin —
 * the classic rules. One player left with coins, or the rounds over (DREIDEL_ROUNDS, or the host's choice) — the game is over; what is left in the pot is shared
 * by the players still in. A turn waits DREIDEL_TURN_MS, then the dreidel spins by itself (the server's alarm).
 * A room with a host (`hosted`): the order of turns is drawn by lot at the start (`shufflePlayers`), and after every spin the game
 * waits (`waiting`) — everyone sees the coins and talks it over — until the host taps «Продолжать» (`continueTurn`); a host who
 * is gone — the room goes on by itself after DREIDEL_PAUSE_MS (owner, 07.12.2026).
 */
export const DREIDEL_FACES = ['נ', 'ג', 'ה', 'ש'] as const;
export type DreidelFace = (typeof DREIDEL_FACES)[number];
export const DREIDEL_START = 10;
export const DREIDEL_MAX_PLAYERS = 30;
/** A game lasts at most this many rounds (then whoever has the most coins wins): classic dreidel with 4+ players takes 15–30 minutes. */
export const DREIDEL_ROUNDS = 5;
/** A turn waits this long; then the dreidel spins by itself (nobody waits for a player who looked away). */
export const DREIDEL_TURN_MS = 15_000;
/** After a spin in a hosted room the game waits for the host's «Продолжать» — at most this long (the host closed the page). */
export const DREIDEL_PAUSE_MS = 180_000;
/**
 * Everyone plays with virtual coins; a player with an account gets their winnings (coins above the start) in Pelecoin —
 * at most DREIDEL_REWARD_MAX a game and DREIDEL_REWARD_GAMES such games a day (otherwise guest tabs could be farmed).
 */
export const DREIDEL_REWARD_MAX = 10;
export const DREIDEL_REWARD_GAMES = 3;
export const dreidelReward = (coins: number, start = DREIDEL_START) => Math.max(0, Math.min(DREIDEL_REWARD_MAX, coins - start));

/**
 * The house rules a host (or a game on this device) may choose: coins each at the start, the number of rounds, and the dreidel
 * of Israel — פ («here») instead of ש («there»). פ plays exactly as ש: one coin into the pot; the rooms keep the face ש and only
 * show פ (`shownFace`).
 */
export const DREIDEL_STARTS = [5, 10, 15, 20] as const;
export const DREIDEL_ROUND_CHOICES = [3, 5, 10] as const;
export type DreidelSettings = { start: number; rounds: number; pe: boolean };
export const DREIDEL_DEFAULTS: DreidelSettings = { start: DREIDEL_START, rounds: DREIDEL_ROUNDS, pe: false };
export function cleanSettings(v: unknown, base: DreidelSettings = DREIDEL_DEFAULTS): DreidelSettings {
  const o = (v && typeof v === 'object' ? v : {}) as Partial<Record<keyof DreidelSettings, unknown>>;
  const start = (DREIDEL_STARTS as readonly number[]).includes(o.start as number) ? (o.start as number) : base.start;
  const rounds = (DREIDEL_ROUND_CHOICES as readonly number[]).includes(o.rounds as number) ? (o.rounds as number) : base.rounds;
  const pe = typeof o.pe === 'boolean' ? o.pe : base.pe;
  return { start, rounds, pe };
}
/** The letter to show for a face: ש becomes פ on the dreidel of Israel. */
export const shownFace = (face: DreidelFace, pe?: boolean): DreidelFace | 'פ' => (pe && face === 'ש' ? 'פ' : face);

/** `escrowed` — old rooms that put Pelecoin aside; `rewarded` / `gained` — the winnings credited to the account after the game. */
export type DreidelPlayer = { pid: string; name: string; coins: number; accountId?: string; escrowed?: boolean; rewarded?: boolean; gained?: number; capped?: boolean };
/** `ante` — after this spin everyone still in put one coin in: `round` — a new round began, `empty` — the pot was (almost) empty. */
export type DreidelAnte = 'round' | 'empty';
/** `auto` — the turn's time ran out and the dreidel spun by itself */
export type DreidelSpin = { id: number; pid: string; name: string; face: DreidelFace; delta: number; at: number; ante?: DreidelAnte; auto?: boolean };
export type DreidelRoomState = {
  phase: 'lobby' | 'playing' | 'final';
  players: DreidelPlayer[];
  turn: number;
  pot: number;
  spinId: number;
  last?: DreidelSpin;
  settled?: boolean;
  /** why the game ended before one player had all the coins: the host, the room's time, or DREIDEL_ROUNDS rounds */
  ended?: 'host' | 'time' | 'rounds';
  /** the round now (from 1); when the current turn began (ms) */
  round?: number;
  turnAt?: number;
  /** house rules (`cleanSettings`): coins each at the start, rounds, the dreidel of Israel (פ) */
  start?: number;
  rounds?: number;
  pe?: boolean;
  /** a room with a host: after each spin the game waits for the host (`waiting`) */
  hosted?: boolean;
  waiting?: boolean;
};

export const startOf = (room: DreidelRoomState) => room.start ?? DREIDEL_START;
export const roundsOf = (room: DreidelRoomState) => room.rounds ?? DREIDEL_ROUNDS;

/** The game ends: the pot goes to the last player with coins, or is shared by the players still in (the remainder one by one). */
export function finishGame(room: DreidelRoomState) {
  const solvent = room.players.filter((p) => p.coins > 0);
  // the pot goes to the players still in the game (a player who is out gets nothing)
  const recipients = solvent.length ? solvent : room.players;
  if (recipients.length && room.pot > 0) {
    const share = Math.floor(room.pot / recipients.length);
    let remainder = room.pot % recipients.length;
    for (const p of recipients) {
      const extra = remainder > 0 ? 1 : 0;
      p.coins += share + extra;
      remainder -= extra;
    }
  }
  room.pot = 0;
  room.phase = 'final';
  room.settled = false;
}

/** Start: everyone gets the start coins (10 unless the host chose otherwise) and antes one. */
export function startGame(room: DreidelRoomState, now = 0) {
  room.players.forEach((p) => (p.coins = startOf(room) - 1));
  room.round = 1;
  room.turnAt = now;
  room.ended = undefined;
  room.pot = room.players.length;
  room.turn = 0;
  room.last = undefined;
  room.spinId = 0;
  room.phase = 'playing';
  room.settled = false;
  room.waiting = false;
}

/** The order of turns by lot (`randInt(n)` — a random integer 0…n−1): before startGame. */
export function shufflePlayers(room: DreidelRoomState, randInt: (n: number) => number) {
  const a = room.players;
  for (let i = a.length - 1; i > 0; i--) {
    const j = randInt(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
}

/** The host's «Продолжать»: the pause after a spin is over, the next player's turn (and its time) begins. */
export function continueTurn(room: DreidelRoomState, now: number): boolean {
  if (room.phase !== 'playing' || !room.waiting) return false;
  room.waiting = false;
  room.turnAt = now;
  return true;
}

/** The next player after seat `from` who still has coins, or -1. */
function nextSolvent(room: DreidelRoomState, from: number) {
  const n = room.players.length;
  for (let k = 1; k <= n; k++) {
    const i = (from + k) % n;
    if (room.players[i].coins > 0) return i;
  }
  return -1;
}

const solventCount = (room: DreidelRoomState) => room.players.filter((p) => p.coins > 0).length;

/**
 * After a spin: the game may end; a new round or an (almost) empty pot — everyone still in antes one; the turn goes to the next
 * player with coins.
 */
export function advanceTurn(room: DreidelRoomState) {
  if (solventCount(room) <= 1) return finishGame(room);
  let next = nextSolvent(room, room.turn);
  if (next < 0) return finishGame(room);
  const rounds = roundsOf(room);
  const end = () => { room.round = rounds; finishGame(room); room.ended = 'rounds'; };
  // the last round is over — the game ends before anyone antes again
  if (next <= room.turn && (room.round ?? 1) >= rounds) return end();
  const ante: DreidelAnte | undefined = room.pot <= 1 ? 'empty' : next <= room.turn ? 'round' : undefined;
  if (ante) {
    for (const p of room.players) if (p.coins > 0) { p.coins -= 1; room.pot += 1; }
    if (room.last) room.last.ante = ante;
    if (solventCount(room) <= 1) return finishGame(room);
    if (room.players[next].coins <= 0) next = nextSolvent(room, next);
  }
  // the turn went past the last seat — a new round; after DREIDEL_ROUNDS rounds the game ends
  if (next <= room.turn) {
    room.round = (room.round ?? 1) + 1;
    if (room.round > rounds) return end();
  }
  room.turn = next;
}

/** One spin by `pid` with the face the server drew (`r` — a random number); false if it is not their turn. */
export function spinTurn(room: DreidelRoomState, pid: string, r: number, now: number, auto = false): boolean {
  const player = room.players[room.turn];
  if (room.phase !== 'playing' || room.waiting || player?.pid !== pid || player.coins <= 0) return false;
  const face = DREIDEL_FACES[r % DREIDEL_FACES.length];
  let delta = 0;
  if (face === 'ג') {
    delta = room.pot;
  } else if (face === 'ה') {
    delta = Math.ceil(room.pot / 2);
  } else if (face === 'ש') {
    delta = -1;
  }
  player.coins += delta;
  room.pot -= delta;
  room.last = { id: ++room.spinId, pid, name: player.name, face, delta, at: now, ...(auto ? { auto: true } : {}) };
  advanceTurn(room);
  room.turnAt = now;
  room.waiting = room.phase === 'playing' && !!room.hosted;
  return true;
}

/** All coins in the room — constant during a game (players' coins + pot). */
export const totalCoins = (room: DreidelRoomState) => room.pot + room.players.reduce((s, p) => s + p.coins, 0);
