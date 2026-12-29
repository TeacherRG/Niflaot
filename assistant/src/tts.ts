/**
 * «Слушать» — the lessons and the passages of the day read aloud by a male voice of Gemini TTS (secret GEMINI_API_KEY).
 * Written anew 02.12.2026 (the owner: «не работает — удали модули озвучки и напиши заново»).
 *
 *   GET /tts/<lang>/<slug>/<hash>.wav — one part of a lesson (`SITE_URL/tts/<lang>/<slug>.json`, scripts/prerender.ts)
 *   or of a passage of the day (`<slug>` = `neviim-<date>` / `ketuvim-<date>`, built from `SITE_URL/tanakh/<date>.json`
 *   by src/core/tanakhNarration.ts — the same code as the page). The text never comes from the request: nobody can make
 *   the worker speak (and pay for) other texts, and a changed text has a new hash. One exception: «🔊 Прослушать страницу»
 *   (`POST /tts/<lang>/page`, slug `page`) — the page sends its own text, from the site's Origin, through the rate limit and
 *   with a daily budget of its own (PAGE_DAILY).
 *
 * Three pieces:
 *  - `ttsRoute` — the address, the site's Origin and our rate limit for a new recording, the answer to the browser;
 *  - `Narrator` (Durable Object, one per lesson and language) — keeps the recordings (SQLite) and makes a missing one
 *    once, however many listeners ask at the same moment;
 *  - `GeminiGate` (one Durable Object in Western Europe — Gemini refuses some countries) — the only place that talks to
 *    Gemini: chooses the model, knows which model's daily limit is spent (and does not spend a request to learn it again),
 *    waits out a per-minute limit, keeps the Hebrew cards of «Святой язык» inside their own daily budget.
 *
 * What the measurements said (02.12.2026, .github/workflows/tts-diag.yml):
 *  - the daily limit is per model — `gemini-3.1-flash-tts-preview` has 100 requests a day even on the paid plan, and
 *    the old worker spent up to 9 requests on one part (3 pieces × 3 takes);
 *  - `gemini-3.8-flash-tts` (stable) reads a whole part (930 letters, 73 s) with 1 dropout — clean, so a part is ONE
 *    request again; pieces only when a take comes back broken;
 *  - the 3.8 models answer a WAV file (`audio/wav`), the older ones raw 16-bit PCM (`audio/L16;rate=24000`): both are read.
 */
import { DurableObject } from 'cloudflare:workers';
import { parseTanakhSlug, tanakhLang, tanakhNarration, type SpokenDay } from '../../src/core/tanakhNarration';
import { declick, dropouts, forVoice, healDropouts, MAX_DROPOUTS, MAX_PART, narrowBand, partHash, takesOf } from '../../src/core/speech';

export interface TtsEnv {
  SITE_URL?: string;
  GEMINI_API_KEY?: string;
  /** the first model to ask; the rest of MODELS follow when its daily limit is spent */
  TTS_MODEL?: string;
  /** a prebuilt voice of Gemini TTS; Charon — a calm, clear male voice */
  TTS_VOICE?: string;
  /** Gemini requests a day for the Hebrew cards of «Святой язык» (default HE_DAILY) */
  TTS_HE_DAILY?: string;
  /** Gemini requests a day for «🔊 Прослушать страницу» (any page of the site; default PAGE_DAILY) */
  TTS_PAGE_DAILY?: string;
  /** tests only (scripts/check-tts.ts): a local stand-in for Gemini's API */
  GEMINI_BASE?: string;
  NARRATOR: DurableObjectNamespace<Narrator>;
  GATE: DurableObjectNamespace<GeminiGate>;
}

/**
 * The models in the order they are asked. Each has its own daily limit, so when one is spent the next one records.
 * Only models whose sound is clean: the 2.5 models clicked every few words (25.10.2026), gemini-3.1-flash-tts-preview —
 * clicks too (06.12.2026: the one part of six that clicked was its; see `narrowBand`), and so does gemini-3.8-flash-lite-tts
 * (29.12.2026: «первая часть без щелчков, а вторая — немножко другой голос и щелчки»: the main model's daily limit was spent after
 * the first part, the lite one recorded the rest, band-limited like 3.1). None of them is ever used: when the day's limit of the
 * main model is spent, «Слушать» says when the part will be recorded — a crackling part would be kept for good.
 */
