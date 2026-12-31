/**
 * Курсы-«библиотеки» Академии: «Еврейская библиотека» (`#/books`, src/library/jewish.ts) — 57 книг на пяти полках
 * и раздел «Библиотека Хабада» (ещё 35 трудов, пять полок; src/library/chabad.ts)
 * (техзадание владельца, 09.12.2026). Чистые функции: даты и подписи, вопросы, уроки полки, экзамен, повторение,
 * прогресс и его слияние между устройствами. Страница — src/components/LibraryPage.tsx.
 *
 * Путь полки (взрослые, 8 книг): «Знакомство 1–4» и «5–8» (карточка — и сразу вопрос), «Кто написал?», «Когда?»,
 * «О чём?» — потом экзамен (≥ 80 %); экзамен любой полки можно сдать сразу («Я знаю — хочу повторить»): сдан —
 * полка пройдена и открыта следующая. Дети — 4 книги полки (`kid`), век вместо года, 3 варианта, короткий экзамен.
 * Книга изучена, когда на её вопросы — автор, время, о чём — ответили верно с первой попытки (у книг со спорной
 * датой — без времени) и последний ответ о каждом факте был верным. Повторяется всё отвеченное (владелец, 13.12.2026):
 * верный ответ — повтор через 3, 7, 21, 60, 120 дней; ошибка — завтра, с начала. Экзамен засчитывает только
 * то, о чём спросил. Подстройка под игрока: уровень 1–3 (`Ctx.level`), входной тест, «Книга дня», блиц.
 * Ничего от себя: всё — из данных книг.
 */

export type Lang = 'ru' | 'en' | 'de' | 'uk';
export type L3 = Record<Lang, string>;
export const LANGS: Lang[] = ['ru', 'en', 'de', 'uk'];
/** язык текстов курса: украинский интерфейс — украинский (переведён весь курс, 15.12.2026), иначе — язык содержимого */
export const libLang = (ui: string, locale: string): Lang => (ui === 'uk' ? 'uk' : (locale as Lang));

/** exact — год; approx — около; range — период; trad — по традиции (годы «Седер олам»); disputed — спорно: без вопросов «когда» */
export type DateKind = 'exact' | 'approx' | 'range' | 'trad' | 'disputed';
/** автор, составитель, традиция, коллектив, школа, неизвестный, учение, записанное учениками */
export type AuthorType = 'author' | 'compiler' | 'tradition' | 'collective' | 'school' | 'anon' | 'teaching';
export type Era = 'tanakh' | 'zugot' | 'tannaim' | 'amoraim' | 'geonim' | 'rishonim' | 'acharonim';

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
  // ── курс о мудрецах (`Library.people`, src/library/moshe): «книга» — человек, «автор» — его учитель ──
  /** место в цепочке, с 1: «кто раньше?» и «расставьте» — по нему, а не по годам */
  seq?: number;
  /** краткая биография */
  bio?: L3;
  /** «Кто учитель?» не спрашивается, и подпись учителя не бывает вариантом (ответ в имени или учителя-человека нет) */
  noA?: boolean;
  /** ключи других учителей: верны и они, поэтому неверным вариантом не бывают */
  also?: string[];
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
  /** курс о людях: свои слова на странице (ключи `lm.*` вместо `lib.*`) */
  people?: boolean;
}

/** проходной балл экзамена */
export const EXAM_PASS = 0.8;
/** экзамен от 90 % — +3 Pelecoin (каждая полка — раз в день; вдобавок к награде за первую сдачу) */
export const EXAM_COIN = 0.9;
/** интервалы повторения, дней: коробка 1…6 (1 — ошибка, завтра; 6 — выучено, раз в 120 дней — и дальше так же) */
export const REVIEW_DAYS = [1, 3, 7, 21, 60, 120];
/** уровень игрока: 1 — лёгкий, 2 — средний, 3 — трудный */
export type Level = 1 | 2 | 3;
/** урок или экзамен от 90 % — уровень выше, меньше 60 % — ниже */
export const LEVEL_UP = 0.9;
export const LEVEL_DOWN = 0.6;
/** новых книг в одном уроке-знакомстве — не больше */
export const INTRO_SIZE = 4;
/** вопросов о книгах в уроках «Кто? Когда? О чём?» — не больше (плюс 1–3 задания на порядок) */
export const LESSON_BOOKS = 9;
/** экзамен: столько верных подряд с начала — сдан досрочно */
export const EXAM_EARLY = 10;
/** блиц — секунд */
export const BLITZ_SEC = 60;

// ── годы и века ────────────────────────────────────────────────────────────────────────────────────────────────

