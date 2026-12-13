import { useCallback, useEffect, useMemo, useState } from 'react';
import { useI18n } from '../i18n';
import { TopBar } from './TopBar';
import { Colophon } from './Colophon';
import { useMode } from '../core/mode';
import { markStudied, todayIso } from '../core/habit';
import { earn } from '../core/coins';
import { celebrate, feedback } from '../core/fx';
import { copyText } from '../core/format';
import { track } from '../core/analytics';
import { routeLink, type Ref } from '../core/site';
import { useHebrewLevel } from '../core/hebrewLevel';
import { letterName } from '../core/letterNames';
import { readHebrew } from '../core/translit';
import { inDeck, loadDict, markKnown, markLearn, useWordStore, type Dict, type WordLang } from '../core/words';
import { rng, shuffle, skeleton } from '../core/groups';
import { WinHero } from './GameWin';
import { Coach, DailyAdapt, DifficultyPicker, GameClock, HebrewBadge, clockText, useCoach, useDifficulty, useGameClock, type CoachStep, type Difficulty } from './GameKit';
import {
  ALEPH_BET,
  LENGTH,
  TRIES,
  answerOf,
  answers,
  dayNumber,
  display,
  fits,
  keyLetter,
  keyMarks,
  loadForms,
  loadWordDay,
  saveWordDay,
  score,
  squares,
  wordStats,
  type WordDayStore,
} from '../core/wordDay';

/** the keyboard: the alphabet in three rows, right to left */
const ROWS = [ALEPH_BET.slice(0, 8), ALEPH_BET.slice(8, 15), ALEPH_BET.slice(15)];
const COACH_KEY = 'niflaot:word-day-coach';
/** the friendly clock: minutes by difficulty — generous; out of time, nothing is lost */
const LIMIT: Record<Difficulty, number> = { easy: 15, normal: 8, hard: 4 };
/** the first visit, step by step (владелец, 10.12.2026: «онбординг — где что нажимать, первое, второе, третье») */
const COACH: CoachStep[] = [
  { sel: '.wd-grid', t: 'wd.c.grid.t', b: 'wd.c.grid.b' },
  { sel: '.wd-keys', t: 'wd.c.keys.t', b: 'wd.c.keys.b' },
  { sel: '.wd-key.enter', t: 'wd.c.enter.t', b: 'wd.c.enter.b' },
  { sel: '.wd-legend', t: 'wd.c.colors.t', b: 'wd.c.colors.b' },
  { sel: '.wd-fit-btn', t: 'wd.c.fit.t', b: 'wd.c.fit.b' },
  { sel: '.wd-hint-btn', t: 'wd.c.hint.t', b: 'wd.c.hint.b' },
  { sel: '.wd .gk-clock', t: 'wd.c.clock.t', b: 'wd.c.clock.b' },
  { sel: '.wd .gk-set', t: 'wd.c.level.t', b: 'wd.c.level.b' },
];
/** hints: 1 — what the word means, 2 — and its first (rightmost) letter */
const HINTS = 2;

/**
 * `#/word-day` — «Слово дня» (src/core/wordDay.ts): guess the word of the Tanakh in 6 tries; green — the right place, gold — in
 * the word, grey — not in the word. A word a day, the same for everybody.
 */
