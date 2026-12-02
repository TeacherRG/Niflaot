/**
 * «Слушать» for the passage of the day of the Prophets / Writings (TanakhPage.tsx): the verses in translation, each
 * with Metzudat David's explanation, chapter by chapter. Built from the day's file public/tanakh/<date>.json — in the
 * browser (the page has it loaded) and in the worker (assistant/src/tts.ts fetches the same file from the site), so the
 * parts and their addresses (`partHash`) come out the same in both, and the worker speaks only the site's own text.
 * Two ways: the translation with Metzudat David (the project's translation where the whole day is translated, as on the
 * page, otherwise English — JPS), or `he` — the Hebrew verses alone, vowelled, the Names said as in learning (`heSpoken`:
 * Hashem, Elokim…; owner, 02.12.2026). Each part lists what it reads (`seg`): the page lights the word that is heard.
 */
import { BOOKS, type Section } from './tanakhCycle';
import { MAX_PART, NARRATION_VERSION, paragraphs, partHash, sentence, spoken, type Narration, type NarrationLang, type NarrationPart, type SpokenLang } from './speech';

/** what is read of a day's file (DayContent of src/core/tanakh.ts — not imported: that module is the browser's) */
interface DayVerse {
  b: string;
  c: number;
  v: number;
  he: string;
  en: string;
  ru?: string;
  de?: string;
  md?: { ru?: string[]; en?: string[]; de?: string[] };
}
export type SpokenDay = Record<Section, { verses: DayVerse[] }>;

const SECTION_NAME = {
  neviim: { ru: 'Пророки', en: 'The Prophets', de: 'Die Propheten' },
  ketuvim: { ru: 'Писания', en: 'The Writings', de: 'Die Schriften' },
} as const;
const CHAPTER = { ru: 'глава', en: 'chapter', de: 'Kapitel' } as const;
const MD = { ru: 'Мецудат Давид', en: 'Metzudat David', de: 'Metzudat David' } as const;

/** the slug of a day's section at the worker: `neviim-2026-10-22` */
export const tanakhSlug = (section: Section, date: string) => `${section}-${date}`;
export const parseTanakhSlug = (slug: string) => {
  const m = slug.match(/^(neviim|ketuvim)-(\d{4}-\d{2}-\d{2})$/);
  return m ? { section: m[1] as Section, date: m[2] } : null;
};

/** the language the day is read in: the project's translation where the whole day has it (both sections), else English */
export const tanakhLang = (day: SpokenDay, locale: string): NarrationLang => {
  const l = locale === 'ru' || locale === 'de' ? locale : 'en';
  if (l === 'en') return 'en';
  return (['neviim', 'ketuvim'] as const).every((s) => day[s].verses.every((v) => v[l])) ? l : 'en';
};

const verseText = (v: DayVerse, lang: NarrationLang) => (lang === 'en' ? v.en : v[lang]) ?? '';

/** the element of the page a part reads from: `<book>-<chapter>-<verse>|t` (the translation), `|md<k>` (Metzudat David's k-th comment), `|he` */
export const readKey = (v: { b: string; c: number | string; v: number | string }, what: string) => `${v.b}-${v.c}-${v.v}|${what}`;
/** words as the parts count them (the text split by spaces) */
export const countWords = (s: string) => s.split(/\s+/).filter(Boolean).length;

const HE_PREFIX = 'ובכלמהש';
const bare = (w: string) => w.replace(/[\u0591-\u05C7]/g, '');
/** the index in `w` of its n-th letter (letters — א…ת; the marks after a letter belong to it) */
function letterAt(w: string, n: number) {
  let k = -1;
  for (let i = 0; i < w.length; i++) if (/[א-ת]/.test(w[i]) && ++k === n) return i;
  return -1;
}
/** the word with its n-th letter swapped for another (its vowel stays) */
const swap = (w: string, n: number, letter: string) => {
  const i = letterAt(w, n);
  return i < 0 ? w : w.slice(0, i) + letter + w.slice(i + 1);
};

