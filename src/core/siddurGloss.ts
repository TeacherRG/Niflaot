/**
 * Пословный перевод сидура: по языку — файл и разделы молитвы, где он есть. Ключ словаря — слово без огласовок (слова через макаф — одно);
 * ключ «слово следующее» — значение слова перед этим следующим (אל תשיבנו — «nicht», а не «G-tt»); ключ с огласовками — когда
 * у одних букв разные слова (מֶלֶךְ / מָלָךְ). Порядок поиска: «слово следующее», с огласовками, без огласовок.
 * Немецкий — утренние благословения, Псукей де-зимра, Минха, Маарив, Биркат ґа-мазон и «Для начинающих» (30.11.2026); Имена — G-tt, der Ewige. Украинский (владелец, 30.11.2026) —
 * Шахарит до благословений Шма (30.11.2026), Минха, Маарив, Биркат ґа-мазон и «Для начинающих»; Имена — Г-сподь, Б-г. Полноту словарей проверяет `scripts/check-reading.ts`.
 */
import type { GlossLang } from './reading';
import type { Prayer } from './siddur';

export type GlossFile = { url: string; sections?: string[] };

export const GLOSS: Record<GlossLang, Partial<Record<Prayer, GlossFile[]>>> = {
  // русский и английский пословный у сидура — пока чтение Торы и Кидуш Левана (владелец, 16.12.2026: «переводы добавить»)
  ru: { 'kiddush-levana': [{ url: '/reading/siddur/kiddush-levana-ru.json' }] },
  en: { 'kiddush-levana': [{ url: '/reading/siddur/kiddush-levana-en.json' }] },
  de: {
    shacharit: [
      { url: '/reading/siddur/morning-blessings-de.json', sections: ['Shacharit/Upon Arising', 'Shacharit/Morning Blessings'] },
      { url: '/reading/siddur/shacharit-korbanot-de.json', sections: ['Shacharit/Morning Prayer', 'Shacharit/Kaddish DeRabbanan'] },
      // Псукей де-зимра — от «Ґоду» до «Иштабах» (владелец, 30.11.2026)
      { url: '/reading/siddur/pesukei-dezimra-de.json', sections: ['Shacharit/Hodu', 'Shacharit/Pesukei Dezimra'] },
      // остальной Шахарит — весь (владелец, 30.11.2026: «закончи весь немецкий перевод»)
      { url: '/reading/siddur/shacharit-shema-amidah-de.json', sections: ['Shacharit/Blessings of the Shema', 'Shacharit/The Amidah'] },
      { url: '/reading/siddur/shacharit-tachanun-de.json', sections: ['Shacharit/Tachnun', 'Shacharit/Torah Reading'] },
      {
        url: '/reading/siddur/shacharit-conclusion-de.json',
        sections: ['Shacharit/Ashrei Uva LeZion', "Shacharit/Mourner's Kaddish", 'Shacharit/Kaveh', 'Shacharit/Aleinu'],
      },
      { url: '/reading/siddur/shacharit-song-of-day-de.json', sections: ['Shacharit/Song of the Day'] },
      // «Шесть напоминаний» после Шахарита (12.12.2026; написан Claude — не проверено носителем языка)
      { url: '/reading/siddur/shacharit-zechirot-de.json', sections: ['Shacharit/Six Remembrances'] },
    ],
    mincha: [{ url: '/reading/siddur/mincha-de.json' }],
    maariv: [{ url: '/reading/siddur/maariv-de.json' }],
    'birkat-hamazon': [{ url: '/reading/siddur/birkat-hamazon-de.json' }],
    beginners: [{ url: '/reading/siddur/beginners-de.json' }],
    // Галель, ханукальные свечи, «Шма перед сном» (владелец, 06.12.2026: «как в остальном сидуре»)
    hallel: [{ url: '/reading/siddur/hallel-de.json' }],
    // Мусаф Рош ходеш (10.12.2026): слова Амиды — из словарей Шахарита и Минхи, середина Мусафа — новая
    'rabbeinu-tam': [{ url: '/reading/siddur/rabbeinu-tam-de.json' }],
    musaf: [{ url: '/reading/siddur/musaf-de.json' }],
    chanukah: [{ url: '/reading/siddur/chanukah-de.json' }],
    bedtime: [{ url: '/reading/siddur/bedtime-de.json' }],
    'tefilat-haderech': [{ url: '/reading/siddur/tefilat-haderech-de.json' }],
    geula: [{ url: '/reading/siddur/geula-de.json' }],
    // Авдала и «Ве-йитен леха» (12.12.2026; написан Claude — не проверено носителем языка)
    havdalah: [{ url: '/reading/siddur/havdalah-de.json' }],
    'kiddush-levana': [{ url: '/reading/siddur/kiddush-levana-de.json' }],
  },
  uk: {
    // Шахарит — от «Модэ ани» до благословений Шма (владелец, 30.11.2026), потом — весь
    shacharit: [
      { url: '/reading/siddur/shacharit-morning-uk.json', sections: ['Shacharit/Upon Arising', 'Shacharit/Morning Blessings'] },
      { url: '/reading/siddur/shacharit-korbanot-uk.json', sections: ['Shacharit/Morning Prayer', 'Shacharit/Kaddish DeRabbanan'] },
      { url: '/reading/siddur/pesukei-dezimra-uk.json', sections: ['Shacharit/Hodu', 'Shacharit/Pesukei Dezimra'] },
      // остальной Шахарит (владелец, 30.11.2026: «доделай украинский»)
      { url: '/reading/siddur/shacharit-shema-amidah-uk.json', sections: ['Shacharit/Blessings of the Shema', 'Shacharit/The Amidah'] },
      { url: '/reading/siddur/shacharit-tachanun-uk.json', sections: ['Shacharit/Tachnun', 'Shacharit/Torah Reading'] },
      {
        url: '/reading/siddur/shacharit-conclusion-uk.json',
        sections: ['Shacharit/Ashrei Uva LeZion', "Shacharit/Mourner's Kaddish", 'Shacharit/Kaveh', 'Shacharit/Aleinu'],
      },
      { url: '/reading/siddur/shacharit-song-of-day-uk.json', sections: ['Shacharit/Song of the Day'] },
      // «Шесть напоминаний» после Шахарита (12.12.2026; написан Claude — не проверено носителем языка)
      { url: '/reading/siddur/shacharit-zechirot-uk.json', sections: ['Shacharit/Six Remembrances'] },
    ],
    mincha: [{ url: '/reading/siddur/mincha-uk.json' }],
    maariv: [{ url: '/reading/siddur/maariv-uk.json' }],
    'birkat-hamazon': [{ url: '/reading/siddur/birkat-hamazon-uk.json' }],
    beginners: [{ url: '/reading/siddur/beginners-uk.json' }],
    hallel: [{ url: '/reading/siddur/hallel-uk.json' }],
    'rabbeinu-tam': [{ url: '/reading/siddur/rabbeinu-tam-uk.json' }],
    musaf: [{ url: '/reading/siddur/musaf-uk.json' }],
    chanukah: [{ url: '/reading/siddur/chanukah-uk.json' }],
    bedtime: [{ url: '/reading/siddur/bedtime-uk.json' }],
    'tefilat-haderech': [{ url: '/reading/siddur/tefilat-haderech-uk.json' }],
    geula: [{ url: '/reading/siddur/geula-uk.json' }],
    // Авдала и «Ве-йитен леха» (12.12.2026; написан Claude — не проверено носителем языка)
    havdalah: [{ url: '/reading/siddur/havdalah-uk.json' }],
    'kiddush-levana': [{ url: '/reading/siddur/kiddush-levana-uk.json' }],
  },
};

