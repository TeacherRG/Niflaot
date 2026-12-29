/**
 * «Слушать» for a text of paragraphs (a story, a text of «Святое чтение»): the title and the paragraphs, in parts of ≤ MAX_PART.
 * Each part says which paragraph it reads (`seg`): the word that is heard is lit.
 */
import { MAX_PART, NARRATION_VERSION, paragraphs, partHash, sentence, spoken, type Narration, type VoiceLang, type NarrationPart } from './speech';
import { countWords } from './heSpoken';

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

/** `key` — the element of the page a paragraph is read from (its word is lit as it is heard) */
export async function paraNarration(title: string, paras: string[], lang: VoiceLang, key: (i: number) => string): Promise<Narration> {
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
