/**
 * Multiplayer dreidel rooms. The server is the only source of randomness and coin accounting.
 * POST /dreidel/new -> {code,key}; GET /dreidel/ws/<CODE>?role=host&key=... | ?role=player&pid=...
 */
import { DurableObject } from 'cloudflare:workers';
import { CODE_CHARS, cleanName, validCode, validPid, ROOM_TTL } from '../../src/core/quizGame';
import type { Accounts } from './accounts';
import { cleanSettings, continueTurn, DREIDEL_MAX_PLAYERS, DREIDEL_PAUSE_MS, shufflePlayers, DREIDEL_START, DREIDEL_TURN_MS, dreidelReward, finishGame, roundsOf, spinTurn, startGame, startOf, type DreidelPlayer, type DreidelRoomState } from '../../src/core/dreidelRules';

type Player = DreidelPlayer;
/** `game` — the number of the game in this room («Ещё партию» starts the next one with the same players) */
type Room = DreidelRoomState & { code: string; hostKey: string; created: number; game?: number };
type Tag = { role: 'host' } | { role: 'player'; pid: string; account?: boolean; name?: string };

export interface DreidelEnv {
  DREIDEL: DurableObjectNamespace<DreidelRoom>;
  ACCOUNTS: DurableObjectNamespace<Accounts>;
  DREIDEL_INTERNAL_SECRET?: string;
  /** new rooms a day (UTC) from everyone together; above it — 503 «busy», the page offers the game on one phone. Default 500 */
  DREIDEL_DAILY_ROOMS?: string;
}

/**
 * Protection from a fall: the worker shares the free plan's daily quota (requests, storage writes) with the accounts, the chat
 * and the reminders, so the dreidel may not take all of it. A day's rooms are counted (a Durable Object per UTC day — one write
 * per room), a room plays at most MAX_GAMES games, and a message that changes nothing is not saved.
 */
const DAILY_ROOMS = 500;
const MAX_GAMES = 20;

// one reward per player per game: every new game in the room has its own reference
const roomRef = (room: Room) => `${room.code}:${room.created + (room.game ?? 0)}`;

const randomString = (n: number, chars: string) => {
  const bytes = crypto.getRandomValues(new Uint8Array(n));
  return Array.from(bytes, (b) => chars[b % chars.length]).join('');
};

function publicView(room: Room, now: number, pid?: string) {
  const current = room.players[room.turn];
  const me = pid ? room.players.find((p) => p.pid === pid) : undefined;
  return {
    code: room.code,
    phase: room.phase,
    // Never publish player IDs: possession of a pid authorizes that player's WebSocket actions.
    players: room.players.map(({ name, coins }) => ({ name, coins })),
    count: room.players.length,
    ended: room.ended ?? null,
    round: room.round ?? 1,
    rounds: roundsOf(room),
    // the house rules (the host chooses them in the lobby)
    start: startOf(room),
    pe: !!room.pe,
    // the turn's deadline, in the server's clock (the page corrects it by `now`)
    turnEnd: room.phase === 'playing' && !room.waiting ? (room.turnAt ?? now) + DREIDEL_TURN_MS : null,
    // after a spin: everyone looks at the coins until the host taps «Продолжать»
    waiting: room.phase === 'playing' && !!room.waiting,
    // «Ещё партию» is possible once the coins of the last game are settled
    again: room.phase === 'final' && room.settled !== false,
    pot: room.pot,
    turnName: current?.name ?? null,
    last: room.last ? { id: room.last.id, name: room.last.name, face: room.last.face, delta: room.last.delta, at: room.last.at, ante: room.last.ante, auto: room.last.auto } : null,
    now,
    me: me ? {
      name: me.name, coins: me.coins, canSpin: room.phase === 'playing' && !room.waiting && current?.pid === me.pid,
      account: !!me.accountId, ...(me.rewarded ? { gained: me.gained ?? 0, capped: !!me.capped } : {}),
    } : null,
  };
}

/**
 * Protection from a fall: a socket that sends more than SOCKET_BURST messages in SOCKET_WINDOW ms is closed (a script, not a
 * person) — every change is a write to storage, and the free plan's day of writes is shared by the whole worker.
 */
const SOCKET_BURST = 12;
const SOCKET_WINDOW = 3000;
const socketRate = new WeakMap<WebSocket, number[]>();
function tooFast(ws: WebSocket, now: number): boolean {
  const times = (socketRate.get(ws) ?? []).filter((t) => now - t < SOCKET_WINDOW);
  times.push(now);
  socketRate.set(ws, times);
  if (times.length <= SOCKET_BURST) return false;
  try { ws.close(4008, 'too many messages'); } catch {}
  return true;
}

