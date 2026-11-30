import { useEffect, useMemo, useRef, useState } from 'react';
import { writeCourse } from '../core/lashonStore';
import torahCore from '../lashon/torah-core.json';
import { isDivineName, speakHe, useHeVoice } from '../core/heSpeech';
import { AddCourse } from './AddCourse';
import { Sheet } from './ui';
import { useI18n } from '../i18n';
import type { MessageKey } from '../i18n/locales/ru';
import { TopBar } from './TopBar';
import { Colophon } from './Colophon';
import { LESSONS, PARSHIOT, type ParshaId } from '../lessons';
import { useMode } from '../core/mode';
import { useHebrewLevel } from '../core/hebrewLevel';
import { useHabit } from '../core/habit';
import { canVibe, celebrate, feedback, setSound as saveSound, setVibe as saveVibe, soundOn, vibeOn } from '../core/fx';
import { memoImages } from '../core/memo';
import { FINALS, letterName } from '../core/letterNames';
import { answerWord, torahWords, useStars } from '../core/torahWords';
import { readKind, readWordUnits, ruleUnits, syllableUnits, syllables, vowelUnits } from '../core/lashonRead';
import { type Dict, dueWords, exampleOf, inDeck, todaysReview, loadDict, loadExamples, markKnown, markLearn, readWordStore, reviewFromCourse, useWordStore, type WordLang } from '../core/words';
import { NoTanakh } from './NoTanakh';
import { formUnits, isBinyan, isPrep, isSuffix, isVerb, loadForms, prepOf, type PForm } from '../core/lashonForms';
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
  torahCoreUnits,
  CORE_UNIT,
  itemsOf,
  withHearing,
  KEPT_DAYS,
  KEPT_MAX,
  KEPT_XP,
  WARM_MAX,
  migrateUnitKeys,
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
  SPACING,
  dayNo,
  core,
} from '../core/lashon';