/** словарь раздела молитвы, если для него есть пословный перевод на этом языке */
export const glossFor = (lang: GlossLang | 'none', prayer: Prayer, section: string) =>
  lang === 'none' ? undefined : GLOSS[lang][prayer]?.find((g) => !g.sections || g.sections.includes(section));
/** есть ли у молитвы перевод на этом языке хоть в одном разделе */
export const hasGloss = (lang: GlossLang | 'none', prayer: Prayer) => lang !== 'none' && !!GLOSS[lang][prayer]?.length;

/** слово без огласовок и макафа */
export const normalizeGlossWord = (x: string) => x.normalize('NFD').replace(/[֑-ׇ]/g, '').replace(/[־]/g, '');
/** слово с огласовками (без знаков кантилляции, метега и макафа): מֶלֶךְ «König» и מָלָךְ «regiert» — разные ключи */
export const vocalGlossWord = (x: string) => x.normalize('NFD').replace(/[֑-ֽ֯-׀׃-׆]/g, '');

/**
 * Ключ словаря, по которому переводится слово `k` строки (слова — как на странице, без «׃»); нет в словаре — undefined. Порядок:
 * «предыдущее > слово» (падеж по слову перед ним: «לפני > יי» — «dem Ewigen»; сначала предыдущее с огласовками — «לָךְ > יי» ≠ «לְךָ > יי»),
 * «слово следующее» (значение по контексту), слово с огласовками, слово буквами.
 */
export function glossKey(glossary: Record<string, string>, words: string[], k: number): string | undefined {
  const w = normalizeGlossWord(words[k]);
  const prev = words[k - 1];
  const next = words[k + 1];
  const keys = [
    prev !== undefined && `${vocalGlossWord(prev)} > ${w}`,
    prev !== undefined && `${normalizeGlossWord(prev)} > ${w}`,
    next !== undefined && `${w} ${normalizeGlossWord(next)}`,
    vocalGlossWord(words[k]),
    w,
  ];
  return keys.find((key): key is string => !!key && key in glossary);
}

/** перевод слова `k` строки; нет в словаре — undefined */
export function glossWord(glossary: Record<string, string>, words: string[], k: number): string | undefined {
  const key = glossKey(glossary, words, k);
  return key === undefined ? undefined : glossary[key];
}
