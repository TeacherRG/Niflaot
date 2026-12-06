/**
 * «Слушать»: what the lessons (src/core/narration.ts) and the passages of the Prophets and Writings
 * (src/core/tanakhNarration.ts) share — the text said aloud in parts (≤ MAX_PART: a part is recorded in one go by
 * the worker assistant/src/tts.ts), the Names said as Chabad says them (`spoken`), never written out, and the address
 * of a part (`partHash`). No heavy imports: the worker bundles this module too.
 */
import { displayNames } from './names';

export type NarrationLang = 'ru' | 'en' | 'de';
/** a narration's language: also `he` — the Hebrew verses of a passage of the day (src/core/tanakhNarration.ts) */
export type SpokenLang = NarrationLang | 'he';

/** a new version records everything anew (the way the text is put together changed) */
export const NARRATION_VERSION = 1;
export const MAX_PART = 1200;

export interface NarrationPart {
  /** 16 hex: the part's address at the worker (`/tts/<lang>/<slug>/<h>.wav`) */
  h: string;
  /** what is playing: the chapter's title */
  label: string;
  /** the chapter (0-based) — the page scrolls to `#riddle-<ri + 1>`; absent for the title and the end */
  ri?: number;
  text: string;
  /**
   * What the part reads, in order, for the word that is heard to be lit on the page: `n` words of the text in a row
   * (as `text` splits by spaces), and `k` — the element of the page they are read from (no `k` — a heading, nothing lit).
   * `o`, `t` — a paragraph split between parts: this piece starts at word `o` of the element's `t` spoken words.
   * Not part of the address: the hash is of the text alone.
   */
  seg?: { k?: string; n: number; o?: number; t?: number }[];
}

export interface Narration {
  v: number;
  /** the language it is read in, when not the page's (an untranslated passage of the day — English) */
  lang?: SpokenLang;
  parts: NarrationPart[];
}

const ENTITIES: Record<string, string> = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', laquo: '«', raquo: '»', mdash: '—', ndash: '–', hellip: '…' };

