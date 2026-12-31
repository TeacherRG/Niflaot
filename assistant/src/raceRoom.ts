/**
 * «Кто быстрее» с друзьями (src/core/raceRoom.ts — правила): комната — Durable Object RaceRoom, по одному на код, до 8 мест (змейка — 2).
 * Одна на «Слово», «Лестницу», «Тающий стих», «Слово — картинку» и «Морфемную змейку»: хранит зерно задания, задания строят экраны.
 * Через ROOM_TTL комната стирает всё.
 *
 * POST /race/new {game} → {code}. GET /race/ws/<CODE>?pid=… — WebSocket игрока.
 */
import { DurableObject } from 'cloudflare:workers';
import {
  CODE_CHARS, done, expired, join, newRaceRoom, next, nextAt, out, progress, raceView, react, ready, relayTo, snakeOver, start, tick, validCode, validGame, validPid, without,
  type RaceRoom as Room,
} from '../../src/core/raceRoom';

export interface RaceEnv {
  RACE: DurableObjectNamespace<RaceRoom>;
}

const randomString = (n: number, chars: string) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (x) => chars[x % chars.length]).join('');

/** the board of the snakes (public/shoresh/js/snake2.js) — the longest message */
const MAX_MSG = 8000;

/** a socket that sends more than 60 messages in 3 s is a script, not a person — closed (the snake sends a board a step) */
const socketRate = new WeakMap<WebSocket, number[]>();
function tooFast(ws: WebSocket, now: number): boolean {
  const times = (socketRate.get(ws) ?? []).filter((t) => now - t < 3000);
  times.push(now);
  socketRate.set(ws, times);
  if (times.length <= 60) return false;
  try { ws.close(4008, 'too many messages'); } catch {}
  return true;
}

export class RaceRoom extends DurableObject<RaceEnv> {
  private duel?: Room | null;

  private async load(): Promise<Room | null> {
    if (this.duel === undefined) this.duel = (await this.ctx.storage.get<Room>('duel')) ?? null;
    return this.duel;
  }

  private async save() {
    const d = this.duel;
    if (!d) return;
    await this.ctx.storage.put('duel', d);
    const at = nextAt(d);
    if ((await this.ctx.storage.getAlarm()) !== at) await this.ctx.storage.setAlarm(at);
  }

  private broadcast() {
    const d = this.duel;
    if (!d) return;
    const now = Date.now();
    for (const ws of this.ctx.getWebSockets()) {
      const pid = ws.deserializeAttachment() as string | null;
      try { ws.send(JSON.stringify(raceView(d, now, pid ?? undefined))); } catch {}
    }
  }

  private async wipe() {
    for (const ws of this.ctx.getWebSockets()) try { ws.close(4000, 'room closed'); } catch {}
    this.duel = null;
    await this.ctx.storage.deleteAll();
  }

  async fetch(req: Request): Promise<Response> {
    const url = new URL(req.url);
    const now = Date.now();
    if (url.pathname === '/init' && req.method === 'POST') {
      const d = await this.load();
      if (d && !expired(d, now)) return new Response('busy', { status: 409 });
      if (d) await this.wipe();
      const { code, game } = (await req.json()) as { code: string; game: unknown };
      if (!validGame(game)) return new Response('bad game', { status: 400 });
      this.duel = newRaceRoom(code, game, now);
      await this.save();
      return new Response('ok');
    }
    if (url.pathname === '/ws') {
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('websocket only', { status: 426 });
      const d = await this.load();
      if (!d || expired(d, now)) return new Response('no room', { status: 404 });
      const pid = url.searchParams.get('pid');
      if (!validPid(pid)) return new Response('forbidden', { status: 403 });
      const pair = new WebSocketPair();
      this.ctx.acceptWebSocket(pair[1]);
      pair[1].serializeAttachment(pid);
      pair[1].send(JSON.stringify(raceView(d, now, pid)));
      return new Response(null, { status: 101, webSocket: pair[0] });
    }
    return new Response('not found', { status: 404 });
  }

