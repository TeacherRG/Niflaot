/**
 * «Цепочка» (`#/chain`, ChainPage.tsx): a list learned in order, link by link (src/core/chainLists.ts). Step N: the new link N is
 * shown, then the whole chain 1…N is put back from memory — tiles or the first letters, as in «Тающий стих» (the same settings,
 * src/core/melt.ts: three lives, a peek is a mistake). All links of a part — learned; then a review of the whole chain after 1, 3, 7,
 * 21, 60 days; a failed review — the last link is shown again and the chain is put back.
 */
import { ALLOWED, INTERVALS, bare, dayOf, hash, isName, rand, shuffle } from './melt';

export const CHAIN_KEY = 'niflaot:chain';
/** per part (`<list>:<part>`): [links mastered, box — 0 learning, 1–5 learned, review day] */
export type ChainState = [number, number, number];
export interface ChainStore {
  u: Record<string, ChainState>;
  /** the last day played */
  t?: string;
}

export const partId = (list: string, part: number) => `${list}:${part}`;
export const chainLearned = (s: ChainState | undefined) => !!s && s[1] >= 1;
export const chainDue = (s: ChainState | undefined, today: string) => chainLearned(s) && s![2] <= dayOf(today);
/** the step to play: learned — the whole chain (a review), else the next link */
export const startStep = (s: ChainState | undefined, n: number) => (chainLearned(s) ? n : Math.min(n, (s?.[0] ?? 0) + 1));

export type ChainOutcome = 'step' | 'learned' | 'review' | 'practice' | 'fail' | 'forgot';

/** The chain 1…`step` was put back with `errors` mistakes: the new store and what happened. */
export function finishStep(store: ChainStore, unit: string, n: number, step: number, errors: number, today: string): { store: ChainStore; outcome: ChainOutcome } {
  const s = store.u[unit];
  const ok = errors <= ALLOWED;
  const day = dayOf(today);
  let next: ChainState | undefined = s;
  let outcome: ChainOutcome;
  if (chainLearned(s) && step >= n) {
    if (!ok) {
      next = [n - 1, 0, day];
      outcome = 'forgot';
    } else if (s![2] <= day) {
      const box = Math.min(s![1] + 1, INTERVALS.length - 1);
      next = [n, box, day + INTERVALS[box]];
      outcome = 'review';
    } else outcome = 'practice';
  } else if (!ok) outcome = 'fail';
  else if (step >= n) {
    next = [n, 1, day + INTERVALS[1]];
    outcome = 'learned';
  } else {
    next = [Math.max(s?.[0] ?? 0, step), 0, 0];
    outcome = 'step';
  }
  const u = { ...store.u };
  if (next) u[unit] = next;
  return { store: { u, t: today }, outcome };
}

/**
 * The tiles of step `step`: the links 1…step and, from step 3, two strangers — first the links of this part not shown yet
 * (the order is what is learned), then others from `pool`; never a Name, never the same letters as a link of the chain.
 */
export function chainTiles(items: string[], step: number, pool: string[], seed: string): string[] {
  const r = rand(hash(`chain:${seed}`));
  const own = items.slice(0, step);
  const mine = new Set(own.map(bare));
  const tiles = own.slice();
  if (step >= 3) {
    const ok = (w: string) => !mine.has(bare(w)) && !isName(w);
    const later = shuffle(r, items.slice(step).filter(ok));
    const other = shuffle(r, [...new Set(pool.filter(ok))]);
    const picked: string[] = [];
    for (const w of [...later, ...other]) {
      if (picked.length >= 2) break;
      if (!picked.some((p) => bare(p) === bare(w))) picked.push(w);
    }
    tiles.push(...picked);
  }
  return shuffle(r, tiles);
}

/** the parts to review today, the longest waiting first */
export const chainDueParts = (store: ChainStore, today: string) =>
  Object.entries(store.u)
    .filter(([, s]) => chainDue(s, today))
    .sort((a, b) => a[1][2] - b[1][2])
    .map(([id]) => id);

export function loadChain(): ChainStore {
  try {
    const x = JSON.parse(localStorage.getItem(CHAIN_KEY) ?? 'null');
    if (x && typeof x.u === 'object') return x;
  } catch {}
  return { u: {} };
}
export function saveChain(s: ChainStore) {
  try {
    localStorage.setItem(CHAIN_KEY, JSON.stringify(s));
  } catch {}
}
