/**
 * «Хохма плиа»: откуда каждая связь «Аналогий» и каждая группа «Найди лишнее» (src/chochma/analogies.ts) — проверяемый
 * источник; и что о ней сказал проверяющий (раввин). Ссылки — как на Sefaria, по-английски («Leviticus 23:5», «Shabbat 21b»):
 * на странице — на языке сайта (`srcLabel`). Реестр для проверки — `npx tsx scripts/chochma-content.ts` → docs/CHOCHMA-CONTENT.md.
 * Пары подобраны проектом; раввином пока не проверено (статус всех — «не проверено», пока проверяющий не впишет решение в REVIEW).
 */
import { resolveCite } from '../core/citations';

export { STATUSES, REVIEW, statusOf, excluded, type ReviewStatus } from './review';

/** пара связи: `<связь>:<id левого термина>` → источники */
export const PAIR_SRC: Record<string, string[]> = {
  'month:pesach': ['Leviticus 23:5', 'Esther 3:7'],
  'month:shavuot': ['Exodus 19:1', 'Esther 8:9', 'Shabbat 86b'],
  'month:sukkot': ['Leviticus 23:34'],
  'month:chanukah': ['Shabbat 21b'],
  'month:purim': ['Esther 9:21'],
  'month:tubishvat': ['Mishnah Rosh Hashanah 1:1'],
  'month:tishabeav': ['Mishnah Taanit 4:6'],
  ...Object.fromEntries([...'אבהיכלמקרשת'].map((l) => [`value:l-${l}`, ['Pirkei Avot 3:18']])),
  'creation:day1': ['Genesis 1:3-5'],
  'creation:day2': ['Genesis 1:6-8'],
  'creation:day3': ['Genesis 1:9-13'],
  'creation:day4': ['Genesis 1:14-19'],
  'creation:day5': ['Genesis 1:20-23'],
  'creation:day6': ['Genesis 1:24-31'],
  'creation:day7': ['Genesis 2:1-3'],
  'count:avot': ['Berakhot 16b'],
  'count:imahot': ['Berakhot 16b'],
  'count:chumash': ['Sanhedrin 44a'],
  'count:chanukahdays': ['Shabbat 21b'],
  'count:makot': ['Pirkei Avot 5:4'],
  'count:shvatim': ['Genesis 35:22'],
  'count:mitzvot': ['Makkot 23b'],
  'symbol:pesach': ['Exodus 12:18'],
  'symbol:sukkot': ['Leviticus 23:42'],
  'symbol:chanukah': ['Shabbat 21b'],
  'symbol:purim': ['Esther 9:28', 'Megillah 2a'],
  'symbol:roshhashanah': ['Numbers 29:1'],
  'symbol:shavuot': ['Shabbat 86b'],
  'opposite:or': ['Genesis 1:4'],
  'opposite:yom': ['Genesis 1:5'],
  'opposite:shamayim': ['Genesis 1:1'],
  'opposite:chaim': ['Deuteronomy 30:15'],
  'opposite:brachah': ['Deuteronomy 30:19'],
  'opposite:tov': ['Deuteronomy 30:15'],
  'place:sinai': ['Exodus 19:20'],
  'place:yericho': ['Joshua 6:20'],
  'place:yamsuf': ['Exodus 14:21', 'Exodus 15:4'],
  'place:moriah': ['Genesis 22:2'],
  'place:shiloh': ['Joshua 18:1'],
  'place:carmel': ['I Kings 18:19', 'I Kings 18:38'],
  'son:avraham': ['Genesis 21:3'],
  'son:yitzchak': ['Genesis 25:26'],
  'son:yaakov': ['Genesis 30:24'],
  'son:amram': ['Exodus 6:20'],
  'son:yishai': ['I Samuel 17:12'],
  'son:david': ['II Samuel 12:24'],
  'wife:adam': ['Genesis 3:20'],
  'wife:avraham': ['Genesis 11:29'],
  'wife:yitzchak': ['Genesis 24:67'],
  'wife:moshe': ['Exodus 2:21'],
  'wife:boaz': ['Ruth 4:13'],
  'student:moshe': ['Numbers 11:28', 'Pirkei Avot 1:1'],
  'student:eliyahu': ['I Kings 19:19-21'],
  'student:eli': ['I Samuel 3:1'],
  'student:yirmeyahu': ['Jeremiah 36:4'],
};

