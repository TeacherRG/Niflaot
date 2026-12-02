/**
 * «Слушать» — the lessons read aloud by a male voice of Gemini TTS (Google AI Studio key, secret GEMINI_API_KEY).
 * The first listener of a part waits while it is generated; the audio is kept in a Durable Object with SQLite storage
 * (Narrator, one per lesson and language — free plan, nothing to set up) and every next listener gets the ready file.
 *
 * GET /tts/<lang>/<slug>/<hash>.wav — one part of a lesson, or of a passage of the day (`<slug>` = `neviim-<date>` /
 * `ketuvim-<date>`). The text is never taken from the request: the object finds the part with this hash in the site's
 * own `SITE_URL/tts/<lang>/<slug>.json` (scripts/prerender.ts, src/core/narration.ts), or builds the passage's parts
 * from `SITE_URL/tanakh/<date>.json` (src/core/tanakhNarration.ts, the same code as the page) — so nobody can make it
 * speak (and pay for) other texts, and a changed text gets a new hash.
 */
import { DurableObject } from 'cloudflare:workers';
import { parseTanakhSlug, tanakhLang, tanakhNarration, type SpokenDay } from '../../src/core/tanakhNarration';
import { dropouts, MAX_DROPOUTS, takesOf } from '../../src/core/speech';

export interface TtsEnv {
  SITE_URL?: string;
  GEMINI_API_KEY?: string;
  /** Gemini TTS model; when it is unknown (404) the next of FALLBACK_MODELS is tried */
  TTS_MODEL?: string;
  /** a prebuilt voice of Gemini TTS; Charon — a calm, clear male voice */
  TTS_VOICE?: string;
  /** Gemini requests a day for the Hebrew cards of «Святой язык» (default HE_DAILY) */
  TTS_HE_DAILY?: string;
  NARRATOR: DurableObjectNamespace<Narrator>;
  GATE: DurableObjectNamespace<GeminiGate>;
}

const DEFAULT_MODEL = 'gemini-3.1-flash-tts-preview';
const FALLBACK_MODELS = ['gemini-2.5-pro-preview-tts', 'gemini-2.5-flash-preview-tts'];
const DEFAULT_VOICE = 'Charon';
const MAX_TEXT = 4000;
/** a value of SQLite storage is at most 2 MB: the file is kept in pieces */
const PIECE = 1024 * 1024;
/** a recording with dropouts (`dropouts`) is made again — at most this many times in all; then the best one is kept */
const TAKES = 3;
/** Gemini requests a day for the Hebrew cards of «Святой язык» (var TTS_HE_DAILY) */
const HE_DAILY = 40;

/**
 * How the narrator reads: said to the model before the text (it is not read aloud). Short and plain: with a longer
 * instruction (the Hebrew pronunciation as well) the recordings clicked every few words and once broke off, while the
 * same text with this one came out clean. Changing it records everything anew (`STYLE_VERSION` is in the key).
 */
const STYLE: Record<string, string> = {
  ru: 'Прочитай вслух по-русски, спокойно и тепло:',
  en: 'Read aloud in English, calmly and warmly:',
  de: 'Lies auf Deutsch vor, ruhig und warm:',
  // «Святой язык» (src/core/heSpeech.ts): буквы, слоги, слова — израильское произношение, как написано с огласовками
  he: 'Read aloud in Hebrew, Israeli pronunciation, slowly and clearly, exactly as written with the vowel points:',
};
// 3: the parts recorded by a fallback model when the quota ran out (they clicked) are recorded anew
// 4: a part is recorded in pieces of ≤ MAX_TAKE (≈ 40 s): whole parts (≈ 1.5 min) clicked after the first minute
// 5: pieces with clicks no longer taken at once (PIECE_CLEAN), joins — quiet hiss and fades, not digital zero (01.12.2026)
const STYLE_VERSION = 5;
/** the pause between the joined pieces of a part, seconds */
const JOIN_PAUSE = 0.35;
/** a piece (≈ 35 s) with at most this many dropouts is taken at once; otherwise the best of TAKES */
const PIECE_CLEAN = 1;
/** fade in / out at the cut edges of a piece, seconds: a cut on a non-zero sample clicks */
const EDGE_FADE = 0.008;

interface Part {
  h: string;
  text: string;
}

