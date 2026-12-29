/**
 * «Слушать» with the word that is heard lit on the page (owner, 02.12.2026: «чтобы прослушивание согласовывалось с подсветкой
 * слов, которые сейчас читаются»). Gemini gives no timings of words, so they are laid out by the sound itself: the narrator's
 * pauses are found in the part's WAV, the words go between them in proportion to their length (as the siddur's recordings —
 * src/core/siddurAudio.ts). The light is approximate: about a word early or late. A part says which elements of the page it
 * reads (`seg` of src/core/speech.ts); the word is lit with the CSS Custom Highlight API — the page's markup is not touched;
 * a browser without it lights nothing.
 */
import type { NarrationPart } from './speech';

export interface PartTimes {
  /** the start of each word of the part's text, seconds */
  starts: number[];
}

/** the 16-bit mono samples of a WAV the worker sends (assistant/src/tts.ts writes them so) */
function samples(buf: ArrayBuffer): { pcm: Int16Array; rate: number } | null {
  const v = new DataView(buf);
  if (buf.byteLength < 44 || v.getUint32(0, false) !== 0x52494646) return null;
  let rate = 24000;
  let o = 12;
  while (o + 8 <= buf.byteLength) {
    const id = String.fromCharCode(v.getUint8(o), v.getUint8(o + 1), v.getUint8(o + 2), v.getUint8(o + 3));
    let size = v.getUint32(o + 4, true);
    if (id === 'fmt ') rate = v.getUint32(o + 12, true) || rate;
    else if (id === 'data') {
      if (!size || o + 8 + size > buf.byteLength) size = buf.byteLength - o - 8;
      return { pcm: new Int16Array(buf.slice(o + 8, o + 8 + (size & ~1))), rate };
    }
    o += 8 + size + (size % 2);
  }
  return null;
}

/** the narrator's pauses: runs of quiet 20 ms frames, at least `min` seconds long */
export function pausesOf(pcm: Int16Array, rate: number, min = 0.12): { d: number; pauses: [number, number][] } {
  const frame = Math.max(1, Math.round(rate * 0.02));
  const loud: number[] = [];
  for (let i = 0; i < pcm.length; i += frame) {
    let s = 0;
    const end = Math.min(pcm.length, i + frame);
    for (let j = i; j < end; j++) s += pcm[j] * pcm[j];
    loud.push(Math.sqrt(s / Math.max(1, end - i)));
  }
  const sorted = [...loud].sort((a, b) => a - b);
  const quiet = Math.max(150, 0.06 * (sorted[Math.floor(sorted.length * 0.9)] ?? 0));
  const pauses: [number, number][] = [];
  let from = -1;
  loud.forEach((l, k) => {
    if (l < quiet) {
      if (from < 0) from = k;
    } else if (from >= 0) {
      if ((k - from) * 0.02 >= min) pauses.push([from * 0.02, k * 0.02]);
      from = -1;
    }
  });
  if (from >= 0) pauses.push([from * 0.02, loud.length * 0.02]);
  return { d: pcm.length / rate, pauses };
}

/**
 * When each word starts: speech is the time without the pauses (and without the silence at both ends); a word takes of it
 * as much as it has letters (+1), and the pauses fall where the words before them end.
 */
export function wordStarts(words: string[], d: number, pauses: [number, number][]): number[] {
  if (!words.length) return [];
  const lead = pauses.length && pauses[0][0] < 0.05 ? pauses[0][1] : 0;
  const tail = pauses.length && pauses[pauses.length - 1][1] > d - 0.05 ? pauses[pauses.length - 1][0] : d;
  const inner = pauses.filter(([a, b]) => a > lead + 0.01 && b < tail - 0.01);
  const speech = Math.max(0.1, tail - lead - inner.reduce((s, [a, b]) => s + (b - a), 0));
  const weight = words.map((w) => (w.match(/\p{L}/gu)?.length ?? 0) + 1);
  const total = weight.reduce((a, b) => a + b, 0);
  const starts: number[] = [];
  let acc = 0;
  for (const w of weight) {
    // speech time → real time: every pause that begins before this moment of speech is added
    const s = (acc / total) * speech;
    let t = lead + s;
    for (const [a, b] of inner) if (a <= t + 0.001) t += b - a;
    starts.push(t);
    acc += w;
  }
  return starts;
}

