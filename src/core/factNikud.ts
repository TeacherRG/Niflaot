/**
 * Огласовки на карточках «Знаете ли вы?» (владелец, 08.12.2026: «везде Тора с огласовками»). Данные — `factNikud.json`
 * (собирает `scripts/fact-nikud.ts`: слова Торы — из Ленинградского кодекса, слова комментария — `factNikudExtra.json`).
 */
import type { Lesson } from '../lessons/types';
import NIKUD from './factNikud.json';
import { displayNames } from './names';

/** Letters only: no vowels, no cantillation, no geresh. */
export const plainHe = (s: string) => s.replace(/[\u0591-\u05C7\u05F3\u05F4'"]/g, '');
/** Vowels stay; cantillation, meteg and the extraordinary dots (אֵלָיו, וַיִּשָּׁקֵהוּ) go. */
export const stripTaamim = (s: string) => s.replace(/[\u0591-\u05AF\u05BD\u05C4\u05C5]/g, '');

/** Hebrew phrases of the lessons that the cards show besides equalities and hints (none yet). */
export const factPhrases = (_l: Lesson[]): string[] => [];

const MAP = NIKUD as Record<string, string>;

/** The Names on screen, as everywhere in the lessons: ה׳, אֱלֹקִים. */
function names(s: string) {
  const M = '[\\u05B0-\\u05C7]*';
  const yhwh = new RegExp(`\u05D9${M}\u05D4${M}\u05D5${M}\u05D4${M}$`);
  const elohim = new RegExp(`(\u05D0\u05B1${M}\u05DC${M})\u05D4(${M}\u05D9${M}\u05DD)`, 'g');
  return s
    .split(' ')
    .map((w) => (/^[\u05D5\u05D4\u05D1\u05DB\u05DC\u05DE\u05E9]*\u05D9\u05D4\u05D5\u05D4$/.test(plainHe(w)) ? w.replace(yhwh, '\u05D4\u05F3') : w))
    .join(' ')
    .replace(elohim, '$1\u05E7$2');
}

/** The phrase with vowels (single letters and unknown phrases — as they are, the Names as on screen). */
export const voc = (he: string) => {
  const v = MAP[he];
  return v ? names(v) : displayNames(he);
};

/** A side of an equality with vowels — word by word where it is a sum of two: «זנב + תאוה». */
export const vocSide = (side: string) => side.split(' + ').map(voc).join(' + ');

/** Hebrew inside a sentence of the card («Слово ויתנכר = 686…»): a known phrase or word gets its vowels. */
export const vocText = (s: string) =>
  s.replace(/[א-ת]+(?:[ ־][א-ת]+)*/g, (run) => (MAP[run] ? voc(run) : run.split(' ').map((w) => (MAP[w] ? voc(w) : w)).join(' ')));
