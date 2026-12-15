/**
 * «Весёлый паровозик — едем в хедер» (владелец, 14.12.2026: «приложение для обучения ребёнка перед внесением в хедер»; прислал
 * свой HTML «Весёлый паровозик» и задание): ребёнок 3 лет учит Алеф-Бет и два стиха церемонии Хахнасат ле-хедер —
 * «Тора цива лану Моше» (Дварим 33:4) и первый стих Ваикра (1:1); отдельно — просьба «Тора теґе эмунати».
 * Здесь — только данные и правила (без React): буквы, стихи по кусочкам, интервальное повторение, план дня, награды.
 * Страница — src/components/ChederPage.tsx, голос — src/core/chederSpeech.ts.
 */

import { titleTexts } from './chederTitle';

export type L3 = Record<'ru' | 'en' | 'de', string>;
const T = (ru: string, en: string, de: string): L3 => ({ ru, en, de });

/* ───────── Алеф-Бет: буква, название (для голоса), слово-пример и картинка ───────── */

export interface ChLetter {
  he: string;
  /** название буквы на иврите — его говорит голос и видит ребёнок */
  name: string;
  word: string;
  emoji: string;
  tr: L3;
}

/** слова к буквам — без некошерных животных (владелец, 14.12.2026): олень, козлёнок, рыбка, птичка — кошерные */
export const CH_LETTERS: ChLetter[] = [
  {
    he: 'א',
    name: 'אָלֶף',
    word: 'אַיָּל',
    emoji: '🦌',
    tr: T('олень', 'deer', 'Hirsch'),
  },
  {
    he: 'בּ',
    name: 'בֵּית',
    word: 'בַּיִת',
    emoji: '🏠',
    tr: T('дом', 'house', 'Haus'),
  },
  {
    he: 'ג',
    name: 'גִּימֶל',
    word: 'גְּדִי',
    emoji: '🐐',
    tr: T('козлёнок', 'little goat', 'Zicklein'),
  },
  {
    he: 'ד',
    name: 'דָּלֶת',
    word: 'דָּג',
    emoji: '🐟',
    tr: T('рыбка', 'fish', 'Fisch'),
  },
  {
    he: 'ה',
    name: 'הֵא',
    word: 'הַר',
    emoji: '⛰️',
    tr: T('гора', 'mountain', 'Berg'),
  },
  {
    he: 'ו',
    name: 'וָו',
    word: 'וֶרֶד',
    emoji: '🌹',
    tr: T('роза', 'rose', 'Rose'),
  },
  {
    he: 'ז',
    name: 'זַיִן',
    word: 'זַיִת',
    emoji: '🫒',
    tr: T('олива', 'olive', 'Olive'),
  },
  {
    he: 'ח',
    name: 'חֵית',
    word: 'חַלָּה',
    emoji: '🍞',
    tr: T('хала', 'challah', 'Challa'),
  },
  {
    he: 'ט',
    name: 'טֵית',
    word: 'טַבַּעַת',
    emoji: '💍',
    tr: T('колечко', 'ring', 'Ring'),
  },
  {
    he: 'י',
    name: 'יוּד',
    word: 'יָד',
    emoji: '✋',
    tr: T('рука', 'hand', 'Hand'),
  },
  {
    he: 'כּ',
    name: 'כַּף',
    word: 'כּוֹכָב',
    emoji: '⭐',
    tr: T('звезда', 'star', 'Stern'),
  },
  {
    he: 'ל',
    name: 'לָמֶד',
    word: 'לֵב',
    emoji: '❤️',
    tr: T('сердце', 'heart', 'Herz'),
  },
  {
    he: 'מ',
    name: 'מֵם',
    word: 'מַיִם',
    emoji: '💧',
    tr: T('вода', 'water', 'Wasser'),
  },
  {
    he: 'נ',
    name: 'נוּן',
    word: 'נֵר',
    emoji: '🕯️',
    tr: T('свеча', 'candle', 'Kerze'),
  },
  {
    he: 'ס',
    name: 'סָמֶךְ',
    word: 'סֵפֶר',
    emoji: '📖',
    tr: T('книга', 'book', 'Buch'),
  },
  {
    he: 'ע',
    name: 'עַיִן',
    word: 'עָנָן',
    emoji: '☁️',
    tr: T('облако', 'cloud', 'Wolke'),
  },
  {
    he: 'פּ',
    name: 'פֵּא',
    word: 'פֶּרַח',
    emoji: '🌸',
    tr: T('цветок', 'flower', 'Blume'),
  },
  {
    he: 'צ',
    name: 'צָדִי',
    word: 'צִפּוֹר',
    emoji: '🐦',
    tr: T('птичка', 'bird', 'Vogel'),
  },
  {
    he: 'ק',
    name: 'קוּף',
    word: 'קֶשֶׁת',
    emoji: '🌈',
    tr: T('радуга', 'rainbow', 'Regenbogen'),
  },
  {
    he: 'ר',
    name: 'רֵישׁ',
    word: 'רַכֶּבֶת',
    emoji: '🚂',
    tr: T('паровозик', 'train', 'Zug'),
  },
  {
    he: 'שׁ',
    name: 'שִׁין',
    word: 'שֶׁמֶשׁ',
    emoji: '☀️',
    tr: T('солнце', 'sun', 'Sonne'),
  },
  {
    he: 'תּ',
    name: 'תָּו',
    word: 'תַּפּוּחַ',
    emoji: '🍎',
    tr: T('яблоко', 'apple', 'Apfel'),
  },
  {
    he: 'ך',
    name: 'כַף סוֹפִית',
    word: 'מֶלֶךְ',
    emoji: '👑',
    tr: T('царь', 'king', 'König'),
  },
  {
    he: 'ם',
    name: 'מֵם סוֹפִית',
    word: 'יָם',
    emoji: '🌊',
    tr: T('море', 'sea', 'Meer'),
  },
  {
    he: 'ן',
    name: 'נוּן סוֹפִית',
    word: 'גַּן',
    emoji: '🌻',
    tr: T('сад', 'garden', 'Garten'),
  },
  {
    he: 'ף',
    name: 'פֵא סוֹפִית',
    word: 'כַּף',
    emoji: '🥄',
    tr: T('ложка', 'spoon', 'Löffel'),
  },
  {
    he: 'ץ',
    name: 'צָדִי סוֹפִית',
    word: 'עֵץ',
    emoji: '🌳',
    tr: T('дерево', 'tree', 'Baum'),
  },
];

