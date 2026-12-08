/**
 * «Лестница слов» (`#/ladder`, меню → «Разное» → «Игры»; владелец, 08.12.2026): от слова к слову Танаха из 3 букв, меняя за шаг
 * одну букву, — и каждая ступенька тоже слово из Пророков и Писаний. Одна лестница в день, одна и та же у всех (№ 1 — 08.12.2026).
 * Начало и конец — частые слова словаря (первые 1000), между ними по словам словаря (первые 2500) — 3 или 4 шага (`best`).
 * Ступенька игрока — любое слово из 3 букв Пророков и Писаний (public/tanakh/words/forms-3.json, scripts/word-day-forms.ts);
 * подсказка — следующая ступенька кратчайшего пути, по словам словаря, если можно. Конечные буквы = обычные.
 * `niflaot:ladder` = {d: {<дата>: [шагов (0 — сдался), подсказок]}, cur: {d, p: [слова], h: [номера ступенек-подсказок]}} —
 * только на устройстве.
 */

import type { Word } from './words';
import { PEOPLES, rng, skeleton } from './groups';

export const LADDER_KEY = 'niflaot:ladder';
export const LADDER_START = '2026-12-08';
export const LEN = 3;
/** the words of the ladder — the dictionary up to this place by frequency; its ends — up to END_RANK */
const RANK = 2500;
const END_RANK = 1000;

const NAME = /יהוה|אדני|אלוה|אלהי|אלקי|יהוי/;
/** words not for a family game (a ladder and its hints never use them; a player may still step on them) */
export const AVOID = new Set(['2181', '2154', '5003']);
const LETTERS = [...'אבגדהוזחטיכלמנסעפצקרשת'];

export interface Ladder {
  n: number;
  from: string;
  to: string;
  /** the fewest steps */
  best: number;
  /** a shortest ladder, from `from` to `to` */
  path: string[];
}

/**
 * The words of the dictionary a ladder is made of: letters (consonants) → the most frequent word written so.
 * Not Aramaic, not a Name, not a people or a place, translated, and written so in the Prophets and Writings.
 */
export function ladderWords(words: Word[], tr: Record<string, string>, forms: Set<string>): Map<string, Word> {
  const out = new Map<string, Word>();
  words.slice(0, RANK).forEach((w) => {
    if (w.aram || PEOPLES.has(w.id) || AVOID.has(w.id) || /[-־]/.test(w.he) || /pr|np/.test(w.pos) || !tr[w.id]) return;
    const k = skeleton(w.he);
    if (k.length !== LEN || NAME.test(k) || !forms.has(k) || out.has(k)) return;
    out.set(k, w);
  });
  return out;
}

/** the words of `set` one letter away from `w` */
export function neighbours(w: string, set: { has(k: string): boolean }): string[] {
  const out: string[] = [];
  for (let i = 0; i < w.length; i++)
    for (const c of LETTERS) {
      if (c === w[i]) continue;
      const k = w.slice(0, i) + c + w.slice(i + 1);
      if (set.has(k)) out.push(k);
    }
  return out;
}
/** do two words differ by exactly one letter? */
export const oneApart = (a: string, b: string) => a.length === b.length && [...a].filter((c, i) => c !== b[i]).length === 1;

/** steps from every word of `set` to `to` */
export function distances(to: string, set: { has(k: string): boolean }): Map<string, number> {
  const d = new Map([[to, 0]]);
  const q = [to];
  for (let i = 0; i < q.length; i++)
    for (const y of neighbours(q[i], set))
      if (!d.has(y)) {
        d.set(y, d.get(q[i])! + 1);
        q.push(y);
      }
  return d;
}

/** the day of a ladder: days since LADDER_START + 1 */
export const dayNumber = (date: string) => Math.round((Date.parse(date) - Date.parse(LADDER_START)) / 864e5) + 1;

/**
 * The ladder of day `n`: the same for everybody. `best` is the fewest steps through any word of the Prophets and Writings
 * (`forms`), and a ladder that short exists through the dictionary's words.
 */