/** группа «Найди лишнее» → источники */
export const CAT_SRC: Record<string, string[]> = {
  festivals: ['Leviticus 23:4', 'Shabbat 21b', 'Esther 9:21'],
  months: ['Jerusalem Talmud Rosh Hashanah 1:2', 'Esther 3:7'],
  avot: ['Berakhot 16b'],
  imahot: ['Berakhot 16b'],
  chumash: ['Sanhedrin 44a'],
  sons: ['Genesis 35:23-26'],
  prophets: ['I Kings 19:16', 'Jeremiah 1:5', 'II Kings 19:2', 'Ezekiel 1:3', 'II Kings 14:25'],
  kings: ['I Samuel 10:1', 'I Kings 1:39', 'II Kings 18:1', 'II Kings 22:1'],
  bereshit: ['Genesis 1:1-3'],
  mishkan: ['Exodus 25:10', 'Exodus 25:23', 'Exodus 25:31', 'Exodus 27:1'],
};

/** где проект сам не уверен в источнике — проверяющему посмотреть первыми */
export const DOUBT: Record<string, string> = {
  'count:chumash': 'выражение «חמשה חומשי תורה» — сверить место',
  'cat:chumash': 'выражение «חמשה חומשי תורה» — сверить место',
  'month:sukkot': 'название «Тишрей» в Танахе не встречается: «седьмой месяц»',
  'cat:months': 'названия месяцев «пришли из Бавеля» — сверить место в Йерушалми',
};

const TALMUD: Record<string, { ru: string; en: string; de: string }> = {
  Shabbat: { ru: 'Шабат', en: 'Shabbat', de: 'Schabbat' },
  Berakhot: { ru: 'Брахот', en: 'Berakhot', de: 'Berachot' },
  Makkot: { ru: 'Макот', en: 'Makkot', de: 'Makkot' },
  Megillah: { ru: 'Мегила', en: 'Megillah', de: 'Megilla' },
  Sanhedrin: { ru: 'Санедрин', en: 'Sanhedrin', de: 'Sanhedrin' },
  'Pirkei Avot': { ru: 'Авот', en: 'Pirkei Avot', de: 'Pirke Awot' },
  'Mishnah Rosh Hashanah': { ru: 'Мишна, Рош ґа-Шана', en: 'Mishnah Rosh Hashanah', de: 'Mischna Rosch haSchana' },
  'Mishnah Taanit': { ru: 'Мишна, Таанит', en: 'Mishnah Taanit', de: 'Mischna Taanit' },
  'Jerusalem Talmud Rosh Hashanah': { ru: 'Йерушалми, Рош ґа-Шана', en: 'Jerusalem Talmud, Rosh Hashanah', de: 'Jeruschalmi, Rosch haSchana' },
};

/** «Leviticus 23:5» → «Ваикра 23:5» и ссылка; «Shabbat 21b» → «Шабат 21б» и ссылка на Sefaria */
export function srcLabel(ref: string, locale: string): { label: string; href: string } {
  const lang = locale === 'en' || locale === 'de' ? locale : 'ru';
  const cite = resolveCite(ref, lang);
  if (cite) return { label: cite.label, href: cite.href };
  const m = ref.match(/^(.+?)\s+(\d+[ab]?|\d+:\d+)$/);
  const name = m && TALMUD[m[1]];
  const where = m ? (lang === 'ru' ? m[2].replace(/a$/, 'а').replace(/b$/, 'б') : m[2]) : '';
  return {
    label: name ? `${name[lang]} ${where}` : ref,
    href: `https://www.sefaria.org/${m ? `${m[1].replace(/\s+/g, '_')}.${m[2].replace(':', '.')}` : ref.replace(/\s+/g, '_')}?lang=bi`,
  };
}
