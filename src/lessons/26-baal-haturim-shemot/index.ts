import type { Lesson } from '../types';
import ru from './i18n/ru';
import en from './i18n/en';
import de from './i18n/de';
import memo from './memo';

/**
 * Урок №15 — «Бааль ґа-Турим: Шмот»: первые и последние буквы, счёт слов и гематрии в комментарии рабби Яакова бен Ашера
 * (Бааль ґа-Турим, краткая редакция) к главе Шмот (Шмот 1:1–6:1) — первый урок книги Шмот. Английского перевода «Кицур
 * Бааль ґа-Турим» к этой главе на Sefaria нет — переводы проекта (src/sources/ru|en|de.ts).
 * Все числа и буквы проверены кодом. «נקרה = שנה» (355): комментарий напечатан у стиха 5:3, где слово написано с א (נקרא = 351);
 * издатель помечает «[с ה] — возможно, это о стихе 3:18» — там и написано נקרה. «ראה ראיתי — כ׳ בה׳» прочитано как «כתיב בה״א»
 * (написано с ה, 5) — на проверку раввину.
 * Не взяты (не сходятся): «המילדת = יוכבד בת לוי» (489 и 490), «נער בכה = זה אהרן הכהן» (347 и 348),
 * «כאשר דבר אליהן = שתבען» (823 и 822).
 * Memo-игра — memo.ts (картинки пока временные, нарисованы кодом); «на каждый день» — `daily`.
 */
