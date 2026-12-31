import { useEffect, useMemo, useState } from 'react';
import { useI18n } from '../i18n';
import { koeletProgress } from '../core/koelet';
import { LIB_KEY, emptyStore, normStore, progressOf as libProgressOf } from '../core/library';
import { JEWISH } from '../library/jewish';
import { MOSHE } from '../library/moshe';
import { CH_KEY, LEVELS_GAIN, MAX_LEVEL, SKILL, TASKS, TASK_ICON, TIERS, type Task, emptyStore as chEmpty, bestGain, maxLevelOf, normStore as chNorm, tierProgress } from '../core/chochmaStore';
import { gamesPlayed, readPractice } from '../core/chochmaGames';
import type { MessageKey } from '../i18n/locales/ru';
import { TopBar } from './TopBar';
import { AcademyReport, useMonthName } from './AcademyReport';
import { useHabit } from '../core/habit';
import { isMonth, monthOf, monthReport, shiftMonth } from '../core/studyReport';
import { Colophon } from './Colophon';
import { LESSONS } from '../lessons';
import { TEACHERS, type TeacherId } from '../lessons/teachers';
import { lessonScore } from '../core/progress';
import { readScore, readStore } from '../core/readCheck';
import { useMode } from '../core/mode';
import { localToday, readingPlan } from '../core/tanakh';
import { chochmaShown, useCourses } from '../core/courses';
import { formatMinutes, totalMinutes, useStudyMinutes } from '../core/studyTime';
import { isAdmin } from '../admin/github';
import { readQuizStore, quizReady } from '../core/quiz';
import { readDoneStore } from '../core/tanakhDone';
import { WORDS_ALL, readWordStore, wordsCertificates } from '../core/words';
import { readStars, torahWords, torahWordsCertificates } from '../core/torahWords';
import { HEMSHECH, allPassages, hsCertificates, hsIsDone, passageDate, readHsDone, todayIndex } from '../core/hemshech';
import { NIFLAOT_LOGO, PRINT_PARTNERS } from '../core/partners';
import { NIGUNIM } from '../nigun';
import { nigunCertificates, readNigunStore } from '../core/nigunGame';
import { civilDate, jewishDate } from '../core/hebrewDate';
import { useAccount } from '../core/account';
import { routeLink } from '../core/site';
import { QrCode } from './QrCode';
import { setOtherPage } from '../core/assistant';
import { academyContext } from '../core/assistantPages';
import {
  PASS,
  RECTOR,
  isDone,
  TORAH_BOOKS,
  tanakhCertificates,
  tanakhProgress,
  torahBookComplete,
  torahCertificates,
  torahProgress,
  type Certificate,
  type Progress,
} from '../core/academy';

type Lang = 'ru' | 'en' | 'de';
const langOf = (locale: string): Lang => (locale === 'en' || locale === 'de' ? locale : 'ru');
const pct = (p: Progress) => (p.max ? Math.round((100 * p.got) / p.max) : 0);
const PASS_PCT = Math.round(PASS * 100);

/**
 * The faculties of the Academy («факультативы»), by the mode. The children: «Лашон ґа-кодеш» (letters and the words of
 * the Torah), «Святая арифметика» (the gematria of the Baal HaTurim — the game), «Святая музыка» (the niggunim of m770.org
 * by karaoke, #/nigun) and «Кодеш ґа-кодашим» (the Chassidut of the Rebbe — investigations and cards). The adults:
 * the Prophets and Writings and the Chassidut of Chabad («Ґемшех Самех-Вав») first, then the same four «the grown-up
 * way»: the words of Tanakh, the Baal HaTurim and the Rebbe's talks to read.
 */
type FacultyId = 'lashon' | 'gematria' | 'nigun' | 'rebbe' | 'tanakh' | 'hemshech' | 'koelet' | 'library' | 'moshe' | 'chochma';
const FACULTIES: Record<'kids' | 'adults', FacultyId[]> = {
  kids: ['lashon', 'gematria', 'nigun', 'rebbe', 'koelet', 'library', 'moshe', 'chochma'],
  adults: ['tanakh', 'hemshech', 'lashon', 'gematria', 'nigun', 'rebbe', 'koelet', 'library', 'moshe', 'chochma'],
};
const FACULTY: Record<FacultyId, { he: string; color: string }> = {
  lashon: { he: 'לשון הקודש', color: 'gold' },
  gematria: { he: 'גימטריא', color: 'tchelet' },
  nigun: { he: 'ניגון', color: 'gold' },
  rebbe: { he: 'קודש הקדשים', color: 'green' },
  tanakh: { he: 'נביאים וכתובים', color: 'tchelet' },
  hemshech: { he: 'חסידות', color: 'green' },
  koelet: { he: 'קהלת', color: 'green' },
  library: { he: 'הספרייה היהודית', color: 'gold' },
  moshe: { he: 'ממשה עד משה', color: 'tchelet' },
  chochma: { he: 'חכמה פליאה', color: 'tchelet' },
};
/** Where to learn in each faculty: [href, UI key], the children's and the adults'. */
const LINKS: Record<FacultyId, Record<'k' | 'a', [string, MessageKey][]>> = {
  lashon: { k: [['#/lashon', 'ln.title'], ['#/torah-words', 'tw.title'], ['#/letters', 'abc.title']], a: [['#/lashon', 'ln.title'], ['#/words', 'words.mine'], ['#/letters', 'abc.title']] },
  gematria: { k: [['#/daily', 'daily.title'], ['#/facts', 'facts.title'], ['#/math/add', 'math.title']], a: [['#/daily', 'daily.title'], ['#/facts', 'facts.title']] },
  nigun: { k: [['#/nigun', 'nigun.title']], a: [['#/nigun', 'nigun.title']] },
  rebbe: { k: [['#/shabbat-table', 'table.title'], ['#/digest', 'digest.title']], a: [['#/shabbat-table', 'table.title'], ['#/digest', 'digest.title']] },
  tanakh: { k: [], a: [['#/neviim', 'tanakh.neviim'], ['#/ketuvim', 'tanakh.ketuvim'], ['#/digest', 'digest.title']] },
  hemshech: { k: [], a: [['#/hemshech', 'hs.menuLbl']] },
  koelet: { k: [], a: [] },
  library: { k: [['#/books', 'lib.title']], a: [['#/books', 'lib.title']] },
  moshe: { k: [['#/moshe', 'courses.moshe'], ['#/chain/moshe', 'lm.gameT']], a: [['#/moshe', 'courses.moshe'], ['#/chain/moshe', 'lm.gameT']] },
  chochma: { k: [['#/chochma', 'hp.title']], a: [['#/chochma', 'hp.title']] },
};