export async function ttsRoute(
  req: Request,
  env: TtsEnv,
  path: string,
  headers: Record<string, string>,
  mayGenerate: () => Promise<boolean>,
): Promise<Response> {
  const m = path.match(/^\/(ru|en|de|he)\/([a-z0-9-]{1,64})\/([0-9a-f]{16})\.(wav|mp3)$/);
  if (!m) return new Response('Not found', { status: 404, headers });
  if (req.method !== 'GET') return new Response('Method not allowed', { status: 405, headers: { ...headers, Allow: 'GET' } });
  if (!env.GEMINI_API_KEY) return new Response('off', { status: 503, headers });
  const [, lang, slug, hash] = m;
  const stub = env.NARRATOR.get(env.NARRATOR.idFromName(`${lang}/${slug}`));
  const ask = (gen: boolean) => stub.fetch(`https://narrator/${lang}/${slug}/${hash}${gen ? '?gen=1' : ''}`);
  let r = await ask(false);
  // not recorded yet: a recording costs money — only from the site's pages and through the rate limit
  if (r.status === 404 && (await r.text()) === 'missing') {
    if (!(await mayGenerate())) return new Response('Too many requests', { status: 429, headers: { ...headers, 'Retry-After': '60' } });
    r = await ask(true);
  }
  if (!r.ok) {
    const quota = r.headers.get('X-Quota');
    const error = r.headers.get('X-Error');
    return new Response(r.body, {
      status: r.status,
      headers: {
        ...headers,
        'Cache-Control': 'no-store',
        ...(quota ? { 'X-Quota': quota, 'Retry-After': r.headers.get('Retry-After') ?? '3600' } : {}),
        ...(error ? { 'X-Error': error } : {}),
      },
    });
  }
  return new Response(r.body, {
    headers: {
      ...headers,
      'Content-Type': 'audio/wav',
      'Content-Length': r.headers.get('Content-Length') ?? '',
      // a part's address has the hash of its text: the file never changes
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}

/** The recordings of one lesson in one language. Single-threaded: two first listeners at once don't pay twice. */
export class Narrator extends DurableObject<TtsEnv> {
  private sql = this.ctx.storage.sql;
  private pending = new Map<string, Promise<Uint8Array>>();

  constructor(ctx: DurableObjectState, env: TtsEnv) {
    super(ctx, env);
    this.sql.exec('CREATE TABLE IF NOT EXISTS audio (key TEXT NOT NULL, n INTEGER NOT NULL, data BLOB NOT NULL, PRIMARY KEY (key, n))');
  }

  private load(key: string): Uint8Array | null {
    const rows = this.sql.exec<{ data: ArrayBuffer }>('SELECT data FROM audio WHERE key = ? ORDER BY n', key).toArray();
    if (!rows.length) return null;
    const out = new Uint8Array(rows.reduce((s, r) => s + r.data.byteLength, 0));
    let o = 0;
    for (const r of rows) {
      out.set(new Uint8Array(r.data), o);
      o += r.data.byteLength;
    }
    return out;
  }

  private save(key: string, wav: Uint8Array) {
    this.ctx.storage.transactionSync(() => {
      this.sql.exec('DELETE FROM audio WHERE key = ?', key);
      for (let n = 0; n * PIECE < wav.length; n++) this.sql.exec('INSERT INTO audio (key, n, data) VALUES (?, ?, ?)', key, n, wav.slice(n * PIECE, (n + 1) * PIECE));
    });
  }

  /** Check cached audio too: older recordings may have been saved after every take contained dropouts. */
  private check(key: string, wav: Uint8Array): boolean {
    const holes = holesOf(wav);
    if (holes > MAX_DROPOUTS) {
      console.error('tts', key, 'dropouts', holes, '— recorded again');
      this.sql.exec('DELETE FROM audio WHERE key = ?', key);
      return false;
    }
    return true;
  }

  async fetch(req: Request): Promise<Response> {
    const url = new URL(req.url);
    const [, lang, slug, hash] = url.pathname.split('/');
    const voice = this.env.TTS_VOICE || DEFAULT_VOICE;
    // another voice, model or instruction records anew
    const key = `${hash}-${voice}-${this.env.TTS_MODEL || DEFAULT_MODEL}-s${STYLE_VERSION}`;
    const send = (wav: Uint8Array) => new Response(wav, { headers: { 'Content-Length': String(wav.length) } });
    const ready = this.load(key);
    if (ready && this.check(key, ready)) return send(ready);
    if (url.searchParams.get('gen') !== '1') return new Response('missing', { status: 404 });

    let job = this.pending.get(key);
    if (!job) {
      job = this.record(lang, slug, hash, voice).then((wav) => (this.save(key, wav), wav));
      this.pending.set(key, job);
      job.finally(() => this.pending.delete(key)).catch(() => {});
    }
    try {
      return send(await job);
    } catch (e) {
      if (e instanceof NotFound) return new Response('Not found', { status: 404 });
      // the day's limit of Gemini is spent: the recorded parts still play, the new ones — tomorrow
      // X-Quota — which limit of Gemini (per minute / per day, free tier or paid): scripts/tts-prerecord.ts waits or stops
      // a per-minute limit (many first listeners at once) is not «tomorrow»: «busy», try again in a minute
      if (e instanceof Quota && !/PerDay/i.test(e.message) && e.message !== 'quota')
        return new Response('busy', { status: 503, headers: { 'Retry-After': '60', 'X-Quota': e.message } });
      if (e instanceof Quota) return new Response('quota', { status: 503, headers: { 'Retry-After': String(e.retry ?? 3600), 'X-Quota': e.message } });
      console.error('tts', e);
      // X-Error — what Gemini answered (scripts/tts-prerecord.ts prints it; a header is ASCII only)
      const why = String(e instanceof Error ? e.message : e).replace(/[^\x20-\x7e]+/g, ' ').slice(0, 300);
      return new Response('failed', { status: 502, headers: { 'X-Error': why } });
    }
  }

  private async record(lang: string, slug: string, hash: string, voice: string): Promise<Uint8Array> {
    const site = (this.env.SITE_URL ?? 'https://niflaot.app').replace(/\/$/, '');
    const json = <T>(path: string) =>
      fetch(`${site}${path}`)
        .then((r) => (r.ok ? r.json<T>() : null))
        .catch(() => null);
    const day = parseTanakhSlug(slug);
    let parts: Part[] | undefined;
    if (day) {
      const content = await json<SpokenDay>(`/tanakh/${day.date}.json`);
      // only in the language the page reads the day in (an untranslated day — English)
      const n = content && tanakhLang(content, lang) === lang ? await tanakhNarration(content, day.section, lang as 'ru' | 'en' | 'de') : null;
      parts = n?.parts;
    } else parts = (await json<{ parts?: Part[] }>(`/tts/${lang}/${slug}.json`))?.parts;
    const part = parts?.find((p) => p.h === hash);
    if (!part || typeof part.text !== 'string' || part.text.length > MAX_TEXT) throw new NotFound();
    // Gemini's audio goes bad after about a minute (clicks, breaks): the part is recorded in short pieces, joined
    const pieces = await Promise.all(takesOf(part.text).map((t, i) => this.piece(lang, t, voice, `${slug} ${hash} #${i + 1}`)));
    const rate = pieces[0].rate;
    const gap = roomTone(Math.round(rate * JOIN_PAUSE));
    const all = pieces.flatMap((p, i) => (i ? [gap, fade(trim(p.pcm), rate)] : [fade(trim(p.pcm), rate)]));
    const out = new Int16Array(all.reduce((n, x) => n + x.length, 0));
    let o = 0;
    for (const x of all) out.set(x, o), (o += x.length);
    return wav(new Uint8Array(out.buffer), rate);
  }

  /**
   * One piece of a part; Gemini's audio is now and then cut by dropouts. A piece is ≈ 35 s: a clean one has 0–1 holes,
   * so a take with more is asked again and the best of TAKES is kept (before 01.12.2026 a take with up to 5 holes — 5
   * audible clicks — was taken at once; with 3 pieces the part then failed the check of the stored file, was deleted and
   * recorded anew for the next listener: the first listener heard clicks, the next one — a new, cleaner take).
   */
  private async piece(lang: string, text: string, voice: string, what: string): Promise<Pcm> {
    let best: Pcm | null = null;
    let fewestHoles = Infinity;
    for (let take = 1; take <= TAKES; take++) {
      const p = await speak(this.env, lang, text, voice);
      const holes = dropouts(p.pcm, p.rate);
      if (holes <= PIECE_CLEAN) return p;
      console.error('tts', what, 'take', take, 'dropouts', holes);
      if (holes < fewestHoles) (best = p), (fewestHoles = holes);
    }
    if (best && fewestHoles <= MAX_DROPOUTS) return best;
    throw new Error(`gemini audio quality: all ${TAKES} takes exceeded ${MAX_DROPOUTS} dropouts (fewest: ${fewestHoles})`);
  }
}

/**
 * Gemini refuses requests from some countries («User location is not supported»): a Durable Object runs near whoever
 * first made it, so a lesson's Narrator may sit in such a place. Every call to Gemini goes through this one object,
 * created in Western Europe, instead.
 */
export class GeminiGate extends DurableObject<TtsEnv> {
  async fetch(req: Request): Promise<Response> {
    const { model, body, lang } = await req.json<{ model: string; body: unknown; lang?: string }>();
    // the Hebrew cards of «Святой язык» — one request per word: they must not eat the day's requests of the lessons and
    // Пророки (02.12.2026: «лимит исчерпан» on a paid plan — the cards had spent it); beyond — the browser's voice
    if (lang === 'he') {
      const key = `he:${new Date().toISOString().slice(0, 10)}`;
      const used = (await this.ctx.storage.get<number>(key)) ?? 0;
      if (used >= Number(this.env.TTS_HE_DAILY ?? HE_DAILY)) return new Response('he-budget', { status: 503 });
      await this.ctx.storage.put(key, used + 1);
    }
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': this.env.GEMINI_API_KEY! },
      body: JSON.stringify(body),
    });
    return new Response(r.body, { status: r.status });
  }
}

class NotFound extends Error {}
class Quota extends Error {
  constructor(
    reason: string,
    /** seconds Gemini asks to wait */
    readonly retry?: number,
  ) {
    super(reason);
  }
}

/** the limit Gemini names in a 429: «<quota id> <metric> limit N», and how long to wait */
function quotaOf(body: string): Quota {
  try {
    const details = (JSON.parse(body) as { error?: { details?: { violations?: { quotaId?: string; quotaMetric?: string; quotaValue?: string }[]; retryDelay?: string }[] } }).error?.details ?? [];
    const v = details.flatMap((d) => d.violations ?? []);
    const retry = Number(details.find((d) => d.retryDelay)?.retryDelay?.replace(/s$/, ''));
    return new Quota(v.map((x) => `${x.quotaId ?? ''} ${x.quotaMetric?.split('/').pop() ?? ''} limit ${x.quotaValue ?? '?'}`.trim()).join('; ') || 'quota', Number.isFinite(retry) ? Math.ceil(retry) : undefined);
  } catch {
    return new Quota('quota');
  }
}

/**
 * Gemini TTS → 16-bit PCM → a WAV file. An unknown model (404) hands over to the next. A spent quota (429 — the free
 * tier has a small daily limit) does not: the 2.5 models' audio clicks every few words, and a part recorded by another
 * model would be kept under this one for good — the part waits for the quota instead. An answer without audio (the model's stream broke off —
 * `finishReason` SAFETY / OTHER, «please retry») is asked again once. The audio may come in several pieces: all are joined.
 * Returns 16-bit mono PCM.
 */
interface Pcm {
  pcm: Int16Array;
  rate: number;
}

/** the silence at the start and the end of a piece cut off (the pause between pieces is JOIN_PAUSE) */
function trim(pcm: Int16Array): Int16Array {
  let a = 0, b = pcm.length;
  while (a < b && Math.abs(pcm[a]) <= 3) a++;
  while (b > a && Math.abs(pcm[b - 1]) <= 3) b--;
  return pcm.subarray(a, b);
}

/** a short fade in and out: the trimmed edges never start or end on a jump */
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

/**
 * The pause between pieces: not digital zero but a very quiet hiss (±4…6 of 32768, ≈ −76 dB, inaudible). Exact zero
 * between pieces was counted by `dropouts` as a hole — every join was one, and the stored file of a part of 3–4 pieces
 * failed the check (holesOf) and was deleted and recorded again on the next request.
 */
function roomTone(n: number): Int16Array {
  const out = new Int16Array(n);
  let x = 12345;
  for (let i = 0; i < n; i++) {
    x = (x * 1103515245 + 12345) & 0x7fffffff;
    out[i] = (x & 1 ? 1 : -1) * (4 + ((x >> 8) % 3));
  }
  return out;
}

async function speak(env: TtsEnv, lang: string, text: string, voice: string): Promise<Pcm> {
  const models = [env.TTS_MODEL || DEFAULT_MODEL, ...FALLBACK_MODELS.filter((x) => x !== env.TTS_MODEL)];
  let rateWaits = 0;
  for (const model of models)
    for (let attempt = 0; attempt < 2; attempt++) {
      const r = await env.GATE.get(env.GATE.idFromName('weur'), { locationHint: 'weur' }).fetch('https://gate/', {
        method: 'POST',
        body: JSON.stringify({
          model,
          lang,
          body: {
            contents: [{ parts: [{ text: `${STYLE[lang]}\n\n${text}` }] }],
            generationConfig: {
              responseModalities: ['AUDIO'],
              speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } },
            },
          },
        }),
      });
      if (r.status === 429) {
        const body = await r.text();
        console.error('tts', model, 429, body.slice(0, 500));
        const quota = quotaOf(body);
        // a per-minute limit passes in seconds: wait and ask again instead of «tomorrow»
        if (!/PerDay/i.test(quota.message) && (quota.retry ?? 15) <= 60 && ++rateWaits <= 4) {
          await new Promise((res) => setTimeout(res, ((quota.retry ?? 15) + 1) * 1000));
          attempt--;
          continue;
        }
        throw quota;
      }
      if (r.status === 503 && (await r.clone().text()) === 'he-budget') throw new Quota('he budget PerDay');
      if (r.status === 404) break;
      if (!r.ok) throw new Error(`gemini ${model} ${r.status}: ${(await r.text()).slice(0, 300)}`);
      const out = await r.json<{
        candidates?: { finishReason?: string; content?: { parts?: { inlineData?: { mimeType?: string; data?: string } }[] } }[];
      }>();
      const pieces = (out.candidates?.[0]?.content?.parts ?? []).map((p) => p.inlineData).filter((d) => d?.data);
      if (!pieces.length) {
        console.error('tts', model, 'no audio', out.candidates?.[0]?.finishReason);
        // one more try on the same model; never hand over to a fallback (its audio clicks and would be kept for good)
        if (attempt === 1) throw new Error(`gemini ${model}: no audio (${out.candidates?.[0]?.finishReason ?? '?'})`);
        continue;
      }
      const rate = Number(pieces[0]!.mimeType?.match(/rate=(\d+)/)?.[1] ?? 24000);
      const pcm = pieces.map((d) => fromBase64(d!.data!));
      const all = new Uint8Array(pcm.reduce((n, x) => n + x.length, 0));
      let o = 0;
      for (const x of pcm) {
        all.set(x, o);
        o += x.length;
      }
      return { pcm: new Int16Array(all.buffer, 0, all.length >> 1), rate };
    }
  throw new Error('gemini: no audio from any TTS model');
}

/** the dropouts of a WAV made by `wav` (44-byte header, mono 16-bit) */
function holesOf(file: Uint8Array): number {
  const rate = new DataView(file.buffer, file.byteOffset).getUint32(24, true);
  const pcm = new Int16Array(file.buffer.slice(file.byteOffset + 44, file.byteOffset + file.length - ((file.length - 44) % 2)));
  return dropouts(pcm, rate);
}

function fromBase64(s: string): Uint8Array {
  const native = (Uint8Array as unknown as { fromBase64?: (s: string) => Uint8Array }).fromBase64;
  if (native) return native(s);
  const bin = atob(s);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

/** a WAV header in front of mono 16-bit PCM */
export function wav(pcm: Uint8Array, rate: number): Uint8Array {
  const out = new Uint8Array(44 + pcm.length);
  const v = new DataView(out.buffer);
  const str = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  str(0, 'RIFF');
  v.setUint32(4, 36 + pcm.length, true);
  str(8, 'WAVE');
  str(12, 'fmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); // PCM
  v.setUint16(22, 1, true); // mono
  v.setUint32(24, rate, true);
  v.setUint32(28, rate * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  str(36, 'data');
  v.setUint32(40, pcm.length, true);
  out.set(pcm, 44);
  return out;
}