/* ───────── стихи: кусочки (слово или два), фразы из кусочков ───────── */

export interface Chunk {
  /** как написано (Имя — ה׳, как в уроках) */
  he: string;
  /** что говорит голос: Имя — полностью, как в молитве (Адойной, Эл Шадай): это обучение ребёнка (владелец, 14.12.2026) */
  say?: string;
  tr: L3;
}
export interface ChVerse {
  id: 'tora' | 'vayikra' | 'bakasha' | 'cake' | 'egg';
  title: L3;
  /** откуда: Дварим 33:4, Ваикра 1:1 */
  ref: L3;
  /** весь текст — как в источнике (без знаков кантилляции, Имя — ה׳) */
  full: string;
  chunks: Chunk[];
  /** фразы — номера кусочков [с, по] */
  phrases: [number, number][];
  /** перевод всего стиха — для родителей */
  meaning: L3;
  /** основной стих церемонии (просьба — отдельно, не третий стих) */
  main: boolean;
  emoji: string;
  /** карточка «Слушаем»: голубка читает, слова светятся, их листают — без заучивания и без повторения */
  listen?: boolean;
  /** родителям: что это и когда (карточки «Слушаем») */
  note?: L3;
}

export const CH_VERSES: ChVerse[] = [
  {
    id: 'tora',
    emoji: '📜',
    main: true,
    title: T('Тора цива', 'Torah tzivah', 'Tora ziwa'),
    ref: T('Дварим 33:4', 'Devarim 33:4', 'Dewarim 33,4'),
    full: 'תּוֹרָה צִוָּה־לָנוּ מֹשֶׁה מוֹרָשָׁה קְהִלַּת יַעֲקֹב',
    chunks: [
      { he: 'תּוֹרָה', tr: T('Тору', 'the Torah', 'die Tora') },
      {
        he: 'צִוָּה־לָנוּ',
        tr: T('заповедал нам', 'commanded us', 'hat uns geboten'),
      },
      { he: 'מֹשֶׁה', tr: T('Моше', 'Moshe', 'Mosche') },
      { he: 'מוֹרָשָׁה', tr: T('наследие', 'an inheritance', 'ein Erbe') },
      {
        he: 'קְהִלַּת',
        tr: T('общины', 'of the congregation', 'der Gemeinde'),
      },
      { he: 'יַעֲקֹב', tr: T('Яакова', 'of Yaakov', 'Jaakows') },
    ],
    phrases: [
      [0, 2],
      [3, 5],
    ],
    meaning: T(
      'Тору заповедал нам Моше — наследие общины Яакова.',
      'Moshe commanded us the Torah, an inheritance of the congregation of Yaakov.',
      'Die Tora hat uns Mosche geboten, ein Erbe der Gemeinde Jaakows.',
    ),
  },
  {
    id: 'vayikra',
    emoji: '🕊️',
    main: true,
    title: T('Ва-йикра', 'Vayikra', 'Wajikra'),
    ref: T('Ваикра 1:1', 'Vayikra 1:1', 'Wajikra 1,1'),
    full: 'וַיִּקְרָא אֶל־מֹשֶׁה וַיְדַבֵּר ה׳ אֵלָיו מֵאֹהֶל מוֹעֵד לֵאמֹר',
    chunks: [
      { he: 'וַיִּקְרָא', tr: T('и позвал', 'and He called', 'und Er rief') },
      { he: 'אֶל־מֹשֶׁה', tr: T('Моше', 'to Moshe', 'Mosche') },
      {
        he: 'וַיְדַבֵּר ה׳',
        say: 'וַיְדַבֵּר אֲדֹנָי',
        tr: T('и говорил Г-сподь', 'and the L-rd spoke', 'und der Ewige sprach'),
      },
      { he: 'אֵלָיו', tr: T('ему', 'to him', 'zu ihm') },
      { he: 'מֵאֹהֶל', tr: T('из Шатра', 'from the Tent', 'aus dem Zelt') },
      { he: 'מוֹעֵד', tr: T('Собрания', 'of Meeting', 'der Zusammenkunft') },
      { he: 'לֵאמֹר', tr: T('так', 'saying', 'und sagte') },
    ],
    phrases: [
      [0, 1],
      [2, 3],
      [4, 6],
    ],
    meaning: T(
      'И позвал Он Моше, и говорил Г-сподь ему из Шатра Собрания так.',
      'And He called to Moshe, and the L-rd spoke to him from the Tent of Meeting, saying.',
      'Und Er rief Mosche, und der Ewige sprach zu ihm aus dem Zelt der Zusammenkunft und sagte.',
    ),
  },
  {
    id: 'bakasha',
    emoji: '🤲',
    main: false,
    title: T('Просьба «Тора теґе»', 'The request «Torah tehei»', 'Die Bitte «Tora tehe»'),
    ref: T('Шулхан арух ґа-Рав', 'Shulchan Aruch HaRav', 'Schulchan Aruch HaRaw'),
    full: 'תּוֹרָה תְּהֵא אֱמוּנָתִי וְאֵ-ל שַׁ-דַּי בְּעֶזְרָתִי',
    chunks: [
      { he: 'תּוֹרָה', tr: T('Тора', 'the Torah', 'die Tora') },
      { he: 'תְּהֵא', tr: T('будет', 'shall be', 'sei') },
      { he: 'אֱמוּנָתִי', tr: T('моей верой', 'my faith', 'mein Glaube') },
      {
        he: 'וְאֵ-ל שַׁ-דַּי',
        say: 'וְאֵל שַׁדַּי',
        tr: T('и Всемогущий', 'and the Almighty', 'und der Allmächtige'),
      },
      {
        he: 'בְּעֶזְרָתִי',
        tr: T('мне в помощь', 'is my help', 'meine Hilfe'),
      },
    ],
    phrases: [
      [0, 2],
      [3, 4],
    ],
    meaning: T(
      'Тора будет моей верой, и Всемогущий — мне в помощь.',
      'The Torah shall be my faith, and the Almighty my help.',
      'Die Tora sei mein Glaube, und der Allmächtige meine Hilfe.',
    ),
  },
  /*
   * Стихи на медовом пироге и на крутом яйце (владелец, 14.12.2026: «добавь как карточки для слушания»). Обычай — Махзор Витри,
   * «Сефер ґа-Рокеах»; какие стихи пишут в общине — уточнить у раввина. Текст — как в отрывке дня Пророков (Tanach with Nikkud);
   * Имя — אֲדֹ-נָי ה׳, голос — «Адойной Элоким» (אֲדֹנָי יֱהֹוִה читают так), полностью: это обучение. Раввином не проверено.
   */
  {
    id: 'cake',
    emoji: '🍯',
    main: false,
    listen: true,
    title: T('Стих на пироге', 'The verse on the cake', 'Der Vers auf dem Kuchen'),
    ref: T('Йешаяґу 50:4–5', 'Yeshayahu 50:4–5', 'Jeschajahu 50,4–5'),
    full: 'אֲדֹ-נָי ה׳ נָתַן לִי לְשׁוֹן לִמּוּדִים לָדַעַת לָעוּת אֶת־יָעֵף דָּבָר יָעִיר בַּבֹּקֶר בַּבֹּקֶר יָעִיר לִי אֹזֶן לִשְׁמֹעַ כַּלִּמּוּדִים אֲדֹ-נָי ה׳ פָּתַח־לִי אֹזֶן וְאָנֹכִי לֹא מָרִיתִי אָחוֹר לֹא נְסוּגֹתִי',
    chunks: [
      {
        he: 'אֲדֹ-נָי ה׳',
        say: 'אֲדֹנָי אֱלֹהִים',
        tr: T('Г-сподь Б-г', 'the L-rd G-d', 'G-tt, der Herr'),
      },
      { he: 'נָתַן לִי', tr: T('дал мне', 'gave me', 'gab mir') },
      {
        he: 'לְשׁוֹן לִמּוּדִים',
        tr: T('язык учеников', 'the tongue of the learned', 'die Zunge der Lernenden'),
      },
      {
        he: 'לָדַעַת לָעוּת',
        tr: T('чтобы умел поддержать', 'to know how to sustain', 'um zu wissen, zu stärken'),
      },
      {
        he: 'אֶת־יָעֵף דָּבָר',
        tr: T('усталого — словом', 'the weary with a word', 'den Müden mit einem Wort'),
      },
      {
        he: 'יָעִיר בַּבֹּקֶר בַּבֹּקֶר',
        tr: T('Он будит каждое утро', 'He wakes me morning by morning', 'Er weckt mich jeden Morgen'),
      },
      {
        he: 'יָעִיר לִי אֹזֶן',
        tr: T('будит моё ухо', 'He wakes my ear', 'Er weckt mein Ohr'),
      },
      {
        he: 'לִשְׁמֹעַ כַּלִּמּוּדִים',
        tr: T('слушать, как ученики', 'to listen like learners', 'zu hören wie Lernende'),
      },
      {
        he: 'אֲדֹ-נָי ה׳',
        say: 'אֲדֹנָי אֱלֹהִים',
        tr: T('Г-сподь Б-г', 'the L-rd G-d', 'G-tt, der Herr'),
      },
      {
        he: 'פָּתַח־לִי אֹזֶן',
        tr: T('открыл мне ухо', 'opened my ear', 'öffnete mir das Ohr'),
      },
      {
        he: 'וְאָנֹכִי לֹא מָרִיתִי',
        tr: T('и я не противился', 'and I did not rebel', 'und ich war nicht widerspenstig'),
      },
      {
        he: 'אָחוֹר לֹא נְסוּגֹתִי',
        tr: T('назад не отступил', 'I did not turn back', 'ich wich nicht zurück'),
      },
    ],
    phrases: [
      [0, 4],
      [5, 7],
      [8, 11],
    ],
    meaning: T(
      'Г-сподь Б-г дал мне язык учеников, чтобы я умел словом поддержать усталого. Каждое утро Он будит, будит моё ухо — слушать, как ученики. Г-сподь Б-г открыл мне ухо, и я не противился, назад не отступил.',
      'The L-rd G-d gave me the tongue of the learned, to know how to sustain the weary with a word. Morning by morning He wakes, He wakes my ear to listen like learners. The L-rd G-d opened my ear, and I did not rebel, I did not turn back.',
      'G-tt, der Herr, gab mir die Zunge der Lernenden, um zu wissen, den Müden mit einem Wort zu stärken. Jeden Morgen weckt Er, weckt Er mein Ohr, zu hören wie Lernende. G-tt, der Herr, öffnete mir das Ohr, und ich war nicht widerspenstig, ich wich nicht zurück.',
    ),
    note: T(
      'Эти стихи пишут на медовом пироге, который ребёнок ест в день Хахнасат ле-хедер (обычай — Махзор Витри, «Сефер ґа-Рокеах»). Какие стихи пишут в вашей общине — уточните у раввина.',
      'These verses are written on the honey cake the child eats on the day of Hachnasat le-Cheder (the custom — Machzor Vitry, Sefer HaRokeach). Ask your rabbi which verses your community writes.',
      'Diese Verse schreibt man auf den Honigkuchen, den das Kind am Tag der Hachnasat le-Cheder isst (der Brauch — Machsor Vitry, Sefer HaRokeach). Welche Verse Ihre Gemeinde schreibt — fragen Sie Ihren Rabbiner.',
    ),
  },
  {
    id: 'egg',
    emoji: '🥚',
    main: false,
    listen: true,
    title: T('Стих на яйце', 'The verse on the egg', 'Der Vers auf dem Ei'),
    ref: T('Йехезкель 3:3', 'Yechezkel 3:3', 'Jecheskel 3,3'),
    full: 'וַיֹּאמֶר אֵלַי בֶּן־אָדָם בִּטְנְךָ תַאֲכֵל וּמֵעֶיךָ תְמַלֵּא אֵת הַמְּגִלָּה הַזֹּאת אֲשֶׁר אֲנִי נֹתֵן אֵלֶיךָ וָאֹכְלָה וַתְּהִי בְּפִי כִּדְבַשׁ לְמָתוֹק',
    chunks: [
      {
        he: 'וַיֹּאמֶר אֵלַי',
        tr: T('и сказал Он мне', 'and He said to me', 'und Er sprach zu mir'),
      },
      {
        he: 'בֶּן־אָדָם',
        tr: T('сын человеческий', 'son of man', 'Menschenkind'),
      },
      {
        he: 'בִּטְנְךָ תַאֲכֵל',
        tr: T('накорми свой живот', 'feed your stomach', 'speise deinen Bauch'),
      },
      {
        he: 'וּמֵעֶיךָ תְמַלֵּא',
        tr: T('и наполни нутро', 'and fill your belly', 'und fülle dein Inneres'),
      },
      {
        he: 'אֵת הַמְּגִלָּה הַזֹּאת',
        tr: T('этим свитком', 'with this scroll', 'mit dieser Rolle'),
      },
      {
        he: 'אֲשֶׁר אֲנִי נֹתֵן אֵלֶיךָ',
        tr: T('который Я даю тебе', 'that I give you', 'die Ich dir gebe'),
      },
      { he: 'וָאֹכְלָה', tr: T('и я съел', 'and I ate it', 'und ich aß sie') },
      {
        he: 'וַתְּהִי בְּפִי',
        tr: T('и был он у меня во рту', 'and it was in my mouth', 'und sie war in meinem Mund'),
      },
      {
        he: 'כִּדְבַשׁ לְמָתוֹק',
        tr: T('сладким, как мёд', 'as sweet as honey', 'süß wie Honig'),
      },
    ],
    phrases: [
      [0, 1],
      [2, 5],
      [6, 8],
    ],
    meaning: T(
      'И сказал Он мне: «Сын человеческий, накорми свой живот и наполни нутро этим свитком, который Я даю тебе». И я съел, и был он у меня во рту сладким, как мёд.',
      'And He said to me: “Son of man, feed your stomach and fill your belly with this scroll that I give you.” And I ate it, and it was in my mouth as sweet as honey.',
      'Und Er sprach zu mir: „Menschenkind, speise deinen Bauch und fülle dein Inneres mit dieser Rolle, die Ich dir gebe.“ Und ich aß sie, und sie war in meinem Mund süß wie Honig.',
    ),
    note: T(
      'Этот стих пишут на очищенном крутом яйце, которое ребёнок ест в день Хахнасат ле-хедер (обычай — Махзор Витри, «Сефер ґа-Рокеах»). Уточните обычай у раввина.',
      'This verse is written on a peeled hard-boiled egg the child eats on the day of Hachnasat le-Cheder (the custom — Machzor Vitry, Sefer HaRokeach). Ask your rabbi about the custom.',
      'Diesen Vers schreibt man auf ein geschältes hartgekochtes Ei, das das Kind am Tag der Hachnasat le-Cheder isst (der Brauch — Machsor Vitry, Sefer HaRokeach). Fragen Sie Ihren Rabbiner nach dem Brauch.',
    ),
  },
];

