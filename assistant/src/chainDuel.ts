/**
 * «Цепочка вдвоём» (src/core/chainDuel.ts — правила): комната — Durable Object ChainRoom, по одному на код, до MAX_SEATS мест,
 * как у «Правды или лжи» (./duel.ts). Цепочка — из списков сайта (src/core/chainLists.ts, собраны в воркер), не из
 * запроса; какая плитка чужая — знает только комната. Через ROOM_TTL комната стирает всё.
 *
 * POST /chain-duel/new {list, part, lang} → {code}. GET /chain-duel/ws/<CODE>?pid=… — WebSocket игрока.
 * Сообщение `{t:'next', list, part, fam?}` — первый за столом после игры выбирает другую цепочку: комната и счёт те же.
 */
import { DurableObject } from 'cloudflare:workers';
import {
  CODE_CHARS,
  again,
  chainDuelView,
  expired,
  join,
  newChainDuel,
  next,
  nextAt,
  pick,
  react,
  ready,
  start,
  tick,
  validCode,
  validLang,
  validList,
  validPid,
  type ChainDuel,
} from '../../src/core/chainDuel';

export interface ChainEnv {
  CHAIN: DurableObjectNamespace<ChainRoom>;
}

const randomString = (n: number, chars: string) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (x) => chars[x % chars.length]).join('');

/** a socket that sends more than 30 messages in 3 s (tiles are tapped fast) is a script, not a person — closed (as the quiz and the dreidel) */
const socketRate = new WeakMap<WebSocket, number[]>();
function tooFast(ws: WebSocket, now: number): boolean {
  const times = (socketRate.get(ws) ?? []).filter((t) => now - t < 3000);
  times.push(now);
  socketRate.set(ws, times);
  if (times.length <= 30) return false;
  try { ws.close(4008, 'too many messages'); } catch {}
  return true;
}

export class ChainRoom extends DurableObject<ChainEnv> {
  private duel?: ChainDuel | null;

  private async load(): Promise<ChainDuel | null> {
    if (this.duel === undefined) this.duel = (await this.ctx.storage.get<ChainDuel>('duel')) ?? null;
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
      try { ws.send(JSON.stringify(chainDuelView(d, now, pid ?? undefined))); } catch {}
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
      const { code, lang, list, part, fam } = (await req.json()) as { code: string; lang: unknown; list: unknown; part: unknown; fam?: unknown };
      if (!validList(list, part, fam) || !validLang(lang)) return new Response('bad chain', { status: 400 });
      this.duel = newChainDuel(code, lang, list as string, part as number, now, Math.random, false, typeof fam === 'string' ? fam : undefined);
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
      pair[1].send(JSON.stringify(chainDuelView(d, now, pid)));
      return new Response(null, { status: 101, webSocket: pair[0] });
    }
    return new Response('not found', { status: 404 });
  }

  async webSocketMessage(ws: WebSocket, msg: string | ArrayBuffer) {
    const d = await this.load();
    if (!d || typeof msg !== 'string' || msg.length > 4400) return;
    const now = Date.now();
    if (tooFast(ws, now)) return;
    const pid = ws.deserializeAttachment() as string | null;
    if (!pid) return;
    let m: { t?: string; name?: unknown; k?: unknown; e?: unknown; list?: unknown; part?: unknown; fam?: unknown };
    try { m = JSON.parse(msg); } catch { return; }
    let changed = false;
    if (m.t === 'hello') {
      const res = join(d, pid, m.name, now);
      if (res === 'same') return this.broadcast();
      if (res !== 'ok') ws.send(JSON.stringify({ error: res }));
      changed = res === 'ok';
    } else if (m.t === 'start') changed = start(d, pid, now);
    else if (m.t === 'pick') changed = !!pick(d, pid, m.k, now);
    else if (m.t === 'ready') changed = ready(d, pid, now);
    else if (m.t === 'again') changed = again(d, pid, now);
    // «Продолжить»: the host picks another chain — the same room, the room score is kept
    else if (m.t === 'next') changed = next(d, pid, m.list, m.part, m.fam);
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

/** /chain-duel/new and /chain-duel/ws/<CODE> — called from the worker after the origin check and the rate limit. */
export async function chainRoute(req: Request, env: ChainEnv, path: string): Promise<Response> {
  const ws = /^\/ws\/([A-Z0-9]{5})$/.exec(path);
  if (ws) {
    if (!validCode(ws[1])) return new Response('Not found', { status: 404 });
    const url = new URL(req.url);
    return env.CHAIN.get(env.CHAIN.idFromName(ws[1])).fetch(new Request(`https://chain/ws${url.search}`, req));
  }
  if (path !== '/new' || req.method !== 'POST') return new Response('Not found', { status: 404 });
  const raw = await req.text().catch(() => '');
  if (raw.length > 4400) return new Response('Too large', { status: 413 });
  let body: { list?: unknown; part?: unknown; lang?: unknown; fam?: unknown };
  try { body = JSON.parse(raw); } catch { return new Response('Bad request', { status: 400 }); }
  const lang = validLang(body.lang) ? body.lang : 'ru';
  if (!validList(body.list, body.part, body.fam)) return new Response('No such chain', { status: 404 });
  for (let k = 0; k < 6; k++) {
    const code = randomString(5, CODE_CHARS);
    const r = await env.CHAIN.get(env.CHAIN.idFromName(code)).fetch('https://chain/init', { method: 'POST', body: JSON.stringify({ code, lang, list: body.list, part: body.part, fam: body.fam }) });
    if (r.ok) return Response.json({ code });
    if (r.status !== 409) return new Response('Error', { status: 500 });
  }
  return new Response('Busy', { status: 503 });
}
