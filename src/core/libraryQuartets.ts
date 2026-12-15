/**
 * «Четвёрки» на бумаге — настольная игра רביעיות по курсу «Еврейская библиотека» (владелец, 13.12.2026: «карточки „Четвёрки“,
 * которые сейчас сделали, — в печатную версию»; «проверь, чтобы было интересно и по методикам такой игры»).
 * Как в хороших обучающих квартетах: у четвёрки — понятная тема и свой цвет, у карты — код «номер + буква» (6В) в углу,
 * его и называют, когда просят карту; на карте — что прочитать вслух (автор, когда) и интересный факт.
 * Две колоды: «Главные книги» — 4 книги детской программы каждой полки (10 четвёрок, 40 карт; темы — полки) и
 * «По темам» — 18 четвёрок, 72 карты: путь Устной Торы, кодексы ґалахи, Ребе Хабада… (`THEMES`, книги — по `id`).
 */
import { shelfBooks, type L3, type LibBook, type Library } from './library';

export interface Quartet {
  /** номер четвёрки на картах: 1, 2, … */
  n: number;
  /** тема — название четвёрки на картах */
  name: L3;
  /** полка курса (цвет детской колоды и ссылка) */
  shelf: number;
  books: LibBook[];
}

/** 18 четвёрок по темам — книги курса; каждая книга — один раз */
export const THEMES: { name: L3; ids: string[] }[] = [
  { name: { ru: 'Письменная и Устная Тора', en: 'The Written and the Oral Torah', de: 'Schriftliche und Mündliche Tora', uk: 'Письмова й Усна Тора' }, ids: ['torah', 'neviim', 'ketuvim', 'mishnah'] },
  { name: { ru: 'Талмуд и его завершение', en: 'The Talmud and its completion', de: 'Der Talmud und sein Abschluss', uk: 'Талмуд і його завершення' }, ids: ['bavli', 'yerushalmi', 'savoraim', 'geonim'] },
  { name: { ru: 'Учение танаим вне Мишны', en: 'The Tannaim beyond the Mishnah', de: 'Die Lehre der Tannaim außerhalb der Mischna', uk: 'Вчення танаїв поза Мішною' }, ids: ['tosefta', 'baraita', 'mechilta', 'sifra'] },
  { name: { ru: 'Мидраши', en: 'The Midrashim', de: 'Die Midraschim', uk: 'Мідраші' }, ids: ['sifrei', 'midrash-rabbah', 'tanchuma', 'yalkut-shimoni'] },
  { name: { ru: 'Мудрецы Ашкеназа', en: 'The sages of Ashkenaz', de: 'Die Weisen Aschkenas', uk: 'Мудреці Ашкеназу' }, ids: ['rashi', 'tosafot', 'or-zarua', 'orchot-tzadikim'] },
  { name: { ru: 'Мудрецы Сфарада', en: 'The sages of Sepharad', de: 'Die Weisen Sefarads', uk: 'Мудреці Сфараду' }, ids: ['ramban', 'kuzari', 'chinuch', 'moreh'] },
  { name: { ru: 'Путь к Шульхан аруху', en: 'The road to the Shulchan Aruch', de: 'Der Weg zum Schulchan Aruch', uk: 'Шлях до Шульхан аруху' }, ids: ['rif', 'mishneh-torah', 'rosh', 'tur'] },
  { name: { ru: 'Шульхан арух', en: 'The Shulchan Aruch', de: 'Der Schulchan Aruch', uk: 'Шульхан арух' }, ids: ['shulchan-aruch', 'mapa', 'sa-harav', 'kitzur'] },
  { name: { ru: 'Комментарии к Шульхан аруху', en: 'Commentaries on the Shulchan Aruch', de: 'Kommentare zum Schulchan Aruch', uk: 'Коментарі до Шульхан аруху' }, ids: ['magen-avraham', 'taz', 'shach', 'beit-shmuel'] },
  { name: { ru: 'Ґалаха нового времени', en: 'Halachah of modern times', de: 'Halacha der Neuzeit', uk: 'Галаха нового часу' }, ids: ['mishnah-berurah', 'aruch-hashulchan', 'chayei-adam', 'ben-ish-chai'] },
  { name: { ru: 'Служение сердца — мусар', en: 'The service of the heart — mussar', de: 'Der Dienst des Herzens — Mussar', uk: 'Служіння серця — мусар' }, ids: ['chovot-halevavot', 'shaarei-teshuvah', 'mesilat-yesharim', 'pele-yoetz'] },
  { name: { ru: 'Каббала', en: 'Kabbalah', de: 'Kabbala', uk: 'Каббала' }, ids: ['sefer-yetzirah', 'zohar', 'etz-chaim', 'c-biurei-hazohar'] },
  { name: { ru: 'Бааль Шем Тов и его ученики', en: 'The Baal Shem Tov and his disciples', de: 'Der Baal Schem Tow und seine Schüler', uk: 'Бааль Шем Тов і його учні' }, ids: ['tzavaat-harivash', 'c-keter-shem-tov', 'c-maggid', 'noam-elimelech'] },
  { name: { ru: 'Алтер Ребе', en: 'The Alter Rebbe', de: 'Der Alter Rebbe', uk: 'Алтер Ребе' }, ids: ['tanya', 'torah-or', 'likutei-torah', 'c-siddur'] },
  { name: { ru: 'Мителер Ребе', en: 'The Mitteler Rebbe', de: 'Der Mitteler Rebbe', uk: 'Мітелер Ребе' }, ids: ['c-shaarei-teshuvah', 'c-derech-chaim', 'c-imrei-binah', 'c-ateret-rosh'] },
  { name: { ru: 'Цемах Цедек', en: 'The Tzemach Tzedek', de: 'Der Zemach Zedek', uk: 'Цемах Цедек' }, ids: ['c-derech-mitzvotecha', 'c-or-hatorah', 'c-derech-emunah', 'c-tzemach-tzedek-responsa'] },
  { name: { ru: 'Ребе Рашаб', en: 'The Rebbe Rashab', de: 'Der Rebbe Raschab', uk: 'Ребе Рашаб' }, ids: ['c-etz-hachaim', 'c-hemshech-5666', 'c-kuntres-haavodah', 'c-umaayan'] },
  { name: { ru: 'Любавичский Ребе', en: 'The Lubavitcher Rebbe', de: 'Der Lubawitscher Rebbe', uk: 'Любавицький Ребе' }, ids: ['likutei-sichot', 'c-hayom-yom', 'c-torat-menachem', 'c-igrot-kodesh'] },
];