/** HTML → paragraphs of plain text */
export function paragraphs(html: string): string[] {
  return html
    .replace(/<sup[^>]*>.*?<\/sup>/g, '')
    .replace(/<br\s*\/?>/g, '\n')
    .replace(/<\/?(p|div|li|ul|ol|h[1-6]|blockquote|section|tr|table)[^>]*>/g, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&(#\d+|[a-z]+);/g, (m, e: string) => (e[0] === '#' ? String.fromCharCode(Number(e.slice(1))) : (ENTITIES[e] ?? m)))
    .split(/\n+/)
    .map((p) => p.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
}

/**
 * How the Names are said: in Russian «Всевышний» (by case), in English and German «Hashem» / «Haschem»;
 * ה׳ — «Ашем» / «Hashem». The written forms with a dash would be read letter by letter.
 */
export function spoken(s: string, lang: NarrationLang): string {
  const he = lang === 'ru' ? 'Ашем' : lang === 'de' ? 'Haschem' : 'Hashem';
  s = displayNames(s)
    .replace(/ה׳ צב-אות/g, `${he} ${lang === 'ru' ? 'Цеваот' : lang === 'de' ? 'Zewaot' : 'Tzevaot'}`)
    .replace(/ה׳/g, he)
    .replace(/א-ל(?![א-ת])/g, lang === 'ru' ? 'Кель' : 'Kel')
    // as said in learning: «Адни», «Шакай», «Элока», «Цеваот»
    .replace(/אד-ני|אדנ-י|אדו-ני/g, lang === 'ru' ? 'Адни' : 'Adni')
    .replace(/שד-י|ש-די|שַׁ-דַּי/g, lang === 'ru' ? 'Шакай' : 'Shakai')
    .replace(/אלו-ה|אלו-ק/g, lang === 'ru' ? 'Элока' : 'Eloka')
    .replace(/צב-אות/g, lang === 'ru' ? 'Цеваот' : lang === 'de' ? 'Zewaot' : 'Tzevaot');
  if (lang === 'ru') {
    const cases: Record<string, string> = { '': 'Всевышний', а: 'Всевышнего', у: 'Всевышнему', ом: 'Всевышним', е: 'Всевышнем' };
    return words(s, lang)
      .replace(/Б-г(ом|а|у|е)?(?![а-яё])/g, (_, e = '') => cases[e])
      .replace(/Г-спод(ь|а|у|ом|е|и)(?![а-яё])/g, (_, e: string) => cases[e === 'ь' || e === 'и' ? '' : e])
      .replace(/Б-жий(?![а-яё])/g, 'Всевышнего')
      .replace(/Б-же(?![а-яё])/g, 'Всевышний')
      // an adjective, not a Name: «Б-жественный» — «Божественный»
      .replace(/Б-ж/g, 'Бож');
  }
  if (lang === 'de')
    return words(s, lang)
      .replace(/G-ttes([a-zäöüß]+)/g, (_, w: string) => `Haschems ${w[0].toUpperCase()}${w.slice(1)}`)
      .replace(/G-ttes/g, 'Haschems')
      .replace(/G-ttlich/g, 'Göttlich')
      .replace(/G-tte?(?![a-zäöüß])/g, 'Haschem');
  return words(s, lang)
    .replace(/G-dliness/g, 'Divinity')
    .replace(/G-dly/g, 'divine')
    .replace(/G-d's/g, "Hashem's")
    .replace(/(?:[Tt]he )?L-rd/g, 'Hashem')
    .replace(/G-d/g, 'Hashem');
}

/** «בראשית = 913, 503 + 360» — said in words */
const words = (s: string, lang: NarrationLang) => {
  const w = { ru: ['равно', 'плюс', 'минус'], en: ['equals', 'plus', 'minus'], de: ['gleich', 'plus', 'minus'] }[lang];
  return s
    .replace(/\s=\s/g, ` ${w[0]} `)
    .replace(/(\S)\s\+\s(?=\S)/g, `$1 ${w[1]} `)
    .replace(/(\d)\s[−-]\s(?=\d)/g, `$1 ${w[2]} `);
};

/** a long paragraph — by sentences, so no part is longer than MAX_PART */
const pieces = (p: string): string[] => {
  if (p.length <= MAX_PART) return [p];
  const out: string[] = [];
  let cur = '';
  for (const s of p.match(/[^.!?…]+[.!?…]+["»”)]*\s*|[^.!?…]+$/g) ?? [p]) {
    if (cur && (cur + s).length > MAX_PART) out.push(cur.trim()), (cur = '');
    cur += s;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
};

/** the paragraphs of a chapter in parts of up to MAX_PART */
export const group = (paras: string[]): string[] => {
  const out: string[] = [];
  let cur = '';
  for (const p of paras.flatMap(pieces)) {
    if (cur && cur.length + p.length + 2 > MAX_PART) out.push(cur), (cur = '');
    cur = cur ? `${cur}\n\n${p}` : p;
  }
  if (cur) out.push(cur);
  return out;
};

/** a heading read as its own sentence */
export const sentence = (s: string) => (/[.!?…:]$/.test(s) ? s : `${s}.`);

/**
 * A part's text as the voice model gets it. In Russian the project writes ה as «ґ» (Теґилим, Йеґошуа, Бааль ґа-Турим) —
 * a letter of the Ukrainian alphabet, not of the Russian one. The model works out the language from the text, and
 * Russian parts came out read as Ukrainian (owner, 05.12.2026: «озвучка Теґилим заговорила на украинском, хотя во всех
 * настройках русский»); the likeliest cue is this letter — a passage of the day opens with «Писания. Теґилим 32:1–32:11.»
 * (not proved by ear: the recording was not at hand). To the voice the letter is «г». Only what is sent changes: the
 * part's text and its address (`partHash`) stay, so the recordings made before are not lost.
 */
export const forVoice = (lang: string, text: string) => (lang === 'ru' ? text.replace(/ґ/g, 'г').replace(/Ґ/g, 'Г') : text);

/** 16 hex of sha-256 — the part's address; the same in the browser, in the worker and in scripts/prerender.ts */
export async function partHash(lang: string, text: string): Promise<string> {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${NARRATION_VERSION}\n${lang}\n${text}`));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 16);
}

/**
 * Dropouts in a recording of Gemini TTS: now and then, mostly after the first minute, the model's audio is cut by
 * holes of exact digital silence in the middle of the words — heard as clicks and breaks (25.10.2026: 7 parts of 17 of
 * «Берешит»; 15–151 holes in a broken part, 0–2 in a clean one — a natural pause is never exact zero). Counts the holes
 * of 20–750 ms between sounds; `pcm` — 16-bit mono.
 */
export function dropouts(pcm: Int16Array, rate: number): number {
  const min = rate * 0.02, max = rate * 0.75;
  let first = 0;
  while (first < pcm.length && Math.abs(pcm[first]) <= 3) first++;
  let last = pcm.length - 1;
  while (last > first && Math.abs(pcm[last]) <= 3) last--;
  let holes = 0, run = 0;
  for (let i = first; i <= last; i++)
    if (Math.abs(pcm[i]) <= 3) run++;
    else {
      if (run >= min && run < max) holes++;
      run = 0;
    }
  return holes;
}

/**
 * A recording by gemini-3.1-flash-tts-preview (owner, 06.12.2026: «в сегодняшнем гемшехе 6 отрывков, 5 нормальных, один
 * со щелчками» — the one with clicks was recorded by that model when the day's limit of the main one was spent). Its sound
 * is band-limited: a jump of more than 9000 between two samples happens ≈ 1 time a second, in the 3.8 models' — 15–24
 * (measured on the same text). The key of a recording does not name its model, so a stored file is told by this.
 */
export function narrowBand(pcm: Int16Array, rate: number): boolean {
  if (pcm.length < rate * 5) return false;
  let steps = 0;
  for (let i = 1; i < pcm.length; i++) if (Math.abs(pcm[i] - pcm[i - 1]) > 9000) steps++;
  return steps / (pcm.length / rate) < 4;
}

/**
 * A dropout clicks at its edges: the voice jumps to digital zero mid-wave and back (owner, 02.12.2026: «щелчки после
 * нескольких минут; на 1,5× их не слышно» — at 1.5× the browser's time-stretching smooths the jump). The hole itself cannot
 * be filled, but its edges can be softened: the voice fades out over `EDGE` before every run of silence inside the speech
 * and fades in after it — a short soft gap instead of a click. Natural pauses are faded too: there it is inaudible.
 */
export function healDropouts(pcm: Int16Array, rate: number): Int16Array {
  const out = pcm.slice();
  const edge = Math.max(1, Math.round(rate * 0.006));
  const min = Math.round(rate * 0.002);
  let first = 0;
  while (first < out.length && Math.abs(out[first]) <= 3) first++;
  let last = out.length - 1;
  while (last > first && Math.abs(out[last]) <= 3) last--;
  let start = -1;
  for (let i = first; i <= last + 1; i++) {
    const quiet = i <= last && Math.abs(out[i]) <= 3;
    if (quiet && start < 0) start = i;
    else if (!quiet && start >= 0) {
      if (i - start >= min) {
        for (let k = 1; k <= edge && start - k >= first; k++) out[start - k] = Math.round(out[start - k] * ((k - 1) / edge));
        for (let k = 0; k < edge && i + k <= last; k++) out[i + k] = Math.round(out[i + k] * (k / edge));
      }
      start = -1;
    }
  }
  return out;
}

/**
 * Gemini's audio goes bad after about a minute of speech (holes, clicks — see `dropouts`), and the clicks are not
 * always exact silence, so the check does not catch them all. The worker therefore never asks for more than this:
 * a part (≤ MAX_PART, ≈ 1.5 min) is recorded in pieces of ≈ 35–40 s and joined (assistant/src/tts.ts).
 */
export const MAX_TAKE = 450;

/** a part's text in pieces of ≤ max: by paragraphs, a long one by sentences, a too long sentence by commas / words */
export function takesOf(text: string, max = MAX_TAKE): string[] {
  const split = (s: string, re: RegExp): string[] => s.match(re) ?? [s];
  const units = text
    .split(/\n\n+/)
    .flatMap((p) => (p.length <= max ? [p] : split(p, /[^.!?…]+[.!?…]+["»”)]*\s*|[^.!?…]+$/g)))
    .flatMap((s) => (s.length <= max ? [s] : split(s, /[^,;:—]+[,;:—]+\s*|[^,;:—]+$/g)))
    .flatMap((s) => (s.length <= max ? [s] : split(s, new RegExp(`.{1,${max}}(?:\\s|$)`, 'gs'))))
    .map((s) => s.trim())
    .filter(Boolean);
  const out: string[] = [];
  let cur = '';
  for (const u of units) {
    if (cur && cur.length + u.length + 1 > max) out.push(cur), (cur = '');
    cur = cur ? `${cur} ${u}` : u;
  }
  if (cur) out.push(cur);
  return out;
}

/** more holes than this — the recording is made again (a clean one has 0–2) */
export const MAX_DROPOUTS = 5;
