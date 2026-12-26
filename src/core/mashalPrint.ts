/**
 * «Профессиональная притча» на бумаге (владелец, 25.12.2026: «сделай возможность печати. Человек выбирает свою профессию
 * и печатает наш материал»): лист дня — притча маамара и история выбранной профессии рядом, два задания (пары и вопрос),
 * а ниже линии сгиба — ответы и вывод. Чистый модуль: что и в каком порядке стоит на листе — одинаково на странице
 * (MashalPrint.tsx) и в проверке (scripts/check-mashal.ts).
 *
 * Порядок образов и вариантов ответа — тот же, что в игре (те же зёрна `shuffled`): лист и экран не спорят. Одно
 * отличие: если образы легли ровно против своих мыслей («1 — А, 2 — Б, 3 — В»), на бумаге они сдвигаются на один —
 * иначе задание решается, не читая.
 */
import { shuffled, type MashalCard } from './mashalRules';

export const MASHAL_PRINT_KEY = 'niflaot:mashal-print';
export interface PrintOptions {
  /** ниже линии сгиба — ответы (без них на листе остаётся только вывод) */
  answers: boolean;
}
/** что включить в лист — только на устройстве; профессия листа не хранится: печать начинает с профессии игры */
export function readPrintOptions(): PrintOptions {
  try {
    const o = JSON.parse(localStorage.getItem(MASHAL_PRINT_KEY) ?? '{}');
    return { answers: o?.answers !== false };
  } catch {
    return { answers: true };
  }
}
export function savePrintOptions(o: PrintOptions) {
  try {
    localStorage.setItem(MASHAL_PRINT_KEY, JSON.stringify(o));
  } catch {
    /* запись закрыта — выбор живёт до ухода со страницы */
  }
}

export interface PaperDay {
  /** образы притчи маамара в порядке листа; `pair` — номер пары (мысли), чей это образ */
  images: { pair: number; text: string }[];
  /** для каждой мысли главы по порядку — место её образа на листе (0 — первая буква) */
  key: number[];
  /** варианты ответа в порядке листа */
  options: { text: string; ok: boolean }[];
  /** место верного варианта */
  right: number;
}

/** что стоит на листе дня: образы и варианты — в порядке игры; образы не лежат ровно против своих мыслей */
export function paperDay(card: MashalCard, maamarId: string, day: number): PaperDay {
  const n = card.pairs.length;
  let order = shuffled(
    Array.from({ length: n }, (_, k) => k),
    `${maamarId}:${day}:${card.pairs.map((p) => p.m).join('|')}`,
  );
  if (n > 1 && order.every((k, i) => k === i)) order = [...order.slice(1), order[0]];
  const images = order.map((pair) => ({ pair, text: card.pairs[pair].m }));
  const key = card.pairs.map((_, pair) => order.indexOf(pair));
  const options = shuffled([{ text: card.break.right, ok: true }, ...card.break.wrong.map((text) => ({ text, ok: false }))], `${maamarId}:${day}:${card.break.right}`);
  return { images, key, options, right: options.findIndex((o) => o.ok) };
}

const LETTERS: Record<string, string> = { ru: 'АБВГДЕ', uk: 'АБВГДЕ', he: 'אבגדהו' };
/** буква образа или варианта ответа на листе: А–Г по-русски и по-украински, א–ד на иврите, иначе A–D */
export const paperLetter = (k: number, ui: string): string => (LETTERS[ui] ?? 'ABCDEF')[k] ?? String(k + 1);

/**
 * Размеры набора листа, пт, от крупного к мелкому: страница берёт самый крупный, при котором лист дня помещается на одну
 * страницу A4 (меряет в браузере — MashalPrint.tsx). Крупнее 11,4 пт лист не набирается: короткий день не должен
 * выглядеть плакатом; мельче 8,4 пт — тоже: такой лист уже трудно читать, пусть лучше займёт вторую страницу. (Русские листы — от 8,8 пт; немецкий
 * текст длиннее, ему нужны 8,4–8,7 пт на нескольких днях.)
 */
export const PAPER_SIZES: readonly number[] = Array.from({ length: 31 }, (_, k) => Math.round(114 - k) / 10);

/** имя файла PDF: латиница, без пробелов */
export const paperFile = (maamarId: string, day: number | null, pro: string) => `niflaot-mashal-${maamarId}-${day === null ? 'all' : `day-${String(day).padStart(2, '0')}`}-${pro}.pdf`;
