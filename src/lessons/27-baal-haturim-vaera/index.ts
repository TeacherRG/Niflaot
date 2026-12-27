import type { Lesson } from '../types';
import ru from './i18n/ru';
import en from './i18n/en';
import de from './i18n/de';
import memo from './memo';

/**
 * Урок №16 — «Бааль ґа-Турим: Ваэра»: гематрии, атбаш, первые и последние буквы в комментарии рабби Яакова бен Ашера
 * (Бааль ґа-Турим, краткая редакция) к главе Ваэра (Шмот 6:2–9:35). Английского перевода «Кицур Бааль ґа-Турим» к этой главе
 * на Sefaria нет — переводы проекта (src/sources/ru|en|de.ts). Все числа и буквы проверены кодом.
 * Не взято (не сходится): «והוצאתי והצלתי וגאלתי ולקחתי = זה עני בישראל לא יפחתו לו מארבע כוסות» (2063 и 2061) — вырезано
 * из цитаты (CUTS). Не взяты намеренно: 6:3, комментарий 4 — намёки из букв Имён (шаддай, эґье): Имена в игре не собирают.
 * Memo-игра — memo.ts (картинки пока временные, нарисованы кодом); «на каждый день» — `daily`.
 */
const lesson: Lesson = {
  slug: 'baal-haturim-vaera',
  number: 16,
  parsha: 'vaera',
  hebrewTitle: 'בעל הטורים · וארא',
  year: 'ה׳תשפ״ז · 5787',
  age: 8,
  kind: 'commentary',
  heroLetters: ['ו', 'א'],
  riddles: [
    {
      words: ['וארא', 'לתת', 'אשר', 'גרו', 'בה'],
      steps: [
        { t: 'num', est: { sec: 30, level: 1 }, a: 208, coach: [{ word: 'וארא' }] },
        {
          t: 'ch', est: { sec: 30, level: 1 },
          opts: [{ h: 'יצחק', v: 208 }, { h: 'אברהם', v: 248 }, { h: 'יעקב', v: 182 }, { h: 'יוסף', v: 156 }],
          c: 0,
        },
        { t: 'lt', est: { sec: 45, level: 1 }, from: 'וארא אל אברהם', take: 'last', a: 'אלם' },
        { t: 'num', est: { sec: 30, level: 1 }, a: 830, coach: [{ word: 'לתת' }] },
        {
          t: 'num', est: { sec: 70, level: 2 }, a: 717,
          coach: [{ word: 'אשר' }, { word: 'גרו' }, { word: 'בה' }, { add: ['$1', '$2', '$3'] }],
        },
      ],
      equations: [
        'וארא = 6 + 1 + 200 + 1 = 208 = יצחק',
        'וארא אל אברהם → א · ל · ם → אלם',
        'לתת = 30 + 400 + 400 = 830',
        '410 + 420 = 830',
        'אשר גרו בה = 501 + 209 + 7 = 717',
      ],
      sources: ['ex-6-2', 'bht-ex-6-3-3', 'gen-15-13', 'bht-ex-6-4-1', 'bht-ex-6-4-2'],
      quotes: [['bht-ex-6-3-3'], ['bht-ex-6-4-1'], ['bht-ex-6-4-2']],
    },
    {
      words: ['נאקת', 'לכן', 'מקצר'],
      steps: [
        { t: 'num', est: { sec: 60, level: 2 }, a: 414, coach: [{ word: 'נאקת', method: 'atbash' }] },
        {
          t: 'ch', est: { sec: 40, level: 2 },
          opts: [{ h: 'האבות', v: 414 }, { h: 'הזקנים', v: 212 }, { h: 'השבטים', v: 366 }, { h: 'הבנים', v: 107 }],
          c: 0,
        },
        { t: 'num', est: { sec: 25, level: 1 }, a: 100, coach: [{ word: 'לכן' }] },
        { t: 'num', est: { sec: 45, level: 1 }, a: 4, count: true },
        { t: 'num', est: { sec: 35, level: 1 }, a: 430, coach: [{ word: 'מקצר' }] },
      ],
      equations: [
        'נאקת → א״ת ב״ש → טתדא',
        'טתדא = 9 + 400 + 4 + 1 = 414 = האבות',
        'לכן = 30 + 20 + 50 = 100',
        'והוצאתי · והצלתי · וגאלתי · ולקחתי → 4',
        'מקצר = 40 + 100 + 90 + 200 = 430',
      ],
      sources: ['ex-6-5', 'bht-ex-6-5', 'bht-ex-6-6-1', 'gen-21-5', 'gen-26-12', 'bht-ex-6-6-2', 'ex-6-9', 'bht-ex-6-9-1', 'rashi-ex-6-9', 'ex-12-40'],
      quotes: [['bht-ex-6-5'], ['bht-ex-6-6-1'], ['bht-ex-6-6-2'], ['bht-ex-6-9-1', 'rashi-ex-6-9']],
    },
    {
      words: ['עקש', 'כה'],
      steps: [
        { t: 'num', est: { sec: 30, level: 1 }, a: 470, coach: [{ word: 'עקש' }] },
        {
          t: 'ch', est: { sec: 50, level: 2 },
          opts: [{ h: 'מלך מצרים', v: 470 }, { h: 'מלך בבל', v: 124 }, { h: 'מלך אשור', v: 597 }, { h: 'שר הטבחים', v: 574 }],
          c: 0,
        },
        {
          t: 'ch', est: { sec: 30, level: 1 },
          opts: [{ h: 'עץ יבש' }, { h: 'אבן' }, { h: 'אש' }, { h: 'מים' }],
          c: 0,
        },
        { t: 'num', est: { sec: 45, level: 2 }, a: 120, coach: [{ word: 'כה', method: 'atbash' }] },
        { t: 'num', est: { sec: 20, level: 1 }, a: 240, coach: [{ mul: [2, 120] }] },
      ],
      equations: [
        'עקש = 70 + 100 + 300 = 470 = מלך מצרים',
        'כה → א״ת ב״ש → לץ',
        'לץ = 30 + 90 = 120',
        '120 + 120 = 240 = 40 + 200',
      ],
      sources: ['ex-7-3', 'bht-ex-7-3', 'ex-7-9', 'bht-ex-7-9', 'ezekiel-29-3', 'ex-7-16', 'bht-ex-7-16', 'haggadah-four-plagues'],
      quotes: [['bht-ex-7-3'], ['bht-ex-7-9'], ['bht-ex-7-16']],
    },
    {
      words: ['עודך', 'מסתולל', 'בעמי', 'לבלתי'],
      steps: [
        {
          t: 'ch', est: { sec: 40, level: 1 },
          opts: [{ h: 'חנניה מישאל ועזריה' }, { h: 'שם חם ויפת' }, { h: 'גד אשר ונפתלי' }, { h: 'קרח דתן ואבירם' }],
          c: 0,
        },
        { t: 'lt', est: { sec: 50, level: 2 }, from: 'עודך מסתולל בעמי לבלתי', take: 'first', a: 'בלעם' },
        {
          t: 'ch', est: { sec: 35, level: 1 },
          opts: [{ h: 'הקולות' }, { h: 'הברד' }, { h: 'הצפרדעים' }, { h: 'הדם' }],
          c: 0,
        },
        {
          t: 'ch', est: { sec: 30, level: 1 },
          opts: [{ h: 'הר סיני' }, { h: 'ים סוף' }, { h: 'הר ההר' }, { h: 'ארץ גושן' }],
          c: 0,
        },
      ],
      equations: [
        'והעל × 2',
        'עודך מסתולל בעמי לבלתי → ב · ל · ע · ם → בלעם',
        'הקולות יחדלון — והברד לא יהיה עוד',
      ],
      sources: ['ex-8-1', 'bht-ex-8-1', 'num-20-25', 'pesachim-53b', 'ex-9-17', 'bht-ex-9-17', 'sotah-11a-12', 'ex-9-29', 'bht-ex-9-29', 'ex-20-15', 'rashi-ex-20-15'],
      quotes: [['bht-ex-8-1'], ['bht-ex-9-17'], ['bht-ex-9-29', 'rashi-ex-20-15']],
    },
  ],
  highlight: [
    ['470', '=', 'עקש'],
    ['470', '=', 'מלך מצרים'],
  ],
  calculator: {
    words: ['וארא', 'יצחק', 'אלם', 'לתת', 'אשר גרו בה', 'נאקת', 'טתדא', 'האבות', 'לכן', 'מקצר', 'עקש', 'מלך מצרים', 'כה', 'לץ', 'תנין', 'בלעם'],
    secrets: { 208: 0, 830: 0, 717: 0, 414: 1, 100: 1, 430: 1, 470: 2, 120: 2 },
  },
  daily: [
    // воскресенье
    { verse: 'torah-ex-6-3', quotes: ['bht-ex-6-3-3'] },
    { verse: 'torah-ex-6-4', quotes: ['bht-ex-6-4-1', 'bht-ex-6-4-2'] },
    // понедельник
    { verse: 'torah-ex-6-5', quotes: ['bht-ex-6-5'] },
    { verse: 'torah-ex-6-6', quotes: ['bht-ex-6-6-1'] },
    // вторник
    { verse: 'torah-ex-6-6', quotes: ['bht-ex-6-6-2'] },
    { verse: 'torah-ex-6-9', quotes: ['bht-ex-6-9-1'] },
    // среда
    { verse: 'torah-ex-7-3', quotes: ['bht-ex-7-3'] },
    { verse: 'torah-ex-7-9', quotes: ['bht-ex-7-9'] },
    // четверг
    { verse: 'torah-ex-7-16', quotes: ['bht-ex-7-16'] },
    { verse: 'torah-ex-8-1', quotes: ['bht-ex-8-1'] },
    // пятница
    { verse: 'torah-ex-9-17', quotes: ['bht-ex-9-17'] },
    { verse: 'torah-ex-9-29', quotes: ['bht-ex-9-29'] },
  ],
  texts: { ru, en, de },
  memo,
  author: { name: 'Яаков бен Ашер (Бааль ґа-Турим)', alternateName: 'Rabbi Yaakov ben Asher (Baal HaTurim)' },
};

export default lesson;
