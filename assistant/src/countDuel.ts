/**
 * «Посчитай, кто быстрей» (src/core/countDuel.ts — правила): комната — Durable Object CountRoom, по одному на код, до MAX_SEATS
 * мест, как у «Цепочки с друзьями» (./chainDuel.ts). Слова — из src/core/countWords.json (собран в воркер), не из запроса;
 * число слова экраны видят только после ответа. Через ROOM_TTL комната стирает всё.
 *
 * POST /count/new {level} → {code}. GET /count/ws/<CODE>?pid=… — WebSocket игрока.
 */
import { DurableObject } from 'cloudflare:workers';
import {
  CODE_CHARS,
  again,
  answer,
  countView,
  expired,
  join,
  newCountDuel,
  next,
  nextAt,
  nextLevel,
  react,
  start,
  tick,
  validCode,
  validLevel,
  validPid,
  type CountDuel,
} from '../../src/core/countDuel';

export interface CountEnv {
  COUNT: DurableObjectNamespace<CountRoom>;
}

const randomString = (n: number, chars: string) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (x) => chars[x % chars.length]).join('');

/** a socket that sends more than 30 messages in 3 s is a script, not a person — closed (as the quiz and the dreidel) */
const socketRate = new WeakMap<WebSocket, number[]>();
function tooFast(ws: WebSocket, now: number): boolean {
  const times = (socketRate.get(ws) ?? []).filter((t) => now - t < 3000);
  times.push(now);
  socketRate.set(ws, times);
  if (times.length <= 30) return false;
  try { ws.close(4008, 'too many messages'); } catch {}
  return true;
}

export class CountRoom extends DurableObject<CountEnv> {
  private duel?: CountDuel | null;

  private async load(): Promise<CountDuel | null> {
    if (this.duel === undefined) this.duel = (await this.ctx.storage.get<CountDuel>('duel')) ?? null;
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
      try { ws.send(JSON.stringify(countView(d, now, pid ?? undefined))); } catch {}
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
      const { code, level } = (await req.json()) as { code: string; level: unknown };
      if (!validLevel(level)) return new Response('bad level', { status: 400 });
      this.duel = newCountDuel(code, level, now);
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
      pair[1].send(JSON.stringify(countView(d, now, pid)));
      return new Response(null, { status: 101, webSocket: pair[0] });
    }
    return new Response('not found', { status: 404 });
  }

  async webSocketMessage(ws: WebSocket, msg: string | ArrayBuffer) {
    const d = await this.load();
    if (!d || typeof msg !== 'string' || msg.length > 256) return;
    const now = Date.now();
    if (tooFast(ws, now)) return;
    const pid = ws.deserializeAttachment() as string | null;
    if (!pid) return;
    let m: { t?: string; name?: unknown; v?: unknown; r?: unknown; e?: unknown; l?: unknown };
    try { m = JSON.parse(msg); } catch { return; }
    let changed = false;
    if (m.t === 'hello') {
      const res = join(d, pid, m.name, now);
      if (res === 'same') return this.broadcast();
      if (res !== 'ok') ws.send(JSON.stringify({ error: res }));
      changed = res === 'ok';
    } else if (m.t === 'start') changed = start(d, pid, now);
    else if (m.t === 'answer') {
      const res = answer(d, pid, m.v, now);
      // a wrong number changes the room too (tries, score)
      changed = !!res;
    } else if (m.t === 'next') changed = next(d, pid, m.r, now);
    else if (m.t === 'again') changed = again(d, pid, now);
    // «Продолжить»: the host picks the level of the next game — the same room, the room score is kept
    else if (m.t === 'level') changed = nextLevel(d, pid, m.l);
    else if (m.t === 'react') {
      // a reaction lives only on the screens: no write to storage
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

/** /count/new and /count/ws/<CODE> — called from the worker after the origin check and the rate limit. */
export async function countRoute(req: Request, env: CountEnv, path: string): Promise<Response> {
  const ws = /^\/ws\/([A-Z0-9]{5})$/.exec(path);
  if (ws) {
    if (!validCode(ws[1])) return new Response('Not found', { status: 404 });
    const url = new URL(req.url);
    return env.COUNT.get(env.COUNT.idFromName(ws[1])).fetch(new Request(`https://count/ws${url.search}`, req));
  }
  if (path !== '/new' || req.method !== 'POST') return new Response('Not found', { status: 404 });
  const raw = await req.text().catch(() => '');
  if (raw.length > 256) return new Response('Too large', { status: 413 });
  let body: { level?: unknown };
  try { body = JSON.parse(raw); } catch { return new Response('Bad request', { status: 400 }); }
  if (!validLevel(body.level)) return new Response('No such level', { status: 404 });
  for (let k = 0; k < 6; k++) {
    const code = randomString(5, CODE_CHARS);
    const r = await env.COUNT.get(env.COUNT.idFromName(code)).fetch('https://count/init', { method: 'POST', body: JSON.stringify({ code, level: body.level }) });
    if (r.ok) return Response.json({ code });
    if (r.status !== 409) return new Response('Error', { status: 500 });
  }
  return new Response('Busy', { status: 503 });
}
