/** «Zip — стих Торы» (src/core/zip.ts — not imported: it brings the sources) and «Лоскуты гематрии» (src/core/patches.ts): the storage keys */
export const ZIP_KEY = 'niflaot:zip';
export const PATCHES_KEY = 'niflaot:patches';

/**
 * For the reminder (public/sw.js, ZIP_LINE): the level and the day of the last solved verse; nothing if the game was
 * never played — then the message has no line about it.
 */
export function zipReminder(raw: string | null): { l: number; w: string } | undefined {
  try {
    const x = JSON.parse(raw ?? 'null');
    if (!x || typeof x !== 'object' || !x.d || typeof x.d !== 'object') return undefined;
    const days = Object.values<any>(x.d).map((r) => String(r?.[0] ?? '')).sort();
    if (!days.length) return undefined;
    return { l: Math.min(10, Math.max(1, Math.round(Number(x.l) || 1))), w: days[days.length - 1] };
  } catch {
    return undefined;
  }
}

/** The tile on the adults' home: the level of the next puzzle and whether a verse was solved today (no zip.ts import). */
export function zipTile(raw: string | null, today: string): { l: number; today: boolean } {
  const z = zipReminder(raw);
  if (!z) return { l: 1, today: false };
  return { l: z.l, today: z.w === today };
}

/** The «Игры» tile (Catalog.tsx): the level of the next board of «Лоскуты гематрии» and whether a board was solved today. */
export function patchesTile(raw: string | null, today: string): { l: number; today: boolean; played: boolean } {
  try {
    const x = JSON.parse(raw ?? 'null');
    if (!x || typeof x !== 'object') return { l: 1, today: false, played: false };
    return { l: Math.min(10, Math.max(1, Math.round(Number(x.l) || 1))), today: x.w === today, played: (Number(x.g) || 0) > 0 };
  } catch {
    return { l: 1, today: false, played: false };
  }
}

/** «Слово дня» (src/core/wordDay.ts) and «Четвёрки» (src/core/groups.ts): the storage keys (the pages are not imported here) */
export const WORD_DAY_TILE_KEY = 'niflaot:word-day';
export const GROUPS_TILE_KEY = 'niflaot:groups';
/** «Лестница слов» (src/core/ladder.ts): {d: {<дата>: [шагов — 0, если сдался, подсказок]}} */
export const LADDER_TILE_KEY = 'niflaot:ladder';
export function ladderTile(raw: string | null, today: string): { today: boolean; won: boolean } {
  try {
    const r = JSON.parse(raw ?? 'null')?.d?.[today];
    return Array.isArray(r) ? { today: true, won: r[0] > 0 } : { today: false, won: false };
  } catch {
    return { today: false, won: false };
  }
}
/** The «Игры» tile: was today's word / today's groups finished, and how (`won`). */
export function dayGameTile(raw: string | null, today: string): { today: boolean; won: boolean } {
  try {
    const x = JSON.parse(raw ?? 'null');
    const r = x?.d?.[today];
    if (r === undefined) return { today: false, won: false };
    return { today: true, won: Array.isArray(r) ? !!r[1] : Number(r) > 0 };
  } catch {
    return { today: false, won: false };
  }
}
/** «Четвёрки: книги» (src/core/bookGroups.ts) — второй вид той же игры: на «Играх» у них одна плитка */
export const BOOK_GROUPS_TILE_KEY = 'niflaot:book-groups';
/** «Четвёрки: колена» (src/core/tribeGroups.ts) — третий вид */
export const TRIBE_GROUPS_TILE_KEY = 'niflaot:tribe-groups';
/**
 * Плитка «Четвёрки» — одна на все виды игры: слова Танаха, книги и (с 01.01.2027) колена (владелец, 24.12.2026: «соедини плитку „Четвёрки: книги“ в
 * „Четвёрки“ — на странице будет снова 14 плиток»). Ведёт к виду, который сегодня ещё не сыгран, — сначала слова, потом книги,
 * потом колена; тому, кто не знает букв, — книги и колена (они без иврита). `done` — сыграны все три.
 */