export const spokenOf = (c: Chunk) => c.say ?? c.he;
export const phraseSay = (v: ChVerse, p: number) =>
  v.chunks
    .slice(v.phrases[p][0], v.phrases[p][1] + 1)
    .map(spokenOf)
    .join(' ');
export const verseSay = (v: ChVerse) => v.chunks.map(spokenOf).join(' ');

/* ───────── голубка: подсказки голосом на языке сайта (как озвучка Пророков и Писаний), иврит — записями «Святого языка» ───────── */

export type Line = { t: L3 };
const D = (ru: string, en: string, de: string): Line => ({ t: T(ru, en, de) });
export const DOVE = {
  hello: D('Шалом! Поиграем?', 'Shalom! Let’s play!', 'Schalom! Wir spielen!'),
  tap: D('Нажми на любую букву!', 'Tap any letter!', 'Tippe auf einen Buchstaben!'),
  sign: D('Это огласовка', 'This is the vowel sign', 'Das ist das Vokalzeichen'),
  listen: D('Послушай внимательно!', 'Listen carefully!', 'Hör gut zu!'),
  you: D('Теперь ты! Скажи вслух.', 'Now your turn! Say it aloud.', 'Jetzt du! Sag es laut.'),
  together: D('А теперь — вместе со мной!', 'Now together with me!', 'Jetzt zusammen mit mir!'),
  remember: D('А ты помнишь, как это сказать?', 'Do you remember how to say it?', 'Weißt du noch, wie man das sagt?'),
  self: D('А теперь попробуй сам!', 'Now try it by yourself!', 'Jetzt versuch es ganz allein!'),
  whatNext: D('А что дальше?', 'And what comes next?', 'Und wie geht es weiter?'),
  fromStart: D('Слушаем с самого начала!', "Let's listen from the very beginning!", 'Wir hören von ganz vorne!'),
  newWord: D('А теперь — новое слово!', 'And now — a new word!', 'Und jetzt — ein neues Wort!'),
  letter: D('Это буква', 'This is the letter', 'Das ist der Buchstabe'),
  paint: D('Давай разукрасим букву! Проведи пальчиком.', 'Let’s colour the letter! Rub it with your finger.', 'Wir malen den Buchstaben an! Fahr mit dem Finger darüber.'),
  repeatLetter: D('Как красиво! А теперь повторим букву.', 'How beautiful! Now let’s say the letter.', 'Wie schön! Jetzt sagen wir den Buchstaben.'),
  where: D('Где буква', 'Where is the letter', 'Wo ist der Buchstabe'),
  same: D('Найди такую же букву!', 'Find the same letter!', 'Finde denselben Buchstaben!'),
  starts: D('С какой буквы начинается слово', 'Which letter begins the word', 'Mit welchem Buchstaben beginnt das Wort'),
  again: D('Ничего страшного! Попробуем ещё раз.', 'That’s all right! Let’s try again.', 'Macht nichts! Wir versuchen es noch einmal.'),
  word: D('Это слово', 'This is the word', 'Das ist das Wort'),
  thisIs: D('Это буква', 'This is the letter', 'Das ist der Buchstabe'),
  whole: D('А теперь — весь стих!', 'Now the whole verse!', 'Jetzt der ganze Vers!'),
  rest: D('Очень хорошо! Можно отдохнуть.', 'Very good! You can rest now.', 'Sehr gut! Jetzt darfst du ausruhen.'),
  star: D('Ты получил звёздочку!', 'You got a star!', 'Du hast einen Stern bekommen!'),
  praise: [
    D('Коль а-кавод! Ты молодец!', 'Kol hakavod! Well done!', 'Kol hakawod! Super gemacht!'),
    D('Как красиво!', 'How beautiful!', 'Wie schön!'),
    D('Отлично!', 'Excellent!', 'Ausgezeichnet!'),
    D('Ты настоящий чемпион!', 'You are a real champion!', 'Du bist ein echter Meister!'),
    D('Замечательно!', 'Wonderful!', 'Wunderbar!'),
  ],
} as const;

