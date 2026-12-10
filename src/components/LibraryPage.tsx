import { Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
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
  EXAM_COIN,
  EXAM_PASS,
  LIB_KEY,
  answerOf,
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
  type LessonKind,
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
type Run = { kind: 'lesson'; shelf: number; idx: number } | { kind: 'exam'; shelf: number } | { kind: 'review' };

/**
 * `#/books[/<полка 1–5>]` — «Еврейская библиотека», курс Академии (src/core/library.ts): пять полок по 8 книг (детям — по 4);
 * путь «Хочу выучить» — карточки и уроки-игры полки, потом экзамен; путь «Я знаю» — сразу экзамен любой полки.
 */
export function LibraryPage({ view }: { view?: string }) {
  const { t, locale } = useI18n();
  const lang = locale as Lang;
  const kids = useMode() === 'kids';
  const lib = JEWISH;
  const ctx: Ctx = useMemo(() => ({ lib, kids, lang }), [lib, kids, lang]);
  const [store, setStore] = useState<LibStore>(readStore);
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
          <Home lib={lib} store={store} kids={kids} due={due.length} onRun={setRun} onCheck={() => setCheck(true)} />
        ) : (
          <ShelfView lib={lib} shelf={shelf} store={store} kids={kids} onRun={setRun} />
        )}
      </div>
      <Colophon />
      <Sheet open={check} onClose={() => setCheck(false)} title={t('lib.checkT')} closeLabel={t('ln.close')}>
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
function Home({ lib, store, kids, due, onRun, onCheck }: { lib: Library; store: LibStore; kids: boolean; due: number; onRun: (r: Run) => void; onCheck: () => void }) {
  const { t, locale } = useI18n();
  const lang = locale as Lang;
  const p = progressOf(lib, store, kids);
  const started = p.learned > 0 || Object.keys(store.l).some((k) => k.startsWith(lib.id + ':')) || p.exams.some(Boolean);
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
        <AddCourse course="library" />
      </header>

      {due > 0 && (
        <button type="button" className="lib-review" onClick={() => onRun({ kind: 'review' })}>
          <span aria-hidden="true">↻</span>
          <b>{t('lib.reviewT', { n: due })}</b>
          <small>{t('lib.reviewP')}</small>
        </button>
      )}
      {p.finished && (
        <a className="lib-cert" href={`#/academy/lib-${lib.id}${kids ? '-k' : ''}`}>
          <span aria-hidden="true">🎓</span>
          <b>{t('lib.certT')}</b>
          <small>{t('lib.certOpen')} →</small>
        </a>
      )}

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
      <LibraryTree lib={lib} store={store} card={(b) => <BookCard lib={lib} b={b} kids={kids} learned={bookLearned(store, b)} />} />
      <p className="lib-note">{t('lib.note')}</p>
    </>
  );
}

/** what «Продолжить» opens: the first lesson not done of the first open shelf not passed, else its exam */
function nextStep(lib: Library, store: LibStore, kids: boolean): Run {
  for (let i = 0; i < lib.shelves.length; i++) {
    if (examPassed(store, lib, i, kids)) continue;
    const idx = lessonsOf(kids).findIndex((_, k) => !lessonDone(store, lib, i, kids, k));
    return idx >= 0 ? { kind: 'lesson', shelf: i, idx } : { kind: 'exam', shelf: i };
  }
  return { kind: 'review' };
}

const LESSON_T: Record<LessonKind, string> = { intro1: 'lib.l.intro1', intro2: 'lib.l.intro2', who: 'lib.l.who', when: 'lib.l.when', what: 'lib.l.what' };
/** the name of a lesson: the children have three — «Знакомство», «Кто написал?», «Когда и о чём?» */
const lessonT = (k: LessonKind, kids: boolean) => (kids ? (k === 'intro1' ? 'lib.l.introKids' : k === 'what' ? 'lib.l.whatKids' : LESSON_T[k]) : LESSON_T[k]);

/** «Знакомство: книги 1–4 / 5–8» — по числу книг полки (на полках Хабада их 6–7) */
function introRange(lib: Library, shelf: number, k: LessonKind) {
  const n = shelfBooks(lib, shelf).length;
  const half = Math.ceil(n / 2);
  return k === 'intro2' ? { a: half + 1, b: n } : { a: 1, b: half };
}

