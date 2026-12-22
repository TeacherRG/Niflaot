import type { MemoData } from '../types';

/**
 * Memo «Бааль ґа-Турим · Ваехи» — the second game of the lesson: 12 comments of the Baal HaTurim on Bereshit 47:28–50:24
 * (Kitzur Ba'al HaTurim, Sefaria), one pair of cards each — a picture (memo/NN.png — line art for print and colouring,
 * drawn for now by code) and the Torah words. Texts — `memo` in i18n/<lang>.ts, same order.
 * Every gematria and letter hint is the commentary's own and is checked by `npm run check`.
 */
const memo: MemoData = {
  items: [
    {
      verse: 'ויחי יעקב בארץ מצרים',
      quote: 'ויחי — לא חיה ימים טובים אלא כמנין ויחי: י״ז ועוד י״ז',
      gematria: [{ a: 'ויחי', v: 34 }],
      source: 'bht-47-28-1',
    },
    {
      verse: 'שבע שנים וארבעים ומאת שנה',
      quote: 'חסרו לו מנין יחי״ה — ל״ג משנותיו',
      gematria: [{ a: 'יחיה', v: 33 }],
      source: 'bht-47-28-4',
    },
    {
      verse: 'שים נא ידך תחת ירכי',
      quote: 'נא ידך בגימטריא מילה',
      gematria: [{ a: 'נא ידך', b: 'מילה', v: 85 }],
      source: 'bht-47-29-2',
    },
    {
      verse: 'ועשית עמדי חסד ואמת',
      quote: 'אמת — נוטריקון ארון מטה תכריכין',
      letters: [{ from: 'ארון מטה תכריכין', take: 'first', word: 'אמת', kind: 'notarikon' }],
      source: 'bht-47-29-4',
    },
    {
      verse: 'ואני נתתי לך שכם אחד על אחיך',
      quote: 'שכם אחד בגימטריא בחלק בכורה',
      gematria: [{ a: 'שכם אחד', b: 'בחלק בכורה', v: 373 }],
      source: 'bht-48-22',
    },
    { verse: 'ויקרא יעקב אל בניו', quote: 'אין בשמותינו אותיות חט — וגם אין בהם אותיות קץ', source: 'bht-49-1' },
    {
      verse: 'הקבצו ושמעו בני יעקב',
      quote: 'ושמעו בני יעקב ושמעו בגימטריא הוא ביקש לגלות הקץ',
      gematria: [{ a: 'ושמעו בני יעקב ושמעו', b: 'הוא ביקש לגלות הקץ', v: 1088 }],
      source: 'bht-49-2-2',
    },
    {
      verse: 'ראובן בכרי אתה',
      quote: 'ראובן בגימטריא לא בכור',
      gematria: [{ a: 'ראובן', b: 'לא בכור', v: 259 }],
      source: 'bht-49-3',
    },
    {
      verse: 'עד כי יבא שילה',
      quote: 'יבא שילה בגימטריא משיח',
      gematria: [{ a: 'יבא שילה', b: 'משיח', v: 358 }],
      source: 'bht-49-10-2',
    },
    {
      verse: 'הנתן אמרי שפר',
      quote: 'אמרי שפר בגימטריא שיר ושבחה',
      gematria: [{ a: 'אמרי שפר', b: 'שיר ושבחה', v: 831 }],
      source: 'bht-49-21-2',
    },
    { verse: 'בבקר יאכל עד ולערב יחלק', quote: 'ראשי התיבות שאחר השמות — שס״ה, כימות החמה; סופי הברכות — שנ״ד, כימות הלבנה', source: 'bht-49-27' },
    {
      verse: 'ואלהים פקד יפקד אתכם',
      quote: 'פקוד — ק״ץ חסר מת׳, וישאר רד״ו',
      gematria: [{ a: 'פקוד', b: 'קץ', v: 190 }],
      source: 'bht-50-24',
    },
  ],
};

export default memo;
