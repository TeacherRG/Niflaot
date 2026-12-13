/**
 * Курсы-«библиотеки» Академии: «Еврейская библиотека» (`#/books`, src/library/jewish.ts) — 57 книг на пяти полках
 * и раздел «Библиотека Хабада» (ещё 35 трудов, пять полок; src/library/chabad.ts)
 * (техзадание владельца, 09.12.2026). Чистые функции: даты и подписи, вопросы, уроки полки, экзамен, повторение,
 * прогресс и его слияние между устройствами. Страница — src/components/LibraryPage.tsx.
 *
 * Путь полки (взрослые, 8 книг): «Знакомство 1–4» и «5–8» (карточка — и сразу вопрос), «Кто написал?», «Когда?»,
 * «О чём?» — потом экзамен (≥ 80 %); экзамен любой полки можно сдать сразу («Я знаю — хочу повторить»): сдан —
 * полка пройдена и открыта следующая. Дети — 4 книги полки (`kid`), век вместо года, 3 варианта, короткий экзамен.
 * Книга изучена, когда на её вопросы — автор, время, о чём — хоть раз ответили верно с первой попытки (у книг со
 * спорной датой — без времени), или сдан экзамен её полки. Ошибки уходят в повторение: 1, 3, 7, 21, 60 дней;
 * ошибка в повторении — на интервал раньше. Ничего от себя: всё — из данных книг.
 */

export type Lang = 'ru' | 'en' | 'de';
export type L3 = Record<Lang, string>;

/** exact — год; approx — около; range — период; trad — по традиции (годы «Седер олам»); disputed — спорно: без вопросов «когда» */
export type DateKind = 'exact' | 'approx' | 'range' | 'trad' | 'disputed';
/** автор, составитель, традиция, коллектив, школа, неизвестный, учение, записанное учениками */
export type AuthorType = 'author' | 'compiler' | 'tradition' | 'collective' | 'school' | 'anon' | 'teaching';
export type Era = 'tanakh' | 'tannaim' | 'amoraim' | 'geonim' | 'rishonim' | 'acharonim';

export interface LibBook {
  id: string;
  shelf: number;
  /** в детской программе */
  kid?: boolean;
  he: string;
  /** название */
  t: L3;
  /** что значит название */
  mean: L3;
  /** ключ автора: одинаковый — один автор (варианты ответа не повторяются) */
  ak: string;
  /** автор коротко — вариант ответа */
  a: L3;
  /** автор полностью — на карточке */
  af: L3;
  /** имя автора на иврите */
  ah: string;
  at: AuthorType;
  /** годы по общему счёту (до н. э. — минус) — для вопросов и порядка */
  d: { k: DateKind; from: number; to: number };
  /** когда написана — словами, на карточке */
  dn: L3;
  pl: L3;
  era: Era;
  /** о чём (без названия книги — это вопрос «Какая это книга?») */
  s: L3;
  /** значение */
  m: L3;
  /** интересный факт */
  f: L3;
  /** где на сайте */
  href?: string;
}
export interface Shelf {
  he: string;
  t: L3;
  color: string;
  /** с этой полки начинается раздел курса (над ней — заголовок раздела) */
  section?: L3;
}
export interface Library {
  id: string;
  he: string;
  title: L3;
  shelves: Shelf[];
  books: LibBook[];
}

/** проходной балл экзамена */
export const EXAM_PASS = 0.8;
/** экзамен от 90 % — +3 Pelecoin (каждая полка — раз в день; вдобавок к награде за первую сдачу) */
export const EXAM_COIN = 0.9;
/** интервалы повторения, дней: коробка 1…5 */
export const REVIEW_DAYS = [1, 3, 7, 21, 60];

// ── годы и века ────────────────────────────────────────────────────────────────────────────────────────────────

