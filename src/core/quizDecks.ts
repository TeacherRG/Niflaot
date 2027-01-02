/**
 * «Викторина вместе»: колоды вопросов (src/core/quizGame.ts) — ничего нового не пишется, всё из данных сайта, уже
 * проверенных `npm run check`:
 * - **Тора** (оба режима) — глава делится на три уровня (TORAH_LEVELS; владелец, 01.01.2027): **рассказы** (`stories-<глава>`,
 *   взрослым `-plus` — «Рассказы Торы»), **Бааль ґа-Турим** (`torah-<глава>-turim` — шаги-выборы загадок, гематрии и вопрос на каждый комментарий урока) и
 *   **сиха Ребе** (`torah-<глава>-rebbe` — шаги-выборы его беседы; карточек «к какому стиху это объяснение?» в колодах нет).
 *   Чего у главы нет — того уровня нет. Прежняя колода всей главы (`torah-<глава>`) — файл без места в списке: для старых ссылок;
 * - **Пророки и Писания** (`tanakh-<книга>-<глава>`, взрослые): «Вопросы к отрывку» этой главы — без дат (владелец, 02.01.2027);
 *   главы, где вопросов мало, — вместе со следующими («Теґилим 1–2», chapterDecks);
 * - **Хасидут** (`hs-<воскресенье недели>`, взрослые): вопросы отрывков дня этой недели;
 * - **Еврейская библиотека** (`books-jewish`, `books-chabad` — взрослые, `books-kids` — дети): книги курса
 *   (src/library/jewish.ts) — «Кто написал?», «Какая это книга?» (по тому, о чём она), «Что написано раньше?».
 * - **Рассказы Танаха** (`stories-<набор>` — дети, три лёгких вопроса к рассказу; `-plus` — взрослые, все пять): «Проверь
 *   себя» к рассказам (public/stories/quiz, src/core/storyQuiz.ts).
 * Колоды недель показываются, когда неделя началась (`from`): вопросов к ещё не открытым отрывкам в игре нет.
 * Варианты — в постоянном перемешанном порядке (в данных верный — первый). Файлы `/quiz/<язык>/<id>.json` и список
 * `/quiz/index.json` пишет scripts/prerender.ts; сервер берёт колоду с сайта, не от ведущего.
 */
import { LESSON_GROUPS, type Lesson } from '../lessons';
import { PARSHIOT } from '../lessons/parshiot';
import { displayNames } from './names';
import { addDays, weekday } from './restDays';
import { BOOKS } from './tanakhCycle';
import { allPassages, passageDate } from './hemshech';
import { PART_MAX, partCount, partRange, validDeck, type QuizDeck, type QuizQuestion } from './quizGame';
import { JEWISH } from '../library/jewish';
import { comparable, namesAuthor, programme, type LibBook } from './library';
import { STORY_SETS, storiesOfSet, type StoryQuestion } from './storyQuiz';
import type { StoriesIndex } from './stories';
import { inLang, uk } from './deckUk';
import aloneJson from '../quiz/alone.json';
import EXTRA from '../quiz/stories-extra.json';
import { commentQuestions, gematriaQuestions, kingQuestions, letterQuestions, wordQuestions, WORD_LEVELS } from './themeDecks';

export type QuizLang = 'ru' | 'en' | 'de' | 'uk';
export const QUIZ_LANGS: QuizLang[] = ['ru', 'en', 'de', 'uk'];
export type DeckKind = 'torah' | 'stories' | 'tanakh' | 'hs' | 'books' | 'words' | 'letters' | 'gematria' | 'kings';

/** уровни главы Торы — в порядке показа */
export const TORAH_LEVELS = ['stories', 'turim', 'rebbe'] as const;
export type TorahLevel = (typeof TORAH_LEVELS)[number];

