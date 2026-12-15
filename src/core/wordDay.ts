/**
 * «Слово дня» (`#/word-day`, меню → «Разное» → «Игры»; владелец, 08.12.2026): угадать слово Танаха из 4 букв за 6 попыток.
 * После попытки клетка зелёная — буква на своём месте, золотая — буква есть в слове, но не здесь, серая — буквы нет.
 * Одно слово в день, одно и то же у всех (№1 — 08.12.2026). Слово дня — из словаря Танаха (src/tanakh/words.json): частое
 * (первые 2500), не глагол (словарная форма глагола — инфинитив), не арамейское, не Имя, и именно так оно написано в
 * Пророках и Писаниях; существительное, прилагательное или наречие (не имя, не народ, не частица). Попытка — любое слово из 4 букв, которое есть в Пророках и Писаниях (public/tanakh/words/forms-4.json,
 * собирает scripts/word-day-forms.ts из файлов дней; Имён Всевышнего там нет). Конечные буквы = обычные.
 * `niflaot:word-day` = {d: {<дата>: попыток (0 — не угадано)}, cur: {d: дата, g: [попытки], h: подсказок}} — только на устройстве.
 */

import { root } from './tanakh';
import type { Word } from './words';
import { plain, rng, shuffle, skeleton } from './groups';

export const WORD_DAY_KEY = 'niflaot:word-day';
export const WORD_DAY_START = '2026-12-08';
export const LENGTH = 4;
export const TRIES = 6;
const RANK = 2500;

/** the letters of the keyboard (alphabetical — for learners), the final forms are typed as the regular ones */
export const ALEPH_BET = [...'אבגדהוזחטיכלמנסעפצקרשת'];
export const FINAL_OF: Record<string, string> = { 'כ': 'ך', 'מ': 'ם', 'נ': 'ן', 'פ': 'ף', 'צ': 'ץ' };
/** a letter at the last place — in its final form */
export const display = (c: string, i: number, len = LENGTH) => (i === len - 1 && FINAL_OF[c]) || c;
/** a typed key → a letter of the game: Hebrew (finals → regular) or a Latin key of the Israeli layout */
const LATIN: Record<string, string> = {
  e: 'ק', r: 'ר', t: 'א', y: 'ט', u: 'ו', i: 'ן', o: 'ם', p: 'פ', a: 'ש', s: 'ד', d: 'ג', f: 'כ', g: 'ע', h: 'י', j: 'ח', k: 'ל', l: 'ך',
  ';': 'ף', z: 'ז', x: 'ס', c: 'ב', v: 'ה', b: 'נ', n: 'מ', m: 'צ', ',': 'ת', '.': 'ץ',
};
export function keyLetter(key: string): string | null {
  const k = key.length === 1 ? (LATIN[key.toLowerCase()] ?? key) : '';
  return /^[א-ת]$/.test(k) ? skeleton(k) : null;
}

/** never one of the Names (they are not written in the game) */
const NAME = /יהוה|אדני|אלוה|אלהי|יהוי|אלקי/;
/** the words of the game, in their fixed order (a shuffle with a fixed seed) */
export function answers(words: Word[], tr: Record<string, string>, forms: Set<string>): Word[] {
  const out = words
    .slice(0, RANK)
    .filter((w) => !w.aram && plain(w) && !/[-־]/.test(w.he) && tr[w.id])
    .filter((w) => {
      const k = skeleton(w.he);
      return k.length === LENGTH && forms.has(k) && !NAME.test(k);
    });
  // one word per spelling: אֵל / אֶל — the more frequent
  const seen = new Set<string>();
  return shuffle(
    rng(5787),
    out.filter((w) => !seen.has(skeleton(w.he)) && !!seen.add(skeleton(w.he))),
  );
}
export const dayNumber = (date: string) => Math.round((Date.parse(date) - Date.parse(WORD_DAY_START)) / 864e5) + 1;
export const answerOf = (list: Word[], n: number) => list[(((n - 1) % list.length) + list.length) % list.length];

