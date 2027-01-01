import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useAccount } from '../core/account';
import { useI18n } from '../i18n';
import { TopBar } from './TopBar';
import { QrCode } from './QrCode';
import { Sheet } from './ui';
import { AllGamesLink } from './GamesList';
import { useMode } from '../core/mode';
import { routeLink, SITE_HOST } from '../core/site';
import { localQuizView, partCount, partRange, QUESTION_MS, validCode, validDeckId, type QuizDeck, type View } from '../core/quizGame';
import { duelSet, loadDeck, loadDuelDecks, saveDuelSet } from '../core/liveDuel';
import type { DeckInfo, QuizLang } from '../core/quizDecks';
import { createRoom, hostKey, loadPart, playerId, QUIZ_PIDS, quizAvailable, quizBest, rememberName, saveQuizBest, useCountdown, useLocalQuiz, useRoom } from '../core/liveQuiz';
import { markStudied } from '../core/habit';
import { earn, useGame } from '../core/coins';
import { localToday } from '../core/tanakh';
import { celebrate, feedback, sfx, still } from '../core/fx';
import { Clock, DECK_KINDS, deckLang, GameBalanceLine, initial, Invite, RoomScore, shortTitle, sortDecks, SoundToggle, Source, Text, THEME_ICON, torahChapters, useNow, useRunning } from './DuelParts';
import './duelPage.css';
import './quizPage.css';

/**
 * «Викторина» (`#/quiz`; владелец, 31.12.2026: «вынеси её в страницу игры и переделай, как все остальные… не больше 20
 * вопросов, разбей на части, спрячь всё в выезжающие элементы, сначала — содержание»). Первый экран — содержание: темы ▾ →
 * колоды ▾ → части до 20 вопросов; часть открывает окно «Как играть»: одному (`#/quiz/solo/<колода>/<часть>`), вдвоём на одном
 * устройстве (`…/local/…`), с друзьями — ведущий тоже играет (`#/quiz/host/<код>/play`), всем классом — вопросы на большом
 * экране (`#/quiz/host/<код>`). Игроки входят по ссылке, QR или коду — `#/quiz/<код>`. Правила — src/core/quizGame.ts,
 * связь и игра на устройстве — src/core/liveQuiz.ts, сервер — assistant/src/quiz.ts.
 */
export function QuizPage({ view, a, b }: { view?: string; a?: string; b?: string }) {
  const { t } = useI18n();
  useEffect(() => {
    document.title = `${t('lq.title')} · ${t('app.title')}`;
  }, [t]);
  const host = view === 'host';
  const code = (host ? a : view)?.toUpperCase();
  const big = host && b !== 'play';
  return (
    <>
      <TopBar title={t('lq.title')} />
      <main className={'duel tf qg' + (big ? ' qg-big' : '')}>
        {!view ? (
          <QuizHome />
        ) : view === 'solo' || view === 'local' ? (
          <LocalQuiz deckId={a ?? ''} part={Number(b) || 1} solo={view === 'solo'} />
        ) : !quizAvailable() ? (
          <p className="duel-note">{t('lq.offline')}</p>
        ) : !validCode(code) ? (
          <p className="duel-note">{t('lq.closed')} — <a href="#/quiz">{t('lq.contents')}</a></p>
        ) : host ? (
          <HostRoom code={code} play={!big} />
        ) : (
          <Player code={code} />
        )}
      </main>
    </>
  );
}

const LETTERS = ['A', 'B', 'C', 'D'];
/** «… · 2/4» — the part of the title of a game */
const partOf = (title: string) => {
  const m = / · (\d+)\/(\d+)$/.exec(title);
  return m ? { p: +m[1], of: +m[2] } : { p: 1, of: 1 };
};
/** the share of right answers that earns Pelecoin, as in «Правда или ложь» */
const WIN_SHARE = 0.8;
const today = () => new Date().toLocaleDateString('sv');

/* ───────── the contents: themes ▾ → decks ▾ → parts ───────── */

