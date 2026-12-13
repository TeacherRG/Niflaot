/**
 * The games watch how the player does and offer — never switch by themselves — an easier or a harder game
 * (владелец, 13.12.2026: «стал часто проигрывать, а ему не дают более простые уровни»).
 *
 * Daily games («Слово дня», «Четвёрки», «Лестница слов»): the puzzle is the same for everyone, the «Сложность» changes the help
 * (translations, time, 🔎). Their last results are read from their own stores — nothing new is kept; a day begun and not
 * finished counts as lost. Two hard days in a row — «Похоже, сложновато — попробовать «Легко»?»; three easy wins — a harder one.
 * The start difficulty comes from the onboarding's Hebrew level (GameKit.tsx), the results overrule it.
 *
 * Level games (Zip, «Лоскуты»): the level already follows the solved boards; a board begun and left is not seen there.
 * So `niflaot:game-adapt` = {<игра>: {s?: 1 — a board is begun, q: boards left in a row}} — only on the device: two left boards
 * in a row — «Сыграть уровень полегче». «Не сейчас» hides an offer until the next result (`niflaot:game-adapt-no`).
 */

export type Advice = 'easier' | 'harder' | null;
export type DailyGame = 'word-day' | 'groups' | 'ladder';
export type LevelGame = 'zip' | 'patches';

/** one finished day: won, and «easy» — won without effort */
export interface Result {
  win: boolean;
  easy: boolean;
}

/** the results of a daily game, oldest first; a begun and unfinished day before today — lost */
export function dailyResults(game: DailyGame, store: any, today: string): Result[] {
  const d: Record<string, any> = store?.d ?? {};
  const out: [string, Result][] = [];
  for (const [day, v] of Object.entries(d)) {
    if (game === 'word-day') out.push([day, { win: v > 0, easy: v > 0 && v <= 3 }]);
    else if (game === 'groups') out.push([day, { win: v?.[1] === 1, easy: v?.[1] === 1 && !v?.[0] }]);
    else out.push([day, { win: v?.[0] > 0, easy: v?.[0] > 0 && !v?.[1] }]);
  }
  const cur = store?.cur;
  if (cur?.d && cur.d < today && !(cur.d in d)) {
    const begun = game === 'ladder' ? (cur.p?.length ?? 0) > 1 : (cur.g?.length ?? 0) > 0;
    if (begun) out.push([cur.d, { win: false, easy: false }]);
  }
  return out.sort((a, b) => (a[0] < b[0] ? -1 : 1)).map((x) => x[1]);
}

/** two lost in a row — easier; three easy wins in a row — harder */
export function advise(results: Result[]): Advice {
  const last = results.slice(-3);
  if (last.length >= 2 && !last[last.length - 1].win && !last[last.length - 2].win) return 'easier';
  if (last.length === 3 && last.every((r) => r.easy)) return 'harder';
  return null;
}

export type Difficulty = 'easy' | 'normal' | 'hard';
/** the difficulty the advice points to, or null — already the easiest / the hardest */
export function target(d: Difficulty, a: Advice): Difficulty | null {
  if (a === 'easier') return d === 'hard' ? 'normal' : d === 'normal' ? 'easy' : null;
  if (a === 'harder') return d === 'easy' ? 'normal' : d === 'normal' ? 'hard' : null;
  return null;
}

/* ───────── on the device ───────── */

const KEY = 'niflaot:game-adapt';
const NO = 'niflaot:game-adapt-no';
const read = (k: string) => {
  try {
    return JSON.parse(localStorage.getItem(k) || 'null') ?? {};
  } catch {
    return {};
  }
};
const write = (k: string, v: unknown) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {}
};

/** «Не сейчас»: hidden until the number of results changes */
export const dismissed = (game: string, n: number) => read(NO)[game] === n;
export const dismiss = (game: string, n: number) => write(NO, { ...read(NO), [game]: n });

/** the advice for a daily game now */
export function dailyAdvice(game: DailyGame, today: string): { advice: Advice; n: number } {
  const results = dailyResults(game, read(`niflaot:${game}`), today);
  return { advice: advise(results), n: results.length };
}

/** a level game: the first move of a board */
export function boardBegun(game: LevelGame) {
  const s = read(KEY);
  if (s[game]?.s) return;
  write(KEY, { ...s, [game]: { q: s[game]?.q ?? 0, s: 1 } });
}
/** a level game: the board is solved (or an easier one was taken) — the count starts again */
export function boardDone(game: LevelGame) {
  const s = read(KEY);
  write(KEY, { ...s, [game]: { q: 0 } });
}
/** a level game: the page opens — a board begun last time and not solved is a left one; how many in a row */
export function leftBoards(game: LevelGame): number {
  const s = read(KEY);
  const g = s[game] ?? { q: 0 };
  if (g.s) {
    const next = { q: (g.q ?? 0) + 1 };
    write(KEY, { ...s, [game]: next });
    return next.q;
  }
  return g.q ?? 0;
}
/** two boards left in a row — offer an easier level */
export const LEFT_FOR_EASIER = 2;
