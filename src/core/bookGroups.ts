/**
 * «Четвёрки: книги» (`#/book-groups`; владелец, 13.12.2026: «делай „Четвёрки“ и колоду для викторины»): 16 книг курса
 * «Еврейская библиотека» (src/library/jewish.ts) — разложить на 4 группы по 4. Группы — из данных книг: один автор, одна
 * эпоха, одна земля (по месту, где книга написана), одна полка курса. Головоломка в день, одна у всех (№ 1 — 13.12.2026);
 * каждая книга подходит ровно к одной из четырёх групп — это проверяет генератор и scripts/check-library.ts.
 * Правила игры (4 ошибки, «почти!», квадратики) — общие со словесными «Четвёрками» (src/core/groups.ts).
 * `niflaot:book-groups` = {d: {<дата>: [ошибок, 1 | 0]}, cur: {d, g}} — только на устройстве.
 */

import { programme, type LibBook, type Library } from './library';
import { rng, shuffle, type GroupsStore } from './groups';

export const BOOK_GROUPS_KEY = 'niflaot:book-groups';
export const BOOK_GROUPS_START = '2026-12-13';

export type BookGroupKind = 'author' | 'era' | 'land' | 'shelf';

/** земли — по месту, где книга написана (`pl.ru`); книга, у которой названы две земли, подходит к обеим */
export const LANDS: { id: string; re: RegExp }[] = [
  { id: 'israel', re: /Земля Израиля|Цфат|Тверия|Йерушалаим|Акко|Синай/ },
  { id: 'babylon', re: /Бавель/ },
  { id: 'sepharad', re: /Испани|Барселона|Толедо|Жирона|Сарагоса|Лусена|Фес/ },
  { id: 'ashkenaz', re: /Франци|Германи|Труа|Вена|Фюрт/ },
  { id: 'poland', re: /Польш|Литв|Вильна|Краков|Львов|Калиш|Новогруд|Радунь|Острог|Галици|Шидлов|Гура/ },
  { id: 'russia', re: /Росси|Белорусси|Любавич|Украин|Бердичев|Межерич|Восточная Европа|Ростов/ },
  { id: 'america', re: /Нью-Йорк|США/ },
];
const landsOf = (b: LibBook) => LANDS.filter((l) => l.re.test(b.pl.ru)).map((l) => l.id);

export interface BookGroup {
  kind: BookGroupKind;
  /** ключ автора, эпоха, земля или номер полки */
  key: string;
  ids: string[];
}

/** подходит ли книга к группе */
export function bookFits(g: Pick<BookGroup, 'kind' | 'key'>, b: LibBook): boolean {
  if (g.kind === 'author') return b.ak === g.key;
  if (g.kind === 'era') return b.era === g.key;
  if (g.kind === 'land') return landsOf(b).includes(g.key);
  return String(b.shelf) === g.key;
}

/** все возможные группы: у каждой не меньше четырёх книг программы */
function candidates(books: LibBook[]): Omit<BookGroup, 'ids'>[] {
  const out: Omit<BookGroup, 'ids'>[] = [];
  const add = (kind: BookGroupKind, keys: string[]) => {
    for (const key of [...new Set(keys)]) if (books.filter((b) => bookFits({ kind, key }, b)).length >= 4) out.push({ kind, key });
  };
  add('author', books.map((b) => b.ak));
  add('era', books.map((b) => b.era));
  add('land', LANDS.map((l) => l.id));
  add('shelf', books.map((b) => String(b.shelf)));
  return out;
}

export const bookDayNumber = (date: string) => Math.round((Date.parse(date) - Date.parse(BOOK_GROUPS_START)) / 864e5) + 1;

/**
 * Головоломка дня `n`: четыре группы трёх-четырёх разных видов, по четыре книги; каждая из 16 книг подходит ровно к
 * одной группе. Порядок групп — от лёгкой к трудной: автор, полка, земля, эпоха.
 */
export interface BookPuzzle {
  n: number;
  groups: BookGroup[];
  order: string[];
}
export function makeBookPuzzle(lib: Library, kids: boolean, n: number): BookPuzzle {
  const books = programme(lib, kids);
  const cands = candidates(books);
  const r = rng(n * 104729 + (kids ? 7 : 3));
  const rank: Record<BookGroupKind, number> = { author: 0, shelf: 1, land: 2, era: 3 };
  for (let tries = 0; tries < 3000; tries++) {
    const four = shuffle(r, cands).slice(0, 4);
    if (new Set(four.map((g) => g.kind)).size < 3) continue;
    const groups: BookGroup[] = [];
    const used = new Set<string>();
    let ok = true;
    for (const g of four) {
      // только книги, подходящие к одной этой группе из четырёх
      const own = shuffle(r, books.filter((b) => !used.has(b.id) && bookFits(g, b) && four.filter((x) => bookFits(x, b)).length === 1)).slice(0, 4);
      if (own.length < 4) {
        ok = false;
        break;
      }
      own.forEach((b) => used.add(b.id));
      groups.push({ ...g, ids: own.map((b) => b.id) });
    }
    if (!ok) continue;
    groups.sort((a, b) => rank[a.kind] - rank[b.kind]);
    return { n, groups, order: shuffle(r, groups.flatMap((g) => g.ids)) };
  }
  throw new Error(`book groups: no puzzle for day ${n}`);
}

export function loadBookGroups(): GroupsStore {
  try {
    const s = JSON.parse(localStorage.getItem(BOOK_GROUPS_KEY) || 'null');
    if (s && typeof s === 'object' && s.d && typeof s.d === 'object') return s;
  } catch {
    /* private mode */
  }
  return { d: {} };
}
export function saveBookGroups(s: GroupsStore) {
  try {
    localStorage.setItem(BOOK_GROUPS_KEY, JSON.stringify(s));
  } catch {
    /* private mode */
  }
}
