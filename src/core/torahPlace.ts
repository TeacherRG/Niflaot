/**
 * Где в Торе стоит источник урока — по его id в src/sources/sefaria.json (scripts/fetch-sources.py).
 *
 * Уроки начались с книги Берешит, поэтому id без книги — это Берешит: «bht-6-11-2» — Бааль ґа-Турим на Берешит 6:11,
 * комментарий 2; «torah-47-28» — стих «по дням»; «rashi-49-27»; «gen-6-9». С книги Шмот книга названа после вида источника:
 * «bht-ex-1-10-1», «torah-ex-3-20», «rashi-ex-1-7», «ex-3-14» (дальше — «lev», «num», «deut»).
 *
 * Чистые функции без зависимостей: их берут страницы, проверки и скрипты (тот же разбор — в scripts/fetch-sources.py).
 */

/** Книги Торы, как их называет Sefaria (ссылки в sefaria.json: «Exodus 3:20»; файлы текста — public/reading/torah/text/). */
export const TORAH = ['Genesis', 'Exodus', 'Leviticus', 'Numbers', 'Deuteronomy'] as const;
export type TorahBook = (typeof TORAH)[number];

const TAG = { gen: 'Genesis', ex: 'Exodus', lev: 'Leviticus', num: 'Numbers', deut: 'Deuteronomy' } as const;
type Tag = keyof typeof TAG;
/** «ex» — метка книги в id источника */
export const bookTag = (book: TorahBook) => (Object.keys(TAG) as Tag[]).find((k) => TAG[k] === book)!;

/** Как книгу называют страницы «по дням», дайджест и лента (в сертификатах — свои названия, src/core/academy.ts). */
export const TORAH_BOOK_NAME: Record<TorahBook, { ru: string; en: string; de: string }> = {
  Genesis: { ru: 'Берешит', en: 'Bereishit', de: 'Bereschit' },
  Exodus: { ru: 'Шмот', en: 'Shemot', de: 'Schemot' },
  Leviticus: { ru: 'Ваикра', en: 'Vayikra', de: 'Wajikra' },
  Numbers: { ru: 'Бемидбар', en: 'Bamidbar', de: 'Bamidbar' },
  Deuteronomy: { ru: 'Дварим', en: 'Devarim', de: 'Dewarim' },
};
export const torahBookName = (book: TorahBook, locale: string) => TORAH_BOOK_NAME[book][locale === 'ru' || locale === 'de' ? locale : 'en'];
/** the book's name in Hebrew */
export const TORAH_BOOK_HE: Record<TorahBook, string> = { Genesis: 'בראשית', Exodus: 'שמות', Leviticus: 'ויקרא', Numbers: 'במדבר', Deuteronomy: 'דברים' };

export interface TorahPlace {
  /** what the id is: Baal HaTurim, a verse «по дням», Rashi, or a verse of a lesson («gen-6-9», «ex-3-14») */
  kind: 'bht' | 'torah' | 'rashi' | 'verse';
  book: TorahBook;
  c: number;
  v: number;
}

const ID = /^(?:(bht|torah|rashi)-(?:(gen|ex|lev|num|deut)-)?|(gen|ex|lev|num|deut)-)(\d+)-(\d+)(?=-|:|$)/;

/** The place of a source id: «bht-ex-1-10-1» → Exodus 1:10; «torah-26-20-22» → Genesis 26:20; not such an id — undefined. */
export function placeOfId(id: string): TorahPlace | undefined {
  const m = ID.exec(id);
  if (!m) return undefined;
  return { kind: (m[1] as 'bht' | 'torah' | 'rashi' | undefined) ?? 'verse', book: TAG[(m[2] ?? m[3] ?? 'gen') as Tag], c: Number(m[4]), v: Number(m[5]) };
}

/** The id of one verse «по дням»: Genesis 47:28 → «torah-47-28», Exodus 3:20 → «torah-ex-3-20». */
export const torahVerseId = (book: TorahBook, c: number, v: number) => (book === 'Genesis' ? `torah-${c}-${v}` : `torah-${bookTag(book)}-${c}-${v}`);

