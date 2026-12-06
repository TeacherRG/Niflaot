import type { MemoData } from '../types';

/**
 * Memo «Бааль ґа-Турим · Ваигаш» — the second game of the lesson: 12 comments of the Baal HaTurim on Bereshit 44:18–47:23
 * (Kitzur Ba'al HaTurim, Sefaria), one pair of cards each — a picture (memo/NN.png — line art for print and colouring,
 * drawn for now by code) and the Torah words. Texts — `memo` in i18n/<lang>.ts, same order.
 * Every gematria and letter hint is the commentary's own and is checked by `npm run check`.
 */
const memo: MemoData = {
  items: [
    {
      verse: 'ויגש אליו יהודה',
      quote: 'ויגש אליו יהודה — ס״ת שוה: שכמו שאתה מלך גם אני מלך',
      letters: [{ from: 'ויגש אליו יהודה', take: 'last', word: 'שוה', kind: 'st' }],
      source: 'bht-44-18-2',
    },
    { verse: 'ואל יחר אפך בעבדך', quote: 'ואל יחר — ב׳ במסורה: ואל יחר בעיניכם כי מכרתם אותי', source: 'bht-44-18-4' },
    { verse: 'והורדתם את שיבתי', quote: 'משל לפרה — הכניסו את ולדה והיא נכנסת', source: 'bht-44-29' },
    { verse: 'פן תורש אתה וביתך', quote: 'פן תורש — אל תאהב שנה פן תורש', source: 'bht-45-11' },
    {
      verse: 'ויאמר אלהם אל תרגזו בדרך',
      quote: 'אלהם אל תרגזו בגימטריא זהו אל תדברו בהלכה',
      gematria: [{ a: 'אלהם אל תרגזו', b: 'זהו אל תדברו בהלכה', v: 723 }],
      source: 'bht-45-24-2',
    },
    { verse: 'ויגדו לו לאמר עוד יוסף חי', quote: 'ויגדו לו — חסר יו״ד: עד שהתירו החרם שהחרימו בעשרה', source: 'bht-45-26' },
    {
      verse: 'וירא את העגלות',
      quote: 'וירא את העגלות בגימטריא ראה בהלכת עגלה ערופה',
      gematria: [{ a: 'וירא את העגלות', b: 'ראה בהלכת עגלה ערופה', v: 1132 }],
      source: 'bht-45-27-2',
    },
    { verse: 'לישראל במראת הלילה', quote: 'ז׳ תגין — כי שבע יפול צדיק וקם', source: 'bht-46-2' },
    { verse: 'ואנכי אעלך גם עלה', quote: 'גם עלה — כתיב בה״א: לאחר ה׳ דורות', source: 'bht-46-4-1' },
    {
      verse: 'במיטב הארץ',
      quote: 'במיטב הארץ בגימטריא גושן',
      gematria: [{ a: 'במיטב הארץ', b: 'גושן', v: 359 }],
      source: 'bht-47-6-1',
    },
    { verse: 'ויעמדהו לפני פרעה', quote: 'ויעמדהו — ושניהם חסרים: שלא היתה עמידתן שלימה', source: 'bht-47-7' },
    { verse: 'הא לכם זרע', quote: 'הא — ג׳ במסורה: הרי חמשה', source: 'bht-47-23' },
  ],
};

export default memo;