function Contents({ onPick }: { onPick: (d: DeckInfo, part: number) => void }) {
  const { t, ui } = useI18n();
  const adults = useMode() === 'adults';
  const lang = deckLang(ui) as QuizLang;
  const [decks, setDecks] = useState<DeckInfo[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    loadDuelDecks(adults).then(setDecks, () => setFailed(true));
  }, [adults]);
  const groups = useMemo(() => DECK_KINDS.map((k) => ({ k, decks: sortDecks(decks ?? [], k) })).filter((g) => g.decks.length), [decks]);
  const best = quizBest();
  if (failed) return <p className="duel-note">{t('lq.failed')}</p>;
  if (!decks) return <p className="duel-note">{t('lq.loading')}</p>;
  const partBtn = (d: DeckInfo, p: number, name: string) => {
    const [from, to] = partRange(d.n, p);
    const opens = d.open?.[p - 1];
    const closed = !!opens && opens > today();
    const pct = best[`${d.id}:${p}`];
    return (
      <button type="button" className="qg-part" disabled={closed} onClick={() => onPick(d, p)}>
        <b>{name}</b>
        <small>{closed ? t('lq.opens', { d: `${opens.slice(8)}.${opens.slice(5, 7)}` }) : partCount(d.n) > 1 ? t('lq.partRange', { a: from + 1, b: to }) : t('lq.count', { n: d.n })}</small>
        {pct !== undefined && <span className="qg-best num">✓ {pct}%</span>}
      </button>
    );
  };
  return (
    <div className="qg-toc">
      {groups.map((g) => (
        <details key={g.k} className="qg-fold" name="quiz-theme">
          <summary>
            <span className="qg-i" aria-hidden="true">{THEME_ICON[g.k]}</span>
            <span className="qg-t">
              <b>{t(`lq.group.${g.k}`)}</b>
              <small>{t(`duel.th.${g.k}`)}</small>
            </span>
            <span className="qg-arrow" aria-hidden="true">▾</span>
          </summary>
          <ul>
            {g.k === 'torah' &&
              torahChapters(g.decks, lang).map((c) => (
                <li key={c.parsha}>
                  <details className="qg-deck">
                    <summary>
                      <b>{c.name}</b>
                      <span className="qg-arrow" aria-hidden="true">▾</span>
                    </summary>
                    <ul className="qg-parts">
                      {c.decks.flatMap((d) =>
                        Array.from({ length: partCount(d.n) }, (_, k) => (
                          <li key={d.id + k}>{partBtn(d, k + 1, t(`lq.level.${d.level!}`) + (partCount(d.n) > 1 ? ` · ${k + 1}` : ''))}</li>
                        )),
                      )}
                    </ul>
                  </details>
                </li>
              ))}
            {(g.k === 'torah' ? [] : g.decks).map((d) => {
              const name = shortTitle(d.title[lang] ?? d.title.ru);
              const parts = partCount(d.n);
              const parted = Array.from({ length: parts }, (_, k) => <li key={k}>{partBtn(d, k + 1, t('lq.part', { n: k + 1 }))}</li>);
              if (parts === 1) return <li key={d.id}>{partBtn(d, 1, name)}</li>;
              // the only deck of its theme: its parts at once, without one more fold
              if (g.decks.length === 1) return <li key={d.id}><ul className="qg-parts">{parted}</ul></li>;
              return (
                <li key={d.id}>
                  <details className="qg-deck">
                    <summary>
                      <b>{name}</b>
                      <small>{t('lq.parts', { n: parts })}</small>
                      <span className="qg-arrow" aria-hidden="true">▾</span>
                    </summary>
                    <ul className="qg-parts">{parted}</ul>
                  </details>
                </li>
              );
            })}
          </ul>
        </details>
      ))}
    </div>
  );
}

function QuizHome() {
  const { t } = useI18n();
  const [pick, setPick] = useState<{ d: DeckInfo; p: number } | null>(null);
  const [code, setCode] = useState('');
  const typed = code.toUpperCase().replace(/[^A-Z0-9]/g, '');
  return (
    <div className="duel-home">
      <AllGamesLink />
      <h1>{t('lq.title')}</h1>
      <p className="duel-he he" lang="he">חִידוֹן</p>
      <h2 className="qg-h">{t('lq.contents')}</h2>
      <Contents onPick={(d, p) => setPick({ d, p })} />
      <div className="qg-toc qg-more">
        {quizAvailable() && (
          <details className="qg-fold">
            <summary>
              <span className="qg-i" aria-hidden="true">🔑</span>
              <span className="qg-t"><b>{t('duel.haveCode')}</b></span>
              <span className="qg-arrow" aria-hidden="true">▾</span>
            </summary>
            <form
              className="duel-code"
              onSubmit={(e) => {
                e.preventDefault();
                if (validCode(typed)) location.hash = `#/quiz/${typed}`;
              }}
            >
              <label>
                {t('lq.code')}
                <input value={code} onChange={(e) => setCode(e.target.value)} maxLength={5} autoCapitalize="characters" autoComplete="off" spellCheck={false} placeholder="ABC23" />
              </label>
              <button type="submit" className="btn ghost" disabled={!validCode(typed)}>{t('duel.join')}</button>
            </form>
          </details>
        )}
        <details className="qg-fold">
          <summary>
            <span className="qg-i" aria-hidden="true">❔</span>
            <span className="qg-t"><b>{t('lq.howH')}</b></span>
            <span className="qg-arrow" aria-hidden="true">▾</span>
          </summary>
          <div className="qg-how">
            <p>{t('lq.rules')}</p>
            <ol>
              {[1, 2, 3].map((k) => (
                <li key={k}>
                  <b>{t(`lq.how${k}` as 'lq.how1')}</b> — {t(`lq.how${k}s` as 'lq.how1s')}
                </li>
              ))}
            </ol>
          </div>
        </details>
      </div>
      <Ways pick={pick} onClose={() => setPick(null)} />
    </div>
  );
}

