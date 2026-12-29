/**
 * Hebrew said aloud as in learning (not in prayer) — the Names in words (Hashem, Elokim…): «Тающий стих», «Святое чтение».
 * Also how the narration parts count words.
 */
/** words as the parts count them (the text split by spaces) */
export const countWords = (s: string) => s.split(/\s+/).filter(Boolean).length;

const HE_PREFIX = 'ובכלמהש';
const bare = (w: string) => w.replace(/[\u0591-\u05C7]/g, '');
/** the index in `w` of its n-th letter (letters — א…ת; the marks after a letter belong to it) */
function letterAt(w: string, n: number) {
  let k = -1;
  for (let i = 0; i < w.length; i++) if (/[א-ת]/.test(w[i]) && ++k === n) return i;
  return -1;
}
/** the word with its n-th letter swapped for another (its vowel stays) */
const swap = (w: string, n: number, letter: string) => {
  const i = letterAt(w, n);
  return i < 0 ? w : w.slice(0, i) + letter + w.slice(i + 1);
};

/**
 * One Hebrew word as said when learning (not in prayer): the Four-Letter Name — «הַשֵּׁם» (with the vowels of Elokim —
 * «אֱלֹקִים»), אֱלֹהִים… — with ק, יָהּ — «קָהּ», שַׁדַּי — «שַׁקַּי», אֲדֹנָי (the Name, kamatz under the nun) — «אֲדוֹשֵׁם», צְבָאוֹת after a
 * Name — «צְבָקוֹת». A prefix (וְ, לַ, בֵּ…) stays. `name` — whether the word was a Name (for צבאות after it).
 */
export function heWord(w: string, afterName: boolean): { w: string; name: boolean } {
  const letters = bare(w);
  for (let p = 0; p <= 2 && p < letters.length; p++) {
    if (p && !HE_PREFIX.includes(letters[p - 1])) break;
    const rest = letters.slice(p);
    const start = letterAt(w, p);
    const head = start < 0 ? '' : w.slice(0, start);
    const tail = start < 0 ? w : w.slice(start);
    // with the vowels of Elokim (hataf segol or hirik — יֱהֹוִה, יְהֹוִה) it is read Elokim
    if (rest === 'יהוה') return { w: head + (/[\u05B1\u05B4]/.test(tail) ? 'אֱלֹקִים' : 'הַשֵּׁם'), name: true };
    if (/^אלהי/.test(rest)) return { w: swap(w, p + 2, 'ק'), name: true };
    if (rest === 'אלוה') return { w: swap(w, p + 3, 'ק'), name: true };
    if (rest === 'יה' && /הּ/.test(tail)) return { w: swap(w, p, 'ק'), name: true };
    if (rest === 'שדי' && /\u05C1/.test(tail) && /ד\u05BC|ד[\u05B0-\u05BB]*\u05BC/.test(tail)) return { w: swap(w, p + 1, 'ק'), name: true };
    if (rest === 'אדני' && /נ[\u05B0-\u05BC]*\u05B8/.test(tail)) return { w: head + 'אֲדוֹשֵׁם', name: true };
    if (rest === 'צבאות' && afterName) return { w: swap(w, p + 2, 'ק'), name: true };
  }
  if (/הללויה$/.test(letters)) return { w: swap(w, letters.length - 2, 'ק'), name: true };
  return { w, name: false };
}

/** a Hebrew verse to be said: the Names as in learning, the paseq dropped, the sof pasuq a full stop */
export function heSpoken(he: string): string {
  let after = false;
  return he
    .replace(/׀/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map((tok) =>
      tok
        .split('־')
        .map((w) => {
          // the brackets of a ketiv / qere stay around the word
          const [, open, word, close] = w.replace(/׃/g, '').match(/^([[(]*)(.*?)([\])]*)$/)!;
          const r = heWord(word, after);
          after = r.name;
          return open + r.w + close + (w.endsWith('׃') ? '.' : '');
        })
        .join('־'),
    )
    .join(' ');
}