/** Every certificate with its progress on this device. */
export function useCertificates() {
  const mode = useMode();
  const kids = mode === 'kids';
  const choice = useCourses(mode);
  const plan = readingPlan(choice);
  return useMemo(() => {
    const today = localToday();
    const store = readQuizStore();
    const read = readDoneStore(plan.id);
    const torah = torahCertificates(LESSONS).map((c) => {
      const legacy = (slug: string) => LESSONS.find((l) => l.slug === slug)?.legacyStorageKey;
      const rs = readStore();
      const progress = torahProgress(c, (slug) => lessonScore(slug, legacy(slug)), torahBookComplete(c.book.id as never), (l) => readScore(l, rs));
      // the reading path starts at the first lesson whose «Проверь себя» isn't finished
      const toRead = c.lessons.find((l) => { const x = readScore(l, rs); return x.done < x.n; }) ?? c.lessons[0];
      return { ...c, progress, href: `#/${c.lessons[0].slug}`, readHref: `#/${toRead.slug}/read` };
    });
    const tanakh = tanakhCertificates(plan.days, today).map((c) => {
      const progress = tanakhProgress(c, plan.annual ? {} : store, (date) => !plan.annual && quizReady(date), read);
      const ready = c.days.filter((d) => !plan.annual && quizReady(d.date)).length;
      const first = c.days.find((d) => !plan.annual && quizReady(d.date) && !(store[`${d.date}:${c.section}`]?.best >= 0));
      // the reading starts at the first passage of the book not marked «Я прочитал(а)»
      const toRead = c.days.find((d) => !isDone(read, d.date, c.section!)) ?? c.days[0];
      return { ...c, progress, ready, href: `#/${c.section}/${toRead.date}`, quizHref: first && `#/${c.section}/${first.date}/quiz` };
    });
    // the reader's tracker: the passages of the whole cycle read, and those of the days already past
    const tracker = (['neviim', 'ketuvim'] as const).map((section) => {
      const past = plan.days.filter((d) => d.date <= today);
      const missed = past.find((d) => !isDone(read, d.date, section));
      return {
        section,
        read: plan.days.filter((d) => isDone(read, d.date, section)).length,
        total: plan.days.length,
        pastRead: past.filter((d) => isDone(read, d.date, section)).length,
        past: past.length,
        missed: missed?.date,
      };
    });
    // «Хасидут»: a certificate for each discourse; the reading starts at its first open passage not marked read
    const hsDone = readHsDone();
    const passages = allPassages();
    const hsToday = todayIndex(today);
    const hemshech = hsCertificates(today, undefined, hsDone).map((c) => {
      const toRead = c.maamar.passages.find((p) => !hsIsDone(hsDone, p.id) && passageDate(passages.findIndex((x) => x.p === p)) <= today) ?? c.maamar.passages[0];
      return { ...c, ready: c.progress.parts, href: `#/hemshech/${toRead.id}` };
    });
    const hsMissed = passages.find((x, k) => k <= hsToday && !hsIsDone(hsDone, x.p.id));
    const hsTracker = {
      read: passages.filter((x) => hsIsDone(hsDone, x.p.id)).length,
      total: passages.length,
      pastRead: passages.filter((x, k) => k <= hsToday && hsIsDone(hsDone, x.p.id)).length,
      past: hsToday + 1,
      missed: hsMissed && { id: hsMissed.p.id, date: passageDate(passages.indexOf(hsMissed)) },
    };
    // «Иврит Танаха»: 100 / 300 / 500 words confirmed by the review (src/core/words.ts)
    const words = wordsCertificates(readWordStore());
    // children: «Знаток слов главы» — every word of a portion's lessons on three stars («Слова Торы», src/core/torahWords.ts)
    const torahWordsCerts = torahWordsCertificates(torahWords(LESSONS, 'ru'), readStars());
    // «Святая музыка»: «Знаток нигуна» — the karaoke game on points (src/core/nigunGame.ts)
    // only in the admin's browser for now (owner, 01.11.2026)
    const nigun = isAdmin() ? nigunCertificates(NIGUNIM, readNigunStore()) : [];
    // «Еврейская библиотека»: one certificate — all five shelves' exams passed (src/core/library.ts); the children — their 20 books
    const library = libraryCertificate(kids);
    // «От Моше до Моше»: the same engine, five parts
    const moshe = libraryCertificate(kids, MOSHE, '#/moshe');
    // «Хохма плиа»: three stages — the levels of the tasks, training days, the course games (src/core/chochmaStore.ts)
    const chochma = chochmaShown() ? chochmaCertificates() : [];
    return { torah, tanakh, tracker, hemshech, hsTracker, words, torahWords: torahWordsCerts, nigun, library, moshe, chochma };
  }, [plan, kids]);
}

/** «Знаток еврейской библиотеки»: the exams of the shelves — got (sum of the best results, %), parts — shelves, done — passed */
function libraryCertificate(kids: boolean, lib = JEWISH, href = '#/books'): Certificate & { progress: Progress; href: string; learned: number; books: number; exams: number[] } {
  let store = emptyStore();
  try {
    store = normStore(JSON.parse(localStorage.getItem(LIB_KEY) ?? 'null'));
  } catch {}
  const p = libProgressOf(lib, store, kids);
  return {
    id: `lib-${lib.id}${kids ? '-k' : ''}`,
    kind: 'library',
    book: { id: lib.id, he: lib.he, name: lib.title },
    progress: { got: p.exams.reduce((a, x) => a + x, 0), max: 100 * p.shelves, done: p.passed, parts: p.shelves, complete: true, earned: p.finished },
    href,
    learned: p.learned,
    books: p.books,
    exams: p.exams,
  };
}

const HP_TIER_HE = ['רֵאשִׁית חָכְמָה', 'דֶּרֶךְ חָכְמָה', 'חָכְמָה פְּלִיאָה'];
/** «Хохма плиа»: a certificate for each of the three stages; parts — the conditions of the stage, done — those met */
function chochmaCertificates(): (Certificate & { progress: Progress; levels: (readonly [Task, number])[]; days: number; games: number })[] {
  const st = chochmaStore();
  const pr = readPractice();
  const NAMES = [
    { ru: 'Ступень 1 · Начало мудрости', en: 'Stage 1 · The beginning of wisdom', de: 'Stufe 1 · Der Anfang der Weisheit' },
    { ru: 'Ступень 2 · Путь мудрости', en: 'Stage 2 · The way of wisdom', de: 'Stufe 2 · Der Weg der Weisheit' },
    { ru: 'Ступень 3 · Дивная мудрость', en: 'Stage 3 · Wondrous wisdom', de: 'Stufe 3 · Wunderbare Weisheit' },
  ];
  const name = (n: number) => NAMES[n - 1];
  return TIERS.map((x) => {
    const p = tierProgress(st, pr, x);
    return {
      id: `hp-${x.n}`,
      kind: 'chochma' as const,
      book: { id: `hp-${x.n}`, he: HP_TIER_HE[x.n - 1], name: name(x.n) },
      progress: { got: Math.round(p.share * 100), max: 100, done: p.done, parts: p.parts.length, complete: true, earned: p.earned },
      levels: TASKS.map((t) => [t, maxLevelOf(st, t)] as const),
      days: st.n,
      games: gamesPlayed(pr).size,
    };
  });
}

/** название «книги» сертификата; у «Хохма плиа» — из текстов интерфейса (есть и на украинском, и на иврите) */
function bookName(c: Certificate, lang: keyof Certificate['book']['name'], t: ReturnType<typeof useI18n>['t']) {
  if (c.kind === 'chochma') return t(`hp.tier${c.id.slice(3)}` as 'hp.tier1');
  return c.book.name[lang];
}

function certTitle(c: Certificate, t: ReturnType<typeof useI18n>['t']) {
  if (c.kind === 'library') return t(c.book.id === MOSHE.id ? 'lm.certT' : 'lib.certT');
  if (c.kind === 'chochma') return t('hp.certT');
  return c.kind === 'torah'
    ? t(`academy.master.${c.teacher!}`)
    : c.kind === 'hemshech'
      ? t('academy.master.hemshech')
      : c.kind === 'words'
        ? t(c.id === 'w-all' ? 'academy.master.wordsAll' : 'academy.master.words')
        : c.kind === 'torahWords'
          ? t('academy.master.torahWords')
          : c.kind === 'nigun'
            ? t('academy.master.nigun')
          : t('academy.master.tanakh');
}

/** Under the title: the book (with its Hebrew name), or the discourse of «Хасидут» (no Hebrew there). */
function certBook(c: Certificate, t: ReturnType<typeof useI18n>['t'], lang: Lang) {
  if (c.kind === 'hemshech') return <>{t('academy.maamar', { name: bookName(c, lang, t) })}</>;
  return (
    <>
      {t('academy.book', { name: bookName(c, lang, t) })} · <span className="he" lang="he">{c.book.he}</span>
    </>
  );
}

/**
 * «Тайна Коэлета» (koelet/, src/core/koelet.ts): the game gives its own certificate (with the hero's name, the photo and the
 * personal page) after the seven worlds — here the worlds done and the way to it.
 */
