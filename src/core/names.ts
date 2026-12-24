/**
 * Respectful display of Divine Names. On screen and in print the Name Elokim is written
 * with ק instead of ה (as is customary for texts that may be printed and discarded).
 * Gematria is always computed from the real spelling — only the displayed text changes.
 */
export const displayNames = (s: string) => s.replace(/(^|[^א-ת])([והבכלמש]*)אלהים(?![א-ת])/g, '$1$2אלקים');

const HOLY = /^[והבכלמש]*אלה(ים|יכם|יכן|ינו|יך|יו|יה|יהם|י)$/;
/** a word without its vowel points and cantillation (the end of a verse «׃» is among them) */
const bare = (w: string) => w.replace(/[\u0591-\u05C7]/g, '');
/** where the k-th letter (from 0) of a word stands in it — its vowel points come after it */
const letterAt = (w: string, k: number) => {
  let seen = -1;
  for (let j = 0; j < w.length; j++) if (w[j] >= 'א' && w[j] <= 'ת' && ++seen === k) return j;
  return w.length;
};

/**
 * A verse of the Tanakh with vowel points — the Names as in the lessons: יְהוָה → ה׳ (a prefix stays as written: לַה׳),
 * אֱלֹהִים and its forms → אֱלֹקִים (the points stay), ה׳ צְבָאוֹת → ה׳ צְבָ-אוֹת; «אֱלֹהֵי זָהָב» (an idol) is left as is.
 * The same rules as `respect_names` in scripts/fetch-sources.py, which writes the verses of the lessons' sources
 * (scripts/check-lessons.ts compares the two). A verse written so already comes back unchanged.
 */
export function lessonNames(s: string): string {
  // words joined by a maqaf are separate words: «דִּי־הֲוָה» is not the Name
  const words = s.split(/([^א-ת\u0591-\u05C7׳״]+|\u05BE)/);
  words.forEach((w, i) => {
    const plain = bare(w);
    if (/^[והבכלמש]*יהוה$/.test(plain)) words[i] = w.slice(0, letterAt(w, plain.length - 4)) + 'ה׳' + (w.endsWith('׃') ? '׃' : '');
    else if (plain === 'צבאות' && i >= 2 && ['ה׳', 'בה׳', 'לה׳', 'אלקי', 'אלהי'].includes(bare(words[i - 2]))) {
      const at = letterAt(w, 2);
      words[i] = w.slice(0, at) + '-' + w.slice(at);
    } else if (HOLY.test(plain) && !(plain.endsWith('אלהי') && bare(words[i + 2] ?? '') === 'זהב')) {
      const at = letterAt(w, plain.indexOf('אלה') + 2);
      words[i] = w.slice(0, at) + 'ק' + w.slice(at + 1);
    }
  });
  return words.join('');
}

/** A word with a vowel point (the Name written ה׳ has none and needs none). */
export const hasVowels = (w: string) => /[\u05B0-\u05BC\u05C1\u05C2\u05C7]/.test(w);

/**
 * The verse as it is read aloud: where the Tanakh writes one word and reads another, the sources give both —
 * «וישתחו [וְיִשְׁתַּחֲווּ]», the written word (ктив) without vowel points and the read one (кери) in brackets.
 * Games and exercises show only the read word.
 */
export const readForm = (he: string) =>
  // one written word may be read as two: «מזה [מַה־] [זֶּה]» (Shemot 4:2) → «מַה־זֶּה»
  he.replace(/(^|[\s־])[א-ת]+((?:\s+\[[^\]]+\])+)/g, (_m, pre: string, kri: string) => pre + kri.replace(/[[\]]/g, '').trim().replace(/\s+/g, ' ').replace(/־ /g, '־'));
