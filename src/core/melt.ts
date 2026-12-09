/**
 * «Тающий стих» (`#/melt`, MeltPage.tsx): a verse to learn by heart. Level 0 — read it; then the words melt away: 1 — a quarter
 * hidden, 2 — half, 3 — three quarters, 4 — all, only the first letters, 5 — all, without letters. A hidden word is put back
 * from the tiles, in the order of the verse; at most one mistake — the next level. Level 5 passed — learned; then a review
 * (level 5 straight away) after 1, 3, 7, 21, 60 days; a failed review — back to level 4.
 */
export const MELT_KEY = 'niflaot:melt';
export const LEVELS = 5;
/** the days to the next review for box 1…5 */
export const INTERVALS = [0, 1, 3, 7, 21, 60];
/** the mistakes a level allows (a peek counts as one); one more — the level stops at once */
export const ALLOWED = 1;

/** per unit (`<text>:<index>`): [last level passed 0–5, box 0–5, review day] */
export type UnitState = [number, number, number];
export interface MeltStore {
  u: Record<string, UnitState>;
  /** the collection: verses of Mishlei and Tehillim the player added (`pr<chapter>:<verse − 1>`, `ps…`), in the order added */
  m?: string[];
  /** 1 — verses of Tehillim started before Tehillim was learned verse by verse are in `m` (once) */
  mp?: 1;
  /** the last day played */
  t?: string;
}

export const unitId = (text: string, i: number) => `${text}:${i}`;
export const dayOf = (iso: string) => Math.floor(Date.parse(`${iso}T12:00:00Z`) / 864e5);

const MARKS = /[֑-ֽ֯׀]/g;
/** The words of a verse: chunks between spaces (a maqaf keeps two words together), without the cantillation and the stops. */
export function splitWords(he: string): string[] {
  return he
    .normalize('NFC')
    .replace(MARKS, '')
    .replace(/[׃:.,;]/g, ' ')
    .split(/\s+/)
    .filter((w) => /[א-ת]/.test(w));
}

/** letters only — to compare two words */
export const bare = (w: string) => w.replace(/[^א-ת]/g, '');
/** the first letter of a word (the hint of levels 1–4) */
export const firstLetter = (w: string) => w.match(/[א-ת]/)?.[0] ?? '';
const FINAL: Record<string, string> = { ך: 'כ', ם: 'מ', ן: 'נ', ף: 'פ', ץ: 'צ' };
/** the first letter as typed in «Первые буквы» (a final letter — as the regular one) */
export const firstKey = (w: string) => {
  const c = firstLetter(w);
  return FINAL[c] ?? c;
};
/** the vowels off (the setting «Огласовки»): letters, maqaf, geresh */
export const noNikud = (w: string) => w.normalize('NFC').replace(/[\u05B0-\u05BD\u05BF\u05C1\u05C2\u05C4\u05C5\u05C7]/g, '');
const NAMES = /^(?:[והבלמכש]{0,2})(?:יהוה|אדני|אלוה|אל[הק](?:ים|י|ינו|יך|יכם|יהם|יו)|יה|שדי)$/;
/** a Name of the Most High (not a distractor tile) */
export const isName = (w: string) => NAMES.test(bare(w));

/** how many letters a word has (the dots of the slot in «Первые буквы» at level 4) */
export const letterCount = (w: string) => bare(w).length;

/**
 * The settings of the game (`niflaot:melt-view`, this device only): the transliteration under the words, the vowels,
 * the translation of the verse, the way to answer — tiles or the first letter typed —, a bigger verse.
 */
export interface MeltView {
  tr: boolean;
  nikud: boolean;
  trans: boolean;
  input: 'tiles' | 'letters';
  big: boolean;
}
export const VIEW_KEY = 'niflaot:melt-view';
/** the transliteration is off until the player turns it on (owner, 09.12.2026: «транслит не нужен изначально»). */
export function loadView(): MeltView {
  const base: MeltView = { tr: false, nikud: true, trans: true, input: 'tiles', big: false };
  try {
    const x = JSON.parse(localStorage.getItem(VIEW_KEY) ?? 'null');
    if (x && typeof x === 'object')
      return {
        tr: typeof x.tr === 'boolean' ? x.tr : base.tr,
        nikud: x.nikud !== false,
        trans: x.trans !== false,
        input: x.input === 'letters' ? 'letters' : 'tiles',
        big: x.big === true,
      };
  } catch {}
  return base;
}
export function saveView(v: MeltView) {
  try {
    localStorage.setItem(VIEW_KEY, JSON.stringify(v));
  } catch {}
}