/**
 * все тексты голоса языка — их сборка кладёт в /tts/<язык>/cheder.json (scripts/prerender.ts): сервер берёт текст только оттуда.
 * `he` — буквы, слова, кусочки, фразы и стихи; ru / en / de — подсказки голубки.
 */
/* ───────── произношение ───────── */

/** «a» — ашкеназское (как читают в Хабаде), «s» — сефардское (израильское) */
export type Pron = 'a' | 's';
const MARK = /[\u0591-\u05BD\u05BF\u05C1\u05C2\u05C4\u05C5\u05C7]/;
/**
 * Ашкеназское чтение для голоса иврита (владелец, 14.12.2026: «добавь выбор — ашкеназское или сефардское произношение букв и слов»).
 * Голос иврита читает по-израильски, поэтому текст переписывается так, чтобы он прозвучал по-ашкеназски, как в Теґилим проекта
 * (src/core/tehillimTranslit.ts): камац — «о» (ставим холам), холам — «ой» (холам + י), цере — «эй» (цере + י, если י ещё нет),
 * ת без дагеша — «с» (ס). На экране текст не меняется — только то, что слышно. Раввином и носителем не проверено.
 */
const NAME_A: Record<string, string> = {
  'אָלֶף': 'אַלֶף',
  'בֵּית': 'בֵּייס',
  'בֵית': 'וֵייס',
  'דָּלֶת': 'דַּלֶד',
  'הֵא': 'הֵיי',
  'וָו': 'ווֹב',
  'חֵית': 'חֵיס',
  'טֵית': 'טֵיס',
  'כַּף': 'כּוֹף',
  'כַף': 'כוֹף',
  'לָמֶד': 'לַמֶד',
  'סָמֶךְ': 'סַמֶךְ',
  'פֵּא': 'פֵּיי',
  'פֵא': 'פֵיי',
  'צָדִי': 'צַדִיק',
  'תָּו': 'תּוֹף',
  'תָו': 'סוֹף',
  'סוֹפִית': 'סוֹפִיס',
  'קָמַץ': 'קוֹמֶץ',
};
/** названия букв по-ашкеназски — как их зовут в хедере (алеф, бейс, далед, вов, тоф, соф); остальное — по правилам ниже */
function ashkenaziWord(w: string): string {
  if (NAME_A[w]) return NAME_A[w];
  const cl: string[] = [];
  for (const ch of w) {
    if (cl.length && MARK.test(ch)) cl[cl.length - 1] += ch;
    else cl.push(ch);
  }
  let out = '';
  cl.forEach((c, i) => {
    let base = c[0];
    let marks = c.slice(1);
    const next = cl[i + 1] ?? '';
    if (base === 'ת' && !marks.includes('\u05BC')) base = 'ס';
    let tail = '';
    if (marks.includes('\u05B9')) tail = 'י';
    else if (marks.includes('\u05B5') && next[0] !== 'י') tail = 'י';
    // камац — «о»: буквой ו с холамом (וֹ), а не точкой — так «о» читают и голос Gemini, и голос браузера (он часто не смотрит на огласовки)
    if (marks.includes('\u05B8')) {
      marks = marks.replace('\u05B8', '');
      if (base === 'ך') base = 'כ';
      if (base === 'ו') marks = marks.replace('\u05BC', ''); // צִוָּה: точка в ו — удвоение, без неё ו не прочтут как «у»
      tail = 'וֹ';
    }
    out += base + marks + tail;
  });
  return out;
}
export const ashkenazi = (text: string) => text.split(/([\s־]+)/).map((w, i) => (i % 2 ? w : ashkenaziWord(w))).join('');