/** A part is chosen — «Как играть» slides in: alone, two on one device, with friends, the class. */
function Ways({ pick, onClose }: { pick: { d: DeckInfo; p: number } | null; onClose: () => void }) {
  const { t, ui } = useI18n();
  const lang = deckLang(ui) as QuizLang;
  const [names, setNames] = useState<[string, string]>(duelSet().names ?? ['', '']);
  const [two, setTwo] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  useEffect(() => {
    setTwo(false);
    setNote('');
  }, [pick]);
  if (!pick) return null;
  const { d, p } = pick;
  const [from, to] = partRange(d.n, p);
  const at = `${d.id}/${p}`;
  const online = async (play: boolean) => {
    setBusy(true);
    setNote('');
    try {
      const c = await createRoom(d.id, lang, p);
      location.hash = `#/quiz/host/${c}${play ? '/play' : ''}`;
    } catch {
      setNote(t('lq.failed'));
      setBusy(false);
    }
  };
  return (
    <Sheet open onClose={onClose} title={shortTitle(d.title[lang] ?? d.title.ru)} closeLabel={t('ct.whyClose')}>
      <div className="duel tf qg-ways">
        <p className="qg-ways-p">
          {partCount(d.n) > 1 && <>{t('lq.part', { n: p })} · </>}
          {t('lq.count', { n: to - from })}
        </p>
        <div className="duel-ways">
          <a className="duel-way" href={`#/quiz/solo/${at}`}>
            <span className="duel-way-i" aria-hidden="true">🙋</span>
            <b>{t('duel.solo')}</b>
            <small>{t('lq.soloP')}</small>
          </a>
          <button type="button" className={'duel-way' + (two ? ' open' : '')} aria-expanded={two} onClick={() => setTwo((x) => !x)}>
            <span className="duel-way-i" aria-hidden="true">👥</span>
            <b>{t('duel.local')} ▾</b>
            <small>{t('lq.localP')}</small>
          </button>
          {two && (
            <form
              className="duel-names"
              onSubmit={(e) => {
                e.preventDefault();
                saveDuelSet({ names });
                location.hash = `#/quiz/local/${at}`;
              }}
            >
              {[0, 1].map((k) => (
                <label key={k}>
                  {t('duel.player', { n: k + 1 })}
                  <input value={names[k]} maxLength={20} placeholder={t('duel.player', { n: k + 1 })} onChange={(e) => setNames((n) => (k ? [n[0], e.target.value] : [e.target.value, n[1]]))} />
                </label>
              ))}
              <button type="submit" className="btn">{t('duel.start')}</button>
            </form>
          )}
          {quizAvailable() && (
            <>
              <button type="button" className="duel-way" disabled={busy} onClick={() => online(true)}>
                <span className="duel-way-i" aria-hidden="true">🌐</span>
                <b>{t('duel.online')}</b>
                <small>{t('lq.onlineP')}</small>
              </button>
              <button type="button" className="duel-way" disabled={busy} onClick={() => online(false)}>
                <span className="duel-way-i" aria-hidden="true">🖥️</span>
                <b>{t('lq.class')}</b>
                <small>{t('lq.classP')}</small>
              </button>
            </>
          )}
        </div>
        {note && <p className="duel-note" role="status">{note}</p>}
      </div>
    </Sheet>
  );
}

/* ───────── the question and its options ───────── */

function Options({ v, pick, onPick }: { v: View; pick?: number; onPick?: (k: number) => void }) {
  const a = v.reveal?.a;
  return (
    <div className="qg-opts" role="group">
      {v.q!.o.map((o, k) => {
        const state = a !== undefined ? (k === a ? ' correct' : pick === k ? ' wrong' : ' dim') : pick === k ? ' chosen' : pick !== undefined ? ' dim' : '';
        const body = (
          <>
            <span className="qg-letter" aria-hidden="true">{a !== undefined && k === a ? '✓' : a !== undefined && pick === k ? '✗' : LETTERS[k]}</span>
            <span className="qg-opt-t"><Text s={o} /></span>
            {v.reveal && !v.me && <b className="num">{v.reveal.counts[k]}</b>}
          </>
        );
        return onPick ? (
          <button key={k} type="button" className={`qg-opt c${k}${state}`} disabled={pick !== undefined || a !== undefined} aria-pressed={pick === k} onClick={() => onPick(k)}>
            {body}
          </button>
        ) : (
          <div key={k} className={`qg-opt c${k}${state}`}>{body}</div>
        );
      })}
    </div>
  );
}

