import { Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Learned } from './Learned';
import { useI18n } from '../i18n';
import { TopBar } from './TopBar';
import { Colophon } from './Colophon';
import { Sheet } from './ui';
import { AddCourse } from './AddCourse';
import { useMode } from '../core/mode';
import { markStudied } from '../core/habit';
import { earn } from '../core/coins';
import { celebrate, feedback } from '../core/fx';
import { setOtherPage } from '../core/assistant';
import { dayNo } from '../core/lashonStore';
import { JEWISH } from '../library/jewish';
import {
  BLITZ_SEC,
  EXAM_COIN,
  EXAM_EARLY,
  EXAM_PASS,
  LIB_KEY,
  answerOf,
  askShelfOrder,
  blitzBooks,
  blitzQuestion,
  bookOfDay,
  DAY_CLUES,
  examFollowUp,
  finishPlacement,
  levelOf,
  makePlacement,
  nextLevel,
  placed,
  seedReviews,
  setLevel,
  shelfOfQ,
  typedRight,
  type Level,
  type LessonRef,
  book,
  bookLearned,
  byTime,
  dueItems,
  emptyStore,
  examBest,
  examPassed,
  factsOf,
  finishExam,
  finishLesson,
  lessonDone,
  introParts,
  lessonsOf,
  makeExam,
  makeLesson,
  makeReview,
  normStore,
  progressOf,
  recordAnswer,
  shelfBooks,
  shelfOpen,
  whenLabel,
  type Ctx,
  type Fact,
  type Lang,
  type LibBook,
  type LibStore,
  type Library,
  type Question,
} from '../core/library';
import { LibraryTree } from './LibraryTree';
import './libraryPage.css';

type T = ReturnType<typeof useI18n>['t'];

function readStore(): LibStore {
  try {
    return normStore(JSON.parse(localStorage.getItem(LIB_KEY) ?? 'null'));
  } catch {
    return emptyStore();
  }
}
function writeStore(s: LibStore) {
  try {
    localStorage.setItem(LIB_KEY, JSON.stringify(s));
  } catch {}
}

/** the colour of a shelf — the book spines and the shelf card */
const tone = (lib: Library, shelf: number) => `lib-c-${lib.shelves[shelf].color}`;

/** what a session is: a lesson of a shelf, its exam, or today's review */
type Run = { kind: 'lesson'; shelf: number; idx: number } | { kind: 'exam'; shelf: number } | { kind: 'review' } | { kind: 'placement' } | { kind: 'blitz' } | { kind: 'chain'; shelf: number };

/**
 * `#/books[/<полка 1–5>]` — «Еврейская библиотека», курс Академии (src/core/library.ts): пять полок по 8 книг (детям — по 4);
 * путь «Хочу выучить» — карточки и уроки-игры полки, потом экзамен; путь «Я знаю» — сразу экзамен любой полки.
 */
export function LibraryPage({ view }: { view?: string }) {
  const { t, locale } = useI18n();
  const lang = locale as Lang;
  const kids = useMode() === 'kids';
  const lib = JEWISH;
  // всё, что выучено до повторения выученного (13.12.2026), — в повторение
  const [store, setStore] = useState<LibStore>(() => {
    const s0 = readStore();
    const s1 = seedReviews(s0, lib, dayNo());
    if (s1 !== s0) writeStore(s1);
    return s1;
  });
  const level = levelOf(store);
  const ctx: Ctx = useMemo(() => ({ lib, kids, lang, level }), [lib, kids, lang, level]);
  const [run, setRun] = useState<Run | null>(null);
  const [check, setCheck] = useState(false);
  const save = (s: LibStore) => {
    setStore(s);
    writeStore(s);
  };
  // the account brings the progress of another device
  useEffect(() => {
    const on = (e: StorageEvent) => e.key === LIB_KEY && setStore(readStore());
    window.addEventListener('storage', on);
    return () => window.removeEventListener('storage', on);
  }, []);
  const shelf = view && /^[1-9]\d?$/.test(view) && Number(view) <= lib.shelves.length ? Number(view) - 1 : null;
  useEffect(() => {
    document.title = `${shelf !== null ? lib.shelves[shelf].t[lang] + ' · ' : ''}${lib.title[lang]} · ${t('app.title')}`;
  }, [t, lib, lang, shelf]);
  const p = progressOf(lib, store, kids);
  // the AI teacher sees the course and the open shelf
  useEffect(() => {
    setOtherPage({
      kind: 'academy',
      context: () =>
        [
          `Course «${lib.title.en}» (an Academy course on the books of the Jewish library): ${p.learned} of ${p.books} books learned, ${p.passed} of ${p.shelves} shelves passed.`,
          ...(shelf !== null ? shelfBooks(lib, shelf, kids) : lib.books).map((b) => `- ${b.t.en} (${b.he}) — ${b.af.en}; ${b.dn.en}; ${b.pl.en}. ${b.s.en}.`),
        ].join('\n'),
    });
    return () => setOtherPage(null);
  }, [lib, shelf, kids, p.learned, p.passed, p.books, p.shelves]);

  const today = dayNo();
  const due = dueItems(lib, store, today, kids);

  return (
    <>
      <TopBar title={lib.title[lang]} />
      <div className="wrap lib">
        {shelf === null ? (
          <Home lib={lib} store={store} kids={kids} due={due.length} onRun={setRun} onCheck={() => setCheck(true)} onStore={save} />
        ) : (
          <ShelfView lib={lib} shelf={shelf} store={store} kids={kids} onRun={setRun} />
        )}
      </div>
      <Colophon />
      <Sheet open={check} onClose={() => setCheck(false)} title={t('lib.checkT')} closeLabel={t('ln.close')}>
        <button
          type="button"
          className="btn lib-place-btn"
          onClick={() => {
            setCheck(false);
            setRun({ kind: 'placement' });
          }}
        >
          <b>🧭 {t('lib.placeT')}</b>
          <small>{t('lib.placeP')}</small>
        </button>
        <p className="lib-sheet-p">{t('lib.checkP', { pass: Math.round(EXAM_PASS * 100) })}</p>
        <ul className="lib-check">
          {lib.shelves.map((s, i) => (
            <li key={i}>
              <button
                type="button"
                className={`lib-check-btn ${tone(lib, i)}`}
                onClick={() => {
                  setCheck(false);
                  setRun({ kind: 'exam', shelf: i });
                }}
              >
                <span className="he" lang="he">
                  {s.he}
                </span>
                <b>{s.t[lang]}</b>
                <small>{examPassed(store, lib, i, kids) ? t('lib.passed', { pct: examBest(store, lib, i, kids) }) : examBest(store, lib, i, kids) ? t('lib.best', { pct: examBest(store, lib, i, kids) }) : t('lib.examN', { n: shelfBooks(lib, i, kids).length })}</small>
              </button>
            </li>
          ))}
        </ul>
      </Sheet>
      {run && (
        <Session
          key={JSON.stringify(run)}
          run={run}
          ctx={ctx}
          store={store}
          onStore={save}
          onClose={() => setRun(null)}
          onNext={(r) => setRun(r)}
        />
      )}
    </>
  );
}