type T = ReturnType<typeof useI18n>['t'];
/** the lessons of a unit done: a bar */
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
export function LashonPage() {
  const { t, locale } = useI18n();
  const adults = useMode() === 'adults';
  const store = useCourse();
  const habit = useHabit();
  const voice = useHeVoice();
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
  const parshaUnits = useMemo(() => (adults ? [] : torahUnits(torahWords(LESSONS, locale, memoImages), verses)), [adults, locale, verses]);
  // children: «Основа» — the most frequent words of the Torah first (src/lashon/torah-core.json); the portions' words after it
  const [core, setCore] = useState<Unit[]>([]);
  const torah = useMemo(() => [...core, ...parshaUnits], [core, parshaUnits]);
  const [tanakh, setTanakh] = useState<Unit[] | null>(adults ? null : []);
  // «Читаем слова» — the frequent words of Tanakh read by syllables (both modes)
  const [readWords, setReadWords] = useState<Unit[]>([]);
  const [wordDict, setWordDict] = useState<Dict | null>(null);
  // «Прочитай сам» — open in place of the path
  const [reading, setReading] = useState(false);
  useEffect(() => {
    let live = true;
    const lang = (locale === 'en' || locale === 'de' ? locale : 'ru') as WordLang;
    loadDict(lang).then((d) => {
      if (!live) return;
      setReadWords([...readWordUnits(d, locale), ...ruleUnits(d, locale)]);
      setWordDict(d);
    });
    if (adults)
      // the words and their example verses (for «Составьте стих»); the first 500 — with how they are read
      Promise.all([loadDict(lang), loadExamples(lang)]).then(([d, ex]) => live && setTanakh(tanakhUnits(d, (id) => verseOf(exampleOf(ex, id), lang, VERSE_FIND_MAX), locale)));
    else
      Promise.all([loadDict(lang), loadExamples(lang)]).then(([d, ex]) => live && setCore(torahCoreUnits(d, torahCore.ids, (id) => verseOf(exampleOf(ex, id), lang, VERSE_FIND_MAX), locale)));
    return () => {
      live = false;
    };
  }, [adults, locale]);
  const vowels = useMemo(() => vowelUnits(locale), [locale]);
  const syls = useMemo(() => syllableUnits(locale), [locale]);
  // «Чтение»: the vowel points, the syllables, the words read by syllables — not for a player who reads Hebrew
  const read = useMemo(() => (reads ? [] : [...vowels, ...syls, ...readWords]), [reads, vowels, syls, readWords]);
  const words = adults ? tanakh ?? [] : torah;
  // «Формы» → «Приставки»: real forms of the Prophets and Writings (public/lashon/forms.json, loaded apart)
  const [forms, setForms] = useState<Unit[]>([]);
  useEffect(() => {
    let live = true;
    loadForms().then((d) => live && d && setForms(formUnits(d, locale)));
    return () => {
      live = false;
    };
  }, [locale]);
  const units = useMemo(() => [...abc, ...read, ...forms, ...words], [abc, read, forms, words]);
  // the reviews of the levels kept under their old numbers (`t-12`) — once, to the level's own key
  useEffect(() => {
    if (!tanakh?.length) return;
    const s = readCourse();
    if (migrateUnitKeys(tanakh, s)) writeCourse(s);
  }, [tanakh]);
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
  // «Формы» — only the same step (prefixes, endings, the verb, prepositions): a verb form among the meanings of prepositions is no question
  const step = (u: Unit) => u.id.replace(/-\d+$/, '');
  const trackItems = (u: Unit) => (u.track === 'abc' ? abc : u.track === 'read' ? read.filter((x) => readKind(x) === readKind(u)) : u.track === 'forms' ? forms.filter((x) => step(x) === step(u)) : words).flatMap((x) => x.items);
  const start = (unit: Unit) => {
    const part = nextPart(unit, store, knownOf(unit));
    const except = part.length ? part : unit.items;
    const all = trackItems(unit);
    // adults' words: the cards «Мои слова» says are due today come first — one memory for a word, not two (owner, 30.11.2026);
    // then the course's own: missed lately, not seen longest. As many as are due — 2 at least, `WARM_MAX` at most
    const byKey = new Map(all.map((x) => [x.key, x]));
    const deckDue = adults && unit.track === 'words' ? todaysReview(deck, dueWords(deck)).ids.map((id) => byKey.get(id)).filter((x): x is Item => !!x && !except.includes(x)) : [];
    const warm = [...deckDue, ...dueItems(all, store, WARM_MAX, [...except, ...deckDue])].slice(0, WARM_MAX);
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
          : readKind(u) === 'rl'
            ? t(`ln.rl${u.n as 1 | 2 | 3 | 4 | 5}`)
            : t('ln.rwUnit', { n: u.n })
      : u.track === 'forms'
      ? u.id.startsWith('pp-')
        ? t('ln.ppUnit', { p: prepOf(u) })
        : u.items.map((x) => x.he).join(' · ')
      : u.track === 'abc'
      ? `${u.items[0].he}–${u.items.filter((x) => !FINALS[x.key]).at(-1)!.he}${u.items.some((x) => FINALS[x.key]) ? ' · ךםןףץ' : ''}`
      : u.id.startsWith('tc-')
        ? t('ln.coreUnit', { n: u.n, a: (u.n - 1) * CORE_UNIT + 1, b: (u.n - 1) * CORE_UNIT + u.items.length })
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
  const sym = (u: Unit) => (u.track === 'abc' || u.track === 'forms' || (u.track === 'read' && readKind(u) !== 'rw' && readKind(u) !== 'rl') ? u.items[0].he : [...u.items.flatMap((x) => x.he.split(' '))].sort((a, b) => a.length - b.length)[0]);
  /** a long path in blocks of 10 units, folded; the block with the unit to go on with is open */
  // the unit being learnt: the last one begun and not finished, else the first to go on with — only its block is unfolded
  const active = (() => {
    const begun = words.filter((u) => progressOf(u, store, knownOf(u)) > 0 && !isDone(u, store, knownOf(u))).at(-1);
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
  /** the way of a part — a staircase from the bottom up (owner, 28.11.2026: «не кружочками-тропинкой, а снизу вверх ступеньками»):
   *  the first unit is the lowest step; the reading order of the list stays the same */
  const path = (list: Unit[], all: Unit[] = list) => (
    <ol className="ln-path">
      {list.map((u, k) => {
        const i = units.indexOf(u);
        const open = isOpen(units, i, store, knownOf(u));
        const p = progressOf(u, store, knownOf(u));
        const full = isDone(u, store, knownOf(u));
        const cur = open && !full && nextUnit(all, store, knownOf(u)) === u;
        const met = metOutside(u);
        return (
          <li key={u.id} className={`ln-node${cur ? ' cur' : ''}${full ? ' full' : ''}${open ? '' : ' locked'}`} style={{ ['--k' as string]: k, ['--n' as string]: Math.max(1, list.length - 1) }}>
            <button type="button" className="ln-dot" disabled={!open} onClick={() => start(u)} aria-label={`${unitTitle(u)} · ${stepLabel(u)}`}>
              <span className={`he${u.track === 'abc' || u.track === 'forms' || (u.track === 'read' && readKind(u) !== 'rw' && readKind(u) !== 'rl') ? '' : ' w'}`} lang="he" data-len={Math.min(6, sym(u).length)}>
                {sym(u)}
              </span>
              {full && <i className="ln-crown">✓</i>}
            </button>
            {cur && <span className="ln-go">{t(p > 0 ? 'ln.continue' : 'ln.start')}</span>}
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
          <p className="ws-lead">{t(adults ? (reads ? 'ln.leadAdultsReads' : 'ln.leadAdults') : reads ? 'ln.leadReads' : 'ln.lead')}</p>
          {voice && <p className="ln-voice-note">{t('ln.voiceNote')}</p>}
          <AddCourse course="lashon" />
        </header>

        <section className="ln-stats" aria-label={t('ln.statsLbl')}>
          <span className="ln-stat">
            <b>{adults ? '' : '🔥 '}{habit.streak}</b>
            <small>{t('ln.streak')}</small>
          </span>
          <span className="ln-stat ln-goal">
            <b>{today >= GOAL ? t('ln.goalDone') : t('ln.goal', { xp: today, goal: GOAL })}</b>
            <span className="tk-words-bar" role="img" aria-label={`${Math.min(100, Math.round((100 * today) / GOAL))}%`}>
              <span style={{ width: `${Math.min(100, (100 * today) / GOAL)}%` }} />
            </span>
          </span>
          <span className="ln-stat">
            <b>{adults ? '' : '⚡ '}{xpTotal(store)}</b>
            <small>{t('ln.total')}</small>
          </span>
        </section>

        {!reads && (
          <section className="ln-track">
            <h2 className="tw-h2">
              {t('ln.abc')} <small>{t('ln.abcSub')}</small>
            </h2>
            {weak(abc)}
            {path(abc)}
          </section>
        )}

        {!reads && (
          <section className="ln-track">
            <h2 className="tw-h2">
              {t('ln.read')} <small>{t('ln.readSub')}</small>
            </h2>
            {(['nk', 'sy', 'rw', 'rl'] as const).map((k) => {
              const list = read.filter((u) => readKind(u) === k);
              return list.length ? (
                <div key={k} className="ln-stage">
                  <h3>
                    {t(`ln.${k}H`)} <small>{t(`ln.${k}Sub`)}</small>
                  </h3>
                  {/* «Трудные» — of one kind: the signs, the syllables or the words */}
                  {weak(list)}
                  {path(list)}
                </div>
              ) : null;
            })}
          </section>
        )}

        {forms.length > 0 && (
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
            ].map(([id, h, sub]) => {
              const list = forms.filter((u) => u.id.startsWith(id));
              return list.length ? (
                <div className="ln-stage" key={id}>
                  <h3>
                    {h} <small>{sub}</small>
                  </h3>
                  {weak(list)}
                  {path(list)}
                </div>
              ) : null;
            })}
          </section>
        )}

        {adults && wordDict && (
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
                : !adults && core.length
                  ? (
                      <>
                        <div className="ln-stage">
                          <h3>
                            {t('ln.coreH')} <small>{t('ln.coreSub', { n: core.reduce((k, u) => k + u.items.length, 0) })}</small>
                          </h3>
                          {blocks(core)}
                        </div>
                        <div className="ln-stage">
                          <h3>
                            {t('ln.parshaH')} <small>{t('ln.parshaSub')}</small>
                          </h3>
                          {blocks(parshaUnits)}
                        </div>
                      </>
                    )
                  : blocks(words)}
            </>
          ) : (
            <p className="ln-group">{t('ln.loading')}</p>
          )}
        </section>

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
        {dict && <Dictionary unit={dict.unit} mark={dict.mark} met={(k) => !!store.s[k]} />}
      </Sheet>
      {run && <Lesson key={`${run.unit.id}-${run.part?.[0]?.key}-${run.exam}`} unit={run.unit} part={run.part} hard={run.hard} exam={run.exam} warm={run.warm} known={knownOf(run.unit)} adults={adults} onClose={() => setRun(null)} />}
    </>
  );
}

type State = 'answer' | 'right' | 'wrong';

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
function Dictionary({ unit, mark, met }: { unit: Unit; mark?: string; met: (key: string) => boolean }) {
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
                  <i className="ln-dict-met" title={t('ln.dictMet')}>
                    ✓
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
  const voice = useHeVoice();
  const [queue, setQueue] = useState<Exercise[]>(() => {
    const exs = exam ? makeExam(unit, newItems(unit, readCourse(), known)) : makeLesson(unit, part, hard, warm);
    // the voice may come a moment later than the lesson — checked once more below
    return voice ? withHearing(exs, unit) : exs;
  });
  // the voices arrived after the first render: turn the questions of the rest of the lesson into hearing ones
  const heard = useRef(voice);
  useEffect(() => {
    if (!voice || heard.current) return;
    heard.current = true;
    setQueue((q) => [...q.slice(0, i + 1), ...withHearing(q.slice(i + 1), unit)]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [voice]);
  /** answered right at least once in this lesson (also on the second try): only these become «met» */
  // a word of grammar without a verse to find it in has no question at all — met by being shown
  const gotRight = useRef(new Set<string>((part ?? []).filter((x) => x.fn && !itemsOf(queue).some((y) => y.key === x.key)).map((x) => x.key)));
  /** «Запомнилось надолго»: answered right at once, though last answered right a week ago or more — points for what stayed */
  const atStart = useRef(readCourse());
  const kept = useRef(new Set<string>());
  /** the first answer for each letter / word — remembered after the lesson (spacing, «Трудные»); the missed — shown at the end */
  const answers = useRef<Answers>({});
  const missed = useRef<Item[]>([]);
  const [failed, setFailed] = useState(false);
  const [i, setI] = useState(0);
  const [state, setState] = useState<State>('answer');
  const [sel, setSel] = useState<string | null>(null);
  const [built, setBuilt] = useState<number[]>([]);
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
  const next = () => {
    setState('answer');
    setRequeued(false);
    setSel(null);
    setBuilt([]);
    setNearly(false);
    if (exam && mistakes > EXAM_LIVES) setFailed(true);
    else if (i + 1 < queue.length) setI(i + 1);
    else if (exam) {
      const before = xpToday(readCourse());
      passExam(unit, answers.current);
      // adults: the words of a unit passed at once — «Знаю» in «Мои слова» (the review there confirms them)
      let added = 0;
      let reviewed = 0;
      if (adults && unit.track === 'words') {
        const s = readWordStore();
        // the words already in «Мои слова» — the exam's answers are their review
        reviewed = reviewFromCourse(answers.current, s);
        // «Знаю» — only the words the exam asked and that were answered right at once (not the whole level)
        for (const it of itemsOf(queue)) if (answers.current[it.key] && !inDeck(s, it.key)) (markKnown(it.key), added++);
      }
      setDone({ xp: XP_EXAM, added, reviewed, goal: before < GOAL && before + XP_EXAM >= GOAL });
    } else {
      const xp = (mistakes ? XP : XP_PERFECT) + KEPT_XP * Math.min(KEPT_MAX, kept.current.size);
      const before = xpToday(readCourse());
      finishLesson(unit, part, xp, answers.current, gotRight.current);
      // adults: the new words of the lesson go to «Мои слова» — the review there counts for the certificate
      let added = 0;
      let reviewed = 0;
      if (adults && unit.track === 'words') {
        const s = readWordStore();
        // the words already in «Мои слова» (reviews, «Повторим», «Трудные») — the lesson's answers are their review
        reviewed = reviewFromCourse(answers.current, s);
        if (part) for (const it of part) if (gotRight.current.has(it.key) && !inDeck(s, it.key)) (markLearn(it.key), added++);
      }
      setDone({ xp, added, reviewed, goal: before < GOAL && before + xp >= GOAL });
    }
  };
  // «Найдите пары»: a pair found without a slip is a right answer too — else the word comes back in «Повторим» at once
  const pairsAnswered = (pairs: Item[], miss: string[]) => {
    if (retried.current.has(ex)) return;
    for (const it of pairs) {
      if (!miss.includes(it.key)) gotRight.current.add(it.key);
      if (it.key in answers.current) continue;
      answers.current[it.key] = !miss.includes(it.key);
      if (miss.includes(it.key)) missed.current.push(it);
    }
  };
  const answer = (right: boolean) => {
    setState(right ? 'right' : 'wrong');
    const run = right ? combo + 1 : 0;
    setCombo(run);
    // every 5 in a row — a fanfare and a little confetti
    if (run && run % 5 === 0) {
      feedback('combo');
      celebrate('small', adults);
    } else feedback(right ? 'right' : 'wrong', run);
    {
      const it = ex.t === 'build' ? (ex.verse ? ex.word : ex.item) : ex.t === 'intro' || ex.t === 'match' ? undefined : ex.item;
      if (right && it) gotRight.current.add(it.key);
    }
    if (!retried.current.has(ex)) {
      asked.current++;
      if (right) setFirstTry((n) => n + 1);
      // the item asked: a verse — its word of the lesson (a verse without one is not a word to remember)
      const it = ex.t === 'build' ? (ex.verse ? ex.word : ex.item) : ex.t === 'intro' || ex.t === 'match' ? undefined : ex.item;
      if (it && !(it.key in answers.current)) {
        const last = Number(atStart.current.s[it.key]) || 0;
        if (right && last > 1 && dayNo() - last >= KEPT_DAYS) kept.current.add(it.key);
        answers.current[it.key] = right;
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
    if (!adults && unit.track === 'words' && ex.t === 'pick' && !/^\d+$/.test(ex.item.key)) answerWord(ex.item.key, right);
  };
  const check = () => {
    if (!ex || ex.t === 'intro' || ex.t === 'match') return;
    if (ex.t === 'build') {
      const words = built.map((k) => ex.tiles[k]);
      setNearly(nearlyRight(ex, words));
      answer(isRight(ex, words));
    }
    else if (sel != null) answer(isRight(ex, sel));
  };
  const ready = ex && (ex.t === 'build' ? built.length > 0 : sel != null);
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
          {kept.current.size > 0 && !exam && <p className="ln-kept">{t('ln.kept', { n: kept.current.size, xp: KEPT_XP * Math.min(KEPT_MAX, kept.current.size) })}</p>}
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
        {ex.t === 'match' && <Match key={i} pairs={ex.pairs} onMiss={() => (!exam && setMistakes((n) => n + 1), feedback('wrong'))} onPair={() => feedback('pair')} onDone={(miss) => (pairsAnswered(ex.pairs, miss), answer(true))} />}
        {ex.t === 'build' && <Build ex={ex} built={built} state={state} onBuilt={setBuilt} />}
        {ex.t === 'gap' && <Gap ex={ex} sel={sel} state={state} onPick={setSel} />}
        {ex.t === 'root' && <Root ex={ex} sel={sel} state={state} onPick={setSel} />}
        {ex.t === 'find' && <Find ex={ex} sel={sel} state={state} onPick={setSel} />}
        {ex.t === 'prefix' && <PrefixQ ex={ex} sel={sel} state={state} onPick={setSel} />}
        {ex.t === 'base' && <BaseQ ex={ex} sel={sel} state={state} onPick={setSel} />}
        {ex.t === 'recall' && <Recall key={i} ex={ex} letter={unit.track === 'abc'} state={state} onGrade={(yes) => (setSel(yes ? 'yes' : 'no'), answer(yes))} />}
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
          ex.t !== 'match' && ex.t !== 'recall' && (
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
        {ex.prefix ? t(isSuffix(ex.item) ? 'ln.findSuffixIs' : 'ln.findPrefixIs') : t('ln.findIs')}{' '}
        <span className="he" lang="he">
          {ex.right.map((i) => ex.verse.words[i]).join(', ')}
        </span>
        {!ex.prefix && <> — {ex.item.tr}</>}
      </span>
    );
  if (ex.t === 'prefix' || ex.t === 'base')
    return (
      <span className="ln-sol">
        <FormSplit form={ex.form} /> — {isVerb(ex.item) ? `${ex.form.tr}: ${ex.item.tr}` : isSuffix(ex.item) ? `${ex.form.tr} + ${ex.item.tr}` : `${ex.item.tr} + ${ex.form.tr}`}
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

/** 🔊 — the word in the browser's Hebrew voice (no voice on the device, a letter alone or a Name — no button) */
function Say({ he, auto }: { he: string; auto?: boolean }) {
  const { t } = useI18n();
  const voice = useHeVoice();
  const ok = voice && !isDivineName(he);
  useEffect(() => {
    if (ok && auto && soundOn()) speakHe(he);
  }, [ok, auto, he]);
  if (!ok) return null;
  return (
    <button type="button" className="ln-say" onClick={() => speakHe(he)} aria-label={t('ln.listen')} title={t('ln.listen')}>
      🔊
    </button>
  );
}

function Prompt({ item, letter, big, say }: { item: Item; letter: boolean; big?: boolean; say?: 'auto' | true }) {
  const level = useHebrewLevel();
  return (
    <div className="ln-prompt">
      {item.img && <img src={item.img} alt="" />}
      <span className={`he ln-he${big || letter ? ' big' : ''}`} lang="he">
        {item.he}
      </span>
      {say && !letter && <Say he={item.he} auto={say === 'auto'} />}
      <NoTanakh show={!!item.noTanakh} />
      {/* how the word is read: the Torah words and the first 500 words of Tanakh — for everyone who doesn't read Hebrew yet */}
      {level !== 'reads' && item.translit && <small className="tw-translit">{item.translit}</small>}
    </div>
  );
}

type ReadKind = ReturnType<typeof readKind>;

function Intro({ item, letter, read }: { item: Item; letter: boolean; read?: ReadKind }) {
  const { t } = useI18n();
  if (read)
    return (
      <>
        <p className="ln-ask">
          <span className="ln-new">{t(read === 'nk' ? 'ln.newVowel' : read === 'sy' ? 'ln.newSyl' : 'ln.newReadWord')}</span>
        </p>
        <Prompt item={item} letter big />
        {(read === 'rw' || read === 'rl') && <Say he={item.he} auto />}
        {/* a word: its syllables apart, then the reading */}
        {(read === 'rw' || read === 'rl') && (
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
      <Prompt item={item} letter={letter} big say="auto" />
      <p className="ln-intro-tr">{item.tr}</p>
      {letter && (
        <p className="ln-intro-meta">
          {t('ln.soundIs', { s: item.sound ?? '' })} · {t('ln.valueIs', { n: item.value ?? 0 })}
        </p>
      )}
      {item.root && (
        <p className="ln-intro-meta">
          {t('ln.rootOf')}{' '}
          <span className="he" lang="he">
            {item.root}
          </span>
        </p>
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

const ASK: Record<string, MessageKey> = { tr: 'ln.q.tr', he: 'ln.q.he', value: 'ln.q.value', sound: 'ln.q.sound', look: 'ln.q.look', hear: 'ln.q.hear' };

/** «Чтение»: the questions — a vowel point (its name, where it is, its sound), a syllable or a word (how it is read, where it is written) */
const READ_ASK: Record<string, MessageKey> = { 'nk-tr': 'ln.q.vname', 'nk-he': 'ln.q.vhe', 'nk-sound': 'ln.q.vsound', tr: 'ln.q.read', he: 'ln.q.findRead' };

function Pick({ ex, letter, read, sel, state, onPick }: { ex: Extract<Exercise, { t: 'pick' }>; letter: boolean; read?: ReadKind; sel: string | null; state: State; onPick: (k: string) => void }) {
  const { t } = useI18n();
  const he = ex.ask === 'he' || ex.ask === 'look' || ex.ask === 'hear';
  const q = read ? (READ_ASK[`${read === 'nk' ? 'nk-' : ''}${ex.ask}`] ?? ASK[ex.ask]) : letter && ex.ask === 'tr' ? 'ln.q.name' : ASK[ex.ask];
  return (
    <>
      <p className="ln-ask">
        {ex.warm && <span className="ln-new ln-warm">{t('ln.warm')}</span>}
        {t(q)}
      </p>
      {ex.ask === 'he' ? (
        <p className="ln-tr-big">{ex.item.tr}</p>
      ) : ex.ask === 'hear' ? (
        <Hear he={ex.item.he} />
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

/**
 * «Вспомните сами»: the word alone — recall its meaning, then «Показать», then an honest «Помню» / «Не помню» (a «Не помню»
 * is a mistake: the word comes back at the end of the lesson and in «Трудные»)
 */
function Recall({ ex, letter, state, onGrade }: { ex: Extract<Exercise, { t: 'recall' }>; letter: boolean; state: State; onGrade: (yes: boolean) => void }) {
  const { t } = useI18n();
  const [shown, setShown] = useState(false);
  return (
    <>
      <p className="ln-ask">
        {ex.warm && <span className="ln-new ln-warm">{t('ln.warm')}</span>}
        {t(letter ? 'ln.q.recallLetter' : 'ln.q.recall')}
      </p>
      <Prompt item={ex.item} letter={letter} big />
      {shown ? (
        <>
          <p className="ln-intro-tr ln-recall-tr">{ex.item.tr}</p>
          {!letter && <Say he={ex.item.he} auto />}
          {state === 'answer' && (
            <div className="ln-recall-grade">
              <button type="button" className="btn ln-big ln-forgot" onClick={() => onGrade(false)}>
                {t('ln.forgot')}
              </button>
              <button type="button" className="btn ln-big" onClick={() => onGrade(true)} autoFocus>
                {t('ln.remember')}
              </button>
            </div>
          )}
        </>
      ) : (
        <p className="ln-recall-hint">
          <small>{t('ln.recallHint')}</small>
          <button type="button" className="btn ln-big" onClick={() => setShown(true)} autoFocus>
            {t('ln.show')}
          </button>
        </p>
      )}
    </>
  );
}

/** «Что прозвучало?»: a big 🔊, said once at once; again — on a tap, and slower the second time */
function Hear({ he }: { he: string }) {
  const { t } = useI18n();
  const n = useRef(0);
  const say = () => speakHe(he, n.current++ ? 0.6 : 0.8);
  useEffect(() => {
    say();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [he]);
  return (
    <p className="ln-hear">
      <button type="button" className="ln-hear-btn" onClick={say} aria-label={t('ln.listen')}>
        🔊
      </button>
      <small>{t('ln.hearAgain')}</small>
    </p>
  );
}

/** «Найдите пары»: the Hebrew on one side, the translations on the other; a right pair goes grey, a wrong one shakes */
function Match({ pairs, onMiss, onPair, onDone }: { pairs: Item[]; onMiss: () => void; onPair: () => void; onDone: (miss: string[]) => void }) {
  const { t } = useI18n();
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
      <p className="ln-ask">{t('ln.q.match')}</p>
      <div className="ln-match">
        <div>
          {left.map((x) => (
            <button key={x.key} type="button" className={`${cls(x.key, a)} he-opt`} disabled={ok.includes(x.key)} onClick={() => setA(x.key)}>
              <span className="he" lang="he">
                {x.he}
              </span>
            </button>
          ))}
        </div>
        <div>
          {right.map((x) => (
            <button key={x.key} type="button" className={cls(x.key, b)} disabled={ok.includes(x.key)} onClick={() => setB(x.key)}>
              {x.tr}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

/** «Соберите слово» / «Расставьте слова»: tap a tile to put it in the line (right to left), tap it there to take it back */
function Build({ ex, built, state, onBuilt }: { ex: Extract<Exercise, { t: 'build' }>; built: number[]; state: State; onBuilt: (b: number[]) => void }) {
  const { t, locale } = useI18n();
  const level = useHebrewLevel();
  const tile = (k: number) => (
    <>
      <span className="he" lang="he">
        {ex.tiles[k]}
      </span>
      {level === 'none' && !ex.words && !ex.syl && <small>{letterName(ex.tiles[k][0], locale)}</small>}
    </>
  );
  return (
    <>
      <p className="ln-ask">{t(ex.verse ? 'ln.q.verse' : ex.syl ? 'ln.q.syl' : ex.words ? 'ln.q.order' : 'ln.q.build')}</p>
      <p className="ln-tr-big">
        {ex.item.tr}
        {ex.item.mean && <small className="ln-ref">{ex.item.mean}</small>}
        {ex.verse && (
          <small className="ln-ref">
            {ex.verse.ref}
          </small>
        )}
      </p>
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
        {built.map((k) => (
          <button key={k} type="button" className="ln-tile" disabled={state !== 'answer'} onClick={() => onBuilt(built.filter((x) => x !== k))}>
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
      <small className="ln-hint">{t('ln.rtl')}</small>
    </>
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

/** a form with its prefix letters lit: «וּבַ|יּוֹם» — the first `pre` letters (with their points) gold; an ending — the last `suf` */
function FormSplit({ form }: { form: PForm }) {
  const parts = form.he.match(/[א-ת][֑-ׇ]*/g) ?? [form.he];
  const end = parts.length - (form.suf ?? 0);
  return (
    <span className="he ln-form" lang="he">
      <b>{parts.slice(0, form.pre).join('')}</b>
      {parts.slice(form.pre, end).join('')}
      <b>{parts.slice(end).join('')}</b>
    </span>
  );
}

/** «Формы»: a new prefix — the letter, what it means, the note, and real forms from the Prophets and Writings */
function FormIntro({ item }: { item: Item }) {
  const { t } = useI18n();
  return (
    <>
      <p className="ln-ask">
        <span className="ln-new">{t(isPrep(item) ? 'ln.newPrep' : isBinyan(item) ? 'ln.newBinyan' : isVerb(item) ? 'ln.newVerb' : isSuffix(item) ? 'ln.newSuffix' : 'ln.newPrefix')}</span>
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
          {item.forms.slice(0, 3).map((f) =>
            isVerb(item) ? (
              // a verb: the form — from which verb, and what it means
              <li key={f.he}>
                <span dir="rtl" className="ln-form-eq">
                  <FormSplit form={f} /> ←{' '}
                  <span className="he" lang="he">
                    {f.base}
                  </span>
                </span>{' '}
                <small>({f.tr})</small>
              </li>
            ) : (
            <li key={f.he}>
              <span dir="rtl" className="ln-form-eq">
                <FormSplit form={f} /> ={' '}
                <span className="he" lang="he">
                  {isSuffix(item) ? f.base : item.he}
                </span>{' '}
                +{' '}
                <span className="he" lang="he">
                  {isSuffix(item) ? item.he : f.base}
                </span>
              </span>{' '}
              <small>({isSuffix(item) ? `${f.tr} + ${item.tr}` : `${item.tr} + ${f.tr}`})</small>
            </li>
            ),
          )}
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
            {t(isSuffix(ex.item) ? 'ln.q.findSuffix' : 'ln.q.findPrefix')}{' '}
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
      <p className="ln-ask">{t(isBinyan(ex.item) ? 'ln.q.binyan' : isVerb(ex.item) ? 'ln.q.verbMeans' : isSuffix(ex.item) ? 'ln.q.suffixMeans' : 'ln.q.prefixMeans')}</p>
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
          const mark = state === 'answer' ? (sel === o.key ? ' sel' : '') : o.key === ex.item.key ? ' right' : sel === o.key ? ' wrong' : '';
          return (
            <button key={o.key} type="button" className={`ln-opt${mark}`} disabled={state !== 'answer'} onClick={() => onPick(o.key)}>
              {o.tr}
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
      <p className="ln-ask">{t(isVerb(ex.item) ? 'ln.q.verbBase' : isSuffix(ex.item) ? 'ln.q.baseOfSuffix' : 'ln.q.baseOf')}</p>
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
