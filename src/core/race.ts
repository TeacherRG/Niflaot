/**
 * «Кто быстрее» — вдвоём на одном экране (`#/race`, RacePage.tsx; владелец, 31.12.2026: «слово дня, лестница слов, тающий стих,
 * морфемная змейка, слово — картинка — вдвоём на одном экране; каждый делает своё, просто кто быстрее»). Экран делится пополам,
 * у каждого своё задание той же трудности — подсмотреть у соседа нечего; первый, кто закончил, выиграл. Змейка — отдельно, две на
 * одном поле (public/shoresh/js/snake2.js). Чистые функции: задания для двоих и проверка ответов; ничего не пишут в записи игр дня.
 */
import type { Word } from './words';
import { rng, shuffle } from './groups';
import { makeLadder, type Ladder } from './ladder';
import { splitWords } from './melt';
import { MELT_TEXTS, type MeltLang } from './meltTexts';
import { apart, type PicQuestion } from './picWords';
import { readJSON, writeJSON } from './storage';

export const RACE_GAMES = ['word', 'ladder', 'melt', 'pics'] as const;
export type RaceGame = (typeof RACE_GAMES)[number];
export const isRaceGame = (x: string | undefined): x is RaceGame => (RACE_GAMES as readonly string[]).includes(x ?? '');
type Rnd = () => number;

/** «3, 2, 1» before the start */
export const RACE_COUNT_MS = 3000;
/** a wrong picture / tile: this half waits — a mistake costs time, nothing else */
export const MISS_MS = 1500;
/** the ladder's hint makes the next step, but only after this wait */
export const HINT_MS = 8000;

/** «Слово»: words among the first `WORD_RANK` of the dictionary */
export const WORD_RANK = 1200;
/** the help comes by itself: the meaning after 2 tries, the first letter after 4 */
export const WORD_HELP = [2, 4] as const;
/** `n` different words of the same kind; `list` — `answers()` of «Слово дня», `rank` — the place of a word in the dictionary */
export function raceWords(list: Word[], rank: (id: string) => number, rnd: Rnd, not: string[] = [], n = 2): Word[] {
  const easy = list.filter((w) => rank(w.id) <= WORD_RANK);
  const fresh = easy.filter((w) => !not.includes(w.id));
  return shuffle(rnd, fresh.length >= n ? fresh : easy).slice(0, n);
}

/** the order of a room (`mix` — for all its games, `k` — how many times this game was played there): nothing comes twice until all did */
export interface Turn {
  mix: number;
  k: number;
}
export function turnWords(list: Word[], rank: (id: string) => number, { mix, k }: Turn, n: number): Word[] {
  const all = shuffle(rng(mix), list.filter((w) => rank(w.id) <= WORD_RANK));
  return Array.from({ length: n }, (_, i) => all[(k * n + i) % all.length]);
}
export const turnVerse = (pool: RaceVerse[], { mix, k }: Turn): RaceVerse => shuffle(rng(mix), pool)[k % pool.length];

/** the fewest steps of a ladder here: equal for both */
export const LADDER_STEPS = 3;
export function raceLadders(nodes: Map<string, Word>, words: Word[], forms: Set<string>, rnd: Rnd, n = 2): Ladder[] {
  const out: Ladder[] = [];
  for (let i = 0; i < 400 && out.length < n; i++) {
    const l = makeLadder(nodes, words, 10000 + Math.floor(rnd() * 1e6), forms);
    if (l.best === LADDER_STEPS && !out.some((x) => x.from === l.from || x.to === l.to)) out.push(l);
  }
  if (out.length < n) throw new Error('race: no ladders');
  return out;
}

/** the verses of «Наизусть» that fit half a screen */
export const MELT_MIN = 4;
export const MELT_MAX = 10;
export interface RaceVerse {
  /** `<text>:<index>` */
  id: string;
  title: Record<MeltLang, string>;
  words: string[];
  tr: Record<MeltLang, string>;
}
export const RACE_VERSES: RaceVerse[] = MELT_TEXTS.flatMap((x) =>
  x.units.map((u, i) => ({ id: `${x.id}:${i}`, title: x.title, words: splitWords(u.he), tr: u.tr })).filter((v) => v.words.length >= MELT_MIN && v.words.length <= MELT_MAX),
);
/** the verses of Mishlei beside them — public/reading/mishlei/race.json (scripts/melt-mishlei.ts) */
export type MishleiRow = { r: string; he: string } & Record<MeltLang, string>;
export const mishleiVerses = (rows: MishleiRow[]): RaceVerse[] =>
  rows
    .map((x) => ({ id: `pr${x.r}`, title: { ru: `Мишлей ${x.r}`, en: `Mishlei ${x.r}`, de: `Mischle ${x.r.replace(':', ',')}` }, words: splitWords(x.he), tr: { ru: x.ru, en: x.en, de: x.de } }))
    .filter((v) => v.words.length >= MELT_MIN && v.words.length <= MELT_MAX);

/** the chosen verse, or one that wasn't among `not` (the last ones on this device; all were — not the very last ones) */
export function raceVerse(id: string | undefined, rnd: Rnd, not: string[] = [], pool = RACE_VERSES): RaceVerse {
  const v = pool.find((x) => x.id === id);
  if (v) return v;
  const last = not.slice(-Math.floor(pool.length * 0.8));
  const free = pool.filter((x) => !last.includes(x.id));
  return free[Math.floor(rnd() * free.length)];
}

export const PIC_N = 10;
/** the same words for everybody, each in an own order and with own pictures around */
export function racePics(ids: string[], rnd: Rnd, players = 2, n = PIC_N): PicQuestion[][] {
  const pick = shuffle(rnd, ids).slice(0, n);
  const one = (): PicQuestion[] =>
    shuffle(rnd, pick).map((id) => {
      const options = [id];
      for (const o of shuffle(rnd, ids)) {
        if (options.length === 4) break;
        if (options.every((x) => apart(x, o))) options.push(o);
      }
      return { id, options: shuffle(rnd, options), reverse: false };
    });
  const out: PicQuestion[][] = [];
  while (out.length < players) {
    let q = one();
    // the first words differ: nobody looks over at the neighbour's start
    for (let i = 0; i < 40 && out.some((x) => x[0].id === q[0].id); i++) q = one();
    out.push(q);
  }
  return out;
}

const KEY = 'niflaot:race';
/** how many verses and words of the last games to remember */
const PAST = 120;
/** the names, the verse chosen for the next game and what was played — only on this device */
export interface RaceSet {
  names?: [string, string];
  verse?: string;
  past?: string[];
}
export const racePast = () => raceSet().past ?? [];
export const addPast = (ids: string[]) => saveRaceSet({ past: [...racePast().filter((x) => !ids.includes(x)), ...ids].slice(-PAST) });
export const raceSet = () => readJSON<RaceSet>(KEY, {});
export const saveRaceSet = (s: RaceSet) => writeJSON(KEY, { ...raceSet(), ...s });