/** the course page: the progress, the two ways, the review and the five shelves */
function Home({ lib, store, kids, due, onRun, onCheck, onStore }: { lib: Library; store: LibStore; kids: boolean; due: number; onRun: (r: Run) => void; onCheck: () => void; onStore: (s: LibStore) => void }) {
  const { t, locale } = useI18n();
  const lang = locale as Lang;
  const p = progressOf(lib, store, kids);
  const started = p.learned > 0 || Object.keys(store.l).some((k) => k.startsWith(lib.id + ':')) || Object.keys(store.L ?? {}).some((k) => k.startsWith(lib.id + ':')) || p.exams.some(Boolean) || Object.keys(store.p ?? {}).length > 0;
  const knows = p.passed > 0 || lib.shelves.some((_, i) => placed(store, lib, i, kids));
  const next = nextStep(lib, store, kids);
  return (
    <>
      <header className="lib-head">
        <p className="tk-kicker">🎓 {t('lib.kicker')}</p>
        <h1>
          {lib.title[lang]}{' '}
          <span className="he" lang="he">
            {lib.he}
          </span>
        </h1>
        <p className="lib-lead">{t(kids ? 'lib.leadKids' : 'lib.lead', { books: p.books, shelves: p.shelves })}</p>
        <ul className="lib-stats">
          <li>
            <b>
              {p.learned}
              <small>/{p.books}</small>
            </b>
            <span>{t('lib.statBooks')}</span>
          </li>
          <li>
            <b>
              {p.passed}
              <small>/{p.shelves}</small>
            </b>
            <span>{t('lib.statShelves')}</span>
          </li>
          <li>
            <b>{p.next >= 0 ? lib.shelves[p.next].t[lang] : '🎓'}</b>
            <span>{t(p.next >= 0 ? 'lib.statNext' : 'lib.statDone')}</span>
          </li>
        </ul>
        <div className="lib-ways">
          <button type="button" className="btn lib-way" onClick={() => onRun(next)}>
            <b>{t(started ? 'lib.continue' : 'lib.learn')}</b>
            <small>{t(started ? 'lib.continueSub' : 'lib.learnSub')}</small>
          </button>
          <button type="button" className="btn ghost lib-way" onClick={onCheck}>
            <b>{t('lib.know')}</b>
            <small>{t('lib.knowSub')}</small>
          </button>
        </div>
        {!started && (
          <button type="button" className="btn lib-place-btn" onClick={() => onRun({ kind: 'placement' })}>
            <b>🧭 {t('lib.placeT')}</b>
            <small>{t('lib.placeP')}</small>
          </button>
        )}
        <AddCourse course="library" />
      </header>
      <LevelLine store={store} onStore={onStore} />

      {due > 0 && (
        <button type="button" className="lib-review" onClick={() => onRun({ kind: 'review' })}>
          <span aria-hidden="true">↻</span>
          <b>{t('lib.reviewT', { n: due })}</b>
          <small>{t('lib.reviewP')}</small>
        </button>
      )}
      <BookOfDay lib={lib} store={store} kids={kids} onStore={onStore} />
      <section className="lib-train">
        <h2>{t('lib.trainH')}</h2>
        <a className="lib-train-btn" href="#/book-groups">
          <span aria-hidden="true">📚</span>
          <b>{t('lib.bgT')}</b>
          <small>{t('lib.bgP')}</small>
        </a>
        <a className="lib-train-btn" href="#/books/quartets">
          <span aria-hidden="true">🖨</span>
          <b>{t('lib.qtT')}</b>
          <small>{t('lib.qtP')}</small>
        </a>
        {knows && (
          <button type="button" className="lib-train-btn" onClick={() => onRun({ kind: 'blitz' })}>
            <span aria-hidden="true">⚡</span>
            <b>{t('lib.blitzT', { sec: BLITZ_SEC })}</b>
            <small>{store.bz ? t('lib.blitzP', { best: store.bz }) : t('lib.blitzP0')}</small>
          </button>
        )}
      </section>
      {p.finished && (
        <a className="lib-cert" href={`#/academy/lib-${lib.id}${kids ? '-k' : ''}`}>
          <span aria-hidden="true">🎓</span>
          <b>{t('lib.certT')}</b>
          <small>{t('lib.certOpen')} →</small>
        </a>
      )}

      <LibraryTree lib={lib} store={store} card={(b) => <BookCard lib={lib} b={b} kids={kids} learned={bookLearned(store, b)} />} />
      <ol className="lib-shelves">
        {lib.shelves.map((s, i) => (
          <Fragment key={i}>
            {s.section && (
              <li className="lib-section">
                <small>{t('lib.section')}</small>
                <b>{s.section[locale as Lang]}</b>
              </li>
            )}
            <ShelfCard lib={lib} shelf={i} store={store} kids={kids} onRun={onRun} />
          </Fragment>
        ))}
      </ol>
      <p className="lib-note">{t('lib.note')}</p>
    </>
  );
}

/** «Уровень: средний» — changes by itself after lessons; a tap chooses it */
function LevelLine({ store, onStore }: { store: LibStore; onStore: (s: LibStore) => void }) {
  const { t } = useI18n();
  const cur = levelOf(store);
  return (
    <div className="lib-level">
      <span className="lib-level-h">{t('lib.levelH')}</span>
      <span className="seg lib-level-seg" role="radiogroup" aria-label={t('lib.levelH')}>
        {([1, 2, 3] as Level[]).map((l) => (
          <button key={l} type="button" role="radio" aria-checked={cur === l} className={cur === l ? 'on' : ''} onClick={() => onStore(setLevel(store, l))}>
            {t(`lib.level${l}` as never)}
          </button>
        ))}
      </span>
      <small>{t('lib.levelP')}</small>
    </div>
  );
}

