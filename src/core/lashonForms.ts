/**
 * «Святой язык» → линия «Формы», ступень «Приставки» (владелец, 28.11.2026: «три линии — слова, формы, текст»): буквы ו ה ב ל מ כ ש,
 * которые прирастают к слову спереди. Данные — public/lashon/forms.json (scripts/lashon-forms.py): настоящие формы Пророков и Писаний
 * с приставками (основа — частое существительное, не Имя), их основы с переводом и короткие стихи с разметкой приставок по словам.
 */
import type { Item, Unit, Verse } from './lashon';
import type { Locale } from '../i18n/config';
import { root } from './tanakh';
import { BOOKS } from './tanakhCycle';

export type PrefixCode = 'c' | 'd' | 'b' | 'l' | 'm' | 'k' | 's' | 'cd' | 'cb' | 'cl' | 'cm' | 'ck';

/** a real form with prefixes: the word as it stands in the verse, its base (dictionary form), the base's translation */
export interface PForm {
  he: string;
  /** how many letters in front are prefixes */
  pre: number;
  /** the base: its number (Strong), dictionary form and translation */
  n: string;
  base: string;
  tr: string;
}

type L = Record<'ru' | 'en' | 'de', string>;
const T = (ru: string, en: string, de: string): L => ({ ru, en, de });

/** the prefixes in the order they are taught: the commonest first, the pairs last */
export const PREFIXES: { code: PrefixCode; he: string; tr: L; note: L }[] = [
  {
    code: 'c', he: 'וְ', tr: T('«и»', '“and”', '„und“'),
    note: T('Перед ב, מ, פ и перед буквой со шва читается «у»: וּ.', 'Before ב, מ, פ and before a letter with sheva it is read “u”: וּ.', 'Vor ב, מ, פ und vor einem Buchstaben mit Schwa liest man „u“: וּ.'),
  },
  {
    code: 'd', he: 'הַ', tr: T('артикль «этот, тот самый»', 'the article “the”', 'der Artikel „der, die, das“'),
    note: T('После הַ следующая буква обычно с точкой внутри — удваивается: הַמֶּלֶךְ «этот царь».', 'After הַ the next letter usually gets a dot — it is doubled: הַמֶּלֶךְ “the king”.', 'Nach הַ bekommt der nächste Buchstabe meist einen Punkt — er wird verdoppelt: הַמֶּלֶךְ „der König“.'),
  },
  {
    code: 'b', he: 'בְּ', tr: T('«в, на, с (помощью)»', '“in, on, with”', '„in, an, mit“'),
    note: T('בַּ с патахом — ה спряталась внутрь: «в этом»: בַּבַּיִת «в доме».', 'בַּ with patach — the ה is hidden inside: “in the”: בַּבַּיִת “in the house”.', 'בַּ mit Patach — das ה steckt darin: „im“: בַּבַּיִת „im Haus“.'),
  },
  {
    code: 'l', he: 'לְ', tr: T('«к, для»', '“to, for”', '„zu, für“'),
    note: T('לַ с патахом — «к этому»: לַמֶּלֶךְ «к царю».', 'לַ with patach — “to the”: לַמֶּלֶךְ “to the king”.', 'לַ mit Patach — „zum“: לַמֶּלֶךְ „zum König“.'),
  },
  {
    code: 'm', he: 'מִ', tr: T('«из, от»', '“from, out of”', '„aus, von“'),
    note: T('Часто следующая буква удваивается: מִבַּיִת; перед א, ע, ר — מֵ: מֵאֶרֶץ.', 'Often the next letter is doubled: מִבַּיִת; before א, ע, ר — מֵ: מֵאֶרֶץ.', 'Oft wird der nächste Buchstabe verdoppelt: מִבַּיִת; vor א, ע, ר — מֵ: מֵאֶרֶץ.'),
  },
  {
    code: 'k', he: 'כְּ', tr: T('«как, подобно»', '“like, as”', '„wie“'),
    note: T('כַּ с патахом — «как этот»: כָּעָם «как народ».', 'כַּ with patach — “like the”: כָּעָם “like the people”.', 'כַּ mit Patach — „wie das“: כָּעָם „wie das Volk“.'),
  },
  {
    code: 's', he: 'שֶׁ', tr: T('«который, что»', '“who, which, that”', '„der, welcher, dass“'),
    note: T('В Танахе редкая: в Коэлет, Шир ґа-ширим и Теґилим. Обычно вместо неё — отдельное слово אֲשֶׁר.', 'Rare in Tanakh: in Kohelet, Shir HaShirim and Tehillim. Usually the separate word אֲשֶׁר stands instead.', 'Im Tanach selten: in Kohelet, Schir haSchirim und Tehillim. Meist steht stattdessen das Wort אֲשֶׁר.'),
  },
  { code: 'cd', he: 'וְהַ', tr: T('«и» + артикль', '“and the”', '„und der/die/das“'), note: T('Две приставки подряд: сначала ו, потом ה.', 'Two prefixes in a row: first ו, then ה.', 'Zwei Vorsilben hintereinander: erst ו, dann ה.') },
  { code: 'cb', he: 'וּבְ', tr: T('«и в»', '“and in”', '„und in“'), note: T('ו перед ב читается «у»: וּבְ.', 'ו before ב is read “u”: וּבְ.', 'ו vor ב liest man „u“: וּבְ.') },
  { code: 'cl', he: 'וּלְ', tr: T('«и к, и для»', '“and to, and for”', '„und zu, und für“'), note: T('ו перед буквой со шва читается «у»: וּלְ.', 'ו before a letter with sheva is read “u”: וּלְ.', 'ו vor einem Buchstaben mit Schwa liest man „u“: וּלְ.') },
  { code: 'cm', he: 'וּמִ', tr: T('«и из, и от»', '“and from”', '„und aus, und von“'), note: T('ו перед מ читается «у»: וּמִ.', 'ו before מ is read “u”: וּמִ.', 'ו vor מ liest man „u“: וּמִ.') },
  { code: 'ck', he: 'וּכְ', tr: T('«и как»', '“and like”', '„und wie“'), note: T('Две приставки: «и» и «как».', 'Two prefixes: “and” and “like”.', 'Zwei Vorsilben: „und“ und „wie“.') },
];