export function chederTexts(lang: 'he' | 'ru' | 'en' | 'de'): string[] {
  const out = new Set<string>();
  if (lang !== 'he') {
    for (const v of Object.values(DOVE)) (Array.isArray(v) ? v : [v]).forEach((x: Line) => out.add(x.t[lang]));
    return [...out];
  }
  for (const l of CH_LETTERS) {
    out.add(l.name);
    out.add(l.word);
  }
  for (const v of CH_VERSES) {
    v.chunks.forEach((c) => out.add(spokenOf(c)));
    v.phrases.forEach((_, p) => out.add(phraseSay(v, p)));
    out.add(verseSay(v));
  }
  titleTexts().forEach((t) => out.add(t));
  // ашкеназское чтение — те же тексты, переписанные под голос (ashkenazi)
  for (const t of [...out]) out.add(ashkenazi(t));
  return [...out];
}

/* ───────── память: интервальное повторение ───────── */

/**
 * Элемент: `l:<буква>` — буква, `c:<стих>:<n>` — кусочек, `p:<стих>:<n>` — фраза, `v:<стих>` — весь стих.
 * Запись: [коробка 1–6, день повтора, день последнего занятия] (день — номер дня с 1970-01-01, по часам устройства).
 */
export type Rec = [number, number, number];
export interface ChStore {
  /** звёздочки */
  s: number;
  m: Record<string, Rec>;
  /** дни занятий: {<дата>: сколько занятий} */
  d: Record<string, number>;
  /** весь стих рассказан сам (раз) — станции паровозика */
  st: number;
  /** недели (воскресенье), за которые был праздник */
  wk: string[];
  /** настройки родителя: новых букв за занятие, пауза на повтор (с), произношение: «a» — ашкеназское, «s» — сефардское */
  o: { n: 1 | 2; pause: 3 | 5; pron: Pron };
  /** буквы (номер в Алеф-Бет), которые ребёнок уже раскрасил пальчиком */
  pt?: number[];
}