/** «Книга дня»: one book a day, the same for all; clues one by one — the era, the place, the time, what it is about, the author */
function BookOfDay({ lib, store, kids, onStore }: { lib: Library; store: LibStore; kids: boolean; onStore: (s: LibStore) => void }) {
  const { t, locale } = useI18n();
  const lang = locale as Lang;
  const today = dayNo();
  const { b, opts } = useMemo(() => bookOfDay(lib, kids, today), [lib, kids, today]);
  const done = store.bd?.[`${lib.id}:${today}${kids ? 'k' : ''}`];
  const [shown, setShown] = useState(1);
  const [wrong, setWrong] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const key = `${lib.id}:${today}${kids ? 'k' : ''}`;
  const end = (n: number) => onStore({ ...store, bd: { ...(store.bd ?? {}), [key]: n } });
  const clue = (c: (typeof DAY_CLUES)[number]) =>
    c === 'era' ? t(`lib.era.${b.era}` as never) : c === 'place' ? b.pl[lang] : c === 'when' ? whenLabel(b, lang, kids) : c === 'about' ? b.s[lang] : b.a[lang];
  const pick = (id: string) => {
    if (id === b.id) {
      feedback('right');
      celebrate(shown <= 2 ? 'big' : 'small', !kids);
      markStudied();
      earn('answer', `bd:${lib.id}:${today}${kids ? 'k' : ''}`);
      end(shown);
      return;
    }
    feedback('wrong');
    setWrong((w) => [...w, id]);
    if (shown >= DAY_CLUES.length) end(DAY_CLUES.length + 1);
    else setShown(shown + 1);
  };
  return (
    <section className={`lib-day ${tone(lib, b.shelf)}`}>
      <header>
        <span aria-hidden="true">📖</span>
        <div>
          <h2>{t('lib.dayH')}</h2>
          <small>{done ? (done <= DAY_CLUES.length ? t('lib.dayDone', { n: done }) : t('lib.dayLost')) : t('lib.dayP')}</small>
        </div>
        {!done && !open && (
          <button type="button" className="btn" onClick={() => setOpen(true)}>
            {t('lib.dayGo')}
          </button>
        )}
      </header>
      {done ? (
        <p className="lib-day-ans">
          <b>{b.t[lang]}</b>{' '}
          <span className="he" lang="he">
            {b.he}
          </span>{' '}
          — {b.a[lang]}, {whenLabel(b, lang, kids)}
        </p>
      ) : (
        open && (
          <>
            <ol className="lib-day-clues">
              {DAY_CLUES.slice(0, shown).map((c) => (
                <li key={c}>
                  <small>{t(`lib.dayClue.${c}` as never)}</small> {clue(c)}
                </li>
              ))}
            </ol>
            <p className="lib-day-q">{t('lib.dayPick')}</p>
            <div className="ln-opts lib-day-opts">
              {opts.map((id) => (
                <button key={id} type="button" className={`ln-opt lib-opt${wrong.includes(id) ? ' wrong' : ''}`} disabled={wrong.includes(id)} onClick={() => pick(id)}>
                  <span>{book(lib, id).t[lang]}</span>
                </button>
              ))}
            </div>
            {shown < DAY_CLUES.length && (
              <button type="button" className="lib-undo" onClick={() => setShown(shown + 1)}>
                {t('lib.dayMore')}
              </button>
            )}
          </>
        )
      )}
    </section>
  );
}

/** what «Продолжить» opens: the first lesson not done of the first shelf neither passed nor known, else its exam */
function nextStep(lib: Library, store: LibStore, kids: boolean): Run {
  for (let i = 0; i < lib.shelves.length; i++) {
    if (examPassed(store, lib, i, kids) || placed(store, lib, i, kids)) continue;
    return nextInShelf(lib, store, kids, i);
  }
  return { kind: 'review' };
}

const LESSON_T: Record<LessonRef['k'], string> = { intro: 'lib.l.intro1', who: 'lib.l.who', when: 'lib.l.when', what: 'lib.l.what' };
/** the name of a lesson: the children have «Знакомство», «Кто написал?», «Когда и о чём?» */
const lessonT = (ref: LessonRef, kids: boolean) => (kids ? (ref.k === 'intro' ? 'lib.l.introKids' : ref.k === 'what' ? 'lib.l.whatKids' : LESSON_T[ref.k]) : LESSON_T[ref.k]);

/** «Знакомство: книги 1–4» — книги этой части знакомства */
function introRange(lib: Library, shelf: number, kids: boolean, ref: LessonRef) {
  const [a, b] = introParts(shelfBooks(lib, shelf, kids).length)[ref.part] ?? [0, 0];
  return { a: a + 1, b };
}

function ShelfCard({ lib, shelf, store, kids, onRun }: { lib: Library; shelf: number; store: LibStore; kids: boolean; onRun: (r: Run) => void }) {
  const { t, locale } = useI18n();
  const lang = locale as Lang;
  const s = lib.shelves[shelf];
  const books = shelfBooks(lib, shelf, kids);
  const open = shelfOpen(store, lib, shelf, kids);
  const passed = examPassed(store, lib, shelf, kids);
  const learned = books.filter((b) => bookLearned(store, b)).length;
  const lessons = lessonsOf(lib, shelf, kids);
  const known = placed(store, lib, shelf, kids);
  return (
    <li className={`lib-shelf ${tone(lib, shelf)}${open ? '' : ' locked'}${passed ? ' passed' : ''}`}>
      <a className="lib-shelf-top" href={`#/books/${shelf + 1}`}>
        <span className="lib-shelf-n">{passed ? '✓' : shelf + 1}</span>
        <span className="lib-shelf-name">
          <b>{s.t[lang]}</b>
          <span className="he" lang="he">
            {s.he}
          </span>
        </span>
        <small>{learned > 0 ? <Learned>{t('lib.learnedOf', { n: learned, total: books.length })}</Learned> : t('lib.learnedOf', { n: learned, total: books.length })}</small>
      </a>
      <a className="lib-spines" href={`#/books/${shelf + 1}`} aria-label={t('lib.cardsOf', { shelf: s.t[lang] })}>
        {books.map((b) => (
          <span key={b.id} className={`lib-spine${bookLearned(store, b) ? ' on' : ''}`} title={b.t[lang]}>
            <span className="he" lang="he">
              {b.he}
            </span>
          </span>
        ))}
      </a>
      <ol className="lib-steps">
        {lessons.map((ref, idx) => {
          const done = lessonDone(store, lib, shelf, kids, idx);
          return (
            <li key={`${ref.k}${ref.part}`}>
              <button type="button" className={`lib-step${done ? ' done' : ''}`} disabled={!open} onClick={() => onRun({ kind: 'lesson', shelf, idx })}>
                <i aria-hidden="true">{done ? '✓' : idx + 1}</i>
                {t(lessonT(ref, kids) as never, introRange(lib, shelf, kids, ref))}
              </button>
            </li>
          );
        })}
        <li>
          <button type="button" className={`lib-step exam${passed ? ' done' : ''}`} onClick={() => onRun({ kind: 'exam', shelf })}>
            <i aria-hidden="true">{passed ? '🎓' : '★'}</i>
            {t('lib.exam')}
            {examBest(store, lib, shelf, kids) > 0 && <small> · {examBest(store, lib, shelf, kids)}%</small>}
          </button>
        </li>
        {(passed || known) && (
          <li>
            <button type="button" className="lib-step" onClick={() => onRun({ kind: 'chain', shelf })}>
              <i aria-hidden="true">⇅</i>
              {t('lib.chainT')}
            </button>
          </li>
        )}
      </ol>
      {known && !passed && <p className="lib-known">✓ {t('lib.known')}</p>}
      {!open && <p className="lib-lock">{t('lib.locked')}</p>}
    </li>
  );
}

