import { useEffect, useMemo, useRef, useState } from 'react';
import { useI18n } from '../i18n';
import { TopBar } from './TopBar';
import { HebrewRuns } from './Hebrew';
import { QrCode } from './QrCode';
import { useMode } from '../core/mode';
import { useAccount } from '../core/account';
import { markStudied } from '../core/habit';
import { earn, useGame } from '../core/coins';
import { localToday } from '../core/tanakh';
import { track } from '../core/analytics';
import { celebrate, feedback, flash, setSound, sfx, soundOn, still } from '../core/fx';
import type { Ref } from '../core/site';
import { REACTIONS, validCode, type DuelView, type SeatView } from '../core/duel';
import type { QuizDeck } from '../core/quizGame';
import type { DeckInfo, DeckKind } from '../core/quizDecks';
import { createDuel, duelOnline, duelPlayer, duelSet, loadDeck, loadDuelDecks, LOCAL_PIDS, rememberDuelName, saveDuelSet, useDuelRoom, useLocalDuel } from '../core/liveDuel';
import './duelPage.css';

/**
 * «Правда или ложь» (`#/duel`; владелец, 15.12.2026: «изучение Торы — хеврута… экран делится на два, и другой видит у
 * себя, что делает первый»; «может быть и одиночной»). Три способа: одному (`#/duel/solo/<колода>`), вдвоём на одном
 * телефоне — экран пополам, верхняя половина повёрнута к тому, кто сидит напротив (`#/duel/local/<колода>`), и с хеврутой
 * онлайн (`#/duel/<код>`): вверху — живая половина хевруты (думает, ответил(а) за 2,3 с, его ответ и очки, реакции),
 * внизу — своя. Правила — src/core/duel.ts, связь — src/core/liveDuel.ts, сервер — assistant/src/duel.ts.
 */
export function DuelPage({ view, variant }: { view?: string; variant?: string }) {
  const { t } = useI18n();
  useEffect(() => {
    document.title = `${t('duel.title')} · ${t('app.title')}`;
  }, [t]);
  const code = view?.toUpperCase();
  return (
    <>
      <TopBar title={t('duel.title')} />
      <main className="duel">
        {!view ? (
          <DuelHome />
        ) : view === 'solo' || view === 'local' ? (
          <LocalGame deckId={variant ?? ''} solo={view === 'solo'} />
        ) : !validCode(code) ? (
          <p className="duel-note">{t('duel.closed')}</p>
        ) : !duelOnline() ? (
          <p className="duel-note">{t('duel.offline')}</p>
        ) : (
          <OnlineGame code={code!} />
        )}
      </main>
    </>
  );
}

// the content language: Ukrainian — Russian, Hebrew — English (as everywhere on the site)
const contentLang = (locale: string) => (['ru', 'en', 'de'].includes(locale) ? locale : locale === 'uk' ? 'ru' : 'en');

/** the themes in their order on the start page (owner, 15.12.2026: «выбор темы — чтобы знали, о чём будет речь») */
const THEMES: DeckKind[] = ['torah', 'words', 'gematria', 'books', 'kings', 'tanakh', 'hs'];
const THEME_ICON: Partial<Record<DeckKind, string>> = { torah: '📜', words: '🔤', gematria: '🔢', books: '📚', kings: '👑', tanakh: '📖', hs: '🕯️' };
/** the deck title without its theme — the theme is the group's label: «Слова Танаха: лёгкие (1–300)» → «Лёгкие (1–300)» */
const short = (title: string) => {
  const m = /^[^:·]+?(?::| ·) (.+)$/.exec(title);
  const s = m ? m[1] : title;
  return s.charAt(0).toUpperCase() + s.slice(1);
};
/** the share of right answers that earns Pelecoin: 8 of 10 */
const WIN_SHARE = 0.8;
const Text = ({ s }: { s: string }) => <HebrewRuns text={s} />;

/* ───────── the start page: questions and the way to play ───────── */

