/**
 * Колоды игр по-украински (владелец, 29.12.2026: «переведи вопросы тоже на украинском»): уроки, «Вопросы к отрывку», Хасидут,
 * слова и цари — на сайте по-русски, поэтому украинский вопрос собирается из русского по словарю `src/quiz/uk.json` =
 * {«русский текст»: «украинский»} (текст — как на экране: без тегов). У рассказов и книг украинский — в их же данных.
 * Нет перевода — остаётся русский; чего не хватает, называет `npx tsx scripts/deck-uk.ts`. Только для сборки (prerender, проверки).
 */
import D from '../quiz/uk.json';

const DICT = D as Record<string, string>;
/** все строки, которые спросили, — по порядку колод (scripts/deck-uk.ts) */
export const asked: string[] = [];
export function uk(ru: string): string {
  if (!/[а-яё]/i.test(ru)) return ru;
  asked.push(ru);
  return DICT[ru] ?? ru;
}
/** текст на языке колоды: украинский — свой, если есть, иначе по словарю */
export const inLang = (x: { ru: string; en: string; de: string; uk?: string }, lang: 'ru' | 'en' | 'de' | 'uk') => (lang === 'uk' ? (x.uk ?? uk(x.ru)) : x[lang]);