function chochmaStore() {
  try {
    return chNorm(JSON.parse(localStorage.getItem(CH_KEY) ?? 'null'));
  } catch {
    return chEmpty();
  }
}

/** «Хохма плиа»: the level of each task (src/core/chochma.ts); no certificate yet */
function ChochmaCard({ certs }: { certs: ReturnType<typeof chochmaCertificates> }) {
  const { t } = useI18n();
  const st = chochmaStore();
  return (
    <>
      <ul className="ac-list">
        {TASKS.map((x) => {
          const lv = st.lv[x] ?? 1;
          return (
            <li key={x} className="ac-card t-tchelet">
              <div className="ac-seal" aria-hidden="true">
                {TASK_ICON[x]}
              </div>
              <div className="ac-body">
                <h3>
                  {t(`hp.task.${x}`)}
                  <small>{t(`hp.skill.${SKILL[x]}`)}</small>
                </h3>
                <div className="ac-bar" role="img" aria-label={`${lv * 10}%`}>
                  <span style={{ width: `${(lv / MAX_LEVEL) * 100}%` }} />
                </div>
                <p className="ac-meta">{t('hp.level', { n: lv, max: MAX_LEVEL })}</p>
                <div className="ac-actions">
                  <a className="btn" href={`#/chochma/${x}`}>
                    {t('hp.train')}
                  </a>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <ul className="ac-list">
        {certs.map((c) => (
          <li key={c.id} className={`ac-card t-gold${c.progress.earned ? ' earned' : ''}`}>
            <div className="ac-seal" aria-hidden="true">
              {c.progress.earned ? '🎓' : c.id.slice(-1)}
            </div>
            <div className="ac-body">
              <h3>
                {t(`hp.tier${c.id.slice(-1) as '1' | '2' | '3'}`)}
                <small>
                  {t('hp.certT')} ·{' '}
                  <span className="he" lang="he">
                    {c.book.he}
                  </span>
                </small>
              </h3>
              <div className="ac-bar" role="img" aria-label={`${c.progress.got}%`}>
                <span style={{ width: `${c.progress.got}%` }} />
              </div>
              <p className="ac-meta">{t('hp.conds', { n: c.progress.done, total: c.progress.parts })}</p>
              {c.progress.earned ? <p className="ac-ok">{t('academy.earned')}</p> : null}
              <div className="ac-actions">
                <a className="btn" href={c.progress.earned ? `#/academy/${c.id}` : '#/chochma'}>
                  {t(c.progress.earned ? 'koelet.open' : 'home.continue')}
                </a>
                {!c.progress.earned && (
                  <a className="btn ghost" href={`#/academy/${c.id}?sample`}>
                    {t('academy.sample')}
                  </a>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

function KoeletCard() {
  const { t } = useI18n();
  const p = koeletProgress();
  return (
    <ul className="ac-list">
      <li className={`ac-card t-green${p.finished ? ' earned' : ''}`}>
        <div className="ac-seal" aria-hidden="true">
          {p.finished ? '🎓' : '🧩'}
        </div>
        <div className="ac-body">
          <h3>
            {t('koelet.cert')}
            <small>
              {t('koelet.book')} · <span className="he" lang="he">קהלת</span>
            </small>
          </h3>
          <div className="ac-bar" role="img" aria-label={`${Math.round((100 * p.done) / p.total)}%`}>
            <span style={{ width: `${Math.round((100 * p.done) / p.total)}%` }} />
          </div>
          <p className="ac-meta">{t('courses.koeletSub', { n: p.done, total: p.total })}</p>
          {p.finished ? <p className="ac-ok">{t('academy.earned')}</p> : <p className="ac-wait">{t('koelet.need')}</p>}
          <div className="ac-actions">
            <a className="btn" href="#/koelet">
              {t(p.finished ? 'koelet.open' : p.started ? 'home.continue' : 'koelet.start')}
            </a>
          </div>
        </div>
      </li>
    </ul>
  );
}

/** «Еврейская библиотека» in the Academy: the shelves passed, the books learned and the certificate */
function LibraryCard({ c }: { c: ReturnType<typeof libraryCertificate> }) {
  const { t } = useI18n();
  const p = c.progress;
  const m = c.book.id === MOSHE.id;
  const v = Math.round((100 * p.done) / (p.parts || 1));
  return (
    <ul className="ac-list">
      <li className={`ac-card t-gold${p.earned ? ' earned' : ''}`}>
        <div className="ac-seal" aria-hidden="true">
          {p.earned ? '🎓' : m ? '🔗' : '📚'}
        </div>
        <div className="ac-body">
          <h3>
            {t(m ? 'lm.certT' : 'lib.certT')}
            <small>
              {t(m ? 'courses.moshe' : 'lib.title')} · <span className="he" lang="he">{c.book.he}</span>
            </small>
          </h3>
          <div className="ac-bar" role="img" aria-label={`${v}%`}>
            <span style={{ width: `${v}%` }} />
          </div>
          <p className="ac-meta">{t(m ? 'lm.academyMeta' : 'lib.academyMeta', { n: p.done, total: p.parts, books: c.learned, all: c.books })}</p>
          {p.earned ? <p className="ac-ok">{t('academy.earned')}</p> : <p className="ac-wait">{t(m ? 'lm.certNeed' : 'lib.certNeed')}</p>}
          <div className="ac-actions">
            <a className="btn" href={p.earned ? `#/academy/${c.id}` : c.href}>
              {t(p.earned ? 'koelet.open' : p.done || c.learned ? 'home.continue' : 'koelet.start')}
            </a>
            {!p.earned && (
              <a className="btn ghost" href={`#/academy/${c.id}?sample`}>
                {t('academy.sample')}
              </a>
            )}
          </div>
        </div>
      </li>
    </ul>
  );
}

function Bar({ p }: { p: Progress }) {
  const v = pct(p);
  return (
    <div className="ac-bar" role="img" aria-label={`${v}%`}>
      <span style={{ width: `${Math.min(100, v)}%` }} />
      <i style={{ insetInlineStart: `${PASS_PCT}%` }} />
    </div>
  );
}

/**
 * A certificate with its progress. `reading` — the adults' mode: the Torah certificate by reading — the bar and the
 * numbers are the «Проверь себя» answers, the button opens the lessons to read.
 */
function Card({ c, p: game, href, extra, readHref, reading }: { c: Certificate; p: Progress; href: string; extra: string; readHref?: string; reading?: boolean }) {
  const p: Progress = reading && game.read ? { ...game, ...game.read, earned: game.earned } : game;
  const { t, locale } = useI18n();
  const lang = langOf(locale);
  const color = c.kind === 'torah' ? TEACHERS[c.teacher!].color : c.section === 'neviim' ? 'tchelet' : 'gold';
  return (
    <li className={`ac-card t-${color}${p.earned ? ' earned' : ''}`}>
      <div className="ac-seal" aria-hidden="true">
        {p.earned ? '🎓' : <span className="he">{c.book.he.slice(0, 1)}</span>}
      </div>
      <div className="ac-body">
        <h3>
          {certTitle(c, t)}
          <small>
            {t('academy.book', { name: bookName(c, lang, t) })} · <span className="he" lang="he">{c.book.he}</span>
          </small>
        </h3>
        <Bar p={p} />
        <p className="ac-meta">
          {/* «Вопросы к отрывку» are right or wrong answers too; before the first test — only the days */}
          {c.kind === 'torah' || p.max > 0
            ? `${t(reading || c.kind !== 'torah' ? 'academy.readPoints' : 'academy.points', { got: p.got, max: p.max, pct: pct(p) })} · `
            : ''}
          {extra}
        </p>
        {!reading && readHref && p.read && p.read.max > 0 && (
          <p className="ac-meta ac-read">
            {t('academy.readPath', { got: p.read.got, max: p.read.max, done: p.read.done, parts: p.read.parts })}
          </p>
        )}
        {p.earned ? (
          <p className="ac-ok">{t('academy.earned')}</p>
        ) : !p.complete ? (
          <p className="ac-wait">{c.kind === 'torah' ? t('academy.waitBook') : t('academy.waitQuiz', { ready: (c as { ready?: number }).ready ?? 0, parts: p.parts })}</p>
        ) : (
          <p className="ac-wait">{t('academy.need', { pass: PASS_PCT })}</p>
        )}
        <div className="ac-actions">
          {p.earned ? (
            <a className="btn" href={`#/academy/${c.id}`}>
              {t('academy.open')}
            </a>
          ) : (
            <>
              <a className="btn" href={href}>
                {t(reading ? 'academy.readBtn' : 'academy.start')}
              </a>
              {!reading && readHref && p.read && p.read.max > 0 && (
                <a className="btn ghost" href={readHref}>
                  {t('academy.readBtn')}
                </a>
              )}
              <a className="btn ghost" href={`#/academy/${c.id}?sample`}>
                {t('academy.sample')}
              </a>
            </>
          )}
        </div>
      </div>
    </li>
  );
}

/**
 * A certificate of the Prophets and Writings: by reading — every passage of the book marked «Я прочитал(а)» (100 %);
 * with points when «Вопросы к отрывку» of all its days are passed too. The bar is the passages read.
 */
function TanakhCard({ c, p, href, quizHref, ready, quizEnabled = true }: { c: Certificate; p: Progress; href: string; quizHref?: string; ready: number; quizEnabled?: boolean }) {
  const { t, locale } = useI18n();
  const lang = langOf(locale);
  const seen = p.seen ?? { done: 0, parts: p.parts };
  const readPct = seen.parts ? Math.round((100 * seen.done) / seen.parts) : 0;
  const hs = c.kind === 'hemshech';
  return (
    <li className={`ac-card t-${c.section === 'neviim' || hs ? 'tchelet' : 'gold'}${p.earned ? ' earned' : ''}`}>
      <div className="ac-seal" aria-hidden="true">
        {p.earned ? '🎓' : hs ? '📜' : <span className="he">{c.book.he.slice(0, 1)}</span>}
      </div>
      <div className="ac-body">
        <h3>
          {certTitle(c, t)}
          <small>{certBook(c, t, lang)}</small>
        </h3>
        <div className="ac-bar" role="img" aria-label={`${readPct}%`}>
          <span style={{ width: `${Math.min(100, readPct)}%` }} />
        </div>
        <p className="ac-meta">{t('academy.readDays', { done: seen.done, parts: seen.parts, pct: readPct })}</p>
        {(quizEnabled || p.max > 0) && (
          <p className="ac-meta ac-read">
            {quizEnabled && t('academy.days', { done: p.done, parts: p.parts })}
            {p.max > 0 && ` · ${t('academy.readPoints', { got: p.got, max: p.max, pct: pct(p) })}`}
          </p>
        )}
        {p.earned ? (
          <p className="ac-ok">{t(p.scored ? 'academy.earnedPoints' : hs ? 'academy.hsEarnedRead' : quizEnabled ? 'academy.earnedRead' : 'academy.earnedReadOnly', { pct: pct(p) })}</p>
        ) : (
          <p className="ac-wait">{t(hs ? 'academy.hsNeedRead' : quizEnabled ? 'academy.needRead' : 'academy.needReadOnly', { pass: PASS_PCT })}</p>
        )}
        {quizEnabled && !p.scored && !p.complete && <p className="ac-wait">{t('academy.waitQuiz', { ready, parts: p.parts })}</p>}
        <div className="ac-actions">
          {p.earned && (
            <a className="btn" href={`#/academy/${c.id}`}>
              {t('academy.open')}
            </a>
          )}
          {seen.done < seen.parts && (
            <a className={`btn${p.earned ? ' ghost' : ''}`} href={href}>
              {t('academy.readBtn')}
            </a>
          )}
          {quizHref && (
            <a className="btn ghost" href={quizHref}>
              {t('quiz.title')}
            </a>
          )}
          {!p.earned && (
            <a className="btn ghost" href={`#/academy/${c.id}?sample`}>
              {t('academy.sample')}
            </a>
          )}
        </div>
      </div>
    </li>
  );
}

/** The reader's tracker of the three-year cycle: passages read in each section; the first past day left unread. */
function ReadTracker({ rows }: { rows: { section: 'neviim' | 'ketuvim'; read: number; total: number; pastRead: number; past: number; missed?: string }[] }) {
  const { t, locale } = useI18n();
  return (
    <div className="ac-tracker">
      <h3>{t('academy.trackerTitle')}</h3>
      {rows.map((r) => {
        const v = r.total ? Math.round((100 * r.read) / r.total) : 0;
        return (
          <div key={r.section} className={`ac-track t-${r.section === 'neviim' ? 'tchelet' : 'gold'}`}>
            <p className="ac-track-h">
              <b>{t(`tanakh.${r.section}`)}</b> {t('academy.trackerRead', { n: r.read, total: r.total, pct: v })}
            </p>
            <div className="ac-bar" role="img" aria-label={`${v}%`}>
              <span style={{ width: `${Math.min(100, v)}%` }} />
            </div>
            <p className="ac-meta">
              {t('academy.trackerPast', { n: r.pastRead, total: r.past })}
              {r.missed && (
                <>
                  {' · '}
                  <a href={`#/${r.section}/${r.missed}`}>{t('academy.trackerMissed', { date: civilDate(r.missed, locale) })}</a>
                </>
              )}
            </p>
          </div>
        );
      })}
    </div>
  );
}

/** The reader's tracker of «Хасидут»: passages read, of the days already past, the first one left unread. */
function HsTracker({ r }: { r: { read: number; total: number; pastRead: number; past: number; missed?: { id: string; date: string } } }) {
  const { t, locale } = useI18n();
  const v = r.total ? Math.round((100 * r.read) / r.total) : 0;
  return (
    <div className="ac-tracker">
      <div className="ac-track t-tchelet">
        <p className="ac-track-h">
          <b>{t('hs.menuLbl')}</b> {t('academy.trackerRead', { n: r.read, total: r.total, pct: v })}
        </p>
        <div className="ac-bar" role="img" aria-label={`${v}%`}>
          <span style={{ width: `${Math.min(100, v)}%` }} />
        </div>
        <p className="ac-meta">
          {t('academy.hsTrackerPast', { n: r.pastRead, total: r.past })}
          {r.missed && (
            <>
              {' · '}
              <a href={`#/hemshech/${r.missed.id}`}>{t('academy.trackerMissed', { date: civilDate(r.missed.date, locale) })}</a>
            </>
          )}
        </p>
      </div>
    </div>
  );
}

/** The rector's signature: a handwritten stroke in ink, drawn as a vector so it prints sharp. */
function RectorSignature() {
  return (
    <svg className="cert-sig" viewBox="0 0 240 80" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path
        strokeWidth={2.1}
        d="M14 58C20 40 30 18 36 14C42 10 40 30 34 46C30 56 26 62 28 60C34 50 44 30 52 30C58 30 52 46 50 52C49 56 54 54 58 48C62 42 66 38 68 42C70 46 64 54 68 54C72 54 78 40 84 40C88 40 84 50 86 52C90 54 96 36 104 28C110 22 114 20 110 34C106 48 100 60 104 58C110 54 116 42 122 42C128 42 122 54 128 54C134 54 140 40 146 40C150 40 146 52 152 52C160 52 170 36 180 34"
      />
      <path strokeWidth={1.6} d="M22 66C70 60 140 58 222 50" />
      <path strokeWidth={1.8} d="M186 30C196 26 206 30 200 38C196 44 188 42 194 36" />
    </svg>
  );
}

/**
 * «Иврит Танаха»: a certificate for 100 / 300 / 500 words — only the words confirmed by the review count (remembered on a
 * card after «Знаю» or after learning), not the marks alone. The bar is the confirmed words.
 */
function WordsCard({ c, p, href = '#/words' }: { c: Certificate; p: Progress; href?: string }) {
  const { t, locale } = useI18n();
  const lang = langOf(locale);
  const v = p.max ? Math.round((100 * p.got) / p.max) : 0;
  return (
    <li className={`ac-card t-${c.kind === 'torahWords' ? 'gold' : 'tchelet'}${p.earned ? ' earned' : ''}`}>
      <div className="ac-seal" aria-hidden="true">
        {p.earned ? '🎓' : <span className="he">{c.kind === 'torahWords' ? c.book.he.slice(0, 1) : 'מ'}</span>}
      </div>
      <div className="ac-body">
        <h3>
          {certTitle(c, t)}
          <small>
            {bookName(c, lang, t)} · <span className="he" lang="he">{c.book.he}</span>
          </small>
        </h3>
        <div className="ac-bar" role="img" aria-label={`${v}%`}>
          <span style={{ width: `${Math.min(100, v)}%` }} />
        </div>
        {c.kind === 'torahWords' ? (
          <p className="ac-meta">{t('academy.twMeta', { got: p.got, max: p.max })}</p>
        ) : (
          <p className="ac-meta">{t('academy.wordsMeta', { got: p.got, max: p.max, known: p.done })}</p>
        )}
        {p.earned ? (
          <p className="ac-ok">{t('academy.earned')}</p>
        ) : (
          <p className="ac-wait">{c.kind === 'torahWords' ? t('academy.twNeed') : t('academy.wordsNeed', { n: p.max })}</p>
        )}
        <div className="ac-actions">
          {p.earned ? (
            <a className="btn" href={`#/academy/${c.id}`}>
              {t('academy.open')}
            </a>
          ) : (
            <>
              <a className="btn" href={href}>
                {c.kind === 'torahWords' ? t('tw.title') : t('words.mine')}
              </a>
              <a className="btn ghost" href={`#/academy/${c.id}?sample`}>
                {t('academy.sample')}
              </a>
            </>
          )}
        </div>
      </div>
    </li>
  );
}

/** «Знаток нигуна»: the best karaoke game of the niggun — the points, the bar with the 70 % mark, the way to play. */
function NigunCard({ c, p, href }: { c: Certificate; p: Progress; href: string }) {
  const { t, locale } = useI18n();
  const lang = langOf(locale);
  return (
    <li className={`ac-card t-gold${p.earned ? ' earned' : ''}`}>
      <div className="ac-seal" aria-hidden="true">
        {p.earned ? '🎓' : '🎵'}
      </div>
      <div className="ac-body">
        <h3>
          {certTitle(c, t)}
          <small>
            {bookName(c, lang, t)} · <span className="he" lang="he">{c.book.he}</span>
          </small>
        </h3>
        <Bar p={p} />
        <p className="ac-meta">{p.done ? t('academy.nigunMeta', { got: p.got, max: p.max, pct: pct(p) }) : t('academy.nigunNone')}</p>
        {p.earned ? <p className="ac-ok">{t('academy.earned')}</p> : <p className="ac-wait">{t('academy.nigunNeed', { pass: PASS_PCT })}</p>}
        <div className="ac-actions">
          {p.earned ? (
            <a className="btn" href={`#/academy/${c.id}`}>
              {t('academy.open')}
            </a>
          ) : (
            <>
              <a className="btn" href={href}>
                {t('nigun.game')}
              </a>
              <a className="btn ghost" href={`#/academy/${c.id}?sample`}>
                {t('academy.sample')}
              </a>
            </>
          )}
        </div>
      </div>
    </li>
  );
}

const NAME_KEY = 'niflaot:cert-name';
const POINTS_KEY = 'niflaot:cert-points';

/**
 * The result printed on a certificate, or null when it has none: a Torah certificate — the points of the way it was
 * earned (the game, else «Проверь себя»); the Prophets and Writings — the quiz, only when it was passed (with points).
 */
function certResult(c: Certificate, p: Progress): number | null {
  if (c.kind === 'library') return p.earned ? pct(p) : null;
  if (c.kind === 'chochma') return null;
  if (c.kind !== 'torah') return p.scored ? pct(p) : null;
  if (p.max > 0 && p.got >= PASS * p.max) return pct(p);
  return p.read && p.read.max ? Math.round((100 * p.read.got) / p.read.max) : null;
}

/** The certificate itself: on screen and on paper (A4 landscape); without the result — a sample. */
function CertificateView({ c, p, sample }: { c: Certificate; p: Progress; sample: boolean }) {
  const { t, locale } = useI18n();
  const lang = langOf(locale);
  const [name, setName] = useState(() => {
    try {
      return localStorage.getItem(NAME_KEY) ?? '';
    } catch {
      return '';
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(NAME_KEY, name);
    } catch {}
  }, [name]);
  const [showPoints, setShowPoints] = useState(() => {
    try {
      return localStorage.getItem(POINTS_KEY) !== '0';
    } catch {
      return true;
    }
  });
  const togglePoints = (v: boolean) => {
    setShowPoints(v);
    try {
      localStorage.setItem(POINTS_KEY, v ? '1' : '0');
    } catch {}
  };
  const result = sample ? null : certResult(c, p);
  const today = localToday();
  const torahBook = TORAH_BOOKS.find((b) => b.id === c.book.id);
  return (
    <>
      <div className="ac-tools no-print">
        <a href="#/academy">{t('cert.back')}</a>
        {sample && <p className="tk-note">{t('cert.sampleNote')}</p>}
        <label className="ac-name">
          <span>{t('cert.name')}</span>
          <input value={name} maxLength={60} placeholder={t('cert.namePh')} onChange={(e) => setName(e.target.value)} />
          <small>{t('cert.nameNote')}</small>
        </label>
        {/* a certificate is given with or without the points: the learner chooses */}
        {result !== null && (
          <label className="ac-points">
            <input type="checkbox" checked={showPoints} onChange={(e) => togglePoints(e.target.checked)} />
            <span>{t('cert.showPoints', { pct: result })}</span>
          </label>
        )}
        <button type="button" className="btn" onClick={() => window.print()}>
          {t('cert.print')}
        </button>
      </div>
      <section className={`cert${sample ? ' sample' : ''}`} aria-label={t('cert.title')}>
        {sample && (
          <div className="cert-wm" aria-hidden="true">
            <span>{t('cert.sample')}</span>
          </div>
        )}
        <div className="cert-logos">
          <img src={NIFLAOT_LOGO} alt="Niflaot" />
          <span>
            {PRINT_PARTNERS.map((x) => (
              <img key={x.id} src={x.logo} alt={x.name} />
            ))}
          </span>
        </div>
        <p className="cert-kicker">{t('cert.title')}</p>
        <h1 className="cert-title">{certTitle(c, t)}</h1>
        <p className="cert-awarded">{t('cert.awarded')}</p>
        <p className="cert-name">{name.trim() || ' '}</p>
        <p className="cert-for">
          {c.kind === 'torah' ? t('cert.forTorah') : c.kind === 'hemshech' ? t('cert.forHemshech') : c.kind === 'words' ? t('cert.forWords') : c.kind === 'torahWords' ? t('cert.forTorahWords') : c.kind === 'nigun' ? t('cert.forNigun') : c.kind === 'library' ? t(c.book.id === MOSHE.id ? 'cert.forMoshe' : 'cert.forLibrary') : c.kind === 'chochma' ? t('cert.forChochma') : t('cert.forTanakh')}
        </p>
        <p className={`cert-book${c.kind === 'chochma' ? ' sm' : ''}`}>
          {c.kind === 'hemshech' && <>{HEMSHECH.title[lang]} · </>}
          {bookName(c, lang, t)}{' '}
          {c.kind !== 'hemshech' && (
            <span className="he" lang="he">
              {torahBook ? torahBook.he : c.book.he}
            </span>
          )}
        </p>
        {!sample && c.kind === 'library' && <p className="cert-result">{t(c.book.id === MOSHE.id ? 'cert.mosheAll' : 'cert.libraryAll', { n: (c as { books?: number }).books ?? 75, exams: ((c as { exams?: number[] }).exams ?? []).join(' · ') })}</p>}
        {!sample && c.kind === 'chochma' && (
          <p className="cert-result">
            {t('cert.chochmaAll', { levels: ((c as { levels?: (readonly [Task, number])[] }).levels ?? []).map(([x, l]) => `${t(`hp.task.${x}`)} ${l}`).join(' · '), days: (c as { days?: number }).days ?? 0, games: (c as { games?: number }).games ?? 0 })}
          </p>
        )}
        {!sample && c.kind === 'words' && <p className="cert-result">{t('cert.wordsAll', { n: p.max })}</p>}
        {!sample && c.kind === 'torahWords' && <p className="cert-result">{t('cert.twAll', { n: p.max })}</p>}
        {!sample && (c.kind === 'tanakh' || c.kind === 'hemshech') && (
          <p className="cert-result">{t(c.kind === 'hemshech' ? 'cert.hsReadAll' : 'cert.readAll', { n: p.seen?.parts ?? p.parts })}</p>
        )}
        {result !== null && showPoints && <p className="cert-result">{t('cert.result', { pct: result })}</p>}
        {/* date · QR code to the site · the rector's signature */}
        <div className="cert-foot">
          <div className="cert-sign">
            <span className="cert-sign-v">
              {civilDate(today, locale)}
              <span className="he" lang="he">
                {jewishDate(today)}
              </span>
            </span>
            <span className="cert-sign-l">{t('cert.date')}</span>
          </div>
          <div className="cert-qr">
            <QrCode value={routeLink('', 'qr', locale)} size={72} title={t('cert.qr')} />
            <span>niflaot.app</span>
          </div>
          <div className="cert-sign">
            <span className="cert-sign-v">
              <RectorSignature />
            </span>
            <span className="cert-sign-l">
              {t('cert.rector')}
              {RECTOR.name && <> · {RECTOR.name[lang]}</>}
            </span>
          </div>
        </div>
        <p className="cert-academy">{t('cert.academy')}</p>
      </section>
    </>
  );
}

/**
 * `#/academy` — «Академия»: the certificates for the books of the Torah (a teacher's lessons in all the portions of a book)
 * and of the Prophets and Writings («Вопросы к отрывку» of every day the book is read), with the progress on this device;
 * `#/academy/<id>` — an earned certificate to print (`?sample` — a sample of one not earned yet).
 */
export function AcademyPage({ id, variant, sample }: { id?: string; variant?: string; sample?: boolean }) {
  const { t, locale } = useI18n();
  const lang = langOf(locale);
  const mode = useMode();
  const choice = useCourses(mode);
  const plan = readingPlan(choice);
  const reportInput = useMemo(() => ({ courses: choice.c, planDays: plan.days, planId: plan.id }), [choice, plan]);
  const monthName = useMonthName();
  const habit = useHabit();
  const { token } = useAccount();
  // today's study time of the chosen courses, without prayers (owner, 08.12.2026)
  const mins = useStudyMinutes(choice, locale);
  const todayTotal = mins ? totalMinutes(mins) : 0;
  /** a faculty's minutes today: the Prophets and Writings together; the courses of the weekly Torah portion — none */
  const minOf = (f: string) => (f === 'tanakh' ? (mins?.neviim ?? 0) + (mins?.ketuvim ?? 0) : ((mins as Record<string, number> | null)?.[f] ?? 0));
  const todayMeta = (f: string) => {
    const n = minOf(f);
    return n ? (
      <>
        {' · '}
        <span className="my-today-min">{t('study.courseToday', { t: formatMinutes(n, t) })}</span>
      </>
    ) : null;
  };
  const { torah, tanakh, tracker, hemshech, hsTracker, words, torahWords: twCerts, nigun, library, moshe, chochma } = useCertificates();
  const adults = mode === 'adults';
  // the AI assistant (✦) knows the certificates and the progress
  useEffect(() => {
    const rows = [...torah, ...tanakh, ...hemshech, ...words, ...twCerts, ...nigun].map((c) => ({
      kind: c.kind,
      title: certTitle(c, t),
      book: bookName(c, lang, t),
      p: c.progress,
      extra:
        c.kind === 'torah'
          ? t('academy.lessons', { done: c.progress.done, parts: c.progress.parts })
          : c.kind === 'words'
            ? t('academy.wordsMeta', { got: c.progress.got, max: c.progress.max, known: c.progress.done })
            : c.kind === 'torahWords'
            ? t('academy.twMeta', { got: c.progress.got, max: c.progress.max })
            : c.kind === 'nigun'
            ? t('academy.nigunMeta', { got: c.progress.got, max: c.progress.max, pct: pct(c.progress) })
            : `${t('academy.readDays', { done: c.progress.seen?.done ?? 0, parts: c.progress.parts, pct: Math.round((100 * (c.progress.seen?.done ?? 0)) / (c.progress.parts || 1)) })}${plan.annual ? '' : `; ${t('academy.days', { done: c.progress.done, parts: c.progress.parts })}`}`,
    }));
    setOtherPage({ kind: 'academy', context: () => academyContext(rows, plan.annual) });
    return () => setOtherPage(null);
  }, [torah, tanakh, hemshech, words, twCerts, nigun, t, lang, plan.annual]);
  useEffect(() => {
    document.title = `${t('academy.h1')} · ${t('app.title')}`;
  }, [t]);
  // the Torah certificates of one teacher, by book: the children by playing, the adults by reading
  const torahOf = (teacher: TeacherId) =>
    TORAH_BOOKS.map((b) => {
      const cs = torah.filter((c) => c.book.id === b.id && c.teacher === teacher);
      if (!cs.length) return null;
      return (
        <section key={b.id}>
          <h3 className="parsha-h">
            {b.name[lang]} <span className="he">{b.he}</span>
          </h3>
          <ul className="ac-list">
            {cs.map((c) =>
              adults ? (
                <Card key={c.id} c={c} p={c.progress} href={c.readHref} reading extra={t('academy.readLessons', { done: c.progress.read?.done ?? 0, parts: c.progress.read?.parts ?? 0 })} />
              ) : (
                <Card key={c.id} c={c} p={c.progress} href={c.href} extra={t('academy.lessons', { done: c.progress.done, parts: c.progress.parts })} />
              ),
            )}
          </ul>
        </section>
      );
    });
  const facs = (adults ? FACULTIES.adults : FACULTIES.kids).filter((f) => (f !== 'nigun' || isAdmin()) && (f !== 'chochma' || chochmaShown()));
  const certsOf = (f: FacultyId) =>
    f === 'lashon'
      ? adults
        ? words
        : twCerts
      : f === 'gematria'
        ? torah.filter((c) => c.teacher === 'baal-haturim')
        : f === 'rebbe'
          ? torah.filter((c) => c.teacher === 'rebbe')
          : f === 'tanakh'
            ? tanakh
            : f === 'hemshech'
              ? hemshech
              : f === 'koelet'
                ? []
                : f === 'library'
                  ? [library]
                  : f === 'moshe'
                    ? [moshe]
                  : f === 'chochma'
                    ? chochma
                    : nigun;
  const earned = Object.fromEntries(facs.map((f) => [f, certsOf(f).filter((c) => c.progress.earned).length])) as Record<FacultyId, number>;
  const total = Object.fromEntries(facs.map((f) => [f, certsOf(f).length])) as Record<FacultyId, number>;
  // the game's own certificate, one for the seven worlds
  earned.koelet = koeletProgress().finished ? 1 : 0;
  total.koelet = 1;
  const faculty = (f: FacultyId) => {
    switch (f) {
      case 'lashon':
        // children: «Слова Торы» — a certificate for every portion; adults: «Иврит Танаха» — 100 … 3000 words confirmed by the review
        return adults ? (
          <ul className="ac-list">
            {words.map((c) => (
              <WordsCard key={c.id} c={c} p={c.progress} />
            ))}
          </ul>
        ) : twCerts.length ? (
          <ul className="ac-list">
            {twCerts.map((c) => (
              <WordsCard key={c.id} c={c} p={c.progress} href={c.href} />
            ))}
          </ul>
        ) : null;
      case 'gematria':
        return (
          <>
            <p className="ac-note">{t(adults ? 'academy.torahNoteAdults' : 'academy.torahNote')}</p>
            {torahOf('baal-haturim')}
          </>
        );
      case 'rebbe':
        return (
          <>
            <p className="ac-note">{t(adults ? 'academy.torahNoteAdults' : 'academy.torahNote')}</p>
            {torahOf('rebbe')}
          </>
        );
      case 'nigun':
        // «Знаток нигуна» — a certificate for each niggun, for the karaoke game on points
        return (
          <ul className="ac-list">
            {nigun.map((c) => (
              <NigunCard key={c.id} c={c} p={c.progress} href={c.href} />
            ))}
          </ul>
        );
      case 'tanakh':
        return (
          <>
            <ReadTracker rows={tracker} />
            {tanakh.length ? (
              <ul className="ac-list">
                {tanakh.map((c) => (
                  <TanakhCard key={c.id} c={c} p={c.progress} href={c.href} quizHref={c.quizHref} ready={c.ready} quizEnabled={!plan.annual} />
                ))}
              </ul>
            ) : (
              <p className="ac-note">{t('academy.empty')}</p>
            )}
          </>
        );
      case 'koelet':
        return <KoeletCard />;
      case 'library':
        return <LibraryCard c={library} />;
      case 'moshe':
        return <LibraryCard c={moshe} />;
      case 'chochma':
        return <ChochmaCard certs={chochma} />;
      case 'hemshech':
        // «Ґемшех Самех-Вав»: a certificate for each discourse, by reading — as a book of the Prophets
        return (
          <>
            <HsTracker r={hsTracker} />
            {hemshech.length ? (
              <ul className="ac-list">
                {hemshech.map((c) => (
                  <TanakhCard key={c.id} c={c} p={c.progress} href={c.href} ready={c.ready} />
                ))}
              </ul>
            ) : (
              <p className="ac-note">{t('hs.startsOn', { date: civilDate(passageDate(0), lang) })}</p>
            )}
          </>
        );
    }
  };
  const one = id ? [...torah, ...tanakh, ...hemshech, ...words, ...twCerts, ...nigun, library, moshe, ...chochma].find((c) => c.id === id) : undefined;
  if (one && (one.progress.earned || sample))
    return (
      <>
        <TopBar title={t('academy.title')} />
        <div className="wrap ac ac-one">
          <CertificateView c={one} p={one.progress} sample={!one.progress.earned} />
        </div>
      </>
    );

  // the student's dashboard, as on Coursera / Udemy (owner, 02.12.2026): «Мои курсы» · «Отчёт по дням» · «Сертификаты»;
  // a course card opens its certificates — `#/academy/f/<faculty>`
  const tab: 'courses' | 'report' | 'certs' | 'faculty' =
    id === 'report' ? 'report' : id === 'certs' ? 'certs' : id === 'f' && facs.includes(variant as FacultyId) ? 'faculty' : 'courses';
  const thisMonth = monthOf(localToday());
  const month = tab === 'report' && isMonth(variant) && variant <= thisMonth ? variant : thisMonth;
  const lastMonth = shiftMonth(thisMonth, -1);
  const lastReport = monthReport(lastMonth, reportInput);
  const nowReport = monthReport(thisMonth, reportInput);
  const all = [...torah, ...tanakh, ...hemshech, ...(adults ? words : twCerts), ...nigun, library, moshe, ...chochma];
  const earnedAll = all.filter((c) => c.progress.earned);
  const near = all
    .filter((c) => !c.progress.earned && c.progress.max > 0)
    .map((c) => ({ c, v: pct(c.progress) }))
    .sort((a, b) => b.v - a.v)
    .slice(0, 6);
  const facultyOf = (c: Certificate): FacultyId =>
    c.kind === 'torah'
      ? c.teacher === 'rebbe'
        ? 'rebbe'
        : 'gematria'
      : c.kind === 'tanakh'
        ? 'tanakh'
        : c.kind === 'hemshech'
          ? 'hemshech'
          : c.kind === 'nigun'
            ? 'nigun'
            : c.kind === 'library'
              ? c.book.id === MOSHE.id
                ? 'moshe'
                : 'library'
              : c.kind === 'chochma'
                ? 'chochma'
                : 'lashon';
  // the progress of a course for its card: [done, total, unit, where to continue]
  const courseOf = (f: FacultyId): { done: number; total: number; unit: MessageKey; href: string } => {
    const torahOfT = (teacher: TeacherId) => {
      const cs = torah.filter((c) => c.teacher === teacher);
      const done = cs.reduce((a, c) => a + (adults ? (c.progress.read?.done ?? 0) : c.progress.done), 0);
      const total = cs.reduce((a, c) => a + (adults ? (c.progress.read?.parts ?? 0) : c.progress.parts), 0);
      const next = cs.find((c) => !c.progress.earned) ?? cs[0];
      return {
        done,
        total,
        unit: 'academy.u.lessons' as MessageKey,
        href: next ? (adults ? next.readHref : next.href) : '#/',
      };
    };
    switch (f) {
      case 'tanakh': {
        const miss = tracker.map((r) => r.missed && { s: r.section, d: r.missed }).find(Boolean);
        return {
          done: tracker.reduce((a, r) => a + r.read, 0),
          total: tracker.reduce((a, r) => a + r.total, 0),
          unit: 'academy.u.passages',
          href: miss ? `#/${miss.s}/${miss.d}` : '#/neviim',
        };
      }
      case 'hemshech':
        return {
          done: hsTracker.read,
          total: hsTracker.total,
          unit: 'academy.u.passages',
          href: hsTracker.missed ? `#/hemshech/${hsTracker.missed.id}` : '#/hemshech',
        };
      case 'lashon': {
        if (adults) {
          const last = words[words.length - 1];
          return {
            done: last?.progress.got ?? 0,
            total: last?.progress.max ?? WORDS_ALL,
            unit: 'academy.u.words',
            href: '#/lashon',
          };
        }
        return {
          done: twCerts.filter((c) => c.progress.earned).length,
          total: twCerts.length,
          unit: 'academy.u.certs',
          href: '#/torah-words',
        };
      }
      case 'gematria':
        return torahOfT('baal-haturim');
      case 'rebbe':
        return torahOfT('rebbe');
      case 'nigun':
        return {
          done: nigun.filter((c) => c.progress.earned).length,
          total: nigun.length,
          unit: 'academy.u.certs',
          href: '#/nigun',
        };
      case 'library':
        return {
          done: library.learned,
          total: library.books,
          unit: 'academy.u.books',
          href: '#/books',
        };
      case 'moshe':
        return { done: moshe.learned, total: moshe.books, unit: 'academy.u.sages', href: '#/moshe' };
      case 'chochma': {
        const st = chochmaStore();
        return { done: bestGain(st), total: LEVELS_GAIN, unit: 'academy.u.levels', href: '#/chochma' };
      }
      case 'koelet': {
        const k = koeletProgress();
        return {
          done: k.done,
          total: k.total,
          unit: 'academy.u.worlds',
          href: '#/koelet',
        };
      }
    }
  };

  return (
    <>
      <TopBar title={t('academy.title')} />
      <div className="wrap ac my">
        <header className="my-head">
          <p className="tk-kicker">🎓 {t(adults ? 'academy.h1Adults' : 'academy.h1Kids')}</p>
          <h1>{t('academy.my')}</h1>
          <ul className="my-stats">
            <li>
              <b>🔥 {habit.streak}</b>
              <span>{t('academy.stat.streak')}</span>
            </li>
            <li>
              <b>{habit.total}</b>
              <span>{t('academy.stat.days')}</span>
            </li>
            <li>
              <b>
                {nowReport.studied}
                <small>/{nowReport.learnDays}</small>
              </b>
              <span>{t('academy.stat.month')}</span>
            </li>
            <li>
              <b>🎓 {earnedAll.length + earned.koelet}</b>
              <span>{t('academy.stat.certs')}</span>
            </li>
            {todayTotal > 0 && (
              <li className="my-today" title={t('study.tile')}>
                <b>⏱ {formatMinutes(todayTotal, t)}</b>
                <span>{t('academy.stat.today')}</span>
              </li>
            )}
          </ul>
          {!token && <p className="tk-note">{t('academy.guest')}</p>}
        </header>

        <nav className="my-tabs" aria-label={t('academy.my')}>
          {(
            [
              ['courses', '#/academy', 'academy.tab.courses'],
              ['report', '#/academy/report', 'academy.tab.report'],
              ['certs', '#/academy/certs', 'academy.tab.certs'],
            ] as const
          ).map(([k, href, key]) => (
            <a key={k} href={href} className={tab === k || (k === 'courses' && tab === 'faculty') ? 'on' : ''} aria-current={tab === k ? 'page' : undefined}>
              {t(key)}
            </a>
          ))}
        </nav>

        {tab === 'courses' && (
          <>
            {/* the monthly report: in the first ten days of a month — «the report for last month is ready» */}
            {Number(localToday().slice(8)) <= 10 && lastReport.learnDays > 0 && (
              <a className="my-ready" href={`#/academy/report/${lastMonth}`}>
                <span>
                  📅{' '}
                  {t('academy.monthReady', {
                    month: monthName(lastMonth),
                    n: lastReport.studied,
                    total: lastReport.learnDays,
                  })}
                </span>
                <b>{t('academy.monthOpen')} →</b>
              </a>
            )}
            <ul className="my-courses">
              {facs.map((f) => {
                const c = courseOf(f);
                const v = c.total ? Math.round((100 * c.done) / c.total) : 0;
                return (
                  <li key={f} className={`my-course t-${FACULTY[f].color}`}>
                    <a className="my-course-top" href={`#/academy/f/${f}`}>
                      <span className="ac-fac-he he" lang="he">
                        {FACULTY[f].he}
                      </span>
                      <b>{t(`academy.fac.${f}`)}</b>
                      <small>{t(`academy.fac.${f}.sub`)}</small>
                    </a>
                    <div className="my-course-p">
                      <span className="ac-bar" role="img" aria-label={`${v}%`}>
                        <span style={{ width: `${c.done && !v ? 1 : v}%` }} />
                      </span>
                      <span className="my-pct">{v}%</span>
                    </div>
                    <p className="ac-meta">
                      {t(c.unit, { done: c.done, total: c.total })}
                      {total[f]
                        ? ` · ${t('academy.facEarned', {
                            n: earned[f],
                            total: total[f],
                          })}`
                        : ''}
                      {todayMeta(f)}
                    </p>
                    <div className="my-course-act">
                      <a className="btn" href={c.href}>
                        {t(c.done ? 'academy.continue' : 'academy.start')}
                      </a>
                      <a className="my-more" href={`#/academy/f/${f}`}>
                        {t('academy.details')} →
                      </a>
                    </div>
                  </li>
                );
              })}
              {(['rambam', 'tanya'] as const)
                .filter((c) => choice.c.includes(c))
                .map((c) => {
                  const x = nowReport.perCourse[c] ?? { done: 0, total: 0 };
                  const v = x.total ? Math.round((100 * x.done) / x.total) : 0;
                  return (
                    <li key={c} className="my-course t-green">
                      <a className="my-course-top" href={`#/${c}`}>
                        <span className="ac-fac-he he" lang="he">
                          {c === 'rambam' ? 'משנה תורה' : 'תניא'}
                        </span>
                        <b>{t(`courses.${c}`)}</b>
                        <small>{t(`academy.daily.${c}`)}</small>
                      </a>
                      <div className="my-course-p">
                        <span className="ac-bar" role="img" aria-label={`${v}%`}>
                          <span style={{ width: `${v}%` }} />
                        </span>
                        <span className="my-pct">{v}%</span>
                      </div>
                      <p className="ac-meta">
                        {t('academy.u.month', { done: x.done, total: x.total })}
                        {todayMeta(c)}
                      </p>
                      <div className="my-course-act">
                        <a className="btn" href={`#/${c}`}>
                          {t('academy.continue')}
                        </a>
                        <a className="my-more" href="#/academy/report">
                          {t('academy.tab.report')} →
                        </a>
                      </div>
                    </li>
                  );
                })}
            </ul>
            <p className="ac-note">
              <a href="#/account">{t('academy.changeCourses')} →</a>
            </p>
          </>
        )}

        {tab === 'report' && <AcademyReport key={month} month={month} input={reportInput} />}

        {tab === 'certs' && (
          <>
            <p className="ac-lead">
              {t(adults ? 'academy.leadAdults' : 'academy.lead', {
                pass: PASS_PCT,
              })}
            </p>
            <h2 className="ac-h2">{t('academy.certsEarned')}</h2>
            {earnedAll.length || earned.koelet ? (
              <ul className="my-earned">
                {earnedAll.map((c) => (
                  <li key={c.id}>
                    <a href={`#/academy/${c.id}`}>
                      <span aria-hidden="true">🎓</span>
                      <b>{certTitle(c, t)}</b>
                      <small>{bookName(c, lang, t)}</small>
                    </a>
                  </li>
                ))}
                {earned.koelet > 0 && (
                  <li>
                    <a href="#/koelet">
                      <span aria-hidden="true">🎓</span>
                      <b>{t('academy.fac.koelet')}</b>
                      <small>{t('academy.fac.koelet.sub')}</small>
                    </a>
                  </li>
                )}
              </ul>
            ) : (
              <p className="ac-note">{t('academy.certsNone')}</p>
            )}
            {near.length > 0 && (
              <>
                <h2 className="ac-h2">{t('academy.certsNear')}</h2>
                <ul className="my-near">
                  {near.map(({ c, v }) => (
                    <li key={c.id}>
                      <a href={`#/academy/f/${facultyOf(c)}`}>
                        <b>{certTitle(c, t)}</b>
                        <small>{bookName(c, lang, t)}</small>
                        <span className="ac-bar" aria-hidden="true">
                          <span style={{ width: `${v}%` }} />
                        </span>
                        <span className="my-pct">{v}%</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </>
            )}
            <h2 className="ac-h2">{t('academy.facs')}</h2>
            <p className="ac-fac-links">
              {facs.map((f) => (
                <a key={f} href={`#/academy/f/${f}`}>
                  {t(`academy.fac.${f}`)}
                  {total[f] ? ` · ${t('academy.facEarned', { n: earned[f], total: total[f] })}` : ''}
                </a>
              ))}
            </p>
          </>
        )}

        {tab === 'faculty' &&
          (() => {
            const f = variant as FacultyId;
            return (
              <section className={`ac-fac t-${FACULTY[f].color}`}>
                <p>
                  <a className="my-back" href="#/academy">
                    {t('academy.back')}
                  </a>
                </p>
                <h2 className="ac-h2">
                  {t(`academy.fac.${f}`)}{' '}
                  <span className="he" lang="he">
                    {FACULTY[f].he}
                  </span>
                </h2>
                <p className="ac-fac-sub">{t(`academy.fac.${f}.sub`)}</p>
                <p className="ac-note">
                  {t(`academy.fac.${f}.${adults ? 'a' : 'k'}`, {
                    pass: PASS_PCT,
                  })}
                </p>
                {faculty(f)}
                {LINKS[f][adults ? 'a' : 'k'].length > 0 && (
                  <p className="ac-fac-links">
                    {LINKS[f][adults ? 'a' : 'k'].map(([href, key]) => (
                      <a key={href} href={href}>
                        {t(key)} →
                      </a>
                    ))}
                  </p>
                )}
              </section>
            );
          })()}
      </div>
      <Colophon />
    </>
  );
}
