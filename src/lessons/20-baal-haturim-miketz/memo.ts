import type { MemoData } from '../types';

/**
 * Memo «Бааль ґа-Турим · Микец» — the second game of the lesson: 12 comments of the Baal HaTurim on Bereshit 41:1–43:11
 * (Kitzur Ba'al HaTurim, Sefaria), one pair of cards each — a picture (memo/NN.png — line art for print and colouring,
 * drawn for now by code) and the Torah words. Texts — `memo` in i18n/<lang>.ts, same order.
 * Every gematria and letter hint is the commentary's own and is checked by `npm run check`.
 */
const memo: MemoData = {
  items: [
    { verse: 'ויהי מקץ שנתים ימים', quote: 'ויהי מקץ — לסוף עשר שנים ועוד שנתים', source: 'bht-41-1-1' },
    { verse: 'והנה מן היאר עלת שבע פרות', quote: 'שבע פרות — מצרים לודים ענמים להבים נפתוחים פתרוסים כסלוחים, שהם ז׳', source: 'bht-41-2' },
    { verse: 'שבע שבלים עלות בקנה אחד', quote: 'בקנה אחד — ואידך גבי מנורה: שהשובע הוא אור לעולם', source: 'bht-41-5' },
    { verse: 'ויפקד פקדים על הארץ', quote: 'ויפקד — יוסף הפקיד פקידים לקבץ בר, על כן העשיר', source: 'bht-41-34' },
    { verse: 'ועל פיך ישק כל עמי', quote: 'ישק — שפתים ישק משיב דברים נכוחים', source: 'bht-41-40' },
    {
      verse: 'ויקרא פרעה שם יוסף צפנת פענח',
      quote: 'צפנת פענח — צופה פודה נביא תומך פותר עניו נביא חוזה',
      letters: [{ from: 'צופה פודה נביא תומך פותר עניו נביא חוזה', take: 'first', word: 'צפנת פענח', kind: 'notarikon' }],
      source: 'bht-41-45',
    },
    { verse: 'וליוסף ילד שני בנים', quote: 'וליוסף — כל המשתף עצמו עם הצבור בצרתם זוכה ורואה בנחמת צבור', source: 'bht-41-50' },
    {
      verse: 'וישתחוו לו אפים ארצה',
      quote: 'וישתחוו לו בגימטריא בכאן נתקיים החלום',
      gematria: [{ a: 'וישתחוו לו', b: 'בכאן נתקיים החלום', v: 772 }],
      source: 'bht-42-6',
    },
    {
      verse: 'ויכרם ויתנכר אליהם',
      quote: 'ויתנכר בגימטריא על ידי האיש גבריאל',
      gematria: [{ a: 'ויתנכר', b: 'על ידי האיש גבריאל', v: 686 }],
      source: 'bht-42-7-2',
    },
    {
      verse: 'לא היו עבדיך מרגלים',
      quote: 'לא היו בגימטריא כלב',
      gematria: [{ a: 'לא היו', b: 'כלב', v: 52 }],
      source: 'bht-42-11-4',
    },
    {
      verse: 'כי אם בבוא אחיכם הקטן הנה',
      quote: 'בבוא עולה למנין י״א — עד שיבאו י״א אחים',
      gematria: [{ a: 'בבוא', v: 11 }],
      source: 'bht-42-15',
    },
    { verse: 'מעט צרי ומעט דבש', quote: 'ו׳ מינים הביאו לו מנחה — נגד ו׳ בני הגבירות', source: 'bht-43-11' },
  ],
};

export default memo;