/** g — the right place, y — in the word but not here, b — not in the word (a letter twice — counted as in the word) */
export type Mark = 'g' | 'y' | 'b';
export function score(guess: string, answer: string): Mark[] {
  const g = [...guess];
  const a = [...answer];
  const out: Mark[] = g.map((c, i) => (c === a[i] ? 'g' : 'b'));
  const left = new Map<string, number>();
  a.forEach((c, i) => out[i] !== 'g' && left.set(c, (left.get(c) ?? 0) + 1));
  g.forEach((c, i) => {
    if (out[i] === 'g') return;
    const k = left.get(c) ?? 0;
    if (k > 0) {
      out[i] = 'y';
      left.set(c, k - 1);
    }
  });
  return out;
}
/** the best mark of each letter so far — for the keyboard */
export function keyMarks(guesses: string[], answer: string): Record<string, Mark> {
  const rank = { b: 0, y: 1, g: 2 };
  const m: Record<string, Mark> = {};
  for (const g of guesses) score(g, answer).forEach((x, i) => {
    const c = g[i];
    if (!m[c] || rank[x] > rank[m[c]]) m[c] = x;
  });
  return m;
}
export const SQ: Record<Mark, string> = { g: '🟩', y: '🟨', b: '⬜' };
/** the result squares, right to left as the word is read */
export const squares = (guesses: string[], answer: string) => guesses.map((g) => score(g, answer).map((x) => SQ[x]).reverse().join('')).join('\n');

const forms = new Map<number, Promise<Set<string>>>();
/** the words of the Prophets and Writings of `len` letters (consonants): 4 — «Слово дня», 3 — «Лестница слов» */
export function loadForms(len = LENGTH): Promise<Set<string>> {
  let p = forms.get(len);
  if (!p) {
    p = fetch(`${root()}tanakh/words/forms-${len}.json`)
      .then((r) => (r.ok ? (r.json() as Promise<string[]>) : []))
      .then((x) => new Set(x))
      .catch(() => new Set<string>());
    forms.set(len, p);
  }
  return p;
}

export interface WordDayStore {
  d: Record<string, number>;
  /** today's game: tries and the hints taken (1 — the meaning, 2 — and the first letter) */
  /** `ms` — time spent on today's word (the friendly clock, GameKit.tsx) */
  cur?: { d: string; g: string[]; h?: number; ms?: number };
}
export function loadWordDay(): WordDayStore {
  try {
    const s = JSON.parse(localStorage.getItem(WORD_DAY_KEY) || 'null');
    if (s && typeof s === 'object' && s.d && typeof s.d === 'object') return s;
  } catch {
    /* private mode */
  }
  return { d: {} };
}
export function saveWordDay(s: WordDayStore) {
  try {
    localStorage.setItem(WORD_DAY_KEY, JSON.stringify(s));
  } catch {
    /* private mode */
  }
}
/** played, won, the streak of won days (Saturdays don't break it) and how many words were guessed in 1…6 tries */
export function wordStats(d: Record<string, number>, today: string) {
  const days = Object.keys(d).sort();
  const dist = Array(TRIES).fill(0) as number[];
  days.forEach((k) => d[k] > 0 && d[k] <= TRIES && dist[d[k] - 1]++);
  let streak = 0;
  for (let day = new Date(`${today}T12:00:00Z`), first = true; ; first = false) {
    const k = day.toISOString().slice(0, 10);
    if (d[k] > 0) streak++;
    else if (!(first && d[k] === undefined) && day.getUTCDay() !== 6) break;
    day = new Date(day.getTime() - 864e5);
  }
  return { played: days.length, won: days.filter((k) => d[k] > 0).length, streak, dist };
}

/** does `cand` fit every guess so far — each guess would get the same colours (and it is not a guess already) */
export const fits = (cand: string, guesses: string[], answer: string) =>
  !guesses.includes(cand) && guesses.every((g) => score(g, cand).join() === score(g, answer).join());

/**
 * Letters that look alike on a small key (владелец, 15.12.2026: набрал «איכח» вместо «איכה» — «такого слова нет»): ה / ח / ת, ב / כ,
 * ד / ר, ו / ז / י, ג / נ, ס / ם, ע / צ.
 */
export const LOOKALIKE: string[][] = [
  ['ה', 'ח', 'ת'],
  ['ב', 'כ'],
  ['ד', 'ר'],
  ['ו', 'ז', 'י'],
  ['ג', 'נ'],
  ['ס', 'מ'],
  ['ע', 'צ'],
];
/** a word that is not in the Tanakh → the word it may have been meant to be: one look-alike letter swapped (the first found) */
export function lookalikeFix(typed: string, ok: (w: string) => boolean, prefer?: (w: string) => boolean): { word: string; at: number; from: string; to: string } | null {
  const found: { word: string; at: number; from: string; to: string }[] = [];
  [...typed].forEach((c, i) => {
    for (const set of LOOKALIKE)
      if (set.includes(c))
        for (const to of set)
          if (to !== c) {
            const w = typed.slice(0, i) + to + typed.slice(i + 1);
            if (ok(w)) found.push({ word: w, at: i, from: c, to });
          }
  });
  return found.find((f) => prefer?.(f.word)) ?? found[0] ?? null;
}
