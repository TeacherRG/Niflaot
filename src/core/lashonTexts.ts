/**
 * «Святой язык» → «Тексты» (владелец, 01.12.2026: курс «стих → корень → форма» — словарь и грамматика вместе, из знакомых текстов:
 * сначала сидур: Модэ ани, благословения, Шма — дальше Амида, Ашрей, Алейну, ≈ 530 слов). Каждый текст — короткая дорога из четырёх юнитов, по порядку (`step`):
 *  1. «Слова текста» — новые слова словаря этого текста (ключ — номер слова, как в «Моих словах»), у каждого — его стих отсюда;
 *  2. «Грамматика» — 2–3 темы, которые в тексте встречаются чаще всего (ключи «Форм»), примеры — сначала из самого текста;
 *  3. «Спутники» — 8 самых частых слов Танаха, которых нет ни в одном пройденном тексте (стих-пример — из «Моих слов»);
 *  4. «Текст целиком» — стихи: перевод по словам, «что значит этот стих?», «составьте стих».
 * Данные — public/lashon/texts.json (scripts/lashon-texts.py), переводы и темы — src/lashon/texts.ts.
 */
import type { Locale } from '../i18n/config';
import { GLOSS, TEXTS, type TextInfo } from '../lashon/texts';
import type { Item, Unit, Verse } from './lashon';
import type { PForm, PVerse } from './lashonForms';
import { wordTranslit } from './lashonRead';
import { root } from './tanakh';
import { headOf, notInTanakh, type Dict } from './words';

/** слово текста: [иврит, номер слова ('' — нет в словаре, 'H' — Имя), приставки, букв приставок, окончание, букв окончания, глагол, имя] */
export type Tok = [string, string, string, number, string, number, string, string];
export interface RawText {
  id: string;
  verses: [string, Tok[]][];
  words: string[];
  extra: string[];
}
export interface TextsData {
  texts: RawText[];
}

let raw: Promise<TextsData | null> | null = null;
export function loadTexts(): Promise<TextsData | null> {
  return (raw ??= fetch(`${root()}lashon/texts.json`)
    .then((r) => (r.ok ? (r.json() as Promise<TextsData>) : null))
    .catch(() => null));
}

type Lang = 'ru' | 'en' | 'de';
const langOf = (l: Locale): Lang => (l === 'en' || l === 'de' ? l : 'ru');
/** подпись строки: где она в Танахе (Шма), иначе — название текста */
export const refLabel = (info: TextInfo, ref: string, l: Lang) => info.place?.[ref]?.[l] ?? info.title[l];
/** перевод слова не из словаря — по слову в любой записи знаков (сидур и этот файл пишут огласовки в разном порядке) */
const GLOSS_N = new Map(Object.entries(GLOSS).map(([k, v]) => [k.normalize('NFD'), v]));

/** юнит «Текст целиком»: элемент — стих (ключ `tx:<текст>:<место>`) */
export const isTextItem = (it: Pick<Item, 'key'>) => it.key.startsWith('tx:');
/** стих с Четырёхбуквенным Именем — не поле игры (ни плиток, ни «найдите») */
const hasName = (toks: Tok[]) => toks.some((t) => t[1] === 'H');

/** буквы формы глагола спереди и на конце — по её виду (וַיּ…, …תִּי) */
const shapeOf = (he: string): [number, number] => {
  if (!he.includes('…')) return [0, 0];
  const [a, b = ''] = he.split('…');
  const n = (x: string) => (x.match(/[א-ת]/g) ?? []).length;
  return [n(a), n(b)];
};

export interface TextUnitsInput {
  data: TextsData;
  dict: Dict;
  /** все элементы «Форм» (приставки, окончания, глагол, имя) и их стихи */
  forms: Item[];
  formVerses: PVerse[];
  /** стих-пример слова из «Моих слов» (для «спутников») */
  example: (id: string) => Verse | undefined;
  locale: Locale;
}