export interface DeckInfo {
  id: string;
  /** колода Торы: глава и уровень */
  parsha?: string;
  level?: TorahLevel;
  /** колода Пророков и Писаний: книга */
  book?: { slug: string; section: 'neviim' | 'ketuvim'; he: string; name: Record<QuizLang, string> };
  kind: DeckKind;
  title: Record<QuizLang, string>;
  /** вопросов в колоде */
  n: number;
  /** колода недели — с этого дня (раньше её не предлагают) */
  from?: string;
  /** колода недели, разделённая на части: с какого дня открыта каждая (первый её вопрос) */
  open?: string[];
}

type T3 = Record<'ru' | 'en' | 'de', string> & { uk?: string };
/** «Вопросы к отрывку» одного дня: src/tanakh/quiz/<дата>.json */
export type DayQuiz = Record<'neviim' | 'ketuvim', { ref: string; q: T3; o: T3[] }[]>;

const ENT: Record<string, string> = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', laquo: '«', raquo: '»', mdash: '—', ndash: '–', hellip: '…' };
/** HTML урока → обычный текст: без сносок и тегов, Имена — как на экране. */
export const plain = (html: string) =>
  displayNames(
    html
      .replace(/<sup[^>]*>.*?<\/sup>/g, '')
      .replace(/<br\s*\/?>|<\/p>\s*<p[^>]*>/g, ' ')
      .replace(/<[^>]+>/g, '')
      .replace(/&(\w+);/g, (m, e) => ENT[e] ?? m)
      .replace(/\s+/g, ' ')
      .trim(),
  );

