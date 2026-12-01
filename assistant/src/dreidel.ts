/**
 * Multiplayer dreidel rooms. The server is the only source of randomness and coin accounting.
 * POST /dreidel/new -> {code,key}; GET /dreidel/ws/<CODE>?role=host&key=... | ?role=player&pid=...
 */
import { DurableObject } from 'cloudflare:workers';
import { CODE_CHARS, cleanName, validCode, validPid, ROOM_TTL } from '../../src/core/quizGame';
import type { Accounts } from './accounts';
import { DREIDEL_MAX_PLAYERS, DREIDEL_START, finishGame, spinTurn, startGame, type DreidelPlayer, type DreidelRoomState } from '../../src/core/dreidelRules';

type Player = DreidelPlayer;
/** `real` — the game is played with the accounts' Pelecoin (every player has an account and the coins were put aside). */
type Room = DreidelRoomState & { code: string; hostKey: string; created: number; real?: boolean };
type Tag = { role: 'host' } | { role: 'player'; pid: string; account?: boolean; name?: string };

export interface DreidelEnv {
  DREIDEL: DurableObjectNamespace<DreidelRoom>;
  ACCOUNTS: DurableObjectNamespace<Accounts>;
  DREIDEL_INTERNAL_SECRET?: string;
}

const roomRef = (room: Room) => `${room.code}:${room.created}`;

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
    pot: room.pot,
    turnName: current?.name ?? null,
    last: room.last ? { id: room.last.id, name: room.last.name, face: room.last.face, delta: room.last.delta, at: room.last.at, ante: room.last.ante } : null,
    now,
    // real Pelecoin: in the lobby — if everyone so far has an account; after the start — if the coins were put aside
    real: room.phase === 'lobby' ? room.players.length > 0 && room.players.every((p) => p.accountId) : !!room.real,
    me: me ? { name: me.name, coins: me.coins, canSpin: room.phase === 'playing' && current?.pid === me.pid } : null,
  };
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
      const at = room.phase === 'final' && room.settled === false ? Date.now() + 60_000 : room.created + ROOM_TTL;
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
    if (room?.phase === 'playing') finishGame(room);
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

  private async accountCall(path: 'consume' | 'reserve' | 'settle', body: object): Promise<any | null> {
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

  private async startRoom(room: Room): Promise<boolean> {
    if (room.phase !== 'lobby' || room.players.length < 2) return false;
    const accounts = room.players.filter((p) => p.accountId);
    // Guests and accounts together, or no link to the wallets: everyone plays with virtual coins, the wallets are not touched.
    if (accounts.length !== room.players.length || !this.env.DREIDEL_INTERNAL_SECRET) {
      room.real = false;
      startGame(room);
      return true;
    }
    for (const p of accounts) {
      const result = await this.accountCall('reserve', { userId: p.accountId, room: roomRef(room) });
      if (!result?.ok) {
        let pending = false;
        // A response may be lost after a successful reserve; settle all account players idempotently.
        for (const player of accounts) {
          const release = await this.accountCall('settle', { userId: player.accountId, room: roomRef(room), payout: DREIDEL_START });
          if (!release?.ok) { player.escrowed = true; pending = true; }
          else player.escrowed = false;
        }
        room.players.forEach((player) => { player.coins = DREIDEL_START; });
        room.pot = 0;
        // A failed start closes this room so a later retry cannot collide with already-settled reservations.
        room.phase = 'final';
        room.settled = !pending;
        await this.save();
        return false;
      }
      p.escrowed = true;
    }
    room.real = true;
    startGame(room);
    return true;
  }

  private async settleRoom(room: Room): Promise<boolean> {
    if (room.phase !== 'final') return true;
    for (const p of room.players) {
      if (!p.accountId || !p.escrowed) continue;
      const result = await this.accountCall('settle', { userId: p.accountId, room: roomRef(room), payout: p.coins });
      if (!result?.ok) return false;
      p.escrowed = false;
    }
    room.settled = true;
    return true;
  }

  async fetch(req: Request): Promise<Response> {
    const url = new URL(req.url);
    const now = Date.now();
    if (url.pathname === '/init' && req.method === 'POST') {
      const existing = await this.load();
      if (existing && now - existing.created < ROOM_TTL) return new Response('busy', { status: 409 });
      if (existing && !(await this.wipe())) return new Response('settlement pending', { status: 503 });
      const body = await req.json() as { code?: string; key?: string };
      if (!validCode(body.code) || typeof body.key !== 'string' || body.key.length < 24)
        return new Response('bad room', { status: 400 });
      this.room = { code: body.code, hostKey: body.key, created: now, phase: 'lobby', players: [], turn: 0, pot: 0, spinId: 0 };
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
    const tag = ws.deserializeAttachment() as Tag | null;
    let m: { t?: string; name?: unknown };
    try { m = JSON.parse(message); } catch { return; }
    if (!m || typeof m !== 'object') return;
    const now = Date.now();
    let changed = false;
    let startError: string | undefined;
    if (tag?.role === 'host') {
      if (m.t === 'start') {
        changed = await this.startRoom(room);
        if (!changed) {
          if (room.phase === 'final') startError = 'balance';
          if (room.phase === 'final') changed = true;
        }
      }
      if (m.t === 'end' && room.phase === 'playing') { finishGame(room); changed = true; }
    } else if (tag?.role === 'player' && (tag.account ? /^[A-Za-z0-9_-]{8,32}$/.test(tag.pid) : validPid(tag.pid))) {
      if (m.t === 'hello') {
        const name = cleanName(tag.account ? tag.name : m.name);
        if (!name) { ws.send(JSON.stringify({ error: 'name' })); return; }
        const existing = room.players.find((p) => p.pid === tag.pid);
        if (existing) {
          if (room.phase === 'lobby') existing.name = name;
          changed = true;
        } else if (room.phase === 'lobby' && room.players.length < DREIDEL_MAX_PLAYERS) {
          room.players.push({ pid: tag.pid, name, coins: DREIDEL_START, ...(tag.account ? { accountId: tag.pid } : {}) });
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
      if (startError) for (const peer of this.ctx.getWebSockets()) { try { peer.send(JSON.stringify({ error: startError })); } catch {} }
    } else if (startError) ws.send(JSON.stringify({ error: startError }));
  }

  async webSocketClose(ws: WebSocket, code: number) {
    try { ws.close(code, 'bye'); } catch {}
  }

  async alarm() {
    const room = await this.load();
    if (!room) return;
    const expired = Date.now() - room.created >= ROOM_TTL;
    if (room.phase === 'final' && room.settled === false) {
      if (!(await this.settleRoom(room))) { await this.save(); return; }
      if (expired) await this.wipe();
      else await this.save();
      return;
    }
    if (!expired) return;
    if (room.phase === 'playing') finishGame(room);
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
  const key = randomString(32, 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789');
  for (let i = 0; i < 8; i++) {
    const code = randomString(5, CODE_CHARS);
    const response = await env.DREIDEL.get(env.DREIDEL.idFromName(code)).fetch('https://dreidel/init', {
      method: 'POST',
      body: JSON.stringify({ code, key }),
    });
    if (response.ok) return Response.json({ code, key });
    if (response.status !== 409) return new Response('Error', { status: 500 });
  }
  return new Response('Busy', { status: 503 });
}
