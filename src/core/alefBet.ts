/**
 * «Святой язык» → тренажёр «Алеф-бет» (владелец, 30.11.2026: «в начале — тренировочный алеф-бет, весь на одном экране; нажал
 * на букву — карточка, произносится буква и её звук»): все буквы с вариантами, которые звучат по-разному (בּ / ב, כּ / כ, פּ / פ,
 * שׁ / שׂ), и конечные — 31 плитка. Голос (src/core/heSpeech.ts) говорит название буквы на иврите и её слог с камацем.
 */
import type { Locale } from '../i18n/config';
import { letterName, letterSound } from './letterNames';
import { readHebrew } from './translit';

type L = Record<'ru' | 'en' | 'de', string>;
const T = (ru: string, en: string, de: string): L => ({ ru, en, de });

/** буква плитки, её название на иврите (для голоса); у вариантов с точкой / без — своё название и звук */
const LIST: [string, string, L?, L?][] = [
  ['א', 'אָלֶף'],
  ['בּ', 'בֵּית', undefined, T('б', 'b', 'b')],
  ['ב', 'בֵית', T('вет', 'vet', 'Wet'), T('в', 'v', 'w')],
  ['ג', 'גִּימֶל'],
  ['ד', 'דָּלֶת'],
  ['ה', 'הֵא'],
  ['ו', 'וָו'],
  ['ז', 'זַיִן'],
  ['ח', 'חֵית'],
  ['ט', 'טֵית'],
  ['י', 'יוּד'],
  ['כּ', 'כַּף', undefined, T('к', 'k', 'k')],
  ['כ', 'כָף', T('хаф', 'chaf', 'Chaf'), T('х', 'ch', 'ch')],
  ['ך', 'כָף סוֹפִית', T('хаф конечная', 'final chaf', 'End-Chaf'), T('х', 'ch', 'ch')],
  ['ל', 'לָמֶד'],
  ['מ', 'מֵם'],
  ['ם', 'מֵם סוֹפִית'],
  ['נ', 'נוּן'],
  ['ן', 'נוּן סוֹפִית'],
  ['ס', 'סָמֶךְ'],
  ['ע', 'עַיִן'],
  ['פּ', 'פֵּא', undefined, T('п', 'p', 'p')],
  ['פ', 'פֵא', T('фе', 'fei', 'Fe'), T('ф', 'f', 'f')],
  ['ף', 'פֵא סוֹפִית', T('фе конечная', 'final fei', 'End-Fe'), T('ф', 'f', 'f')],
  ['צ', 'צָדִי'],
  ['ץ', 'צָדִי סוֹפִית'],
  ['ק', 'קוּף'],
  ['ר', 'רֵישׁ'],
  ['שׁ', 'שִׁין', undefined, T('ш', 'sh', 'sch')],
  ['שׂ', 'שִׂין', T('син', 'sin', 'Sin'), T('с', 's', 's')],
  ['ת', 'תָּו'],
];
const FINAL_BASE: Record<string, string> = { ך: 'כ', ם: 'מ', ן: 'נ', ף: 'פ', ץ: 'צ' };

export interface AbLetter {
  /** ключ голоса: `ab:<буква>` */
  key: string;
  he: string;
  name: string;
  sound: string;
  /** слог с камацем — как буква звучит (у конечной — у её обычной формы) */
  syl: string;
  sylRead: string;
  /** что говорит голос: название, потом слог */
  say: string;
}

const KAMATZ = 'ָ';
const sylOf = (c: string) => {
  const base = FINAL_BASE[c] ?? c;
  // кластер: буква + точки (дагеш, точка ש) + камац
  return base + KAMATZ;
};

export function alefBet(locale: Locale): AbLetter[] {
  const k = locale === 'en' || locale === 'de' ? locale : 'ru';
  return LIST.map(([he, nameHe, name, sound]) => {
    const letter = he[0];
    const syl = sylOf(he);
    return {
      key: `ab:${he}`,
      he,
      name: name?.[k] ?? letterName(letter, locale),
      sound: sound?.[k] ?? letterSound(letter, locale),
      syl,
      sylRead: readHebrew(syl, k),
      say: `${nameHe}. ${syl}`,
    };
  });
}