type Mark = 'ok' | 'bad' | 'late';

interface HalfProps {
  v: View;
  offset?: number;
  answer: (c: number) => void;
  /** «Дальше»: on this device — anyone, in a room — the host; without it — waiting for the host */
  next?: () => void;
  /** two on one device: half the screen */
  other?: { name: string; score: number };
  flip?: boolean;
  sound?: boolean;
  keysLine?: string;
  /** a room on the server: its code — for the game balance */
  room?: string;
  /** the buttons after the game */
  after: ReactNode;
  children?: ReactNode;
}

/** One player's screen (or a half of it): the HUD, the question, the options, the answer, the result. */
function Half({ v, offset = 0, answer, next, other, flip, sound = true, keysLine, room, after, children }: HalfProps) {
  const { t } = useI18n();
  const me = v.me!;
  const game = v.game ?? 1;
  const reveal = v.phase === 'reveal';
  const now = useNow(v.phase === 'question') + offset;
  const left = v.phase === 'question' && v.q ? Math.max(0, v.q.deadline - now) : 0;
  const secs = Math.ceil(left / 1000);
  const score = useRunning(me.score);
  const card = useRef<HTMLDivElement>(null);
  const [marks, setMarks] = useState<Mark[]>([]);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);
  // the pick is shown at once, before the room answers
  const [picked, setPicked] = useState<{ g: number; i: number; c: number } | null>(null);
  const pick = me.pick ?? (picked?.g === game && picked.i === v.i ? picked.c : undefined);
  // the connection broke and the answer never reached the room — the options open again
  useEffect(() => {
    if (!picked || me.pick !== undefined || v.phase !== 'question') return;
    const tm = setTimeout(() => setPicked(null), 2500);
    return () => clearTimeout(tm);
  }, [picked, me.pick, v.phase, v.i]);
  useEffect(() => {
    setMarks([]);
    setStreak(0);
    setBest(0);
  }, [game]);
  const urgent = useRef(0);
  useEffect(() => {
    if (v.phase === 'question' && pick === undefined && secs <= 5 && secs > 0 && secs !== urgent.current) {
      urgent.current = secs;
      if (sound) sfx('urgent');
    }
  }, [secs, v.phase, pick, sound]);
  const shown = useRef('');
  useEffect(() => {
    const key = `${game}:${v.i}`;
    if (!reveal || shown.current === key) return;
    shown.current = key;
    const right = !!v.reveal && me.pick === v.reveal.a;
    const run = right ? streak + 1 : 0;
    setStreak(run);
    setBest((x) => Math.max(x, run));
    setMarks((m) => {
      const x = [...m];
      x[v.i] = me.pick === undefined ? 'late' : right ? 'ok' : 'bad';
      return x;
    });
    if (me.pick !== undefined && sound) feedback(right ? (run >= 3 ? 'combo' : 'right') : 'wrong', run, card.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reveal, v.i, game]);
  if (v.phase === 'final')
    return (
      <section className={'duel-half' + (flip ? ' flip' : '')}>
        <Final v={v} marks={marks} best={best} other={other} sound={sound} room={room}>{after}</Final>
      </section>
    );
  if (!v.q) return null;
  const late = pick === undefined;
  const right = !late && v.reveal && pick === v.reveal.a;
  return (
    <section className={'duel-half' + (flip ? ' flip' : '')}>
      <header className="dg-hud">
        <span className="dg-ava" aria-hidden="true">{initial(me.name)}</span>
        <span className="dg-who">
          <span className="dg-name">{me.name}</span>
          <b className="num dg-score">★ {score}</b>
        </span>
        {streak >= 2 && <span className="dg-streak" key={streak} title={t('duel.streak', { n: streak })}>🔥 <b className="num">{streak}</b></span>}
        {other && <span className="dg-other">{other.name} <b className="num">{other.score}</b></span>}
        <span className="dg-count num" aria-label={t('lq.qn', { i: v.i + 1, n: v.n })}>{v.i + 1}<small>/{v.n}</small></span>
        <span className="dg-clock">{v.phase === 'question' && <Clock left={left} span={QUESTION_MS} />}</span>
      </header>
      {!other && <p className="dg-level">{v.title}</p>}
      <ol className="dg-progress" aria-hidden="true">
        {Array.from({ length: v.n }, (_, k) => <li key={k} className={marks[k] ?? (k === v.i ? 'now' : '')} />)}
      </ol>
      <div ref={card} key={`${game}:${v.i}`} className={'duel-card in dg-card qg-card' + (v.q.q.length > 130 ? ' long' : '')}>
        <p className="qg-q"><Text s={v.q.q} /></p>
        {reveal && !!me.got && <span className="duel-fly num">+{me.got}</span>}
      </div>
      <Options
        v={v}
        pick={pick}
        onPick={(c) => {
          setPicked({ g: game, i: v.i, c });
          if (sound) sfx('lock');
          markStudied();
          answer(c);
        }}
      />
      {v.phase === 'question' && pick !== undefined && <p className="qg-wait" role="status">{t('lq.sent')}</p>}
      {reveal && v.reveal && (
        <div className={'duel-reveal dg-reveal qg-reveal ' + (late ? 'late' : right ? 'ok' : 'bad')} aria-live="polite">
          <p className="dg-verdict">
            <span className="dg-v-i" aria-hidden="true">{late ? '⏱' : right ? '★' : '💡'}</span>
            <b>{t(late ? 'lq.missed' : right ? 'duel.right' : 'lq.wrong')}</b>
            {!!me.got && <span className="dg-pts num">+{me.got}</span>}
            <Source q={v.q.q} right={v.q.o[v.reveal.a]} ex={v.reveal.ex} at={v.reveal.at} />
          </p>
          {next ? (
            <button type="button" className="btn dg-next" onClick={next}>{t(v.i + 1 < v.n ? 'duel.next' : 'lq.finish')} →</button>
          ) : (
            <p className="qg-wait">{t('lq.place', { n: me.place })} · {t('lq.waitNext')}</p>
          )}
        </div>
      )}
      {keysLine && <p className="duel-keys">⌨ {keysLine}</p>}
      {children}
    </section>
  );
}

