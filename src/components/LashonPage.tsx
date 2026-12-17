import { Fragment, type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { AddCourse } from './AddCourse';
import { Sheet } from './ui';
import { useI18n } from '../i18n';
import type { MessageKey } from '../i18n/locales/ru';
import { ShareButton, TopBar } from './TopBar';
import { Colophon } from './Colophon';
import { LESSONS, PARSHIOT, type ParshaId } from '../lessons';
import { useMode } from '../core/mode';
import { useHebrewLevel } from '../core/hebrewLevel';
import { markStudied, useHabit } from '../core/habit';
import { earn, useBalance, useGame } from '../core/coins';
import { canVibe, celebrate, feedback, setSound as saveSound, setVibe as saveVibe, soundOn, vibeOn } from '../core/fx';
import { memoImages } from '../core/memo';
import { FINALS, letterName } from '../core/letterNames';
import { answerWord, torahWords, useStars } from '../core/torahWords';
import { readKind, readWordUnits, syllableUnits, syllables, syllablesAndWords, vowelUnits } from '../core/lashonRead';
import { type Dict, exampleOf, inDeck, loadDict, loadExamples, markKnown, markLearn, readWordStore, reviewFromCourse, useWordStore, type WordLang } from '../core/words';
import { NoTanakh } from './NoTanakh';
import { formKind, formUnits, loadForms, VERBS, type FormKind, type PForm } from '../core/lashonForms';
import { sayItem, sayOf, useCanSay } from '../core/heSpeech';
import { AlefBet } from './AlefBet';
import { ReadYourself } from './ReadYourself';
import {
  GOAL,
  TANAKH_GROUP,
  UNIT_BLOCK,
  XP,
  XP_PERFECT,
  XP_EXAM,
  EXAM_LIVES,
  makeExam,
  passExam,
  abcUnits,
  finishLesson,
  isOpen,
  isRight,
  nearlyRight,
  isDone,
  makeLesson,
  newItems,
  nextPart,
  progressOf,
  reviewsOf,
  REVIEWS,
  readCourse,
  type Known,
  nextUnit,
  tanakhUnits,
  groupUnits,
  rootUnits,
  rootRoles,
  clusters,
  deckId,
  torahUnits,
  VERSE_FIND_MAX,
  torahVerses,
  verseOf,
  type Verse,
  useCourse,
  xpToday,
  xpTotal,
  type Exercise,
  type Item,
  type Unit,
  type Answers,
  dueItems,
  weakItems,
  weakUnit,
  WARM,
  SPACING,
  SLOW_BUILD,
  SLOW_PICK,
  STATUSES,
  statusCount,
  statusOf,
  type Status,
  dayNo,
  core,
  TANAKH_ARAM_STAGE,
} from '../core/lashon';

type T = ReturnType<typeof useI18n>['t'];
/** the lessons of a unit done: a bar */
/** the sections of the page — tabs (владелец, 15.12.2026); the choice — `niflaot:lashon-tab`, on this device only */
type LnTab = 'abc' | 'forms' | 'words' | 'read';
const TAB_KEY = 'niflaot:lashon-tab';
/** a lesson takes about this many minutes */
const LESSON_MIN = 4;

const Bar = ({ k, n }: { k: number; n: number }) => (
  <span className="tk-words-bar ln-ubar" role="img" aria-label={`${k}/${n}`}>
    <span style={{ width: `${(100 * k) / n}%` }} />
  </span>
);

/**
 * `#/lashon` — «Святой язык — уроки» (src/core/lashon.ts): a course of short lessons, as in Duolingo — the path of units
 * (the letters, then the words: the children's Torah words of the lessons, the adults' most frequent words of Tanakh),
 * three ★ a unit, the points of the day and the streak. A lesson opens over the page: one exercise at a time, «Проверить»,
 * the answer at once; a mistake comes back at the end.
 */
/** `open` — `#/lashon/roots` (меню «Шорашим») и `#/lashon/snake` (плитка змейки на «Играх»): страница «Шорашим» — «Шореш-Лаб» в iframe */
export function LashonPage({ open, place }: { open?: string; place?: string } = {}) {
  const { t, locale } = useI18n();
  const adults = useMode() === 'adults';
  const store = useCourse();
  const habit = useHabit();
  // a player who reads Hebrew («Читаю на иврите», src/core/hebrewLevel.ts) doesn't see the letters — only the words
  const reads = useHebrewLevel() === 'reads';
  const abc = useMemo(() => abcUnits(locale), [locale]);
  // children: the short Torah verses of the lessons' sources (src/sources — loaded apart) for «Составьте стих»
  const [verses, setVerses] = useState<Map<string, Verse[]>>(new Map());
  useEffect(() => {
    if (adults) return;
    let live = true;
    import('../sources').then(({ SOURCES, translation }) => {
      const source = (id: string) => {
        const s = SOURCES[id];
        if (!s) return undefined;
        const tr = translation(s, id, locale).lines;
        // a translation in the site's language only (not the English fallback)
        return { torah: s.kind.en === 'Torah', ref: s.ref, title: s.title[locale] ?? s.title.en, he: s.he, tr: locale !== 'en' && tr === s.en ? [] : tr };
      };
      if (live) setVerses(torahVerses(LESSONS, source, locale));
    });
    return () => {
      live = false;
    };
  }, [adults, locale]);
  const torah = useMemo(() => (adults ? [] : torahUnits(torahWords(LESSONS, locale, memoImages), verses)), [adults, locale, verses]);
  const [tanakh, setTanakh] = useState<Unit[] | null>(adults ? null : []);
  // «Читаем слова» — the frequent words of Tanakh read by syllables (both modes)
  const [readWords, setReadWords] = useState<Unit[]>([]);
  const [wordDict, setWordDict] = useState<Dict | null>(null);
  // «Прочитай сам» — open in place of the path
  const [reading, setReading] = useState(false);
  // the Alef-bet trainer, open on the whole screen
  const [ab, setAb] = useState(false);
  const [tabPick, setTabPick] = useState<string | null>(() => {
    try {
      return localStorage.getItem(TAB_KEY);
    } catch {
      return null;
    }
  });
  useEffect(() => {
    let live = true;
    const lang = (locale === 'en' || locale === 'de' ? locale : 'ru') as WordLang;
    loadDict(lang).then((d) => {
      if (!live) return;
      setReadWords(readWordUnits(d, locale));
      setWordDict(d);
    });
    if (adults)
      // the words and their example verses (for «Составьте стих»); the first 500 — with how they are read
      Promise.all([loadDict(lang), loadExamples(lang), loadForms()]).then(([d, ex, fm]) => {
        if (!live) return;
        const verse = (id: string) => verseOf(exampleOf(ex, id), lang, VERSE_FIND_MAX);
        setTanakh(tanakhUnits(d, verse, locale));
        // «Слова по темам»: семья, тело, время, Храм… (владелец, 01.12.2026)
        setGroups(groupUnits(d, verse, locale));
        // «Семья корня» — последняя ступень (владелец, 16.12.2026)
        setRoots(rootUnits(d, verse, fm?.vforms ?? {}));
      });
    return () => {
      live = false;
    };
  }, [adults, locale]);
  const vowels = useMemo(() => vowelUnits(locale), [locale]);
  const syls = useMemo(() => syllableUnits(locale), [locale]);
  // «Чтение»: the vowel points, the syllables, the words read by syllables — not for a player who reads Hebrew
  const read = useMemo(() => (reads ? [] : [...vowels, ...syllablesAndWords(syls, readWords)]), [reads, vowels, syls, readWords]);
  const words = adults ? tanakh ?? [] : torah;
  const [groups, setGroups] = useState<Unit[]>([]);
  const [roots, setRoots] = useState<Unit[]>([]);
  // «Формы» → «Приставки»: real forms of the Prophets and Writings (public/lashon/forms.json, loaded apart)
  const [forms, setForms] = useState<Unit[]>([]);
  useEffect(() => {
    let live = true;
    loadForms().then((d) => live && d && setForms(formUnits(d, locale)));
    return () => {
      live = false;
    };
  }, [locale]);
  const units = useMemo(() => [...abc, ...read, ...forms, ...words, ...groups, ...roots], [abc, read, forms, words, groups, roots]);
  const [run, setRun] = useState<{ unit: Unit; part: Item[] | null; hard?: boolean; exam?: boolean; warm?: Item[] } | null>(null);
  /** «Словарь урока»: the words of a unit (and the one found by the search — marked) */
  const [dict, setDict] = useState<{ unit: Unit; mark?: string } | null>(null);
  // the words already met outside the course: the adults' «Мои слова» (in the deck), the children's «Слова Торы» (played)
  const deck = useWordStore();
  const stars = useStars();
  const known: Known = (key) => (adults ? inDeck(deck, key) : key in stars);
  const knownOf = (u: Unit): Known => (u.track === 'words' ? known : () => false);

  useEffect(() => {
    document.title = `${t('ln.title')} · ${t('app.title')}`;
  }, [t]);

  const today = xpToday(store);
  // the next new items; none — «Повторение» (the second one, and a finished unit played again, harder)
  // before it — «Повторим»: the hard and the longest not seen of the earlier lessons of the track (spaced, mixed retrieval);
  // a review starts with the hard and the old ones of the unit itself
  // «Чтение»: only the same kind — the vowel points, the syllables or the words (a name of a sign is not «how it is read»)
  const trackItems = (u: Unit) => (u.track === 'abc' ? abc : u.track === 'read' ? read.filter((x) => readKind(x) === readKind(u)) : u.track === 'forms' ? forms : words.filter((x) => (x.stage === TANAKH_ARAM_STAGE) === (u.stage === TANAKH_ARAM_STAGE))).flatMap((x) => x.items);
  const start = (unit: Unit) => {
    const part = nextPart(unit, store, knownOf(unit));
    const warm = dueItems(trackItems(unit), store, WARM, part.length ? part : unit.items);
    const focus = part.length ? undefined : dueItems(unit.items, store, 3, [], dayNo() + SPACING);
    setRun({ unit: focus ? { ...unit, focus } : unit, part: part.length ? part : null, hard: reviewsOf(store, unit) >= REVIEWS - 1, warm });
  };
  /** «Трудные: N» — a lesson of the letters / words missed lately (3 at least: the pairs and the options need them) */
  const weak = (list: Unit[]) => {
    const items = weakItems(list.flatMap((u) => u.items), store);
    if (items.length < 3 || !list.length) return null;
    return (
      <p className="ln-weak">
        <span>{t(list[0].track === 'abc' ? 'ln.weakLetters' : list[0].track === 'read' ? 'ln.weakRead' : list[0].track === 'forms' ? 'ln.weakForms' : 'ln.weakWords', { n: items.length })}</span>
        <button type="button" className="btn ghost" onClick={() => setRun({ unit: weakUnit(list[0].track, items, list.flatMap((u) => u.items)), part: null })}>
          {t('ln.weakBtn')}
        </button>
      </p>
    );
  };
  const unitTitle = (u: Unit) =>
    u.track === 'read'
      ? readKind(u) === 'nk'
        ? t(u.n === 1 ? 'ln.nk1' : 'ln.nk2')
        : readKind(u) === 'sy'
          ? u.items.filter((_, k) => k % 5 === 0).map((x) => x.he.slice(0, -1)).join(' ')
          : t('ln.rwUnit', { n: u.n })
      : u.track === 'forms'
      ? u.items.map((x) => x.he).join(' · ')
      : u.id.startsWith('gr-')
      ? t(`ln.gr.${u.id.slice(3)}` as MessageKey)
      : u.id.startsWith('rf-')
      ? [...new Set(u.items.map((x) => x.root!))].map((r) => [...r].join('־')).join(' · ')
      : u.track === 'abc'
      ? `${u.items[0].he}–${u.items.filter((x) => !FINALS[x.key]).at(-1)!.he}${u.items.some((x) => FINALS[x.key]) ? ' · ךםןףץ' : ''}`
      : adults
        ? t('ln.group', { n: u.n, a: (u.n - 1) * TANAKH_GROUP + 1, b: (u.n - 1) * TANAKH_GROUP + u.items.length })
        : PARSHIOT[u.parsha as ParshaId]?.name[locale] ?? PARSHIOT[u.parsha as ParshaId]?.name.ru ?? u.parsha!;
  /** «Новых: 35 · уроков: 7» / «Повторение» / «Пройдено» */
  const stepLabel = (u: Unit) => {
    const left = newItems(u, store, knownOf(u)).length;
    return isDone(u, store, knownOf(u))
      ? t('ln.unitDone')
      : left
        ? t(u.track === 'abc' ? 'ln.newLetters' : u.track === 'read' ? 'ln.newRead' : u.track === 'forms' ? 'ln.newForms' : 'ln.newWords', { n: left, k: Math.ceil(left / u.size) })
        : t('ln.review');
  };
  /** «Уже знакомо по «Моим словам»: 12» */
  const metOutside = (u: Unit) => (u.track !== 'words' ? 0 : u.items.filter((it) => !store.s[it.key] && known(it.key)).length);

  // on the circle: the first letter, or the shortest word of the unit
  const sym = (u: Unit) => (u.track === 'abc' || u.track === 'forms' || (u.track === 'read' && readKind(u) !== 'rw') ? u.items[0].he : [...u.items.flatMap((x) => x.he.split(' '))].sort((a, b) => a.length - b.length)[0]);
  /** a long path in blocks of 10 units, folded; the block with the unit to go on with is open */
  // the unit being learnt: the last one begun and not finished, else the first to go on with — only its block is unfolded
  const active = (() => {
    // the earliest begun and not finished (the levels open in order; a late Aramaic level met through a word of an earlier one is not «where you are»)
    const begun = words.find((u) => progressOf(u, store, knownOf(u)) > 0 && !isDone(u, store, knownOf(u)));
    return begun ?? (words[0] ? nextUnit(words, store, knownOf(words[0])) : undefined);
  })();
  const blocks = (list: Unit[]) => {
    if (list.length < UNIT_BLOCK) return path(list);
    const next = active;
    const out: Unit[][] = [];
    for (let k = 0; k < list.length; k += UNIT_BLOCK) out.push(list.slice(k, k + UNIT_BLOCK));
    return out.map((b) => {
      const done = b.filter((u) => isDone(u, store, knownOf(u))).length;
      const title = adults ? t('ln.block', { a: b[0].n, b: b.at(-1)!.n, c: (b[0].n - 1) * TANAKH_GROUP + 1, d: (b[0].n - 1) * TANAKH_GROUP + b.reduce((k, u) => k + u.items.length, 0) }) : `${unitTitle(b[0])} — ${unitTitle(b.at(-1)!)}`;
      return (
        <details key={b[0].id} className={`ln-block${done === b.length ? ' full' : ''}`} open={!!next && b.includes(next)}>
          <summary>
            <b>{title}</b>
            <small>{t('ln.blockDone', { k: done, n: b.length })}</small>
            <Bar k={done} n={b.length} />
          </summary>
          {path(b, list)}
        </details>
      );
    });
  };
  /** a part of the path folded (owner, 16.12.2026: «всё это должно быть выпадающими элементами»): title, how far, open while it is being learnt */
  const fold = (key: string, h: string, sub: string, list: Unit[], body: ReactNode) => {
    const done = list.filter((u) => isDone(u, store, knownOf(u))).length;
    const learning = list.some((u) => progressOf(u, store, knownOf(u)) > 0 && !isDone(u, store, knownOf(u)));
    return (
      <details key={key} className={`ln-block ln-fold${done === list.length ? ' full' : ''}`} open={learning}>
        <summary>
          <b>{h}</b>
          <small>
            {sub} · {t('ln.blockDone', { k: done, n: list.length })}
          </small>
          <Bar k={done} n={list.length} />
        </summary>
        <div className="ln-fold-in">{body}</div>
      </details>
    );
  };
  const path = (list: Unit[], all: Unit[] = list) => (
    <ol className="ln-path">
      {list.map((u) => {
        const i = units.indexOf(u);
        const open = isOpen(units, i, store, knownOf(u));
        const p = progressOf(u, store, knownOf(u));
        const full = isDone(u, store, knownOf(u));
        const cur = open && !full && nextUnit(all, store, knownOf(u)) === u;
        const met = metOutside(u);
        return (
          <li key={u.id} className={`ln-node${cur ? ' cur' : ''}${full ? ' full' : ''}${open ? '' : ' locked'}`}>
            <button type="button" className="ln-dot" disabled={!open} onClick={() => start(u)} aria-label={`${unitTitle(u)} · ${stepLabel(u)}`}>
              <span className={`he${u.track === 'abc' || u.track === 'forms' || (u.track === 'read' && readKind(u) !== 'rw') ? '' : ' w'}`} lang="he" data-len={Math.min(6, sym(u).length)}>
                {sym(u)}
              </span>
              {full && <i className="ln-crown">✓</i>}
            </button>
            {cur && (
              <button type="button" className="ln-go" onClick={() => start(u)}>
                {t(p > 0 ? 'ln.continue' : 'ln.start')}
              </button>
            )}
            <span className="ln-lbl">
              <b className={u.track === 'abc' || (u.track === 'read' && readKind(u) === 'sy') ? 'he' : undefined} lang={u.track === 'abc' || (u.track === 'read' && readKind(u) === 'sy') ? 'he' : undefined}>
                {unitTitle(u)}
              </b>
              {open ? (
                <>
                  <small>{stepLabel(u)}</small>
                  <Bar k={p} n={1} />
                  {met > 0 && <small className="ln-met">{t(adults ? 'ln.metWords' : 'ln.metTorah', { n: met })}</small>}
                  {/* «Экзамен»: the whole unit at once — passed, the next one opens */}
                  {!full && (
                    <button type="button" className="ln-exam-btn" onClick={() => setRun({ unit: u, part: null, exam: true })}>
                      {t('ln.exam')}
                    </button>
                  )}
                </>
              ) : (
                <small>🔒 {t('ln.locked')}</small>
              )}
              {u.track === 'words' && (
                <button type="button" className="ln-dict-btn" onClick={() => setDict({ unit: u })}>
                  {t('ln.dict')}
                </button>
              )}
            </span>
          </li>
        );
      })}
    </ol>
  );

  // «Мой учебный маршрут» (владелец, 15.12.2026: «превратить каталог в маршрут»): the one next step of the whole course —
  // the letters, then reading, then the words; a track begun later wins over an earlier one never touched
  const routes: { tab: LnTab; list: Unit[]; unit?: Unit }[] = [
    ...(reads ? [] : [{ tab: 'abc' as const, list: abc }, { tab: 'abc' as const, list: read }]),
    { tab: 'words' as const, list: words, unit: active },
  ];
  const touched = (list: Unit[]) => list.some((u) => progressOf(u, store, knownOf(u)) > 0);
  const route = routes
    .map((r) => ({ ...r, unit: r.unit ?? (r.list[0] ? nextUnit(r.list, store, knownOf(r.list[0])) : undefined) }))
    .find((r, k, all) => r.unit && (touched(r.list) || !all.slice(k + 1).some((x) => touched(x.list))));
  const routeUnit = route?.unit;
  const trackName = (u: Unit) =>
    u.track === 'abc' ? t('ln.abc') : u.track === 'read' ? t('ln.read') : u.track === 'forms' ? t('ln.forms') : t(adults ? 'ln.tanakh' : 'ln.torah');
  // «Повторить»: the items of the route's own track whose time has come (a lesson mixes one kind only)
  const routeItems = routeUnit ? trackItems(routeUnit) : [];
  const due = routeUnit ? dueItems(routeItems, store, 999) : [];
  const weakAll = weakItems(routeItems, store);
  const routeStatus = statusCount(routeItems, store);
  const routeMet = STATUSES.reduce((k, x) => k + routeStatus[x], 0);
  const metWords = new Set(words.flatMap((u) => u.items).filter((it) => store.s[it.key]).map((it) => it.key)).size;
  const tabs: LnTab[] = [...(reads ? [] : (['abc'] as const)), ...(forms.length ? (['forms'] as const) : []), 'words', ...(adults && wordDict ? (['read'] as const) : [])];
  const tab: LnTab = tabs.includes(tabPick as LnTab) ? (tabPick as LnTab) : route && tabs.includes(route.tab) ? route.tab : 'words';
  const pickTab = (x: LnTab) => {
    setTabPick(x);
    try {
      localStorage.setItem(TAB_KEY, x);
    } catch {
      /* private mode */
    }
  };

  // «Шорашим» — своя страница из главного меню (#/lashon/roots, змейка — #/lashon/snake), не вкладка курса (владелец, 17.12.2026)
  if (open === 'roots' || open === 'snake')
    return (
      <>
        <TopBar title={t('ln.tab.roots')} />
        <div className={`wrap lash${adults ? ' adults' : ''}`}>
          <header className="tk-head">
            <h1>
              {t('ln.tab.roots')}{' '}
              <span className="he" lang="he">
                שורשים
              </span>
            </h1>
          </header>
          <ShoreshLab start={open === 'snake' ? 'snake' : place} />
        </div>
      </>
    );

  return (
    <>
      <TopBar title={t('ln.title')} />
      <div className={`wrap lash${adults ? ' adults' : ''}`}>
        <header className="tk-head">
          <p className={`wing-tag${adults ? '' : ' kids'}`}>{t(adults ? 'wing.adults' : 'wing.kids')}</p>
          <h1>
            {t('ln.title')}{' '}
            <span className="he" lang="he">
              לשון הקודש
            </span>
          </h1>
          {/* how the course is built — folded: the route below is the first thing to see (владелец, 15.12.2026) */}
          <details className="ln-about">
            <summary>{t('ln.route.about')}</summary>
            <p className="ws-lead">{t(adults ? (reads ? 'ln.leadAdultsReads' : 'ln.leadAdults') : reads ? 'ln.leadReads' : 'ln.lead')}</p>
          </details>
          <AddCourse course="lashon" />
        </header>

        <section className="ln-route" aria-label={t('ln.route.h')}>
          <p className="ln-route-eyebrow">{t('ln.route.h')}</p>
          {routeUnit ? (
            <>
              <h2>
                <small>{trackName(routeUnit)}</small>
                <span className={routeUnit.track === 'abc' || (routeUnit.track === 'read' && readKind(routeUnit) === 'sy') ? 'he' : undefined} lang={routeUnit.track === 'abc' || (routeUnit.track === 'read' && readKind(routeUnit) === 'sy') ? 'he' : undefined}>
                  {unitTitle(routeUnit)}
                </span>
              </h2>
              <p className="ln-route-what">
                {stepLabel(routeUnit)} · {t('ln.route.min', { n: LESSON_MIN })}
              </p>
              <Bar k={progressOf(routeUnit, store, knownOf(routeUnit))} n={1} />
              <button type="button" className="btn ln-route-go" onClick={() => start(routeUnit)}>
                {t(progressOf(routeUnit, store, knownOf(routeUnit)) > 0 || metWords > 0 ? 'ln.route.go' : 'ln.route.start')}
              </button>
            </>
          ) : (
            <p className="ln-route-what">{t(!adults || tanakh ? 'ln.route.done' : 'ln.loading')}</p>
          )}
          <div className="ln-route-stats">
            <span>
              <b>{habit.streak}</b>
              <small>{t('ln.streak')}</small>
            </span>
            <span>
              <b>{metWords}</b>
              <small>{t(adults ? 'ln.route.met' : 'ln.route.metKids')}</small>
            </span>
            <span>
              <b>{today >= GOAL ? '✓' : `${today}/${GOAL}`}</b>
              <small>{t('ln.route.goal')}</small>
            </span>
            <span>
              <b>{xpTotal(store)}</b>
              <small>{t('ln.total')}</small>
            </span>
          </div>
          {/* what the learner really knows of this part: «изучается · на повторении · освоено · нужна практика» (владелец, 15.12.2026) */}
          {routeMet > 0 && (
            <div className="ln-status">
              <span className="ln-status-bar" role="img" aria-label={STATUSES.map((x) => `${t(`ln.st.${x}`)}: ${routeStatus[x]}`).join(', ')}>
                {STATUSES.map((x) => routeStatus[x] > 0 && <span key={x} className={`ln-st-${x}`} style={{ flexGrow: routeStatus[x] }} />)}
              </span>
              <ul>
                {STATUSES.map((x) => (
                  <li key={x}>
                    <i className={`ln-dot-${x}`} aria-hidden="true" />
                    {t(`ln.st.${x}`)} <b>{routeStatus[x]}</b>
                  </li>
                ))}
              </ul>
              <small>{t('ln.st.note')}</small>
            </div>
          )}
          {(due.length >= 3 || weakAll.length >= 3) && (
            <p className="ln-route-more">
              {due.length >= 3 && (
                <button type="button" className="btn ghost" onClick={() => routeUnit && setRun({ unit: weakUnit(routeUnit.track, due, routeItems), part: null })}>
                  {t('ln.route.due', { n: due.length })}
                </button>
              )}
              {weakAll.length >= 3 && <small>{t('ln.route.weak', { n: weakAll.length })}</small>}
            </p>
          )}
        </section>

        <nav className="ln-tabs" role="tablist" aria-label={t('ln.route.tabs')}>
          {tabs.map((x) => (
            <button key={x} type="button" role="tab" aria-selected={tab === x} className={tab === x ? 'on' : ''} onClick={() => pickTab(x)}>
              {t(`ln.tab.${x}`)}
            </button>
          ))}
        </nav>

        {/* the Alef-bet trainer — first: all the letters on one screen, a tap — the card and the voice (owner, 30.11.2026) */}
        {tab === 'abc' && (
        <button type="button" className="ln-ab-open" onClick={() => setAb(true)}>
          <span className="he" lang="he" aria-hidden="true">
            אבג
          </span>
          <span>
            <b>{t('ab.open')}</b>
            <small>{t('ab.openSub')}</small>
          </span>
        </button>
        )}
        {ab && <AlefBet onClose={() => setAb(false)} />}

        {tab === 'abc' && (
          <section className="ln-track">
            <h2 className="tw-h2">
              {t('ln.abc')} <small>{t('ln.abcSub')}</small>
            </h2>
            {weak(abc)}
            {path(abc)}
          </section>
        )}

        {tab === 'abc' && (
          <section className="ln-track">
            <h2 className="tw-h2">
              {t('ln.read')} <small>{t('ln.readSub')}</small>
            </h2>
            {/* one pronunciation, said aloud (owner, 30.11.2026, the methodologist's note): the course reads as in Israel, Tehillim and
                the siddur on the site — as Chabad reads (Ashkenazi) by default; the difference, and where to switch */}
            <details className="ln-pron">
              <summary>{t('ln.pronH')}</summary>
              <p>{t('ln.pronLead')}</p>
              <table>
                <thead>
                  <tr>
                    <th>{t('ln.pronSign')}</th>
                    <th>{t('ln.pronCourse')}</th>
                    <th>{t('ln.pronAsh')}</th>
                  </tr>
                </thead>
                <tbody>
                  {(['1', '2', '3', '4'] as const).map((k) => {
                    const [he, name, il, ash] = t(`ln.pronRow${k}`).split('|');
                    return (
                      <tr key={k}>
                        <td>
                          <span className="he" lang="he">
                            {he}
                          </span>{' '}
                          {name}
                        </td>
                        <td>{il}</td>
                        <td>{ash}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <p>
                {t('ln.pronSwitch')} <a href="#/reading">{t('ln.pronLink')}</a>
              </p>
            </details>
            {/* the vowel points; then the syllables, each unit followed by the words of its letters (owner, 30.11.2026) */}
            {(['nk', 'sy'] as const).map((k) => {
              const list = read.filter((u) => (k === 'nk' ? readKind(u) === 'nk' : readKind(u) !== 'nk'));
              return list.length ? (
                fold(
                  k,
                  t(`ln.${k}H`),
                  t(`ln.${k}Sub`),
                  list,
                  <>
                    {/* «Трудные» — of one kind: the signs, the syllables or the words */}
                    {k === 'nk' ? weak(list) : (['sy', 'rw'] as const).map((r) => <Fragment key={r}>{weak(list.filter((u) => readKind(u) === r))}</Fragment>)}
                    {path(list)}
                  </>,
                )
              ) : null;
            })}
          </section>
        )}

        {tab === 'forms' && (
          <section className="ln-track">
            <h2 className="tw-h2">
              {t('ln.forms')}
            </h2>
            <p className="ws-lead">{t('ln.formsSub')}</p>
            {[
              ['pf-', t('ln.pfH'), t('ln.pfSub')],
              ['sf-', t('ln.sfH'), t('ln.sfSub')],
              ['vb-', t('ln.vbH'), t('ln.vbSub')],
              ['pp-', t('ln.ppH'), t('ln.ppSub')],
              ['bn-|bf-', t('ln.bnH'), t('ln.bnSub')],
              ['im-', t('ln.imH'), t('ln.imSub')],
            ].map(([id, h, sub]) => {
              const list = forms.filter((u) => id.split('|').some((x) => u.id.startsWith(x)));
              return list.length ? (
                fold(
                  id,
                  h,
                  sub,
                  list,
                  <>
                    {weak(list)}
                    {path(list)}
                  </>,
                )
              ) : null;
            })}
          </section>
        )}

        {tab === 'words' && groups.length > 0 && (
          <section className="ln-track">
            <h2 className="tw-h2">
              {t('ln.grH')}
            </h2>
            <p className="ws-lead">{t('ln.grSub')}</p>
            {weak(groups)}
            {path(groups)}
          </section>
        )}

        {tab === 'words' && roots.length > 0 && (
          <section className="ln-track">
            <h2 className="tw-h2">
              {t('ln.rfH')}
            </h2>
            <p className="ws-lead">{t('ln.rfSub')}</p>
            {weak(roots)}
            {path(roots)}
          </section>
        )}

        {tab === 'read' && wordDict && (
          <section className="ln-track ry-track">
            <h2 className="tw-h2">
              {t('ry.title')}
            </h2>
            <p className="ws-lead">{t('ry.sub')}</p>
            {reading ? (
              <ReadYourself dict={wordDict} known={(id) => inDeck(deck, id) || !!store.s[id]} onClose={() => setReading(false)} />
            ) : (
              <button type="button" className="btn" onClick={() => setReading(true)}>
                {t('ry.start')}
              </button>
            )}
          </section>
        )}

        {tab === 'words' && (
        <section className="ln-track">
          <h2 className="tw-h2">
            {t(adults ? 'ln.tanakh' : 'ln.torah')} <small>{t(adults ? 'ln.tanakhSub' : 'ln.torahSub')}</small>
          </h2>
          {!adults || tanakh ? (
            <>
              <WordSearch units={words} title={unitTitle} met={(k) => !!store.s[k]} onOpen={(unit, mark) => setDict({ unit, mark })} />
              {weak(words)}
              {adults && words.some((u) => u.stage === 2)
                ? [1, 2, 3, 4, 5, 6].map((st) => {
                    const list = words.filter((u) => u.stage === st);
                    if (!list.length) return null;
                    // номера слов подряд: последний ивритский уровень бывает неполным
                    const a = 1 + words.slice(0, words.indexOf(list[0])).reduce((k, u) => k + u.items.length, 0);
                    const b = a - 1 + list.reduce((k, u) => k + u.items.length, 0);
                    return (
                      <div key={st} className="ln-stage">
                        <h3>
                          {t(`ln.stage${st as 1 | 2 | 3 | 4 | 5 | 6}`, { a, b })} <small>{t(`ln.stage${st as 1 | 2 | 3 | 4 | 5 | 6}Sub`)}</small>
                        </h3>
                        {blocks(list)}
                      </div>
                    );
                  })
                : blocks(words)}
            </>
          ) : (
            <p className="ln-group">{t('ln.loading')}</p>
          )}
        </section>
        )}

        <p className="ac-fac-links">
          {adults ? (
            <a href="#/words">{t('words.mine')} →</a>
          ) : (
            <a href="#/torah-words">{t('tw.title')} →</a>
          )}
          {!reads && <a href="#/letters">{t('abc.title')} →</a>}
          <a href="#/academy">{t('academy.title')} →</a>
        </p>
      </div>
      <Colophon />
      <Sheet open={!!dict} onClose={() => setDict(null)} title={dict ? `${t('ln.dict')} · ${unitTitle(dict.unit)}` : ''} closeLabel={t('menu.close')}>
        {dict && <Dictionary unit={dict.unit} mark={dict.mark} met={(k) => !!store.s[k]} status={(k) => statusOf(store, k)} />}
      </Sheet>
      {run && <Lesson key={`${run.unit.id}-${run.part?.[0]?.key}-${run.exam}`} unit={run.unit} part={run.part} hard={run.hard} exam={run.exam} warm={run.warm} known={knownOf(run.unit)} adults={adults} onClose={() => setRun(null)} />}
    </>
  );
}

type State = 'answer' | 'right' | 'wrong';
/** the answers of «Семья корня» under the numbers of «Мои слова» */
const deckAnswers = <T,>(a: Record<string, T>) => Object.fromEntries(Object.entries(a).map(([k, v]) => [deckId(k), v])) as Record<string, T>;

/**
 * One lesson over the page: the exercises one by one; a wrong one comes back once at the end. An `exam` — the whole unit,
 * no second chances: ♥ for the mistakes left; one more than `EXAM_LIVES` — failed.
 */
/** «Найти слово»: a word of the course by its Hebrew (without the vowel points) or its translation — and its unit */
function WordSearch({ units, title, met, onOpen }: { units: Unit[]; title: (u: Unit) => string; met: (key: string) => boolean; onOpen: (u: Unit, mark: string) => void }) {
  const { t } = useI18n();
  const [q, setQ] = useState('');
  const found = useMemo(() => {
    const k = core(q);
    if (k.length < 2) return [];
    const out: { it: Item; u: Unit }[] = [];
    for (const u of units)
      for (const it of u.items)
        // Hebrew — anywhere in the word; a translation — from the start of one of its words («щит», not «сообщить»)
        if ((core(it.he).includes(k) || (' ' + core(it.tr)).includes(' ' + k)) && !out.some((x) => x.it.key === it.key)) out.push({ it, u });
    // the exact words first, then the beginnings
    const rank = (x: { it: Item }) => (core(x.it.he) === k || core(x.it.tr).split(/[ ,;]+/).includes(k) ? 0 : core(x.it.he).startsWith(k) || core(x.it.tr).startsWith(k) ? 1 : 2);
    return out.sort((a, b) => rank(a) - rank(b)).slice(0, 12);
  }, [q, units]);
  return (
    <div className="ln-search">
      <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('ln.searchPh')} aria-label={t('ln.search')} />
      {core(q).length >= 2 && (
        <ul className="ln-found" aria-live="polite">
          {found.length ? (
            found.map(({ it, u }) => (
              <li key={it.key}>
                <button type="button" onClick={() => onOpen(u, it.key)}>
                  <span className="he" lang="he">
                    {it.he}
                  </span>
                  <span className="ln-found-tr">
                    {it.tr}
                    <small>
                      {title(u)}
                      {met(it.key) ? ` · ✓ ${t('ln.dictMet')}` : ''}
                    </small>
                  </span>
                </button>
              </li>
            ))
          ) : (
            <li className="ln-found-none">{t('ln.searchNone')}</li>
          )}
        </ul>
      )}
    </div>
  );
}

/** the letters of a Hebrew word for the alef-bet order: no vowel points, signs or maqaf; a final letter — as the plain one */
const abcKey = (he: string) => he.replace(/[^א-ת]/g, '').replace(/[ךםןףץ]/g, (c) => ({ ך: 'כ', ם: 'מ', ן: 'נ', ף: 'פ', ץ: 'צ' })[c]!);

/** «Словарь урока»: every word of a unit in the alef-bet order, under its first letter — Hebrew, translation, root; ✓ — met
 *  in the course; the found word is marked */
function Dictionary({ unit, mark, met, status }: { unit: Unit; mark?: string; met: (key: string) => boolean; status: (key: string) => Status }) {
  const { t } = useI18n();
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (mark) box.current?.querySelector('.mark')?.scrollIntoView({ block: 'center' });
  }, [mark]);
  const seen = unit.items.filter((it) => met(it.key)).length;
  const groups = useMemo(() => {
    const sorted = [...unit.items].sort((a, b) => (abcKey(a.he) < abcKey(b.he) ? -1 : abcKey(a.he) > abcKey(b.he) ? 1 : 0));
    const out: { letter: string; items: Item[] }[] = [];
    for (const it of sorted) {
      const letter = abcKey(it.he)[0] ?? '';
      if (out.at(-1)?.letter === letter) out.at(-1)!.items.push(it);
      else out.push({ letter, items: [it] });
    }
    return out;
  }, [unit]);
  return (
    <div ref={box}>
      <p className="ln-dict-stat">{t('ln.dictStat', { k: seen, n: unit.items.length })}</p>
      {groups.map((g) => (
        <section key={g.letter} className="ln-dict-group">
          <h3 className="ln-dict-letter">
            <span className="he" lang="he">
              {g.letter}
            </span>
          </h3>
          <ol className="ln-dict">
            {g.items.map((it) => (
              <li key={it.key} className={`${it.key === mark ? 'mark' : ''}${met(it.key) ? ' met' : ''}`.trim() || undefined}>
                <span className="he" lang="he">
                  {it.he}
                </span>
                <NoTanakh show={!!it.noTanakh} />
                <span className="ln-dict-tr">
                  {it.tr}
                  {it.root && (
                    <small>
                      {t('ln.rootOf')}{' '}
                      <span className="he" lang="he">
                        {it.root}
                      </span>
                    </small>
                  )}
                </span>
                {met(it.key) && (
                  <i className={`ln-st ln-st-${status(it.key)}`} title={t('ln.dictMet')}>
                    {t(`ln.st.${status(it.key) as 'learning'}`)}
                  </i>
                )}
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}

function Lesson({ unit, part, hard, exam, warm, known, adults, onClose }: { unit: Unit; part: Item[] | null; hard?: boolean; exam?: boolean; warm?: Item[]; known: Known; adults: boolean; onClose: () => void }) {
  const { t } = useI18n();
  // what the learner has met (the course, «Мои слова» / «Слова Торы»): the wrong options come only from it and this lesson's cards
  const [queue, setQueue] = useState<Exercise[]>(() => {
    const s = readCourse();
    return exam ? makeExam(unit) : makeLesson(unit, part, hard, warm, (k) => !!s.s[k] || known(k));
  });
  /** the first answer for each letter / word — remembered after the lesson (spacing, «Трудные»); the missed — shown at the end */
  const answers = useRef<Answers>({});
  /** answered right, but slowly — the item does not get stronger (the review comes sooner); `shown` — when the exercise appeared */
  const slow = useRef<Record<string, boolean>>({});
  const shown = useRef(Date.now());
  const missed = useRef<Item[]>([]);
  const [failed, setFailed] = useState(false);
  const [i, setI] = useState(0);
  const [state, setState] = useState<State>('answer');
  const [sel, setSel] = useState<string | null>(null);
  const [built, setBuilt] = useState<number[]>([]);
  /** «Собери слово»: wrong tries before the answer counts — a hint after each, the third one counts as a mistake */
  const [tries, setTries] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [firstTry, setFirstTry] = useState(0);
  const [combo, setCombo] = useState(0);
  /** «Составьте стих»: counted, but the order was not exact — the right verse is shown */
  const [nearly, setNearly] = useState(false);
  const [sound, setSound] = useState(soundOn);
  const [vibe, setVibe] = useState(vibeOn);
  /** `goal` — this lesson reached the goal of the day */
  const [done, setDone] = useState<{ xp: number; added: number; reviewed: number; goal: boolean } | null>(null);
  const habit = useHabit();
  const [requeued, setRequeued] = useState(false);
  const retried = useRef(new Set<Exercise>());
  const asked = useRef(0);
  const box = useRef<HTMLDivElement>(null);

  // the lesson covers the page: Escape closes it, the page under it doesn't scroll
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', key);
    box.current?.focus();
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', key);
    };
  }, [onClose]);

  const ex = queue[i];
  useEffect(() => {
    shown.current = Date.now();
  }, [i]);
  const next = () => {
    setState('answer');
    setRequeued(false);
    setSel(null);
    setBuilt([]);
    setTries(0);
    setNearly(false);
    if (exam && mistakes > EXAM_LIVES) setFailed(true);
    else if (i + 1 < queue.length) setI(i + 1);
    else if (exam) {
      const before = xpToday(readCourse());
      passExam(unit, answers.current, slow.current);
      // adults: the words of a unit passed at once — «Знаю» in «Мои слова» (the review there confirms them)
      let added = 0;
      let reviewed = 0;
      if (adults && unit.track === 'words') {
        const s = readWordStore();
        // the words already in «Мои слова» — the exam's answers are their review
        reviewed = reviewFromCourse(deckAnswers(answers.current), s);
        for (const it of unit.items) if (!inDeck(s, deckId(it.key))) (markKnown(deckId(it.key)), added++);
      }
      setDone({ xp: XP_EXAM, added, reviewed, goal: before < GOAL && before + XP_EXAM >= GOAL });
    } else {
      const xp = mistakes ? XP : XP_PERFECT;
      const before = xpToday(readCourse());
      finishLesson(unit, part, xp, answers.current, slow.current);
      // adults: the new words of the lesson go to «Мои слова» — the review there counts for the certificate
      let added = 0;
      let reviewed = 0;
      if (adults && unit.track === 'words') {
        const s = readWordStore();
        // the words already in «Мои слова» (reviews, «Повторим», «Трудные») — the lesson's answers are their review
        reviewed = reviewFromCourse(deckAnswers(answers.current), s);
        if (part) for (const it of part) if (!inDeck(s, deckId(it.key))) (markLearn(deckId(it.key)), added++);
      }
      setDone({ xp, added, reviewed, goal: before < GOAL && before + xp >= GOAL });
    }
  };
  // «Найдите пары»: a pair found without a slip is a right answer too — else the word comes back in «Повторим» at once
  const pairsAnswered = (pairs: Item[], miss: string[]) => {
    if (retried.current.has(ex)) return;
    for (const it of pairs) {
      if (it.key in answers.current) continue;
      answers.current[it.key] = !miss.includes(it.key);
      if (miss.includes(it.key)) missed.current.push(it);
    }
  };
  const answer = (right: boolean, helped = false) => {
    setState(right ? 'right' : 'wrong');
    const run = right ? combo + 1 : 0;
    setCombo(run);
    // every 5 in a row — a fanfare and a little confetti
    if (run && run % 5 === 0) {
      feedback('combo');
      celebrate('small', adults);
    } else feedback(right ? 'right' : 'wrong', run);
    if (!retried.current.has(ex)) {
      asked.current++;
      if (right && !helped) setFirstTry((n) => n + 1);
      // the item asked: a verse — its word of the lesson (a verse without one is not a word to remember)
      const it = ex.t === 'build' ? (ex.verse ? ex.word : ex.item) : ex.t === 'intro' || ex.t === 'match' ? undefined : ex.item;
      if (it && !(it.key in answers.current)) {
        answers.current[it.key] = right;
        if (right && (helped || Date.now() - shown.current > (ex.t === 'build' ? SLOW_BUILD : SLOW_PICK))) slow.current[it.key] = true;
        if (!right) missed.current.push(it);
      }
    }
    if (!right) {
      setMistakes((n) => n + 1);
      if (!exam && !retried.current.has(ex)) {
        retried.current.add(ex);
        setQueue((q) => [...q, ex]);
        setRequeued(true);
      }
    }
    // children: the Torah words keep their stars («Слова Торы»)
    if (!adults && unit.track === 'words' && ex.t === 'pick') answerWord(ex.item.key, right);
  };
  const check = () => {
    if (!ex || ex.t === 'intro' || ex.t === 'match') return;
    if (ex.t === 'build') {
      const words = built.map((k) => ex.tiles[k]);
      const right = isRight(ex, words);
      // a word (not a verse): a wrong try is marked and hinted, the answer not shown — the learner tries again (twice)
      if (!right && !ex.verse && !exam && tries < 2) {
        setTries(tries + 1);
        feedback('wrong');
        return;
      }
      setNearly(nearlyRight(ex, words));
      answer(right, right && tries > 0);
    } else if (ex.t === 'family') {
      const right = isRight(ex, built.map((k) => ex.options[k].key));
      // a wrong gathering is marked and hinted, twice — then the answer
      if (!right && !exam && tries < 2) {
        setTries(tries + 1);
        feedback('wrong');
        return;
      }
      answer(right, right && tries > 0);
    }
    else if (sel != null) answer(isRight(ex, sel));
  };
  const ready = ex && (ex.t === 'build' || ex.t === 'family' ? built.length > 0 : sel != null);
  // the end: a fanfare and confetti — the more, the better the lesson went
  useEffect(() => {
    if (!done) return;
    const grand = exam || !mistakes || done.goal;
    feedback(done.goal ? 'goal' : grand ? 'perfect' : 'finish');
    celebrate(grand ? 'grand' : 'big', adults);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);
  useEffect(() => {
    if (failed) feedback('wrong');
  }, [failed]);

  if (failed)
    return (
      <div className="ln-session" role="dialog" aria-modal="true" aria-label={t('ln.exam')} ref={box} tabIndex={-1}>
        <div className="ln-end">
          <h2>{t('ln.examFail')}</h2>
          <p>{t('ln.examFailNote', { n: EXAM_LIVES })}</p>
          <button type="button" className="btn ln-big" onClick={onClose}>
            {t('ln.continueBtn')}
          </button>
        </div>
      </div>
    );

  if (done)
    return (
      <div className="ln-session" role="dialog" aria-modal="true" aria-label={t('ln.title')} ref={box} tabIndex={-1}>
        <div className="ln-end">
          {!adults && (
            <p className="ln-end-ic" aria-hidden="true">
              {mistakes ? '🎉' : '🏆'}
            </p>
          )}
          <h2>{t(exam ? 'ln.examPass' : 'ln.done')}</h2>
          {/* as in the language apps: three tiles — the points (counted up), the accuracy, the streak */}
          <div className="ln-tiles">
            <span className="ln-tile-s xp">
              <small>{t('ln.tileXp')}</small>
              <b>
                +<CountUp n={done.xp} />
              </b>
            </span>
            {asked.current > 0 && (
              <span className={`ln-tile-s acc${firstTry === asked.current ? ' full' : ''}`}>
                <small>{t('ln.tileAcc')}</small>
                <b>
                  <CountUp n={Math.round((100 * firstTry) / asked.current)} />%
                </b>
              </span>
            )}
            <span className="ln-tile-s streak">
              <small>{t('ln.streak')}</small>
              <b>
                {adults ? '' : '🔥 '}
                {habit.streak}
              </b>
            </span>
          </div>
          {!mistakes && <p className="ln-perfect">{t('ln.perfect')}</p>}
          {done.goal && <p className="ln-goal-hit">{t('ln.goalHit', { goal: GOAL })}</p>}
          <p>{t('ln.acc', { k: firstTry, n: asked.current })}</p>
          <p>
            <Bar k={progressOf(unit, readCourse(), known)} n={1} />
          </p>
          {done.added > 0 && <p className="ln-note">{t(exam ? 'ln.addedKnown' : 'ln.added', { n: done.added })}</p>}
          {done.reviewed > 0 && <p className="ln-note">{t('ln.reviewed', { n: done.reviewed })}</p>}
          {/* the mistakes once more, quietly: what to remember — they come back in the next lessons («Повторим») */}
          {missed.current.length > 0 && (
            <div className="ln-missed">
              <h3>{t('ln.missed')}</h3>
              <ul>
                {missed.current.map((it) => (
                  <li key={it.key}>
                    <span className="he" lang="he">
                      {it.he}
                    </span>{' '}
                    — {it.tr}
                  </li>
                ))}
              </ul>
              <small>{t(unit.track === 'abc' ? 'ln.missedNoteLetters' : unit.track === 'read' ? 'ln.missedNoteRead' : 'ln.missedNote')}</small>
            </div>
          )}
          <button type="button" className="btn ln-big" onClick={onClose}>
            {t('ln.continueBtn')}
          </button>
        </div>
      </div>
    );

  return (
    <div className="ln-session" role="dialog" aria-modal="true" aria-label={t('ln.title')} ref={box} tabIndex={-1}>
      <div className="ln-top">
        <button type="button" className="ln-x" onClick={onClose} aria-label={t('ln.close')}>
          ✕
        </button>
        <span className={`ln-bar${combo >= 3 ? ' hot' : ''}`} role="progressbar" aria-valuemin={0} aria-valuemax={queue.length} aria-valuenow={i}>
          <span style={{ width: `${(100 * i) / queue.length}%` }} />
        </span>
        {exam && (
          <span className="ln-lives" aria-label={t('ln.lives', { n: Math.max(0, EXAM_LIVES - mistakes) })}>
            {'♥'.repeat(Math.max(0, EXAM_LIVES - mistakes))}
            <i>{'♥'.repeat(Math.min(EXAM_LIVES, mistakes))}</i>
          </span>
        )}
        {combo >= 3 && (
          <span key={combo} className="ln-combo">
            {adults ? '' : '🔥 '}
            {combo}
          </span>
        )}
        <button
          type="button"
          className="ln-x"
          aria-pressed={sound}
          aria-label={t('ln.sound')}
          onClick={() => {
            saveSound(!sound);
            setSound(!sound);
          }}
        >
          {sound ? '🔊' : '🔇'}
        </button>
        {canVibe() && (
          <button
            type="button"
            className={`ln-x${vibe ? '' : ' off'}`}
            aria-pressed={vibe}
            aria-label={t('ln.vibe')}
            onClick={() => {
              saveVibe(!vibe);
              setVibe(!vibe);
              if (!vibe) navigator.vibrate?.(30);
            }}
          >
            📳
          </button>
        )}
      </div>

      <div className="ln-body" aria-live="polite">
        {ex.t === 'intro' && (unit.track === 'forms' ? <FormIntro item={ex.item} /> : <Intro item={ex.item} letter={unit.track === 'abc'} read={unit.track === 'read' ? readKind(unit) : undefined} />)}
        {ex.t === 'pick' && <Pick ex={ex} letter={unit.track === 'abc'} read={unit.track === 'read' ? readKind(unit) : undefined} sel={sel} state={state} onPick={setSel} />}
        {ex.t === 'match' && <Match key={i} pairs={ex.pairs} by={ex.by} onMiss={() => (!exam && setMistakes((n) => n + 1), feedback('wrong'))} onPair={() => feedback('pair')} onDone={(miss) => (pairsAnswered(ex.pairs, miss), answer(true))} />}
        {ex.t === 'build' && <Build key={i} ex={ex} built={built} state={state} tries={tries} onBuilt={setBuilt} />}
        {ex.t === 'gap' && <Gap ex={ex} sel={sel} state={state} onPick={setSel} />}
        {ex.t === 'root' && <Root ex={ex} sel={sel} state={state} onPick={setSel} />}
        {ex.t === 'family' && <Family key={i} ex={ex} picked={built} state={state} tries={tries} onPick={setBuilt} />}
        {ex.t === 'find' && <Find ex={ex} sel={sel} state={state} onPick={setSel} />}
        {ex.t === 'prefix' && <PrefixQ ex={ex} sel={sel} state={state} onPick={setSel} />}
        {ex.t === 'base' && <BaseQ ex={ex} sel={sel} state={state} onPick={setSel} />}
      </div>

      <div className={`ln-foot ${state}`}>
        {state !== 'answer' && (
          <div className="ln-fb" key={`${i}-${state}`}>
            <b>{state === 'right' ? (combo >= 3 ? t('ln.combo', { n: combo }) : t('ln.right')) : t('ln.wrong')}</b>
            {state === 'right' && nearly && <span className="ln-sol-h">{t('ln.nearly')}</span>}
            {(state === 'wrong' || (state === 'right' && nearly)) && <Solution ex={ex} t={t} />}
            {requeued && <small>{t('ln.retry')}</small>}
          </div>
        )}
        {ex.t === 'intro' ? (
          <button type="button" className="btn ln-big" onClick={next}>
            {t('ln.continueBtn')}
          </button>
        ) : state === 'answer' ? (
          ex.t !== 'match' && (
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

/** a number counted up from 0 (the end of a lesson); no animation for «reduce motion» */
function CountUp({ n }: { n: number }) {
  const [v, setV] = useState(() => (matchMedia('(prefers-reduced-motion: reduce)').matches ? n : 0));
  useEffect(() => {
    if (v >= n) return;
    const t0 = performance.now();
    let id = 0;
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / 700);
      setV(Math.round(n * (1 - (1 - k) ** 3)));
      if (k < 1) id = requestAnimationFrame(step);
    };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);
  return <>{v}</>;
}

/** the right answer under a wrong one */
function Solution({ ex, t }: { ex: Exercise; t: T }) {
  if (ex.t === 'intro' || ex.t === 'match') return null;
  if (ex.t === 'find')
    return (
      <span className="ln-sol">
        {ex.prefix ? t(FORM_TEXT[formKind(ex.item)].findIs) : t('ln.findIs')}{' '}
        <span className="he" lang="he">
          {ex.right.map((i) => ex.verse.words[i]).join(', ')}
        </span>
        {!ex.prefix && <> — {ex.item.tr}</>}
      </span>
    );
  if (ex.t === 'family')
    return (
      <span className="ln-sol ln-sol-fam">
        {ex.options.filter((o) => ex.right.includes(o.key)).map((o) => (
          <span key={o.key}>
            <RootWord he={o.he} root={ex.root} /> — {o.tr}
          </span>
        ))}
      </span>
    );
  const form = ex.t === 'build' ? ex.form : ex.t === 'prefix' || ex.t === 'base' ? ex.form : undefined;
  if (form)
    return (
      <span className="ln-sol">
        <FormSplit form={form} /> — {formGloss(ex.item, form)}
      </span>
    );
  const he = ex.t === 'gap' ? ex.item.he : ex.t === 'root' ? ex.item.root! : ex.item.he;
  const tail = ex.t === 'pick' && ex.ask === 'value' ? ` = ${ex.item.value}` : ex.t === 'pick' && ex.ask === 'sound' ? ` — ${ex.item.sound}` : ` — ${ex.item.tr}`;
  return (
    <span className="ln-sol">
      {ex.t === 'root' && <>{t('ln.rootOf')} </>}
      <span className="he" lang="he">
        {he}
      </span>
      {tail}
    </span>
  );
}

function Prompt({ item, letter, big }: { item: Item; letter: boolean; big?: boolean }) {
  const level = useHebrewLevel();
  return (
    <div className="ln-prompt">
      {item.img && <img src={item.img} alt="" />}
      <span className={`he ln-he${big || letter ? ' big' : ''}`} lang="he">
        {item.he}
      </span>
      <NoTanakh show={!!item.noTanakh} />
      {/* how the word is read: the Torah words and the first 500 words of Tanakh — for everyone who doesn't read Hebrew yet;
          faded (the methodologist's note, owner, 30.11.2026: «ученик читает транслит, а не иврит»): only by a tap, and none
          once `TRANSLIT_FADE` words are met in the course */}
      {level !== 'reads' && item.translit && <Translit text={item.translit} key={item.key} />}
    </div>
  );
}

/** a word met in the course — a word of Tanakh (a number) or of the Torah (Hebrew), not a letter, a sign or a syllable */
const isWordKey = (k: string) => !k.includes(':') && (/^\d+$/.test(k) || [...k].length > 1);
/** after so many words met — no transliteration at all */
const TRANSLIT_FADE = 100;
function Translit({ text }: { text: string }) {
  const { t } = useI18n();
  const store = useCourse();
  const [open, setOpen] = useState(false);
  if (Object.keys(store.s).filter(isWordKey).length >= TRANSLIT_FADE) return null;
  return open ? (
    <small className="tw-translit">{text}</small>
  ) : (
    <button type="button" className="ln-translit-btn" onClick={() => setOpen(true)}>
      {t('ln.howRead')}
    </button>
  );
}

type ReadKind = ReturnType<typeof readKind>;

/** 🔊 — the card said aloud (the browser's Hebrew voice); a new card speaks by itself when the course's sound is on */
function Say({ item }: { item: Item }) {
  const { t } = useI18n();
  const can = useCanSay();
  const text = sayOf(item);
  useEffect(() => {
    if (can && text && soundOn()) sayItem(item, true);
  }, [can, text]);
  if (!can || !text) return null;
  return (
    <button type="button" className="btn ghost ln-say" onClick={() => sayItem(item)} aria-label={t('ln.say')} title={t('ln.say')}>
      🔊
    </button>
  );
}

function Intro({ item, letter, read }: { item: Item; letter: boolean; read?: ReadKind }) {
  const { t } = useI18n();
  if (read)
    return (
      <>
        <p className="ln-ask">
          <span className="ln-new">{t(read === 'nk' ? 'ln.newVowel' : read === 'sy' ? 'ln.newSyl' : 'ln.newReadWord')}</span>
        </p>
        <Prompt item={item} letter big />
        <Say item={item} />
        {/* a word: its syllables apart, then the reading */}
        {read === 'rw' && (
          <p className="ln-syl-split he" lang="he">
            {syllables(item.he).join(' · ')}
          </p>
        )}
        <p className="ln-intro-tr">{item.tr}</p>
        {read === 'nk' && <p className="ln-intro-meta">{t('ln.soundIs', { s: item.sound ?? '' })}</p>}
        {item.examples && (
          <p className="ln-intro-meta">
            <span className="he" lang="he">
              {item.examples[0]}
            </span>{' '}
            — {item.examples[1]}
          </p>
        )}
        {item.note && <p className="ln-hint">{item.note}</p>}
        {item.mean && <p className="ln-intro-meta">{t('ln.means', { s: item.mean })}</p>}
      </>
    );
  return (
    <>
      <p className="ln-ask">
        <span className="ln-new">{t(letter ? 'ln.newLetter' : 'ln.new')}</span>
      </p>
      {item.family && item.root && rootRoles(clusters(item.he), item.root) ? (
        <p className="ln-prompt ln-rw-big">
          <RootWord he={item.he} root={item.root} legend />
        </p>
      ) : (
        <Prompt item={item} letter={letter} big />
      )}
      <Say item={item} />
      <p className="ln-intro-tr">{item.tr}</p>
      {letter && (
        <p className="ln-intro-meta">
          {t('ln.soundIs', { s: item.sound ?? '' })}
        </p>
      )}
      {/* the letter with a vowel at once: בָּ — ба */}
      {letter && item.examples && (
        <p className="ln-intro-meta">
          <span className="he" lang="he">
            {item.examples[0]}
          </span>{' '}
          — {item.examples[1]}
        </p>
      )}
      {item.root && (
        <p className="ln-intro-meta">
          {t('ln.rootOf')}{' '}
          <span className="he" lang="he">
            {item.family ? [...item.root].join('־') : item.root}
          </span>
        </p>
      )}
      {/* «Семья корня»: the verb's real forms and the other words of the root */}
      {item.verbs && <VerbForms verbs={item.verbs} root={item.root ?? ''} />}
      {item.family && item.family.length > 0 && (
        <div className="ln-family">
          <p className="ln-family-h">{t('ln.rfFamily')}</p>
          <ul>
            {item.family.map((f) => (
              <li key={f.he}>
                <RootWord he={f.he} root={item.root ?? ''} /> — {f.tr}
              </li>
            ))}
          </ul>
        </div>
      )}
      {/* a word is remembered in its sentence: the short verse with it, as it stands in the Tanakh */}
      {item.verse && (
        <blockquote className="ln-intro-verse">
          <span className="he" lang="he">
            {item.verse.words.join(' ')}
          </span>
          <span>
            {item.verse.tr} <small>({item.verse.ref})</small>
          </span>
        </blockquote>
      )}
    </>
  );
}

/** «и он сказал: וַיֹּאמֶר · он скажет: יֹאמַר» — the forms as they stand in Tanakh */
function VerbForms({ verbs, root }: { verbs: [string, string][]; root: string }) {
  const { t, locale } = useI18n();
  const lang = locale === 'en' || locale === 'de' ? locale : 'ru';
  return (
    <div className="ln-family">
      <p className="ln-family-h">{t('ln.rfVerbs')}</p>
      <ul>
        {verbs.map(([he, code]) => (
          <li key={he}>
            <RootWord he={he} root={root} /> — {code === 'past' ? t('ln.rfPast') : VERBS.find((v) => v.code === code)?.tr[lang] ?? ''}
          </li>
        ))}
      </ul>
    </div>
  );
}

const ASK: Record<string, MessageKey> = { tr: 'ln.q.tr', he: 'ln.q.he', value: 'ln.q.value', sound: 'ln.q.sound', look: 'ln.q.look', hear: 'ln.q.hear' };

/** «Чтение»: the questions — a vowel point (its name, where it is, its sound), a syllable or a word (how it is read, where it is written) */
const READ_ASK: Record<string, MessageKey> = { 'nk-tr': 'ln.q.vname', 'nk-he': 'ln.q.vhe', 'nk-sound': 'ln.q.vsound', tr: 'ln.q.read', he: 'ln.q.findRead' };

function Pick({ ex, letter, read, sel, state, onPick }: { ex: Extract<Exercise, { t: 'pick' }>; letter: boolean; read?: ReadKind; sel: string | null; state: State; onPick: (k: string) => void }) {
  const { t } = useI18n();
  const can = useCanSay();
  // «Послушайте»: no voice on the device — the name is shown instead, as in «Найдите букву»
  const hear = ex.ask === 'hear' && can;
  const he = ex.ask === 'he' || ex.ask === 'look' || ex.ask === 'hear';
  const q = read ? (READ_ASK[`${read === 'nk' ? 'nk-' : ''}${ex.ask}`] ?? ASK[ex.ask]) : letter && ex.ask === 'tr' ? 'ln.q.name' : ex.ask === 'hear' && !can ? ASK.he : ASK[ex.ask];
  useEffect(() => {
    if (hear) sayItem(ex.item);
  }, [hear, ex]);
  return (
    <>
      <p className="ln-ask">
        {ex.warm && <span className="ln-new ln-warm">{t('ln.warm')}</span>}
        {t(q)}
      </p>
      {hear ? (
        <div className="ln-prompt">
          <button type="button" className="btn ln-hear" onClick={() => sayItem(ex.item)} aria-label={t('ln.say')}>
            🔊 <span>{t('ln.hearAgain')}</span>
          </button>
          {state !== 'answer' && <p className="ln-tr-big">{ex.item.tr}</p>}
        </div>
      ) : ex.ask === 'he' || ex.ask === 'hear' ? (
        <p className="ln-tr-big">{ex.item.tr}</p>
      ) : (
        <Prompt item={ex.item} letter={letter || !!read} big={ex.ask === 'look'} />
      )}
      <div className={`ln-opts${he ? ' he-opts' : ''}`}>
        {ex.options.map((o) => {
          const mark = state === 'answer' ? (sel === o.key ? ' sel' : '') : o.key === ex.item.key ? ' right' : sel === o.key ? ' wrong' : '';
          return (
            <button key={o.key} type="button" className={`ln-opt${mark}`} disabled={state !== 'answer'} onClick={() => onPick(o.key)}>
              {he ? (
                <span className="he" lang="he">
                  {o.he}
                </span>
              ) : ex.ask === 'value' ? (
                <span className="num">{o.value}</span>
              ) : ex.ask === 'sound' ? (
                o.sound
              ) : (
                o.tr
              )}
            </button>
          );
        })}
      </div>
    </>
  );
}

/** «Найдите пары»: the Hebrew on one side, the translations on the other; a right pair goes grey, a wrong one shakes */
function Match({ pairs, by, onMiss, onPair, onDone }: { pairs: Item[]; by?: 'sound'; onMiss: () => void; onPair: () => void; onDone: (miss: string[]) => void }) {
  const { t } = useI18n();
  const can = useCanSay();
  const [left] = useState(() => [...pairs].sort(() => Math.random() - 0.5));
  const [right] = useState(() => [...pairs].sort(() => Math.random() - 0.5));
  const [a, setA] = useState<string | null>(null);
  const [b, setB] = useState<string | null>(null);
  const [ok, setOk] = useState<string[]>([]);
  const [bad, setBad] = useState<string[]>([]);
  const miss = useRef(new Set<string>());
  useEffect(() => {
    if (!a || !b) return;
    if (a === b) {
      const all = [...ok, a];
      setOk(all);
      if (all.length === pairs.length) onDone([...miss.current]);
      else onPair();
      setA(null);
      setB(null);
      return;
    }
    setBad([a, b]);
    miss.current.add(a).add(b);
    onMiss();
    const id = setTimeout(() => {
      setBad([]);
      setA(null);
      setB(null);
    }, 450);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [a, b]);
  const cls = (k: string, side: string | null) => `ln-opt${ok.includes(k) ? ' gone' : bad.includes(k) && side === k ? ' wrong shake' : side === k ? ' sel' : ''}`;
  return (
    <>
      <p className="ln-ask">{t(by === 'sound' ? 'ln.q.matchSound' : 'ln.q.match')}</p>
      {can && <p className="ln-hint">{t(pairs.every((p) => /^[\u0590-\u05ff]+$/.test(p.key)) ? 'ln.matchSay' : 'ln.matchSayWord')}</p>}
      <div className="ln-match">
        <div>
          {left.map((x) => (
            <button key={x.key} type="button" className={`${cls(x.key, a)} he-opt`} disabled={ok.includes(x.key)} onClick={() => (setA(x.key), can && sayOf(x) && sayItem(x))}>
              <span className="he" lang="he">
                {x.he}
              </span>
            </button>
          ))}
        </div>
        <div>
          {right.map((x) => (
            <button key={x.key} type="button" className={cls(x.key, b)} disabled={ok.includes(x.key)} onClick={() => setB(x.key)}>
              {by === 'sound' ? x.sound : x.tr}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

/** «Соберите слово» / «Расставьте слова»: tap a tile to put it in the line (right to left), tap it there to take it back */
function Build({ ex, built, state, tries, onBuilt }: { ex: Extract<Exercise, { t: 'build' }>; built: number[]; state: State; tries: number; onBuilt: (b: number[]) => void }) {
  const { t, locale } = useI18n();
  const level = useHebrewLevel();
  const kind = ex.form ? formKind(ex.item) : ex.roles ? 'root' : 'letters';
  // after a wrong try: the tiles that stand in a wrong place are marked; the second hint — the first part is put in place
  const bad = (pos: number) => tries > 0 && state === 'answer' && ex.tiles[built[pos]] !== ex.answer[pos];
  const tile = (k: number) => (
    <>
      <span className="he" lang="he">
        {ex.tiles[k]}
      </span>
      {level === 'none' && !ex.words && !ex.syl && <small>{letterName(ex.tiles[k][0], locale)}</small>}
    </>
  );
  const rootLetters = ex.root ? [...ex.root].join('־') : '';
  return (
    <>
      <p className="ln-ask">{t(ex.verse ? 'ln.q.verse' : ex.syl ? 'ln.q.syl' : ex.words ? 'ln.q.order' : ex.form ? 'ln.q.buildForm' : 'ln.q.build')}</p>
      <p className="ln-tr-big">
        {ex.form ? formGloss(ex.item, ex.form) : ex.item.tr}
        {ex.item.mean && <small className="ln-ref">{ex.item.mean}</small>}
        {ex.verse && (
          <small className="ln-ref">
            {ex.verse.ref}
          </small>
        )}
      </p>
      {ex.root && (
        <p className="ln-hint">
          {t('ln.rootOf')}{' '}
          <span className="he ln-root-tag" lang="he">
            {rootLetters}
          </span>
        </p>
      )}
      {ex.word && (
        <p className="ln-hint">
          {t('ln.verseWord')}{' '}
          <span className="he" lang="he">
            {ex.word.he}
          </span>{' '}
          — {ex.word.tr}
        </p>
      )}
      {/* a verse — no picture: the tiles stay on the screen */}
      {ex.item.img && !ex.verse && (
        <div className="ln-prompt">
          <img src={ex.item.img} alt="" />
        </div>
      )}
      <div className={`ln-line${ex.words ? ' words' : ''}`} dir="rtl" aria-label={t('ln.line')}>
        {built.map((k, pos) => (
          <button
            key={k}
            type="button"
            className={`ln-tile${bad(pos) ? ' bad' : ''}${state === 'right' && ex.roles ? ` part-${ex.roles[pos]}` : ''}`}
            disabled={state !== 'answer'}
            onClick={() => onBuilt(built.filter((x) => x !== k))}
          >
            {tile(k)}
          </button>
        ))}
      </div>
      <div className="ln-bank" dir="rtl">
        {ex.tiles.map((_, k) => (
          <button key={k} type="button" className={`ln-tile${built.includes(k) ? ' used' : ''}`} disabled={state !== 'answer' || built.includes(k)} onClick={() => onBuilt([...built, k])}>
            {tile(k)}
          </button>
        ))}
      </div>
      {state === 'answer' && tries > 0 ? (
        <p className="ln-build-hint" role="status">
          {t('ln.bh.wrong')}{' '}
          {tries === 1
            ? kind === 'pf'
              ? t('ln.bh.pre')
              : kind === 'sf'
                ? t('ln.bh.suf')
                : kind === 'root'
                  ? t('ln.bh.root', { root: rootLetters })
                  : t('ln.bh.letters')
            : <>
                {t('ln.bh.first')}{' '}
                <span className="he" lang="he">
                  {ex.answer[0]}
                </span>
              </>}
        </p>
      ) : state === 'right' && ex.roles ? (
        <BuildParts ex={ex} />
      ) : (
        <small className="ln-hint">{t('ln.rtl')}</small>
      )}
    </>
  );
}

/** a word built right: what its parts are — the prefix and the word, the stem and the ending (and the word of the dictionary), the root */
function BuildParts({ ex }: { ex: Extract<Exercise, { t: 'build' }> }) {
  const { t } = useI18n();
  const f = ex.form;
  if (!f)
    return (
      <p className="ln-build-parts">
        <RootWord he={ex.item.he} root={ex.root ?? ''} legend />
        {t('ln.bh.rootIs')}{' '}
        <span className="he ln-root-tag" lang="he">
          {[...(ex.root ?? '')].join('־')}
        </span>{' '}
        — {t('ln.bh.rootNote')}
      </p>
    );
  const pre = ex.roles?.[0] === 'pre';
  return (
    <p className="ln-build-parts">
      <FormSplit form={f} /> ={' '}
      {pre ? (
        <>
          <b className="he" lang="he">
            {ex.answer.slice(0, -1).join(' + ')}
          </b>{' '}
          {ex.item.tr} +{' '}
          <span className="he" lang="he">
            {f.base}
          </span>{' '}
          «{f.tr.split(/[,;]/)[0]}»
        </>
      ) : (
        <>
          <span className="he" lang="he">
            {f.base}
          </span>{' '}
          «{f.tr.split(/[,;]/)[0]}» +{' '}
          <b className="he" lang="he">
            {ex.answer[1]}
          </b>{' '}
          {ex.item.tr}
        </>
      )}
    </p>
  );
}

function Gap({ ex, sel, state, onPick }: { ex: Extract<Exercise, { t: 'gap' }>; sel: string | null; state: State; onPick: (k: string) => void }) {
  const { t, locale } = useI18n();
  const level = useHebrewLevel();
  return (
    <>
      <p className="ln-ask">{t('ln.q.gap')}</p>
      <p className="ln-tr-big">{ex.item.tr}</p>
      <p className="he ln-he big" lang="he">
        {ex.parts.map((p, k) =>
          k === ex.at ? (
            <span key={k} className="ln-hole">
              {state === 'right' || state === 'wrong' ? ex.parts[ex.at] : sel ?? '  '}
            </span>
          ) : (
            p
          ),
        )}
      </p>
      <div className="ln-opts he-opts four">
        {ex.options.map((o) => {
          const mark = state === 'answer' ? (sel === o ? ' sel' : '') : o === ex.parts[ex.at] ? ' right' : sel === o ? ' wrong' : '';
          return (
            <button key={o} type="button" className={`ln-opt${mark}`} disabled={state !== 'answer'} onClick={() => onPick(o)}>
              <span className="he" lang="he">
                {o}
              </span>
              {level === 'none' && <small>{letterName(o[0], locale)}</small>}
            </button>
          );
        })}
      </div>
    </>
  );
}

function Root({ ex, sel, state, onPick }: { ex: Extract<Exercise, { t: 'root' }>; sel: string | null; state: State; onPick: (k: string) => void }) {
  const { t } = useI18n();
  return (
    <>
      <p className="ln-ask">{t('ln.q.root')}</p>
      <Prompt item={ex.item} letter={false} />
      <p className="ln-intro-tr">{ex.item.tr}</p>
      <div className="ln-opts he-opts">
        {ex.options.map((o) => {
          const mark = state === 'answer' ? (sel === o ? ' sel' : '') : o === ex.item.root ? ' right' : sel === o ? ' wrong' : '';
          return (
            <button key={o} type="button" className={`ln-opt${mark}`} disabled={state !== 'answer'} onClick={() => onPick(o)}>
              <span className="he" lang="he">
                {o}
              </span>
            </button>
          );
        })}
      </div>
    </>
  );
}

/**
 * A word as a construction (владелец, 16.12.2026: «корень — жирно чёрным, все изменения цветные: огласовки, приставки,
 * окончания»): the root's letters bold black; the vowel points, the letters before the root, after it and between its
 * letters — each in its colour. The root not seen in the word (לָלֶכֶת) — the word plain. `legend` — what the colours are.
 */
function RootWord({ he, root, legend }: { he: string; root: string; legend?: boolean }) {
  const { t } = useI18n();
  const cs = clusters(he);
  const roles = root ? rootRoles(cs, root) : undefined;
  if (!roles)
    return (
      <span className="he" lang="he">
        {he}
      </span>
    );
  const first = roles.indexOf('root');
  const last = roles.lastIndexOf('root');
  const kinds = cs.map((_, k) => (roles[k] === 'root' ? 'root' : k < first ? 'pre' : k > last ? 'suf' : 'mid'));
  const used = new Set<string>(kinds);
  const word = (
    <span className="rw he" lang="he" dir="rtl">
      {cs.map((c, k) => {
        // the shin / sin dot belongs to the letter; the vowel points and the dagesh — a change, in colour
        const dots = c.slice(1).replace(/[^\u05C1\u05C2]/g, '');
        const marks = c.slice(1).replace(/[\u05C1\u05C2]/g, '');
        if (marks) used.add('v');
        return (
          <span key={k} className="rw-c">
            <span className={`rw-${kinds[k]}`}>{c[0] + dots}</span>
            {marks && <span className="rw-v">{marks}</span>}
          </span>
        );
      })}
    </span>
  );
  if (!legend) return word;
  return (
    <span className="rw-box">
      {word}
      <span className="rw-legend">
        {(['root', 'v', 'pre', 'mid', 'suf'] as const)
          .filter((k) => used.has(k))
          .map((k) => (
            <span key={k} className={`rw-key rw-k-${k}`}>
              {t(`ln.rw.${k}`)}
            </span>
          ))}
      </span>
    </span>
  );
}

/**
 * «Соберите все слова с корнем …»: tap the words; a wrong try — the words of another root among the chosen ones red, a hint;
 * after the answer — every word as a construction, with its translation.
 */
function Family({ ex, picked, state, tries, onPick }: { ex: Extract<Exercise, { t: 'family' }>; picked: number[]; state: State; tries: number; onPick: (b: number[]) => void }) {
  const { t } = useI18n();
  const rootLetters = [...ex.root].join('־');
  const wrongPicked = picked.some((k) => !ex.right.includes(ex.options[k].key));
  return (
    <>
      <p className="ln-ask">{t('ln.q.family')}</p>
      <p className="ln-fam-root he" lang="he">
        {rootLetters}
      </p>
      <div className="ln-fam">
        {ex.options.map((o, k) => {
          const on = picked.includes(k);
          const right = ex.right.includes(o.key);
          const mark =
            state === 'answer'
              ? on ? (tries > 0 && !right ? ' wrong shake' : ' sel') : ''
              : right ? (on ? ' right' : ' missed') : on ? ' wrong' : '';
          return (
            <button
              key={o.key}
              type="button"
              className={`ln-opt ln-fam-w${mark}`}
              disabled={state !== 'answer'}
              aria-pressed={on}
              onClick={() => onPick(on ? picked.filter((x) => x !== k) : [...picked, k])}
            >
              {state === 'answer' ? (
                <span className="he" lang="he">
                  {o.he}
                </span>
              ) : (
                <>
                  {right ? <RootWord he={o.he} root={ex.root} /> : <span className="he" lang="he">{o.he}</span>}
                  <small>{o.tr}</small>
                </>
              )}
            </button>
          );
        })}
      </div>
      {state === 'answer' && tries > 0 ? (
        <p className="ln-build-hint" role="status">
          {wrongPicked ? t('ln.fam.other') : t('ln.fam.more')} {tries > 1 && t('ln.fam.look', { root: rootLetters })}
        </p>
      ) : (
        state === 'answer' && <small className="ln-hint">{t('ln.fam.hint')}</small>
      )}
    </>
  );
}

/** a form with its prefix letters lit: «וּבַ|יּוֹם» — the first `pre` letters (with their points) gold; an ending — the last `suf` */
function FormSplit({ form }: { form: PForm }) {
  // letters with their points; a space or maqaf between two words («אַל תִּירָא») stays, and is not counted as a letter
  const parts = form.he.match(/[א-ת][֑-ׇ]*|[^א-ת֑-ׇ]+/g) ?? [form.he];
  const letters = parts.filter((p) => /^[א-ת]/.test(p)).length;
  const end = letters - (form.suf ?? 0);
  let n = 0;
  const kind = parts.map((p) => (/^[א-ת]/.test(p) ? (n++ < form.pre ? 'pre' : n > end ? 'suf' : 'mid') : n < form.pre ? 'pre' : 'mid'));
  return (
    <span className="he ln-form" lang="he">
      {parts.map((p, i) => (kind[i] === 'mid' ? p : <b key={i}>{p}</b>))}
    </span>
  );
}

/** what a form is: a prefix + the word, the word + an ending, or — a verb — the verb and who and when */
const formGloss = (item: Item, f: PForm) => {
  const k = formKind(item);
  return k === 'pp' ? f.gl ?? f.tr : k === 'bn' || k === 'bf' || k === 'im' ? f.tr.split(/[,;]/)[0] : k === 'vb' ? `${f.tr.split(/[,;]/)[0]}: ${item.tr}` : k === 'sf' ? `${f.tr} + ${item.tr}` : `${item.tr} + ${f.tr}`;
};

/** the texts of a step of «Формы»: a new item, the questions, the answer under a wrong one */
const FORM_TEXT: Record<FormKind, { new: MessageKey; means: MessageKey; base: MessageKey; find: MessageKey; findIs: MessageKey }> = {
  pf: { new: 'ln.newPrefix', means: 'ln.q.prefixMeans', base: 'ln.q.baseOf', find: 'ln.q.findPrefix', findIs: 'ln.findPrefixIs' },
  sf: { new: 'ln.newSuffix', means: 'ln.q.suffixMeans', base: 'ln.q.baseOfSuffix', find: 'ln.q.findSuffix', findIs: 'ln.findSuffixIs' },
  vb: { new: 'ln.newVerb', means: 'ln.q.verbMeans', base: 'ln.q.baseOfVerb', find: 'ln.q.findVerb', findIs: 'ln.findVerbIs' },
  pp: { new: 'ln.newPrep', means: 'ln.q.prepMeans', base: 'ln.q.baseOfPrep', find: 'ln.q.findPrep', findIs: 'ln.findPrepIs' },
  bn: { new: 'ln.newBinyan', means: 'ln.q.binyanMeans', base: 'ln.q.baseOfVerb', find: 'ln.q.findBinyan', findIs: 'ln.findBinyanIs' },
  bf: { new: 'ln.newBinyan', means: 'ln.q.binyanMeans', base: 'ln.q.baseOfVerb', find: 'ln.q.findBinyan', findIs: 'ln.findBinyanIs' },
  im: { new: 'ln.newImper', means: 'ln.q.imperMeans', base: 'ln.q.baseOfVerb', find: 'ln.q.findImper', findIs: 'ln.findImperIs' },
};

/** «Формы»: a new prefix — the letter, what it means, the note, and real forms from the Prophets and Writings */
function FormIntro({ item }: { item: Item }) {
  const { t } = useI18n();
  const kind = formKind(item);
  const verb = kind === 'vb' || kind === 'bn' || kind === 'bf' || kind === 'im';
  // a preposition: all its forms — «לִי мне, לְךָ тебе, לוֹ ему…»
  if (kind === 'pp')
    return (
      <>
        <p className="ln-ask">
          <span className="ln-new">{t(FORM_TEXT.pp.new)}</span>
        </p>
        <div className="ln-prompt">
          <span className="he ln-he big" lang="he">
            {item.he}
          </span>
        </div>
        <p className="ln-intro-tr">{item.tr}</p>
        {item.note && <p className="ln-hint">{item.note}</p>}
        <ul className="ln-form-ex ln-pp" dir="rtl">
          {item.forms?.map((f) => (
            <li key={f.he}>
              <FormSplit form={f} /> <small>{f.gl}</small>
            </li>
          ))}
        </ul>
      </>
    );
  return (
    <>
      <p className="ln-ask">
        <span className="ln-new">{t(FORM_TEXT[formKind(item)].new)}</span>
      </p>
      <div className="ln-prompt">
        <span className="he ln-he big" lang="he">
          {item.he}
        </span>
      </div>
      <p className="ln-intro-tr">{item.tr}</p>
      {item.note && <p className="ln-hint">{item.note}</p>}
      {item.forms && (
        <ul className="ln-form-ex">
          {item.forms.slice(0, 3).map((f) => (
            <li key={f.he}>
              {verb ? (
                // от инфинитива — к форме: לֵאמֹר ← יֹאמַר (справа налево)
                <span dir="rtl" className="ln-form-eq">
                  <span className="he" lang="he">
                    {f.base}
                  </span>{' '}
                  ←{' '}
                  <FormSplit form={f} />
                </span>
              ) : (
                <span dir="rtl" className="ln-form-eq">
                  <FormSplit form={f} /> ={' '}
                  <span className="he" lang="he">
                    {(kind === 'sf') ? f.base : item.he}
                  </span>{' '}
                  +{' '}
                  <span className="he" lang="he">
                    {(kind === 'sf') ? item.he : f.base}
                  </span>
                </span>
              )}{' '}
              <small>({formGloss(item, f)})</small>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

/**
 * «Найди в стихе»: the verse as it stands, each word a button. The word of the lesson (in the form the verse has) — or, in «Формы»,
 * a word with this prefix. After the answer the right word(s) light up.
 */
function Find({ ex, sel, state, onPick }: { ex: Extract<Exercise, { t: 'find' }>; sel: string | null; state: State; onPick: (k: string) => void }) {
  const { t } = useI18n();
  return (
    <>
      <p className="ln-ask">
        {ex.prefix ? (
          <>
            {t(FORM_TEXT[formKind(ex.item)].find)}{' '}
            <span className="he" lang="he">
              {ex.item.he}
            </span>{' '}
            — {ex.item.tr}
          </>
        ) : (
          <>
            {t('ln.q.findWord')}{' '}
            <span className="he" lang="he">
              {ex.item.he}
            </span>
            ?
          </>
        )}
      </p>
      {!ex.prefix && <p className="ln-intro-tr">{ex.item.tr}</p>}
      <div className="ln-find he" lang="he" dir="rtl">
        {ex.verse.words.map((w, i) => {
          const k = String(i);
          const mark = state === 'answer' ? (sel === k ? ' sel' : '') : ex.right.includes(i) ? ' right' : sel === k ? ' wrong' : '';
          return (
            <button key={i} type="button" className={`ln-fw${mark}`} disabled={state !== 'answer'} onClick={() => onPick(k)}>
              {w}
            </button>
          );
        })}
      </div>
      <p className="ln-find-tr">
        {ex.verse.tr} <small>({ex.verse.ref})</small>
      </p>
    </>
  );
}

/** «Формы»: a real form — what its prefix means */
function PrefixQ({ ex, sel, state, onPick }: { ex: Extract<Exercise, { t: 'prefix' }>; sel: string | null; state: State; onPick: (k: string) => void }) {
  const { t } = useI18n();
  return (
    <>
      <p className="ln-ask">{t(FORM_TEXT[formKind(ex.item)].means)}</p>
      <div className="ln-prompt">
        {state === 'answer' ? (
          <span className="he ln-he big" lang="he">
            {ex.form.he}
          </span>
        ) : (
          <span className="ln-he big">
            <FormSplit form={ex.form} />
          </span>
        )}
      </div>
      <div className="ln-opts">
        {ex.options.map((o) => {
          const mark = state === 'answer' ? (sel === o.key ? ' sel' : '') : o.key === (ex.answer ?? ex.item.key) ? ' right' : sel === o.key ? ' wrong' : '';
          return (
            <button key={o.key} type="button" className={`ln-opt${mark}`} disabled={state !== 'answer'} onClick={() => onPick(o.key)}>
              {/* a binyan — its Hebrew name above what it means */}
              {formKind(ex.item) === 'bn' || formKind(ex.item) === 'bf' ? (
                <>
                  <span className="he" lang="he">
                    {o.he}
                  </span>
                  <small className="ln-opt-sub">{o.tr}</small>
                </>
              ) : (
                o.tr
              )}
            </button>
          );
        })}
      </div>
    </>
  );
}

/** «Формы»: a real form — the word without its prefix (the base and its translation) */
function BaseQ({ ex, sel, state, onPick }: { ex: Extract<Exercise, { t: 'base' }>; sel: string | null; state: State; onPick: (k: string) => void }) {
  const { t } = useI18n();
  return (
    <>
      <p className="ln-ask">{t(FORM_TEXT[formKind(ex.item)].base)}</p>
      <div className="ln-prompt">
        <span className="he ln-he big" lang="he">
          {ex.form.he}
        </span>
      </div>
      <div className="ln-opts he-opts">
        {ex.options.map((o) => {
          const mark = state === 'answer' ? (sel === o.n ? ' sel' : '') : o.n === ex.form.n ? ' right' : sel === o.n ? ' wrong' : '';
          return (
            <button key={o.n} type="button" className={`ln-opt${mark}`} disabled={state !== 'answer'} onClick={() => onPick(o.n)}>
              <span className="he" lang="he">
                {o.base}
              </span>
              <small className="ln-opt-sub">{o.tr}</small>
            </button>
          );
        })}
      </div>
    </>
  );
}

/**
 * the «Шорашим» tab: «Шореш-Лаб» in an <iframe> as tall as the screen under the top bar and the tabs (its own scroll inside).
 * Its coins are the site's Pelecoin (owner, 16.12.2026: «переделай на наши Пелекоины»): the app posts {shoresh: 'earn', id}
 * (a lesson of its course, a passed exam, a game of the day — `sh:…`), this page gives +3 by the site's rules (each id once) and
 * counts a day of study; it sends the balance and the game switch back ({shoresh: 'coins'}). Nothing there costs coins.
 * «На весь экран» — the same iframe over the page (not a new tab: there the app would have no Pelecoin).
 */
/** places of «Шорашим» a link can open (`#/lashon/roots/<место>`): its sections and its games */
const SH_MODES = ['tutorial', 'practice', 'exam', 'roots100', 'games', 'dictionary'];
const SH_GAMES = ['sniper', 'odd', 'alchemist', 'snake'];

function ShoreshLab({ start }: { start?: string }) {
  const { t, locale, ui } = useI18n();
  // Russian, English, German (scripts/shoresh-i18n.ts writes en/, de/); Ukrainian sees Russian, Hebrew — English, as the rest of the content
  const at = start && SH_GAMES.includes(start) ? `?game=${start}` : start && SH_MODES.includes(start) ? `?mode=${start}` : '';
  const src = `/shoresh/${locale === 'ru' ? '' : `${locale}/`}index.html${at}`;
  // «Поделиться» from inside the app (owner, 17.12.2026: «на весь экран невозможно поделиться — кнопки везде»): it asks, the site's menu opens
  const [ask, setAsk] = useState(0);
  const frame = useRef<HTMLIFrameElement>(null);
  const [full, setFull] = useState(false);
  // the snake asks for the whole screen while it plays ({shoresh: 'full'}); then back to what it was
  const [play, setPlay] = useState(false);
  const wasFull = useRef(false);
  const playing = useRef(false);
  const fullNow = useRef(false);
  fullNow.current = full;
  const coins = useBalance();
  const game = useGame();
  useEffect(() => {
    const fit = () => {
      const el = frame.current;
      if (el) el.style.height = full ? '' : `${Math.max(480, window.innerHeight - 130)}px`;
    };
    fit();
    addEventListener('resize', fit);
    return () => removeEventListener('resize', fit);
  }, [full]);
  useEffect(() => {
    if (!full) return;
    const html = document.documentElement;
    html.classList.add('ln-roots-on');
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setFull(false);
    addEventListener('keydown', esc);
    return () => {
      html.classList.remove('ln-roots-on');
      removeEventListener('keydown', esc);
    };
  }, [full]);
  // the balance and the switch — to the app, now and whenever it (re)loads
  const send = () => frame.current?.contentWindow?.postMessage({ shoresh: 'coins', balance: coins, on: game }, location.origin);
  useEffect(send, [coins, game]);
  // full screen: the app leaves room for the ✕ at its top right
  const sendFrame = () => frame.current?.contentWindow?.postMessage({ shoresh: 'frame', full }, location.origin);
  useEffect(sendFrame, [full]);
  useEffect(() => {
    const on = (e: MessageEvent) => {
      if (e.origin !== location.origin || e.source !== frame.current?.contentWindow) return;
      const d = e.data as { shoresh?: string; id?: unknown; on?: unknown };
      if (d?.shoresh === 'full') {
        const on = d.on === true;
        if (on === playing.current) return;
        playing.current = on;
        if (on) wasFull.current = fullNow.current;
        setFull(on ? true : wasFull.current);
        setPlay(on);
        return;
      }
      // where the app is now — the address follows (no reload: replaceState fires no hashchange), so «Поделиться» links right there
      if (d?.shoresh === 'where' || d?.shoresh === 'share') {
        const p = (d as { place?: unknown }).place;
        if (typeof p === 'string' && [...SH_MODES, ...SH_GAMES].includes(p) && /^#\/lashon\/(roots|snake)/.test(location.hash)) {
          const next = p === 'tutorial' ? '#/lashon/roots' : `#/lashon/roots/${p}`;
          if (location.hash !== next) history.replaceState(history.state, '', next);
        }
        if (d.shoresh === 'share') setAsk((n) => n + 1);
        return;
      }
      if (d?.shoresh !== 'earn' || typeof d.id !== 'string' || !/^sh:[a-z0-9:-]{1,40}$/.test(d.id)) return;
      markStudied();
      earn('answer', d.id);
    };
    addEventListener('message', on);
    return () => removeEventListener('message', on);
  }, []);
  return (
    <section className={`ln-track ln-roots${full ? ' full' : ''}`}>
      <p className="ln-roots-lead">
        {t('ln.roots.lead')}
        {ui !== locale && <> {t('ln.roots.ruOnly')}</>}{' '}
        <button type="button" className="ln-roots-open" onClick={() => setFull(true)}>
          {t('ln.roots.open')}
        </button>
      </p>
      {full && !play && (
        <button type="button" className="ln-roots-close" onClick={() => setFull(false)} aria-label={t('ln.roots.close')}>
          ✕
        </button>
      )}
      <div className={`ln-roots-share${full ? (play ? ' play' : ' full') : ''}`}>
        <ShareButton ask={ask} bare />
      </div>
      <iframe ref={frame} key={src} className="ln-roots-frame" src={src} title={t('ln.tab.roots')} onLoad={() => (send(), sendFrame())} />
    </section>
  );
}