/** «Сразу — на следующий день — через 3 дня — через неделю — потом раз в неделю»: коробка → дней до повтора */
export const INTERVALS = [0, 1, 3, 7, 7, 7, 7];
export const KNOWN = 3;
const MAX_BOX = 6;

/** буква раскрашена — больше раскраску не предлагать */
export const markPainted = (s: ChStore, i: number): ChStore => (s.pt?.includes(i) ? s : { ...s, pt: [...(s.pt ?? []), i] });

export const dayNum = (d = new Date()) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
export const dayKey = (n: number) => new Date(n * 86400000).toISOString().slice(0, 10);

export const emptyStore = (): ChStore => ({
  s: 0,
  m: {},
  d: {},
  st: 0,
  wk: [],
  o: { n: 1, pause: 5, pron: 'a' },
});

export function normStore(x: unknown): ChStore {
  const e = emptyStore();
  if (!x || typeof x !== 'object') return e;
  const o = x as Partial<ChStore>;
  const m: Record<string, Rec> = {};
  for (const [k, r] of Object.entries(o.m ?? {}))
    if (Array.isArray(r) && r.length === 3 && r.every((n) => Number.isFinite(n))) m[k] = [Math.max(1, Math.min(MAX_BOX, r[0])), r[1], r[2]];
  return {
    s: Number.isFinite(o.s) ? Math.max(0, Number(o.s)) : 0,
    m,
    d: o.d && typeof o.d === 'object' ? o.d : {},
    st: Number.isFinite(o.st) ? Number(o.st) : 0,
    wk: Array.isArray(o.wk) ? o.wk.filter((w) => typeof w === 'string') : [],
    o: { n: o.o?.n === 2 ? 2 : 1, pause: o.o?.pause === 3 ? 3 : 5, pron: o.o?.pron === 's' ? 's' : 'a' },
    pt: Array.isArray(o.pt) ? [...new Set(o.pt.filter((i) => Number.isInteger(i) && i >= 0))] : [],
  };
}

