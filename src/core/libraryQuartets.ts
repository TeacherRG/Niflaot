/**
 * «Четвёрки» на бумаге — настольная игра רביעיות по курсу «Еврейская библиотека» (владелец, 13.12.2026: «карточки „Четвёрки“,
 * которые сейчас сделали, — в печатную версию»). Четвёрка — полка курса: сначала её четыре главные книги (детская
 * программа, `kid`) — 10 четвёрок, 40 карт; большая колода — ещё четвёрка из остальных книг полок, где их не меньше
 * четырёх (по порядку данных). Каждая книга — в одной четвёрке; номер четвёрки — на карте крупно.
 */
import { programme, shelfBooks, type LibBook, type Library } from './library';

export interface Quartet {
  /** номер четвёрки на картах: 1, 2, … */
  n: number;
  shelf: number;
  /** вторая четвёрка полки */
  second: boolean;
  books: LibBook[];
}

/** четвёрки колоды: `big` — и вторые четвёрки полок */
export function quartetsOf(lib: Library, big: boolean): Quartet[] {
  const out: Quartet[] = [];
  lib.shelves.forEach((_, shelf) => {
    const main = shelfBooks(lib, shelf, true).slice(0, 4);
    if (main.length === 4) out.push({ n: 0, shelf, second: false, books: main });
  });
  if (big)
    lib.shelves.forEach((_, shelf) => {
      const rest = shelfBooks(lib, shelf).filter((b) => !b.kid);
      if (rest.length >= 4) out.push({ n: 0, shelf, second: true, books: rest.slice(0, 4) });
    });
  // по порядку полок; номер — по этому порядку
  out.sort((a, b) => a.shelf - b.shelf || Number(a.second) - Number(b.second));
  return out.map((q, i) => ({ ...q, n: i + 1 }));
}

/** все книги, что попадают в колоду (проверка: каждая — один раз, все — из программы) */
export const deckBooks = (lib: Library, big: boolean) => quartetsOf(lib, big).flatMap((q) => q.books);
export const inProgramme = (lib: Library, b: LibBook) => programme(lib, false).some((x) => x.id === b.id);
