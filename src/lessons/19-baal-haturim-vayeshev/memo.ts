import type { MemoData } from '../types';

/**
 * Memo «Бааль ґа-Турим · Ваешев» — the second game of the lesson: 12 comments of the Baal HaTurim on Bereshit 37:1–39:4
 * (Kitzur Ba'al HaTurim, Sefaria), one pair of cards each — a picture (memo/NN.png — line art for print and colouring,
 * drawn for now by code; framed by scripts/memo-frame.py) and the Torah words. Texts — `memo` in i18n/<lang>.ts, same order.
 * Every gematria and letter hint is the commentary's own and is checked by `npm run check`.
 */
const memo: MemoData = {
  items: [
    {
      verse: 'בארץ מגורי אביו',
      quote: 'מגורי אביו בגימטריא זה חברון',
      gematria: [{ a: 'מגורי אביו', b: 'זה חברון', v: 278 }],
      source: 'bht-37-1-3',
    },
    {
      verse: 'ויבא יוסף את דבתם רעה',
      quote: 'דבתם בגימטריא מות — מלמד שלשון הרע הורג ג׳',
      gematria: [{ a: 'דבתם', b: 'מות', v: 446 }],
      source: 'bht-37-2-1',
    },
    {
      verse: 'והוא נער את בני בלהה',
      quote: 'נער בגימטריא שוטה — ומוציא דבה הוא כסיל',
      gematria: [{ a: 'נער', b: 'שוטה', v: 320 }],
      source: 'bht-37-2-2',
    },
    {
      verse: 'כי בן זקנים הוא לו',
      quote: 'בן זקנים הוא לו — ס״ת אמון, שמסר לו סתרי תורה',
      letters: [{ from: 'בן זקנים הוא לו', take: 'last', word: 'אמון', kind: 'st' }],
      source: 'bht-37-3-2',
    },
    {
      verse: 'וישראל אהב את יוסף מכל בניו',
      quote: 'זקנים בגימטריא רז — שמסר לו רזי תורה',
      gematria: [{ a: 'זקנים', b: 'רז', v: 207 }],
      source: 'bht-37-3-3',
    },
    {
      verse: 'ועשה לו כתנת פסים',
      quote: 'פסים בגימטריא קץ — רמז שימסור לו הקץ',
      gematria: [{ a: 'פסים', b: 'קץ', v: 190 }],
      source: 'bht-37-3-6',
    },
    {
      verse: 'ולא יכלו דברו לשלם',
      quote: 'לשלם חסר ו׳ עולה ת׳ — שגרם לת׳ של שיעבוד',
      gematria: [{ a: 'לשלם', b: 'ת', v: 400 }],
      source: 'bht-37-4-2',
    },
    {
      verse: 'וישלחהו מעמק חברון',
      quote: 'עמק בגימטריא רד״ו — שנשתעבדו רד״ו שנים',
      gematria: [{ a: 'עמק', b: 'רדו', v: 210 }],
      source: 'bht-37-14-3',
    },
    {
      verse: 'ותשב בפתח עינים אשר על דרך תמנתה',
      quote: 'בפתח עינים אשר — ס״ת רמ״ח כמנין אברהם',
      letters: [{ from: 'בפתח עינים אשר', take: 'last', word: 'רמח', kind: 'st' }],
      gematria: [{ a: 'רמח', b: 'אברהם', v: 248 }],
      source: 'bht-38-14-1',
    },
    {
      verse: 'הכר נא למי החתמת',
      quote: 'הכר נא למי החותמת — ס״ת תירא: תירא את השם ותודה',
      letters: [{ from: 'הכר נא למי החתמת', take: 'last', word: 'תירא', kind: 'st' }],
      source: 'bht-38-25-2',
    },
    {
      verse: 'מה פרצת עליך פרץ',
      quote: 'פרץ בא״ת ב״ש עולה י״ד — והוא בגימטריא דוד',
      source: 'bht-38-29',
    },
    {
      verse: 'וכל יש לו נתן בידו',
      quote: 'וכל יש לו נתן בידו — ס״ת לשונו: שבא גבריאל ולמד לו שבעים לשון',
      letters: [{ from: 'וכל יש לו נתן בידו', take: 'last', word: 'לשונו', kind: 'st' }],
      source: 'bht-39-4',
    },
  ],
};

export default memo;