/** дорога «Тексты»: по 4 юнита на текст, `step` — номер текста */
export function textUnits({ data, dict, forms, formVerses, example, locale }: TextUnitsInput): Unit[] {
  const l = langOf(locale);
  const out: Unit[] = [];
  const met: Item[] = [];
  const verseItems: Item[] = [];
  data.texts.forEach((t, k) => {
    const info = TEXTS.find((x) => x.id === t.id);
    if (!info) return;
    const step = k + 1;
    const tr = (ref: string) => info.tr[ref]?.[l] ?? '';
    const verses = t.verses.map(([ref, toks]) => ({ ref, toks, words: toks.map((x) => x[0]), tr: tr(ref), label: refLabel(info, ref, l) }));
    const wordItem = (id: string, verse?: Verse): Item | null => {
      const w = dict.words.find((x) => x.id === id);
      if (!w || !dict.tr[id]) return null;
      const he = headOf(w);
      return { key: id, he, tr: dict.tr[id], root: w.root, verse, translit: wordTranslit(he, locale), ...(notInTanakh(w) ? { noTanakh: true } : {}) };
    };
    // 1. the words of the text, each with its verse here (the form it stands in)
    const words = t.words
      .map((id) => {
        const v = verses.find((x) => x.toks.some((tk) => tk[1] === id));
        const at = v ? v.toks.findIndex((tk) => tk[1] === id) : -1;
        return wordItem(id, v && !hasName(v.toks) ? { words: v.words, tr: v.tr, ref: v.label, at, form: v.words[at] } : v ? { words: v.words, tr: v.tr, ref: v.label } : undefined);
      })
      .filter((x): x is Item => !!x);
    // 2. the grammar: the forms of this text first, then the forms of the Prophets and Writings
    const pverses: PVerse[] = verses
      .filter((v) => !hasName(v.toks) && v.words.length <= 14)
      .map((v) => ({ words: v.words, tr: v.tr, ref: v.label, codes: v.toks.map((x) => x[2]), sfx: v.toks.map((x) => x[4]), vb: v.toks.map((x) => x[6]), nm: v.toks.map((x) => x[7]) }));
    const grammar = info.grammar
      .map((key): Item | null => {
        const it = forms.find((x) => x.key === key);
        if (!it) return null;
        const code = key.slice(3);
        const own: PForm[] = [];
        for (const v of verses)
          for (const x of v.toks) {
            const w = x[1] && x[1] !== 'H' ? dict.words.find((d) => d.id === x[1]) : undefined;
            if (!w || !dict.tr[w.id] || own.some((f) => f.he === x[0])) continue;
            const hit = key.startsWith('pf:') ? x[2] === code || (code.length === 1 && x[2].includes(code)) : key.startsWith('sf:') ? x[4] === code : key.startsWith('vb:') ? x[6] === code : x[7] === code;
            if (!hit) continue;
            const [pre, suf] = key.startsWith('pf:') ? [x[3], 0] : key.startsWith('sf:') ? [0, x[5]] : key.startsWith('vb:') ? shapeOf(it.he) : [0, code === 'nc' ? 0 : 2];
            own.push({ he: x[0], pre, suf, n: w.id, base: headOf(w), tr: dict.tr[w.id] });
          }
        const all: Item = { ...it, forms: [...own, ...(it.forms ?? []).filter((f) => !own.some((o) => o.he === f.he))] };
        return all;
      })
      .filter((x): x is Item => x !== null);
    // 3. the companions — the commonest words not in the texts, with their example verse
    const extra = t.extra.map((id) => wordItem(id, example(id))).filter((x): x is Item => !!x);
    // 4. the text: each verse, with the words glossed
    const vitems = verses.map(
      (v): Item => ({
        key: `tx:${t.id}:${v.ref}`,
        he: v.words.join(' '),
        tr: v.tr,
        note: v.label,
        verse: { words: v.words, tr: v.tr, ref: v.label },
        gloss: v.toks.map((x) => [x[0], glossOf(x, dict, l)] as [string, string]),
        ...(hasName(v.toks) ? { name: true } : {}),
      }),
    );
    // a prayer with one or two new words (the Torah blessings) — they join the companions: a unit of two makes no lesson
    const few = words.length < 3;
    if (few) extra.unshift(...words.splice(0));
    met.push(...words, ...extra);
    verseItems.push(...vitems);
    const unit = (id: string, track: Unit['track'], items: Item[], size: number, pool: Item[], extraFields: Partial<Unit> = {}) =>
      items.length && out.push({ id: `x-${t.id}-${id}`, track, n: step, step, text: t.id, items, size, pool, ...extraFields });
    unit('w', 'words', words, 5, [...met]);
    if (grammar.length) unit('g', 'forms', grammar, grammar.length, forms, { verses: grammar.every((it) => pverses.some((v) => carriersOf(v, it).length)) ? pverses : [...pverses, ...formVerses] });
    unit('c', 'words', extra, 4, [...met]);
    unit('t', 'words', vitems, 3, [...verseItems]);
  });
  return out;
}