const MODELS = ['gemini-3.8-flash-tts'];
const DEFAULT_VOICE = 'Charon';
const MAX_TEXT = 4000;
/** a value of SQLite storage is at most 2 MB: a file is kept in pieces of 1 MB */
const CHUNK = 1024 * 1024;
/** Gemini requests a day for the Hebrew cards (each new card — a request); beyond it the page uses the browser's voice */
const HE_DAILY = 40;
/**
 * «🔊 Прослушать страницу» (owner, 21.12.2026: «кнопка прослушать на любой странице»): the page's own text, sent by the page
 * (`POST /tts/<lang>/page`), so it is the one place where the text comes from a request. Its recordings are kept like any
 * other (the next listener of the same text hears it at once), but new ones have a daily budget of their own — they
 * never eat the lessons' limit — and a request carries at most PAGE_PARTS parts.
 */
const PAGE_DAILY = 150;
const PAGE_PARTS = 60;
/** texts kept for the page recordings (oldest dropped beyond it) */
const PAGE_TEXTS = 20000;
/** a take with at most this many dropouts is taken at once (a clean take has 0–2) */
const CLEAN = 2;
/** a per-minute limit: wait at most this long, this many times, before answering «busy» */
const MINUTE_WAIT = 65;
const MINUTE_TRIES = 3;

/**
 * No instruction is sent with the text — only the text itself. «Прочитай вслух по-русски, спокойно и тепло:» before it was
 * meant for the model, but gemini-3.8-flash-tts read it aloud at the start of every part (owner, 02.12.2026). Changing
 * what is sent, or the voice, records everything anew (`VERSION` / `VERSION_OF` is in the key).
 *
 * The language is named in the request itself — `speechConfig.languageCode` — and never left to the model's guess: that
 * instruction was also the only thing that told the model the language, and without it Russian parts came out read as
 * Ukrainian (owner, 05.12.2026: «озвучка Теґилим заговорила на украинском, хотя во всех настройках русский»). Hebrew is
 * left to the model, as before: its script cannot be taken for a neighbour's. See also `forVoice` (src/core/speech.ts).
 */
const LANGUAGE: Record<string, string> = { ru: 'ru-RU', en: 'en-US', de: 'de-DE', uk: 'uk-UA' };
/**
 * 6: the key no longer names the model — a part recorded by any model of MODELS is kept (02.12.2026);
 * 7: the text alone, without the spoken instruction — the version-6 recordings begin with it, so they are recorded anew;
 * 8, Russian only: the language named in the request, «ґ» sent as «г» (05.12.2026) — a Russian version-7 recording may be
 *    read as Ukrainian, so those (02–05.12.2026) are recorded anew; the earlier ones (LEGACY_KEY, made with the language
 *    named) are kept. The other languages stay at 7: what is heard there did not change, and recording them anew would
 *    only spend Gemini's daily limits (the Hebrew cards of «Святой язык» have 40 requests a day).
 * 9, all languages: our own softening (`healDropouts`) carved bits of exact silence into the tails of the words, and
 *    the stored files carry them (09.12.2026, see there) — every part is recorded anew, softened only at real dropouts.
 */
const VERSION = 9;
const VERSION_OF: Record<string, number> = {};
/** the recordings made before 02.12.2026 (key with the model, version 5) are clean and still served */
const LEGACY_KEY = (hash: string, voice: string) => `${hash}-${voice}-gemini-3.1-flash-tts-preview-s5`;
/** the pause between joined pieces, seconds, and the fade at a cut edge (a cut on a non-zero sample clicks) */
const JOIN_PAUSE = 0.35;
const EDGE_FADE = 0.008;

interface Part {
  h: string;
  text: string;
}

/** Gemini's limit is spent: `day` — until `retry` seconds (its daily reset), `minute` — try again in a minute */
class Quota extends Error {
  constructor(
    readonly kind: 'day' | 'minute',
    readonly retry: number,
    reason: string,
  ) {
    super(reason);
  }
}
class NotFound extends Error {}

/* ───────────────────────────── the route ───────────────────────────── */