function DuelHome() {
  const { t, locale } = useI18n();
  const adults = useMode() === 'adults';
  const [decks, setDecks] = useState<DeckInfo[] | null>(null);
  const [deck, setDeck] = useState(duelSet().deck ?? '');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState('');
  const [names, setNames] = useState<[string, string]>(duelSet().names ?? ['', '']);
  const [two, setTwo] = useState(false);
  useEffect(() => {
    loadDuelDecks(adults).then(
      (d) => {
        setDecks(d);
        setDeck((cur) => (d.some((x) => x.id === cur) ? cur : (d.find((x) => x.kind === 'torah') ?? d[0])?.id ?? ''));
      },
      () => setNote(t('duel.failed')),
    );
  }, [adults, t]);
  const groups = useMemo(() => {
    return THEMES.map((k) => ({ k, decks: (decks ?? []).filter((d) => d.kind === k).sort((x, y) => (k === 'words' ? x.id.localeCompare(y.id) : 0)) })).filter((g) => g.decks.length);
  }, [decks]);
  const lang = contentLang(locale);
  const theme = decks?.find((d) => d.id === deck)?.kind;
  const pick = (id: string) => {
    setDeck(id);
    saveDuelSet({ deck: id });
  };
  const online = async () => {
    setBusy(true);
    setNote('');
    try {
      const c = await createDuel(deck, lang);
      location.hash = `#/duel/${c}`;
    } catch {
      setNote(t('duel.offline'));
    } finally {
      setBusy(false);
    }
  };
  const local = () => {
    saveDuelSet({ names });
    location.hash = `#/duel/local/${deck}`;
  };
  const typed = code.toUpperCase().replace(/[^A-Z0-9]/g, '');
  return (
    <div className="duel-home">
      <h1>{t('duel.title')}</h1>
      <p className="duel-he he" lang="he">
        אֱמֶת אוֹ שֶׁקֶר
      </p>
      <p className="duel-lead">{t('duel.lead')}</p>
      <section className="duel-step">
        <h2>{t('duel.theme')}</h2>
        {!decks && !note && <p className="duel-note">…</p>}
        {/* one dropdown: theme groups, and inside each — its decks (words — by level); owner, 16.12.2026 */}
        {decks && (
          <label className="duel-pick">
            <span className="duel-pick-i" aria-hidden="true">{theme ? THEME_ICON[theme] : ''}</span>
            <select value={deck} onChange={(e) => pick(e.target.value)} aria-label={t('duel.theme')}>
              {groups.map((g) => (
                <optgroup key={g.k} label={t(`lq.group.${g.k}`)}>
                  {g.decks.map((d) => (
                    <option key={d.id} value={d.id}>
                      {short(d.title[lang as 'ru'] ?? d.title.en)}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
            <span className="duel-pick-arrow" aria-hidden="true">▾</span>
          </label>
        )}
        {theme && (
          <p className="duel-pick-note">
            <b>{t(`lq.group.${theme}`)}</b> · {t(`duel.th.${theme}`)}
          </p>
        )}
      </section>
      <section className="duel-step">
        <h2>{t('duel.how')}</h2>
        <div className="duel-ways">
          <a className={'duel-way' + (deck ? '' : ' off')} href={deck ? `#/duel/solo/${deck}` : undefined}>
            <span className="duel-way-i" aria-hidden="true">🙋</span>
            <b>{t('duel.solo')}</b>
            <small>{t('duel.soloP')}</small>
          </a>
          <button type="button" className={'duel-way' + (two ? ' open' : '')} onClick={() => setTwo((x) => !x)} disabled={!deck} aria-expanded={two}>
            <span className="duel-way-i" aria-hidden="true">👥</span>
            <b>{t('duel.local')} ▾</b>
            <small>{t('duel.localP')}</small>
          </button>
          {two && (
            <div className="duel-names">
              {[0, 1].map((k) => (
                <label key={k}>
                  {t('duel.player', { n: k + 1 })}
                  <input value={names[k]} maxLength={20} placeholder={t('duel.player', { n: k + 1 })} onChange={(e) => setNames((n) => (k ? [n[0], e.target.value] : [e.target.value, n[1]]))} />
                </label>
              ))}
              <button type="button" className="btn" onClick={local}>
                {t('duel.start')}
              </button>
            </div>
          )}
          {duelOnline() && (
            <button type="button" className="duel-way" onClick={online} disabled={!deck || busy}>
              <span className="duel-way-i" aria-hidden="true">🌐</span>
              <b>{t('duel.online')}</b>
              <small>{t('duel.onlineP')}</small>
            </button>
          )}
        </div>
        {duelOnline() && (
          <form
            className="duel-code"
            onSubmit={(e) => {
              e.preventDefault();
              if (validCode(typed)) location.hash = `#/duel/${typed}`;
            }}
          >
            <label>
              {t('duel.haveCode')}
              <input value={code} onChange={(e) => setCode(e.target.value)} maxLength={5} autoCapitalize="characters" placeholder="ABCDE" />
            </label>
            <button type="submit" className="btn ghost" disabled={!validCode(typed)}>
              {t('duel.join')}
            </button>
          </form>
        )}
        {note && <p className="duel-note">{note}</p>}
      </section>
    </div>
  );
}

/* ───────── the clock ───────── */

function useNow(on: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!on) return;
    const i = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(i);
  }, [on]);
  return now;
}

/* ───────── one half of the screen: the statement and the two buttons ───────── */

interface HalfProps {
  v: DuelView;
  offset: number;
  act: (m: { t: string; i?: number; v?: boolean; e?: number }) => void;
  /** two halves on one phone: the other's name and score on this half */
  local?: boolean;
  flip?: boolean;
  /** this half makes the sounds (on one phone — only one of the two, not twice) */
  sound?: boolean;
}

/** A number that runs up to its new value (the score). */
function useRunning(to: number) {
  const [n, setN] = useState(to);
  const from = useRef(to);
  useEffect(() => {
    if (still() || from.current === to) {
      from.current = to;
      return setN(to);
    }
    const start = performance.now();
    const a = from.current;
    let raf = 0;
    const step = (t: number) => {
      const k = Math.min(1, (t - start) / 700);
      setN(Math.round(a + (to - a) * (1 - (1 - k) ** 3)));
      if (k < 1) raf = requestAnimationFrame(step);
      else from.current = to;
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return n;
}

/** The clock of a statement: a ring that runs out, the seconds inside; the last five — red, with a tick. */
function Clock({ left, span }: { left: number; span: number }) {
  const sec = Math.ceil(left / 1000);
  const R = 20;
  const C = 2 * Math.PI * R;
  return (
    <span className={'duel-clock' + (sec <= 5 ? ' urgent' : '')} aria-label={`${sec}`}>
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r={R} className="bg" />
        <circle cx="24" cy="24" r={R} className="fg" style={{ strokeDasharray: C, strokeDashoffset: C * (1 - left / span) }} />
      </svg>
      <b key={sec <= 5 ? sec : 'n'} className="num">{sec}</b>
    </span>
  );
}

function Half({ v, offset, act, local, flip, sound = true }: HalfProps) {
  const { t } = useI18n();
  const live = v.phase === 'question' || v.phase === 'reveal';
  const now = useNow(live) + offset;
  const me = v.me!;
  const st = v.st;
  const before = !!st && now < st.shown;
  const left = st ? Math.max(0, st.deadline - now) : 0;
  const span = st ? st.deadline - st.shown : 1;
  const count = st ? Math.ceil((st.shown - now) / 1000) : 0;
  const secs = Math.ceil(left / 1000);
  const score = useRunning(me.score);
  const card = useRef<HTMLDivElement>(null);
  const [picked, setPicked] = useState<{ i: number; v: boolean } | null>(null);
  const [streak, setStreak] = useState(0);
  const say = (fx: Parameters<typeof sfx>[0]) => sound && sfx(fx);

  // the countdown before a statement: a tick a second, «go» when it opens
  const lastCount = useRef(0);
  useEffect(() => {
    if (v.phase !== 'question' || !st) return;
    if (before && count !== lastCount.current) {
      lastCount.current = count;
      say('tick');
    } else if (!before && lastCount.current) {
      lastCount.current = 0;
      say('go');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [before, count, v.phase]);
  // the last five seconds tick
  const lastSec = useRef(0);
  useEffect(() => {
    if (v.phase === 'question' && !before && !me.done && secs <= 5 && secs > 0 && secs !== lastSec.current) {
      lastSec.current = secs;
      say('urgent');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secs, v.phase, before, me.done]);
  // the answers open: the sound, the flash, a streak of right answers
  const shownFor = useRef(-1);
  useEffect(() => {
    if (v.phase !== 'reveal' || !v.reveal || shownFor.current === v.i) return;
    shownFor.current = v.i;
    const right = me.pick === v.reveal.t;
    const next = right ? streak + 1 : 0;
    setStreak(next);
    if (me.pick !== undefined && sound) feedback(right ? (next >= 3 ? 'combo' : 'right') : 'wrong', next, card.current);
    else if (me.pick !== undefined) flash(card.current, right ? 'right' : 'wrong');
    if (right) markStudied();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v.phase, v.i, v.reveal, me.pick]);
  // a new game — the streak from nothing
  useEffect(() => setStreak(0), [v.game]);

  const answer = (x: boolean) => {
    setPicked({ i: v.i, v: x });
    say('lock');
    act({ t: 'answer', i: v.i, v: x });
  };
  const mine = picked?.i === v.i ? picked.v : me.pick;
  const truth = v.reveal?.t;

  return (
    <section className={'duel-half' + (flip ? ' flip' : '')}>
      <header className="duel-bar">
        <span className="duel-me">
          {me.name} <b className="num duel-score">{score}</b>
        </span>
        {streak >= 2 && v.phase !== 'final' && (
          <span className="duel-streak" key={streak}>
            🔥 {t('duel.streak', { n: streak })}
          </span>
        )}
        {local && v.them && (
          <span className="duel-other">
            {v.them.name} <b className="num">{v.them.score}</b>
          </span>
        )}
        <span className="duel-count">{t('duel.of', { i: v.i + 1, n: v.n })}</span>
        {v.phase === 'question' && !before && st && <Clock left={left} span={span} />}
      </header>
      {v.n > 0 && v.phase !== 'final' && (
        <div className="duel-dots-row" aria-hidden="true">
          {Array.from({ length: v.n }, (_, k) => (
            <i key={k} className={k < v.i ? 'past' : k === v.i ? 'now' : ''} />
          ))}
        </div>
      )}
      {st && v.phase !== 'final' && (
        before ? (
          <div className="duel-countdown" aria-live="polite">
            <span>{t('duel.getReady')}</span>
            <b key={count} className="num">{count}</b>
          </div>
        ) : (
          <div ref={card} key={`${v.game}:${v.i}`} className={'duel-card in' + (v.phase === 'reveal' ? (mine === undefined ? ' late' : mine === truth ? ' ok' : ' bad') : '') + (v.phase === 'question' && secs <= 5 && !me.done ? ' hurry' : '')}>
            <p className="duel-q">
              <Text s={st.q} />
            </p>
            {st.among && (
              <p className="duel-among">
                {st.among.map((x, k) => (
                  <span key={k}>
                    {k > 0 && ' · '}
                    <Text s={x} />
                  </span>
                ))}
              </p>
            )}
            <p className="duel-o">
              <Text s={st.o} />
            </p>
            {v.phase === 'reveal' && truth !== undefined && <span className={'duel-stamp ' + (truth ? 'yes' : 'no')}>{truth ? t('duel.true') : t('duel.false')}</span>}
            {v.phase === 'reveal' && !!me.got && <span className="duel-fly num">+{me.got}</span>}
          </div>
        )
      )}
      {v.phase === 'question' && !before && (
        <div className="duel-buttons">
          <button type="button" className={'duel-tf yes' + (mine === true ? ' chosen' : mine === false ? ' dim' : '')} disabled={mine !== undefined} onClick={() => answer(true)}>
            ✓ {t('duel.true')}
          </button>
          <button type="button" className={'duel-tf no' + (mine === false ? ' chosen' : mine === true ? ' dim' : '')} disabled={mine !== undefined} onClick={() => answer(false)}>
            ✗ {t('duel.false')}
          </button>
          {mine !== undefined && <p className="duel-wait">{local || !v.them ? t('duel.answeredMe') : t('duel.waitThem')}</p>}
        </div>
      )}
      {v.phase === 'reveal' && v.reveal && <Reveal v={v} act={act} me={me} />}
      {v.phase === 'final' && <Final v={v} act={act} local={local} sound={sound} />}
    </section>
  );
}

function Reveal({ v, act, me }: { v: DuelView; act: HalfProps['act']; me: SeatView }) {
  const { t } = useI18n();
  const r = v.reveal!;
  const right = me.pick === r.t;
  return (
    <div className={'duel-reveal ' + (me.pick === undefined ? 'late' : right ? 'ok' : 'bad')}>
      <p className="duel-verdict">
        <b>{me.pick === undefined ? t('duel.late') : right ? t('duel.right') : t('duel.wrong')}</b>
      </p>
      {!r.t && (
        <p className="duel-truth">
          {t('duel.rightAns')} <b><Text s={r.right} /></b>
        </p>
      )}
      {r.ex && (
        <p className="duel-ex">
          <Text s={r.ex} />
        </p>
      )}
      <button type="button" className="btn" disabled={me.ready} onClick={() => act({ t: 'next', i: v.i })}>
        {me.ready ? t('duel.waitNext') : t('duel.next')}
      </button>
    </div>
  );
}

function Final({ v, act, local, sound }: { v: DuelView; act: HalfProps['act']; local?: boolean; sound?: boolean }) {
  const { t } = useI18n();
  const adults = useMode() === 'adults';
  const me = v.me!;
  const them = v.them;
  const rights = v.log?.filter((x) => x.me === x.t).length ?? 0;
  const won = !them || me.score >= them.score;
  const head = !them ? t('duel.soloScore', { n: me.score }) : me.score === them.score ? t('duel.draw') : t('duel.win', { name: me.score > them.score ? me.name : them.name });
  const score = useRunning(me.score);
  // 8 of 10 and more — +3 Pelecoin, one per theme a day (owner, 16.12.2026); on one phone — the lower half takes it
  const game = useGame();
  const good = rights >= Math.ceil(v.n * WIN_SHARE);
  const [coin, setCoin] = useState<'won' | 'had' | null>(null);
  useEffect(() => {
    if (!good || !game || (local && !sound)) return;
    setCoin(earn('answer', `du:${localToday()}:${v.title}`) ? 'won' : 'had');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v.game, good]);
  // the end: fanfares and confetti — the more right answers, the more
  const done = useRef(-1);
  useEffect(() => {
    if (done.current === v.game || !sound) return;
    done.current = v.game;
    const great = rights === v.n || (them ? me.score > them.score : rights >= Math.ceil(v.n * 0.7));
    feedback(rights === v.n ? 'perfect' : 'finish', 0, null);
    if (!still()) celebrate(great ? 'grand' : rights >= v.n / 2 ? 'big' : 'small', adults);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v.game]);
  return (
    <div className="duel-final">
      <p className={'duel-cup' + (won ? ' won' : '')} aria-hidden="true">{won ? '🏆' : '🌱'}</p>
      <h2>{head}</h2>
      <p className="duel-big num">{score}</p>
      <p className="duel-sum">
        {t('duel.rights', { n: rights, of: v.n })}
        {them && (
          <>
            {' · '}
            {me.name} <b className="num">{me.score}</b> — {them.name} <b className="num">{them.score}</b>
          </>
        )}
      </p>
      {game && (
        <p className={'duel-coin' + (coin === 'won' ? ' won' : '')}>
          🪙 {coin === 'won' ? t('duel.coinWon', { n: Math.ceil(v.n * WIN_SHARE), of: v.n }) : coin === 'had' ? t('duel.coinHad') : t('duel.coinHint', { n: Math.ceil(v.n * WIN_SHARE), of: v.n })}
        </p>
      )}
      <div className="duel-final-btns">
        <button type="button" className="btn" disabled={me.again} onClick={() => act({ t: 'again' })}>
          {me.again ? t('duel.waitAgain') : t('duel.again')}
        </button>
        <a className="btn ghost" href="#/duel">
          {t('duel.another')}
        </a>
      </div>
      {!local && v.log && (
        <details className="duel-log">
          <summary>{t('duel.log')} ▾</summary>
          <ol>
            {v.log.map((x, k) => (
              <li key={k}>
                <Text s={x.q} /> — <b><Text s={x.o} /></b>{' '}
                <span className={x.t ? 'yes' : 'no'}>{x.t ? t('duel.true') : t('duel.false')}</span>{' '}
                <span aria-label={t('duel.you')}>{x.me === undefined ? '—' : x.me === x.t ? '✓' : '✗'}</span>
                {them && <span> · {them.name} {x.them === undefined ? '—' : x.them === x.t ? '✓' : '✗'}</span>}
              </li>
            ))}
          </ol>
        </details>
      )}
    </div>
  );
}

/** 🔊 / 🔇 — the sounds of the games (shared with «Святой язык» and the other games). */
function SoundToggle() {
  const { t } = useI18n();
  const [on, setOn] = useState(soundOn());
  return (
    <button type="button" className="duel-sound" aria-pressed={on} aria-label={t(on ? 'duel.soundOff' : 'duel.soundOn')} title={t(on ? 'duel.soundOff' : 'duel.soundOn')} onClick={() => { setSound(!on); setOn(!on); }}>
      {on ? '🔊' : '🔇'}
    </button>
  );
}

/* ───────── on this device: alone or two on one phone ───────── */

function LocalGame({ deckId, solo }: { deckId: string; solo: boolean }) {
  const { t, locale } = useI18n();
  const { me: account } = useAccount();
  const [deck, setDeck] = useState<QuizDeck | null>(null);
  const [err, setErr] = useState(false);
  useEffect(() => {
    loadDeck(deckId, contentLang(locale)).then(setDeck, () => setErr(true));
  }, [deckId, locale]);
  const saved = duelSet().names ?? ['', ''];
  const names = solo ? [account?.user.nick || t('duel.you')] : [saved[0].trim() || t('duel.player', { n: 1 }), saved[1].trim() || t('duel.player', { n: 2 })];
  const game = useLocalDuel(deck, names, solo);
  if (err) return <p className="duel-note">{t('duel.failed')} — <a href="#/duel">{t('duel.another')}</a></p>;
  if (!game.ready) return <p className="duel-note">…</p>;
  const a = game.viewOf(LOCAL_PIDS[0])!;
  if (solo)
    return (
      <div className="duel-board solo">
        <SoundToggle />
        <Half v={a} offset={0} act={(m) => game.act('a', m)} />
      </div>
    );
  const b = game.viewOf(LOCAL_PIDS[1])!;
  return (
    <div className="duel-board two">
      <SoundToggle />
      <Half v={b} offset={0} act={(m) => game.act('b', m)} local flip sound={false} />
      <Half v={a} offset={0} act={(m) => game.act('a', m)} local />
    </div>
  );
}

/* ───────── online: the friend's live half above, mine below ───────── */

const roomLink = (code: string) => (ref: Ref) => `${location.origin}${location.pathname}?ref=${ref}#/duel/${code}`;

function OnlineGame({ code }: { code: string }) {
  const { t } = useI18n();
  const { me: account } = useAccount();
  const [{ pid, name: was }] = useState(() => duelPlayer(code));
  const { view, status, error, send, offset } = useDuelRoom(code, pid);
  const [name, setName] = useState(was || account?.user.nick || '');
  const joined = !!view?.me;
  const hello = (n: string) => {
    if (!n.trim()) return;
    rememberDuelName(code, pid, n.trim());
    send({ t: 'hello', name: n.trim() });
  };
  // a name from before (a reload, an account): sit down at once
  useEffect(() => {
    if (status === 'open' && view && !view.me && (was || account?.user.nick) && view.phase === 'lobby') hello(was || account?.user.nick || '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, !!view]);
  if (status === 'closed') return <p className="duel-note">{t('duel.closed')} — <a href="#/duel">{t('duel.another')}</a></p>;
  if (!view) return <p className="duel-note">{status === 'lost' ? t('duel.lost') : '…'}</p>;
  if (!joined)
    return (
      <form
        className="duel-enter"
        onSubmit={(e) => {
          e.preventDefault();
          hello(name);
        }}
      >
        <h1>{t('duel.title')}</h1>
        <p className="duel-lead">{t('duel.lead')}</p>
        {error === 'full' ? (
          <p className="duel-note">{t('duel.full')}</p>
        ) : (
          <>
            <label>
              {t('duel.yourName')}
              <input value={name} onChange={(e) => setName(e.target.value)} maxLength={20} autoComplete="nickname" placeholder={t('duel.namePh')} />
            </label>
            <button type="submit" className="btn" disabled={!name.trim()}>
              {t('duel.enter')}
            </button>
          </>
        )}
      </form>
    );
  return (
    <div className="duel-board online">
      {status === 'lost' && <p className="duel-lost">{t('duel.lost')}</p>}
      {view.phase === 'lobby' ? <Invite code={code} /> : view.them && <TheirHalf v={view} offset={offset.current} />}
      <Half v={view} offset={offset.current} act={(m) => send(m)} />
      {view.phase !== 'lobby' && <Reactions v={view} send={send} />}
    </div>
  );
}

/** The friend's half: what they do, live. */
function TheirHalf({ v, offset }: { v: DuelView; offset: number }) {
  const { t } = useI18n();
  const them = v.them!;
  const now = useNow(v.phase === 'question') + offset;
  const thinking = v.phase === 'question' && v.st && now >= v.st.shown && !them.done;
  const shown = v.phase === 'reveal' && them.pick !== undefined;
  const right = shown && v.reveal && them.pick === v.reveal.t;
  // the friend answered / sent a reaction — a soft click on this phone
  const was = useRef({ done: them.done, r: them.react?.[1] });
  useEffect(() => {
    if ((them.done && !was.current.done) || (them.react && them.react[1] !== was.current.r)) sfx(them.done && !was.current.done ? 'lock' : 'pop');
    was.current = { done: them.done, r: them.react?.[1] };
  }, [them.done, them.react]);
  return (
    <section className={'duel-them' + (them.done ? ' done' : '') + (shown ? (right ? ' ok' : ' bad') : '')} aria-live="polite">
      <header className="duel-bar">
        <span className="duel-me">
          {them.name} <b className="num">{them.score}</b>
        </span>
        <span className="duel-count">{t('duel.chavruta')}</span>
      </header>
      <div className="duel-them-state">
        {v.phase === 'final' ? (
          <span>{them.again ? t('duel.theyAgain') : '…'}</span>
        ) : shown ? (
          <span className="duel-them-pick">
            {them.pick ? '✓ ' + t('duel.true') : '✗ ' + t('duel.false')}
            {!!them.got && <b className="duel-plus num">+{them.got}</b>}
          </span>
        ) : v.phase === 'reveal' ? (
          <span>{them.ready ? t('duel.theyNext') : t('duel.late')}</span>
        ) : them.done ? (
          <span className="duel-them-seal">🔒 {t('duel.theyAnswered', { s: ((them.ms ?? 0) / 1000).toFixed(1) })}</span>
        ) : thinking ? (
          <span className="duel-dots">{t('duel.thinking')}</span>
        ) : (
          <span>{t('duel.getReady')}</span>
        )}
        <Bubble r={them.react} />
      </div>
    </section>
  );
}

/** A reaction floats up for 2.5 s. */
function Bubble({ r }: { r?: [number, number] }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (!r) return;
    setShow(true);
    const tm = setTimeout(() => setShow(false), 2500);
    return () => clearTimeout(tm);
  }, [r?.[1]]);
  return show && r ? <span className="duel-bubble" key={r[1]} aria-hidden="true">{REACTIONS[r[0]]}</span> : null;
}

function Reactions({ v, send }: { v: DuelView; send: (m: object) => void }) {
  const { t } = useI18n();
  return (
    <div className="duel-reacts" role="group" aria-label={t('duel.react')}>
      {REACTIONS.map((e, k) => (
        <button key={k} type="button" onClick={() => send({ t: 'react', e: k })}>
          {e}
        </button>
      ))}
      <SoundToggle />
      <Bubble r={v.me?.react} />
    </div>
  );
}

function Invite({ code }: { code: string }) {
  const { t } = useI18n();
  const link = roomLink(code);
  const [copied, setCopied] = useState(false);
  const msg = (ref: Ref) => t('duel.inviteMsg', { link: link(ref) });
  const go = () => track('share');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link('copy'));
      setCopied(true);
      go();
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt(t('share.copy'), link('copy'));
    }
  };
  return (
    <section className="duel-invite">
      <h2>{t('duel.invite')}</h2>
      <p>{t('duel.inviteP')}</p>
      <div className="duel-invite-row">
        <QrCode value={link('qr')} size={132} title={t('duel.invite')} />
        <div>
          <span className="duel-code-l">{t('duel.code')}</span>
          <strong className="duel-code-v">{code}</strong>
        </div>
      </div>
      <div className="duel-share">
        {'share' in navigator && (
          <button type="button" className="btn" onClick={() => { go(); navigator.share({ text: msg('share') }).catch(() => {}); }}>
            {t('share.more')}
          </button>
        )}
        <a className="btn ghost" href={'https://wa.me/?text=' + encodeURIComponent(msg('wa'))} target="_blank" rel="noopener noreferrer" onClick={go}>WhatsApp</a>
        <a className="btn ghost" href={`https://t.me/share/url?url=${encodeURIComponent(link('tg'))}&text=${encodeURIComponent(t('duel.title'))}`} target="_blank" rel="noopener noreferrer" onClick={go}>Telegram</a>
        <button type="button" className="btn ghost" onClick={copy}>{t(copied ? 'share.copied' : 'share.copy')}</button>
      </div>
    </section>
  );
}