function ShelfCard({ lib, shelf, store, kids, onRun }: { lib: Library; shelf: number; store: LibStore; kids: boolean; onRun: (r: Run) => void }) {
  const { t, locale } = useI18n();
  const lang = locale as Lang;
  const s = lib.shelves[shelf];
  const books = shelfBooks(lib, shelf, kids);
  const open = shelfOpen(store, lib, shelf, kids);
  const passed = examPassed(store, lib, shelf, kids);
  const learned = books.filter((b) => bookLearned(store, b)).length;
  const lessons = lessonsOf(kids);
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
        <small>{t('lib.learnedOf', { n: learned, total: books.length })}</small>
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
        {lessons.map((k, idx) => {
          const done = lessonDone(store, lib, shelf, kids, idx);
          return (
            <li key={k}>
              <button type="button" className={`lib-step${done ? ' done' : ''}`} disabled={!open} onClick={() => onRun({ kind: 'lesson', shelf, idx })}>
                <i aria-hidden="true">{done ? '✓' : idx + 1}</i>
                {t(lessonT(k, kids) as never, introRange(lib, shelf, k))}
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
      </ol>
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
  const idx = lessonsOf(kids).findIndex((_, k) => !lessonDone(store, lib, shelf, kids, k));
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
            {learned && <i className="lib-ok" title={t('lib.learnedOne')}>✓</i>}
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

function Session({ run, ctx, store, onStore, onClose, onNext }: { run: Run; ctx: Ctx; store: LibStore; onStore: (s: LibStore) => void; onClose: () => void; onNext: (r: Run) => void }) {
  const { t, locale } = useI18n();
  const lang = locale as Lang;
  const { lib, kids } = ctx;
  const exam = run.kind === 'exam';
  const review = run.kind === 'review';
  const today = dayNo();
  const [first] = useState<Question[]>(() =>
    run.kind === 'lesson' ? makeLesson(ctx, run.shelf, lessonsOf(kids)[run.idx], Date.now() % 997) : run.kind === 'exam' ? makeExam(ctx, run.shelf, Date.now() % 997) : makeReview(ctx, store, today),
  );
  const [queue, setQueue] = useState<Question[]>(first);
  const [i, setI] = useState(0);
  const [sel, setSel] = useState<string | null>(null);
  const [state, setState] = useState<State>('answer');
  const [order, setOrder] = useState<string[]>([]);
  const [right, setRight] = useState(0);
  const [asked, setAsked] = useState(0);
  const [missed, setMissed] = useState<string[]>([]);
  const [combo, setCombo] = useState(0);
  const [over, setOver] = useState<null | { pct: number; passed: boolean }>(null);
  const st = useRef(store);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => box.current?.focus(), []);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);

  const q = queue[i];
  const firstTry = i < first.length;
  const commit = (s: LibStore) => {
    st.current = s;
    onStore(s);
  };

  const answer = (ok: boolean) => {
    setState(ok ? 'right' : 'wrong');
    feedback(ok ? 'right' : 'wrong', ok ? combo + 1 : 0);
    setCombo(ok ? combo + 1 : 0);
    markStudied();
    if (firstTry) {
      setAsked((n) => n + 1);
      if (ok) setRight((n) => n + 1);
      else setMissed((m) => [...new Set([...m, ...factsOf(q).map(([b]) => b)])]);
      commit(recordAnswer(st.current, q, ok, today, review));
    } else if (ok) commit(recordAnswer(st.current, q, true, today));
    // a lesson asks a wrong question again at the end; an exam does not
    if (!ok && !exam) setQueue((xs) => [...xs, q]);
  };

  const check = () => {
    if (!q || q.t === 'card' || q.t === 'pairs') return;
    if (q.t === 'order') answer(order.join(',') === answerOf(q, lib));
    else answer(sel === answerOf(q, lib));
  };

  const finish = () => {
    const pct = asked ? Math.round((100 * right) / asked) : 100;
    let s = st.current;
    let passed = false;
    if (run.kind === 'lesson') {
      const was = lessonDone(s, lib, run.shelf, kids, run.idx);
      s = finishLesson(s, lib, run.shelf, kids, run.idx);
      if (!was) earn('answer', `bk:${lib.id}:${run.shelf}:${run.idx}${kids ? 'k' : ''}`);
    } else if (run.kind === 'exam') {
      const was = examPassed(s, lib, run.shelf, kids);
      s = finishExam(s, lib, run.shelf, kids, pct, today);
      passed = pct >= EXAM_PASS * 100;
      if (passed && !was) earn('answer', `bx:${lib.id}:${run.shelf}${kids ? 'k' : ''}`);
      if (pct >= EXAM_COIN * 100) earn('answer', `bx90:${lib.id}:${run.shelf}${kids ? 'k' : ''}:${today}`);
    } else earn('answer', `br:${lib.id}:${today}`);
    commit(s);
    celebrate(run.kind === 'exam' ? (passed ? 'grand' : 'small') : pct === 100 ? 'big' : 'small', !kids);
    feedback('finish');
    setOver({ pct, passed });
  };

  const next = () => {
    if (i + 1 >= queue.length) return finish();
    setI(i + 1);
    setSel(null);
    setOrder([]);
    setState('answer');
  };

  const title = run.kind === 'review' ? t('lib.review') : run.kind === 'exam' ? `${t('lib.exam')} · ${lib.shelves[run.shelf].t[lang]}` : `${t(lessonT(lessonsOf(kids)[run.idx], kids) as never, introRange(lib, run.shelf, lessonsOf(kids)[run.idx]))} · ${lib.shelves[run.shelf].t[lang]}`;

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
    const nextRun: Run | null =
      run.kind === 'lesson'
        ? run.idx + 1 < lessonsOf(kids).length
          ? { kind: 'lesson', shelf: run.shelf, idx: run.idx + 1 }
          : { kind: 'exam', shelf: run.shelf }
        : run.kind === 'exam' && over.passed && run.shelf + 1 < lib.shelves.length
          ? { kind: 'lesson', shelf: run.shelf + 1, idx: 0 }
          : null;
    const finished = progressOf(lib, st.current, kids).finished;
    return (
      <div className="ln-session" role="dialog" aria-modal="true" aria-label={title} ref={box} tabIndex={-1}>
        <div className="ln-end lib-end">
          <p className="ln-end-ic" aria-hidden="true">
            {exam ? (over.passed ? '🎓' : '📚') : '📖'}
          </p>
          <h2>{exam ? t(over.passed ? 'lib.examPass' : 'lib.examFail', { pct: over.pct, pass: Math.round(EXAM_PASS * 100) }) : t('lib.lessonDone')}</h2>
          <p className="lib-end-score">{t('lib.score', { n: right, total: asked, pct: over.pct })}</p>
          {missed.length > 0 && (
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
            {nextRun && (
              <button type="button" className="btn ln-big" onClick={() => onNext(nextRun)}>
                {nextRun.kind === 'exam' ? t('lib.toExam') : run.kind === 'exam' ? t('lib.nextShelf') : t('lib.nextLesson')}
              </button>
            )}
            {exam && !over.passed && (
              <button type="button" className="btn ghost ln-big" onClick={() => onNext({ kind: 'exam', shelf: run.shelf })}>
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

  const ready = q.t === 'card' || (q.t === 'order' ? order.length === q.ids.length : q.t === 'pairs' ? false : sel !== null);
  return (
    <div className="ln-session lib-session" role="dialog" aria-modal="true" aria-label={title} ref={box} tabIndex={-1}>
      <div className="ln-top">
        <button type="button" className="ln-x" onClick={onClose} aria-label={t('ln.close')}>
          ✕
        </button>
        <span className={`ln-bar${combo >= 3 ? ' hot' : ''}`} role="progressbar" aria-valuemin={0} aria-valuemax={queue.length} aria-valuenow={i}>
          <span style={{ width: `${(100 * i) / queue.length}%` }} />
        </span>
        {combo >= 3 && <span className="ln-combo">{combo}</span>}
      </div>
      <div className="ln-body" aria-live="polite">
        <p className="lib-q-kicker">{title}</p>
        {q.t === 'card' ? (
          <BookCard lib={lib} b={book(lib, q.b)} kids={kids} compact />
        ) : q.t === 'pairs' ? (
          <Pairs key={i} lib={lib} q={q} onDone={(miss) => answer(miss === 0)} done={state !== 'answer'} />
        ) : q.t === 'order' ? (
          <Order lib={lib} q={q} kids={kids} order={order} setOrder={setOrder} state={state} />
        ) : (
          <Ask lib={lib} q={q} kids={kids} sel={sel} state={state} onPick={setSel} />
        )}
      </div>
      <div className={`ln-foot ${state}`}>
        {state !== 'answer' && (
          <div className="ln-fb" key={`${i}-${state}`}>
            <b>{state === 'right' ? (combo >= 3 ? t('ln.combo', { n: combo }) : t('ln.right')) : t('ln.wrong')}</b>
            <Explain lib={lib} q={q} kids={kids} t={t} lang={lang} />
            {state === 'wrong' && !exam && <small>{t('ln.retry')}</small>}
          </div>
        )}
        {q.t === 'card' ? (
          <button type="button" className="btn ln-big" onClick={next}>
            {t('lib.gotIt')}
          </button>
        ) : state === 'answer' ? (
          q.t !== 'pairs' && (
            <button type="button" className="btn ln-big" disabled={!ready} onClick={check}>
              {t('ln.check')}
            </button>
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

const quoteT = (b: LibBook, lang: Lang) => `«${b.t[lang]}»`;

/** a question with options: the prompt and the buttons */
function Ask({ lib, q, kids, sel, state, onPick }: { lib: Library; q: Exclude<Question, { t: 'card' } | { t: 'pairs' } | { t: 'order' }>; kids: boolean; sel: string | null; state: State; onPick: (v: string) => void }) {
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
      <div className={`ln-opts${q.opts.length === 3 ? ' lib-three' : ''}`}>
        {q.opts.map((id) =>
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
