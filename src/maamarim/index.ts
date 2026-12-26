/**
 * «Маамар — глава в день» (владелец, 24.12.2026: «открой новый пункт в хасидуте… одна глава — один день учёбы, и я даю сразу
 * готовые слайды»): маамар, разрезанный на дни. Текст дня — public/maamarim/<id>/text/<NN>.json, слайды —
 * public/maamarim/<id>/slides/<NN>/slides.json, картинки — в R2 под `maamar-<id>-<NN>/` (как у «Мишне Тора»);
 * перевод текста дня — public/maamarim/<id>/tr/<язык>/<NN>.json (те же части, что у текста).
 * Логика (день ↔ дата, «Я прочитал(а)») — src/core/maamar.ts; страница — MaamarPage.tsx.
 * Чистый модуль: его берут и проверки (scripts/check-maamar.ts).
 */
export type MaamarLang = 'ru' | 'en' | 'de';
type Tr = Record<MaamarLang, string>;

export interface MaamarDay {
  /** что это за день: вступление проекта, глава маамара 5710 года или раздел маамара Ребе */
  kind: 'intro' | 'ryz' | 'rebbe';
  /** буква раздела маамара Ребе (א … יא) */
  letter?: string;
  title: Tr;
}
export interface Maamar {
  id: string;
  /** первый день учёбы; дальше — по учебным дням (без Шабата и праздников, src/core/restDays.ts) */
  start: string;
  title: Tr;
  he: string;
  /** когда сказан */
  said: Tr;
  days: MaamarDay[];
  /** дни, к которым есть карточка игры «Профессиональная притча» (public/maamarim/<id>/mashal/<NN>.json; src/core/mashalRules.ts) */
  mashal?: number[];
  /** языки, на которых есть перевод текста маамара (у каждого дня с ивритом — public/maamarim/<id>/tr/<язык>/<NN>.json) */
  tr?: MaamarLang[];
  /** языки слайдов, кроме русского (public/maamarim/<id>/slides/<язык>/<NN>/slides.json, у каждого дня) */
  slides?: MaamarLang[];
}

/**
 * «Бати ле-гани» 5727: 13 дней — вступление (о чём маамар Ребе Раяца 5710 года, главы 1–16), глава 17 этого маамара — глава
 * 5787 года — и 11 разделов маамара Ребе о ней (исход Шабата «Бешалах», 11 швата 5727). Начало — 24 тевета 5787 (03.01.2027),
 * последний день — 9 швата (17.01.2027), канун Йуд Швата.
 */
