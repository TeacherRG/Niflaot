/**
 * «Правда или ложь» вдвоём (src/core/duel.ts — правила): комната — Durable Object DuelRoom, по одному на код, до MAX_SEATS мест; начинает первый.
 * Оба игрока подключаются по WebSocket (hibernation); что правда — знает только комната и открывает после ответов.
 * Через ROOM_TTL комната закрывает соединения и стирает всё — имена нигде не остаются.
 *
 * POST /duel/new {deck, lang, today} → {code}: колода — с сайта (`SITE_URL/quiz/<lang>/<deck>.json`, колоды «Викторины
 * вместе»), не из запроса. GET /duel/ws/<CODE>?pid=… — WebSocket игрока.
 */
import { DurableObject } from 'cloudflare:workers';
import {
  CODE_CHARS,
  again,
  answer,
  duelView,
  expired,
  hostToday,
  join,
  newDuel,
  nextAt,
  canGoOn,
  nextDeck,
  opened,
  react,
  ready,
  start,
  tick,
  validCode,
  validDeck,
  validDeckId,
  validPid,
  type Duel,
} from '../../src/core/duel';

const LANGS = ['ru', 'en', 'de', 'uk'];

export interface DuelEnv {
  SITE_URL?: string;
  DUEL: DurableObjectNamespace<DuelRoom>;
}

const randomString = (n: number, chars: string) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (x) => chars[x % chars.length]).join('');

/** a socket that sends more than 12 messages in 3 s is a script, not a person — closed (as the quiz and the dreidel) */
const socketRate = new WeakMap<WebSocket, number[]>();
function tooFast(ws: WebSocket, now: number): boolean {
  const times = (socketRate.get(ws) ?? []).filter((t) => now - t < 3000);
  times.push(now);
  socketRate.set(ws, times);
  if (times.length <= 12) return false;
  try { ws.close(4008, 'too many messages'); } catch {}
  return true;
}

export class DuelRoom extends DurableObject<DuelEnv> {
  private duel?: Duel | null;

  private async load(): Promise<Duel | null> {
    if (this.duel === undefined) this.duel = (await this.ctx.storage.get<Duel>('duel')) ?? null;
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
      try { ws.send(JSON.stringify(duelView(d, now, pid ?? undefined))); } catch {}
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
      const { code, lang, deck } = (await req.json()) as { code: string; lang: string; deck: unknown };
      const v = validDeck(deck);
      if (!v) return new Response('bad deck', { status: 400 });
      this.duel = newDuel(code, lang, v, now);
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
      pair[1].send(JSON.stringify(duelView(d, now, pid)));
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
    let m: { t?: string; name?: unknown; i?: unknown; v?: unknown; e?: unknown; deck?: unknown; today?: unknown };
    try { m = JSON.parse(msg); } catch { return; }
    let changed = false;
    if (m.t === 'hello') {
      const res = join(d, pid, m.name, now);
      if (res === 'same') return this.broadcast();
      if (res !== 'ok') ws.send(JSON.stringify({ error: res }));
      changed = res === 'ok';
    } else if (m.t === 'start') changed = start(d, pid, now);
    else if (m.t === 'answer') changed = answer(d, pid, m.i, m.v, now);
    else if (m.t === 'next') changed = ready(d, pid, m.i, now);
    else if (m.t === 'again') changed = again(d, pid, now);
    else if (m.t === 'deck') {
      // «Продолжить»: the host picks another theme — the same room, the room score is kept; the deck — from the site
      if (!canGoOn(d, pid)) return;
      const deck = await fetchDeck(this.env, d.lang, m.deck, m.today);
      changed = !!deck && nextDeck(d, pid, deck);
    }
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

/** The deck of the site in the room's language: checked, only the questions already opened for the host's day; from 4 questions. */
async function fetchDeck(env: { SITE_URL?: string }, lang: string, id: unknown, today: unknown) {
  if (!validDeckId(id)) return null;
  const res = await fetch(`${(env.SITE_URL ?? 'https://niflaot.app').replace(/\/$/, '')}/quiz/${LANGS.includes(lang) ? lang : 'ru'}/${id}.json`, { cf: { cacheTtl: 300 } } as RequestInit).catch(() => null);
  const deck = res?.ok ? validDeck(await res.json().catch(() => null)) : null;
  if (deck) deck.questions = opened(deck.questions, hostToday(today, Date.now()));
  return deck && deck.questions.length >= 4 ? deck : null;
}

/** /duel/new and /duel/ws/<CODE> — called from the worker after the origin check and the rate limit. */
export async function duelRoute(req: Request, env: DuelEnv, path: string): Promise<Response> {
  const ws = /^\/ws\/([A-Z0-9]{5})$/.exec(path);
  if (ws) {
    if (!validCode(ws[1])) return new Response('Not found', { status: 404 });
    const url = new URL(req.url);
    return env.DUEL.get(env.DUEL.idFromName(ws[1])).fetch(new Request(`https://duel/ws${url.search}`, req));
  }
  if (path !== '/new' || req.method !== 'POST') return new Response('Not found', { status: 404 });
  const raw = await req.text().catch(() => '');
  if (raw.length > 512) return new Response('Too large', { status: 413 });
  let body: { deck?: unknown; lang?: unknown; today?: unknown };
  try { body = JSON.parse(raw); } catch { return new Response('Bad request', { status: 400 }); }
  const lang = LANGS.includes(body.lang as string) ? (body.lang as string) : 'ru';
  if (!validDeckId(body.deck)) return new Response('Bad deck', { status: 400 });
  const deck = await fetchDeck(env, lang, body.deck, body.today);
  if (!deck) return new Response('No such deck', { status: 404 });
  for (let k = 0; k < 6; k++) {
    const code = randomString(5, CODE_CHARS);
    const r = await env.DUEL.get(env.DUEL.idFromName(code)).fetch('https://duel/init', { method: 'POST', body: JSON.stringify({ code, lang, deck }) });
    if (r.ok) return Response.json({ code });
    if (r.status !== 409) return new Response('Error', { status: 500 });
  }
  return new Response('Busy', { status: 503 });
}