function Final({ v, marks, best, other, sound, room, children }: { v: View; marks: Mark[]; best: number; other?: { name: string; score: number }; sound: boolean; room?: string; children: ReactNode }) {
  const { t } = useI18n();
  const adults = useMode() === 'adults';
  const me = v.me!;
  const game = v.game ?? 1;
  const log = v.log ?? [];
  const n = log.length || v.n;
  const rights = v.log ? log.filter((x) => x.pick === x.a).length : marks.filter((m) => m === 'ok').length;
  const pct = n ? Math.round((rights / n) * 100) : 0;
  const many = v.top.length > 1;
  const tie = many && v.top[0].score === v.top[1].score;
  const good = rights > 0 && rights >= Math.ceil(n * WIN_SHARE);
  const won = many ? me.score >= v.top[0].score : good;
  const score = useRunning(me.score);
  const coins = useGame();
  const [coin, setCoin] = useState(false);
  const done = useRef(0);
  useEffect(() => {
    if (done.current === game) return;
    done.current = game;
    setCoin(false);
    // two on one device: the lower half keeps the record and the coins
    if (!other || sound) {
      // a game the host ended early is not a finished part
      if (v.deck && n >= v.n) saveQuizBest(v.deck, v.part ?? 1, pct);
      if (coins && good && n >= v.n) setCoin(earn('answer', `qz:${localToday()}:${v.deck}`));
    }
    if (!sound) return;
    feedback(rights === n ? 'perfect' : 'finish', 0, null);
    if (!still()) celebrate(won && !tie ? 'grand' : rights >= n / 2 ? 'big' : 'small', adults);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game]);
  const head = !many ? t(rights === n ? 'duel.perfect' : good ? 'duel.great' : rights >= n / 2 ? 'duel.good' : 'duel.keepGoing') : tie ? t('duel.draw') : t('duel.win', { name: v.top[0].name });
  return (
    <div className="duel-final dg-final">
      <div className={'dg-hero' + (won ? ' won' : '')}>
        <p className={'duel-cup' + (won ? ' won' : '')} aria-hidden="true">{tie ? '🤝' : won ? '🏆' : rights >= n / 2 ? '⭐' : '🌱'}</p>
        <h2>{head}</h2>
        {!many && <p className="duel-big num">{score}</p>}
        <p className="dg-hero-sub">{v.title}</p>
      </div>
      {many && <Places v={v} me={me.place} game={room ? game : 1} />}
      <ul className="dg-stats">
        <li><b className="num">{pct}%</b><small>{t('duel.accuracy')}</small></li>
        <li><b className="num">{rights}/{n}</b><small>{t('duel.rightsShort')}</small></li>
        <li><b className="num">🔥 {best}</b><small>{t('duel.bestStreak')}</small></li>
        {coin && <li className="won"><b className="num">🪙 +3</b><small>Pelecoin</small></li>}
      </ul>
      {!other && <GameBalanceLine game="quiz" room={room} n={game} points={me.score} />}
      {children}
      {!other && log.length > 0 && (
        <details className="qg-fold qg-review">
          <summary>
            <span className="qg-t"><b>{t('duel.review')}</b></span>
            <span className="qg-arrow" aria-hidden="true">▾</span>
          </summary>
          <ol className="dg-log">
            {log.map((x, k) => {
              const st: Mark = x.pick === undefined ? 'late' : x.pick === x.a ? 'ok' : 'bad';
              return (
                <li key={k} className={st}>
                  <span className="dg-log-n num" aria-label={t(st === 'ok' ? 'duel.right' : st === 'bad' ? 'lq.wrong' : 'lq.missed')}>{st === 'ok' ? '✓' : st === 'bad' ? '✗' : '–'}</span>
                  <div className="dg-log-b">
                    <small className="dg-log-q">{k + 1}. <Text s={x.q} /></small>
                    <b><Text s={x.o[x.a]} /></b>
                    <span className="dg-log-a">
                      {st === 'bad' && <span>{t('duel.yourPick')}: <Text s={x.o[x.pick!]} /></span>}
                      <Source q={x.q} right={x.o[x.a]} ex={x.ex} at={x.at} />
                    </span>
                  </div>
                </li>
              );
            })}
          </ol>
        </details>
      )}
    </div>
  );
}