const lesson: Lesson = {
  slug: 'baal-haturim-shemot',
  number: 15,
  parsha: 'shemot',
  hebrewTitle: 'בעל הטורים · שמות',
  year: 'ה׳תשפ״ז · 5787',
  age: 8,
  kind: 'commentary',
  heroLetters: ['ש', 'מ'],
  riddles: [
    {
      words: ['בני', 'ישראל', 'יעקב', 'איש'],
      steps: [
        { t: 'lt', est: { sec: 45, level: 1 }, from: 'שמות בני ישראל הבאים', take: 'first', a: 'שביה' },
        {
          t: 'ch', est: { sec: 30, level: 1 },
          opts: [{ h: 'יוסף' }, { h: 'ראובן' }, { h: 'יהודה' }, { h: 'לוי' }],
          c: 0,
        },
        { t: 'lt', est: { sec: 45, level: 1 }, from: 'את יעקב איש', take: 'last', a: 'שבת' },
        { t: 'num', est: { sec: 20, level: 1 }, a: 12, coach: [{ word: 'ו' }, { word: 'ו' }, { add: ['$1', '$2'] }] },
        // слова Талмуда, не Торы: карточки «В Торе …» в ленте «Знаете ли вы?» у этого шага нет
        { t: 'lt', est: { sec: 50, level: 2 }, from: 'שנים מקרא ואחד תרגום', take: 'first', a: 'שמות', notTorah: true },
      ],
      equations: [
        'שמות בני ישראל הבאים → ש · ב · י · ה → שביה',
        'את יעקב איש → ת · ב · ש → שבת',
        'ו · ו → 6 + 6 = 12',
        'שנים מקרא ואחד תרגום → ש · מ · ו · ת → שמות',
      ],
      sources: ['ex-1-1', 'bht-ex-1-1-2', 'rashi-ex-1-1', 'bht-ex-1-1-3', 'bht-ex-1-1-1', 'berakhot-8a-30'],
      quotes: [['bht-ex-1-1-2', 'rashi-ex-1-1'], ['bht-ex-1-1-3'], ['bht-ex-1-1-1']],
    },
    {
      words: ['הבה', 'בחמר'],
      steps: [
        { t: 'num', est: { sec: 30, level: 1 }, a: 6, count: true },
        { t: 'num', est: { sec: 25, level: 1 }, a: 12, coach: [{ word: 'הבה' }] },
        { t: 'num', est: { sec: 30, level: 1 }, a: 248, coach: [{ word: 'רמח' }] },
        { t: 'lt', est: { sec: 40, level: 1 }, from: 'בחמר', take: 'all', a: 'ברמח' },
        { t: 'num', est: { sec: 20, level: 1 }, a: 40, coach: [{ mul: [10, 4] }] },
      ],
      equations: [
        'פרו · וישרצו · וירבו · ויעצמו · במאד · מאד → 6',
        'הבה = 5 + 2 + 5 = 12',
        'ר · מ · ח → 200 + 40 + 8 = 248',
        'בחמר → ב · ר · מ · ח → ברמח',
        '10 × 4 = 40',
      ],
      sources: ['ex-1-7', 'bht-ex-1-7', 'rashi-ex-1-7', 'ex-1-10', 'bht-ex-1-10-1', 'ex-1-14', 'bht-ex-1-14', 'haggadah-four-plagues'],
      quotes: [['bht-ex-1-7', 'rashi-ex-1-7'], ['bht-ex-1-10-1'], ['bht-ex-1-14']],
    },
    {
      words: ['טוב', 'ותרד', 'בת', 'פרעה'],
      steps: [
        {
          t: 'ch', est: { sec: 30, level: 1 },
          opts: [{ h: 'רות' }, { h: 'אסתר' }, { h: 'יונה' }, { h: 'איוב' }],
          c: 0,
        },
        { t: 'num', est: { sec: 20, level: 1 }, a: 5, coach: [{ add: [2, 1, 2] }] },
        {
          t: 'ch', est: { sec: 30, level: 1 },
          opts: [{ h: 'חמשה חומשי תורה' }, { h: 'עשרת הדברות' }, { h: 'שני לוחות הברית' }, { h: 'שבעה קני המנורה' }],
          c: 0,
        },
        { t: 'lt', est: { sec: 45, level: 1 }, from: 'ותרד בת פרעה', take: 'last', a: 'דתה' },
      ],
      equations: [
        'וילך איש × 2',
        'טוב: 2 + 1 + 2 = 5',
        'ותרד בת פרעה → ד · ת · ה → דתה',
      ],
      sources: ['ex-2-1', 'bht-ex-2-1', 'ruth-1-1', 'ex-2-2', 'bht-ex-2-2-1', 'rashi-ex-2-2', 'prov-4-2', 'ex-2-5', 'bht-ex-2-5-1', 'sotah-12b'],
      quotes: [['bht-ex-2-1'], ['bht-ex-2-2-1', 'rashi-ex-2-2'], ['bht-ex-2-5-1']],
    },
    {
      words: ['הסנה', 'אשר', 'נקרה'],
      steps: [
        { t: 'num', est: { sec: 45, level: 1 }, a: 5, count: true },
        { t: 'num', est: { sec: 30, level: 1 }, a: 501, coach: [{ word: 'אשר' }] },
        {
          t: 'ch', est: { sec: 60, level: 2 },
          opts: [{ h: 'דצך עדש באחב', v: 501 }, { h: 'עשר מכות', v: 1036 }, { h: 'מטה משה', v: 399 }, { h: 'יד חזקה', v: 134 }],
          c: 0,
        },
        { t: 'num', est: { sec: 40, level: 1 }, a: 355, coach: [{ word: 'נקרה' }] },
        {
          t: 'ch', est: { sec: 30, level: 1 },
          opts: [{ h: 'שנה', v: 355 }, { h: 'חדש', v: 312 }, { h: 'שבוע', v: 378 }, { h: 'יום', v: 56 }],
          c: 0,
        },
      ],
      equations: [
        'הסנה × 5',
        'אשר = 501 = דצך עדש באחב',
        'דצך + עדש + באחב = 114 + 374 + 13 = 501',
        'נקרה = 355 = שנה',
      ],
      sources: [
        'ex-3-2', 'ex-3-7', 'bht-ex-3-7-1', 'rashi-ex-3-2', 'ex-3-20', 'bht-ex-3-20', 'shemot-rabbah-8-3', 'haggadah-simanim',
        'ex-4-2', 'bht-ex-4-2', 'ex-4-17', 'bht-ex-4-17', 'ex-3-18', 'bht-ex-5-3',
      ],
      quotes: [['bht-ex-3-7-1', 'rashi-ex-3-2'], ['bht-ex-3-20'], ['bht-ex-4-2', 'bht-ex-4-17'], ['bht-ex-5-3']],
    },
  ],
  highlight: [
    ['501', '=', 'אשר'],
    ['501', '=', 'דצך עדש באחב'],
  ],
  calculator: {
    words: [
      'שביה', 'שבת', 'שמות', 'הבה', 'זה', 'רמח', 'בחמר', 'ברמח', 'דתה', 'טוב', 'סנה', 'אשר', 'דצך עדש באחב', 'דצך', 'עדש', 'באחב',
      'נקרה', 'שנה', 'מטה',
    ],
    secrets: { 12: 1, 248: 1, 501: 3, 355: 3 },
  },
  daily: [
    // воскресенье
    { verse: 'torah-ex-1-1', quotes: ['bht-ex-1-1-1', 'bht-ex-1-1-2'] },
    { verse: 'torah-ex-1-1', quotes: ['bht-ex-1-1-3'] },
    // понедельник
    { verse: 'torah-ex-1-7', quotes: ['bht-ex-1-7'] },
    { verse: 'torah-ex-1-10', quotes: ['bht-ex-1-10-1'] },
    // вторник
    { verse: 'torah-ex-1-14', quotes: ['bht-ex-1-14'] },
    { verse: 'torah-ex-2-1', quotes: ['bht-ex-2-1'] },
    // среда
    { verse: 'torah-ex-2-2', quotes: ['bht-ex-2-2-1'] },
    { verse: 'torah-ex-2-5', quotes: ['bht-ex-2-5-1'] },
    // четверг
    { verse: 'torah-ex-3-7', quotes: ['bht-ex-3-7-1'] },
    { verse: 'torah-ex-3-18', quotes: ['bht-ex-5-3'] },
    // пятница
    { verse: 'torah-ex-3-20', quotes: ['bht-ex-3-20'] },
    { verse: 'torah-ex-4-2', quotes: ['bht-ex-4-2'] },
  ],
  texts: { ru, en, de },
  memo,
  author: { name: 'Яаков бен Ашер (Бааль ґа-Турим)', alternateName: 'Rabbi Yaakov ben Asher (Baal HaTurim)' },
};

export default lesson;
