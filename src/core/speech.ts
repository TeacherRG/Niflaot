/**
 * «Слушать»: what the lessons (src/core/narration.ts) and the passages of the Prophets and Writings
 * (src/core/tanakhNarration.ts) share — the text said aloud in parts (≤ MAX_PART: a part is recorded in one go by
 * the worker assistant/src/tts.ts), the Names said as Chabad says them (`spoken`), never written out, and the address
 * of a part (`partHash`). No heavy imports: the worker bundles this module too.
 */
import { displayNames } from './names';

export type NarrationLang = 'ru' | 'en' | 'de';
/** and Ukrainian — so far only «Рассказы Танаха» are read in it (src/core/storyNarration.ts) */
export type VoiceLang = NarrationLang | 'uk';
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
  lang?: SpokenLang | VoiceLang;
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
export function spoken(s: string, lang: VoiceLang): string {
  if (lang === 'uk')
    return words(s, lang)
      .replace(/Б-г(ові|ом|а|у)?(?![а-яєіїґ’])/g, (_, e = '') => ({ '': 'Всевишній', а: 'Всевишнього', ом: 'Всевишнім' })[e as string] ?? 'Всевишньому')
      .replace(/Г-спод(ь|а|ом|и|еві|ові|у|і)(?![а-яєіїґ’])/g, (_, e: string) => ({ ь: 'Всевишній', и: 'Всевишній', а: 'Всевишнього', ом: 'Всевишнім' })[e] ?? 'Всевишньому')
      .replace(/Б-же(?![а-яєіїґ’])/g, 'Всевишній')
      .replace(/Б-ж(ий|а|е|ого|ої|ому|ій|им|ою|у|і|их|ими)(?![а-яєіїґ’])/g, 'Всевишнього')
      .replace(/Б-ж/g, 'Бож');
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
const words = (s: string, lang: VoiceLang) => {
  const w = { ru: ['равно', 'плюс', 'минус'], en: ['equals', 'plus', 'minus'], de: ['gleich', 'plus', 'minus'], uk: ['дорівнює', 'плюс', 'мінус'] }[lang];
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
 * «Берешит»; 15–151 holes in a broken part, 0–2 in a clean one). Counts the runs of exact zero, 20–750 ms, between sounds;
 * `pcm` — 16-bit mono. Exact zero, not «nearly silent»: the end of a word fades through a few samples of ±3, and those
 * are no hole (09.12.2026: counted as holes, they made a clean take of 3.8 look broken — 1–9 «holes» in 54 s with
 * not one sample of exact zero in it — and cost a second take of the day's limit).
 */
export function dropouts(pcm: Int16Array, rate: number): number {
  const min = rate * 0.02, max = rate * 0.75;
  let first = 0;
  while (first < pcm.length && pcm[first] === 0) first++;
  let last = pcm.length - 1;
  while (last > first && pcm[last] === 0) last--;
  let holes = 0, run = 0;
  for (let i = first; i <= last; i++)
    if (pcm[i] === 0) run++;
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
 * (measured on the same text). gemini-3.8-flash-lite-tts is band-limited too: 1.7–8.7 a second, the main model's 66 on the same
 * passage (29.12.2026, «Ґемшех» m7-3), so the bound is 12. The key of a recording does not name its model, so a stored file is told by this.
 */
export function narrowBand(pcm: Int16Array, rate: number): boolean {
  if (pcm.length < rate * 5) return false;
  let steps = 0;
  for (let i = 1; i < pcm.length; i++) if (Math.abs(pcm[i] - pcm[i - 1]) > 9000) steps++;
  return steps / (pcm.length / rate) < 12;
}

/**
 * A dropout clicks at its edges: the voice jumps to digital zero mid-wave and back (owner, 02.12.2026: «щелчки после
 * нескольких минут; на 1,5× их не слышно» — at 1.5× the browser's time-stretching smooths the jump). The hole itself cannot
 * be filled, but its edges can be softened: the voice fades out over 6 ms before a run of exact zero of 20 ms or more and
 * fades in after it. Nothing else is touched, and it is done once — when the part is recorded.
 * Before 09.12.2026 it faded at every run of «nearly silent» (|x| ≤ 3) samples from 2 ms — the natural tail of every
 * word — and it was done again each time a stored part was served: one pass rewrote 3.5–7.5 s of a 54 s take and set
 * 700–1300 bits of exact silence into clean speech (Gemini's own takes had none), each pass more. That was the crackle
 * the owner heard («то работает правильно без щелчков, то со щелчками», 09.12.2026).
 */
export function healDropouts(pcm: Int16Array, rate: number): Int16Array {
  const out = pcm.slice();
  const edge = Math.max(1, Math.round(rate * 0.006));
  const min = Math.round(rate * 0.02);
  let first = 0;
  while (first < out.length && pcm[first] === 0) first++;
  let last = out.length - 1;
  while (last > first && pcm[last] === 0) last--;
  let start = -1;
  // runs are found in the input (pcm), not in what the fades write: a fade never makes a new run
  for (let i = first; i <= last + 1; i++) {
    const zero = i <= last && pcm[i] === 0;
    if (zero && start < 0) start = i;
    else if (!zero && start >= 0) {
      if (i - start >= min) {
        for (let k = 1; k <= edge && start - k >= first; k++) out[start - k] = Math.round(pcm[start - k] * ((k - 1) / edge));
        for (let k = 0; k < edge && i + k <= last; k++) out[i + k] = Math.round(pcm[i + k] * (k / edge));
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

/**
 * The clicks the owner kept hearing (10.12.2026: «озвучка сегодня опять щелкает… где-то есть коренная ошибка»): not our code —
 * Gemini's voice itself. In the pauses between words the model puts mouth noises of a speaker: a tick of 1–5 ms, 300–1100 loud
 * over a floor of ≈ 10 (12–35 in 1.5 minutes; as many in a raw take straight from Gemini as in a stored part). By ear they are
 * clicks; the owner heard them go in the cleaned file. A burst is a tick when it is short (≤ 6 ms) and there is quiet (rms < 150)
 * for 20 ms both before and after it: then it is brought down to the level of the pause, with 2 ms ramps. Speech is never quiet
 * on both sides for 20 ms, so a word, its onset and its tail are not touched (a part of 87 s: ≈ 0.1 s changed).
 */
export function declick(pcm: Int16Array, rate: number): Int16Array {
  const f = Math.max(1, Math.round(rate * 0.001));
  const n = Math.floor(pcm.length / f);
  const side = 20, maxLen = 6, quiet = 150;
  const pk = new Float64Array(n), rm = new Float64Array(n);
  for (let k = 0; k < n; k++) {
    let p = 0, s = 0;
    for (let i = k * f; i < (k + 1) * f; i++) {
      const v = pcm[i];
      if (Math.abs(v) > p) p = Math.abs(v);
      s += v * v;
    }
    pk[k] = p;
    rm[k] = Math.sqrt(s / f);
  }
  const level = (a: number, b: number) => {
    let s = 0;
    for (let k = a; k < b; k++) s += rm[k] * rm[k];
    return Math.sqrt(s / Math.max(1, b - a));
  };
  const out = pcm.slice();
  const ramp = Math.round(rate * 0.002);
  let i = side;
  while (i < n - side - maxLen) {
    const before = level(i - side, i);
    const thr = Math.max(4 * before * 1.4, 120);
    if (before < quiet && pk[i] > thr) {
      let j = i;
      while (j < n && j - i <= maxLen && pk[j] > thr) j++;
      const after = level(j, j + side);
      let top = 0;
      for (let k = i; k < j; k++) top = Math.max(top, pk[k]);
      if (j - i <= maxLen && after < quiet && top > 4 * Math.max(before, after, 10)) {
        const a = i * f, b = j * f;
        const g = Math.min(1, (1.5 * Math.max(before, after, 5)) / Math.max(1, top));
        const gain = (x: number) => (x < a ? 1 - ((1 - g) * (x - (a - ramp))) / ramp : x < b ? g : g + ((1 - g) * (x - b)) / ramp);
        for (let x = Math.max(0, a - ramp); x < Math.min(pcm.length, b + ramp); x++) out[x] = Math.round(out[x] * gain(x));
        i = j + side / 2;
        continue;
      }
    }
    i++;
  }
  return out;
}

/**
 * Soft edges for playback (owner, 14.12.2026: «то нормально, то щелкает, даже на коротких звуках»): a recording of Gemini
 * often starts right at full loudness — «Хаф» of «Алеф-бет» has 13 473 of 32 767 in its first 6 ms — and the player starts
 * from silence, so the first sample is a jump: a click at the start of the sound. Here a WAV (16-bit PCM) gets 50 ms of
 * silence before it (a phone's output that has just woken does not swallow or pop the first sound) and a 15 ms fade in
 * and out. Done by the page on every file it plays (src/core/listen.ts, src/core/heSpeech.ts), so the stored recordings
 * need no new take; anything else (not a 16-bit PCM WAV) is returned as it is.
 */
/**
 * The version of the recorded sound, `?c=` of every recording's address (the worker ignores it). The browser keeps a recording a
 * year (immutable), so a sound cleaned on the server reaches a listener who has the old file only under a new address.
 * Every voice of the site sends it — «Слушать», «Святой язык», «Тающий стих», «Хедер» (14.12.2026: the last three sent none,
 * and the phone kept playing the files of November with their clicks, while the server already had clean ones).
 */
export const SOUND = 6;

export function softEdges(file: Uint8Array): Uint8Array {
  if (file.length < 44) return file;
  const v = new DataView(file.buffer, file.byteOffset, file.byteLength);
  const tag = (o: number) => String.fromCharCode(file[o], file[o + 1], file[o + 2], file[o + 3]);
  if (tag(0) !== 'RIFF' || tag(8) !== 'WAVE') return file;
  let o = 12, rate = 0, ch = 0, fmt = 0, bits = 0, data = -1, size = 0;
  while (o + 8 <= file.length) {
    const id = tag(o), n = v.getUint32(o + 4, true);
    if (id === 'fmt ') {
      fmt = v.getUint16(o + 8, true);
      ch = v.getUint16(o + 10, true);
      rate = v.getUint32(o + 12, true);
      bits = v.getUint16(o + 22, true);
    }
    if (id === 'data') {
      data = o + 8;
      size = Math.min(n, file.length - data);
      break;
    }
    o += 8 + n + (n & 1);
  }
  if (fmt !== 1 || bits !== 16 || ch < 1 || !rate || data < 0) return file;
  const frames = Math.floor(size / (2 * ch));
  const pcm = new Int16Array(frames * ch);
  for (let i = 0; i < pcm.length; i++) pcm[i] = v.getInt16(data + 2 * i, true);
  const ramp = Math.min(Math.round(rate * 0.015), frames >> 1);
  for (let i = 0; i < ramp; i++) {
    const g = Math.sin(((i + 0.5) / ramp) * (Math.PI / 2)) ** 2;
    for (let c = 0; c < ch; c++) {
      pcm[i * ch + c] = Math.round(pcm[i * ch + c] * g);
      const e = (frames - 1 - i) * ch + c;
      pcm[e] = Math.round(pcm[e] * g);
    }
  }
  const lead = Math.round(rate * 0.05) * ch;
  const bytes = (lead + pcm.length) * 2;
  const out = new Uint8Array(44 + bytes);
  const w = new DataView(out.buffer);
  const put = (at: number, s: string) => [...s].forEach((c, i) => w.setUint8(at + i, c.charCodeAt(0)));
  put(0, 'RIFF');
  w.setUint32(4, 36 + bytes, true);
  put(8, 'WAVEfmt ');
  w.setUint32(16, 16, true);
  w.setUint16(20, 1, true);
  w.setUint16(22, ch, true);
  w.setUint32(24, rate, true);
  w.setUint32(28, rate * ch * 2, true);
  w.setUint16(32, ch * 2, true);
  w.setUint16(34, 16, true);
  put(36, 'data');
  w.setUint32(40, bytes, true);
  for (let i = 0; i < pcm.length; i++) w.setInt16(44 + 2 * (lead + i), pcm[i], true);
  return out;
}
