/**
 * «Слушать»: the lesson's text in parts (dist/tts/<lang>/<slug>.json, written by scripts/prerender.ts from
 * src/core/narration.ts) and the address of a part's recording at the assistant's worker (assistant/src/tts.ts:
 * recorded by Gemini TTS for the first listener, then kept and served to everyone).
 */
import { ASSISTANT_URL } from './assistant';
import { softEdges, type Narration } from './speech';

/** the site's root (as in src/core/tanakh.ts): the build uses relative paths, the code lives in /assets/ */
const up = '..';
const root = () => (import.meta.env.DEV ? import.meta.env.BASE_URL : new URL(up, import.meta.url).href);

const cache = new Map<string, Promise<Narration | null>>();

/** null — no recording for this lesson (no assistant, or a dev build without the prerendered texts) */
export function loadNarration(lang: string, slug: string): Promise<Narration | null> {
  if (!ASSISTANT_URL) return Promise.resolve(null);
  const key = `${lang}/${slug}`;
  let p = cache.get(key);
  if (!p) {
    p = fetch(`${root()}tts/${key}.json`)
      .then((r) => (r.ok ? (r.json() as Promise<Narration>) : null))
      .catch(() => (cache.delete(key), null));
    cache.set(key, p);
  }
  return p;
}

/**
 * `?c=` — the version of the sound, not of the text: the browser keeps a part a year (immutable), so a part with softened
 * dropout edges (02.12.2026) needs a new address to reach a listener who already heard the clicking one. The worker ignores it.
 * 3 (05.12.2026): a part recorded on 02–05.12.2026 could be read as Ukrainian (the worker now names the language and
 * records the Russian ones anew — assistant/src/tts.ts, `VERSION_OF`); who heard such a part gets the new recording, not the kept one.
 * 4 (07.12.2026): the first listener of a fresh part got it softened once less than everyone after (clicks); the browser
 * kept that file — now it takes the one from storage.
 * 5 (09.12.2026): every part is recorded anew — our softening had carved silence into the words (assistant/src/tts.ts, VERSION 9).
 * 6 (10.12.2026): the mouth clicks of Gemini's voice in the pauses are taken out (`declick`, src/core/speech.ts); a stored part is
 *   cleaned by the worker once, without a new recording — the browser must not keep the old file.
 */
const SOUND = 6;
export const partUrl = (lang: string, slug: string, h: string) => `${ASSISTANT_URL.replace(/\/$/, '')}/tts/${lang}/${slug}/${h}.wav?c=${SOUND}`;

/** why a part did not come: `quota` — Gemini's daily limit (at = when it resets), `busy` — a minute's wait was not enough */
export class ListenError extends Error {
  constructor(
    readonly kind: 'quota' | 'busy' | 'error',
    readonly at?: Date,
  ) {
    super(kind);
  }
}

const wait = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((res, rej) => {
    const t = setTimeout(res, ms);
    signal?.addEventListener('abort', () => (clearTimeout(t), rej(new DOMException('aborted', 'AbortError'))), { once: true });
  });

/**
 * A recording as a blob: address; the first time the worker records it (a part ≈ 10–20 s). A per-minute limit of
 * Gemini or ours is waited out here, up to three times, so the listener sees only «preparing»; the daily limit comes
 * back as `ListenError('quota', <reset time>)` (assistant/src/tts.ts sends Retry-After).
 */
/** the recording behind each object URL of a part (freed with the URL — `forgetPart`) */
const blobs = new Map<string, Blob>();
export const partBlob = (url: string) => blobs.get(url);
export const forgetPart = (url: string) => {
  blobs.delete(url);
  URL.revokeObjectURL(url);
};

export async function fetchPart(lang: string, slug: string, h: string, signal?: AbortSignal): Promise<string> {
  for (let attempt = 0; ; attempt++) {
    let r: Response;
    try {
      r = await fetch(partUrl(lang, slug, h), { signal });
    } catch (e) {
      if (signal?.aborted) throw e;
      if (attempt < 2) {
        await wait(3000, signal);
        continue;
      }
      throw new ListenError('error');
    }
    if (r.ok) {
      // soft edges: a recording that starts at full loudness clicks as the player starts (see softEdges)
      const blob = new Blob([softEdges(new Uint8Array(await r.arrayBuffer())) as BlobPart], { type: 'audio/wav' });
      const url = URL.createObjectURL(blob);
      // the sound itself, for the light of the heard word (src/core/listenFollow.ts): the site's CSP lets no fetch of a blob:
      blobs.set(url, blob);
      return url;
    }
    const why = r.status === 503 || r.status === 429 ? await r.text().catch(() => '') : '';
    const after = Number(r.headers.get('Retry-After')) || 0;
    if (why === 'quota') throw new ListenError('quota', after ? new Date(Date.now() + after * 1000) : undefined);
    if ((why === 'busy' || r.status === 429) && attempt < 3) {
      await wait(Math.min(Math.max(after, 15), 60) * 1000, signal);
      continue;
    }
    // a failure of Gemini (502): once more — a new take is usually fine
    if (r.status === 502 && attempt < 1) continue;
    throw new ListenError(why === 'busy' || r.status === 429 ? 'busy' : 'error');
  }
}

/**
 * 0.1 s of a silent WAV: played right in the tap, it lets Safari (iPhone, iPad) play the recording that arrives later.
 * Not empty: Safari refuses a file without samples, and then the element stays locked.
 * Longer, looped — while the next part is still being recorded (src/components/ListenBar.tsx): the page keeps playing,
 * so a phone with the screen off does not freeze it and lets the next part play without a tap.
 */
export const silence = (seconds = 0.1) => {
  const n = Math.round(24000 * seconds) * 2;
  const b = new Uint8Array(44 + n);
  const v = new DataView(b.buffer);
  const str = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  str(0, 'RIFF');
  v.setUint32(4, 36 + n, true);
  str(8, 'WAVEfmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, 24000, true);
  v.setUint32(28, 48000, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  str(36, 'data');
  v.setUint32(40, n, true);
  return URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
};