/** Постоянный перемешанный порядок вариантов (от строки): у вопроса с верным первым — верный не всегда первый. */
function fixedOrder(n: number, seed: string): number[] {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const next = () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 2 ** 32;
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Вопрос с верным вариантом первым → вопрос викторины с перемешанными вариантами. */
function shuffled(q: string, opts: string[], seed: string, ex?: string, d?: string, at?: string): QuizQuestion {
  const order = fixedOrder(opts.length, seed);
  return { q, o: order.map((i) => opts[i]), a: order.indexOf(0), ...(ex ? { ex } : {}), ...(at ? { at } : {}), ...(d ? { d } : {}) };
}

/**
 * Вопрос в игре стоит один: предыдущего шага урока, стиха и соседних вопросов на экране нет. Где без них не понять
 * («Чьё имя равно этому числу?», «это обещание», «он»), — src/quiz/alone.json: `lead` — фраза перед вопросом
 * («Гематрия: וארא («и явился Я») = 208.»), `q` — вопрос другими словами. Ключи: урок → `<загадка>.<шаг>` (с нуля), дата →
 * `n<k>` / `k<k>` (Невиим / Ктувим), `hs` → `<отрывок>.<k>`. На страницах уроков и отрывков вопросы прежние.
 */
export const ALONE = aloneJson as Record<string, Record<string, Partial<Record<'lead' | 'q', Record<QuizLang, string>>>>>;
export function alone(group: string, key: string, lang: QuizLang, q: () => string): string {
  const x = ALONE[group]?.[key];
  if (x?.q) return x.q[lang];
  return x?.lead ? `${x.lead[lang]} ${q()}` : q();
}

/** первые слова на иврите в тексте вопроса; нет — то, чего в вопросах не бывает */
const he = (x: string) => /[\u05d0-\u05ea][\u05d0-\u05ea׳״"'\- ]*[\u05d0-\u05ea]/.exec(x)?.[0] ?? '\0';

/** `from(lesson, riddle?)` — откуда вопрос, понятной фразой: «Из урока «…» — загадка «…»» */
function lessonQuestions(l: Lesson, lang: QuizLang, from: (lesson: string, riddle?: string) => string): QuizQuestion[] {
  const tx = (lang === 'uk' ? undefined : l.texts[lang]) ?? l.texts.ru!;
  /** текст урока: по-украински — перевод русского (deckUk.ts) */
  const T = (html: string) => (lang === 'uk' ? uk(plain(html)) : plain(html));
  const out: QuizQuestion[] = [];
  // «к какому стиху это объяснение?» карточек Ребе в колоды не идёт: без урока перед глазами вопрос непонятен (владелец, 31.12.2026)
  // the choice steps of every riddle — also in a lesson with cards (its investigation)
  l.riddles.forEach((r, ri) =>
    r.steps.forEach((s, si) => {
      if (s.t !== 'ch' || s.opts.length > 4) return;
      const st = tx.riddles[ri].steps[si];
      const question = alone(l.slug, `${ri}.${si}`, lang, () => T(st.q));
      const opts = s.opts.map((o, k) => displayNames(o.h) + (st.opts?.[k] ? ` — ${T(st.opts[k])}` : ''));
      const right = opts[s.c];
      const q = shuffled(question, [right, ...opts.filter((_, k) => k !== s.c)], `${l.slug}:r${ri}s${si}`, from(T(tx.title), T(tx.riddles[ri].title)), undefined, `${l.slug}/read/${ri + 1}`);
      out.push(q);
    }),
  );
  return out;
}

const bookName = (ref: string, lang: QuizLang) => {
  const [slug, cv] = ref.split(' ');
  const b = BOOKS.find((x) => x.slug === slug);
  return b ? `${b.name[lang]} ${cv}` : ref;
};

/** в колоде главы — не меньше стольких вопросов: меньше — она вместе со следующей */
const CHAPTER_MIN = 6;
type DayItem = { d: string; sec: 'neviim' | 'ketuvim'; k: number; x: DayQuiz['neviim'][number] };
/**
 * «Вопросы к отрывку» по главам: книги по порядку Танаха, главы подряд; короткая глава — вместе со следующей (не больше
 * PART_MAX вопросов). Имя колоды — от её первой главы: новые главы прежних имён не меняют.
 */
export function chapterDecks(tanakh: Record<string, DayQuiz>): { id: string; book: (typeof BOOKS)[number]; label: string; items: DayItem[] }[] {
  const by = new Map<string, DayItem[]>();
  for (const d of Object.keys(tanakh).sort())
    for (const sec of ['neviim', 'ketuvim'] as const)
      (tanakh[d][sec] ?? []).forEach((x, k) => {
        const chapter = x.ref.split(':')[0];
        by.set(chapter, [...(by.get(chapter) ?? []), { d, sec, k, x }]);
      });
  return BOOKS.flatMap((book) => {
    const out: { from: number; to: number; items: DayItem[] }[] = [];
    book.verses.forEach((_, c) => {
      const items = by.get(`${book.slug} ${c + 1}`);
      if (!items) return;
      const last = out[out.length - 1];
      if (last?.to === c && last.items.length < CHAPTER_MIN && last.items.length + items.length <= PART_MAX) {
        last.to = c + 1;
        last.items.push(...items);
      } else out.push({ from: c + 1, to: c + 1, items });
    });
    return out.map(({ from, to, items }) => ({ id: `tanakh-${book.slug}-${from}`, book, label: from === to ? `${from}` : `${from}–${to}`, items }));
  });
}

const dm = (iso: string) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}`;
/** воскресенье недели даты */
const weekOf = (iso: string) => addDays(iso, -weekday(iso));

/** «Рассказы Танаха» для колод: список на каждом языке и вопросы по номеру рассказа (читает scripts/story-data.ts) */
export interface StoryData {
  index: Record<QuizLang, StoriesIndex>;
  quiz: Record<number, StoryQuestion[]>;
}

/**
 * Все колоды на всех языках. `tanakh` — «Вопросы к отрывку» по датам; `ui` — тексты интерфейса (заголовки колод).
 */
export function buildDecks(tanakh: Record<string, DayQuiz>, ui: Record<QuizLang, Record<string, unknown>>, stories?: StoryData): { index: DeckInfo[]; decks: Record<QuizLang, QuizDeck[]> } {
  const decks: Record<QuizLang, QuizDeck[]> = { ru: [], en: [], de: [], uk: [] };
  const index: DeckInfo[] = [];
  const s = (lang: QuizLang, k: string) => String(ui[lang][k]);
  const add = (id: string, kind: DeckKind, title: (lang: QuizLang) => string, qs: (lang: QuizLang) => QuizQuestion[], from?: string, torah?: { parsha: string; level: TorahLevel } | 'hidden', book?: DeckInfo['book']) => {
    const per = QUIZ_LANGS.map((lang) => ({ lang, deck: { id, title: title(lang), questions: qs(lang) } }));
    if (!per[0].deck.questions.length) return;
    for (const { lang, deck } of per) decks[lang].push(deck);
    if (torah === 'hidden') return;
    const first = per[0].deck.questions;
    const open = from ? Array.from({ length: partCount(first.length) }, (_, k) => first[partRange(first.length, k + 1)[0]].d ?? from) : undefined;
    index.push({ id, kind, title: Object.fromEntries(per.map((p) => [p.lang, p.deck.title])) as DeckInfo['title'], n: per[0].deck.questions.length, ...torah, ...(book ? { book } : {}), ...(from ? { from, open } : {}) });
  };

  const ofLessons = (lessons: Lesson[], lang: QuizLang) =>
    lessons.flatMap((l) =>
      lessonQuestions(l, lang, (lesson, riddle) =>
        (riddle ? s(lang, 'lq.exRiddle').replace('{riddle}', riddle) : s(lang, 'lq.exLesson')).replace('{lesson}', lesson),
      ),
    );
  const ofStories = (data: StoryData, entry: (typeof STORY_SETS)[number], plus: boolean, lang: QuizLang) =>
    storiesOfSet(data.index[lang], entry).flatMap((m) =>
      // рассказов в главе мало — ещё вопросы только для игр (src/quiz/stories-extra.json; без «почему» — на его месте название рассказа)
      [...data.quiz[m.n], ...((EXTRA as Record<string, Omit<StoryQuestion, 'e'>[]>)[m.n] ?? [])].flatMap((x, k) =>
        x.h && !plus ? [] : [shuffled(inLang(x.q, lang), x.o.map((o) => inLang(o, lang)), `story:${m.n}:${k}`, 'e' in x ? (x as StoryQuestion).e[lang] : m.t, undefined, `stories/${m.n}/${x.p}`)],
      ),
    );
  /** глава набора «Рассказов Торы» (у рассказов Пророков и Писаний — нет) */
  const parshaOf = ([, [k]]: (typeof STORY_SETS)[number]) => stories?.index.ru.books[k].parsha;

  // главы по порядку: с уроками, потом те, к которым пока есть только рассказы
  const storySets = new Map(STORY_SETS.flatMap((e) => (parshaOf(e) ? [[parshaOf(e)!, e] as const] : [])));
  const groups = new Map(LESSON_GROUPS.map((g) => [String(g.id), g]));
  for (const parsha of new Set([...groups.keys(), ...storySets.keys()])) {
    const g = groups.get(parsha);
    const set = storySets.get(parsha);
    const name = (lang: QuizLang) => `${s(lang, 'lq.deckTorah')} ${g ? inLang(PARSHIOT[g.id].name, lang) : stories!.index[lang].books[set![1][0]].title}`;
    const level = (lv: TorahLevel) => (lang: QuizLang) => `${name(lang)} · ${s(lang, `lq.level.${lv}`)}`;
    if (set)
      for (const plus of [false, true]) add(`stories-${set[0]}${plus ? '-plus' : ''}`, 'torah', level('stories'), (lang) => ofStories(stories!, set, plus, lang), undefined, { parsha, level: 'stories' });
    if (!g) continue;
    add(`torah-${parsha}-turim`, 'torah', level('turim'), (lang) => {
      // одно равенство — один вопрос: загадка урока, иначе вопрос по комментарию, иначе «чему равна гематрия»
      const riddles = ofLessons(g.lessons, lang);
      const comments = g.lessons.flatMap((l) => commentQuestions(l, lang, ui[lang])).filter((c) => !riddles.some((r) => r.o[r.a].includes(he(c.o[c.a])) && r.q.includes(he(c.q))));
      const numbers = gematriaQuestions(g.lessons, lang, ui[lang]).filter((n) => ![...riddles, ...comments].some((x) => x.q.includes(he(n.q))));
      const qs = [...riddles, ...comments, ...numbers];
      return fixedOrder(qs.length, parsha).map((k) => qs[k]);
    }, undefined, { parsha, level: 'turim' });
    add(`torah-${parsha}-rebbe`, 'torah', level('rebbe'), (lang) => ofLessons(g.rebbe, lang), undefined, { parsha, level: 'rebbe' });
    add(`torah-${parsha}`, 'torah', name, (lang) => ofLessons([...g.lessons, ...g.rebbe], lang), undefined, 'hidden');
  }

  if (stories)
    for (const plus of [false, true])
      for (const entry of STORY_SETS) {
        if (parshaOf(entry)) continue;
        const [set, nums, third] = entry;
        const name = (lang: QuizLang) => nums.map((k) => stories.index[lang].books[k].title).join(', ') + (third === undefined ? '' : ` ${['I', 'II', 'III'][third]}`);
        add(`stories-${set}${plus ? '-plus' : ''}`, 'stories', (lang) => `${s(lang, 'stories.title')} · ${name(lang)}`, (lang) => ofStories(stories, entry, plus, lang));
      }

  for (const c of chapterDecks(tanakh)) {
    const b = c.book;
    add(
      c.id,
      'tanakh',
      (lang) => `${s(lang, 'lq.deckTanakh')} · ${b.name[lang]} ${c.label}`,
      (lang) =>
        c.items.map(({ d, sec, k, x }) =>
          // место — перед вопросом: в игре не видно, о каком стихе и главе речь
          shuffled(`${bookName(x.ref, lang)}. ${alone(d, `${sec[0]}${k}`, lang, () => inLang(x.q, lang))}`, x.o.map((o) => inLang(o, lang)), `${d}:${sec}:${k}`, bookName(x.ref, lang), undefined, `verse/${x.ref.replace(/[ :]/g, '-')}`),
        ),
      undefined,
      undefined,
      { slug: b.slug, section: b.section, he: b.he, name: b.name },
    );
  }

  const hsWeeks = new Map<string, { date: string; p: ReturnType<typeof allPassages>[number]['p'] }[]>();
  allPassages().forEach(({ p }, k) => {
    const date = passageDate(k);
    hsWeeks.set(weekOf(date), [...(hsWeeks.get(weekOf(date)) ?? []), { date, p }]);
  });
  for (const [sun, ps] of hsWeeks) {
    const last = ps[ps.length - 1].date;
    add(
      `hs-${sun}`,
      'hs',
      (lang) => `${s(lang, 'lq.deckHs')} · ${ps.length > 1 ? `${dm(ps[0].date)}–` : ''}${dm(last)}.${last.slice(0, 4)}`,
      (lang) => ps.flatMap(({ p, date }) => p.questions.map((x, k) => shuffled(alone('hs', `${p.id}.${k}`, lang, () => inLang(x.q, lang)), x.o.map((o) => inLang(o, lang)), `${p.id}:${k}`, inLang(p.title, lang), date, `hemshech/${p.id}`))),
      ps[0].date,
    );
  }

  // «Еврейская библиотека»: книги до раздела Хабада, раздел Хабада и детская программа (до MAX_QUESTIONS в колоде)
  const chabad = JEWISH.shelves.findIndex((x) => x.section);
  const sets: [string, (b: LibBook) => boolean, string, boolean][] = [
    ['books-jewish', (b) => b.shelf < chabad, 'lq.deckBooks', false],
    ['books-chabad', (b) => b.shelf >= chabad, 'lq.deckBooksChabad', false],
    ['books-kids', () => true, 'lq.deckBooksKids', true],
  ];
  for (const [id, keep, title, kids] of sets) {
    const books = programme(JEWISH, kids).filter(keep);
    add(id, 'books', (lang) => s(lang, title), (lang) => {
      // больше 80 вопросов: берём из всех полок — в постоянном перемешанном порядке, одинаковом на всех языках
      const qs = bookQuestions(books, lang, ui[lang], kids ? 3 : 4);
      return fixedOrder(qs.length, id).map((k) => qs[k]).slice(0, 80);
    });
  }

  // темы «Правды или лжи» (src/core/themeDecks.ts): слова Танаха по уровням, буквы, гематрии уроков, цари
  WORD_LEVELS.forEach((lv, k) => add(lv.id, 'words', (lang) => s(lang, `duel.deck.words${k + 1}`), (lang) => wordQuestions(lv, lang, ui[lang])));
  add('letters', 'letters', (lang) => s(lang, 'duel.deck.letters'), (lang) => letterQuestions(lang, ui[lang]));
  const lessons = LESSON_GROUPS.flatMap((g) => g.lessons);
  add('gematria', 'gematria', (lang) => s(lang, 'duel.deck.gematria'), (lang) => gematriaQuestions(lessons, lang, ui[lang]));
  add('kings', 'kings', (lang) => s(lang, 'duel.deck.kings'), (lang) => kingQuestions(lang, ui[lang]));

  return { index, decks };
}

/** постоянный «случайный» выбор (от строки): одинаковый на всех языках */
function seeded(seed: string) {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 2 ** 32;
}
/** `n` других книг из `pool` (без `b`), у которых `key` отличается от `b` и друг от друга */
function othersOf(b: LibBook, pool: LibBook[], n: number, key: (x: LibBook) => string, seed: string): LibBook[] {
  const r = seeded(seed);
  const rest = pool.filter((x) => x.id !== b.id).map((x) => [r(), x] as const).sort((x, y) => x[0] - y[0]).map(([, x]) => x);
  const seen = new Set([key(b)]);
  const out: LibBook[] = [];
  for (const x of rest) if (out.length < n && !seen.has(key(x))) seen.add(key(x)), out.push(x);
  return out;
}

/** Вопросы о книгах курса: о каждой — «Кто написал?» (если название не называет автора) и «Какая это книга?»; и «Что раньше?» */
export function bookQuestions(books: LibBook[], lang: QuizLang, ui: Record<string, unknown>, opts = 4): QuizQuestion[] {
  const s = (k: string, v: Record<string, string> = {}) => String(ui[k]).replace(/\{(\w+)\}/g, (_, x) => v[x] ?? '');
  const title = (b: LibBook) => `«${b.t[lang]}»`;
  const out: QuizQuestion[] = [];
  for (const b of books) {
    const ex = `${b.t[lang]} — ${b.a[lang]}`;
    const at = `books/${b.shelf + 1}`;
    if (!namesAuthor(b)) {
      const others = othersOf(b, books.filter((x) => !namesAuthor(x)), opts - 1, (x) => x.a[lang] + '|' + x.ak, `a:${b.id}`);
      if (others.length) out.push(shuffled(s('lib.q.author', { book: title(b) }), [b, ...others].map((x) => x.a[lang]), `a:${b.id}`, ex, undefined, at));
    }
    const others = othersOf(b, books, opts - 1, (x) => x.t[lang], `s:${b.id}`);
    out.push(shuffled(`${s('lib.q.about')} ${b.s[lang]}`, [b, ...others].map((x) => x.t[lang]), `s:${b.id}`, ex, undefined, at));
  }
  // «Что раньше?»: пары, чьи времена не пересекаются, — по одной на книгу, через одну
  books.forEach((b, k) => {
    if (k % 2) return;
    const pair = othersOf(b, books.filter((x) => comparable(x, b)), 1, (x) => x.id, `e:${b.id}`)[0];
    if (!pair) return;
    const [early, late] = b.d.to < pair.d.from ? [b, pair] : [pair, b];
    out.push(shuffled(s('lib.q.earlier'), [early.t[lang], late.t[lang]], `e:${b.id}`, `${early.t[lang]} — ${s('lq.booksBefore')} ${late.t[lang]}`, undefined, `books/${b.shelf + 1}`));
  });
  return out;
}

/** Колода прошла проверку сервера (validDeck) на каждом языке — иначе комната её не примет. */
export const deckProblems = (decks: Record<QuizLang, QuizDeck[]>) =>
  QUIZ_LANGS.flatMap((lang) => decks[lang].filter((d) => !validDeck(d)).map((d) => `${lang}/${d.id}`));