/** `#/books/<n>` — all the cards of a shelf, to read and come back to at any time */
function ShelfView({ lib, shelf, store, kids, onRun }: { lib: Library; shelf: number; store: LibStore; kids: boolean; onRun: (r: Run) => void }) {
  const { t, locale } = useI18n();
  const lang = locale as Lang;
  const s = lib.shelves[shelf];
  const books = shelfBooks(lib, shelf, kids);
  return (
    <>
      <p>
        <a className="my-back" href="#/books">
          ← {lib.title[lang]}
        </a>
      </p>
      <header className={`lib-shelf-head ${tone(lib, shelf)}`}>
        <p className="tk-kicker">{t('lib.shelfN', { n: shelf + 1, total: lib.shelves.length })}</p>
        <h1>
          {s.t[lang]}{' '}
          <span className="he" lang="he">
            {s.he}
          </span>
        </h1>
        <div className="lib-ways">
          <button type="button" className="btn" onClick={() => onRun(nextInShelf(lib, store, kids, shelf))}>
            {t('lib.study')}
          </button>
          <button type="button" className="btn ghost" onClick={() => onRun({ kind: 'exam', shelf })}>
            {t('lib.exam')}
            {examBest(store, lib, shelf, kids) > 0 && ` · ${examBest(store, lib, shelf, kids)}%`}
          </button>
        </div>
      </header>
      <ul className="lib-cards">
        {books.map((b) => (
          <li key={b.id}>
            <BookCard lib={lib} b={b} kids={kids} learned={bookLearned(store, b)} />
          </li>
        ))}
      </ul>
      {shelf + 1 < lib.shelves.length && (
        <p className="lib-next-shelf">
          <a href={`#/books/${shelf + 2}`}>
            {lib.shelves[shelf + 1].t[lang]} →
          </a>
        </p>
      )}
    </>
  );
}

const nextInShelf = (lib: Library, store: LibStore, kids: boolean, shelf: number): Run => {
  const idx = lessonsOf(lib, shelf, kids).findIndex((_, k) => !lessonDone(store, lib, shelf, kids, k));
  return idx >= 0 ? { kind: 'lesson', shelf, idx } : { kind: 'exam', shelf };
};

/** The card of a book: the spine with the Hebrew title, the name and what it means, the author, when, where, what it is about. */
function BookCard({ lib, b, kids, learned, compact }: { lib: Library; b: LibBook; kids: boolean; learned?: boolean; compact?: boolean }) {
  const { t, locale } = useI18n();
  const lang = locale as Lang;
  return (
    <article className={`lib-card ${tone(lib, b.shelf)}${compact ? ' compact' : ''}`}>
      <div className="lib-card-spine" aria-hidden="true">
        <span className="he" lang="he">
          {b.he}
        </span>
      </div>
      <div className="lib-card-body">
        <header className="lib-card-top">
          <h2>
            {b.t[lang]}
            {learned && <i className="lib-ok" title={t('lib.learnedOne')}>🏆</i>}
          </h2>
          <p className="lib-card-he he" lang="he">
            {b.he}
          </p>
        </header>
        <p className="lib-card-mean">{b.mean[lang]}</p>
        <dl>
          <dt>{t(b.at === 'compiler' ? 'lib.f.compiler' : b.at === 'tradition' ? 'lib.f.tradition' : b.at === 'collective' || b.at === 'school' ? 'lib.f.authors' : 'lib.f.author')}</dt>
          <dd>
            {b.af[lang]}
            <span className="he lib-ah" lang="he">
              {b.ah}
            </span>
          </dd>
          <dt>{t('lib.f.when')}</dt>
          <dd>
            <b>{whenLabel(b, lang, kids)}</b>
            {!kids && <> · {b.dn[lang]}</>}
          </dd>
          {!compact && (
            <>
              <dt>{t('lib.f.place')}</dt>
              <dd>{b.pl[lang]}</dd>
              <dt>{t('lib.f.era')}</dt>
              <dd>{t(`lib.era.${b.era}` as never)}</dd>
            </>
          )}
          <dt>{t('lib.f.about')}</dt>
          <dd>{b.s[lang]}</dd>
          {!compact && !kids && (
            <>
              <dt>{t('lib.f.meaning')}</dt>
              <dd>{b.m[lang]}</dd>
            </>
          )}
        </dl>
        {!compact && (
          <p className="lib-fact">
            <span aria-hidden="true">💡</span> {b.f[lang]}
          </p>
        )}
        {!compact && b.href && (
          <a className="lib-read" href={b.href}>
            {t('lib.readHere')} →
          </a>
        )}
      </div>
    </article>
  );
}

// ── the session: a lesson, an exam or the review ─────────────────────────────────────────────────────────────────

type State = 'answer' | 'right' | 'wrong';

/** the questions a session starts with */
function firstQuestions(run: Run, ctx: Ctx, store: LibStore, today: number): Question[] {
  const seed = Date.now() % 997;
  switch (run.kind) {
    case 'lesson':
      return makeLesson(ctx, run.shelf, lessonsOf(ctx.lib, run.shelf, ctx.kids)[run.idx], seed);
    case 'exam':
      return makeExam(ctx, run.shelf, seed);
    case 'review':
      return makeReview(ctx, store, today);
    case 'placement':
      return makePlacement(ctx, seed);
    case 'chain': {
      const q = askShelfOrder(ctx, run.shelf);
      return q ? [q] : [];
    }
    case 'blitz':
      return [blitzQuestion(ctx, blitzBooks(ctx.lib, store, ctx.kids), 0, seed)];
  }
}

