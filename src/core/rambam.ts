/**
 * «Мишне Тора — глава в день» (the one-chapter-a-day Rambam cycle, about three years): the chapter of a date, its text,
 * the slides of the explanation and the project's dictionary of its words. Data — scripts/fetch-rambam.py:
 * public/rambam/text/<id>.json (Hebrew «Torat Emet 363», PD; English — E. Touger, Moznaim, CC BY-NC),
 * public/rambam/slides/<id>/slides.json + NN.webp (the project's presentations; the images may live elsewhere —
 * VITE_RAMBAM_SLIDES, Cloudflare R2), public/rambam/words/<ru|en>.json (the project's translation of each word form).
 * The cycle goes every day, Shabbat too (the site rests then — the chapter is reachable by the date bar).
 * «Я прочитал(а)» — localStorage `niflaot:rambam-done` = {<id>: time in s, unchecked — negative}, synced (as tanakh-done).
 */
import { useCallback, useEffect, useState } from 'react';
import books from '../rambam/books.json';
import { root, localToday } from './tanakh';
import { markStudied } from './habit';
import { earn } from './coins';

export interface RambamBook {
  id: string;
  en: string;
  ch: number;
  path: string | null;
  he?: string;
  ru?: string;
}
export const BOOKS = books as RambamBook[];
const CYCLE = BOOKS.reduce((a, b) => a + b.ch, 0); // 1017
/** Sunday, 27 Nisan 5744 — the start of the cycle */
const START = Date.UTC(1984, 3, 29);

const dayNo = (iso: string) => Math.round((Date.parse(`${iso}T00:00:00Z`) - START) / 864e5);
export const addDays = (iso: string, n: number) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);

export interface RambamDay {
  date: string;
  book: RambamBook;
  perek: number;
  id: string;
}
/** the chapter of this date */
export function chapterOn(date: string): RambamDay {
  let n = ((dayNo(date) % CYCLE) + CYCLE) % CYCLE;
  for (const book of BOOKS) {
    if (n < book.ch) return { date, book, perek: n + 1, id: `${book.id}-${n + 1}` };
    n -= book.ch;
  }
  throw new Error('rambam: the cycle');
}
export const todayChapter = () => chapterOn(localToday());

export interface RambamText {
  id: string;
  book: string;
  perek: number;
  title: { he: string; en: string };
  he: string[];
  en: string[];
}
export interface Slide {
  img: string;
  w: number;
  h: number;
  /** the halachot it explains, [first, last]; null — the title or the summary */
  hl: [number, number] | null;
  title: string;
  text: string;
  /** the blocks of the slide, as the voice reads them, and where each stands on the picture (src/core/slidesNarration.ts) */
  say?: { t: string; b: [number, number, number, number] }[];
}
/** {word key: [translation, base form?, id in the Tanakh dictionary («Мои слова»)?]} */
/** слово текста → [перевод этой формы, основная форма, словарь (номер Стронга или h:<слово>), значение основной формы] */
export type RambamDict = Record<string, [string, string?, string?, string?]>;

const loads = new Map<string, Promise<unknown>>();
function load<T>(path: string): Promise<T | null> {
  if (!loads.has(path))
    loads.set(
      path,
      fetch(root() + path).then(
        // not ready — 404 (the dev server answers index.html: not JSON — the same)
        (r) => (r.ok ? r.json().catch(() => null) : null),
        () => (loads.delete(path), null),
      ),
    );
  return loads.get(path) as Promise<T | null>;
}
export const loadText = (id: string) => load<RambamText>(`rambam/text/${id}.json`);
export const loadSlides = (id: string) => load<{ slides: Slide[] }>(`rambam/slides/${id}/slides.json`).then((x) => x?.slides ?? null);
/** the language of the word dictionary: Russian, or English (owner, 02.12.2026: «давай английский»; German — not yet) */
export type RambamLang = 'ru' | 'en' | 'de';
export const rmLang = (locale: string): RambamLang => (locale === 'ru' || locale === 'de' ? locale : 'en');
export const loadDict = (lang: RambamLang = 'ru') => load<RambamDict>(`rambam/words/${lang}.json`);
/** terms of halachah, one short line each: t — {term key: [name, what it means]}, w — {word key: term key} */
export type RambamTerms = { t: Record<string, [string, string]>; w: Record<string, string> };
export const loadTerms = (lang: RambamLang = 'ru') => load<RambamTerms>(`rambam/words/terms-${lang}.json`);
/**
 * The slide images live in Cloudflare R2 (bucket `niflaot-rambam`, public URL): ≈ 1 MB a chapter, ≈ 1 GB a cycle — too much for
 * GitHub Pages. In git they wait in rambam-slides/<id>/ (not on the site); .github/workflows/rambam-slides.yml puts them in R2.
 */