/** the words' starts of one part, from its recording (`partBlob` of src/core/listen.ts — not imported here: checks run it outside Vite) */
export async function partTimes(part: NarrationPart, blob: Blob | null | undefined): Promise<PartTimes | null> {
  try {
    if (!blob) return null;
    const buf = await blob.arrayBuffer();
    const s = samples(buf);
    if (!s) return null;
    const { d, pauses } = pausesOf(s.pcm, s.rate);
    return { starts: wordStarts(part.text.split(/\s+/).filter(Boolean), d, pauses) };
  } catch {
    return null;
  }
}

/** the word heard at `t`: which element (`k`), its j-th of n spoken words; null — a heading or nothing */
export function wordAt(part: NarrationPart, times: PartTimes, t: number): { k: string; j: number; n: number } | null {
  const { starts } = times;
  if (!part.seg || !starts.length || t < starts[0]) return null;
  let lo = 0;
  let hi = starts.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (starts[mid] <= t) lo = mid;
    else hi = mid - 1;
  }
  let i = lo;
  for (const s of part.seg) {
    if (i < s.n) return s.k ? { k: s.k, j: (s.o ?? 0) + i, n: s.t ?? s.n } : null;
    i -= s.n;
  }
  return null;
}

/* ───────────── lighting the word on the page ───────────── */

const NAME = 'listen-word';
type HighlightApi = { highlights?: Map<string, unknown> };
const api = () => (typeof CSS !== 'undefined' ? (CSS as unknown as HighlightApi).highlights : undefined);
let shown: Element | null = null;
let rangesOf: { el: Element; words: Range[] } | null = null;
let userScroll = 0;
if (typeof window !== 'undefined')
  for (const e of ['wheel', 'touchmove', 'keydown'] as const) window.addEventListener(e, () => (userScroll = Date.now()), { passive: true });

/** the words of an element as text ranges (Hebrew splits by the maqaf too, as the verse is shown) */
function wordRanges(el: Element, he: boolean): Range[] {
  const out: Range[] = [];
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.parentElement?.closest('.no-speak, button, small.fn, sup') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  const re = he ? /[^\s־׀׃]+/g : /\S+/g;
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const text = n.textContent ?? '';
    for (const m of text.matchAll(re)) {
      if (!/[\p{L}\p{N}]/u.test(m[0])) continue;
      const r = document.createRange();
      r.setStart(n, m.index!);
      r.setEnd(n, m.index! + m[0].length);
      out.push(r);
    }
  }
  return out;
}

/** light the j-th of n words of the element `[data-read=k]` (the element's own words are counted in proportion); null — none */
export function lightWord(at: { k: string; j: number; n: number } | null) {
  const hs = api();
  if (!at) {
    hs?.delete(NAME);
    shown?.classList.remove('listen-now');
    shown = null;
    return;
  }
  const el = document.querySelector(`[data-read="${CSS.escape(at.k)}"]`);
  if (!el) return lightWord(null);
  if (el !== shown) {
    shown?.classList.remove('listen-now');
    el.classList.add('listen-now');
    shown = el;
    // keep the read place in view — unless the reader scrolled lately
    const r = el.getBoundingClientRect();
    if (Date.now() - userScroll > 4000 && (r.top < 80 || r.bottom > innerHeight - 140)) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
  if (!hs || typeof Highlight === 'undefined') return;
  // the element's words are found once, not at every word
  if (rangesOf?.el !== el) rangesOf = { el, words: wordRanges(el, el.classList.contains('he') || el.getAttribute('lang') === 'he') };
  const words = rangesOf.words;
  if (!words.length) return;
  const idx = Math.min(words.length - 1, Math.floor((at.j * words.length) / Math.max(1, at.n)));
  hs.set(NAME, new Highlight(words[idx]));
}