export function groupsTile(wordsRaw: string | null, booksRaw: string | null, tribesRaw: string | null, today: string, noLetters: boolean) {
  const words = dayGameTile(wordsRaw, today);
  const books = dayGameTile(booksRaw, today);
  const tribes = dayGameTile(tribesRaw, today);
  const done = words.today && books.today && tribes.today;
  const href = !noLetters && (!words.today || done) ? '#/groups' : books.today && !tribes.today ? '#/tribe-groups' : '#/book-groups';
  return { words, books, tribes, href, done };
}

/** The «Игры» tile of «Тающий стих» (src/core/melt.ts; read here without the texts): verses to review today, learned, played today. */
export const MELT_TILE_KEY = 'niflaot:melt';
export function meltTile(raw: string | null, today: string): { due: number; learned: number; today: boolean } {
  try {
    const x = JSON.parse(raw ?? 'null');
    const day = Math.floor(Date.parse(`${today}T12:00:00Z`) / 864e5);
    const all = Object.values((x?.u ?? {}) as Record<string, [number, number, number]>).filter((s) => Array.isArray(s) && s[0] >= 5);
    return { due: all.filter((s) => s[2] <= day).length, learned: all.length, today: x?.t === today };
  } catch {
    return { due: 0, learned: 0, today: false };
  }
}

/** The «Игры» tile of «Цепочка» (src/core/chain.ts; read here without the lists): parts to review today, learned, played today. */
export const CHAIN_TILE_KEY = 'niflaot:chain';
export function chainTile(raw: string | null, today: string): { due: number; learned: number; today: boolean } {
  try {
    const x = JSON.parse(raw ?? 'null');
    const day = Math.floor(Date.parse(`${today}T12:00:00Z`) / 864e5);
    const all = Object.values((x?.u ?? {}) as Record<string, [number, number, number]>).filter((s) => Array.isArray(s) && s[1] >= 1);
    return { due: all.filter((s) => s[2] <= day).length, learned: all.length, today: x?.t === today };
  } catch {
    return { due: 0, learned: 0, today: false };
  }
}

/**
 * «Профессиональная притча» (#/mashal) — the line of its tile: the first day of the maamar the reader hasn't played yet.
 * `raw` — niflaot:mashal-done = {"<маамар>:<день>": время, с; снятая — со знаком минус}. Without `mashal.ts`: the tile
 * sits on the home pages.
 */
export const MASHAL_TILE_KEY = 'niflaot:mashal-done';
export function mashalTile(raw: string | null, today: string, id: string, days: number[]): { next: number | null; played: number; today: boolean } {
  let x: Record<string, unknown> = {};
  try {
    const s = JSON.parse(raw ?? 'null');
    if (s && typeof s === 'object') x = s;
  } catch {}
  const at = (d: number) => Number(x[`${id}:${d}`]) || 0;
  const local = (sec: number) => {
    const t = new Date(sec * 1000);
    return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
  };
  const done = days.filter((d) => at(d) > 0);
  return { next: days.find((d) => at(d) <= 0) ?? null, played: done.length, today: done.some((d) => local(at(d)) === today) };
}

/**
 * For the reminder (public/sw.js, GAMES_LINE; owner, 13.12.2026: «привлечение»): the games of the day this player has ever played and
 * the day each was last played — «Слово дня» (wd), «Четвёрки» (gr), «Лестница слов» (wl). A game never played is not named.
 */
export function dayGamesReminder(get: (k: string) => string | null): Partial<Record<'wd' | 'gr' | 'wl', string>> | undefined {
  const out: Partial<Record<'wd' | 'gr' | 'wl', string>> = {};
  for (const [id, key] of [['wd', WORD_DAY_TILE_KEY], ['gr', GROUPS_TILE_KEY], ['wl', LADDER_TILE_KEY]] as const) {
    try {
      const x = JSON.parse(get(key) ?? 'null');
      const days = Object.keys(x?.d ?? {}).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d));
      if (typeof x?.cur?.d === 'string') days.push(x.cur.d);
      if (days.length) out[id] = days.sort()[days.length - 1];
    } catch {}
  }
  return Object.keys(out).length ? out : undefined;
}
