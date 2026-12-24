/**
 * Огласовки слов и стихов Торы в уроках (владелец, 22–24.12.2026): стих в условии загадки (`<p class="verse">`),
 * карточки слов в загадках, слова Торы пар Memo с их равенствами и «Карточки» Ребе.
 * Данные — `cardNikud.json` = {урок: {фраза как в уроке: она же с огласовками}}: собирает `scripts/card-nikud.ts` из
 * стихов урока, спорное и чего в стихах нет — `cardNikudExtra.json`.
 * В данных урока слова остаются без огласовок (по ним считается гематрия, они — ключи прогресса и словаря урока, из них
 * собирается текст «Слушать»); огласовки — только на экране и в печати.
 */
import type { Lesson } from '../lessons/types';
import NIKUD from './cardNikud.json';
import { displayNames } from './names';

const MAP = NIKUD as Record<string, Record<string, string>>;

/** letters only: no vowel points, no cantillation (the geresh of ה׳ stays) */
export const bareHe = (s: string) => s.replace(/[\u0591-\u05C7]/g, '');

/** The words of a lesson's card with vowels; what the file doesn't know — as written (the Names as on screen). */
export const cardHe = (slug: string, he: string) => MAP[slug]?.[he] ?? displayNames(he);

/** a verse quoted in a riddle's condition: its own paragraph, nothing but the Hebrew inside */
const VERSE_BLOCK = /(<p class="verse"[^>]*>)([^<]*)(<\/p>)/g;
/**
 * The text of a riddle's condition with vowels in its verses (`<p class="verse">`); the Sages' words set in the same
 * frame (a midrash, the Talmud) and anything the file doesn't know stay as written.
 */
export const withVerses = (slug: string, html: string) =>
  html.replace(VERSE_BLOCK, (all, open: string, he: string, close: string) => (MAP[slug]?.[he] ? open + MAP[slug][he] + close : all));

/** The Hebrew of every verse block of a text. */
export const verseBlocksOf = (html: string) => [...html.matchAll(VERSE_BLOCK)].map((m) => m[2]);

/** The verses quoted in the conditions of a lesson's riddles (of one riddle — `ri`), in every language of the lesson, each once. */
export function verseBlocks(l: Lesson, ri?: number): string[] {
  const out = new Set<string>();
  for (const tx of Object.values(l.texts))
    (tx?.riddles ?? []).forEach((r, k) => {
      if (ri === undefined || k === ri) for (const he of verseBlocksOf(r.cond)) out.add(he);
    });
  return [...out];
}

/**
 * A word that stands alone on a card: the dot of its first letter (בגדכפת) is back. In the verse the word before it took
 * the dot away («וְאַחֲרֵי־כֵן» → כֵּן, «כִּי בְמַקְלִי» → בְּמַקְלִי); alone, the word is read with it — as the lessons read it
 * («кен», «бе-макли»). A phrase of several words stays as the verse has it.
 */
export function standalone(voc: string): string {
  // one word with vowel points (not a number in letters — בג״ץ, not the Name written ה׳)
  if (/[\s־״׳]/.test(voc) || !/[\u05B0-\u05BB\u05C7]/.test(voc)) return voc;
  // the letter's own points; its vowel may be the ו after it (דוּדָאִים)
  const m = /^([בגדכפת])([\u05B0-\u05C7]*)/.exec(voc);
  return m && !m[2].includes('\u05BC') ? `${m[1]}\u05BC${m[2]}${voc.slice(m[0].length)}` : voc;
}

/** The points of every letter in one order — the dot of ש, the dagesh, the vowel — as the verses of the sources have them. */
export const pointOrder = (s: string) =>
  s.replace(/([א-ת])([\u05B0-\u05BC\u05C1\u05C2\u05C7]{2,})/g, (_, c: string, marks: string) => {
    const rank = (m: string) => (m === '\u05C1' || m === '\u05C2' ? 0 : m === '\u05BC' ? 1 : 2);
    return c + [...marks].sort((a, b) => rank(a) - rank(b)).join('');
  });

/**
 * Everything the cards of a lesson show in Hebrew and `cardHe` is asked for: `must` — Torah words that always get vowels
 * (a word card of a riddle, the words of a Memo pair or of a «Карточки» pair); the sides of a pair's equalities may be
 * a letter or a number in letters, shown as written.
 */
export function cardPhrases(l: Lesson): { he: string; must: boolean }[] {
  const out: { he: string; must: boolean }[] = [];
  for (const r of l.riddles) for (const w of r.words) out.push({ he: w, must: true });
  for (const m of l.memo?.items ?? []) {
    out.push({ he: m.verse, must: true });
    for (const g of m.gematria ?? []) for (const x of [g.a, g.b]) if (x) out.push({ he: x, must: false });
    for (const t of m.letters ?? []) for (const x of [t.from, t.word]) out.push({ he: x, must: false });
  }
  for (const c of l.cards?.items ?? []) out.push({ he: c.verse, must: true });
  return out;
}
