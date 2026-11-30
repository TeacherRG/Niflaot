import type { MemoData } from '../types';

/**
 * Memo «Бааль ґа-Турим · Микец» — the second game of the lesson: 12 comments of the Baal HaTurim on Bereshit 41:2–43:11
 * (Kitzur Ba'al HaTurim, Sefaria), one pair of cards each — a picture (memo/NN.png — line art for print and colouring,
 * drawn for now by code) and the Torah words. Texts — `memo` in i18n/<lang>.ts, same order.
 * Every gematria and letter hint is the commentary's own and is checked by `npm run check`.
 */
const memo: MemoData = {
  items: [
    {
      verse: 'שבע פרות',
      quote: 'שבע פרות — כנגד ז׳ עממים מארץ כנען שיתפרנסו ממצרים',
      source: 'bht-41-2',
    },
    {
      verse: 'שבע שבלים עלות בקנה אחד',
      quote: 'השובע הוא אור לעולם — ולכך ראה בטובות בקנה אחד',
      source: 'bht-41-5',
    },
    {
      verse: 'ועל פיך ישק כל עמי',
      quote: 'בשביל שהשיב דברים נכוחים זכה לועל פיך ישק כל עמי',
      source: 'bht-41-40',
    },
    {
      verse: 'ויקרא פרעה שם יוסף צפנת פענח',
      quote: 'צפנת פענח — נוטריקון צופה פודה נביא תומך פותר עניו נביא חוזה',
      letters: [{ from: 'צופה פודה נביא תומך פותר עניו נביא חוזה', take: 'first', word: 'צפנתפענח', kind: 'notarikon' }],
      source: 'bht-41-45',
    },
    {
      verse: 'וליוסף ילד שני בנים בטרם תבוא שנת הרעב',
      quote: 'כל המשתף עצמו עם הצבור בצרתם זוכה ורואה בנחמת צבור',
      source: 'bht-41-50',
    },
    {
      verse: 'אשר יאמר לכם תעשו',
      quote: 'לכם תעשו בגימטריא המילה תעשו — שצוה אותם למול',
      gematria: [{ a: 'לכם', b: 'המילה', v: 90 }],
      source: 'bht-41-55',
    },
    {
      verse: 'ויבאו אחי יוסף וישתחוו לו אפים ארצה',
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
      quote: 'בבוא עולה למנין י״א — שלא תצאו מזה עד שיבאו י״א אחים',
      gematria: [{ a: 'בבוא', b: 'יא', v: 11 }],
      source: 'bht-42-15',
    },
    {
      verse: 'ויאסף אתם אל משמר שלשת ימים',
      quote: 'שלשת ימים — כנגד שלשה דברים שעשו לו: ויפשיטו, וישליכו, וימכרו',
      source: 'bht-42-17',
    },
    {
      verse: 'מעט צרי ומעט דבש נכאת ולט בטנים ושקדים',
      quote: 'ו׳ מינים הביאו לו מנחה — נגד ו׳ בני הגבירות',
      source: 'bht-43-11',
    },
  ],
};

export default memo;
