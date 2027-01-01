/**
 * «Викторина вместе» (src/core/quizGame.ts — правила): комната — Durable Object QuizRoom, по одному на код.
 * Ведущий и игроки подключаются по WebSocket (с «засыпанием» — hibernation: пока все думают, объект не тратит время).
 * Ход игры и очки считает только комната; правильный ответ уходит на экраны после вопроса. Через ROOM_TTL комната
 * закрывает соединения и стирает всё — имена игроков нигде не остаются.
 *
 * POST /quiz/new {deck, lang, part, today} → {code, key} (старая страница — без `part`, `n` вопросов из всей колоды);
 * колода берётся с сайта (`SITE_URL/quiz/<lang>/<deck>.json`),
 * а не из запроса — чужие тексты в комнату не попадут. GET /quiz/ws/<CODE>?role=host&key=… | ?role=player&pid=…
 */
import { DurableObject } from 'cloudflare:workers';
import {
  CODE_CHARS,
  GAME_SIZES,
  expired,
  hostCommand,
  hostToday,
  opened,
  join,
  newRoom,
  deckPart,
  nextQuiz,
  pickQuestions,
  answer,
  tick,
  validCode,
  validDeck,
  validDeckId,
  validPart,
  validPid,
  view,
  ROOM_TTL,
  type QuizDeck,
  type Room,
} from '../../src/core/quizGame';

const LANGS = ['ru', 'en', 'de', 'uk'];

export interface QuizEnv {
  SITE_URL?: string;
  QUIZ: DurableObjectNamespace<QuizRoom>;
}

interface Tag {
  role: 'host' | 'player';
  pid?: string;
}

const randomString = (n: number, chars: string) => {
  const b = crypto.getRandomValues(new Uint8Array(n));
  return Array.from(b, (x) => chars[x % chars.length]).join('');
};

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

/** A part of a deck of the site, only the days that have begun at the host's; null — no such deck or part. */
async function fetchPart(env: QuizEnv, lang: string, id: unknown, part: unknown, today: unknown, n?: unknown): Promise<QuizDeck | null> {
  if (!validDeckId(id)) return null;
  const res = await fetch(`${(env.SITE_URL ?? 'https://niflaot.app').replace(/\/$/, '')}/quiz/${LANGS.includes(lang) ? lang : 'ru'}/${id}.json`, { cf: { cacheTtl: 300 } } as RequestInit).catch(() => null);
  const deck = res?.ok ? validDeck(await res.json().catch(() => null)) : null;
  if (!deck) return null;
  const day = hostToday(today, Date.now());
  if (part === undefined) {
    // a page of the site from before the parts: `n` questions of the whole deck
    const all = opened(deck.questions, day).map((q, k) => ({ ...q, k }));
    return all.length ? { ...deck, questions: pickQuestions(all, GAME_SIZES.includes(n as 6) ? (n as number) : 12) } : null;
  }
  if (!validPart(deck.questions.length, part)) return null;
  const p = deckPart(deck, part);
  p.questions = opened(p.questions, day);
  return p.questions.length ? p : null;
}

export class QuizRoom extends DurableObject<QuizEnv> {
  private room?: Room | null;

  private async load(): Promise<Room | null> {
    if (this.room === undefined) this.room = (await this.ctx.storage.get<Room>('room')) ?? null;
    return this.room;
  }

  private async save() {
    if (this.room) await this.ctx.storage.put('room', this.room);
    // the next alarm: the end of the question or the end of the room's life
    const r = this.room;
    if (!r) return;
    const at = r.phase === 'question' ? Math.min(r.deadline, r.created + ROOM_TTL) : r.created + ROOM_TTL;
    if ((await this.ctx.storage.getAlarm()) !== at) await this.ctx.storage.setAlarm(at);
  }

  private broadcast() {
    const r = this.room;
    if (!r) return;
    const now = Date.now();
    for (const ws of this.ctx.getWebSockets()) {
      const tag = ws.deserializeAttachment() as Tag | null;
      try {
        ws.send(JSON.stringify(view(r, now, tag?.role === 'player' ? tag.pid : undefined)));
      } catch {}
    }
  }

  private async wipe() {
    for (const ws of this.ctx.getWebSockets())
      try {
        ws.close(4000, 'room closed');
      } catch {}
    this.room = null;
    await this.ctx.storage.deleteAll();
  }