function Session({ run, ctx, store, onStore, onClose, onNext }: { run: Run; ctx: Ctx; store: LibStore; onStore: (s: LibStore) => void; onClose: () => void; onNext: (r: Run) => void }) {
  const { t, locale } = useI18n();
  const lang = locale as Lang;
  const { lib, kids } = ctx;
  const exam = run.kind === 'exam';
  const review = run.kind === 'review';
  const placement = run.kind === 'placement';
  const blitz = run.kind === 'blitz';
  /** lessons and the review help after a mistake; the exam, the placement test and the blitz do not */
  const helps = run.kind === 'lesson' || review || run.kind === 'chain';
  const today = dayNo();
  const [seed] = useState(() => Date.now() % 997);
  const [first] = useState<Question[]>(() => firstQuestions(run, ctx, store, today));
  const [queue, setQueue] = useState<Question[]>(first);
  const [i, setI] = useState(0);
  const [sel, setSel] = useState<string | null>(null);
  const [typed, setTyped] = useState('');
  const [state, setState] = useState<State>('answer');
  const [order, setOrder] = useState<string[]>([]);
  const [right, setRight] = useState(0);
  const [asked, setAsked] = useState(0);
  const [missed, setMissed] = useState<string[]>([]);
  const [combo, setCombo] = useState(0);
  const [misses, setMisses] = useState(0);
  const [extra, setExtra] = useState(0);
  /** the questions that are the help after a mistake: the card again, the same question again */
  const [again, setAgain] = useState<Set<number>>(() => new Set());
  const [early, setEarly] = useState(false);
  const [left, setLeft] = useState(BLITZ_SEC);
  const [results, setResults] = useState<[number, boolean][]>([]);
  const [over, setOver] = useState<null | { pct: number; passed: boolean; level: Level; was: Level; best?: boolean }>(null);
  const st = useRef(store);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => box.current?.focus(), []);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);

  const q = queue[i];
  const firstTry = !again.has(i);
  /** two mistakes in a row — the next question keeps two options */
  const easy = helps && misses >= 2;
  const commit = (s: LibStore) => {
    st.current = s;
    onStore(s);
  };

  const answer = (ok: boolean) => {
    setState(ok ? 'right' : 'wrong');
    feedback(ok ? 'right' : 'wrong', ok ? combo + 1 : 0);
    setCombo(ok ? combo + 1 : 0);
    setMisses(ok ? 0 : misses + 1);
    markStudied();
    if (firstTry) {
      setAsked((n) => n + 1);
      if (ok) setRight((n) => n + 1);
      else setMissed((m) => [...new Set([...m, ...factsOf(q).map(([b]) => b)])]);
      commit(recordAnswer(st.current, q, ok, today, review));
      if (placement) setResults((r) => [...r, [shelfOfQ(lib, q), ok]]);
      // the exam: ten right from the start — passed early; a mistake — one more question on the same book (up to 4)
      if (exam && ok && right + 1 === asked + 1 && asked + 1 >= EXAM_EARLY && i + 1 < queue.length) setEarly(true);
      if (exam && !ok && extra < 4) {
        const f = examFollowUp(ctx, q, extra + seed);
        if (f) {
          setQueue((xs) => [...xs, f]);
          setExtra((n) => n + 1);
        }
      }
    } else if (ok) commit(recordAnswer(st.current, q, true, today));
    if (!ok && helps) {
      // the card of the book at once, and the same question two steps later
      const one = factsOf(q).length === 1 ? factsOf(q)[0][0] : null;
      const help: Question[] = one ? [{ t: 'card', b: one }] : [];
      const at = Math.min(queue.length + help.length, i + 1 + help.length + 2);
      const out = [...queue.slice(0, i + 1), ...help, ...queue.slice(i + 1)];
      out.splice(at, 0, q);
      const moved = new Set<number>();
      // the questions after the insertion point move
      for (const k of again) {
        const k1 = k > i ? k + help.length : k;
        moved.add(k1 >= at ? k1 + 1 : k1);
      }
      help.forEach((_, h) => moved.add(i + 1 + h));
      moved.add(at);
      setAgain(moved);
      setQueue(out);
    }
  };

  const check = () => {
    if (!q || q.t === 'card' || q.t === 'pairs') return;
    if (q.t === 'order') answer(order.join(',') === answerOf(q, lib));
    else if (q.t === 'type') answer(typedRight(typed, book(lib, q.b)));
    else answer(sel === answerOf(q, lib));
  };

  const finish = () => {
    const pct = asked ? Math.round((100 * right) / asked) : 100;
    let s = st.current;
    const was = levelOf(s);
    let passed = false;
    let best = false;
    if (run.kind === 'lesson') {
      const done = lessonDone(s, lib, run.shelf, kids, run.idx);
      s = finishLesson(s, lib, run.shelf, kids, run.idx);
      if (!done) earn('answer', `bk:${lib.id}:${run.shelf}:${run.idx}${kids ? 'k' : ''}`);
    } else if (run.kind === 'exam') {
      const done = examPassed(s, lib, run.shelf, kids);
      s = finishExam(s, lib, run.shelf, kids, pct, today);
      passed = pct >= EXAM_PASS * 100;
      if (passed && !done) earn('answer', `bx:${lib.id}:${run.shelf}${kids ? 'k' : ''}`);
      if (pct >= EXAM_COIN * 100) earn('answer', `bx90:${lib.id}:${run.shelf}${kids ? 'k' : ''}:${today}`);
    } else if (run.kind === 'placement') {
      s = finishPlacement(s, lib, kids, results, today);
      earn('answer', `bp:${lib.id}${kids ? 'k' : ''}`);
    } else if (run.kind === 'blitz') {
      best = right > (s.bz ?? 0);
      if (best) s = { ...s, bz: right };
      if (right >= 5) earn('answer', `bz:${lib.id}:${today}`);
    } else if (run.kind === 'review') earn('answer', `br:${lib.id}:${today}`);
    if (run.kind !== 'placement' && run.kind !== 'blitz') s = nextLevel(s, asked, right);
    commit(s);
    celebrate(exam ? (passed ? 'grand' : 'small') : pct === 100 ? 'big' : 'small', !kids);
    feedback('finish');
    setOver({ pct, passed, level: levelOf(s), was, best });
  };

  // the blitz: the clock runs; at zero — the end
  const finishRef = useRef(finish);
  finishRef.current = finish;
  useEffect(() => {
    if (!blitz || over) return;
    if (left <= 0) {
      finishRef.current();
      return;
    }
    const id = setTimeout(() => setLeft((n) => n - 1), 1000);
    return () => clearTimeout(id);
  }, [blitz, left, over]);

  const next = () => {
    if (exam && early) return finish();
    if (blitz) {
      setQueue((xs) => [...xs, blitzQuestion(ctx, blitzBooks(lib, st.current, kids), xs.length, seed)]);
    } else if (i + 1 >= queue.length) return finish();
    setI(i + 1);
    setSel(null);
    setTyped('');
    setOrder([]);
    setState('answer');
  };

  const lessonName = (shelf: number, idx: number) => {
    const ref = lessonsOf(lib, shelf, kids)[idx];
    return t(lessonT(ref, kids) as never, introRange(lib, shelf, kids, ref));
  };
  const title =
    run.kind === 'review'
      ? t('lib.review')
      : run.kind === 'placement'
        ? t('lib.placement')
        : run.kind === 'blitz'
          ? t('lib.blitz')
          : run.kind === 'chain'
            ? `${t('lib.chainT')} · ${lib.shelves[run.shelf].t[lang]}`
            : run.kind === 'exam'
              ? `${t('lib.exam')} · ${lib.shelves[run.shelf].t[lang]}`
              : `${lessonName(run.shelf, run.idx)} · ${lib.shelves[run.shelf].t[lang]}`;

  if (!q && !over)
    return (
      <div className="ln-session" role="dialog" aria-modal="true" aria-label={title} ref={box} tabIndex={-1}>
        <div className="ln-end">
          <p>{t('lib.reviewNone')}</p>
          <button type="button" className="btn ln-big" onClick={onClose}>
            {t('ln.continueBtn')}
          </button>
        </div>
      </div>
    );

  if (over) {
    const lessons = run.kind === 'lesson' ? lessonsOf(lib, run.shelf, kids) : [];
    const after = run.kind === 'placement' ? nextStep(lib, st.current, kids) : null;
    const nextRun: Run | null =
      run.kind === 'lesson'
        ? run.idx + 1 < lessons.length
          ? { kind: 'lesson', shelf: run.shelf, idx: run.idx + 1 }
          : { kind: 'exam', shelf: run.shelf }
        : run.kind === 'exam' && over.passed && run.shelf + 1 < lib.shelves.length
          ? nextStep(lib, st.current, kids)
          : run.kind === 'placement'
            ? after
            : null;
    const finished = progressOf(lib, st.current, kids).finished;
    const knownShelves = lib.shelves.map((s, n) => (placed(st.current, lib, n, kids) ? s.t[lang] : '')).filter(Boolean);
    const levelName = (l: Level) => t(`lib.level${l}` as never);
    return (
      <div className="ln-session" role="dialog" aria-modal="true" aria-label={title} ref={box} tabIndex={-1}>
        <div className="ln-end lib-end">
          <p className="ln-end-ic" aria-hidden="true">
            {exam ? (over.passed ? '🎓' : '📚') : placement ? '🧭' : blitz ? '⚡' : '📖'}
          </p>
          <h2>
            {exam
              ? t(over.passed ? 'lib.examPass' : 'lib.examFail', { pct: over.pct, pass: Math.round(EXAM_PASS * 100) })
              : placement
                ? t('lib.placeDone')
                : blitz
                  ? t('lib.blitzEnd', { n: right })
                  : t('lib.lessonDone')}
          </h2>
          {exam && early && over.passed && <p className="lib-end-note">{t('lib.examEarly')}</p>}
          {blitz && over.best && right > 0 && <p className="lib-end-note">🏆 {t('lib.blitzBest')}</p>}
          {!blitz && <p className="lib-end-score">{t('lib.score', { n: right, total: asked, pct: over.pct })}</p>}
          {placement && (
            <div className="lib-place-res">
              <p>{knownShelves.length ? t('lib.placeKnown', { list: knownShelves.join(', ') }) : t('lib.placeNone')}</p>
              <p>
                {after && 'shelf' in after ? t('lib.placeStart', { shelf: lib.shelves[after.shelf].t[lang] }) : t('lib.placeAll')}
              </p>
              <p className="lib-end-note">{t('lib.levelNow', { level: levelName(over.level) })}</p>
            </div>
          )}
          {!placement && !blitz && over.level !== over.was && (
            <p className="lib-end-note">{t(over.level > over.was ? 'lib.levelUp' : 'lib.levelDown', { level: levelName(over.level) })}</p>
          )}
          {missed.length > 0 && !placement && (
            <div className="lib-missed">
              <p>{t(exam && !over.passed ? 'lib.repeatThese' : 'lib.missed')}</p>
              <ul>
                {missed.map((id) => {
                  const b = book(lib, id);
                  return (
                    <li key={id}>
                      <b>{b.t[lang]}</b> — {b.a[lang]}, {whenLabel(b, lang, kids)}
                    </li>
                  );
                })}
              </ul>
              <small>{t('lib.toReview')}</small>
            </div>
          )}
          {finished && exam && over.passed && (
            <a className="lib-cert" href={`#/academy/lib-${lib.id}${kids ? '-k' : ''}`} onClick={onClose}>
              <span aria-hidden="true">🎓</span>
              <b>{t('lib.certT')}</b>
              <small>{t('lib.certOpen')} →</small>
            </a>
          )}
          <div className="lib-end-act">
            {exam && !over.passed && (
              <button type="button" className="btn ln-big" onClick={() => onNext({ kind: 'lesson', shelf: run.shelf, idx: 0 })}>
                {t('lib.studyShelf')}
              </button>
            )}
            {nextRun && nextRun.kind !== 'review' && (
              <button type="button" className="btn ln-big" onClick={() => onNext(nextRun)}>
                {placement ? t('lib.continue') : nextRun.kind === 'exam' ? t('lib.toExam') : run.kind === 'exam' ? t('lib.nextShelf') : t('lib.nextLesson')}
              </button>
            )}
            {exam && !over.passed && (
              <button type="button" className="btn ghost ln-big" onClick={() => onNext({ kind: 'exam', shelf: run.shelf })}>
                {t('lib.retry')}
              </button>
            )}
            {blitz && (
              <button type="button" className="btn ln-big" onClick={() => onNext({ kind: 'blitz' })}>
                {t('lib.retry')}
              </button>
            )}
            <button type="button" className="btn ghost ln-big" onClick={onClose}>
              {t('lib.toShelves')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const ready = q.t === 'card' || (q.t === 'order' ? order.length === q.ids.length : q.t === 'pairs' ? false : q.t === 'type' ? typed.trim().length > 1 : sel !== null);
  const total = blitz ? BLITZ_SEC : queue.length;
  const done = blitz ? BLITZ_SEC - left : i;
  /** the easy level: the era under the question */
  const hint = ctx.level === 1 && !placement && (q.t === 'author' || q.t === 'work' || q.t === 'about' || q.t === 'byYear' || q.t === 'type') ? book(lib, q.b) : null;
  return (
    <div className="ln-session lib-session" role="dialog" aria-modal="true" aria-label={title} ref={box} tabIndex={-1}>
      <div className="ln-top">
        <button type="button" className="ln-x" onClick={onClose} aria-label={t('ln.close')}>
          ✕
        </button>
        <span className={`ln-bar${combo >= 3 ? ' hot' : ''}${blitz && left <= 10 ? ' lib-late' : ''}`} role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done}>
          <span style={{ width: `${(100 * (blitz ? left : done)) / total}%` }} />
        </span>
        {blitz ? <span className="ln-combo lib-clock">{left}</span> : combo >= 3 && <span className="ln-combo">{combo}</span>}
      </div>
      <div className="ln-body" aria-live="polite">
        <p className="lib-q-kicker">
          {title}
          {blitz && <> · {t('lib.blitzScore', { n: right })}</>}
        </p>
        {q.t === 'card' ? (
          <>
            {!firstTry && <p className="lib-again">{t('lib.lookAgain')}</p>}
            <BookCard lib={lib} b={book(lib, q.b)} kids={kids} compact />
          </>
        ) : q.t === 'pairs' ? (
          <Pairs key={i} lib={lib} q={q} onDone={(miss) => answer(miss === 0)} done={state !== 'answer'} />
        ) : q.t === 'order' ? (
          <Order lib={lib} q={q} kids={kids} order={order} setOrder={setOrder} state={state} />
        ) : q.t === 'type' ? (
          <TypeAuthor lib={lib} q={q} typed={typed} setTyped={setTyped} state={state} onEnter={() => ready && state === 'answer' && check()} />
        ) : (
          <Ask lib={lib} q={q} kids={kids} sel={sel} state={state} onPick={setSel} easy={easy} />
        )}
        {hint && state === 'answer' && <p className="lib-hint">💡 {t('lib.hintEra', { era: t(`lib.era.${hint.era}` as never) })}</p>}
        {easy && state === 'answer' && 'opts' in q && <p className="lib-hint">{t('lib.easy')}</p>}
      </div>
      <div className={`ln-foot ${state}`}>
        {state !== 'answer' && (
          <div className="ln-fb" key={`${i}-${state}`}>
            <b>{state === 'right' ? (combo >= 3 ? t('ln.combo', { n: combo }) : t('ln.right')) : t('ln.wrong')}</b>
            <Explain lib={lib} q={q} kids={kids} t={t} lang={lang} />
            {state === 'wrong' && helps && <small>{t('lib.retrySoon')}</small>}
          </div>
        )}
        {q.t === 'card' ? (
          <button type="button" className="btn ln-big" onClick={next}>
            {t('lib.gotIt')}
          </button>
        ) : state === 'answer' ? (
          q.t !== 'pairs' && (
            <div className="lib-foot-row">
              {q.t === 'type' && (
                <button type="button" className="btn ghost ln-big" onClick={() => answer(false)}>
                  {t('lib.dontKnow')}
                </button>
              )}
              <button type="button" className="btn ln-big" disabled={!ready} onClick={check}>
                {t('ln.check')}
              </button>
            </div>
          )
        ) : (
          <button type="button" className="btn ln-big" onClick={next} autoFocus>
            {t('ln.continueBtn')}
          </button>
        )}
      </div>
    </div>
  );
}

/** «Впишите автора» — the hard level */
function TypeAuthor({ lib, q, typed, setTyped, state, onEnter }: { lib: Library; q: Extract<Question, { t: 'type' }>; typed: string; setTyped: (s: string) => void; state: State; onEnter: () => void }) {
  const { t, locale } = useI18n();
  const lang = locale as Lang;
  const b = book(lib, q.b);
  return (
    <>
      <h2 className="lib-q">{t('lib.q.type', { book: quoteT(b, lang) })}</h2>
      <p className="lib-q-he he" lang="he">
        {b.he}
      </p>
      <input
        className={`lib-type${state === 'right' ? ' right' : state === 'wrong' ? ' wrong' : ''}`}
        value={typed}
        disabled={state !== 'answer'}
        placeholder={t('lib.typePh')}
        autoFocus
        onChange={(e) => setTyped(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && onEnter()}
      />
    </>
  );
}

const quoteT = (b: LibBook, lang: Lang) => `«${b.t[lang]}»`;

/** a question with options: the prompt and the buttons */
function Ask({ lib, q, kids, sel, state, onPick, easy }: { lib: Library; q: Exclude<Question, { t: 'card' } | { t: 'pairs' } | { t: 'order' } | { t: 'type' }>; kids: boolean; sel: string | null; state: State; onPick: (v: string) => void; easy?: boolean }) {
  const { t, locale } = useI18n();
  const lang = locale as Lang;
  const right = answerOf(q, lib);
  const cls = (v: string) => `ln-opt lib-opt${sel === v ? ' sel' : ''}${state !== 'answer' && v === right ? ' right' : ''}${state === 'wrong' && sel === v && v !== right ? ' wrong' : ''}`;
  const btn = (v: string, label: ReactNode) => (
    <button key={v} type="button" className={cls(v)} disabled={state !== 'answer'} onClick={() => onPick(v)}>
      {label}
    </button>
  );
  const titleOpt = (id: string) => {
    const b = book(lib, id);
    return (
      <>
        <span>{b.t[lang]}</span>
        <small className="he" lang="he">
          {b.he}
        </small>
      </>
    );
  };
  if (q.t === 'earlier') {
    return (
      <>
        <h2 className="lib-q">{t('lib.q.earlier')}</h2>
        <div className="ln-opts lib-two">{q.pair.map((id) => btn(id, titleOpt(id)))}</div>
      </>
    );
  }
  if (q.t === 'fix') {
    const b = book(lib, q.b);
    const src = (f: Fact) => (f === q.wrong ? book(lib, q.from) : b);
    const lines: [Fact, string, string][] = [
      ['a', t('lib.f.author'), src('a').a[lang]],
      ...(b.d.k === 'disputed' ? [] : [['d', t('lib.f.when'), whenLabel(src('d'), lang, kids)] as [Fact, string, string]]),
      ['s', t('lib.f.about'), src('s').s[lang]],
    ];
    return (
      <>
        <h2 className="lib-q">{t('lib.q.fix', { book: quoteT(b, lang) })}</h2>
        <p className="lib-q-he he" lang="he">
          {b.he}
        </p>
        <div className="lib-fix">
          {lines.map(([f, k, v]) => (
            <button key={f} type="button" className={cls(f)} disabled={state !== 'answer'} onClick={() => onPick(f)}>
              <small>{k}</small>
              <span>{v}</span>
            </button>
          ))}
        </div>
      </>
    );
  }
  const b = book(lib, q.b);
  // two mistakes in a row: the right answer and one other
  const opts = easy ? q.opts.filter((id) => id === right || id === q.opts.find((x) => x !== right)) : q.opts;
  const prompt =
    q.t === 'author'
      ? t('lib.q.author', { book: quoteT(b, lang) })
      : q.t === 'work'
        ? t('lib.q.work', { author: b.a[lang] })
        : q.t === 'when'
          ? t(kids ? 'lib.q.century' : 'lib.q.when', { book: quoteT(b, lang) })
          : q.t === 'byYear'
            ? t('lib.q.byYear', { when: whenLabel(b, lang, kids) })
            : t('lib.q.about');
  return (
    <>
      <h2 className="lib-q">{prompt}</h2>
      {(q.t === 'author' || q.t === 'when') && (
        <p className="lib-q-he he" lang="he">
          {b.he}
        </p>
      )}
      {q.t === 'about' && <p className="lib-q-about">{b.s[lang]}</p>}
      <div className={`ln-opts${opts.length === 3 ? ' lib-three' : ''}`}>
        {opts.map((id) =>
          btn(
            id,
            q.t === 'author' ? (
              <span>{book(lib, id).a[lang]}</span>
            ) : q.t === 'when' ? (
              <span>{whenLabel(book(lib, id), lang, kids)}</span>
            ) : (
              titleOpt(id)
            ),
          ),
        )}
      </div>
    </>
  );
}

/** «Собери хронологию»: tap the books from the earliest */
function Order({ lib, q, kids, order, setOrder, state }: { lib: Library; q: Extract<Question, { t: 'order' }>; kids: boolean; order: string[]; setOrder: (o: string[]) => void; state: State }) {
  const { t, locale } = useI18n();
  const lang = locale as Lang;
  const truth = byTime(lib, q.ids);
  return (
    <>
      <h2 className="lib-q">{t('lib.q.order')}</h2>
      <ol className="lib-order">
        {(state === 'answer' ? order : truth).map((id, k) => (
          <li key={id} className={state === 'answer' ? '' : order[k] === id ? 'ok' : 'bad'}>
            <span>{k + 1}</span> {book(lib, id).t[lang]}
            {state !== 'answer' && <small> · {whenLabel(book(lib, id), lang, kids)}</small>}
          </li>
        ))}
      </ol>
      {state === 'answer' && (
        <div className="ln-opts">
          {q.ids
            .filter((id) => !order.includes(id))
            .map((id) => (
              <button key={id} type="button" className="ln-opt lib-opt" onClick={() => setOrder([...order, id])}>
                <span>{book(lib, id).t[lang]}</span>
                <small className="he" lang="he">
                  {book(lib, id).he}
                </small>
              </button>
            ))}
        </div>
      )}
      {state === 'answer' && order.length > 0 && (
        <button type="button" className="lib-undo" onClick={() => setOrder(order.slice(0, -1))}>
          ↶ {t('lib.undo')}
        </button>
      )}
    </>
  );
}

/** «Собери пару»: a title, then its author */
function Pairs({ lib, q, onDone, done }: { lib: Library; q: Extract<Question, { t: 'pairs' }>; onDone: (miss: number) => void; done: boolean }) {
  const { t, locale } = useI18n();
  const lang = locale as Lang;
  const [right] = useState(() => [...q.ids].sort((a, b) => book(lib, a).a[lang].localeCompare(book(lib, b).a[lang])));
  const [pick, setPick] = useState<string | null>(null);
  const [paired, setPaired] = useState<string[]>([]);
  const [bad, setBad] = useState<string | null>(null);
  const [miss, setMiss] = useState(0);
  const tryPair = (author: string) => {
    if (!pick || done) return;
    if (book(lib, author).ak === book(lib, pick).ak) {
      const np = [...paired, pick];
      setPaired(np);
      setPick(null);
      feedback('pair');
      if (np.length === q.ids.length) onDone(miss);
    } else {
      setMiss((m) => m + 1);
      setBad(author);
      feedback('wrong');
      setTimeout(() => setBad(null), 450);
    }
  };
  return (
    <>
      <h2 className="lib-q">{t('lib.q.pairs')}</h2>
      <div className="lib-pairs">
        <div>
          {q.ids.map((id) => (
            <button key={id} type="button" className={`ln-opt lib-opt${pick === id ? ' sel' : ''}${paired.includes(id) ? ' right gone' : ''}`} disabled={paired.includes(id)} onClick={() => setPick(id)}>
              <span>{book(lib, id).t[lang]}</span>
            </button>
          ))}
        </div>
        <div>
          {right.map((id) => {
            const usedBy = paired.find((p) => book(lib, p).ak === book(lib, id).ak);
            return (
              <button key={id} type="button" className={`ln-opt lib-opt${usedBy ? ' right gone' : ''}${bad === id ? ' wrong' : ''}`} disabled={!!usedBy || !pick} onClick={() => tryPair(id)}>
                <span>{book(lib, id).a[lang]}</span>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}

/** under the answer — the learning moment: the book, its author, when and what it is about */
function Explain({ lib, q, kids, t, lang }: { lib: Library; q: Question; kids: boolean; t: T; lang: Lang }) {
  if (q.t === 'card' || q.t === 'order' || q.t === 'pairs') return null;
  if (q.t === 'earlier') {
    const [a, b] = byTime(lib, q.pair).map((id) => book(lib, id));
    return (
      <span className="ln-sol">
        {t('lib.earlierIs', { a: quoteT(a, lang), wa: whenLabel(a, lang, kids), b: quoteT(b, lang), wb: whenLabel(b, lang, kids) })}
      </span>
    );
  }
  const b = book(lib, q.b);
  return (
    <span className="ln-sol">
      {q.t === 'fix' && <>{t('lib.fixIs', { what: t(q.wrong === 'a' ? 'lib.f.author' : q.wrong === 'd' ? 'lib.f.when' : 'lib.f.about') })} </>}
      <b>{quoteT(b, lang)}</b> — {b.a[lang]} · {whenLabel(b, lang, kids)}
      <br />
      {b.s[lang]}
    </span>
  );
}