/** еврейский год от сотворения мира (≈; 188 → 3948, −1313 → 2448) */
export const jewishYear = (y: number) => (y < 0 ? 3761 + y : y + 3760);
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];
export const centuryOf = (y: number) => (y > 0 ? Math.ceil(y / 100) : -Math.ceil(-y / 100));
const ord = (n: number) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? 'th' : n % 10 === 1 ? 'st' : n % 10 === 2 ? 'nd' : n % 10 === 3 ? 'rd' : 'th'}`;
const BCE: L3 = { ru: ' до н. э.', en: ' BCE', de: ' v. d. Z.', uk: ' до н. е.' };

/** «XII век», «XII–XIII века», «XIII век до н. э.» */
export function centuryLabel(from: number, to: number, lang: Lang): string {
  const a = centuryOf(from);
  const b = centuryOf(to);
  const bce = b < 0 ? BCE[lang] : a < 0 ? '' : '';
  const name = (c: number) => (lang === 'en' ? ord(Math.abs(c)) : lang === 'de' ? `${Math.abs(c)}.` : ROMAN[Math.abs(c)]);
  const word = lang === 'ru' ? (one: boolean) => (one ? ' век' : ' века') : lang === 'uk' ? () => ' століття' : lang === 'en' ? (one: boolean) => (one ? ' century' : ' centuries') : () => ' Jahrhundert';
  if (a === b) return `${name(a)}${word(true)}${bce}`;
  // через границу эры — каждая часть со своим «до н. э.»
  const left = a < 0 && b > 0 ? `${name(a)}${BCE[lang]}` : name(a);
  return `${left}–${name(b)}${word(false)}${bce}`;
}

const yr = (y: number, lang: Lang) => (y < 0 ? `${-y}${BCE[lang]}` : String(y));

/** Короткая подпись времени — вариант ответа: «1864», «≈ 1563», «1070–1105», «XII–XIII века». Дети — только век. */
export function whenLabel(b: LibBook, lang: Lang, kids = false): string {
  const { k, from, to } = b.d;
  if (kids || k === 'disputed') return centuryLabel(from, to, lang);
  if (k === 'exact') return yr(from, lang);
  if (k === 'approx') return `≈ ${yr(from, lang)}`;
  if (k === 'trad' && from === to) return `≈ ${yr(from, lang)}`;
  if (to - from <= 60 && (from > 0 || to < 0)) return from < 0 ? `${-from}–${-to}${BCE[lang]}` : `${from}–${to}`;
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

/** кто / что раньше: у мудрецов — место в цепочке, у книг — непересекающиеся годы */
const orderable = (a: LibBook, b: LibBook, kids: boolean) => (a.seq && b.seq ? a.seq !== b.seq : kids ? comparableKids(a, b) : comparable(a, b));
const placeOf = (b: LibBook) => b.seq ?? b.d.from;
/** x годится неверным вариантом к b в вопросе об авторе / учителе: не он сам и не другой верный ответ */
const otherA = (x: LibBook, b: LibBook) => x.ak !== b.ak && !x.noA && x.ak !== b.id && x.id !== b.ak && !b.also?.includes(x.ak) && !x.also?.includes(b.ak);
/** ученики мудреца — те, у кого он учитель, первый или один из других */
export const studentsOf = (lib: Library, b: LibBook) => lib.books.filter((x) => x.ak === b.id || x.also?.includes(b.id));

// ── вопросы ─────────────────────────────────────────────────────────────────────────────────────────────────────

export type Fact = 'a' | 'd' | 's';
const BIT: Record<Fact, number> = { a: 1, d: 2, s: 4 };
/** название называет автора («Комментарий Раши на Тору»): вопрос «кто написал?» отвечен в самом названии */
/** the title names the author — «Шу"т Цемах Цедек», or a series every Rebbe has, with the author in brackets: «Сефер ґа-маамарим (Раяц)» (owner, 13.12.2026: «неоднозначный вопрос, у всех Ребе есть маамары») — no «кто написал?» about it */
export const namesAuthor = (b: LibBook) => b.noA || b.t.ru.toLowerCase().includes(b.a.ru.toLowerCase());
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
  | { t: 'fix'; b: string; wrong: Fact; from: string }
  /** вписать автора самому (трудный уровень) */
  | { t: 'type'; b: string };

/** какие факты проверяет вопрос */
export function factsOf(q: Question): [string, Fact][] {
  switch (q.t) {
    case 'card':
      return [];
    case 'author':
    case 'work':
    case 'type':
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
      return a.seq && b.seq ? (a.seq < b.seq ? a.id : b.id) : a.d.to < b.d.from ? a.id : b.id;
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
export const byTime = (lib: Library, ids: string[]) => [...ids].sort((x, y) => placeOf(book(lib, x)) - placeOf(book(lib, y)));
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
function options(r: () => number, right: LibBook, pool: LibBook[], n: number, key: (b: LibBook) => string, level: Level = 2): string[] {
  const seen = new Set([key(right)]);
  const others: string[] = [];
  // средний уровень: сначала книги той же полки (труднее), потом остальные; лёгкий — наоборот, сначала далёкие;
  // трудный — той же полки, и из них — ближайшие по времени
  const near = shuffle(r, pool.filter((b) => b.shelf === right.shelf && b.id !== right.id));
  const far = shuffle(r, pool.filter((b) => b.shelf !== right.shelf));
  const close = (b: LibBook) => Math.abs(b.d.from - right.d.from);
  const order = level === 1 ? [...far, ...near] : level === 3 ? [...near.sort((x, y) => close(x) - close(y)), ...far.sort((x, y) => close(x) - close(y))] : [...near, ...far];
  for (const b of order) {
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
  /** уровень игрока; нет — средний */
  level?: Level;
}
const lv = (c: Ctx): Level => c.level ?? 2;
/** вариантов ответа: взрослые — 3, 4, 5; дети — 2, 3, 4 */
export const nOpts = (c: Ctx) => (c.kids ? 1 : 2) + lv(c);
const pool = (c: Ctx) => programme(c.lib, c.kids);

export function askAuthor(c: Ctx, r: () => number, b: LibBook): Question {
  if (namesAuthor(b)) return askAbout(c, r, b);
  return { t: 'author', b: b.id, opts: options(r, b, pool(c).filter((x) => x.id === b.id || otherA(x, b)), nOpts(c), (x) => x.ak, lv(c)) };
}
/** автор → книга: только если у автора одна книга среди вариантов */
export function askWork(c: Ctx, r: () => number, b: LibBook): Question {
  if (namesAuthor(b)) return askAbout(c, r, b);
  // книга, названная по автору, — не вариант: её легко отбросить по названию
  const others = pool(c).filter((x) => otherA(x, b) && !namesAuthor(x));
  return { t: 'work', b: b.id, opts: options(r, b, [b, ...others], nOpts(c), (x) => x.ak, lv(c)) };
}
export function askWhen(c: Ctx, r: () => number, b: LibBook): Question | null {
  if (b.d.k === 'disputed') return null;
  const ok = (x: LibBook) => x.d.k !== 'disputed' && (c.kids ? comparableKids(x, b) : comparable(x, b));
  const cands = pool(c).filter((x) => x.id === b.id || ok(x));
  const opts = options(r, b, cands, nOpts(c), (x) => whenLabel(x, c.lang, c.kids), lv(c));
  // варианты, которые друг с другом пересекаются, допустимы: спрашиваем про одну книгу
  return opts.length >= 2 ? { t: 'when', b: b.id, opts } : null;
}
export function askByYear(c: Ctx, r: () => number, b: LibBook): Question | null {
  if (b.d.k === 'disputed') return null;
  const cands = pool(c).filter((x) => x.id === b.id || (x.d.k !== 'disputed' && (c.kids ? comparableKids(x, b) : comparable(x, b))));
  const opts = options(r, b, cands, nOpts(c), (x) => x.id, lv(c));
  return opts.length >= 2 ? { t: 'byYear', b: b.id, opts } : null;
}
export function askAbout(c: Ctx, r: () => number, b: LibBook): Question {
  return { t: 'about', b: b.id, opts: options(r, b, pool(c), nOpts(c), (x) => x.id, lv(c)) };
}
export function askEarlier(c: Ctx, r: () => number, within: LibBook[]): Question | null {
  const ok = (a: LibBook, b: LibBook) => orderable(a, b, c.kids);
  const pairs: [LibBook, LibBook][] = [];
  for (const a of within) for (const b of pool(c)) if (a.id !== b.id && ok(a, b)) pairs.push([a, b]);
  if (!pairs.length) return null;
  const [a, b] = pairs[Math.floor(r() * pairs.length)];
  return { t: 'earlier', pair: r() < 0.5 ? [a.id, b.id] : [b.id, a.id] };
}
/** четыре книги, попарно сравнимые (хоть одна — из `within`) */
export function askOrder(c: Ctx, r: () => number, within: LibBook[], n = 2 + lv(c)): Question | null {
  const ok = (a: LibBook, b: LibBook) => orderable(a, b, c.kids);
  if (!within.length) return null;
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
/** вписать автора: только книга, у которой автор — имя (не «мудрецы разных поколений»), и не названная по автору */
export function askType(c: Ctx, r: () => number, b: LibBook): Question {
  return typeable(b) ? { t: 'type', b: b.id } : askAuthor(c, r, b);
}
const typeable = (b: LibBook) => !namesAuthor(b) && (b.at === 'author' || b.at === 'compiler') && nameWords(b.a.ru).length > 0;

/** слово имени для сравнения: строчные, ґ → г, ё → е, без знаков */
const norm = (w: string) => w.toLowerCase().replace(/ґ/g, 'г').replace(/ё/g, 'е').replace(/[іїы]/g, 'и').replace(/є/g, 'е').replace(/э/g, 'е').replace(/[ʼ'’"«»().,;:—–-]/g, ' ');
const STOP = new Set(
  ['рабі', 'раббі', 'рабейну', 'з', 'із', 'та', 'рабби', 'рав', 'рабейну', 'раббейну', 'ребе', 'rabbi', 'rav', 'rabbeinu', 'rebbe', 'rabbejnu', 'из', 'цар', 'царь', 'пророк', 'prophet', 'king', 'konig', 'könig', 'сын', 'син', 'son', 'sohn', 'бен', 'бар', 'ben', 'bar', 'of', 'from', 'aus', 'von', 'the', 'der', 'die', 'и', 'and', 'und', 'га', 'ha', 'hа'].map((w) => norm(w).trim()),
);
export const nameWords = (x: string) => norm(x).split(/\s+/).filter((w) => w.length >= 3 && !STOP.has(w));
/** вписанный автор засчитан: каждое значимое слово — из имени автора (на любом языке), и хоть одно слово есть */
export function typedRight(input: string, b: LibBook): boolean {
  const said = nameWords(input);
  if (!said.length) return false;
  // у мудреца — только слова имени учителя: полная подпись — целое предложение
  if (b.seq) return said.every((w) => LANGS.some((l) => nameWords(b.a[l]).includes(w)));
  const known = new Set([...nameWords(b.a.ru), ...nameWords(b.a.en), ...nameWords(b.a.de), ...nameWords(b.a.uk), ...nameWords(b.af.ru), ...nameWords(b.af.en), ...nameWords(b.af.de), ...nameWords(b.af.uk)]);
  return said.every((w) => known.has(w));
}

/** соединить 4 названия с авторами (авторы разные) */
export function askPairs(c: Ctx, r: () => number, within: LibBook[]): Question | null {
  const pick: LibBook[] = [];
  for (const b of shuffle(r, within)) if (pick.length < 4 && !namesAuthor(b) && pick.every((x) => otherA(x, b))) pick.push(b);
  for (const b of shuffle(r, pool(c))) if (pick.length < 4 && !namesAuthor(b) && pick.every((x) => otherA(x, b) && x.id !== b.id)) pick.push(b);
  return pick.length >= 3 ? { t: 'pairs', ids: pick.map((b) => b.id) } : null;
}
/** «Найди ошибку»: одна строка карточки — от другой книги (с другим автором / временем / содержанием) */
export function askFix(c: Ctx, r: () => number, b: LibBook): Question {
  const kinds: Fact[] = b.d.k === 'disputed' ? ['a', 's'] : ['a', 'd', 's'];
  const wrong = kinds.filter((k) => k !== 'a' || !namesAuthor(b))[Math.floor(r() * (kinds.length - (namesAuthor(b) ? 1 : 0)))];
  const others = pool(c).filter((x) => x.id !== b.id && (wrong === 'a' ? otherA(x, b) : wrong === 'd' ? x.d.k !== 'disputed' && whenLabel(x, c.lang, c.kids) !== whenLabel(b, c.lang, c.kids) && comparable(x, b) : true));
  if (!others.length) return { t: 'fix', b: b.id, wrong: 'a', from: pool(c).find((x) => x.ak !== b.ak)!.id };
  const from = others[Math.floor(r() * others.length)];
  return { t: 'fix', b: b.id, wrong, from: from.id };
}

// ── уроки полки ─────────────────────────────────────────────────────────────────────────────────────────────────

export type LessonKind = 'intro' | 'who' | 'when' | 'what';
/** урок полки: знакомство (часть — по `INTRO_SIZE` книг), «Кто написал?», «Когда?», «О чём?»; детям — без «Когда?» */
export interface LessonRef {
  k: LessonKind;
  /** часть знакомства: 0, 1, … */
  part: number;
}
/** число частей знакомства и книги каждой — поровну (13 книг: 4, 3, 3, 3) */
export function introParts(n: number): [number, number][] {
  const parts = Math.max(1, Math.ceil(n / INTRO_SIZE));
  const out: [number, number][] = [];
  let a = 0;
  for (let i = 0; i < parts; i++) {
    const size = Math.floor(n / parts) + (i < n % parts ? 1 : 0);
    out.push([a, a + size]);
    a += size;
  }
  return out;
}
export function lessonsOf(lib: Library, shelf: number, kids: boolean): LessonRef[] {
  const intros = introParts(shelfBooks(lib, shelf, kids).length).map((_, part) => ({ k: 'intro' as const, part }));
  return [...intros, { k: 'who', part: 0 }, ...(kids ? [] : [{ k: 'when' as const, part: 0 }]), { k: 'what', part: 0 }];
}
/** бит урока в `L`: знакомство — номер части, остальные — 8, 9, 10 (номера не сдвигаются, если книг на полке станет больше) */
export const lessonBit = (ref: LessonRef) => (ref.k === 'intro' ? ref.part : ref.k === 'who' ? 8 : ref.k === 'when' ? 9 : 10);

const compact = <T,>(xs: (T | null)[]) => xs.filter((x): x is T => x !== null);

/** Урок полки: карточки и вопросы. Зерно — полка, урок и номер попытки. */
export function makeLesson(c: Ctx, shelf: number, ref: LessonRef, attempt = 0): Question[] {
  const books = shelfBooks(c.lib, shelf, c.kids);
  const r = rng(hashStr(`${c.lib.id}:${shelf}:${ref.k}${ref.part}:${attempt}:${c.kids ? 'k' : 'a'}`));
  // в уроках «Кто? Когда? О чём?» — не больше `LESSON_BOOKS` книг, каждая попытка — другие
  const some = shuffle(r, books).slice(0, LESSON_BOOKS);
  const hard = !c.kids && lv(c) === 3;
  switch (ref.k) {
    case 'intro': {
      const [a, b] = introParts(books.length)[ref.part] ?? [0, 0];
      const part = books.slice(a, b);
      // карточка — и сразу «кто написал?»; в конце — «о чём?» и время вперемешку
      const out: Question[] = [];
      for (const x of part) out.push({ t: 'card', b: x.id }, askAuthor(c, r, x));
      const tail = compact([...part.map((x) => askAbout(c, r, x)), ...(c.kids ? [] : part.slice(0, 2).map((x) => askWhen(c, r, x)))]);
      return [...out, ...shuffle(r, tail)];
    }
    case 'who':
      // трудный уровень: первые две книги — вписать автора самому
      const typing = hard ? some.filter(typeable).slice(0, 2).map((b) => b.id) : [];
      return compact([...some.map((b, i) => (typing.includes(b.id) ? askType(c, r, b) : i % 2 ? askWork(c, r, b) : askAuthor(c, r, b))), askPairs(c, r, books)]);
    case 'when':
      return compact([
        ...some.map((b, i) => (i % 2 ? askByYear(c, r, b) : askWhen(c, r, b))),
        askEarlier(c, r, books),
        askOrder(c, r, books),
      ]);
    case 'what':
      return c.kids
        ? compact([...some.map((b) => askAbout(c, r, b)), ...some.slice(0, 3).map((b) => askWhen(c, r, b)), askEarlier(c, r, books)])
        : compact([...some.map((b) => askAbout(c, r, b)), ...shuffle(r, books).slice(0, 2 + lv(c)).map((b) => askFix(c, r, b))]);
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

/** Экзамен — после ошибки: ещё вопрос о той же книге, о другом её факте (до 4 таких на экзамен) */
export function examFollowUp(c: Ctx, q: Question, attempt: number): Question | null {
  const f = factsOf(q);
  if (f.length !== 1) return null;
  const [id, fact] = f[0];
  const b = book(c.lib, id);
  const r = rng(hashStr(`${c.lib.id}:follow:${id}:${fact}:${attempt}`));
  return fact === 'a' ? askAbout(c, r, b) : fact === 's' ? askWhen(c, r, b) ?? askAuthor(c, r, b) : askAuthor(c, r, b);
}

/** Входной тест: от первой полки к последней — по три вопроса (детям — по два) о книгах каждой полки. */
export function makePlacement(c: Ctx, attempt = 0): Question[] {
  const r = rng(hashStr(`${c.lib.id}:placement:${attempt}:${c.kids ? 'k' : 'a'}`));
  const out: Question[] = [];
  c.lib.shelves.forEach((_, i) => {
    const books = shuffle(r, shelfBooks(c.lib, i, c.kids));
    if (!books.length) return;
    // по три вопроса (детям — по два), чтобы полку не открыла случайная удача
    out.push(r() < 0.5 ? askAuthor(c, r, books[0]) : askAbout(c, r, books[0]));
    if (books[1]) out.push(c.kids ? askAbout(c, r, books[1]) : askWhen(c, r, books[1]) ?? askAbout(c, r, books[1]));
    if (!c.kids && books[2]) out.push(r() < 0.5 ? askAbout(c, r, books[2]) : askAuthor(c, r, books[2]));
  });
  return out;
}
/** полка вопроса входного теста */
export const shelfOfQ = (lib: Library, q: Question) => {
  const f = factsOf(q);
  return f.length ? book(lib, f[0][0]).shelf : -1;
};
/** итог входного теста: полки, где всё верно, — «знаете» (день), и уровень по проценту верных */
export function finishPlacement(store: LibStore, lib: Library, kids: boolean, results: [number, boolean][], today: number, at = nowSec()): LibStore {
  const s: LibStore = { ...store, p: { ...(store.p ?? {}) } };
  // «знаете» — полки подряд с первой, где все ответы верны: первая же полка с ошибкой — с неё и начинать
  for (let i = 0; i < lib.shelves.length; i++) {
    const mine = results.filter(([sh]) => sh === i);
    if (!mine.length || !mine.every(([, ok]) => ok)) break;
    s.p![unitKey(lib, i, kids)] = today;
  }
  const pct = results.length ? results.filter(([, ok]) => ok).length / results.length : 0;
  s.lv = [pct >= 0.8 ? 3 : pct >= 0.5 ? 2 : 1, at];
  return s;
}

/** Блиц: случайный вопрос о книге из `books` (автор, о чём или когда) — бесконечно, по номеру */
export function blitzQuestion(c: Ctx, books: LibBook[], n: number, seed: number): Question {
  const r = rng(hashStr(`${c.lib.id}:blitz:${seed}:${n}`));
  const b = books[Math.floor(r() * books.length)];
  const k = r();
  return k < 0.4 ? askAuthor(c, r, b) : k < 0.7 ? askAbout(c, r, b) : askWhen(c, r, b) ?? askAuthor(c, r, b);
}
/** книги для блица: полки, где сдан экзамен или «знаете» по входному тесту; нет таких — первая полка */
export function blitzBooks(lib: Library, store: LibStore, kids: boolean): LibBook[] {
  const out = lib.shelves.flatMap((_, i) => (examPassed(store, lib, i, kids) || placed(store, lib, i, kids) ? shelfBooks(lib, i, kids) : []));
  return out.length >= 4 ? out : programme(lib, kids);
}

/** «Расставь всю полку»: самый длинный набор книг полки, которые честно сравнимы попарно (до 7) */
export function askShelfOrder(c: Ctx, shelf: number): Question | null {
  const r = rng(hashStr(`${c.lib.id}:shelforder:${shelf}:${Date.now() % 997}`));
  const all = shelfBooks(c.lib, shelf, c.kids);
  // мудрецы сравнимы все: семь случайных, каждый раз другие
  if (c.lib.people) return { t: 'order', ids: shuffle(r, all).slice(0, 7).map((b) => b.id) };
  const ok = c.kids ? comparableKids : comparable;
  const books = [...all].sort((a, b) => a.d.from - b.d.from);
  let best: LibBook[] = [];
  for (let i = 0; i < books.length; i++) {
    const pick = [books[i]];
    for (const b of books.slice(i + 1)) if (pick.length < 7 && pick.every((x) => ok(x, b))) pick.push(b);
    if (pick.length > best.length) best = pick;
  }
  if (best.length < 3) return null;
  return { t: 'order', ids: shuffle(r, best.map((b) => b.id)) };
}

/** «Книга дня»: одна книга на день, одна у всех; подсказки по очереди — эпоха, место, время, о чём, автор */
export const DAY_CLUES = ['era', 'place', 'when', 'about', 'author'] as const;
export type DayClue = (typeof DAY_CLUES)[number];
export function bookOfDay(lib: Library, kids: boolean, today: number): { b: LibBook; opts: string[] } {
  const prog = programme(lib, kids);
  const r = rng(hashStr(`${lib.id}:day:${today}`));
  const b = prog[Math.floor(r() * prog.length)];
  const others = shuffle(r, prog.filter((x) => x.id !== b.id)).slice(0, kids ? 3 : 5);
  return { b, opts: shuffle(r, [b.id, ...others.map((x) => x.id)]) };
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
  /** `<книга>:<факт>` → [коробка 1…6, день повтора, когда отвечено (с, Unix) — при слиянии важнее позднее] */
  r: Record<string, [number, number, number?]>;
  /** пройденные уроки, новая разметка (`lessonBit`); старая — `l` (знакомство 1–2, кто, когда, о чём) */
  L?: Record<string, number>;
  /** уровень игрока и когда он поставлен (с) */
  lv?: [Level, number];
  /** входной тест: полка → день, когда её «знаете» */
  p?: Record<string, number>;
  /** «Книга дня»: день → сколько подсказок понадобилось (6 — не угадана) */
  bd?: Record<string, number>;
  /** блиц «Еврейской библиотеки»: лучший счёт */
  bz?: number;
  /** блиц других курсов-библиотек: id → лучший счёт */
  bzl?: Record<string, number>;
}
export const emptyStore = (): LibStore => ({ b: {}, l: {}, x: {}, r: {} });
export const unitKey = (lib: Library, shelf: number, kids: boolean) => `${lib.id}:${shelf}${kids ? ':k' : ''}`;

export function normStore(v: unknown): LibStore {
  const o = (v && typeof v === 'object' ? v : {}) as Partial<LibStore>;
  const rec = (x: unknown) => (x && typeof x === 'object' ? (x as Record<string, never>) : {});
  const out: LibStore = { b: rec(o.b), l: rec(o.l), x: rec(o.x), r: rec(o.r) };
  if (o.L) out.L = rec(o.L);
  if (Array.isArray(o.lv) && [1, 2, 3].includes(o.lv[0])) out.lv = [o.lv[0], Number(o.lv[1]) || 0];
  if (o.p) out.p = rec(o.p);
  if (o.bd) out.bd = rec(o.bd);
  if (typeof o.bz === 'number') out.bz = o.bz;
  if (o.bzl) out.bzl = rec(o.bzl);
  return out;
}

export const nowSec = () => Math.floor(Date.now() / 1000);
/**
 * Ответ на вопрос. Верно — факт отмечен и встаёт в повторение: впервые — через 3 дня, в повторении — коробкой выше
 * (до 120 дней), в уроке — повтор не сдвигается. Ошибка — коробка 1, завтра: книга снова «повторить».
 */
export function recordAnswer(store: LibStore, q: Question, right: boolean, today: number, review = false, at = nowSec()): LibStore {
  const s: LibStore = { ...store, b: { ...store.b }, r: { ...store.r } };
  for (const [id, f] of factsOf(q)) {
    const key = `${id}:${f}`;
    const cur = s.r[key];
    if (right) {
      s.b[id] = (s.b[id] ?? 0) | BIT[f];
      if (review && cur) {
        const box = Math.min(cur[0] + 1, REVIEW_DAYS.length);
        s.r[key] = [box, today + REVIEW_DAYS[box - 1], at];
      } else if (!cur || cur[0] < 2) s.r[key] = [2, today + REVIEW_DAYS[1], at];
    } else s.r[key] = [1, today + REVIEW_DAYS[0], at];
  }
  return s;
}

/** выученное до этого правила (13.12.2026) — без повторения: ставит его в повторение, вразброс на 3 недели */
export function seedReviews(store: LibStore, lib: Library, today: number): LibStore {
  let s: LibStore | null = null;
  for (const b of lib.books) {
    const bits = store.b[b.id] ?? 0;
    for (const f of ['a', 'd', 's'] as Fact[]) {
      const key = `${b.id}:${f}`;
      if (!(bits & BIT[f] & needOf(b)) || store.r[key]) continue;
      s ??= { ...store, r: { ...store.r } };
      s.r[key] = [3, today + 1 + (hashStr(key) % 21), 0];
    }
  }
  return s ?? store;
}

/** старая разметка уроков (`l`): взрослые — знакомство 1 (первая половина), 2 (вторая), кто, когда, о чём; дети — знакомство, кто, о чём */
function legacyDone(store: LibStore, lib: Library, shelf: number, kids: boolean, ref: LessonRef): boolean {
  const bits = store.l[unitKey(lib, shelf, kids)] ?? 0;
  const has = (i: number) => (bits & (1 << i)) !== 0;
  if (kids) return ref.k === 'intro' ? has(0) : ref.k === 'who' ? has(1) : ref.k === 'what' ? has(2) : false;
  if (ref.k !== 'intro') return has(ref.k === 'who' ? 2 : ref.k === 'when' ? 3 : 4);
  const n = shelfBooks(lib, shelf, kids).length;
  const half = Math.ceil(n / 2);
  const [a, b] = introParts(n)[ref.part] ?? [0, 0];
  return b <= half ? has(0) : a >= half ? has(1) : has(0) && has(1);
}

export function finishLesson(store: LibStore, lib: Library, shelf: number, kids: boolean, idx: number): LibStore {
  const k = unitKey(lib, shelf, kids);
  const ref = lessonsOf(lib, shelf, kids)[idx];
  return { ...store, L: { ...(store.L ?? {}), [k]: (store.L?.[k] ?? 0) | (1 << lessonBit(ref)) } };
}

/** Итог экзамена: лучший результат и день первой сдачи; книги засчитывает не он, а верные ответы (только то, о чём спросил). */
export function finishExam(store: LibStore, lib: Library, shelf: number, kids: boolean, pct: number, today: number): LibStore {
  const k = unitKey(lib, shelf, kids);
  const [best, first] = store.x[k] ?? [0, 0];
  const passed = pct >= EXAM_PASS * 100;
  return { ...store, x: { ...store.x, [k]: [Math.max(best, pct), first || (passed ? today : 0)] } };
}

/** уровень после занятия: от 90 % — выше, меньше 60 % — ниже (занятие из 5 и больше вопросов) */
export function nextLevel(store: LibStore, asked: number, right: number, at = nowSec()): LibStore {
  if (asked < 5) return store;
  const cur = levelOf(store);
  const pct = right / asked;
  const to = (pct >= LEVEL_UP ? Math.min(3, cur + 1) : pct < LEVEL_DOWN ? Math.max(1, cur - 1) : cur) as Level;
  return to === cur ? store : { ...store, lv: [to, at] };
}
export const blitzBest = (store: LibStore, lib: Library) => (lib.people ? store.bzl?.[lib.id] : store.bz) ?? 0;
export const setBlitz = (store: LibStore, lib: Library, n: number): LibStore => (lib.people ? { ...store, bzl: { ...(store.bzl ?? {}), [lib.id]: n } } : { ...store, bz: n });
export const levelOf = (store: LibStore): Level => store.lv?.[0] ?? 2;
export const setLevel = (store: LibStore, level: Level, at = nowSec()): LibStore => ({ ...store, lv: [level, at] });

export const examPassed = (store: LibStore, lib: Library, shelf: number, kids: boolean) => (store.x[unitKey(lib, shelf, kids)]?.[1] ?? 0) > 0;
export const examBest = (store: LibStore, lib: Library, shelf: number, kids: boolean) => store.x[unitKey(lib, shelf, kids)]?.[0] ?? 0;
/** полку «знаете» по входному тесту */
export const placed = (store: LibStore, lib: Library, shelf: number, kids: boolean) => (store.p?.[unitKey(lib, shelf, kids)] ?? 0) > 0;
export function lessonDone(store: LibStore, lib: Library, shelf: number, kids: boolean, idx: number): boolean {
  const ref = lessonsOf(lib, shelf, kids)[idx];
  if (!ref) return false;
  return ((store.L?.[unitKey(lib, shelf, kids)] ?? 0) & (1 << lessonBit(ref))) !== 0 || legacyDone(store, lib, shelf, kids, ref);
}
/** факт забыт: последний ответ о нём — ошибка */
const forgotten = (store: LibStore, id: string, f: Fact) => store.r[`${id}:${f}`]?.[0] === 1;
export const bookLearned = (store: LibStore, b: LibBook) =>
  ((store.b[b.id] ?? 0) & needOf(b)) === needOf(b) && !(['a', 'd', 's'] as Fact[]).some((f) => needOf(b) & BIT[f] && forgotten(store, b.id, f));
/** полка открыта: первая — всегда, следующая — когда сдан экзамен предыдущей или её «знаете» по входному тесту (экзамен любой полки — всегда) */
export const shelfOpen = (store: LibStore, lib: Library, shelf: number, kids: boolean) =>
  shelf === 0 || examPassed(store, lib, shelf - 1, kids) || placed(store, lib, shelf - 1, kids) || examPassed(store, lib, shelf, kids) || placed(store, lib, shelf, kids);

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
  // повторение: ответ позднее важнее; без времени (старые копии) — меньшая коробка
  for (const k of new Set([...Object.keys(a.r), ...Object.keys(b.r)])) {
    const x = a.r[k];
    const y = b.r[k];
    out.r[k] = !x ? y : !y ? x : (x[2] ?? 0) !== (y[2] ?? 0) ? ((x[2] ?? 0) > (y[2] ?? 0) ? x : y) : x[0] !== y[0] ? (x[0] < y[0] ? x : y) : x[1] <= y[1] ? x : y;
  }
  const L = new Set([...Object.keys(a.L ?? {}), ...Object.keys(b.L ?? {})]);
  if (L.size) {
    out.L = {};
    for (const k of L) out.L[k] = (a.L?.[k] ?? 0) | (b.L?.[k] ?? 0);
  }
  if (a.lv || b.lv) out.lv = !a.lv ? b.lv : !b.lv ? a.lv : a.lv[1] >= b.lv[1] ? a.lv : b.lv;
  const P = new Set([...Object.keys(a.p ?? {}), ...Object.keys(b.p ?? {})]);
  if (P.size) {
    out.p = {};
    for (const k of P) out.p[k] = Math.min(...[a.p?.[k], b.p?.[k]].filter((d): d is number => !!d));
  }
  const D = new Set([...Object.keys(a.bd ?? {}), ...Object.keys(b.bd ?? {})]);
  if (D.size) {
    out.bd = {};
    for (const k of D) out.bd[k] = Math.min(a.bd?.[k] ?? 9, b.bd?.[k] ?? 9);
  }
  if (a.bz || b.bz) out.bz = Math.max(a.bz ?? 0, b.bz ?? 0);
  if (a.bzl || b.bzl) {
    out.bzl = {};
    for (const k of new Set([...Object.keys(a.bzl ?? {}), ...Object.keys(b.bzl ?? {})])) out.bzl[k] = Math.max(a.bzl?.[k] ?? 0, b.bzl?.[k] ?? 0);
  }
  return out;
}
