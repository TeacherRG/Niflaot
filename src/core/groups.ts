/**
 * «Четвёрки» (`#/groups`, меню → «Разное» → «Игры»; владелец, 08.12.2026): 16 слов Танаха — разложить на 4 группы по 4.
 * Одна головоломка в день, одна и та же у всех (по дате устройства, №1 — 08.12.2026). Группы — из данных проекта:
 * две темы («Слова по темам», src/core/wordGroups.ts — легче), один корень (корни словаря по BDB — труднее) и одна
 * гематрия (сумма букв словарной формы, проверена кодом — труднее всех). Каждое слово подходит ровно к одной группе
 * из шестнадцати слов — это проверяет генератор и scripts/check-word-games.ts.
 * Ошибиться можно 4 раза. `niflaot:groups` = {d: {<дата>: [ошибок, 1 — решено | 0]}, cur: {d: дата, g: [[номера слов]…]}} —
 * только на устройстве.
 */

import { gematria } from './gematria';
import { headOf, type Word } from './words';
import { TOPIC_ONLY_LESSON, WORD_GROUPS } from './wordGroups';

export const GROUPS_KEY = 'niflaot:groups';
export const GROUPS_START = '2026-12-08';
export const MISTAKES = 4;
/**
 * Три уровня (владелец, 31.12.2026: «Четвёрки довольно сложно сейчас — сделай легче и 3 уровня»): уровень меняет саму
 * головоломку, а не только время. Лёгкий — все четыре группы по теме, из частых слов, 6 ошибок; средний — три темы и
 * корень, 5 ошибок; трудный — как было: две темы, корень и гематрия, 4 ошибки. У каждого уровня — своя головоломка дня.
 */
export type GroupsLevel = 'easy' | 'normal' | 'hard';
export const LEVEL_MISTAKES: Record<GroupsLevel, number> = { easy: 6, normal: 5, hard: MISTAKES };
export const LEVEL_KINDS: Record<GroupsLevel, GroupKind[]> = {
  easy: ['topic', 'topic', 'topic', 'topic'],
  normal: ['topic', 'topic', 'topic', 'root'],
  hard: ['topic', 'topic', 'root', 'gem'],
};
/** the easy level takes the words of a topic up to this place by frequency — the ones met most often */
const EASY_RANK = 1000;
/** the root and gematria groups take words up to this place by frequency — words a learner may meet */
const RANK = 2500;

export type GroupKind = 'topic' | 'root' | 'gem';
export interface Group {
  kind: GroupKind;
  /** topic id, root letters or the gematria value */
  key: string;
  ids: string[];
}
export interface Puzzle {
  /** the number of the puzzle, from 1 */
  n: number;
  /** in the order of difficulty: two topics, a root, a gematria */
  groups: Group[];
  /** the 16 words in the order on the board */
  order: string[];
}

/** the letters of a word: no vowel points, maqaf or other marks; final letters as regular ones */
const FIN: Record<string, string> = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
export const skeleton = (s: string) => [...s.replace(/[^א-ת]/g, '')].map((c) => FIN[c] ?? c).join('');
/** the shown form of a word — the dictionary form (a verb — its infinitive) */
export const shown = (w: Word) => headOf(w);
export const valueOf = (w: Word) => gematria(shown(w).replace(/[^א-ת]/g, ''));

/**
 * Peoples and families («хушатянин», «моавитянин», «филистимлянин»), not words to learn by the letters: their numbers.
 * scripts/check-word-games.ts finds them by the English translation (a capital letter) — a new one must be added here.
 */
export const PEOPLES = new Set(["6430", "567", "3669", "2850", "2983", "3569", "5411", "6722", "5984", "2340", "6522", "4125", "4713", "130", "5200", "1663", "7017", "1569", "3774", "6003", "1393", "7767", "3158", "4602", "6432", "8621", "757", "1649", "7888", "1651", "796", "673", "6553", "3159", "3761", "886", "2843", "266", "6069", "3505", "6876", "761"]);
/** A plain word for the gematria groups and «Слово дня»: a noun, an adjective or an adverb — not a people, not a particle. */
export const PLAIN = /^(n-m|n-f|n|a|a-m|a-f|adv|n-m n-f)$/;
export const plain = (w: Word) => PLAIN.test(w.pos) && !w.inf && !PEOPLES.has(w.id);
/** never a Name of the Al-mighty, never an Aramaic word */
const usable = (w: Word) => !w.aram && !/[-־]/.test(w.he) && !/אלק|אלוה|יהוה|אדנ[יָ]/.test(skeleton(w.he)) && skeleton(shown(w)).length >= 2;