  async webSocketMessage(ws: WebSocket, msg: string | ArrayBuffer) {
    const d = await this.load();
    if (!d || typeof msg !== 'string' || msg.length > MAX_MSG) return;
    const now = Date.now();
    if (tooFast(ws, now)) return;
    const pid = ws.deserializeAttachment() as string | null;
    if (!pid) return;
    let m: { t?: string; name?: unknown; p?: unknown; s?: unknown; g?: unknown; e?: unknown; m?: unknown; r?: unknown };
    try { m = JSON.parse(msg); } catch { return; }
    // the snake: the board of the first player to the second, the turns back — only passed on, never stored
    if (m.t === 'relay') {
      const to = relayTo(d, pid);
      if (to) for (const x of this.ctx.getWebSockets()) if (x.deserializeAttachment() === to) try { x.send(JSON.stringify({ relay: m.m })); } catch {}
      return;
    }
    if (msg.length > 256) return;
    let changed = false;
    if (m.t === 'hello') {
      const res = join(d, pid, m.name, m.r === 1);
      if (res === 'same') return this.broadcast();
      if (res !== 'ok') ws.send(JSON.stringify({ error: res }));
      changed = res === 'ok';
    } else if (m.t === 'start') changed = start(d, pid, now);
    else if (m.t === 'ready') changed = ready(d, pid, now);
    else if (m.t === 'without') changed = without(d, pid, now);
    else if (m.t === 'p') {
      // the way of a player lives on the screens: written with the next stored change
      if (progress(d, pid, m.p, now)) this.broadcast();
      return;
    } else if (m.t === 'done') changed = done(d, pid, now);
    else if (m.t === 'out') changed = out(d, pid, now);
    else if (m.t === 'snake') changed = snakeOver(d, pid, m.s, now);
    else if (m.t === 'next') changed = next(d, pid, m.g, now);
    else if (m.t === 'react') {
      if (react(d, pid, m.e, now)) this.broadcast();
      return;
    }
    if (!changed) return;
    await this.save();
    this.broadcast();
  }

  async webSocketClose(ws: WebSocket, code: number) {
    try { ws.close(code, 'bye'); } catch {}
  }

  async alarm() {
    const d = await this.load();
    if (!d) return;
    const now = Date.now();
    if (expired(d, now)) return this.wipe();
    if (tick(d, now)) this.broadcast();
    await this.save();
  }
}

/** /race/new and /race/ws/<CODE> — called from the worker after the origin check and the rate limit. */
export async function raceRoute(req: Request, env: RaceEnv, path: string): Promise<Response> {
  const ws = /^\/ws\/([A-Z0-9]{5})$/.exec(path);
  if (ws) {
    if (!validCode(ws[1])) return new Response('Not found', { status: 404 });
    const url = new URL(req.url);
    return env.RACE.get(env.RACE.idFromName(ws[1])).fetch(new Request(`https://race/ws${url.search}`, req));
  }
  if (path !== '/new' || req.method !== 'POST') return new Response('Not found', { status: 404 });
  const raw = await req.text().catch(() => '');
  if (raw.length > 256) return new Response('Too large', { status: 413 });
  let body: { game?: unknown };
  try { body = JSON.parse(raw); } catch { return new Response('Bad request', { status: 400 }); }
  if (!validGame(body.game)) return new Response('No such game', { status: 404 });
  for (let k = 0; k < 6; k++) {
    const code = randomString(5, CODE_CHARS);
    const r = await env.RACE.get(env.RACE.idFromName(code)).fetch('https://race/init', { method: 'POST', body: JSON.stringify({ code, game: body.game }) });
    if (r.ok) return Response.json({ code });
    if (r.status !== 409) return new Response('Error', { status: 500 });
  }
  return new Response('Busy', { status: 503 });
}