export const BATI_5727: Maamar = {
  id: 'bati-5727',
  start: '2027-01-03',
  title: { ru: 'Бати ле-гани 5727', en: 'Basi LeGani 5727', de: 'Basi LeGani 5727' },
  he: 'בָּאתִי לְגַנִּי תשכ״ז',
  said: {
    ru: 'Маамар Ребе · исход Шабата «Бешалах», 11 швата 5727 (1967)',
    en: 'A maamar of the Rebbe · Motzaei Shabbat Beshalach, 11 Shevat 5727 (1967)',
    de: 'Ein Maamar des Rebben · Ausgang des Schabbat Beschalach, 11. Schwat 5727 (1967)',
  },
  days: [
    { kind: 'intro', title: { ru: 'Возвращение Шхины: о чём маамар', en: 'The return of the Shechinah: what the maamar is about', de: 'Die Rückkehr der Schechina: Worum es im Maamar geht' } },
    { kind: 'ryz', title: { ru: 'Глава 17: свет до сокращения', en: 'Chapter 17: the light before the Tzimtzum', de: 'Kapitel 17: das Licht vor dem Zimzum' } },
    { kind: 'rebbe', letter: 'א', title: { ru: 'Сад, Мишкан и доски из шиттим', en: 'The garden, the Mishkan and the boards of shittim', de: 'Der Garten, der Mischkan und die Bretter aus Schittim' } },
    { kind: 'rebbe', letter: 'ב', title: { ru: 'Воинство Г-спода и сокровищницы царя', en: 'The hosts of G-d and the king’s treasuries', de: 'Die Heerscharen G-ttes und die Schatzkammern des Königs' } },
    { kind: 'rebbe', letter: 'ג', title: { ru: 'Свет вверх без конца и вниз без предела', en: 'Light upward without end and downward without limit', de: 'Licht nach oben ohne Ende und nach unten ohne Grenze' } },
    { kind: 'rebbe', letter: 'ד', title: { ru: '«Пока не был сотворён мир»: до сокращения', en: '“Before the world was created”: before the Tzimtzum', de: '„Bevor die Welt erschaffen wurde“: vor dem Zimzum' } },
    { kind: 'rebbe', letter: 'ה', title: { ru: 'Почему «Имя»: свет не меняет Источник', en: 'Why “Name”: the light does not change its Source', de: 'Warum „Name“: Das Licht verändert seine Quelle nicht' } },
    { kind: 'rebbe', letter: 'ו', title: { ru: 'Яхид, эхад, кадмон: три ступени', en: 'Yachid, Echad, Kadmon: three levels', de: 'Jachid, Echad, Kadmon: drei Stufen' } },
    { kind: 'rebbe', letter: 'ז', title: { ru: 'Сокровищница — трепет перед Небесами', en: 'The treasury is the fear of Heaven', de: 'Die Schatzkammer ist die Ehrfurcht vor dem Himmel' } },
    { kind: 'rebbe', letter: 'ח', title: { ru: 'Отец, сын и колючка: притча Магида', en: 'The father, the son and the thorn: the Maggid’s parable', de: 'Der Vater, der Sohn und der Dorn: das Gleichnis des Maggid' } },
    { kind: 'rebbe', letter: 'ט', title: { ru: 'Конь и всадник: буквы Торы и молитвы', en: 'Horse and rider: the letters of Torah and of prayer', de: 'Ross und Reiter: die Buchstaben der Tora und des Gebets' } },
    { kind: 'rebbe', letter: 'י', title: { ru: 'Свет и Имя: что можно узнать об Источнике', en: 'Light and Name: what can be known of the Source', de: 'Licht und Name: was man von der Quelle wissen kann' } },
    { kind: 'rebbe', letter: 'יא', title: { ru: 'Сокровище — каждому воину', en: 'The treasure — to every soldier', de: 'Der Schatz — für jeden Soldaten' } },
  ],
  mashal: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13],
  // рабочий перевод владельца (24.12.2026): глава 17 и все одиннадцать глав маамара Ребе — дни 2–13
  tr: ['ru', 'de', 'en'],
  slides: ['de'],
};

export const MAAMARIM: Maamar[] = [BATI_5727];
export const maamarById = (id?: string) => MAAMARIM.find((m) => m.id === id);
/** маамар, который учат сейчас (пока один) */
export const currentMaamar = () => MAAMARIM[MAAMARIM.length - 1];
/** язык содержания: украинский сайт — русское, иврит и остальные — английское (как у уроков) */
export const maamarLang = (locale: string): MaamarLang => (locale === 'ru' || locale === 'uk' ? 'ru' : locale === 'de' ? 'de' : 'en');
/**
 * Язык, на котором у маамара есть перевод текста для этого читателя (язык содержания сайта), или null. С переводом маамар
 * читают и те, кто ещё не читает на иврите (src/core/hebrewOnly.ts): страница открывается им сразу в переводе.
 */
export const maamarTr = (m: Maamar | undefined, locale: string): MaamarLang | null => {
  const lang = maamarLang(locale);
  return m?.tr?.includes(lang) ? lang : null;
};
/** на каких языках есть игра маамара — истории и карточки дней (…/quest/, …/mashal/; перевод — в подпапке языка) */
export type MashalLang = 'ru' | 'de';
/** есть ли игра на языке содержания сайта; если нет, она идёт по-русски, и страница об этом говорит */
export const mashalIn = (locale: string): locale is MashalLang => locale === 'ru' || locale === 'de';
export const mashalLang = (locale: string): MashalLang => (mashalIn(locale) ? locale : 'ru');
/** `03` — номер дня в именах файлов */
export const dayFile = (n: number) => String(n).padStart(2, '0');