/**
 * One Hebrew word as said when learning (not in prayer): the Four-Letter Name — «הַשֵּׁם» (with the vowels of Elokim —
 * «אֱלֹקִים»), אֱלֹהִים… — with ק, יָהּ — «קָהּ», שַׁדַּי — «שַׁקַּי», אֲדֹנָי (the Name, kamatz under the nun) — «אֲדוֹשֵׁם», צְבָאוֹת after a
 * Name — «צְבָקוֹת». A prefix (וְ, לַ, בֵּ…) stays. `name` — whether the word was a Name (for צבאות after it).
 */
export function heWord(w: string, afterName: boolean): { w: string; name: boolean } {
  const letters = bare(w);
  for (let p = 0; p <= 2 && p < letters.length; p++) {
    if (p && !HE_PREFIX.includes(letters[p - 1])) break;
    const rest = letters.slice(p);
    const start = letterAt(w, p);
    const head = start < 0 ? '' : w.slice(0, start);
    const tail = start < 0 ? w : w.slice(start);
    // with the vowels of Elokim (hataf segol or hirik — יֱהֹוִה, יְהֹוִה) it is read Elokim
    if (rest === 'יהוה') return { w: head + (/[\u05B1\u05B4]/.test(tail) ? 'אֱלֹקִים' : 'הַשֵּׁם'), name: true };
    if (/^אלהי/.test(rest)) return { w: swap(w, p + 2, 'ק'), name: true };
    if (rest === 'אלוה') return { w: swap(w, p + 3, 'ק'), name: true };
    if (rest === 'יה' && /הּ/.test(tail)) return { w: swap(w, p, 'ק'), name: true };
    if (rest === 'שדי' && /\u05C1/.test(tail) && /ד\u05BC|ד[\u05B0-\u05BB]*\u05BC/.test(tail)) return { w: swap(w, p + 1, 'ק'), name: true };
    if (rest === 'אדני' && /נ[\u05B0-\u05BC]*\u05B8/.test(tail)) return { w: head + 'אֲדוֹשֵׁם', name: true };
    if (rest === 'צבאות' && afterName) return { w: swap(w, p + 2, 'ק'), name: true };
  }
  if (/הללויה$/.test(letters)) return { w: swap(w, letters.length - 2, 'ק'), name: true };
  return { w, name: false };
}