/** a seeded random generator (mulberry32) */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = <T>(r: () => number, xs: T[]) => xs[Math.floor(r() * xs.length)];
export function shuffle<T>(r: () => number, xs: T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
/** four words with different letters */
function fourOf(r: () => number, ws: Word[]): Word[] | null {
  const out: Word[] = [];
  const seen = new Set<string>();
  for (const w of shuffle(r, ws)) {
    const k = skeleton(shown(w));
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(w);
    if (out.length === 4) return out;
  }
  return null;
}

export interface Pools {
  byId: Map<string, Word>;
  topics: { id: string; words: Word[] }[];
  /** the same topics with their frequent words only — the easy level */
  easy: { id: string; words: Word[] }[];
  roots: [string, Word[]][];
  gems: [number, Word[]][];
}
/** the words the groups are made of; `tr` — a translation must exist (all words of the dictionary are translated) */
export function pools(words: Word[], tr: Record<string, string>): Pools {
  const ok = (w: Word) => usable(w) && !!tr[w.id];
  const byId = new Map(words.map((w) => [w.id, w]));
  const topics = WORD_GROUPS.filter((g) => !TOPIC_ONLY_LESSON.has(g.id)).map((g) => ({ id: g.id, words: g.ids.map((id) => byId.get(id)).filter((w): w is Word => !!w && ok(w)) })).filter((g) => g.words.length >= 6);
  const root = new Map<string, Word[]>();
  const gem = new Map<number, Word[]>();
  words.slice(0, RANK).forEach((w) => {
    if (!ok(w)) return;
    if (w.root) root.set(w.root, [...(root.get(w.root) ?? []), w]);
    // gematria — nouns, adjectives, adverbs (the letters on the board are the letters counted), from 20 up
    if (plain(w) && valueOf(w) >= 20) gem.set(valueOf(w), [...(gem.get(valueOf(w)) ?? []), w]);
  });
  const distinct = (ws: Word[]) => new Set(ws.map((w) => skeleton(shown(w)))).size >= 4;
  const rank = new Map(words.map((w, k) => [w.id, k]));
  return {
    byId,
    topics,
    easy: topics.map((g) => ({ id: g.id, words: g.words.filter((w) => (rank.get(w.id) ?? RANK) < EASY_RANK) })).filter((g) => g.words.length >= 6),
    roots: [...root].filter(([, ws]) => distinct(ws)).sort(([a], [b]) => a.localeCompare(b)),
    gems: [...gem].filter(([, ws]) => distinct(ws)).sort(([a], [b]) => a - b),
  };
}

/** does a word fit a group? */
export function fits(g: Group, w: Word): boolean {
  if (g.kind === 'topic') return WORD_GROUPS.find((x) => x.id === g.key)!.ids.includes(w.id);
  if (g.kind === 'root') return w.root === g.key;
  return valueOf(w) === Number(g.key);
}

/** the day of a puzzle: days since GROUPS_START + 1 */
export const dayNumber = (date: string, start = GROUPS_START) => Math.round((Date.parse(date) - Date.parse(start)) / 864e5) + 1;

/** The puzzle of day `n` (1, 2, …): the same for everybody; every word fits exactly one of its four groups. */
export function makePuzzle(p: Pools, n: number, level: GroupsLevel = 'hard'): Puzzle {
  if (level !== 'hard') return makeEasier(p, n, level);
  const r = rng(n * 7919 + 17);
  for (let tries = 0; tries < 500; tries++) {
    const [t1, t2] = shuffle(r, p.topics);
    const [rootKey, rootWords] = pick(r, p.roots);
    const [gemKey, gemWords] = pick(r, p.gems);
    const sets = [fourOf(r, t1.words), fourOf(r, t2.words), fourOf(r, rootWords), fourOf(r, gemWords)];
    if (sets.some((s) => !s)) continue;
    const groups: Group[] = [
      { kind: 'topic', key: t1.id, ids: sets[0]!.map((w) => w.id) },
      { kind: 'topic', key: t2.id, ids: sets[1]!.map((w) => w.id) },
      { kind: 'root', key: rootKey, ids: sets[2]!.map((w) => w.id) },
      { kind: 'gem', key: String(gemKey), ids: sets[3]!.map((w) => w.id) },
    ];
    const all = groups.flatMap((g) => g.ids);
    if (new Set(all).size !== 16) continue;
    if (new Set(all.map((id) => skeleton(shown(p.byId.get(id)!)))).size !== 16) continue;
    // every word — exactly one group
    if (!all.every((id) => groups.filter((g) => fits(g, p.byId.get(id)!)).length === 1)) continue;
    return { n, groups, order: shuffle(r, all) };
  }
  throw new Error(`groups: no puzzle for day ${n}`);
}

/** The easy and the normal puzzle of day `n`: topics (easy — of frequent words) and, on normal, a root; no gematria. */
function makeEasier(p: Pools, n: number, level: 'easy' | 'normal'): Puzzle {
  const r = rng(n * 7919 + (level === 'easy' ? 4001 : 9001));
  const kinds = LEVEL_KINDS[level];
  const topics = level === 'easy' && p.easy.length >= 4 ? p.easy : p.topics;
  for (let tries = 0; tries < 2000; tries++) {
    const ts = shuffle(r, topics);
    const groups: Group[] = [];
    for (const kind of kinds) {
      if (kind === 'topic') {
        const t = ts[groups.length];
        const four = fourOf(r, t.words);
        if (four) groups.push({ kind, key: t.id, ids: four.map((w) => w.id) });
      } else {
        const [key, ws] = pick(r, p.roots);
        const four = fourOf(r, ws);
        if (four) groups.push({ kind: 'root', key, ids: four.map((w) => w.id) });
      }
    }
    if (groups.length !== 4) continue;
    const all = groups.flatMap((g) => g.ids);
    if (new Set(all).size !== 16) continue;
    if (new Set(all.map((id) => skeleton(shown(p.byId.get(id)!)))).size !== 16) continue;
    if (!all.every((id) => groups.filter((g) => fits(g, p.byId.get(id)!)).length === 1)) continue;
    return { n, groups, order: shuffle(r, all) };
  }
  throw new Error(`groups: no ${level} puzzle for day ${n}`);
}

// ——— the game ———

/** what the rules need of a puzzle: its groups of ids (the word puzzle and «Четвёрки: книги», src/core/bookGroups.ts) */
export type Board = { groups: { ids: string[] }[] };

export type Guess = string[];
export interface Played {
  /** indexes of the groups found, in the order found */
  found: number[];
  mistakes: number;
  /** the closest wrong guess was one word away («почти!») */
  lastAway: boolean;
  done: boolean;
  won: boolean;
}
/** the group a guess matches, or -1 */
export const matchOf = (pz: Board, g: Guess) => pz.groups.findIndex((x) => g.length === 4 && g.every((id) => x.ids.includes(id)));
/** the guesses replayed */
export function replay(pz: Board, guesses: Guess[], max = MISTAKES): Played {
  const found: number[] = [];
  let mistakes = 0;
  let lastAway = false;
  for (const g of guesses) {
    const m = matchOf(pz, g);
    if (m >= 0 && !found.includes(m)) {
      found.push(m);
      lastAway = false;
    } else if (m < 0) {
      mistakes++;
      lastAway = pz.groups.some((x) => g.filter((id) => x.ids.includes(id)).length === 3);
    }
  }
  const won = found.length === 4;
  return { found, mistakes, lastAway, done: won || mistakes >= max, won };
}
/** the result squares: a row per guess, a colour per word (the group of the word) */
export const SQUARES = ['🟨', '🟩', '🟦', '🟪'];
export const squares = (pz: Board, guesses: Guess[]) =>
  guesses.map((g) => g.map((id) => SQUARES[pz.groups.findIndex((x) => x.ids.includes(id))]).join('')).join('\n');

export interface GroupsStore {
  d: Record<string, [number, number]>;
  /** `ms` — time spent on today's puzzle (the friendly clock, GameKit.tsx) */
  /** `l` — the level of the puzzle played (none — the hard one, as before the levels) */
  cur?: { d: string; g: Guess[]; ms?: number; l?: GroupsLevel };
}
export function loadGroups(): GroupsStore {
  try {
    const s = JSON.parse(localStorage.getItem(GROUPS_KEY) || 'null');
    if (s && typeof s === 'object' && s.d && typeof s.d === 'object') return s;
  } catch {
    /* private mode */
  }
  return { d: {} };
}
export function saveGroups(s: GroupsStore) {
  try {
    localStorage.setItem(GROUPS_KEY, JSON.stringify(s));
  } catch {
    /* private mode */
  }
}
/** played days, won days and the streak of won days up to `today` (or yesterday); Saturdays — the site rests — don't break it */
export function stats(d: Record<string, [number, number]>, today: string) {
  const days = Object.keys(d).sort();
  const won = days.filter((k) => d[k][1]).length;
  let streak = 0;
  for (let day = new Date(`${today}T12:00:00Z`), first = true; ; first = false) {
    const k = day.toISOString().slice(0, 10);
    if (d[k]?.[1]) streak++;
    else if (!(first && !d[k]) && day.getUTCDay() !== 6) break;
    day = new Date(day.getTime() - 864e5);
  }
  return { played: days.length, won, streak };
}