  async fetch(req: Request): Promise<Response> {
    const url = new URL(req.url);
    const now = Date.now();
    if (url.pathname === '/init' && req.method === 'POST') {
      const r = await this.load();
      if (r && !expired(r, now)) return new Response('busy', { status: 409 });
      if (r) await this.wipe();
      const { code, key, lang, deck, part } = (await req.json()) as { code: string; key: string; lang: string; deck: unknown; part?: number };
      const d = validDeck(deck);
      if (!d) return new Response('bad deck', { status: 400 });
      this.room = newRoom(code, key, lang, d, now, part);
      await this.save();
      return new Response('ok');
    }
    if (url.pathname === '/ws') {
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('websocket only', { status: 426 });
      const r = await this.load();
      if (!r || expired(r, now)) return new Response('no room', { status: 404 });
      const role = url.searchParams.get('role');
      let tag: Tag;
      if (role === 'host' && url.searchParams.get('key') === r.hostKey) tag = { role: 'host' };
      else if (role === 'player' && validPid(url.searchParams.get('pid'))) tag = { role: 'player', pid: url.searchParams.get('pid')! };
      else return new Response('forbidden', { status: 403 });
      const pair = new WebSocketPair();
      this.ctx.acceptWebSocket(pair[1], [tag.role]);
      pair[1].serializeAttachment(tag);
      pair[1].send(JSON.stringify(view(r, now, tag.pid)));
      return new Response(null, { status: 101, webSocket: pair[0] });
    }
    return new Response('not found', { status: 404 });
  }

  async webSocketMessage(ws: WebSocket, msg: string | ArrayBuffer) {
    const r = await this.load();
    if (!r || typeof msg !== 'string' || msg.length > 512) return;
    if (tooFast(ws, Date.now())) return;
    const tag = ws.deserializeAttachment() as Tag | null;
    let m: { t?: string; name?: unknown; i?: unknown; c?: unknown; cmd?: unknown; deck?: unknown; part?: unknown; today?: unknown };
    try {
      m = JSON.parse(msg);
    } catch {
      return;
    }
    const now = Date.now();
    let changed = false;
    if (tag?.role === 'host' && m.t === 'cmd') changed = hostCommand(r, m.cmd, now);
    else if (tag?.role === 'host' && m.t === 'deck' && r.phase === 'final') {
      const d = await fetchPart(this.env, r.lang, m.deck, m.part ?? 1, m.today);
      changed = !!d && nextQuiz(r, d, (m.part as number) ?? 1);
    }
    else if (tag?.role === 'player' && tag.pid) {
      if (m.t === 'hello') {
        const res = join(r, tag.pid, m.name);
        if (res === 'same') { this.broadcast(); return; } // a reconnect: show the room, nothing to save
        if (res !== 'ok') ws.send(JSON.stringify({ error: res }));
        changed = res === 'ok';
      } else if (m.t === 'answer') changed = answer(r, tag.pid, m.i, m.c, now);
    }
    if (!changed) return;
    await this.save();
    this.broadcast();
  }

  async webSocketClose(ws: WebSocket, code: number) {
    try {
      ws.close(code, 'bye');
    } catch {}
  }

  async alarm() {
    const r = await this.load();
    if (!r) return;
    const now = Date.now();
    if (expired(r, now)) return this.wipe();
    if (tick(r, now)) this.broadcast();
    await this.save();
  }
}

/** /quiz/new and /quiz/ws/<CODE> — called from the worker after the origin check. */
export async function quizRoute(req: Request, env: QuizEnv, path: string): Promise<Response> {
  const ws = /^\/ws\/([A-Z0-9]{5})$/.exec(path);
  if (ws) {
    if (!validCode(ws[1])) return new Response('Not found', { status: 404 });
    const url = new URL(req.url);
    return env.QUIZ.get(env.QUIZ.idFromName(ws[1])).fetch(new Request(`https://quiz/ws${url.search}`, req));
  }
  if (path !== '/new' || req.method !== 'POST') return new Response('Not found', { status: 404 });
  const raw = await req.text().catch(() => '');
  if (raw.length > 512) return new Response('Too large', { status: 413 });
  let body: { deck?: unknown; lang?: unknown; n?: unknown; part?: unknown; today?: unknown };
  try {
    body = JSON.parse(raw);
  } catch {
    return new Response('Bad request', { status: 400 });
  }
  const lang = LANGS.includes(body.lang as string) ? (body.lang as string) : 'ru';
  if (!validDeckId(body.deck)) return new Response('Bad deck', { status: 400 });
  const deck = await fetchPart(env, lang, body.deck, body.part, body.today, body.n);
  if (!deck) return new Response('No such deck', { status: 404 });
  const key = randomString(24, 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789');
  for (let k = 0; k < 6; k++) {
    const code = randomString(5, CODE_CHARS);
    const r = await env.QUIZ.get(env.QUIZ.idFromName(code)).fetch('https://quiz/init', {
      method: 'POST',
      body: JSON.stringify({ code, key, lang, deck, part: body.part }),
    });
    if (r.ok) return new Response(JSON.stringify({ code, key }), { headers: { 'Content-Type': 'application/json' } });
    if (r.status !== 409) return new Response('Error', { status: 500 });
  }
  return new Response('Busy', { status: 503 });
}