export class DreidelRoom extends DurableObject<DreidelEnv> {
  private room?: Room | null;

  private async load(): Promise<Room | null> {
    if (this.room === undefined) this.room = (await this.ctx.storage.get<Room>('room')) ?? null;
    return this.room;
  }

  private async save() {
    if (this.room) await this.ctx.storage.put('room', this.room);
    const room = this.room;
    if (room) {
      const ttl = room.created + ROOM_TTL;
      // during a game — wake at the turn's deadline to spin for a player who looked away
      const at = room.phase === 'final' && room.settled === false ? Date.now() + 60_000
        : room.phase === 'playing' ? Math.min(ttl, (room.turnAt ?? Date.now()) + (room.waiting ? DREIDEL_PAUSE_MS : DREIDEL_TURN_MS))
        : ttl;
      if ((await this.ctx.storage.getAlarm()) !== at) await this.ctx.storage.setAlarm(at);
    }
  }

  private broadcast() {
    const room = this.room;
    if (!room) return;
    const now = Date.now();
    for (const ws of this.ctx.getWebSockets()) {
      const tag = ws.deserializeAttachment() as Tag | null;
      try {
        ws.send(JSON.stringify(publicView(room, now, tag?.role === 'player' ? tag.pid : undefined)));
      } catch {}
    }
  }

  private async wipe(): Promise<boolean> {
    const room = await this.load();
    if (room?.phase === 'playing') { finishGame(room); room.ended = 'time'; }
    if (room?.phase === 'final' && !(await this.settleRoom(room))) {
      await this.save();
      return false;
    }
    for (const ws of this.ctx.getWebSockets()) {
      try { ws.close(4000, 'room closed'); } catch {}
    }
    this.room = null;
    await this.ctx.storage.deleteAll();
    return true;
  }

