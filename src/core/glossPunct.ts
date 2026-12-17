/**
 * Знаки препинания и заглавные буквы в переводе и транслите (владелец, 17.12.2026: «в переводах нет правильных знаков пунктуации —
 * не двоеточие, как в иврите, а точка, как принято в русском, украинском, немецком; после точки — заглавная буква; многие отрывки
 * и даже абзацы начинаются с маленькой»). Иврит не трогаем: там «:» и «׃» (соф пасук) — конец стиха, как в сидуре.
 */

/** первая буква — заглавная (кавычки и скобки перед ней пропускаются) */
export const capFirst = (s: string) => s.replace(/\p{L}/u, (c) => c.toUpperCase());

/** после этого знака следующее слово — с большой буквы: точка, «?», «!» и двоеточие перед цитатой */
export const endsSentence = (p: string) => /[.:?!…][)\]»"'׳]*$/.test(p);

/** «שֶׁנֶּאֱמַר:», «לֵאמֹר:», «וְאוֹמֵר:» — двоеточие перед цитатой, оно и в переводе двоеточие */
const QUOTE_WORD = /^[ושכלד]*(אומר|אומרים|אמר|אמרו|נאמר|אמור|כתוב|כתיב)$/;
const letters = (he: string) => he.replace(/[^א-ת]/g, '');

/**
 * Знаки после слова сидура для перевода и транслита: «:» — точка (конец стиха, как «׃»), кроме двоеточия после «сказано», «говорит».
 */
export function latinGap(gap: string, he: string): string {
  if (!gap.includes(':')) return gap;
  return QUOTE_WORD.test(letters(he)) ? gap : gap.replace(/:/g, '.');
}

/** знаки в конце куска иврита «Святого чтения» (`tokens`): «׃» — точка; «:» в конце стиха — точка, в середине (перед цитатой) — двоеточие */
export function tokenPunct(s: string, verseEnd: boolean): string {
  const m = /[^\u0591-\u05C2\u05C4-\u05C7א-ת]+$/.exec(s);
  if (!m) return '';
  let p = m[0].replace(/[^׃.,:;?!]/g, '');
  p = p.replace(/׃/g, '.');
  if (verseEnd) p = p.replace(/:$/, '.');
  return p.replace(/\.{2,}/g, '.');
}

/**
 * Пословный перевод стиха с пунктуацией: первый перевод стиха и следующий после конца фразы — с большой буквы; знак после слова иврита —
 * в конце перевода этого слова (а если у слова своего перевода нет — в конце предыдущего). `toks` — куски (`v` — стих, `s` — текст).
 * Кусок без перевода (`undefined` / '') так и остаётся без него.
 */
export function punctuateGloss(gls: readonly (string | undefined)[], toks: readonly { s: string; v: number }[]): (string | undefined)[] {
  const out = [...gls];
  let verse = -1;
  let capNext = true;
  let last = -1;
  toks.forEach((x, i) => {
    if (x.v !== verse) {
      verse = x.v;
      capNext = true;
      last = -1;
    }
    const g = out[i];
    if (g) {
      if (capNext) out[i] = capFirst(g);
      capNext = false;
      last = i;
    }
    const verseEnd = toks[i + 1]?.v !== x.v;
    const p = tokenPunct(x.s, verseEnd);
    if (!p) return;
    if (last >= 0 && !/[.,:;?!—–-]$/.test(out[last]!)) out[last] += p;
    if (endsSentence(p)) capNext = true;
  });
  return out;
}