export const SLIDES_URL = 'https://files.niflaot.app/';
export const slideSrc = (id: string, img: string) => `${SLIDES_URL}${id}/${img}`;
/** the slides of the day's chapter as one PDF, a slide a page (R2; built from the same slides by .github/workflows/tanya-slides-pdf.yml) */
export const rambamPdf = (id: string) => slideSrc(id, 'slides.pdf');

/** a word of the text → its key in the dictionary (as `key` in scripts/fetch-rambam.py) */
export function wordKey(w: string) {
  // ״ at the edges — quotation marks of a verse; inside — an abbreviation (עכו״ם)
  const k = w.replace(/[֑-ׇ]/g, '').replace(/[^א-ת״׳]/g, '').replace(/^״+|״+$/g, '');
  return /[א-ת]׳$/.test(k) ? k : k.replace(/^׳+|׳+$/g, '');
}

/** a word with its vowels — the key of a homograph (חֵלֶב / חָלָב, אִם / אֵם; as `vkey` in scripts/fetch-rambam.py):
 *  no cantillation, meteg, dagesh, quotation marks */
export function vocKey(w: string) {
  return w.normalize('NFD').replace(/[^א-ת\u05B0-\u05BB\u05C1\u05C2\u05C7]/g, '').normalize('NFC');
}
/** the dictionary entry of a word of the text: the homograph by its vowels, otherwise by its letters */
export const entryKey = <T,>(dict: Record<string, T> | null | undefined, w: string) =>
  dict && vocKey(w) in dict ? vocKey(w) : wordKey(w);

/** the halacha numbers in Hebrew letters (1 → א, 15 → טו, 16 → טז) */
export function heNum(n: number) {
  const ones = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'];
  const tens = ['', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ'];
  if (n === 15) return 'טו';
  if (n === 16) return 'טז';
  return tens[Math.floor(n / 10) % 10] + ones[n % 10];
}

export const DONE_KEY = 'niflaot:rambam-done';
const DONE_EVENT = 'niflaot:rambam-done';
export function readRambamDone(): Record<string, number> {
  try {
    const s = JSON.parse(localStorage.getItem(DONE_KEY) ?? 'null');
    return s && typeof s === 'object' ? s : {};
  } catch {
    return {};
  }
}
export function useRambamDone(): [Record<string, number>, (id: string, on: boolean) => void] {
  const [s, set] = useState(readRambamDone);
  useEffect(() => {
    const on = () => set(readRambamDone());
    window.addEventListener(DONE_EVENT, on);
    window.addEventListener('storage', on);
    return () => {
      window.removeEventListener(DONE_EVENT, on);
      window.removeEventListener('storage', on);
    };
  }, []);
  const mark = useCallback((id: string, on: boolean) => {
    const x = readRambamDone();
    const now = Math.floor(Date.now() / 1000);
    x[id] = on ? now : -now;
    try {
      localStorage.setItem(DONE_KEY, JSON.stringify(x));
    } catch {}
    window.dispatchEvent(new Event(DONE_EVENT));
    if (on) (markStudied(), earn('read', `rm:${id}`));
  }, []);
  return [s, mark];
}