/** The places by points (up to ten); `me` — my place. */
function Places({ v, me, game }: { v: View; me?: number; game: number }) {
  const { t } = useI18n();
  const tie = v.top.length > 1 && v.top[0].score === v.top[1].score;
  return (
    <ol className="duel-table qg-places">
      {v.top.map((p, k) => (
        <li key={k} className={(me === k + 1 ? 'mine' : '') + (k === 0 && !tie ? ' top' : '')}>
          <span className="duel-table-who">
            {k === 0 && !tie ? '🏆 ' : `${k + 1}. `}
            {p.name}
            {me === k + 1 && <small> ({t('duel.you')})</small>}
          </span>
          <b className="num">{p.score}</b>
          <RoomScore game={game} room={p.room ?? p.score} />
        </li>
      ))}
    </ol>
  );
}

/* ───────── on this device: alone or two ───────── */

/** digits of the players at a computer: the left (or upper) half — 1–4, the other — 7–0; Enter / space — next */
const DIGITS = [
  ['Digit7', 'Digit8', 'Digit9', 'Digit0'],
  ['Digit1', 'Digit2', 'Digit3', 'Digit4'],
];

function LocalQuiz({ deckId, part, solo }: { deckId: string; part: number; solo: boolean }) {
  const { t, ui } = useI18n();
  const { me: account } = useAccount();
  const [deck, setDeck] = useState<QuizDeck | null>(null);
  const [err, setErr] = useState(false);
  const lang = deckLang(ui);
  useEffect(() => {
    if (!validDeckId(deckId)) return setErr(true);
    loadPart(deckId, lang, part).then(setDeck, () => setErr(true));
  }, [deckId, lang, part]);
  const saved = duelSet().names ?? ['', ''];
  const names = solo ? [account?.user.nick || t('duel.you')] : [0, 1].map((k) => saved[k].trim() || t('duel.player', { n: k + 1 }));
  const game = useLocalQuiz(deck, part, names);
  const live = useRef(game);
  live.current = game;
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('[role="dialog"]')) return;
      const g = live.current;
      const v = g.viewOf('a');
      if (!v) return;
      if (e.code === 'Enter' || e.code === 'Space') {
        // a focused button takes Enter itself
        if (v.phase !== 'reveal' || (e.target as HTMLElement | null)?.closest?.('button, a, summary')) return;
        e.preventDefault();
        return g.act('a', { t: 'next' });
      }
      const side = solo ? (DIGITS[1].includes(e.code) ? 0 : -1) : DIGITS.findIndex((d) => d.includes(e.code));
      if (side < 0) return;
      g.act(QUIZ_PIDS[side], { t: 'answer', i: v.i, c: DIGITS[solo ? 1 : side].indexOf(e.code) });
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [solo]);
  if (err) return <p className="duel-note">{t('lq.failed')} — <a href="#/quiz">{t('lq.contents')}</a></p>;
  if (!game.ready) return <p className="duel-note">…</p>;
  const a = game.viewOf('a')!;
  const { p, of } = partOf(a.title);
  const after = (
    <div className="duel-final-btns">
      {p < of ? (
        <>
          <a className="btn" href={`#/quiz/${solo ? 'solo' : 'local'}/${deckId}/${p + 1}`}>{t('lq.nextPart')} →</a>
          <button type="button" className="btn ghost" onClick={game.again}>{t('duel.again')}</button>
        </>
      ) : (
        <button type="button" className="btn" onClick={game.again}>{t('duel.again')}</button>
      )}
      <a className="btn ghost" href="#/quiz">{t('lq.contents')}</a>
    </div>
  );
  const next = () => game.act('a', { t: 'next' });
  if (solo)
    return (
      <div className="qg-board solo">
        <SoundToggle />
        <Half v={a} answer={(c) => game.act('a', { t: 'answer', i: a.i, c })} next={next} keysLine="1 · 2 · 3 · 4 · Enter" after={after} />
      </div>
    );
  const b = game.viewOf('b')!;
  return (
    <div className="qg-board two">
      <SoundToggle />
      <Half v={b} answer={(c) => game.act('b', { t: 'answer', i: b.i, c })} next={next} other={a.me} flip sound={false} keysLine="1 · 2 · 3 · 4" after={null} />
      <Half v={a} answer={(c) => game.act('a', { t: 'answer', i: a.i, c })} next={next} other={b.me} keysLine="7 · 8 · 9 · 0" after={after} />
    </div>
  );
}

