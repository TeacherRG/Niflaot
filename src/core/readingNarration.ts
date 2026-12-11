/**
 * «Слушать» on the pages of «Святое чтение» that have no recording of a reader (owner, 10.12.2026: «поставь на разделы Святого чтения,
 * которых нет у нас озвученных, кроме Сидура и Теґилим, озвучку как на Невиим»): «Основы веры» (13 principles, Shaar ha-bitachon, the Ten
 * Commandments), the Ramban's letter and «Хумаш — глава недели». The Hebrew text read by the male voice of Gemini TTS, the Names said as in
 * learning (`heSpoken` — Hashem, Elokim…), the cantillation marks dropped; the Ramban's letter — also in the project's translation.
 * Each part lists what it reads (`seg`): the page lights the word that is heard. Built on the page and by scripts/prerender.ts
 * (dist/tts/<lang>/<slug>.json — the worker reads the text from there), the same code, so the parts' addresses agree.
 */
import { MAX_PART, NARRATION_VERSION, partHash, type Narration, type NarrationLang, type NarrationPart } from './speech';
import { countWords, heSpoken } from './tanakhNarration';
import { hemshechNarration } from './hemshechNarration';

/** the worker's slug of a text of «Святое чтение»: `reading-ani-maamin`, `reading-ramban` */
export const textSlug = (id: string) => `reading-${id}`;
/** the worker's slug of a book of the Chumash: `chumash-genesis` (all its aliyot in one file) */
export const chumashSlug = (book: string) => `chumash-${book.toLowerCase()}`;
/** the element a part reads from: a paragraph of a text (`rd|<i>`) or a verse of the Chumash (`<book>-<chapter>-<verse>|he`) */
export const textKey = (i: number) => `rd|${i}`;
export const verseKey = (book: string, ref: string) => {
  const [c, v] = ref.split(':');
  return `${book}-${c}-${v}|he`;
};

/** abbreviations the voice would spell out letter by letter */
const ABBR: [RegExp, string][] = [
  [/(?<![א-ת֑-ׇ])ה['׳](?![א-ת])/g, 'הַשֵּׁם'],
  [/(?<![א-ת֑-ׇ])וגו['׳]/g, 'וְגוֹמֵר'],
  [/(?<![א-ת֑-ׇ])ז["״]ל/g, 'זִכְרוֹנוֹ לִבְרָכָה'],
];

/** a Hebrew paragraph or verse as said: the abbreviations in words, the cantillation and meteg dropped, the Names as in learning */
export function heReading(s: string): string {
  let x = s.replace(/<[^>]+>/g, ' ').replace(/[֑-ֽ֯]/g, '');
  for (const [re, to] of ABBR) x = x.replace(re, to);
  return heSpoken(x);
}

export interface HeItem {
  /** the element of the page (`data-read`) */
  key: string;
  he: string;
}

/**
 * Hebrew items in parts of ≤ MAX_PART, a group by group (an aliyah starts a part of its own — so the parts of a page that shows only some
 * aliyot are the same as the ones in the book's file). `label` — what the player shows for a group.
 */
export async function hebrewGroups(groups: { label: string; items: HeItem[] }[]): Promise<Narration> {
  const parts: Omit<NarrationPart, 'h'>[] = [];
  for (const g of groups) {
    let text = '';
    let seg: NonNullable<NarrationPart['seg']> = [];
    let k = 0;
    const flush = () => {
      if (text) parts.push({ label: k++ ? `${g.label} (${k})` : g.label, text, seg });
      text = '';
      seg = [];
    };
    for (const it of g.items) {
      const said = heReading(it.he);
      if (!said) continue;
      if (text && text.length + said.length + 1 > MAX_PART) flush();
      text = text ? `${text}\n${said}` : said;
      seg.push({ k: it.key, n: countWords(said) });
    }
    flush();
  }
  return { v: NARRATION_VERSION, lang: 'he', parts: await Promise.all(parts.map(async (p) => ({ ...p, h: await partHash('he', p.text) }))) };
}

/** a text of «Святое чтение» in Hebrew, paragraph by paragraph */
export const textHebrew = (title: string, verses: string[]) => hebrewGroups([{ label: title, items: verses.map((he, i) => ({ key: textKey(i), he })) }]);

/** the title said before a translation — fixed here, so the page (whatever its interface language) and the build say the same */
const TITLES: Record<string, Record<NarrationLang, string>> = {
  ramban: { ru: 'Письмо Рамбана', en: 'The Letter of the Ramban', de: 'Der Brief des Ramban' },
};

/** a text in the project's translation (the Ramban's letter): the title, then the paragraphs; null — no translation in `lang` */
export const textTranslation = (id: string, paras: string[] | undefined, lang: NarrationLang) =>
  paras?.length && TITLES[id] ? hemshechNarration(TITLES[id][lang], paras, lang, textKey) : Promise.resolve(null);

/** one aliyah of the Chumash: its verses `[ref, he]` */
export const aliyahItems = (book: string, verses: [string, string][]): HeItem[] => verses.map(([r, he]) => ({ key: verseKey(book, r), he }));
