import type { MemoData } from '../types';

/**
 * Memo «Бааль ґа-Турим · Шмот» — the second game of the lesson: 12 comments of the Baal HaTurim on Shemot 1:1–5:3
 * (Kitzur Ba'al HaTurim, Sefaria), one pair of cards each — a picture (memo/NN.png — line art for print and colouring,
 * drawn for now by code) and the Torah words. Texts — `memo` in i18n/<lang>.ts, same order.
 * Every gematria and letter hint is the commentary's own and is checked by `npm run check`.
 * Pair 10: the comment is printed at 5:3 (נקרא), its gematria is of the word as written in 3:18 — נקרה (the edition's own note).
 */
const memo: MemoData = {
  items: [
    {
      verse: 'ואלה שמות בני ישראל הבאים',
      quote: 'ראשי תיבות שביה — שאף כשהיו בשביה לא שינו שמותם',
      letters: [{ from: 'שמות בני ישראל הבאים', take: 'first', word: 'שביה', kind: 'rt' }],
      source: 'bht-ex-1-1-2',
    },
    {
      verse: 'את יעקב איש וביתו באו',
      quote: 'את יעקב איש — סופי תיבות שבת: בשביל שבת ומילה ששמרו במצרים נגאלו',
      letters: [{ from: 'את יעקב איש', take: 'last', word: 'שבת', kind: 'st' }],
      source: 'bht-ex-1-1-3',
    },
    {
      verse: 'פרו וישרצו וירבו ויעצמו במאד מאד',
      quote: 'ששה לשונות הן — כנגד ששה שהיו יולדות בכרס אחד',
      source: 'bht-ex-1-7',
    },
    {
      verse: 'הבה נתחכמה לו',
      quote: 'הבה עולה י״ב — שנתחכם על י״ב שבטים',
      gematria: [{ a: 'הבה', v: 12 }],
      source: 'bht-ex-1-10-1',
    },
    {
      verse: 'בחמר ובלבנים',
      quote: 'בחמר חסר — והוא אותיות ברמ״ח איברים',
      letters: [{ from: 'בחמר', take: 'all', word: 'ברמח', kind: 'letters' }],
      source: 'bht-ex-1-14',
    },
    {
      verse: 'וילך איש מבית לוי',
      quote: 'וילך איש — ב׳ במסורה: על ידי הליכה זו בא גואל הראשון, ועל ידי אותה הליכה יבא הגואל האחרון',
      source: 'bht-ex-2-1',
    },
    {
      verse: 'ותרא אתו כי טוב הוא',
      quote: 'כי טוב הוא — חמשה תגין: שעתיד לקבל חמשה חומשי תורה',
      source: 'bht-ex-2-2-1',
    },
    {
      verse: 'ותרד בת פרעה לרחץ על היאר',
      quote: 'ותרד בת פרעה — סופי תיבות דתה: מלמד ששינתה דתה',
      letters: [{ from: 'ותרד בת פרעה', take: 'last', word: 'דתה', kind: 'st' }],
      source: 'bht-ex-2-5-1',
    },
    {
      verse: 'ראה ראיתי את עני עמי',
      quote: 'כנגד חמש עבודות — וכנגדם חמש פעמים סנה בפרשה',
      source: 'bht-ex-3-7-1',
    },
    {
      verse: 'אלהי העבריים נקרה עלינו',
      quote: 'נקרה בגימטריא שנה — רמז לו עשר מכות יהיו בו בשנה אחת',
      gematria: [{ a: 'נקרה', b: 'שנה', v: 355 }],
      source: 'bht-ex-5-3',
    },
    {
      verse: 'בכל נפלאתי אשר אעשה בקרבו',
      quote: 'אשר בגימטריא דצ״ך עד״ש באח״ב — שבקרבו היו רשומות המכות',
      gematria: [{ a: 'אשר', b: 'דצך עדש באחב', v: 501 }],
      source: 'bht-ex-3-20',
    },
    {
      verse: 'ואת המטה הזה תקח בידך',
      quote: 'המטה — שהוא צדיק תשיעי שהיה המטה בידו: אדם חנוך נח שם אברהם יצחק יעקב יוסף',
      source: 'bht-ex-4-17',
    },
  ],
};

export default memo;