/** еврейский год от сотворения мира (≈; 188 → 3948, −1313 → 2448) */
export const jewishYear = (y: number) => (y < 0 ? 3761 + y : y + 3760);
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];
export const centuryOf = (y: number) => (y > 0 ? Math.ceil(y / 100) : -Math.ceil(-y / 100));
const ord = (n: number) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? 'th' : n % 10 === 1 ? 'st' : n % 10 === 2 ? 'nd' : n % 10 === 3 ? 'rd' : 'th'}`;
const BCE: L3 = { ru: ' до н. э.', en: ' BCE', de: ' v. d. Z.' };

/** «XII век», «XII–XIII века», «XIII век до н. э.» */
export function centuryLabel(from: number, to: number, lang: Lang): string {
  const a = centuryOf(from);
  const b = centuryOf(to);
  const bce = b < 0 ? BCE[lang] : a < 0 ? '' : '';
  const name = (c: number) => (lang === 'en' ? ord(Math.abs(c)) : lang === 'de' ? `${Math.abs(c)}.` : ROMAN[Math.abs(c)]);
  if (a === b) return lang === 'ru' ? `${name(a)} век${bce}` : lang === 'en' ? `${name(a)} century${bce}` : `${name(a)} Jahrhundert${bce}`;
  // через границу эры — каждая часть со своим «до н. э.»
  const left = a < 0 && b > 0 ? `${name(a)}${BCE[lang]}` : name(a);
  return lang === 'ru' ? `${left}–${name(b)} века${bce}` : lang === 'en' ? `${left}–${name(b)} centuries${bce}` : `${left}–${name(b)} Jahrhundert${bce}`;
}

const yr = (y: number, lang: Lang) => (y < 0 ? `${-y}${BCE[lang]}` : String(y));

/** Короткая подпись времени — вариант ответа: «1864», «≈ 1563», «1070–1105», «XII–XIII века». Дети — только век. */
export function whenLabel(b: LibBook, lang: Lang, kids = false): string {
  const { k, from, to } = b.d;
  if (kids || k === 'disputed') return centuryLabel(from, to, lang);
  if (k === 'exact') return yr(from, lang);
  if (k === 'approx') return `≈ ${yr(from, lang)}`;
  if (to - from <= 60 && (from > 0 || to < 0)) return from < 0 ? `${-from}–${-to}${BCE[lang]}` : `${from}–${to}`;
  if (k === 'trad' && from === to) return `≈ ${yr(from, lang)}`;
  return centuryLabel(from, to, lang);
}

/** время с запасом: около — ±10 лет, период — как есть */
const span = (b: LibBook) => (b.d.k === 'approx' ? [b.d.from - 10, b.d.to + 10] : [b.d.from, b.d.to]);
/** можно честно спросить «что раньше?»: обе даты не спорные и периоды не пересекаются */
export function comparable(a: LibBook, b: LibBook): boolean {
  if (a.d.k === 'disputed' || b.d.k === 'disputed') return false;
  const [a1, a2] = span(a);
  const [b1, b2] = span(b);
  return a2 < b1 || b2 < a1;
}
/** у детей годы — веками: сравнимы, если и века разные */
const comparableKids = (a: LibBook, b: LibBook) => comparable(a, b) && (centuryOf(a.d.to) < centuryOf(b.d.from) || centuryOf(b.d.to) < centuryOf(a.d.from));

// ── вопросы ─────────────────────────────────────────────────────────────────────────────────────────────────────

export type Fact = 'a' | 'd' | 's';
const BIT: Record<Fact, number> = { a: 1, d: 2, s: 4 };
/** название называет автора («Комментарий Раши на Тору»): вопрос «кто написал?» отвечен в самом названии */
export const namesAuthor = (b: LibBook) => b.t.ru.toLowerCase().includes(b.a.ru.toLowerCase());
/** что нужно знать о книге: у спорной даты — без времени; у книги, названной по автору, — без автора */
export const needOf = (b: LibBook) => (b.d.k === 'disputed' ? BIT.a | BIT.s : BIT.a | BIT.d | BIT.s) & (namesAuthor(b) ? ~BIT.a : ~0);

export type Question =
  | { t: 'card'; b: string }
  /** название → автор (варианты — id книг, показываются их авторы) */
  | { t: 'author'; b: string; opts: string[] }
  /** автор → какая книга */
  | { t: 'work'; b: string; opts: string[] }
  /** книга → когда (варианты — id книг, показываются их даты) */
  | { t: 'when'; b: string; opts: string[] }
  /** время → какая книга */
  | { t: 'byYear'; b: string; opts: string[] }
  /** о чём → какая книга */
  | { t: 'about'; b: string; opts: string[] }
  /** что написано раньше */
  | { t: 'earlier'; pair: [string, string] }
  /** расставить по времени (ids — в порядке показа) */
  | { t: 'order'; ids: string[] }
  /** соединить название и автора */
  | { t: 'pairs'; ids: string[] }
  /** найти ошибку: одна из трёх строк карточки — от другой книги */
  | { t: 'fix'; b: string; wrong: Fact; from: string };

/** какие факты проверяет вопрос */
export function factsOf(q: Question): [string, Fact][] {
  switch (q.t) {
    case 'card':
      return [];
    case 'author':
    case 'work':
      return [[q.b, 'a']];
    case 'when':
    case 'byYear':
      return [[q.b, 'd']];
    case 'about':
      return [[q.b, 's']];
    case 'earlier':
      return q.pair.map((b) => [b, 'd'] as [string, Fact]);
    case 'order':
      return q.ids.map((b) => [b, 'd'] as [string, Fact]);
    case 'pairs':
      return q.ids.map((b) => [b, 'a'] as [string, Fact]);
    case 'fix':
      return [[q.b, q.wrong]];
  }
}

/** правильный ответ: id книги (author / work / when / byYear / about / earlier), порядок id (order), тип строки (fix) */
export function answerOf(q: Question, lib: Library): string {
  switch (q.t) {
    case 'earlier': {
      const [a, b] = q.pair.map((id) => book(lib, id));
      return a.d.to < b.d.from ? a.id : b.id;
    }
    case 'order':
      return byTime(lib, q.ids).join(',');
    case 'fix':
      return q.wrong;
    case 'pairs':
    case 'card':
      return '';
    default:
      return q.b;
  }
}

export const book = (lib: Library, id: string) => lib.books.find((b) => b.id === id)!;
export const byTime = (lib: Library, ids: string[]) => [...ids].sort((x, y) => book(lib, x).d.from - book(lib, y).d.from);
export const shelfBooks = (lib: Library, shelf: number, kids = false) => lib.books.filter((b) => b.shelf === shelf && (!kids || b.kid));
export const programme = (lib: Library, kids = false) => lib.books.filter((b) => !kids || b.kid);

/** псевдослучайные числа от зерна (одинаковый урок — одинаковые вопросы) */
export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
export function hashStr(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
function shuffle<T>(r: () => number, xs: T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** варианты: верный и `n − 1` других книг, у которых отличается то, что спрашиваем (`key`) */
function options(r: () => number, right: LibBook, pool: LibBook[], n: number, key: (b: LibBook) => string): string[] {
  const seen = new Set([key(right)]);
  const others: string[] = [];
  // сначала — книги той же полки (труднее), потом — остальные
  const near = shuffle(r, pool.filter((b) => b.shelf === right.shelf && b.id !== right.id));
  const far = shuffle(r, pool.filter((b) => b.shelf !== right.shelf));
  for (const b of [...near, ...far]) {
    if (others.length >= n - 1) break;
    const k = key(b);
    if (seen.has(k)) continue;
    seen.add(k);
    others.push(b.id);
  }
  return shuffle(r, [right.id, ...others]);
}

export interface Ctx {
  lib: Library;
  kids: boolean;
  lang: Lang;
}
const nOpts = (c: Ctx) => (c.kids ? 3 : 4);
const pool = (c: Ctx) => programme(c.lib, c.kids);

export function askAuthor(c: Ctx, r: () => number, b: LibBook): Question {
  if (namesAuthor(b)) return askAbout(c, r, b);
  return { t: 'author', b: b.id, opts: options(r, b, pool(c), nOpts(c), (x) => x.ak) };
}
/** автор → книга: только если у автора одна книга среди вариантов */
export function askWork(c: Ctx, r: () => number, b: LibBook): Question {
  if (namesAuthor(b)) return askAbout(c, r, b);
  // книга, названная по автору, — не вариант: её легко отбросить по названию
  const others = pool(c).filter((x) => x.ak !== b.ak && !namesAuthor(x));
  return { t: 'work', b: b.id, opts: options(r, b, [b, ...others], nOpts(c), (x) => x.ak) };
}
export function askWhen(c: Ctx, r: () => number, b: LibBook): Question | null {
  if (b.d.k === 'disputed') return null;
  const ok = (x: LibBook) => x.d.k !== 'disputed' && (c.kids ? comparableKids(x, b) : comparable(x, b));
  const cands = pool(c).filter((x) => x.id === b.id || ok(x));
  const opts = options(r, b, cands, nOpts(c), (x) => whenLabel(x, c.lang, c.kids));
  // варианты, которые друг с другом пересекаются, допустимы: спрашиваем про одну книгу
  return opts.length >= 2 ? { t: 'when', b: b.id, opts } : null;
}
export function askByYear(c: Ctx, r: () => number, b: LibBook): Question | null {
  if (b.d.k === 'disputed') return null;
  const cands = pool(c).filter((x) => x.id === b.id || (x.d.k !== 'disputed' && (c.kids ? comparableKids(x, b) : comparable(x, b))));
  const opts = options(r, b, cands, nOpts(c), (x) => x.id);
  return opts.length >= 2 ? { t: 'byYear', b: b.id, opts } : null;
}
export function askAbout(c: Ctx, r: () => number, b: LibBook): Question {
  return { t: 'about', b: b.id, opts: options(r, b, pool(c), nOpts(c), (x) => x.id) };
}
export function askEarlier(c: Ctx, r: () => number, within: LibBook[]): Question | null {
  const ok = c.kids ? comparableKids : comparable;
  const pairs: [LibBook, LibBook][] = [];
  for (const a of within) for (const b of pool(c)) if (a.id !== b.id && ok(a, b)) pairs.push([a, b]);
  if (!pairs.length) return null;
  const [a, b] = pairs[Math.floor(r() * pairs.length)];
  return { t: 'earlier', pair: r() < 0.5 ? [a.id, b.id] : [b.id, a.id] };
}
/** четыре книги, попарно сравнимые (хоть одна — из `within`) */
export function askOrder(c: Ctx, r: () => number, within: LibBook[], n = 4): Question | null {
  const ok = c.kids ? comparableKids : comparable;
  for (let tries = 0; tries < 60; tries++) {
    const start = within[Math.floor(r() * within.length)];
    const pick = [start];
    for (const b of shuffle(r, pool(c))) {
      if (pick.length >= n) break;
      if (pick.every((x) => x.id !== b.id && ok(x, b))) pick.push(b);
    }
    if (pick.length >= n) return { t: 'order', ids: shuffle(r, pick.map((b) => b.id)) };
  }
  return null;
}
/** соединить 4 названия с авторами (авторы разные) */
export function askPairs(c: Ctx, r: () => number, within: LibBook[]): Question | null {
  const pick: LibBook[] = [];
  for (const b of shuffle(r, within)) if (pick.length < 4 && !namesAuthor(b) && pick.every((x) => x.ak !== b.ak)) pick.push(b);
  for (const b of shuffle(r, pool(c))) if (pick.length < 4 && !namesAuthor(b) && pick.every((x) => x.ak !== b.ak && x.id !== b.id)) pick.push(b);
  return pick.length >= 3 ? { t: 'pairs', ids: pick.map((b) => b.id) } : null;
}
/** «Найди ошибку»: одна строка карточки — от другой книги (с другим автором / временем / содержанием) */
export function askFix(c: Ctx, r: () => number, b: LibBook): Question {
  const kinds: Fact[] = b.d.k === 'disputed' ? ['a', 's'] : ['a', 'd', 's'];
  const wrong = kinds.filter((k) => k !== 'a' || !namesAuthor(b))[Math.floor(r() * (kinds.length - (namesAuthor(b) ? 1 : 0)))];
  const others = pool(c).filter((x) => x.id !== b.id && (wrong === 'a' ? x.ak !== b.ak : wrong === 'd' ? x.d.k !== 'disputed' && whenLabel(x, c.lang, c.kids) !== whenLabel(b, c.lang, c.kids) && comparable(x, b) : true));
  if (!others.length) return { t: 'fix', b: b.id, wrong: 'a', from: pool(c).find((x) => x.ak !== b.ak)!.id };
  const from = others[Math.floor(r() * others.length)];
  return { t: 'fix', b: b.id, wrong, from: from.id };
}

// ── уроки полки ─────────────────────────────────────────────────────────────────────────────────────────────────

export type LessonKind = 'intro1' | 'intro2' | 'who' | 'when' | 'what';
export const LESSONS_ADULTS: LessonKind[] = ['intro1', 'intro2', 'who', 'when', 'what'];
export const LESSONS_KIDS: LessonKind[] = ['intro1', 'who', 'what'];
export const lessonsOf = (kids: boolean) => (kids ? LESSONS_KIDS : LESSONS_ADULTS);

const compact = <T,>(xs: (T | null)[]) => xs.filter((x): x is T => x !== null);

/** Урок `kind` полки: карточки и вопросы. Зерно — полка, урок и номер попытки. */
export function makeLesson(c: Ctx, shelf: number, kind: LessonKind, attempt = 0): Question[] {
  const books = shelfBooks(c.lib, shelf, c.kids);
  const r = rng(hashStr(`${c.lib.id}:${shelf}:${kind}:${attempt}:${c.kids ? 'k' : 'a'}`));
  const half = Math.ceil(books.length / 2);
  switch (kind) {
    case 'intro1':
    case 'intro2': {
      const part = c.kids ? books : kind === 'intro1' ? books.slice(0, half) : books.slice(half);
      // карточка — и сразу «кто написал?»; в конце — «о чём?» и время вперемешку
      const out: Question[] = [];
      for (const b of part) out.push({ t: 'card', b: b.id }, askAuthor(c, r, b));
      const tail = compact([...part.map((b) => askAbout(c, r, b)), ...(c.kids ? [] : part.slice(0, 2).map((b) => askWhen(c, r, b)))]);
      return [...out, ...shuffle(r, tail)];
    }
    case 'who':
      return compact([...shuffle(r, books).map((b, i) => (i % 2 ? askWork(c, r, b) : askAuthor(c, r, b))), askPairs(c, r, books)]);
    case 'when':
      return compact([
        ...shuffle(r, books).map((b, i) => (i % 2 ? askByYear(c, r, b) : askWhen(c, r, b))),
        askEarlier(c, r, books),
        askEarlier(c, r, books),
        askOrder(c, r, books),
      ]);
    case 'what':
      return c.kids
        ? compact([...shuffle(r, books).map((b) => askAbout(c, r, b)), ...books.map((b) => askWhen(c, r, b)), askEarlier(c, r, books)])
        : compact([...shuffle(r, books).map((b) => askAbout(c, r, b)), ...shuffle(r, books).slice(0, 3).map((b) => askFix(c, r, b))]);
  }
}

/** Экзамен полки: о каждой книге — автор, время или содержание по кругу, и задания на порядок. */
export function makeExam(c: Ctx, shelf: number, attempt = 0): Question[] {
  const books = shelfBooks(c.lib, shelf, c.kids);
  const r = rng(hashStr(`${c.lib.id}:${shelf}:exam:${attempt}:${c.kids ? 'k' : 'a'}`));
  const out: (Question | null)[] = [];
  shuffle(r, books).forEach((b, i) => {
    const k = (i + attempt) % 3;
    out.push(k === 0 ? (r() < 0.5 ? askAuthor(c, r, b) : askWork(c, r, b)) : k === 1 ? (askWhen(c, r, b) ?? askAuthor(c, r, b)) : askAbout(c, r, b));
    if (c.kids) out.push(k === 0 ? askAbout(c, r, b) : askAuthor(c, r, b));
  });
  if (!c.kids) out.push(askEarlier(c, r, books), askOrder(c, r, books), askFix(c, r, books[Math.floor(r() * books.length)]), askPairs(c, r, books));
  return shuffle(r, compact(out));
}

/** Повторение: вопросы по фактам, которые пора повторить (до `max`). */
export function makeReview(c: Ctx, store: LibStore, today: number, max = 10): Question[] {
  const due = dueItems(c.lib, store, today, c.kids).slice(0, max);
  const r = rng(hashStr(`${c.lib.id}:review:${today}`));
  return compact(
    due.map(([id, f]) => {
      const b = book(c.lib, id);
      return f === 'a' ? (r() < 0.5 ? askAuthor(c, r, b) : askWork(c, r, b)) : f === 'd' ? (askWhen(c, r, b) ?? askByYear(c, r, b)) : askAbout(c, r, b);
    }),
  );
}

// ── прогресс ────────────────────────────────────────────────────────────────────────────────────────────────────

export const LIB_KEY = 'niflaot:library';
export interface LibStore {
  /** книга → верно отвеченные факты (биты: автор 1, время 2, о чём 4) */
  b: Record<string, number>;
  /** `<библиотека>:<полка>[:k]` → пройденные уроки (биты по номеру урока) */
  l: Record<string, number>;
  /** `<библиотека>:<полка>[:k]` → [лучший результат экзамена, %; день первой сдачи — 0, если не сдан] */
  x: Record<string, [number, number]>;
  /** `<книга>:<факт>` → [коробка 1…5, день повтора] */
  r: Record<string, [number, number]>;
}
export const emptyStore = (): LibStore => ({ b: {}, l: {}, x: {}, r: {} });
export const unitKey = (lib: Library, shelf: number, kids: boolean) => `${lib.id}:${shelf}${kids ? ':k' : ''}`;

export function normStore(v: unknown): LibStore {
  const o = (v && typeof v === 'object' ? v : {}) as Partial<LibStore>;
  const rec = (x: unknown) => (x && typeof x === 'object' ? (x as Record<string, never>) : {});
  return { b: rec(o.b), l: rec(o.l), x: rec(o.x), r: rec(o.r) };
}

/** Ответ на вопрос: верно с первой попытки — факты отмечены; ошибка — в повторение (или на интервал раньше). */
export function recordAnswer(store: LibStore, q: Question, right: boolean, today: number, review = false): LibStore {
  const s: LibStore = { b: { ...store.b }, l: store.l, x: store.x, r: { ...store.r } };
  for (const [id, f] of factsOf(q)) {
    const key = `${id}:${f}`;
    const cur = s.r[key];
    if (right) {
      s.b[id] = (s.b[id] ?? 0) | BIT[f];
      if (review && cur) {
        const box = cur[0] + 1;
        if (box > REVIEW_DAYS.length) delete s.r[key];
        else s.r[key] = [box, today + REVIEW_DAYS[box - 1]];
      }
    } else {
      const box = cur ? Math.max(1, cur[0] - 1) : 1;
      s.r[key] = [box, today + REVIEW_DAYS[box - 1]];
    }
  }
  return s;
}

export function finishLesson(store: LibStore, lib: Library, shelf: number, kids: boolean, idx: number): LibStore {
  const k = unitKey(lib, shelf, kids);
  return { ...store, l: { ...store.l, [k]: (store.l[k] ?? 0) | (1 << idx) } };
}

/** Итог экзамена: лучший результат; сдан — книги полки изучены. */
export function finishExam(store: LibStore, lib: Library, shelf: number, kids: boolean, pct: number, today: number): LibStore {
  const k = unitKey(lib, shelf, kids);
  const [best, first] = store.x[k] ?? [0, 0];
  const passed = pct >= EXAM_PASS * 100;
  const s: LibStore = { ...store, x: { ...store.x, [k]: [Math.max(best, pct), first || (passed ? today : 0)] } };
  if (passed) {
    s.b = { ...s.b };
    for (const b of shelfBooks(lib, shelf, kids)) s.b[b.id] = (s.b[b.id] ?? 0) | needOf(b);
  }
  return s;
}

export const examPassed = (store: LibStore, lib: Library, shelf: number, kids: boolean) => (store.x[unitKey(lib, shelf, kids)]?.[1] ?? 0) > 0;
export const examBest = (store: LibStore, lib: Library, shelf: number, kids: boolean) => store.x[unitKey(lib, shelf, kids)]?.[0] ?? 0;
export const lessonDone = (store: LibStore, lib: Library, shelf: number, kids: boolean, idx: number) => ((store.l[unitKey(lib, shelf, kids)] ?? 0) & (1 << idx)) !== 0;
export const bookLearned = (store: LibStore, b: LibBook) => ((store.b[b.id] ?? 0) & needOf(b)) === needOf(b);
/** полка открыта: первая — всегда, следующая — когда сдан экзамен предыдущей (экзамен любой полки — всегда) */
export const shelfOpen = (store: LibStore, lib: Library, shelf: number, kids: boolean) => shelf === 0 || examPassed(store, lib, shelf - 1, kids) || examPassed(store, lib, shelf, kids);

/** факты к повторению на сегодня (сначала — ждущие дольше) */
export function dueItems(lib: Library, store: LibStore, today: number, kids = false): [string, Fact][] {
  const ids = new Set(programme(lib, kids).map((b) => b.id));
  return Object.entries(store.r)
    .filter(([k, v]) => v[1] <= today && ids.has(k.slice(0, k.lastIndexOf(':'))))
    .sort((a, b) => a[1][1] - b[1][1])
    .map(([k]) => [k.slice(0, k.lastIndexOf(':')), k.slice(k.lastIndexOf(':') + 1) as Fact]);
}

export interface LibProgress {
  books: number;
  learned: number;
  shelves: number;
  passed: number;
  /** результаты экзаменов по полкам, % (0 — не сдавался) */
  exams: number[];
  /** первая непройденная полка, −1 — все */
  next: number;
  finished: boolean;
  /** день, когда сдан последний экзамен (сертификат) */
  doneDay: number;
}
export function progressOf(lib: Library, store: LibStore, kids: boolean): LibProgress {
  const prog = programme(lib, kids);
  const exams = lib.shelves.map((_, i) => examBest(store, lib, i, kids));
  const passedIdx = lib.shelves.map((_, i) => examPassed(store, lib, i, kids));
  const passed = passedIdx.filter(Boolean).length;
  const finished = passed === lib.shelves.length;
  return {
    books: prog.length,
    learned: prog.filter((b) => bookLearned(store, b)).length,
    shelves: lib.shelves.length,
    passed,
    exams,
    next: passedIdx.indexOf(false),
    finished,
    doneDay: finished ? Math.max(...lib.shelves.map((_, i) => store.x[unitKey(lib, i, kids)]?.[1] ?? 0)) : 0,
  };
}

/** Слияние двух копий (устройство и аккаунт): всё отвеченное из обеих, лучший экзамен, повторение — меньшая коробка. */
export function mergeLibrary(a: LibStore, b: LibStore): LibStore {
  const out = emptyStore();
  for (const k of new Set([...Object.keys(a.b), ...Object.keys(b.b)])) out.b[k] = (a.b[k] ?? 0) | (b.b[k] ?? 0);
  for (const k of new Set([...Object.keys(a.l), ...Object.keys(b.l)])) out.l[k] = (a.l[k] ?? 0) | (b.l[k] ?? 0);
  for (const k of new Set([...Object.keys(a.x), ...Object.keys(b.x)])) {
    const x = a.x[k] ?? [0, 0];
    const y = b.x[k] ?? [0, 0];
    const firsts = [x[1], y[1]].filter((d) => d > 0);
    out.x[k] = [Math.max(x[0], y[0]), firsts.length ? Math.min(...firsts) : 0];
  }
  for (const k of new Set([...Object.keys(a.r), ...Object.keys(b.r)])) {
    const x = a.r[k];
    const y = b.r[k];
    out.r[k] = !x ? y : !y ? x : x[0] !== y[0] ? (x[0] < y[0] ? x : y) : x[1] <= y[1] ? x : y;
  }
  return out;
}