/** первое знакомство: коробка 1, повтор завтра */
export function introduce(s: ChStore, id: string, today: number): ChStore {
  if (s.m[id]) return touch(s, id, true, today);
  return { ...s, m: { ...s.m, [id]: [1, today + INTERVALS[1], today] } };
}

/**
 * Повторение: вспомнил — коробка выше; с подсказкой — та же; забыл — на шаг ниже (не с начала), завтра снова.
 * В один день коробка растёт не больше раза (повторять внутри дня можно сколько угодно).
 */
export function touch(s: ChStore, id: string, ok: boolean | 'hint', today: number): ChStore {
  const r = s.m[id];
  if (!r) return introduce(s, id, today);
  let [box, due] = r;
  if (ok === true) {
    if (due <= today) box = Math.min(MAX_BOX, box + 1);
    due = Math.max(due, today + INTERVALS[box]);
  } else if (ok === 'hint') {
    due = Math.min(Math.max(due, today + 1), today + INTERVALS[box]);
  } else {
    box = Math.max(1, box - 1);
    due = today + 1;
  }
  return { ...s, m: { ...s.m, [id]: [box, due, today] } };
}

/** вручную (родитель): повторить сегодня всё, что относится к стиху */
export function repeatToday(s: ChStore, prefix: string, today: number): ChStore {
  const m = { ...s.m };
  for (const k of Object.keys(m)) if (k === `v:${prefix}` || k.startsWith(`c:${prefix}:`) || k.startsWith(`p:${prefix}:`)) m[k] = [m[k][0], today, m[k][2]];
  return { ...s, m };
}

export const isDue = (s: ChStore, id: string, today: number) => !!s.m[id] && s.m[id][1] <= today;
export const known = (s: ChStore, id: string) => (s.m[id]?.[0] ?? 0) >= KNOWN;
export const seen = (s: ChStore, id: string) => !!s.m[id];

/* ───────── что делать дальше ───────── */

/** ключ прогресса — буква без точки: בּ, כּ, פּ, תּ, שׁ показываются с дагешем / точкой (владелец, 15.12.2026), прогресс прежний */
export const letterBase = (he: string) => he.replace(/[\u0591-\u05C7]/g, '');
export const letterId = (i: number) => `l:${letterBase(CH_LETTERS[i].he)}`;
export const chunkId = (v: ChVerse, i: number) => `c:${v.id}:${i}`;
export const phraseId = (v: ChVerse, i: number) => `p:${v.id}:${i}`;
export const verseId = (v: ChVerse) => `v:${v.id}`;

/** шаг занятия: знакомство (`new`) или повторение (`review`) */
export type Step =
  | { k: 'letterNew'; i: number }
  | { k: 'letterGame'; i: number }
  | { k: 'chunk'; v: number; i: number; mode: 'new' | 'echo' | 'recall' }
  | { k: 'phrase'; v: number; i: number; mode: 'new' | 'recall' }
  | { k: 'verse'; v: number; mode: 'new' | 'echo' | 'self' }
  | { k: 'listen'; v: number };

/** занятие буквами: повторить пора (до 2), потом 1–2 новые; всё выучено — игра с давно не встречавшимися */
export function letterLesson(s: ChStore, today: number): Step[] {
  const due = CH_LETTERS.map((_, i) => i)
    .filter((i) => isDue(s, letterId(i), today))
    .sort((a, b) => s.m[letterId(a)][1] - s.m[letterId(b)][1])
    .slice(0, 2);
  const steps: Step[] = due.map((i) => ({ k: 'letterGame', i }));
  const fresh = CH_LETTERS.map((_, i) => i)
    .filter((i) => !seen(s, letterId(i)))
    .slice(0, s.o.n);
  for (const i of fresh) steps.push({ k: 'letterNew', i }, { k: 'letterGame', i });
  if (!steps.length) {
    const old = CH_LETTERS.map((_, i) => i)
      .sort((a, b) => (s.m[letterId(a)]?.[2] ?? 0) - (s.m[letterId(b)]?.[2] ?? 0))
      .slice(0, 3);
    old.forEach((i) => steps.push({ k: 'letterGame', i }));
  }
  return steps;
}

/** следующий новый шаг стиха: кусочек → фраза (когда все её кусочки знакомы) → весь стих → «расскажи сам» */
export function nextNew(s: ChStore, vi: number): Step | null {
  const v = CH_VERSES[vi];
  if (v.listen) return null;
  for (let p = 0; p < v.phrases.length; p++) {
    const [a, b] = v.phrases[p];
    for (let i = a; i <= b; i++) if (!seen(s, chunkId(v, i))) return { k: 'chunk', v: vi, i, mode: 'new' };
    if (!seen(s, phraseId(v, p))) return { k: 'phrase', v: vi, i: p, mode: 'new' };
  }
  if (!seen(s, verseId(v))) return { k: 'verse', v: vi, mode: 'new' };
  return null;
}

/** повторение элемента стиха: слабо помнит (коробка 1–2) — снова «эхо», крепче — «вспомни сам» */
function reviewStep(s: ChStore, id: string): Step | null {
  const [kind, vid, n] = id.split(':');
  const vi = CH_VERSES.findIndex((v) => v.id === vid);
  if (vi < 0) return null;
  const strong = (s.m[id]?.[0] ?? 0) >= KNOWN;
  if (kind === 'c')
    return {
      k: 'chunk',
      v: vi,
      i: Number(n),
      mode: strong ? 'recall' : 'echo',
    };
  if (kind === 'p') return { k: 'phrase', v: vi, i: Number(n), mode: 'recall' };
  if (kind === 'v') return { k: 'verse', v: vi, mode: strong ? 'self' : 'echo' };
  return null;
}

