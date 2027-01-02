import type { MemoData } from '../types';

/**
 * Memo «Бааль ґа-Турим · Бо» — the second game of the lesson: 12 comments of the Baal HaTurim on Shemot 10:1–13:10
 * (Kitzur Ba'al HaTurim, Sefaria), one pair of cards each — a picture (memo/NN.png — line art for print and colouring,
 * drawn for now by code) and the Torah words. Texts — `memo` in i18n/<lang>.ts, same order.
 * Every gematria and letter hint is the commentary's own and is checked by `npm run check`.
 */
const memo: MemoData = {
  items: [
    {
      verse: 'בא אל פרעה',
      quote: 'בא עולה בגימ׳ ג׳ — רמז לו ג׳ מכות יביא עוד עליו',
      gematria: [{ a: 'בא', v: 3 }],
      source: 'bht-ex-10-1-2',
    },
    {
      verse: 'שלח את האנשים',
      quote: 'האנשים בגימטריא גדלים עם קטנים',
      gematria: [{ a: 'האנשים', b: 'גדלים עם קטנים', v: 406 }],
      source: 'bht-ex-10-7-2',
    },
    {
      verse: 'מי ומי ההלכים',
      quote: 'מי ומי ההלכים בגימטריא כלב ובן נון',
      gematria: [{ a: 'מי ומי ההלכים', b: 'כלב ובן נון', v: 216 }],
      source: 'bht-ex-10-8-1',
    },
    {
      verse: 'ראו כי רעה נגד פניכם',
      quote: 'סופי תיבות הדם — שראה כוכב של דם עולה לקראתם',
      letters: [{ from: 'רעה נגד פניכם', take: 'last', word: 'הדם', kind: 'st' }],
      source: 'bht-ex-10-10',
    },
    {
      verse: 'וינח בכל גבול מצרים',
      quote: 'וינח בכל גבול מצרים, וינח ביום השביעי — מלמד שנח הארבה בשבת',
      source: 'bht-ex-10-14',
    },
    {
      verse: 'לך מעלי השמר לך',
      quote: 'מעלי בגימטריא בפסח — מלמד שבפסח יצאו',
      gematria: [{ a: 'מעלי', b: 'בפסח', v: 150 }],
      source: 'bht-ex-10-28-1',
    },
    {
      verse: 'החדש הזה לכם ראש חדשים',
      quote: 'לכם אותיות מלך. ניסן בגימטריא למלכים',
      gematria: [{ a: 'ניסן', b: 'למלכים', v: 170 }],
      letters: [{ from: 'לכם', take: 'all', word: 'מלך', kind: 'letters' }],
      source: 'bht-ex-12-2-1',
    },
    {
      verse: 'איש לפי אכלו',
      quote: 'בגימטריא אכל כזית — לומר לך שאם אכל כזית יצא',
      gematria: [{ a: 'איש לפי אכלו', b: 'אכל כזית', v: 488 }],
      source: 'bht-ex-12-4-1',
    },
    {
      verse: 'והיה הדם לכם לאת',
      quote: 'לכם בגימטריא המילה — שבאותו לילה מלו',
      gematria: [{ a: 'לכם', b: 'המילה', v: 90 }],
      source: 'bht-ex-12-13',
    },
    {
      verse: 'אך ביום הראשון',
      quote: 'אך בגימטריא חובה — שאין חובה אלא ביום הראשון',
      gematria: [{ a: 'אך', b: 'חובה', v: 21 }],
      source: 'bht-ex-12-15',
    },
    {
      verse: 'הוא הלילה הזה לה׳ שמרים',
      quote: 'שחלק הקב״ה ליל ט״ו לשנים — חציו ליציאת מצרים וחציו השני לגאולה לעתיד לבא',
      source: 'bht-ex-12-42',
    },
    {
      verse: 'ושמרת את החקה הזאת למועדה',
      quote: 'ששה ימים בשבוע חייב בתפילין. פארך חבוש בגימטריא אלו תפילין',
      gematria: [{ a: 'פארך חבוש', b: 'אלו תפילין', v: 617 }],
      source: 'bht-ex-13-10-1',
    },
  ],
};

export default memo;