  private async accountCall(path: 'consume' | 'settle' | 'reward', body: object): Promise<any | null> {
    const secret = this.env.DREIDEL_INTERNAL_SECRET;
    if (!secret) return null;
    try {
      const stub = this.env.ACCOUNTS.get(this.env.ACCOUNTS.idFromName('main'));
      const response = await stub.fetch(`https://accounts/internal/dreidel/${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Dreidel-Internal': secret },
        body: JSON.stringify(body),
      });
      return response.ok ? await response.json() : null;
    } catch { return null; }
  }

  /** Everyone plays with virtual coins: the wallets are not touched at the start. */
  private startRoom(room: Room): boolean {
    if (room.phase !== 'lobby' || room.players.length < 2) return false;
    this.drawOrder(room);
    startGame(room, Date.now());
    return true;
  }

  /** «Ещё партию»: the same players, a new game (after the last one's coins are settled). */
  private againRoom(room: Room): boolean {
    if (room.phase !== 'final' || room.settled === false || room.players.length < 2) return false;
    if ((room.game ?? 0) + 1 >= MAX_GAMES) return false;
    room.game = (room.game ?? 0) + 1;
    for (const p of room.players) { delete p.rewarded; delete p.gained; delete p.capped; p.escrowed = false; }
    this.drawOrder(room);
    startGame(room, Date.now());
    return true;
  }

  /** The order of turns by lot (the server's random), and the game waits for the host after every spin. */
  private drawOrder(room: Room) {
    room.hosted = true;
    shufflePlayers(room, (n) => {
      const r = new Uint32Array(1);
      crypto.getRandomValues(r);
      return r[0] % n;
    });
  }

  /** The turn's time is over: the dreidel spins for the player by itself. */
  private autoSpin(room: Room, now: number): boolean {
    // the host is gone (no «Продолжать» for DREIDEL_PAUSE_MS) — the next turn begins by itself
    if (room.phase === 'playing' && room.waiting) return now >= (room.turnAt ?? now) + DREIDEL_PAUSE_MS - 500 && continueTurn(room, now);
    if (room.phase !== 'playing' || now < (room.turnAt ?? now) + DREIDEL_TURN_MS - 500) return false;
    const player = room.players[room.turn];
    if (!player) return false;
    const random = new Uint32Array(1);
    crypto.getRandomValues(random);
    return spinTurn(room, player.pid, random[0], now, true);
  }

  private async settleRoom(room: Room): Promise<boolean> {
    if (room.phase !== 'final') return true;
    for (const p of room.players) {
      if (!p.accountId) continue;
      if (p.escrowed) { // a room from before: its Pelecoin were put aside at the start
        const result = await this.accountCall('settle', { userId: p.accountId, room: roomRef(room), payout: p.coins });
        if (!result?.ok) { room.settled = false; return false; }
        p.escrowed = false;
        p.rewarded = true;
        p.gained = Math.max(0, p.coins - DREIDEL_START);
        continue;
      }
      if (p.rewarded) continue;
      if (!this.env.DREIDEL_INTERNAL_SECRET) { p.rewarded = true; p.gained = 0; continue; }
      const result = await this.accountCall('reward', { userId: p.accountId, room: roomRef(room), amount: dreidelReward(p.coins, startOf(room)) });
      if (!result?.ok) { room.settled = false; return false; }
      p.rewarded = true;
      p.gained = Number(result.gained) || 0;
      p.capped = !!result.capped;
    }
    room.settled = true;
    return true;
  }

  async fetch(req: Request): Promise<Response> {
    const url = new URL(req.url);
    const now = Date.now();
    // the day's budget of rooms: this object is named «budget:<UTC day>» and only counts
    if (url.pathname === '/budget' && req.method === 'POST') {
      const limit = Number(url.searchParams.get('limit')) || DAILY_ROOMS;
      const used = (await this.ctx.storage.get<number>('used')) ?? 0;
      if (used >= limit) return new Response('busy', { status: 503 });
      await this.ctx.storage.put('used', used + 1);
      // forget the day after two days
      if (!(await this.ctx.storage.getAlarm())) await this.ctx.storage.setAlarm(now + 2 * 86_400_000);
      return new Response('ok');
    }
    if (url.pathname === '/init' && req.method === 'POST') {
      const existing = await this.load();
      if (existing && now - existing.created < ROOM_TTL) return new Response('busy', { status: 409 });
      if (existing && !(await this.wipe())) return new Response('settlement pending', { status: 503 });
      const body = await req.json() as { code?: string; key?: string; pe?: unknown };
      if (!validCode(body.code) || typeof body.key !== 'string' || body.key.length < 24)
        return new Response('bad room', { status: 400 });
      const rules = cleanSettings({ pe: body.pe === true });
      this.room = { code: body.code, hostKey: body.key, created: now, phase: 'lobby', players: [], turn: 0, pot: 0, spinId: 0, ...rules };
      await this.save();
      return new Response('ok');
    }
    if (url.pathname === '/ws') {
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('websocket only', { status: 426 });
      const room = await this.load();
      if (!room || now - room.created >= ROOM_TTL) return new Response('no room', { status: 404 });
      const role = url.searchParams.get('role');
      let tag: Tag;
      if (role === 'host' && url.searchParams.get('key') === room.hostKey) tag = { role: 'host' };
      else if (role === 'player' && url.searchParams.get('ticket')) {
        const identity = await this.accountCall('consume', { ticket: url.searchParams.get('ticket'), room: room.code });
        if (!identity?.ok || typeof identity.userId !== 'string' || !/^[A-Za-z0-9_-]{8,32}$/.test(identity.userId)) return new Response('forbidden', { status: 403 });
        tag = { role: 'player', pid: identity.userId, account: true, name: identity.name };
      } else if (role === 'player' && validPid(url.searchParams.get('pid'))) tag = { role: 'player', pid: url.searchParams.get('pid')! };
      else return new Response('forbidden', { status: 403 });
      const pair = new WebSocketPair();
      this.ctx.acceptWebSocket(pair[1], [tag.role]);
      pair[1].serializeAttachment(tag);
      pair[1].send(JSON.stringify(publicView(room, now, tag.role === 'player' ? tag.pid : undefined)));
      return new Response(null, { status: 101, webSocket: pair[0] });
    }
    return new Response('not found', { status: 404 });
  }

  async webSocketMessage(ws: WebSocket, message: string | ArrayBuffer) {
    const room = await this.load();
    if (!room || typeof message !== 'string' || message.length > 512) return;
    if (tooFast(ws, Date.now())) return;
    const tag = ws.deserializeAttachment() as Tag | null;
    let m: { t?: string; name?: unknown; rules?: unknown };
    try { m = JSON.parse(message); } catch { return; }
    if (!m || typeof m !== 'object') return;
    const now = Date.now();
    let changed = false;
    if (tag?.role === 'host') {
      if (m.t === 'start') changed = this.startRoom(room);
      if (m.t === 'again') changed = this.againRoom(room);
      if (m.t === 'next') changed = continueTurn(room, now);
      if (m.t === 'end' && room.phase === 'playing') { finishGame(room); room.ended = 'host'; changed = true; }
      // house rules: before the game or between games
      if (m.t === 'rules' && room.phase !== 'playing') {
        const rules = cleanSettings(m.rules, { start: startOf(room), rounds: roundsOf(room), pe: !!room.pe });
        if (rules.start !== startOf(room) || rules.rounds !== roundsOf(room) || rules.pe !== !!room.pe) {
          Object.assign(room, rules);
          changed = true;
        }
      }
    } else if (tag?.role === 'player' && (tag.account ? /^[A-Za-z0-9_-]{8,32}$/.test(tag.pid) : validPid(tag.pid))) {
      if (m.t === 'hello') {
        const name = cleanName(tag.account ? tag.name : m.name);
        if (!name) { ws.send(JSON.stringify({ error: 'name' })); return; }
        const existing = room.players.find((p) => p.pid === tag.pid);
        if (existing) {
          // a reconnect: answer with the room; save only a new name in the lobby
          if (room.phase === 'lobby' && existing.name !== name) { existing.name = name; changed = true; }
          else { ws.send(JSON.stringify(publicView(room, now, tag.pid))); return; }
        } else if (room.phase === 'lobby' && room.players.length < DREIDEL_MAX_PLAYERS) {
          room.players.push({ pid: tag.pid, name, coins: startOf(room), ...(tag.account ? { accountId: tag.pid } : {}) });
          changed = true;
        } else {
          ws.send(JSON.stringify({ error: room.phase === 'lobby' ? 'full' : 'started' }));
          return;
        }
      } else if (m.t === 'spin') {
        const random = new Uint32Array(1);
        crypto.getRandomValues(random);
        changed = spinTurn(room, tag.pid, random[0], now);
      }
    }
    if (changed) {
      if (room.phase === 'final') await this.settleRoom(room);
      await this.save();
      this.broadcast();
    }
  }

  async webSocketClose(ws: WebSocket, code: number) {
    try { ws.close(code, 'bye'); } catch {}
  }

  async alarm() {
    const room = await this.load();
    // a day's budget object (no room in it): its day is over — forget it
    if (!room) { await this.ctx.storage.deleteAll(); return; }
    const expired = Date.now() - room.created >= ROOM_TTL;
    if (!expired && this.autoSpin(room, Date.now())) {
      if (room.phase === 'final') await this.settleRoom(room);
      await this.save();
      this.broadcast();
      return;
    }
    if (!expired && room.phase === 'playing') { await this.save(); return; }
    if (room.phase === 'final' && room.settled === false) {
      if (!(await this.settleRoom(room))) { await this.save(); return; }
      if (expired) await this.wipe();
      else await this.save();
      return;
    }
    if (!expired) return;
    if (room.phase === 'playing') { finishGame(room); room.ended = 'time'; }
    if (room.phase === 'final' && !(await this.settleRoom(room))) {
      await this.save();
      return;
    }
    await this.wipe();
  }
}

export async function dreidelRoute(req: Request, env: DreidelEnv, path: string): Promise<Response> {
  const ws = /^\/ws\/([A-Z0-9]{5})$/.exec(path);
  if (ws) {
    if (!validCode(ws[1])) return new Response('Not found', { status: 404 });
    const url = new URL(req.url);
    return env.DREIDEL.get(env.DREIDEL.idFromName(ws[1])).fetch(new Request('https://dreidel/ws' + url.search, req));
  }
  if (path !== '/new' || req.method !== 'POST') return new Response('Not found', { status: 404 });
  // the day's budget of new rooms (from everyone together)
  const day = new Date().toISOString().slice(0, 10);
  const limit = Math.max(1, Number(env.DREIDEL_DAILY_ROOMS) || DAILY_ROOMS);
  const budget = await env.DREIDEL.get(env.DREIDEL.idFromName('budget:' + day))
    .fetch(`https://dreidel/budget?limit=${limit}`, { method: 'POST' })
    .catch(() => null);
  if (!budget || !budget.ok) return new Response('Busy', { status: 503, headers: { 'Retry-After': '3600' } });
  // the dreidel of Israel (פ) by default where the host is — the page says so; anything else in the body is ignored
  let pe = false;
  try { pe = (await req.json() as { pe?: unknown })?.pe === true; } catch {}
  const key = randomString(32, 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789');
  for (let i = 0; i < 8; i++) {
    const code = randomString(5, CODE_CHARS);
    const response = await env.DREIDEL.get(env.DREIDEL.idFromName(code)).fetch('https://dreidel/init', {
      method: 'POST',
      body: JSON.stringify({ code, key, pe }),
    });
    if (response.ok) return Response.json({ code, key });
    if (response.status !== 409) return new Response('Error', { status: 500 });
  }
  return new Response('Busy', { status: 503 });
}