const dueVerseItems = (s: ChStore, today: number, vi?: number) =>
  Object.keys(s.m)
    .filter((k) => k[0] !== 'l' && s.m[k][1] <= today && (vi === undefined || k.split(':')[1] === CH_VERSES[vi].id))
    .sort((a, b) => s.m[a][0] - s.m[b][0] || s.m[a][1] - s.m[b][1]);

/** занятие стихом: до 2 повторений этого стиха, потом один новый шаг; всё пройдено — «расскажи сам» */
export function verseLesson(s: ChStore, vi: number, today: number): Step[] {
  if (CH_VERSES[vi].listen) return [{ k: 'listen', v: vi }];
  const steps = dueVerseItems(s, today, vi)
    .slice(0, 2)
    .map((id) => reviewStep(s, id))
    .filter((x): x is Step => !!x);
  const n = nextNew(s, vi);
  if (n) steps.push(n);
  if (!steps.length) steps.push({ k: 'verse', v: vi, mode: 'self' });
  return steps;
}

/**
 * «Повторяй за мной» — занятие дня, по дням недели (неделя — с воскресенья, как у нас; в Шабат сайт отдыхает):
 * вс — праздничное повторение всего выученного; пн–вт — эхо; ср — фразы; чт — весь стих и трудные слова;
 * пт — «расскажи сам» с подсказками. Всегда сначала то, что пора повторить (не больше 5 шагов).
 */
export function dayLesson(s: ChStore, today: number, weekday: number): Step[] {
  const steps: Step[] = [];
  const add = (x: Step | null) => x && steps.length < 5 && !steps.some((y) => JSON.stringify(y) === JSON.stringify(x)) && steps.push(x);
  const started = CH_VERSES.map((_, vi) => vi).filter((vi) => Object.keys(s.m).some((k) => k.split(':')[1] === CH_VERSES[vi].id));
  const whole = started.filter((vi) => seen(s, verseId(CH_VERSES[vi])));
  if (weekday === 0)
    whole.forEach((vi) =>
      add({
        k: 'verse',
        v: vi,
        mode: known(s, verseId(CH_VERSES[vi])) ? 'self' : 'echo',
      }),
    );
  if (weekday === 5) whole.forEach((vi) => add({ k: 'verse', v: vi, mode: 'self' }));
  if (weekday === 4) whole.forEach((vi) => add({ k: 'verse', v: vi, mode: 'echo' }));
  for (const id of dueVerseItems(s, today)) {
    if (weekday === 3 && id[0] === 'c') continue;
    add(reviewStep(s, id));
  }
  if (weekday === 4 || weekday === 3) {
    // трудные: самые слабые кусочки и фразы
    Object.keys(s.m)
      .filter((k) => (weekday === 3 ? k[0] === 'p' : k[0] === 'c'))
      .sort((a, b) => s.m[a][0] - s.m[b][0])
      .slice(0, 2)
      .forEach((id) => add(reviewStep(s, id)));
  }
  if (!steps.length) {
    // ничего не пора: следующий новый шаг первого незаконченного стиха
    for (let vi = 0; vi < CH_VERSES.length && !steps.length; vi++) add(nextNew(s, vi));
    if (!steps.length) add({ k: 'verse', v: 0, mode: 'self' });
  }
  return steps;
}

/* ───────── награды ───────── */

export const STICKERS = [
  '🌟',
  '🕊️',
  '🚀',
  '🌈',
  '🐑',
  '👑',
  '🐠',
  '🚂',
  '🎨',
  '🍎',
  '🦁',
  '🌻',
  '🐘',
  '⭐',
  '🍯',
  '🎈',
  '🦋',
  '🐢',
  '🌙',
  '🍇',
  '🎁',
  '🧸',
  '🐝',
  '🚲',
];
/** наклейка — за каждый пройденный кусочек и каждую фразу стиха */
export const stickersOf = (s: ChStore) => Object.keys(s.m).filter((k) => k[0] === 'c' || k[0] === 'p').length;
export const STATIONS = 6;
export const lettersSeen = (s: ChStore) => CH_LETTERS.filter((_, i) => seen(s, letterId(i))).length;

/** воскресенье недели дня `n` */
export const weekOf = (n: number) => {
  const wd = new Date(n * 86400000).getUTCDay();
  return dayKey(n - wd);
};
/** недельный цикл: занятия в 5 разных днях недели (вс–пт) */
export function weekDone(s: ChStore, today: number): boolean {
  const sun = new Date(`${weekOf(today)}T00:00:00Z`).getTime() / 86400000;
  let n = 0;
  for (let d = sun; d <= today && d < sun + 6; d++) if (s.d[dayKey(d)]) n++;
  return n >= 5;
}

/** рассказать стих сам: сколько кусочков вспомнил без подсказки */
export const selfScore = (hints: boolean[]) => hints.filter((h) => !h).length;

/** памятка на языке интерфейса: ru — картинка владельца, en — его английская, de, he и uk — та же с немецким / ивритским / украинским текстом (15.12.2026) */
export const memoFile = (ui: string) =>
  ui === 'en' || ui === 'de' || ui === 'he' || ui === 'uk' ? `cheder/hachnasat-le-cheder-${ui}.jpg` : 'cheder/ahnasat-le-cheder.jpg';
