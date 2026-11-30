/**
 * Пословный немецкий перевод сидура: файл и разделы молитвы, где он есть. Ключ словаря — слово без огласовок (слова через макаф — одно);
 * ключ «слово следующее» — значение слова перед этим следующим (אל תשיבנו — «nicht», а не «G-tt»); ключ с огласовками — когда
 * у одних букв разные слова (מֶלֶךְ / מָלָךְ). Порядок поиска: «слово следующее», с огласовками, без огласовок.
 * Имена — G-tt, der Ewige; полноту словарей проверяет `scripts/check-reading.ts`.
 */
import type { Prayer } from './siddur';

export const GLOSS_DE: Partial<Record<Prayer, { url: string; sections?: string[] }[]>> = {
  shacharit: [
    { url: '/reading/siddur/morning-blessings-de.json', sections: ['Shacharit/Morning Blessings'] },
    // Псукей де-зимра — от «Ґоду» до «Иштабах» (владелец, 30.11.2026)
    { url: '/reading/siddur/pesukei-dezimra-de.json', sections: ['Shacharit/Hodu', 'Shacharit/Pesukei Dezimra'] },
  ],
  mincha: [{ url: '/reading/siddur/mincha-de.json' }],
  maariv: [{ url: '/reading/siddur/maariv-de.json' }],
};

/** словарь раздела молитвы, если для него есть пословный перевод */
export const glossFor = (prayer: Prayer, section: string) => GLOSS_DE[prayer]?.find((g) => !g.sections || g.sections.includes(section));

/** слово без огласовок и макафа */
export const normalizeGlossWord = (x: string) => x.normalize('NFD').replace(/[\u0591-\u05C7]/g, '').replace(/[־]/g, '');
/** слово с огласовками (без знаков кантилляции, метега и макафа): מֶלֶךְ «König» и מָלָךְ «regiert» — разные ключи */
export const vocalGlossWord = (x: string) => x.normalize('NFD').replace(/[\u0591-\u05AF\u05BD-\u05C0\u05C3-\u05C6]/g, '');

/** перевод слова `k` строки (слова — как на странице, без «׃»); нет в словаре — undefined */
export function glossWord(glossary: Record<string, string>, words: string[], k: number): string | undefined {
  const w = normalizeGlossWord(words[k]);
  const next = words[k + 1];
  return (next !== undefined ? glossary[`${w} ${normalizeGlossWord(next)}`] : undefined) ?? glossary[vocalGlossWord(words[k])] ?? glossary[w];
}
