/**
 * «Слушать» for a passage of «Ґемшех Самех-Вав» (HemshechPage.tsx; owner, 02.12.2026: «добавь слушать гемшех»): the title
 * and the passage's paragraphs in the language of the page (the Neirot English or the project's translation), in parts of
 * ≤ MAX_PART. scripts/prerender.ts writes them to dist/tts/<lang>/hemshech-<id>.json — the worker reads the text from there,
 * as a lesson's. Each part says which paragraph it reads (`seg`, `hs|<i>`): the word that is heard is lit.
 */
import { MAX_PART, NARRATION_VERSION, paragraphs, partHash, sentence, spoken, type Narration, type NarrationLang, type NarrationPart } from './speech';
import { countWords } from './tanakhNarration';

export const hemshechSlug = (id: string) => `hemshech-${id}`;
export const hsKey = (i: number) => `hs|${i}`;

/** a long paragraph by sentences, so that no part is longer than MAX_PART */
const pieces = (p: string): string[] => {
  if (p.length <= MAX_PART) return [p];
  const out: string[] = [];
  let cur = '';
  // a sentence ends where a space follows: «etc.,” but» is one sentence, a word is never cut in two
  for (const s of p.split(/(?<=[.!?…]["»”“)\]]*\s+)/)) {
    if (cur && (cur + s).length > MAX_PART) out.push(cur.trim()), (cur = '');
    cur += s;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
};

/** `key` — the element a paragraph is read from (the Ramban's letter of «Святое чтение» uses its own: src/core/readingNarration.ts) */
export async function hemshechNarration(title: string, paras: string[], lang: NarrationLang, key: (i: number) => string = hsKey): Promise<Narration> {
  const parts: Omit<NarrationPart, 'h'>[] = [];
  let text = spoken(sentence(title), lang);
  let seg: NonNullable<NarrationPart['seg']> = [{ n: countWords(text) }];
  const flush = () => {
    if (text) parts.push({ label: title, text, seg });
    text = '';
    seg = [];
  };
  paras.forEach((para, i) => {
    const said = paragraphs(para).map((p) => spoken(p, lang)).join(' ');
    const total = countWords(said);
    let offset = 0;
    for (const piece of pieces(said)) {
      if (text && text.length + piece.length + 2 > MAX_PART) flush();
      text = text ? `${text}\n\n${piece}` : piece;
      const n = countWords(piece);
      // a paragraph split between parts: the piece's words are counted from where it starts in the paragraph
      seg.push(offset || n !== total ? { k: key(i), n, o: offset, t: total } : { k: key(i), n });
      offset += n;
    }
  });
  flush();
  return { v: NARRATION_VERSION, lang, parts: await Promise.all(parts.map(async (p) => ({ ...p, h: await partHash(lang, p.text) }))) };
}