export function WordDayPage() {
  const { t, locale } = useI18n();
  const adults = useMode() === 'adults';
  const level = useHebrewLevel();
  const deck = useWordStore();
  const today = todayIso();
  const [dict, setDict] = useState<Dict | null>(null);
  const [forms, setForms] = useState<Set<string> | null>(null);
  const [store, setStore] = useState<WordDayStore>(loadWordDay);
  const [typed, setTyped] = useState('');
  const [msg, setMsg] = useState('');
  const [shake, setShake] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showFit, setShowFit] = useState(false);
  // a refusal shows as a pop-up over the board (владелец, 10.12.2026: «зависло… должны быть всплывающие окна»), gone in 4 s
  useEffect(() => {
    if (!msg) return;
    const id = setTimeout(() => setMsg(''), 4000);
    return () => clearTimeout(id);
  }, [msg]);
  const [coach, openCoach, closeCoach] = useCoach(COACH_KEY);
  const [diff, setDiff] = useDifficulty('word-day');
  const [clockStart] = useState(() => (store.cur?.d === today ? (store.cur.ms ?? 0) : 0));

  useEffect(() => {
    document.title = `${t('wd.title')} · ${t('app.title')}`;
  }, [t]);
  useEffect(() => {
    loadDict(locale as WordLang).then(setDict);
    loadForms().then(setForms);
  }, [locale]);

  const n = dayNumber(today);
  const list = useMemo(() => (dict && forms ? answers(dict.words, dict.tr, forms) : null), [dict, forms]);
  const word = list ? answerOf(list, n) : null;
  const answer = word ? skeleton(word.he) : '';
  const guesses = store.cur?.d === today ? store.cur.g : [];
  const hints = store.cur?.d === today ? (store.cur.h ?? 0) : 0;
  const won = guesses.includes(answer);
  const done = won || guesses.length >= TRIES;
  const marks = useMemo(() => keyMarks(guesses, answer), [guesses.join(), answer]);
  const ms = useGameClock(!done && !!word && !coach, clockStart, (v) =>
    setStore((s) => {
      const c = s.cur?.d === today ? s.cur : { d: today, g: [] as string[] };
      if (c.ms === Math.round(v)) return s;
      const r: WordDayStore = { ...s, cur: { ...c, ms: Math.round(v) } };
      saveWordDay(r);
      return r;
    }),
  );
  const known = useMemo(() => new Set(list?.map((w) => skeleton(w.he))), [list]);
  // a dictionary word of each spelling (with its vowels and translation) — to explain a guess
  const bySkel = useMemo(() => {
    const m = new Map<string, { he: string; tr: string }>();
    if (dict) for (const w of dict.words) if (dict.tr[w.id] && !m.has(skeleton(w.he))) m.set(skeleton(w.he), { he: w.he, tr: dict.tr[w.id] });
    return m;
  }, [dict]);
  // «Какие слова подходят?» (владелец, 10.12.2026: «знаю 3 слова — зачем столько набирать?»): up to 8 words of the game that
  // fit every colour so far, in an order of the day (the answer is not always among them)
  const fitting = useMemo(() => {
    if (!list) return [];
    const ok = list.filter((w) => fits(skeleton(w.he), guesses, answer));
    return shuffle(rng(n * 31 + guesses.length), ok).slice(0, 8);
  }, [list, guesses.join(), answer, n]);

  const submit = useCallback(() => {
    if (done || !forms) return;
    if (typed.length < LENGTH) {
      setMsg(t('wd.short', { n: LENGTH }));
      setShake(true);
      setTimeout(() => setShake(false), 450);
      return;
    }
    if (!forms.has(typed) && !known.has(typed)) {
      setMsg(
        t('wd.unknownW', {
          w: [...typed].map((c, i) => display(c, i)).join(''),
        }),
      );
      setShake(true);
      setTimeout(() => setShake(false), 450);
      return;
    }
    const g = [...guesses, typed];
    const win = typed === answer;
    const over = win || g.length >= TRIES;
    const rec: WordDayStore = {
      ...store,
      cur: { d: today, g, ...(hints ? { h: hints } : {}), ms: Math.round(ms) },
    };
    if (over) rec.d = { ...store.d, [today]: win ? g.length : 0 };
    saveWordDay(rec);
    setStore(rec);
    setTyped('');
    setMsg('');
    setShowFit(false);
    if (win) {
      earn('answer', `wd:${today}`);
      celebrate(g.length <= 3 ? 'big' : 'small', adults);
      feedback(g.length <= 2 ? 'perfect' : 'finish');
    } else feedback(over ? 'wrong' : 'pair', 0, null);
    if (over) markStudied();
  }, [done, forms, typed, known, guesses, answer, store, today, adults, hints, t]);

  const takeHint = () => {
    if (done || hints >= HINTS) return;
    const rec: WordDayStore = {
      ...store,
      cur: { d: today, g: guesses, h: hints + 1, ms: Math.round(ms) },
    };
    saveWordDay(rec);
    setStore(rec);
  };

  const press = useCallback(
    (k: string) => {
      if (done) return;
      setMsg('');
      if (k === 'del') setTyped((s) => s.slice(0, -1));
      else if (k === 'enter') submit();
      else if (typed.length >= LENGTH) setMsg(t('wd.full', { n: LENGTH }));
      else setTyped((s) => (s.length < LENGTH ? s + k : s));
    },
    [done, submit, typed, t],
  );
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if ((e.target as HTMLElement)?.closest?.('input, textarea, select')) return;
      if (e.key === 'Backspace') press('del');
      else if (e.key === 'Enter') {
        if ((e.target as HTMLElement)?.closest?.('button, a')) return;
        press('enter');
      } else {
        const c = keyLetter(e.key);
        if (!c) return;
        press(c);
      }
      e.preventDefault();
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [press]);

  if (!dict || !forms || !word) {
    return (
      <>
        <TopBar title={t('wd.title')} />
        <div className="wrap wd">
          <p className="zip-how">{t('grp.loading')}</p>
        </div>
      </>
    );
  }

  const st = wordStats(store.d, today);
  const shareText = (ref: Ref) =>
    t('wd.shareText', {
      n,
      result: won ? `${guesses.length}/${TRIES}` : `X/${TRIES}`,
      squares: squares(guesses, answer) + (hints ? `\n💡 ${hints}` : '') + `\n⏱ ${clockText(ms)}`,
      link: routeLink('word-day', ref, locale),
    });
  const share = async (dare = false) => {
    const say = (ref: Ref) => (dare ? t('win.dareText') + '\n\n' : '') + shareText(ref);
    try {
      if (navigator.share) return (await navigator.share({ text: say('share') }), track('share'));
    } catch (e) {
      if ((e as Error).name === 'AbortError') return;
    }
    if (await copyText(say('copy'))) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const rows = Array.from({ length: TRIES }, (_, r) => {
    const g = guesses[r] ?? (r === guesses.length && !done ? typed : '');
    const m = guesses[r] ? score(guesses[r], answer) : null;
    return (
      <div key={r} className={`wd-rowwrap${r === guesses.length && !done ? ' now' : ''}`}>
        <span className="wd-try">{t('wd.try', { n: r + 1 })}</span>
      <div className={`wd-row${r === guesses.length && shake ? ' shake' : ''}`} dir="rtl">
        {Array.from({ length: LENGTH }, (_, i) => (
          <span key={i} className={`wd-cell${m ? ` ${m[i]} rev` : g[i] ? ' typed' : ''}`} style={m ? { animationDelay: `${i * 0.12}s` } : undefined} lang="he">
            {g[i] ? display(g[i], i) : ''}
          </span>
        ))}
      </div>
      </div>
    );
  });
  const markName = { g: t('wd.mark.g'), y: t('wd.mark.y'), b: t('wd.mark.b') };

  return (
    <>
      <TopBar title={t('wd.title')} />
      <div className="wrap zip wd">
        <header className="tk-head">
          <h1>
            {t('wd.title')}{' '}
            <span className="he" lang="he">
              מִלַּת הַיּוֹם
            </span>
          </h1>
          <p className="ws-lead">
            <HebrewBadge need="letters" /> {t('wd.lead', { n: LENGTH, k: TRIES })}
          </p>
        </header>
        {!done && <DailyAdapt game="word-day" today={today} value={diff} onChange={setDiff} what={{ easy: t('wd.d.easy', { m: LIMIT.easy }), normal: t('wd.d.normal', { m: LIMIT.normal }), hard: t('wd.d.hard', { m: LIMIT.hard }) }} />}
        <div className="zip-bar wd-bar-top">
          <span className="zip-level">{t('grp.no', { n })}</span>
          <span
            className="wd-lives"
            role="img"
            aria-label={t('wd.livesLabel', {
              k: TRIES - guesses.length,
              n: TRIES,
            })}
            title={t('wd.livesLabel', { k: TRIES - guesses.length, n: TRIES })}
          >
            {Array.from({ length: TRIES }, (_, i) => (
              <i key={i} className={i < TRIES - guesses.length ? 'on' : ''} aria-hidden="true">
                ♥
              </i>
            ))}
          </span>
          {!done && hints < HINTS && (
            <button
              type="button"
              className="wd-help wd-hint-btn"
              onClick={takeHint}
              aria-label={t(hints ? 'wd.hint2' : 'wd.hint1')}
              title={t(hints ? 'wd.hint2' : 'wd.hint1')}
            >
              💡
            </button>
          )}
          <button type="button" className="wd-help" onClick={openCoach} aria-label={t('wd.howtoH')} title={t('wd.howtoH')}>
            ?
          </button>
        </div>

        <GameClock ms={ms} limit={LIMIT[diff] * 60000} done={done} />
        <div className="wd-grid" role="grid" aria-label={t('wd.gridLabel')}>
          {rows}
          {msg && (
            <div className="wd-toast" role="alert" onClick={() => setMsg('')}>
              {msg}
            </div>
          )}
        </div>
        {!done && hints > 0 && (
          <p className="wd-hintbox">
            💡 {t('wd.hintMeaning')} <b>{dict.tr[word.id]}</b>
            {hints > 1 && (
              <>
                {' · '}
                {t('wd.hintFirst')}{' '}
                <span className="he" lang="he">
                  {display(answer[0], 0)}
                </span>
              </>
            )}
          </p>
        )}
        {!done &&
          (() => {
            const g = guesses[guesses.length - 1] ?? '';
            const m = g ? score(g, answer) : [];
            const w = g ? bySkel.get(g) : undefined;
            const by = (k: 'g' | 'y' | 'b') => {
              const ls = [...g].map((c, i) => (m[i] === k ? display(c, i) : '')).filter(Boolean);
              return ls.length
                ? ls.map((c, i) => (
                    <b key={i} className={`wd-fb-c ${k}`} lang="he">
                      {c}
                    </b>
                  ))
                : null;
            };
            return (
              <div className="wd-fb" aria-live="polite">
                {g && (
                  <>
                    <p>
                      <span className="he" lang="he">
                        {w?.he ?? [...g].map((c, i) => display(c, i)).join('')}
                      </span>{' '}
                      — {w && diff !== 'hard' ? t('wd.fb.word', { tr: w.tr }) : t('wd.fb.form')} {t('wd.fb.other')}
                    </p>
                    <p className="wd-fb-l">
                      {by('g') && (
                        <span className="wd-fb-k">
                          {t('wd.fb.g')} {by('g')}
                        </span>
                      )}
                      {by('y') && (
                        <span className="wd-fb-k">
                          {t('wd.fb.y')} {by('y')}
                        </span>
                      )}
                      {by('b') && (
                        <span className="wd-fb-k">
                          {t('wd.fb.b')} {by('b')}
                        </span>
                      )}
                    </p>
                  </>
                )}
                {diff === 'hard' ? null : !showFit && (diff !== 'easy' || !guesses.length) ? (
                  <button type="button" className="btn ghost wd-fit-btn" onClick={() => setShowFit(true)}>
                    🔎 {t('wd.fit')}
                  </button>
                ) : fitting.length ? (
                  <>
                    <p className="wd-fit-p">{t(guesses.length ? 'wd.fitP' : 'wd.fitStart')}</p>
                    <ul className="wd-fit">
                      {fitting.map((x) => (
                        <li key={x.id}>
                          <button type="button" onClick={() => setTyped(skeleton(x.he))}>
                            <span className="he" lang="he">
                              {x.he}
                            </span>
                            <small>{dict.tr[x.id]}</small>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <p className="wd-fit-p">{t('wd.fitNone')}</p>
                )}
              </div>
            );
          })()}
        {!done && (
          <p className={`zip-how${shake ? ' zip-warn' : ''}`} role="status" aria-live="polite">
            {
              <span className="wd-legend">
                <span>
                  <i className="wd-dot g" />
                  {t('wd.mark.g')}
                </span>
                <span>
                  <i className="wd-dot y" />
                  {t('wd.mark.y')}
                </span>
                <span>
                  <i className="wd-dot b" />
                  {t('wd.mark.b')}
                </span>
              </span>
            }
          </p>
        )}

        {!done && (
          <div className="wd-keys" dir="rtl" aria-label={t('wd.keysLabel')}>
            {ROWS.map((row, i) => (
              <div key={i} className="wd-krow">
                {row.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={`wd-key${marks[c] ? ` ${marks[c]}` : ''}`}
                    onClick={() => press(c)}
                    aria-label={`${letterName(c, locale)}${marks[c] ? `: ${markName[marks[c]]}` : ''}`}
                    title={level === 'reads' ? undefined : letterName(c, locale)}
                  >
                    <span lang="he">{c}</span>
                    {level === 'none' && <small>{letterName(c, locale)}</small>}
                  </button>
                ))}
                {i === 2 && (
                  <>
                    <button type="button" className="wd-key wide" onClick={() => press('del')} aria-label={t('wd.del')}>
                      ⌫
                    </button>
                    <button type="button" className="wd-key wide enter" onClick={() => press('enter')}>
                      {t('wd.enter')}
                    </button>
                  </>
                )}
              </div>
            ))}
          </div>
        )}

        {done && (
          <section className="zip-win" aria-live="polite">
            <WinHero
              game="word-day"
              dare={() => share(true)}
              outcome={won ? (guesses.length <= 2 && !hints ? 'perfect' : 'won') : 'lost'}
              title={won ? t(guesses.length <= 2 ? 'wd.wonFast' : 'wd.won') : t('wd.lostH')}
              stats={[
                ...(won ? [{ icon: '🎯', label: t('win.tries'), value: guesses.length }] : []),
                { icon: '⏱', label: t('win.time'), value: Math.round(ms / 1000), show: (v: number) => clockText(v * 1000) },
                ...(hints ? [{ icon: '💡', label: t('win.hints'), value: hints }] : []),
              ]}
            />
            <p className="wd-answer">
              <span className="he" lang="he">
                {word.he}
              </span>
              {level !== 'reads' && <small> · {readHebrew(word.he, locale)}</small>}
            </p>
            <p className="wd-answer-tr">{dict.tr[word.id]}</p>
            {word.root && word.root !== answer && (
              <p className="zip-how">
                {t('wd.root')}{' '}
                <span className="he" lang="he">
                  {[...word.root].join('-')}
                </span>
              </p>
            )}
            <p className="zip-how">{t('wd.often', { k: word.n })}</p>
            <div className="share-btns">
              {inDeck(deck, word.id) ? (
                <a className="btn ghost" href={`#/words/${word.id}`}>
                  {t('wd.inDeck')}
                </a>
              ) : (
                <>
                  <button className="btn" onClick={() => markLearn(word.id)}>
                    {t('words.learn')}
                  </button>
                  <button className="btn ghost" onClick={() => markKnown(word.id)}>
                    {t('words.know')}
                  </button>
                </>
              )}
            </div>
            <pre className="grp-squares" aria-hidden="true">
              {squares(guesses, answer)}
            </pre>
            <p className="zip-win-stats">
              {t('grp.stats', {
                played: st.played,
                won: st.won,
                streak: st.streak,
              })}
            </p>
            <div className="wd-dist" aria-label={t('wd.dist')}>
              {st.dist.map((k, i) => (
                <div key={i} className={`wd-bar${won && guesses.length === i + 1 ? ' now' : ''}`}>
                  <span>{i + 1}</span>
                  <i
                    style={{
                      width: `${Math.max(8, (k / Math.max(1, ...st.dist)) * 100)}%`,
                    }}
                  >
                    {k}
                  </i>
                </div>
              ))}
            </div>
            <div className="share-btns zip-share">
              <button className="btn gold" onClick={() => share()}>
                {copied ? t('final.copied') : `📤 ${t('grp.share')}`}
              </button>
              <a className="btn ghost" href={`https://wa.me/?text=${encodeURIComponent(shareText('wa'))}`} target="_blank" rel="noopener">
                WhatsApp
              </a>
            </div>
            <p className="zip-how">{t('grp.tomorrow')}</p>
          </section>
        )}

        <DifficultyPicker value={diff} onChange={setDiff} what={{ easy: t('wd.d.easy', { m: LIMIT.easy }), normal: t('wd.d.normal', { m: LIMIT.normal }), hard: t('wd.d.hard', { m: LIMIT.hard }) }} />
        <section className="pt-legend">
          <h2>{t('patches.rulesH')}</h2>
          <ul className="pt-rules wd-rules">
            <li>
              <span className="wd-cell g">א</span> {t('wd.rule.g')}
            </li>
            <li>
              <span className="wd-cell y">א</span> {t('wd.rule.y')}
            </li>
            <li>
              <span className="wd-cell b">א</span> {t('wd.rule.b')}
            </li>
            <li>{t('wd.rule.words')}</li>
            <li>{t('wd.rule.finals')}</li>
          </ul>
        </section>
      </div>
      <Coach steps={COACH} open={coach} onClose={closeCoach} />
      <Colophon />
    </>
  );
}