export type DeckKind = 'main' | 'themes';

/** четвёрки колоды: `main` — главные книги полок, `themes` — 18 четвёрок по темам */
export function quartetsOf(lib: Library, kind: DeckKind): Quartet[] {
  const out: Omit<Quartet, 'n'>[] =
    kind === 'main'
      ? lib.shelves.flatMap((s, shelf) => {
          const books = shelfBooks(lib, shelf, true).slice(0, 4);
          return books.length === 4 ? [{ name: s.t, shelf, books }] : [];
        })
      : THEMES.map((th) => {
          const books = th.ids.map((id) => lib.books.find((b) => b.id === id)!).filter(Boolean);
          return { name: th.name, shelf: books[0]?.shelf ?? 0, books };
        });
  return out.map((q, i) => ({ ...q, n: i + 1 }));
}

/** буква карты в четвёрке: А Б В Г (ru), A B C D */
export const cardLetter = (k: number, lang: string) => (lang === 'ru' || lang === 'uk' ? 'АБВГ' : 'ABCD')[k];

/** свой цвет у каждой четвёрки — оттенки через «золотой угол», чтобы соседние номера не были похожи; тёмный — для полосы,
 * светлый — для списка; в ч/б четвёрки различимы по номеру */
export function quartetColor(n: number): { deep: string; soft: string } {
  const hue = Math.round(210 + (n - 1) * 137.5) % 360;
  return { deep: `hsl(${hue} 55% 34%)`, soft: `hsl(${hue} 60% 93%)` };
}

/** что на печатной карте пишется иначе, чем в курсе (правки владельца 15.12.2026): автор вместо книги, названной по автору,
 * дата написания и издания вместо общего периода, заголовок без пояснения в скобках — четвёрка и так о Ребе */
type CardLine = { t?: L3; a?: L3; when?: L3 };
export const CARD: Record<string, CardLine> = {
  'magen-avraham': { a: { ru: 'рабби Авраґам Абели Гомбинер', en: 'Rabbi Avraham Abele Gombiner', de: 'Rabbi Awraham Abele Gombiner', uk: 'рабі Аврагам Абелі Ґомбінер' } },
  'beit-shmuel': { a: { ru: 'рабби Шмуэль бен Ури Шрага Файвуш', en: 'Rabbi Shmuel ben Uri Shraga Feivush', de: 'Rabbi Schmuel ben Uri Schraga Fajwusch', uk: 'рабі Шмуель бен Урі Шраґа Файвуш' } },
  'c-tzemach-tzedek-responsa': {
    a: { ru: 'рабби Менахем-Мендл из Любавичей (Цемах Цедек)', en: 'Rabbi Menachem Mendel of Lubavitch (the Tzemach Tzedek)', de: 'Rabbi Menachem Mendel von Lubawitsch (der Zemach Zedek)', uk: 'рабі Менахем-Мендл із Любавичів (Цемах Цедек)' },
  },
  'sefer-yetzirah': {
    a: { ru: 'по традиции — праотец Авраґам', en: 'by tradition — our father Avraham', de: 'nach der Überlieferung — unser Vater Awraham', uk: 'за традицією — праотець Аврагам' },
    when: { ru: 'записана в эпоху танаев', en: 'written down in the era of the Tannaim', de: 'aufgeschrieben in der Zeit der Tannaim', uk: 'записана в епоху танаїв' },
  },
  zohar: { when: { ru: 'II век (обнародован в XIII веке)', en: '2nd century (made public in the 13th century)', de: '2. Jahrhundert (veröffentlicht im 13. Jahrhundert)', uk: 'II століття (оприлюднений у XIII столітті)' } },
  'tzavaat-harivash': {
    when: { ru: 'учения середины XVIII века (изд. ≈ 1793)', en: 'teachings of the mid-18th century (pr. ≈ 1793)', de: 'Lehren aus der Mitte des 18. Jh. (gedr. ≈ 1793)', uk: 'вчення середини XVIII століття (вид. ≈ 1793)' },
  },
  'torah-or': { when: { ru: 'написан до 1812 (изд. 1837)', en: 'written before 1812 (pr. 1837)', de: 'vor 1812 geschrieben (gedr. 1837)', uk: 'написаний до 1812 (вид. 1837)' } },
  'likutei-torah': { when: { ru: 'написан до 1812 (изд. 1848)', en: 'written before 1812 (pr. 1848)', de: 'vor 1812 geschrieben (gedr. 1848)', uk: 'написаний до 1812 (вид. 1848)' } },
  'c-igrot-kodesh': { t: { ru: 'Игрот кодеш', en: 'Igrot Kodesh', de: 'Igrot Kodesch', uk: 'Ігрот кодеш' } },
};
/** название книги на карте и в списке четвёрки */
export const cardTitle = (b: LibBook, lang: keyof L3) => CARD[b.id]?.t?.[lang] ?? b.t[lang];