/* ───────── a room: the host's screen and the players' phones ───────── */

function Connection({ status, error }: { status: string; error?: string }) {
  const { t } = useI18n();
  if (status === 'closed') return <p className="duel-note">{t('lq.closed')} — <a href="#/quiz">{t('lq.contents')}</a></p>;
  if (status !== 'open') return <p className="duel-lost" role="status">{t(status === 'lost' ? 'lq.lost' : 'lq.connecting')}</p>;
  return error ? <p className="duel-lost" role="status">{t(`lq.err.${error as 'full' | 'started' | 'name'}`)}</p> : null;
}

/** After a game the room goes on: the next part or other questions — the same link, the points are added up. */
function GoOn({ v, send }: { v: View; send: (m: object) => void }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const { p, of } = partOf(v.title);
  const go = (deck: string, part: number) => send({ t: 'deck', deck, part, today: today() });
  return (
    <div className="qg-goon">
      <div className="duel-final-btns">
        {p < of && v.deck && <button type="button" className="btn" onClick={() => go(v.deck!, p + 1)}>{t('lq.nextPart')} →</button>}
        <button type="button" className={'btn' + (p < of ? ' ghost' : '')} aria-expanded={open} onClick={() => setOpen((x) => !x)}>{t('duel.another')} ▾</button>
      </div>
      {open && (
        <>
          <p className="duel-note">{t('duel.goOnHint')}</p>
          <Contents onPick={(d, part) => go(d.id, part)} />
        </>
      )}
    </div>
  );
}

function HostRoom({ code, play }: { code: string; play: boolean }) {
  const { t, ui } = useI18n();
  const key = hostKey(code);
  const { view: raw, status, send, offset } = useRoom(code, `role=host&key=${encodeURIComponent(key ?? '')}`);
  const left = useCountdown(raw?.phase === 'question' ? raw.q?.deadline : undefined, offset);
  if (!key) return <p className="duel-note">{t('lq.notHost')}</p>;
  if (!raw) return <Connection status={status} />;
  const v = raw;
  const cmd = (c: string) => send({ t: 'cmd', cmd: c });
  if (play) return <Player code={code} host={{ v, cmd, send }} />;
  const link = routeLink(`quiz/${code}`, 'quiz');
  return (
    <div className="qg-screen" lang={v.lang || ui}>
      <Connection status={status} />
      <p className="qg-eyebrow">{v.title}</p>
      {v.phase === 'lobby' && (
        <>
          <div className="qg-join">
            <QrCode value={link} size={220} title={t('lq.qr')} />
            <div>
              <p>{t('lq.scan', { site: `${SITE_HOST}/#/quiz` })}</p>
              <p className="qg-code num">{code}</p>
            </div>
          </div>
          <Lobby v={v} onStart={() => cmd('start')} />
        </>
      )}
      {(v.phase === 'question' || v.phase === 'reveal') && v.q && (
        <>
          <div className="qg-qhead">
            <span>{t('lq.qn', { i: v.i + 1, n: v.n })}</span>
            {v.phase === 'question' && <span className={'qg-timer num' + (left <= 5 ? ' low' : '')}>{left}</span>}
            <span>{t('lq.answered', { a: v.answered, n: v.players })}</span>
          </div>
          <h2 className="qg-bigq"><Text s={v.q.q} /></h2>
          <Options v={v} />
          {v.reveal?.ex && <p className="qg-ex"><Text s={v.reveal.ex} /></p>}
          {v.phase === 'reveal' && <Places v={v} game={v.game ?? 1} />}
          <div className="duel-final-btns">
            <button type="button" className="btn" onClick={() => cmd(v.phase === 'question' ? 'reveal' : 'next')}>
              {t(v.phase === 'question' ? 'lq.reveal' : v.i + 1 < v.n ? 'lq.next' : 'lq.finish')}
            </button>
            <button type="button" className="btn ghost" onClick={() => confirm(t('lq.endAsk')) && cmd('end')}>{t('lq.end')}</button>
          </div>
        </>
      )}
      {v.phase === 'final' && (
        <>
          <h2 className="qg-bigq">{t('lq.final')}</h2>
          {v.top.length ? <Places v={v} game={v.game ?? 1} /> : <p className="duel-note">{t('lq.noPlayers')}</p>}
          <GoOn v={v} send={send} />
        </>
      )}
    </div>
  );
}