export async function ttsRoute(
  req: Request,
  env: TtsEnv,
  path: string,
  headers: Record<string, string>,
  mayGenerate: () => Promise<boolean>,
): Promise<Response> {
  const page = path.match(/^\/(ru|en|de|he)\/page$/);
  if (page) return pageTexts(req, env, page[1], headers, mayGenerate);
  const m = path.match(/^\/(ru|en|de|uk|he)\/([a-z0-9-]{1,64})\/([0-9a-f]{16})\.(wav|mp3)$/);
  if (!m) return new Response('Not found', { status: 404, headers });
  if (req.method !== 'GET') return new Response('Method not allowed', { status: 405, headers: { ...headers, Allow: 'GET' } });
  if (!env.GEMINI_API_KEY) return new Response('off', { status: 503, headers });
  const h = { ...headers, 'Access-Control-Expose-Headers': 'Retry-After, X-Quota, X-Error' };
  const [, lang, slug, hash] = m;
  const stub = env.NARRATOR.get(env.NARRATOR.idFromName(`${lang}/${slug}`));
  const ask = (gen: boolean) => stub.fetch(`https://narrator/${lang}/${slug}/${hash}${gen ? '?gen=1' : ''}`);
  let r = await ask(false);
  // not recorded yet: a recording costs money — only from the site's pages and through our rate limit
  if (r.status === 404 && (await r.text()) === 'missing') {
    if (!(await mayGenerate())) return new Response('busy', { status: 429, headers: { ...h, 'Retry-After': '60', 'Cache-Control': 'no-store' } });
    r = await ask(true);
  }
  if (!r.ok) {
    const pass: Record<string, string> = {};
    for (const k of ['Retry-After', 'X-Quota', 'X-Error']) {
      const v = r.headers.get(k);
      if (v) pass[k] = v;
    }
    return new Response(r.body, { status: r.status, headers: { ...h, ...pass, 'Cache-Control': 'no-store' } });
  }
  return new Response(r.body, {
    headers: {
      ...h,
      'Content-Type': 'audio/wav',
      'Content-Length': r.headers.get('Content-Length') ?? '',
      // a part's address has the hash of its text: the file never changes
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}

/** `POST /tts/<lang>/page {parts: string[]}` → `{h: string[]}`: the page's parts are kept, their addresses returned */
async function pageTexts(req: Request, env: TtsEnv, lang: string, headers: Record<string, string>, mayGenerate: () => Promise<boolean>): Promise<Response> {
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...headers, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: { ...headers, Allow: 'POST' } });
  if (!env.GEMINI_API_KEY) return new Response('off', { status: 503, headers });
  const body = await req.json<{ parts?: unknown }>().catch(() => null);
  const parts = body?.parts;
  if (!Array.isArray(parts) || !parts.length || parts.length > PAGE_PARTS || !parts.every((p) => typeof p === 'string' && p.trim() && p.length <= MAX_PART))
    return json({ error: 'bad parts' }, 400);
  if (!(await mayGenerate())) return new Response('busy', { status: 429, headers: { ...headers, 'Retry-After': '60', 'Cache-Control': 'no-store' } });
  const stub = env.NARRATOR.get(env.NARRATOR.idFromName(`${lang}/page`));
  const r = await stub.fetch(`https://narrator/${lang}/page/add`, { method: 'POST', body: JSON.stringify({ parts }) });
  return json(await r.json(), r.status);
}

/* ───────────────────────────── the recordings ───────────────────────────── */

/** The recordings of one lesson in one language. A part is recorded once, however many listeners wait for it. */
export class Narrator extends DurableObject<TtsEnv> {
  private sql = this.ctx.storage.sql;
  private pending = new Map<string, Promise<Uint8Array>>();

  constructor(ctx: DurableObjectState, env: TtsEnv) {
    super(ctx, env);
    this.sql.exec('CREATE TABLE IF NOT EXISTS audio (key TEXT NOT NULL, n INTEGER NOT NULL, data BLOB NOT NULL, PRIMARY KEY (key, n))');
    // recordings whose dropouts were counted once: a stored file is not checked on every request
    this.sql.exec('CREATE TABLE IF NOT EXISTS checked (key TEXT PRIMARY KEY)');
    // recordings known not to be gemini-3.1-flash-tts-preview's (recorded after it was dropped, or checked by `narrowBand`)
    this.sql.exec('CREATE TABLE IF NOT EXISTS wide (key TEXT PRIMARY KEY)');
    // the same, checked again with the bound that also catches gemini-3.8-flash-lite-tts (29.12.2026): every stored file once more
    this.sql.exec('CREATE TABLE IF NOT EXISTS full (key TEXT PRIMARY KEY)');
    // recordings whose mouth clicks were taken out (`declick`): a file stored before 10.12.2026 is cleaned once and saved back
    this.sql.exec('CREATE TABLE IF NOT EXISTS clean (key TEXT PRIMARY KEY)');
    // «Прослушать страницу» (only in the object `<lang>/page`): the texts the pages sent, by their address
    this.sql.exec('CREATE TABLE IF NOT EXISTS texts (h TEXT PRIMARY KEY, text TEXT NOT NULL, at INTEGER NOT NULL)');
  }

  private load(key: string): Uint8Array | null {
    const rows = this.sql.exec<{ data: ArrayBuffer }>('SELECT data FROM audio WHERE key = ? ORDER BY n', key).toArray();
    if (!rows.length) return null;
    const out = new Uint8Array(rows.reduce((s, r) => s + r.data.byteLength, 0));
    let o = 0;
    for (const r of rows) out.set(new Uint8Array(r.data), o), (o += r.data.byteLength);
    return out;
  }

  private save(key: string, file: Uint8Array) {
    this.ctx.storage.transactionSync(() => {
      this.sql.exec('DELETE FROM audio WHERE key = ?', key);
      for (let n = 0; n * CHUNK < file.length; n++) this.sql.exec('INSERT INTO audio (key, n, data) VALUES (?, ?, ?)', key, n, file.slice(n * CHUNK, (n + 1) * CHUNK));
      this.sql.exec('INSERT OR REPLACE INTO checked (key) VALUES (?)', key);
      this.sql.exec('INSERT OR REPLACE INTO wide (key) VALUES (?)', key);
      this.sql.exec('INSERT OR REPLACE INTO full (key) VALUES (?)', key);
      this.sql.exec('INSERT OR REPLACE INTO clean (key) VALUES (?)', key);
    });
  }

  /**
   * A file stored before the clicks were taken out (10.12.2026): cleaned once and saved back in its place — no new
   * request to Gemini, so no daily limit is spent; the next listener gets the clean file from storage.
   */
  private cleaned(key: string, file: Uint8Array): Uint8Array {
    if (this.sql.exec('SELECT 1 FROM clean WHERE key = ?', key).toArray().length) return file;
    const [pcm, rate] = readWav(file);
    const out = pack(declick(pcm, rate), rate);
    this.ctx.storage.transactionSync(() => {
      this.sql.exec('DELETE FROM audio WHERE key = ?', key);
      for (let n = 0; n * CHUNK < out.length; n++) this.sql.exec('INSERT INTO audio (key, n, data) VALUES (?, ?, ?)', key, n, out.slice(n * CHUNK, (n + 1) * CHUNK));
      this.sql.exec('INSERT OR REPLACE INTO clean (key) VALUES (?)', key);
    });
    return out;
  }

  /** a stored recording, or null; one saved by an old worker without the check is checked once and dropped if broken */
  private stored(key: string): Uint8Array | null {
    const file = this.load(key);
    if (!file) return null;
    // recorded by gemini-3.1-flash-tts-preview or gemini-3.8-flash-lite-tts (they click): dropped once, recorded anew by the main model
    if (!this.sql.exec('SELECT 1 FROM full WHERE key = ?', key).toArray().length) {
      if (narrowBand(...readWav(file))) {
        console.error('tts', key, 'stored file is band-limited (not the main model) — recorded again');
        this.sql.exec('DELETE FROM audio WHERE key = ?', key);
        this.sql.exec('DELETE FROM checked WHERE key = ?', key);
        this.sql.exec('DELETE FROM clean WHERE key = ?', key);
        return null;
      }
      this.sql.exec('INSERT OR REPLACE INTO full (key) VALUES (?)', key);
    }
    if (this.sql.exec('SELECT 1 FROM checked WHERE key = ?', key).toArray().length) return this.cleaned(key, file);
    const holes = dropouts(...readWav(file));
    if (holes > MAX_DROPOUTS) {
      console.error('tts', key, 'stored file has', holes, 'dropouts — recorded again');
      this.sql.exec('DELETE FROM audio WHERE key = ?', key);
      return null;
    }
    this.sql.exec('INSERT OR REPLACE INTO checked (key) VALUES (?)', key);
    return this.cleaned(key, file);
  }

  async fetch(req: Request): Promise<Response> {
    const url = new URL(req.url);
    const [, lang, slug, hash] = url.pathname.split('/');
    if (slug === 'page' && hash === 'add' && req.method === 'POST') {
      const { parts } = await req.json<{ parts: string[] }>();
      const now = Date.now();
      const hs: string[] = [];
      for (const text of parts) {
        const h = await partHash(lang, text);
        this.sql.exec('INSERT OR REPLACE INTO texts (h, text, at) VALUES (?, ?, ?)', h, text, now);
        hs.push(h);
      }
      const n = this.sql.exec<{ n: number }>('SELECT COUNT(*) AS n FROM texts').one().n;
      if (n > PAGE_TEXTS) this.sql.exec('DELETE FROM texts WHERE h IN (SELECT h FROM texts ORDER BY at LIMIT ?)', n - PAGE_TEXTS);
      return new Response(JSON.stringify({ h: hs }), { headers: { 'Content-Type': 'application/json' } });
    }
    const voice = this.env.TTS_VOICE || DEFAULT_VOICE;
    const key = `${hash}-${voice}-s${VERSION_OF[lang] ?? VERSION}`;
    const send = (file: Uint8Array) => new Response(file, { headers: { 'Content-Length': String(file.length) } });
    // a stored file goes out as it was saved — softened once, when it was recorded. It used to be softened again on the
    // way out, and the first listener (once) and the next ones (twice) heard different sounds; each pass carved more
    // silence into the speech (09.12.2026, see healDropouts). One file, one sound, for everyone.
    const serve = send;
    const ready = this.stored(key) ?? this.stored(LEGACY_KEY(hash, voice));
    if (ready) return serve(ready);
    if (url.searchParams.get('gen') !== '1') return new Response('missing', { status: 404 });

    let job = this.pending.get(key);
    if (!job) {
      job = this.record(lang, slug, hash, voice).then((file) => (this.save(key, file), file));
      this.pending.set(key, job);
      job.finally(() => this.pending.delete(key)).catch(() => {});
    }
    try {
      return serve(await job);
    } catch (e) {
      if (e instanceof NotFound) return new Response('Not found', { status: 404 });
      if (e instanceof Quota)
        // body «quota» (the day) / «busy» (a minute): src/core/listen.ts and scripts/tts-prerecord.ts read it
        return new Response(e.kind === 'day' ? 'quota' : 'busy', { status: 503, headers: { 'Retry-After': String(e.retry), 'X-Quota': ascii(e.message) } });
      console.error('tts', slug, hash, e);
      return new Response('failed', { status: 502, headers: { 'X-Error': ascii(e instanceof Error ? e.message : String(e)) } });
    }
  }

  /** the part's text from the site (never from the request) */
  private async text(lang: string, slug: string, hash: string): Promise<string> {
    const site = (this.env.SITE_URL ?? 'https://niflaot.app').replace(/\/$/, '');
    const json = <T>(path: string) =>
      fetch(`${site}${path}`)
        .then((r) => (r.ok ? r.json<T>() : null))
        .catch(() => null);
    if (slug === 'page') {
      const row = this.sql.exec<{ text: string }>('SELECT text FROM texts WHERE h = ?', hash).toArray()[0];
      if (!row) throw new NotFound();
      return row.text;
    }
    const day = parseTanakhSlug(slug);
    let parts: Part[] | undefined;
    if (day) {
      const content = await json<SpokenDay>(`/tanakh/${day.date}.json`);
      // only in the language the page reads the day in (an untranslated day — English)
      // the Hebrew verses (`he`), or the translation in the language the page reads the day in (an untranslated day — English)
      const n =
        content && (lang === 'he' || tanakhLang(content, lang) === lang) ? await tanakhNarration(content, day.section, lang as 'ru' | 'en' | 'de' | 'he') : null;
      parts = n?.parts;
    } else parts = (await json<{ parts?: Part[] }>(`/tts/${lang}/${slug}.json`))?.parts;
    const part = parts?.find((p) => p.h === hash);
    if (!part || typeof part.text !== 'string' || !part.text.trim() || part.text.length > MAX_TEXT) throw new NotFound();
    return part.text;
  }

  /**
   * One request for the whole part; a second take only when the first has dropouts; and only if both are broken —
   * the part in pieces of ≈ 35 s (what helped the old models), one take each. Usually: one request.
   */
  private async record(lang: string, slug: string, hash: string, voice: string): Promise<Uint8Array> {
    const text = await this.text(lang, slug, hash);
    const what = `${lang}/${slug} ${hash}`;
    let best: Pcm | null = null;
    for (let take = 1; take <= 2; take++) {
      const p = await this.speak(lang, text, voice, slug);
      const holes = dropouts(p.pcm, p.rate);
      if (holes <= CLEAN) return wav([p]);
      console.error('tts', what, 'take', take, 'dropouts', holes);
      if (!best || holes < dropouts(best.pcm, best.rate)) best = p;
    }
    if (best && dropouts(best.pcm, best.rate) <= MAX_DROPOUTS) return wav([best]);
    const pieces: Pcm[] = [];
    for (const t of takesOf(text)) pieces.push(await this.speak(lang, t, voice, slug));
    return wav(pieces);
  }

  private async speak(lang: string, text: string, voice: string, slug: string): Promise<Pcm> {
    const gate = this.env.GATE.get(this.env.GATE.idFromName('weur'), { locationHint: 'weur' });
    const r = await gate.fetch('https://gate/speak', { method: 'POST', body: JSON.stringify({ lang, text, voice, cards: lang === 'he' && slug.startsWith('lashon'), page: slug === 'page' }) });
    if (r.ok) return { pcm: new Int16Array(await r.arrayBuffer()), rate: Number(r.headers.get('X-Rate')) || 24000 };
    const e = await r.json<{ quota?: 'day' | 'minute'; retry?: number; reason?: string; error?: string }>().catch(() => ({}) as { error?: string });
    if ('quota' in e && e.quota) throw new Quota(e.quota, e.retry ?? 60, e.reason ?? 'quota');
    throw new Error(e.error ?? `gate ${r.status}`);
  }
}

/* ───────────────────────────── Gemini ───────────────────────────── */

/**
 * The only door to Gemini (one object, in Western Europe). Remembers in storage which model's daily limit is spent
 * until its reset, so a spent model costs no request; counts the Hebrew cards' requests of the day.
 */
export class GeminiGate extends DurableObject<TtsEnv> {
  async fetch(req: Request): Promise<Response> {
    const { lang, text, voice, cards, page } = await req.json<{ lang: string; text: string; voice: string; cards?: boolean; page?: boolean }>();
    const json = (body: unknown, status: number) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
    const store = this.ctx.storage;
    const now = Date.now();

    // the Hebrew cards of «Святой язык» (slugs `lashon-…`) have a daily budget of their own (the Hebrew of a passage or of «Святое чтение» — not)
    if (lang === 'he' && cards !== false) {
      const key = `he:${new Date(now).toISOString().slice(0, 10)}`;
      const used = (await store.get<number>(key)) ?? 0;
      if (used >= Number(this.env.TTS_HE_DAILY ?? HE_DAILY)) return json({ quota: 'day', retry: secondsToUtcMidnight(now), reason: 'he budget' }, 503);
      await store.put(key, used + 1);
    }

    // «Прослушать страницу» — its own daily budget, apart from the lessons and passages
    if (page) {
      const key = `page:${new Date(now).toISOString().slice(0, 10)}`;
      const used = (await store.get<number>(key)) ?? 0;
      if (used >= Number(this.env.TTS_PAGE_DAILY ?? PAGE_DAILY)) return json({ quota: 'day', retry: secondsToUtcMidnight(now), reason: 'page budget' }, 503);
      await store.put(key, used + 1);
    }

    const first = this.env.TTS_MODEL;
    const models = [...new Set([...(first ? [first] : []), ...MODELS])];
    let soonest = Infinity;
    const reasons: string[] = [];
    for (const model of models) {
      const spent = (await store.get<number>(`spent:${model}`)) ?? 0;
      if (spent > now) {
        soonest = Math.min(soonest, spent);
        continue;
      }
      let minuteWaits = 0;
      // the language of the part; a model that refused the code is asked without it for a day (it then detects the language itself)
      let pin = ((await store.get<number>(`nolang:${model}`)) ?? 0) > now ? undefined : LANGUAGE[lang];
      let refused = false;
      for (let attempt = 0; attempt < 2; attempt++) {
        const r = await fetch(`${this.env.GEMINI_BASE || 'https://generativelanguage.googleapis.com'}/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': this.env.GEMINI_API_KEY! },
          body: JSON.stringify({
            contents: [{ parts: [{ text: forVoice(lang, text) }] }],
            generationConfig: {
              responseModalities: ['AUDIO'],
              speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } }, ...(pin ? { languageCode: pin } : {}) },
            },
          }),
        });
        if (r.status === 400 && pin) {
          // «Слушать» must not stop because a model does not take the code: once more without it
          console.error('tts gate', model, 'refused languageCode', pin, (await r.text()).slice(0, 300));
          pin = undefined;
          refused = true;
          attempt--;
          continue;
        }
        if (r.status === 429) {
          const q = quotaOf(await r.text());
          if (q.daily) {
            // spent for today: remember until its reset — the next listener does not pay a request to learn it
            const until = now + (q.retry ?? secondsToPacificMidnight(now)) * 1000;
            await store.put(`spent:${model}`, until);
            soonest = Math.min(soonest, until);
            reasons.push(`${model}: ${q.reason}`);
            console.error('tts gate', model, 'daily limit', q.reason);
            break;
          }
          // a per-minute limit passes: wait and ask again
          if (++minuteWaits <= MINUTE_TRIES && (q.retry ?? 20) <= MINUTE_WAIT) {
            await new Promise((res) => setTimeout(res, ((q.retry ?? 20) + 1) * 1000));
            attempt--;
            continue;
          }
          return json({ quota: 'minute', retry: 60, reason: `${model}: ${q.reason}` }, 503);
        }
        if (r.status === 404) {
          // the key does not know this model (renamed / withdrawn): skip it for a day
          await store.put(`spent:${model}`, now + 86400_000);
          reasons.push(`${model}: 404`);
          break;
        }
        if (!r.ok) {
          const body = (await r.text()).slice(0, 300);
          console.error('tts gate', model, r.status, body);
          if (attempt === 0 && r.status >= 500) continue;
          return json({ error: `gemini ${model} ${r.status}: ${body}` }, 502);
        }
        const out = await r.json<{ candidates?: { finishReason?: string; content?: { parts?: { inlineData?: { mimeType?: string; data?: string } }[] } }[] }>();
        const audio = (out.candidates?.[0]?.content?.parts ?? []).map((p) => p.inlineData).filter((d): d is { mimeType?: string; data: string } => !!d?.data);
        if (!audio.length) {
          // the model's stream broke off (finishReason OTHER / SAFETY): once more on the same model
          console.error('tts gate', model, 'no audio', out.candidates?.[0]?.finishReason);
          if (attempt === 0) continue;
          // twice no sound with the language code: a last try without it — the code itself must not silence «Слушать»
          if (pin) {
            pin = undefined;
            attempt--;
            continue;
          }
          return json({ error: `gemini ${model}: no audio (${out.candidates?.[0]?.finishReason ?? '?'})` }, 502);
        }
        const pcm = decode(audio);
        // it was the code that the model refused (without it the answer came): not sent to this model again today
        if (refused) await store.put(`nolang:${model}`, now + 86400_000);
        return new Response(pcm.pcm.buffer as ArrayBuffer, { headers: { 'X-Rate': String(pcm.rate), 'X-Model': model, 'X-Lang': pin ?? 'auto' } });
      }
    }
    if (soonest === Infinity) return json({ error: `no model answered: ${reasons.join('; ')}` }, 502);
    return json({ quota: 'day', retry: Math.max(60, Math.ceil((soonest - now) / 1000)), reason: reasons.join('; ') || 'all models spent' }, 503);
  }
}

/** a 429 of Gemini: which limit (per day or per minute) and how long it asks to wait */
function quotaOf(body: string): { daily: boolean; retry?: number; reason: string } {
  try {
    const details =
      (JSON.parse(body) as { error?: { details?: { violations?: { quotaId?: string; quotaMetric?: string; quotaValue?: string }[]; retryDelay?: string }[] } }).error
        ?.details ?? [];
    const v = details.flatMap((d) => d.violations ?? []);
    const reason = v.map((x) => `${x.quotaId ?? ''} limit ${x.quotaValue ?? '?'}`.trim()).join('; ') || 'quota';
    const retry = Number(details.find((d) => d.retryDelay)?.retryDelay?.replace(/s$/, ''));
    return { daily: /PerDay/i.test(reason), retry: Number.isFinite(retry) ? Math.ceil(retry) : undefined, reason };
  } catch {
    return { daily: false, reason: 'quota' };
  }
}

/* ───────────────────────────── sound ───────────────────────────── */

interface Pcm {
  pcm: Int16Array;
  rate: number;
}

/** the audio of Gemini: WAV files (3.8 models) or raw 16-bit PCM (`audio/L16;rate=24000`), in one or several pieces */
function decode(audio: { mimeType?: string; data: string }[]): Pcm {
  let rate = 24000;
  const chunks = audio.map((d) => {
    const bytes = fromBase64(d.data);
    if (/wav/i.test(d.mimeType ?? '') || ascii4(bytes, 0) === 'RIFF') {
      const [pcm, r] = readWav(bytes);
      rate = r;
      return pcm;
    }
    rate = Number(d.mimeType?.match(/rate=(\d+)/)?.[1] ?? rate);
    return new Int16Array(bytes.buffer, bytes.byteOffset, bytes.length >> 1);
  });
  const out = new Int16Array(chunks.reduce((n, c) => n + c.length, 0));
  let o = 0;
  for (const c of chunks) out.set(c, o), (o += c.length);
  return { pcm: out, rate };
}

const ascii4 = (b: Uint8Array, o: number) => String.fromCharCode(b[o], b[o + 1], b[o + 2], b[o + 3]);

/** a WAV file → its 16-bit samples (a stereo file mixed down to mono) and rate; reads the chunks, not a fixed header */
export function readWav(file: Uint8Array): [Int16Array, number] {
  const v = new DataView(file.buffer, file.byteOffset, file.byteLength);
  let rate = 24000, channels = 1, o = 12;
  while (o + 8 <= file.length) {
    const id = ascii4(file, o);
    let size = v.getUint32(o + 4, true);
    if (id === 'fmt ') {
      channels = v.getUint16(o + 10, true) || 1;
      rate = v.getUint32(o + 12, true) || rate;
    } else if (id === 'data') {
      // a streamed WAV may say 0 or 0xFFFFFFFF: the data then runs to the end
      if (!size || size > file.length - o - 8) size = file.length - o - 8;
      const start = file.byteOffset + o + 8;
      const n = size >> 1;
      const raw = start % 2 ? new Int16Array(file.slice(o + 8, o + 8 + n * 2).buffer) : new Int16Array(file.buffer, start, n);
      if (channels === 1) return [raw, rate];
      const mono = new Int16Array(Math.floor(n / channels));
      for (let i = 0; i < mono.length; i++) {
        let s = 0;
        for (let c = 0; c < channels; c++) s += raw[i * channels + c];
        mono[i] = Math.round(s / channels);
      }
      return [mono, rate];
    }
    o += 8 + size + (size % 2);
  }
  return [new Int16Array(0), rate];
}

/** the silence at the ends of a piece cut off */
function trim(pcm: Int16Array): Int16Array {
  let a = 0, b = pcm.length;
  while (a < b && Math.abs(pcm[a]) <= 3) a++;
  while (b > a && Math.abs(pcm[b - 1]) <= 3) b--;
  return pcm.subarray(a, b);
}

/** a short fade in and out: a trimmed edge never starts or ends on a jump */
function fade(pcm: Int16Array, rate: number): Int16Array {
  const out = pcm.slice();
  const n = Math.min(Math.round(rate * EDGE_FADE), out.length >> 1);
  for (let i = 0; i < n; i++) {
    const k = i / n;
    out[i] = Math.round(out[i] * k);
    out[out.length - 1 - i] = Math.round(out[out.length - 1 - i] * k);
  }
  return out;
}

/** the pause between pieces: an inaudible hiss (±4…6), not digital zero — `dropouts` would count zero as a hole */
function roomTone(n: number): Int16Array {
  const out = new Int16Array(n);
  let x = 12345;
  for (let i = 0; i < n; i++) {
    x = (x * 1103515245 + 12345) & 0x7fffffff;
    out[i] = (x & 1 ? 1 : -1) * (4 + ((x >> 8) % 3));
  }
  return out;
}

/** pieces → one WAV (mono, 16-bit): trimmed, faded, joined with a short pause */
function wav(pieces: Pcm[]): Uint8Array {
  const rate = pieces[0].rate;
  const gap = roomTone(Math.round(rate * JOIN_PAUSE));
  const all = pieces.flatMap((p, i) => {
    // a dropout's edges are softened in every piece — the click is the jump to zero, not the hole (see healDropouts);
    // a single take is faded too: Gemini often starts at full loudness, and the player's start is then a click (14.12.2026)
    const s = healDropouts(pieces.length > 1 ? fade(trim(p.pcm), rate) : fade(p.pcm, rate), rate);
    return i ? [gap, s] : [s];
  });
  const joined = new Int16Array(all.reduce((s, x) => s + x.length, 0));
  let at = 0;
  for (const x of all) joined.set(x, at), (at += x.length);
  // the mouth clicks of Gemini's voice in the pauses (see declick) — taken out once, here
  return pack(declick(joined, rate), rate);
}

/** 16-bit mono samples → a WAV file */
function pack(samples: Int16Array, rate: number): Uint8Array {
  const n = samples.length * 2;
  const out = new Uint8Array(44 + n);
  const v = new DataView(out.buffer);
  const str = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  str(0, 'RIFF');
  v.setUint32(4, 36 + n, true);
  str(8, 'WAVEfmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, rate, true);
  v.setUint32(28, rate * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  str(36, 'data');
  v.setUint32(40, n, true);
  new Int16Array(out.buffer, 44, n >> 1).set(samples);
  return out;
}

function fromBase64(s: string): Uint8Array {
  const native = (Uint8Array as unknown as { fromBase64?: (s: string) => Uint8Array }).fromBase64;
  if (native) return native(s);
  const bin = atob(s);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

/* ───────────────────────────── time ───────────────────────────── */

const secondsToUtcMidnight = (now: number) => Math.ceil((Date.UTC(new Date(now).getUTCFullYear(), new Date(now).getUTCMonth(), new Date(now).getUTCDate() + 1) - now) / 1000);

/** Gemini's daily limits reset at midnight Pacific time */
function secondsToPacificMidnight(now: number): number {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' })
      .formatToParts(new Date(now))
      .map((x) => [x.type, Number(x.value)]),
  );
  const wall = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  const midnight = Date.UTC(p.year, p.month - 1, p.day + 1);
  return Math.max(60, Math.ceil((midnight - wall) / 1000));
}

/** a header is ASCII only */
const ascii = (s: string) => s.replace(/[^\x20-\x7e]+/g, ' ').slice(0, 300);