/** a Hebrew verse to be said: the Names as in learning, the paseq dropped, the sof pasuq a full stop */
export function heSpoken(he: string): string {
  let after = false;
  return he
    .replace(/׀/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map((tok) =>
      tok
        .split('־')
        .map((w) => {
          // the brackets of a ketiv / qere stay around the word
          const [, open, word, close] = w.replace(/׃/g, '').match(/^([[(]*)(.*?)([\])]*)$/)!;
          const r = heWord(word, after);
          after = r.name;
          return open + r.w + close + (w.endsWith('׃') ? '.' : '');
        })
        .join('־'),
    )
    .join(' ');
}

/** the parts of one section of a day in `lang` (as `tanakhLang` chose it); null — nothing to read */
export async function tanakhNarration(day: SpokenDay, section: Section, lang: SpokenLang): Promise<Narration | null> {
  const verses = day[section]?.verses ?? [];
  if (!verses.length) return null;
  if (lang === 'he') return hebrewNarration(verses);
  const name = (slug: string) => BOOKS.find((b) => b.slug === slug)?.name[lang] ?? slug;
  const parts: Omit<NarrationPart, 'h'>[] = [];
  let text = '';
  let seg: NonNullable<NarrationPart['seg']> = [];
  let first: DayVerse | null = null;
  let last: DayVerse | null = null;
  const label = () =>
    !first || !last ? '' : `${name(first.b)} ${first.c}:${first.v}${first === last ? '' : first.c === last.c ? `–${last.v}` : `–${last.c}:${last.v}`}`;
  const flush = () => {
    if (text) parts.push({ label: label(), text, seg });
    text = '';
    seg = [];
    first = last = null;
  };

  // the first part is short — the section and the range: playback starts at once
  const a = verses[0];
  const z = verses[verses.length - 1];
  const intro = `${sentence(SECTION_NAME[section][lang])} ${sentence(`${name(a.b)} ${a.c}:${a.v}–${z.b === a.b ? '' : `${name(z.b)} `}${z.c}:${z.v}`)}`;
  parts.push({ label: SECTION_NAME[section][lang], text: intro, seg: [{ n: countWords(intro) }] });

  verses.forEach((v, i) => {
    const prev = verses[i - 1];
    const block = [
      ...(!prev || prev.b !== v.b || prev.c !== v.c ? [sentence(`${name(v.b)}, ${CHAPTER[lang]} ${v.c}`)] : []),
      ...paragraphs(verseText(v, lang)),
      ...(v.md?.[lang]?.length ? [`${MD[lang]}: ${v.md[lang]!.flatMap(paragraphs).join(' ')}`] : []),
    ]
      .map((p) => spoken(p, lang))
      .join('\n\n');
    if (text && text.length + block.length + 2 > MAX_PART) flush();
    text = text ? `${text}\n\n${block}` : block;
    // what the block reads, word by word: the heading, the verse, Metzudat David's name and each comment (the counts are
    // of the pieces said one by one — the text itself is said as a whole, its address unchanged)
    if (!prev || prev.b !== v.b || prev.c !== v.c) seg.push({ n: countWords(spoken(sentence(`${name(v.b)}, ${CHAPTER[lang]} ${v.c}`), lang)) });
    seg.push({ k: readKey(v, 't'), n: countWords(paragraphs(verseText(v, lang)).map((p) => spoken(p, lang)).join(' ')) });
    const md = v.md?.[lang] ?? [];
    if (md.length) {
      seg.push({ n: countWords(`${MD[lang]}:`) });
      md.forEach((c, k) => seg.push({ k: readKey(v, `md${k}`), n: countWords(paragraphs(c).map((p) => spoken(p, lang)).join(' ')) }));
    }
    first ??= v;
    last = v;
  });
  flush();
  return { v: NARRATION_VERSION, lang, parts: await Promise.all(parts.map(async (p) => ({ ...p, h: await partHash(lang, p.text) }))) };
}

/** the Hebrew verses alone, in parts of ≤ MAX_PART, each verse lit as it is read */
async function hebrewNarration(verses: DayVerse[]): Promise<Narration> {
  const parts: Omit<NarrationPart, 'h'>[] = [];
  let text = '';
  let seg: NonNullable<NarrationPart['seg']> = [];
  let first: DayVerse | null = null;
  let last: DayVerse | null = null;
  const label = () => {
    if (!first || !last) return '';
    const b = BOOKS.find((x) => x.slug === first!.b);
    // the numbers isolated left to right: next to the Hebrew name they would otherwise come out reversed
    return `${b?.he ?? first.b} \u2066${first.c}:${first.v}${first === last ? '' : first.c === last.c ? `–${last.v}` : `–${last.c}:${last.v}`}\u2069`;
  };
  for (const v of verses) {
    const said = heSpoken(v.he);
    if (!said) continue;
    if (text && text.length + said.length + 1 > MAX_PART) {
      parts.push({ label: label(), text, seg });
      text = '';
      seg = [];
      first = null;
    }
    text = text ? `${text}\n${said}` : said;
    seg.push({ k: readKey(v, 'he'), n: countWords(said) });
    first ??= v;
    last = v;
  }
  if (text) parts.push({ label: label(), text, seg });
  return { v: NARRATION_VERSION, lang: 'he', parts: await Promise.all(parts.map(async (p) => ({ ...p, h: await partHash('he', p.text) }))) };
}