/** the units of the step «Приставки»: ו ה ב ל; מ כ ש; the pairs */
const UNITS: PrefixCode[][] = [['c', 'd', 'b', 'l'], ['m', 'k', 's'], ['cd', 'cb', 'cl', 'cm', 'ck']];
/** a prefix with fewer real forms than this is left out (ש — when the data is thin) */
const MIN_FORMS = 2;

interface Raw {
  forms: Record<PrefixCode, [string, string][]>;
  words: Record<string, [string, string, string, string]>;
  verses: [string, string, string[], string, string, string][];
}
let raw: Promise<Raw | null> | null = null;
export function loadForms(): Promise<Raw | null> {
  return (raw ??= fetch(`${root()}lashon/forms.json`)
    .then((r) => (r.ok ? (r.json() as Promise<Raw>) : null))
    .catch(() => null));
}

const LANG_AT = { ru: 1, en: 2, de: 3 } as const;
const VERSE_TR = { ru: 3, en: 4, de: 5 } as const;

/** a verse of the forms data: words, translation, place; `codes` — the prefixes of each word ('' — none) */
export interface PVerse extends Verse {
  codes: string[];
}

/** the units of «Приставки» built from the data, in the site's language */
export function formUnits(data: Raw, locale: Locale): Unit[] {
  const lang = locale === 'en' || locale === 'de' ? locale : 'ru';
  const formOf = (code: PrefixCode) =>
    (data.forms[code] ?? []).map(([he, n]): PForm => ({ he, pre: code.length, n, base: data.words[n][0], tr: data.words[n][LANG_AT[lang]] }));
  const verses: PVerse[] = data.verses.map(([key, he, codes, ...tr]) => {
    const [slug, cv] = key.split(' ');
    const book = BOOKS.find((b) => b.slug === slug);
    return { words: he.split(' '), codes, tr: tr[VERSE_TR[lang] - 3], ref: `${book ? book.name[lang] : slug} ${lang === 'de' ? cv.replace(':', ',') : cv}` };
  });
  const items = PREFIXES.map((p): Item & { forms: PForm[] } => ({ key: `pf:${p.code}`, he: p.he, tr: p.tr[lang], note: p.note[lang], forms: formOf(p.code) })).filter(
    (it) => it.forms.length >= MIN_FORMS,
  );
  const units = UNITS.map((codes, i): Unit => {
    const its = codes.map((c) => items.find((it) => it.key === `pf:${c}`)).filter((x): x is (typeof items)[number] => !!x);
    return { id: `pf-${i + 1}`, track: 'forms', n: i + 1, items: its, size: its.length, pool: items, verses };
  }).filter((u) => u.items.length);
  return units;
}

/** the code of a prefix item ('pf:cd' → 'cd') */
export const codeOf = (it: Item) => it.key.slice(3) as PrefixCode;
/** a word of a verse carries this prefix: one letter — anywhere in its prefixes (וּבְ has a ב), a pair — the prefixes begin with it */
export const hasPrefix = (codes: string, code: PrefixCode) => (code.length > 1 ? codes.startsWith(code) : codes.includes(code));