/**
 * The first verse of every weekly portion (ids — as in `TORAH_BOOKS`, src/core/academy.ts; scripts/check-lessons.ts
 * compares the two lists and checks the verses against @hebcal/leyning).
 */
export const PARSHA_START: Record<TorahBook, readonly (readonly [string, number, number])[]> = {
  Genesis: [
    ['bereshit', 1, 1], ['noach', 6, 9], ['lech-lecha', 12, 1], ['vayera', 18, 1], ['chayei-sarah', 23, 1], ['toldot', 25, 19],
    ['vayetze', 28, 10], ['vayishlach', 32, 4], ['vayeshev', 37, 1], ['miketz', 41, 1], ['vayigash', 44, 18], ['vayechi', 47, 28],
  ],
  Exodus: [
    ['shemot', 1, 1], ['vaera', 6, 2], ['bo', 10, 1], ['beshalach', 13, 17], ['yitro', 18, 1], ['mishpatim', 21, 1],
    ['terumah', 25, 1], ['tetzaveh', 27, 20], ['ki-tisa', 30, 11], ['vayakhel', 35, 1], ['pekudei', 38, 21],
  ],
  Leviticus: [
    ['vayikra', 1, 1], ['tzav', 6, 1], ['shemini', 9, 1], ['tazria', 12, 1], ['metzora', 14, 1], ['acharei-mot', 16, 1],
    ['kedoshim', 19, 1], ['emor', 21, 1], ['behar', 25, 1], ['bechukotai', 26, 3],
  ],
  Numbers: [
    ['bamidbar', 1, 1], ['nasso', 4, 21], ['behaalotecha', 8, 1], ['shelach', 13, 1], ['korach', 16, 1], ['chukat', 19, 1],
    ['balak', 22, 2], ['pinchas', 25, 10], ['matot', 30, 2], ['masei', 33, 1],
  ],
  Deuteronomy: [
    ['devarim', 1, 1], ['vaetchanan', 3, 23], ['eikev', 7, 12], ['reeh', 11, 26], ['shoftim', 16, 18], ['ki-tetze', 21, 10],
    ['ki-tavo', 26, 1], ['nitzavim', 29, 9], ['vayelech', 31, 1], ['haazinu', 32, 1], ['vezot-haberacha', 33, 1],
  ],
};

/** The book of a portion (a double portion «vayakhel-pekudei» — by its first); undefined — not a portion id. */
export function bookOfParshaId(parsha: string): TorahBook | undefined {
  return TORAH.find((b) => PARSHA_START[b].some(([p]) => parsha === p || parsha.startsWith(`${p}-`)));
}

/**
 * The portion a verse belongs to, among the portions the site has (`known`): the last one that begins at or before the verse.
 * A double portion of the site («vayakhel-pekudei») is found by its first half.
 */
export function parshaAt<P extends string>(book: TorahBook, c: number, v: number, known: readonly P[]): P | undefined {
  const starts = PARSHA_START[book];
  for (let i = starts.length - 1; i >= 0; i--) {
    const [p, pc, pv] = starts[i];
    if (c < pc || (c === pc && v < pv)) continue;
    const hit = known.find((k) => k === p || k.startsWith(`${p}-`) || k.endsWith(`-${p}`));
    if (hit) return hit;
    // the site has no lesson portion here: a verse of a portion without lessons belongs to none
    return undefined;
  }
  return undefined;
}

/** The verses of a portion: from its first verse up to (not including) `end` — the first verse of the next portion of the book. */
export function parshaRange(parsha: string): { book: TorahBook; from: readonly [number, number]; end?: readonly [number, number] } | undefined {
  const book = bookOfParshaId(parsha);
  if (!book) return undefined;
  const starts = PARSHA_START[book];
  const i = starts.findIndex(([p]) => parsha === p || parsha.startsWith(`${p}-`));
  // a double portion ends where the portion after its second half begins
  const halves = starts.filter(([p]) => parsha === p || parsha.startsWith(`${p}-`) || parsha.endsWith(`-${p}`)).length;
  const next = starts[i + Math.max(1, halves)];
  return { book, from: [starts[i][1], starts[i][2]], end: next && [next[1], next[2]] };
}