/** Who is in, and «Начать игру» for the host. */
function Lobby({ v, onStart }: { v: View; onStart?: () => void }) {
  const { t } = useI18n();
  return (
    <section className="duel-lobby" aria-live="polite">
      <p className="duel-lobby-n">{v.names.length ? t('lq.players', { n: v.players }) : t('lq.waitPlayers')}</p>
      <ul className="duel-lobby-list">
        {v.names.map((nm, k) => <li key={k} className={nm === v.me?.name ? 'mine' : ''}>{nm}</li>)}
      </ul>
      {onStart ? <button type="button" className="btn" disabled={!v.players} onClick={onStart}>{t('lq.start')}</button> : <p className="duel-note">{t('lq.waiting')}</p>}
    </section>
  );
}

/** A player's phone; `host` — the one who opened the room for friends plays too and moves the game. */
function Player({ code, host }: { code: string; host?: { v: View; cmd: (c: string) => void; send: (m: object) => void } }) {
  const { t, ui } = useI18n();
  const me = useMemo(() => playerId(code), [code]);
  const { me: account } = useAccount();
  const [name, setName] = useState(me.name || account?.user.nick || '');
  const [joined, setJoined] = useState(false);
  const { view: raw, status, error, send, offset } = useRoom(code, `role=player&pid=${me.pid}`);
  // the host's screen may be in another language: on my phone — the question in mine (owner, 16.12.2026)
  const lang = deckLang(ui);
  const [deck, setDeck] = useState<QuizDeck | null>(null);
  const deckId = raw?.deck;
  const other = !!raw && raw.lang !== lang;
  useEffect(() => {
    if (!deckId || !other) return setDeck(null);
    let live = true;
    loadDeck(deckId, lang).then((d) => live && setDeck(d), () => {});
    return () => {
      live = false;
    };
  }, [deckId, lang, other]);
  const v = raw && deck && deck.id === raw.deck ? localQuizView(raw, deck) : raw;
  const hello = (n: string) => {
    if (!n.trim()) return;
    rememberName(code, me.pid, n.trim());
    setJoined(true);
    send({ t: 'hello', name: n.trim() });
  };
  // back in the same room (a reload): the server knows the player — say hello again with the same name
  useEffect(() => {
    if (status === 'open' && (joined || raw?.me) && name.trim()) send({ t: 'hello', name });
  }, [status]); // eslint-disable-line react-hooks/exhaustive-deps
  // with an account — straight in under the nick, no form (owner, 17.12.2026: «зарегистрированному не нужно заполнять имя»)
  const auto = useRef(false);
  useEffect(() => {
    const nick = account?.user.nick;
    if (auto.current || !nick || status !== 'open' || !raw || raw.me || raw.phase === 'final') return;
    auto.current = true;
    hello(me.name || nick);
  }, [status, !!raw, account?.user.nick]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!v) return <Connection status={status} />;
  if (!v.me)
    return (
      <form
        className="duel-enter"
        onSubmit={(e) => {
          e.preventDefault();
          hello(name);
        }}
      >
        <Connection status={status} error={error} />
        <h1>{t('lq.title')}</h1>
        <p className="duel-lead">{v.title}</p>
        <label>
          {t('lq.name')}
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={20} placeholder={t('lq.namePh')} autoComplete="nickname" />
        </label>
        <button type="submit" className="btn" disabled={!name.trim() || v.phase === 'final'}>{t('lq.enter')}</button>
        <p className="duel-note">{t('lq.nameNote')}</p>
      </form>
    );
  return (
    <div className={'qg-board online' + (v.phase === 'lobby' ? ' lobby' : '')}>
      <Connection status={status} error={error} />
      {v.phase === 'lobby' ? (
        <>
          <p className="qg-eyebrow">{v.title}</p>
          {host && <Invite code={code} path="quiz" msgKey="lq.inviteMsg" title={t('lq.title')} />}
          <Lobby v={v} onStart={host && (() => host.cmd('start'))} />
        </>
      ) : (
        <>
          <SoundToggle />
          <Half
            v={v}
            offset={offset.current}
            room={code}
            answer={(c) => send({ t: 'answer', i: v.i, c })}
            next={host && (() => host.cmd('next'))}
            after={host ? <GoOn v={v} send={host.send} /> : <p className="duel-note">{t('lq.waitGoOn')}</p>}
          >
            {host && v.phase === 'reveal' && (
              <button type="button" className="qg-end" onClick={() => confirm(t('lq.endAsk')) && host.cmd('end')}>{t('lq.end')}</button>
            )}
          </Half>
        </>
      )}
    </div>
  );
}