/** приставки и окончания коротко — для перевода слова по частям: לְפָנֶיךָ — «к + лицо + твой» */
const PRE: Record<string, Record<Lang, string>> = {
  c: { ru: 'и', en: 'and', de: 'und' },
  d: { ru: 'этот', en: 'the', de: 'der' },
  b: { ru: 'в', en: 'in', de: 'in' },
  l: { ru: 'к', en: 'to', de: 'zu' },
  m: { ru: 'из', en: 'from', de: 'aus' },
  k: { ru: 'как', en: 'like', de: 'wie' },
  s: { ru: 'что', en: 'that', de: 'dass' },
};
const SUF: Record<string, Record<Lang, string>> = {
  '1cs': { ru: 'мой', en: 'my', de: 'mein' },
  '2ms': { ru: 'твой', en: 'your', de: 'dein' },
  '2fs': { ru: 'твой', en: 'your', de: 'dein' },
  '3ms': { ru: 'его', en: 'his', de: 'sein' },
  '3fs': { ru: 'её', en: 'her', de: 'ihr' },
  '1cp': { ru: 'наш', en: 'our', de: 'unser' },
  '2mp': { ru: 'ваш', en: 'your', de: 'euer' },
  '2fp': { ru: 'ваш', en: 'your', de: 'euer' },
  '3mp': { ru: 'их', en: 'their', de: 'ihr' },
  '3fp': { ru: 'их', en: 'their', de: 'ihr' },
};
/** у глагола окончание — кого: קִדְּשָׁנוּ «освятил нас», не «наш» */
const OBJ: Record<string, Record<Lang, string>> = {
  '1cs': { ru: 'меня', en: 'me', de: 'mich' },
  '2ms': { ru: 'тебя', en: 'you', de: 'dich' },
  '2fs': { ru: 'тебя', en: 'you', de: 'dich' },
  '3ms': { ru: 'его', en: 'him', de: 'ihn' },
  '3fs': { ru: 'её', en: 'her', de: 'sie' },
  '1cp': { ru: 'нас', en: 'us', de: 'uns' },
  '2mp': { ru: 'вас', en: 'you', de: 'euch' },
  '2fp': { ru: 'вас', en: 'you', de: 'euch' },
  '3mp': { ru: 'их', en: 'them', de: 'sie' },
  '3fp': { ru: 'их', en: 'them', de: 'sie' },
};
/**
 * a word of the text in the site's language: the dictionary's first meaning, with the prefixes and the ending as parts
 * («к + лицо + твой»); a word not in it — `GLOSS`; a Name — «Имя Всевышнего»
 */
function glossOf(x: Tok, dict: Dict, l: Lang): string {
  if (x[1] === 'H') return { ru: 'Имя Всевышнего', en: 'the Name of G-d', de: 'der Name G-ttes' }[l];
  const own = GLOSS_N.get(x[0].normalize('NFD'))?.[l];
  if (own) return own;
  if (!x[1] || !dict.tr[x[1]]) return '';
  const base = dict.tr[x[1]].split(';')[0].trim();
  // the article — not in the parts: Russian has none, and its unit teaches it
  const pre = [...x[2]].filter((c) => c !== 'd').map((c) => PRE[c]?.[l]).filter(Boolean);
  const verb = (dict.words.find((w) => w.id === x[1])?.pos ?? '').startsWith('v');
  const suf = x[4] ? (verb ? OBJ : SUF)[x[4]]?.[l] : '';
  return [...pre, base, ...(suf ? [suf] : [])].join(' + ');
}

/** the words of a verse with this item's form (the same as `carriers` in lashonForms — here without the import cycle) */
function carriersOf(v: PVerse, it: Item): number[] {
  const code = it.key.slice(3);
  const marks = it.key.startsWith('nm:') ? v.nm ?? [] : it.key.startsWith('vb:') ? v.vb ?? [] : it.key.startsWith('sf:') ? v.sfx ?? [] : v.codes ?? [];
  return marks.map((c, i) => (c && (it.key.startsWith('pf:') ? (code.length > 1 ? c.startsWith(code) : c.includes(code)) : c === code) ? i : -1)).filter((i) => i >= 0);
}

export { TEXTS, type TextInfo };
