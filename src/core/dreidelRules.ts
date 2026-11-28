/**
 * «Дрейдл» — the rules of a room, as pure functions (the worker's DreidelRoom uses them; scripts/check-dreidel.ts checks them).
 * Every player starts with 10 coins and antes one; on their turn a player spins: נ — nothing, ג — the whole pot, ה — half
 * (rounded up), ש — one coin into the pot. A player without coins is out: the turn skips them. When the pot is empty, everyone
 * still in antes one again. One player left with coins — the game is over; what is left in the pot is shared out.
 */
export const DREIDEL_FACES = ['נ', 'ג', 'ה', 'ש'] as const;
export type DreidelFace = (typeof DREIDEL_FACES)[number];
export const DREIDEL_START = 10;
export const DREIDEL_MAX_PLAYERS = 30;

export type DreidelPlayer = { pid: string; name: string; coins: number; accountId?: string; escrowed?: boolean };
export type DreidelSpin = { id: number; pid: string; name: string; face: DreidelFace; delta: number; at: number };
export type DreidelRoomState = {
  phase: 'lobby' | 'playing' | 'final';
  players: DreidelPlayer[];
  turn: number;
  pot: number;
  spinId: number;
  last?: DreidelSpin;
  settled?: boolean;
};

/** The game ends: the pot goes to the last player with coins, or is shared by everyone (the remainder one by one). */
export function finishGame(room: DreidelRoomState) {
  const solvent = room.players.filter((p) => p.coins > 0);
  const recipients = solvent.length === 1 ? solvent : room.players;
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

/** Start: everyone gets 10 coins and antes one. */
export function startGame(room: DreidelRoomState) {
  room.players.forEach((p) => (p.coins = DREIDEL_START - 1));
  room.pot = room.players.length;
  room.turn = 0;
  room.last = undefined;
  room.spinId = 0;
  room.phase = 'playing';
  room.settled = false;
}

/** After a spin: the game may end; an empty pot is refilled by everyone still in; the turn goes to the next player with coins. */
export function advanceTurn(room: DreidelRoomState) {
  if (room.players.filter((p) => p.coins > 0).length <= 1) return finishGame(room);
  if (room.pot === 0) {
    for (const p of room.players) if (p.coins > 0) { p.coins -= 1; room.pot += 1; }
    if (room.players.filter((p) => p.coins > 0).length <= 1) return finishGame(room);
  }
  const n = room.players.length;
  for (let k = 1; k <= n; k++) {
    const next = (room.turn + k) % n;
    if (room.players[next].coins > 0) { room.turn = next; return; }
  }
  finishGame(room);
}

/** One spin by `pid` with the face the server drew (`r` — a random number); false if it is not their turn. */
export function spinTurn(room: DreidelRoomState, pid: string, r: number, now: number): boolean {
  const player = room.players[room.turn];
  if (room.phase !== 'playing' || player?.pid !== pid || player.coins <= 0) return false;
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
  room.last = { id: ++room.spinId, pid, name: player.name, face, delta, at: now };
  advanceTurn(room);
  return true;
}

/** All coins in the room — constant during a game (players' coins + pot). */
export const totalCoins = (room: DreidelRoomState) => room.pot + room.players.reduce((s, p) => s + p.coins, 0);
