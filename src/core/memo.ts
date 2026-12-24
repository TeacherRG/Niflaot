import { gematria } from './gematria';
import { phraseTiles, expectedTiles, type Take } from './letterPuzzle';
import { displayNames } from './names';
import type { Lesson, MemoGematria, MemoLetters } from '../lessons/types';

/**
 * Memo pictures of every lesson: src/lessons/NN-<slug>/memo/NN.png, portrait 3:4, line art for colouring (bundled by Vite);
 * a lesson may also have them in colour for the screen — memo/color/NN.webp.
 */
const ART = import.meta.glob<string>('../lessons/*/memo/*.png', { eager: true, query: '?url', import: 'default' });
const SVG = import.meta.glob<string>('../lessons/*/memo/*.svg', { eager: true, query: '?url', import: 'default' });
const COLOR = import.meta.glob<string>('../lessons/*/memo/color/*.webp', { eager: true, query: '?url', import: 'default' });

const pictures = (art: Record<string, string>, dir: string) =>
  Object.entries(art)
    .filter(([path]) => path.includes(dir))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, url]) => url);

/** Picture URLs of a lesson's Memo, in order (item k → NN = k + 1): in colour where there is a colour set, `print` — always the line art. */
export function memoImages(lesson: Lesson, print = false): string[] {
  const color = print ? [] : pictures(COLOR, `-${lesson.slug}/memo/color/`);
  if (color.length) return color;
  const svg = pictures(SVG, `-${lesson.slug}/memo/`);
  return svg.length ? svg : pictures(ART, `-${lesson.slug}/memo/`);
}

/** Whether the lesson's Memo has a colour set (memo/color/NN.webp). */
export const memoHasColor = (lesson: Lesson) => pictures(COLOR, `-${lesson.slug}/memo/color/`).length > 0;

/** How a phrase of a pair is written out: with the lesson's vowels (`cardHe`), else — with respectful Names. */
type Show = (he: string) => string;

/**
 * «בְּרֵאשִׁית בָּרָא = 913 + 203 = 1116» — the sum of a phrase word by word. The numbers are counted by the letters of the
 * lesson; `show` only writes the phrase out (with vowels, with respectful Names).
 */
export function sumLine(phrase: string, show: Show = displayNames) {
  const words = phrase.split(/\s+/).filter(Boolean);
  const parts = words.map(gematria);
  return `${show(phrase)} = ${parts.length > 1 ? `${parts.join(' + ')} = ` : ''}${gematria(phrase)}`;
}

/** The lines of a gematria: each side with its sum. */
export const gematriaLines = (g: MemoGematria, show: Show = displayNames) => [sumLine(g.a, show), ...(g.b ? [sumLine(g.b, show)] : [])];

/** «בְּרֵאשִׁית בָּרָא אֱלֹקִים → ת · א · ם → אֱמֶת»: the letters taken stay letters. */
export function lettersLine(l: MemoLetters, show: Show = displayNames) {
  const tiles = phraseTiles(l.from);
  const taken = [...expectedTiles(tiles, l.take as Take)].map((i) => tiles[i].c);
  return `${show(l.from)} → ${taken.join(' · ')} → ${show(l.word)}`;
}