export function makeLadder(nodes: Map<string, Word>, words: Word[], n: number, forms: Set<string>): Ladder {
  const r = rng(n * 104729 + 7);
  const rank = new Map(words.map((w, i) => [w.id, i]));
  const ends = [...nodes].filter(([, w]) => rank.get(w.id)! < END_RANK).map(([k]) => k).sort();
  const endSet = new Set(ends);
  for (let tries = 0; tries < 400; tries++) {
    const want = r() < 0.5 ? 3 : 4;
    const from = ends[Math.floor(r() * ends.length)];
    const d = distances(from, nodes);
    const dAll = distances(from, { has: (k: string) => forms.has(k) || nodes.has(k) });
    const far = [...d].filter(([k, v]) => v === want && dAll.get(k) === want && endSet.has(k)).map(([k]) => k).sort();
    if (!far.length) continue;
    const to = far[Math.floor(r() * far.length)];
    return { n, from, to, best: want, path: shortest(from, to, nodes)! };
  }
  throw new Error(`ladder: no ladder for day ${n}`);
}

/** a shortest ladder from `a` to `b` over `set` (null — none) */
export function shortest(a: string, b: string, set: { has(k: string): boolean }): string[] | null {
  const d = distances(b, set);
  if (!d.has(a)) return null;
  const out = [a];
  while (out[out.length - 1] !== b) {
    const cur = out[out.length - 1];
    out.push(neighbours(cur, set).find((k) => d.get(k) === d.get(cur)! - 1)!);
  }
  return out;
}

/**
 * The next step from `cur` to `to`: over the dictionary's words if the ladder can go on through them, otherwise over all the
 * words of the Prophets and Writings (`all`). Never a word already on the ladder. null — no way.
 */
export function hintNext(cur: string, to: string, nodes: Map<string, Word>, all: Set<string>, used: string[]): string | null {
  const free = (set: { has(k: string): boolean }) => ({ has: (k: string) => k === to || (set.has(k) && !used.includes(k)) });
  for (const set of [free(nodes), free({ has: (k: string) => all.has(k) || nodes.has(k) })]) {
    // `cur` is on the ladder (used): its neighbours that lead to `to`, the nearest first
    const d = distances(to, set);
    const next = neighbours(cur, set)
      .filter((k) => d.has(k))
      .sort((a, b) => d.get(a)! - d.get(b)! || a.localeCompare(b))[0];
    if (next) return next;
  }
  return null;
}

/** the result line: a rung per step — 🟩 own word, 🟨 a hint; a give-up — ⬜ */
export const rungs = (steps: number, hints: number[], gaveUp: boolean) =>
  gaveUp ? '⬜' : Array.from({ length: steps }, (_, i) => (hints.includes(i + 1) ? '🟨' : '🟩')).join('');

export interface LadderStore {
  d: Record<string, [number, number]>;
  cur?: { d: string; p: string[]; h: number[]; g?: 1 };
}
export function loadLadder(): LadderStore {
  try {
    const s = JSON.parse(localStorage.getItem(LADDER_KEY) || 'null');
    if (s && typeof s === 'object' && s.d && typeof s.d === 'object') return s;
  } catch {
    /* private mode */
  }
  return { d: {} };
}
export function saveLadder(s: LadderStore) {
  try {
    localStorage.setItem(LADDER_KEY, JSON.stringify(s));
  } catch {
    /* private mode */
  }
}
/** ladders played, climbed (not given up) and the streak of climbed days; Saturdays — the site rests — don't break it */
export function ladderStats(d: Record<string, [number, number]>, today: string) {
  const days = Object.keys(d).sort();
  let streak = 0;
  for (let day = new Date(`${today}T12:00:00Z`), first = true; ; first = false) {
    const k = day.toISOString().slice(0, 10);
    if (d[k]?.[0]) streak++;
    else if (!(first && !d[k]) && day.getUTCDay() !== 6) break;
    day = new Date(day.getTime() - 864e5);
  }
  return { played: days.length, won: days.filter((k) => d[k][0] > 0).length, streak };
}
