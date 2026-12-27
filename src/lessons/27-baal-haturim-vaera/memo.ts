import type { MemoData } from '../types';

/**
 * Memo «Бааль ґа-Турим · Ваэра» — the second game of the lesson: 12 comments of the Baal HaTurim on Shemot 6:3–9:29
 * (Kitzur Ba'al HaTurim, Sefaria), one pair of cards each — a picture (memo/NN.png — line art for print and colouring,
 * drawn for now by code) and the Torah words. Texts — `memo` in i18n/<lang>.ts, same order.
 * Every gematria and letter hint is the commentary's own and is checked by `npm run check`.
 */
const memo: MemoData = {
  items: [
    {
      verse: 'וארא אל אברהם אל יצחק',
      quote: 'וארא בגימטריא יצחק — שיצחק גרם לישראל שיצאו ממצרים',
      gematria: [{ a: 'וארא', b: 'יצחק', v: 208 }],
      source: 'bht-ex-6-3-3',
    },
    {
      verse: 'לתת להם את ארץ כנען',
      quote: 'לתת עולה ת״י ת״ך — רמז לשני מקדשים שעמדו ת״י ות״ך שנים',
      gematria: [{ a: 'לתת', v: 830 }],
      source: 'bht-ex-6-4-1',
    },
    {
      verse: 'שמעתי את נאקת בני ישראל',
      quote: 'נאקת בא״ת ב״ש בגימטריא האבות — לומר לך שעלתה צעקת האבות ותפלתם',
      source: 'bht-ex-6-5',
    },
    {
      verse: 'לכן אמר לבני ישראל',
      quote: 'לכן עולה ק׳ — שבזכות אברהם שהוליד בן למאה ויצחק שמצא מאה שערים יצאו',
      gematria: [{ a: 'לכן', v: 100 }],
      source: 'bht-ex-6-6-1',
    },
    {
      verse: 'והוצאתי אתכם מתחת סבלת מצרים',
      quote: 'והוצאתי והצלתי וגאלתי ולקחתי — ד׳ לשונות של גאולה כנגד ד׳ מלכיות',
      source: 'bht-ex-6-6-2',
    },
    {
      verse: 'מקצר רוח ומעבדה קשה',
      quote: 'מקצר חסר וי״ו — לומר שלסוף ת״ל שנה יצאו',
      gematria: [{ a: 'מקצר', v: 430 }],
      source: 'bht-ex-6-9-1',
    },
    {
      verse: 'ואני אקשה את לב פרעה',
      quote: 'עם עקש תתפתל — עקש בגימטריא מלך מצרים',
      gematria: [{ a: 'עקש', b: 'מלך מצרים', v: 470 }],
      source: 'bht-ex-7-3',
    },
    {
      verse: 'והשלך לפני פרעה יהי לתנין',
      quote: 'כשם שזה היה תנין וחזר להיות עץ יבש — כן יחזור פרעה להיות עפר',
      source: 'bht-ex-7-9',
    },
    {
      verse: 'והנה לא שמעת עד כה',
      quote: 'כה בא״ת ב״ש לץ, וב׳ פעמים לץ עולה ר״מ — מ׳ במצרים ור׳ על הים',
      source: 'bht-ex-7-16',
    },
    {
      verse: 'והעל את הצפרדעים על ארץ מצרים',
      quote: 'חנניה מישאל ועזריה נשאו קל וחומר לעצמן מצפרדעים',
      source: 'bht-ex-8-1',
    },
    {
      verse: 'עודך מסתולל בעמי לבלתי שלחם',
      quote: 'ראשי תיבות בלעם — שעל ידו אינך משלחם, דשלשה היו באותה עצה',
      letters: [{ from: 'עודך מסתולל בעמי לבלתי', take: 'first', word: 'בלעם', kind: 'rt' }],
      source: 'bht-ex-9-17',
    },
    {
      verse: 'הקלות יחדלון והברד לא יהיה עוד',
      quote: 'לא אמר על הקולות שלא יהיו עוד — כי יהיו במתן תורה',
      source: 'bht-ex-9-29',
    },
  ],
};

export default memo;