export function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
export function rand(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function shuffle<T>(r: () => number, xs: T[]): T[] {
  const a = xs.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** how many words a level hides */
export const hiddenCount = (n: number, level: number) => (level <= 0 ? 0 : level >= 4 ? n : Math.min(n, Math.max(1, Math.ceil((n * level) / 4))));

/**
 * The hidden words of a level: always the same order of melting for a unit (the words hidden at level 1 stay hidden at 2…),
 * `round` — another order for «Ещё раз».
 */
export function hiddenAt(unit: string, n: number, level: number, round = 0): Set<number> {
  const order = shuffle(rand(hash(`${unit}#${round}`)), [...Array(n).keys()]);
  return new Set(order.slice(0, hiddenCount(n, level)));
}

/** the tiles: the hidden words and, from level 3, two others not like any word of the verse (from `pool`) */
export function tilesOf(words: string[], hidden: Set<number>, level: number, pool: string[], seed: string): string[] {
  const r = rand(hash(`tiles:${seed}`));
  const own = new Set(words.map(bare));
  const tiles = [...hidden].sort((a, b) => a - b).map((i) => words[i]);
  if (level >= 3) {
    // a Name of the Most High is never a «wrong» tile
    const others = shuffle(r, [...new Set(pool.filter((w) => !own.has(bare(w)) && bare(w).length > 1 && !isName(w)))]);
    tiles.push(...others.slice(0, 2));
  }
  return shuffle(r, tiles);
}

/** the level to play: a new unit — 0 (read), else the next one; learned — 5 (a review) */
export const startLevel = (s: UnitState | undefined) => (!s ? 0 : Math.min(LEVELS, s[0] + 1));
export const learned = (s: UnitState | undefined) => !!s && s[0] >= LEVELS;
export const isDue = (s: UnitState | undefined, today: string) => learned(s) && s![2] <= dayOf(today);

export type Outcome = 'level' | 'learned' | 'review' | 'practice' | 'fail' | 'forgot';

/** A level ended with `errors` mistakes: the new store and what happened. */
export function finishLevel(store: MeltStore, unit: string, level: number, errors: number, today: string): { store: MeltStore; outcome: Outcome } {
  const s = store.u[unit];
  const ok = errors <= ALLOWED;
  const day = dayOf(today);
  let next: UnitState | undefined = s;
  let outcome: Outcome;
  if (learned(s) && level === LEVELS) {
    if (!ok) {
      next = [LEVELS - 2, 1, day];
      outcome = 'forgot';
    } else if (s![2] <= day) {
      const box = Math.min(s![1] + 1, INTERVALS.length - 1);
      next = [LEVELS, box, day + INTERVALS[box]];
      outcome = 'review';
    } else outcome = 'practice';
  } else if (!ok) outcome = 'fail';
  else if (level >= LEVELS) {
    next = [LEVELS, 1, day + INTERVALS[1]];
    outcome = 'learned';
  } else {
    next = [Math.max(s?.[0] ?? 0, level), s?.[1] ?? 0, s?.[2] ?? 0];
    outcome = 'level';
  }
  const u = { ...store.u };
  if (next) u[unit] = next;
  return { store: { ...store, u, t: today }, outcome };
}

/** the units to review today, the longest waiting first */
export const dueUnits = (store: MeltStore, today: string) =>
  Object.entries(store.u)
    .filter(([, s]) => isDue(s, today))
    .sort((a, b) => a[1][2] - b[1][2])
    .map(([id]) => id);

/** add a verse to «Мои стихи из Мишлей» (once) / take it out (its progress stays) */
export const addMine = (store: MeltStore, unit: string): MeltStore => (store.m?.includes(unit) ? store : { ...store, m: [...(store.m ?? []), unit] });
export const removeMine = (store: MeltStore, unit: string): MeltStore => ({ ...store, m: (store.m ?? []).filter((x) => x !== unit) });

/** Tehillim was learned a whole chapter at a time: the verses already started go into the collection, once */
export function withOldPsalms(s: MeltStore): MeltStore {
  if (s.mp) return s;
  const m = [...(s.m ?? [])];
  for (const k of Object.keys(s.u)) if (/^ps\d+:\d+$/.test(k) && !m.includes(k)) m.push(k);
  return { ...s, m, mp: 1 };
}

export function loadMelt(): MeltStore {
  try {
    const x = JSON.parse(localStorage.getItem(MELT_KEY) ?? 'null');
    if (x && typeof x.u === 'object') return withOldPsalms(x);
  } catch {}
  return { u: {} };
}
export function saveMelt(s: MeltStore) {
  try {
    localStorage.setItem(MELT_KEY, JSON.stringify(s));
  } catch {}
}
