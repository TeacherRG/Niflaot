import { useEffect, useMemo, useRef, useState } from 'react';
import { useI18n } from '../i18n';
import { TopBar } from './TopBar';
import { HebrewRuns } from './Hebrew';
import { useMode } from '../core/mode';
import { useAccount } from '../core/account';
import { markStudied } from '../core/habit';
import { earn, useGame } from '../core/coins';
import { localToday } from '../core/tanakh';
import { celebrate, feedback, flash, sfx, still } from '../core/fx';
import { REACTIONS, localView, validCode, type DuelView, type SeatView } from '../core/duel';
import type { QuizDeck } from '../core/quizGame';
import type { DeckInfo, DeckKind } from '../core/quizDecks';
import { createDuel, duelOnline, duelPlayer, duelSet, loadDeck, loadDuelDecks, LOCAL_PIDS, rememberDuelName, saveDuelSet, useDuelRoom, useLocalDuel } from '../core/liveDuel';
import { Bubble, Clock, contentLang, Invite, Lobby, KEYS_LEFT, KEYS_RIGHT, type Keys, SoundToggle, useKeys, useNow, useRunning, watchSides } from './DuelParts';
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
  /** keys of this player at a computer */
  keys?: Keys;
}

function Half({ v, offset, act, local, flip, sound = true, keys }: HalfProps) {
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
  // how each statement went for me: the dots of the progress row are coloured by it
  const [marks, setMarks] = useState<('ok' | 'bad' | 'late')[]>([]);
  // alone or online — the half is the whole screen: a big card, big buttons at the thumb, the tally
  const full = !local;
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
    setMarks((m) => {
      const c = m.slice();
      c[v.i] = me.pick === undefined ? 'late' : right ? 'ok' : 'bad';
      return c;
    });
    if (me.pick !== undefined && sound) feedback(right ? (next >= 3 ? 'combo' : 'right') : 'wrong', next, card.current);
    else if (me.pick !== undefined) flash(card.current, right ? 'right' : 'wrong');
    if (right) markStudied();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v.phase, v.i, v.reveal, me.pick]);
  // a new game — the streak from nothing
  useEffect(() => {
    setStreak(0);
    setMarks([]);
  }, [v.game]);
  const rights = marks.filter((x) => x === 'ok').length;
  const misses = marks.filter((x) => x && x !== 'ok').length;
  // online with friends: everybody's score in one row, the leader first
  const ranks = !local && v.others.length > 0 ? [{ ...me, mine: true }, ...v.others.map((o) => ({ ...o, mine: false }))].sort((x, y) => y.score - x.score) : null;

  const answer = (x: boolean) => {
    setPicked({ i: v.i, v: x });
    say('lock');
    act({ t: 'answer', i: v.i, v: x });
  };
  const mine = picked?.i === v.i ? picked.v : me.pick;
  const truth = v.reveal?.t;

  // at a computer: each player answers with own keys
  const keyState = useRef({ v, before, mine, answer, act });
  keyState.current = { v, before, mine, answer, act };
  useKeys(keys, (which) => {
    const k = keyState.current;
    if (which !== 'n') {
      if (k.v.phase === 'question' && !k.before && k.mine === undefined) k.answer(which === 't');
    } else if (k.v.phase === 'reveal' && !k.v.me!.ready) k.act({ t: 'next', i: k.v.i });
    else if (k.v.phase === 'final' && !k.v.me!.again) k.act({ t: 'again' });
  });

  return (
    <section className={'duel-half' + (flip ? ' flip' : '') + (full ? ' full' : '')}>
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
            <i key={k} className={(k < v.i || (k === v.i && v.phase === 'reveal')) && marks[k] ? marks[k] : k < v.i ? 'past' : k === v.i ? 'now' : ''} />
          ))}
        </div>
      )}
      {full && v.phase !== 'final' && (
        <div className="duel-info">
          {v.title && <span className="duel-topic">{v.title}</span>}
          <span className="duel-tally num" aria-label={`${t('duel.right')} ${rights}, ${t('duel.wrong')} ${misses}`}>
            <span className="yes">✓ {rights}</span>
            <span className="no">✗ {misses}</span>
          </span>
        </div>
      )}
      {ranks && v.phase !== 'final' && (
        <ol className="duel-ranks">
          {ranks.map((p, k) => (
            <li key={k} className={p.mine ? 'mine' : ''}>
              <span aria-hidden="true">{k < 3 ? ['🥇', '🥈', '🥉'][k] : k + 1}</span>
              <span className="duel-ranks-n">{p.name}</span>
              <b className="num">{p.score}</b>
            </li>
          ))}
        </ol>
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
              {v.phase === 'reveal' && truth !== undefined && <span className={'duel-stamp ' + (truth ? 'yes' : 'no')}>{truth ? t('duel.true') : t('duel.false')}</span>}
            </p>
            {v.phase === 'reveal' && !!me.got && <span className="duel-fly num">+{me.got}</span>}
          </div>
        )
      )}
      {v.phase === 'question' && !before && (
        <div className="duel-buttons">
          <button type="button" className={'duel-tf yes' + (mine === true ? ' chosen' : mine === false ? ' dim' : '')} disabled={mine !== undefined} onClick={() => answer(true)}>
            <span className="duel-tf-i" aria-hidden="true">✓</span> {t('duel.true')}
            {keys && <kbd className="duel-key">{keys.label[0]}</kbd>}
          </button>
          <button type="button" className={'duel-tf no' + (mine === false ? ' chosen' : mine === true ? ' dim' : '')} disabled={mine !== undefined} onClick={() => answer(false)}>
            <span className="duel-tf-i" aria-hidden="true">✗</span> {t('duel.false')}
            {keys && <kbd className="duel-key">{keys.label[1]}</kbd>}
          </button>
          {mine !== undefined && <p className="duel-wait">{local || !v.them ? t('duel.answeredMe') : t('duel.waitThem')}</p>}
        </div>
      )}
      {v.phase === 'reveal' && v.reveal && <Reveal v={v} act={act} me={me} />}
      {v.phase === 'final' && <Final v={v} act={act} local={local} sound={sound} />}
      {keys && v.phase !== 'final' && <p className="duel-keys">{t('duel.keys', { t: keys.label[0], f: keys.label[1], n: keys.label[2] })}</p>}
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
        <span className="duel-verdict-i" aria-hidden="true">{me.pick === undefined ? '⏱' : right ? '✓' : '✗'}</span>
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
  // everyone at the table: me and the friends, by points (owner, 16.12.2026: «игры не только на двоих»)
  const table = [{ s: me, r: rights, mine: true }, ...v.others.map((s, k) => ({ s, r: v.log?.filter((x) => x.oth[k] === x.t).length ?? 0, mine: false }))].sort((a, b) => b.s.score - a.s.score);
  const top = table[0];
  const tie = table.length > 1 && table[1].s.score === top.s.score;
  const won = !them || me.score >= top.s.score;
  const head = !them ? t('duel.soloScore', { n: me.score }) : tie ? t('duel.draw') : t('duel.win', { name: top.s.name });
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
    const great = rights === v.n || (them ? won && !tie : rights >= Math.ceil(v.n * 0.7));
    feedback(rights === v.n ? 'perfect' : 'finish', 0, null);
    if (!still()) celebrate(great ? 'grand' : rights >= v.n / 2 ? 'big' : 'small', adults);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v.game]);
  return (
    <div className="duel-final">
      <p className={'duel-cup' + (won ? ' won' : '')} aria-hidden="true">{!them ? '🏆' : tie ? '🤝' : won ? '🏆' : '🤝'}</p>
      <h2>{head}</h2>
      {them ? (
        // two: a small table — who, points, right answers; the winner first, «you» marked (owner, 16.12.2026: the big
        // number under «X wins!» was the loser's own score — read as the winner's)
        <ol className="duel-table">
          {table.map(({ s: x, r, mine }, k) => (
            <li key={k} className={(mine ? 'mine' : '') + (k === 0 && !tie ? ' top' : '')}>
              <span className="duel-table-who">
                {k === 0 && !tie ? '🏆 ' : table.length > 2 ? `${k + 1}. ` : ''}
                {x.name}
                {mine && <small> ({t('duel.you')})</small>}
              </span>
              <b className="num">{mine ? score : x.score}</b>
              <small className="duel-table-r">{t('duel.rights', { n: r, of: v.n })}</small>
            </li>
          ))}
        </ol>
      ) : (
        <>
          <p className="duel-big num">{score}</p>
          <p className="duel-sum">{t('duel.rights', { n: rights, of: v.n })}</p>
        </>
      )}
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
                {v.others.map((o, j) => (
                  <span key={j}> · {o.name} {x.oth[j] === undefined ? '—' : x.oth[j] === x.t ? '✓' : '✗'}</span>
                ))}
              </li>
            ))}
          </ol>
        </details>
      )}
    </div>
  );
}

/* ───────── on this device: alone or two on one device ───────── */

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
  // keys by where the half is: the left one (or the upper one) — A / D, the other — the arrows
  const [bLeft, setBLeft] = useState(true);
  if (err) return <p className="duel-note">{t('duel.failed')} — <a href="#/duel">{t('duel.another')}</a></p>;
  if (!game.ready) return <p className="duel-note">…</p>;
  const a = game.viewOf(LOCAL_PIDS[0])!;
  if (solo)
    return (
      <div className="duel-board solo">
        <SoundToggle />
        <Half v={a} offset={0} act={(m) => game.act('a', m)} keys={KEYS_RIGHT} />
      </div>
    );
  const b = game.viewOf(LOCAL_PIDS[1])!;
  return (
    <div className="duel-board two" ref={(el) => watchSides(el, setBLeft)}>
      <SoundToggle />
      <Half v={b} offset={0} act={(m) => game.act('b', m)} local flip sound={false} keys={bLeft ? KEYS_LEFT : KEYS_RIGHT} />
      <Half v={a} offset={0} act={(m) => game.act('a', m)} local keys={bLeft ? KEYS_RIGHT : KEYS_LEFT} />
    </div>
  );
}

/* ───────── online: the friend's live half above, mine below ───────── */

function OnlineGame({ code }: { code: string }) {
  const { t, locale } = useI18n();
  const { me: account } = useAccount();
  const [{ pid, name: was }] = useState(() => duelPlayer(code));
  const { view: raw, status, error, send, offset } = useDuelRoom(code, pid);
  // the friend's site may be in another language: the statements — from the deck in mine
  const lang = contentLang(locale);
  const deckId = raw?.deck;
  const [deck, setDeck] = useState<QuizDeck | null>(null);
  useEffect(() => {
    if (!deckId || !raw || raw.lang === lang) return setDeck(null);
    let live = true;
    loadDeck(deckId, lang).then((d) => live && setDeck(d), () => {});
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deckId, lang, raw?.lang]);
  const view = raw && deck && deck.id === raw.deck ? localView(raw, deck) : raw;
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
        {error === 'full' || error === 'busy' ? (
          <p className="duel-note">{t(error === 'full' ? 'duel.full' : 'duel.busy')}</p>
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
      {view.phase === 'lobby' ? (
        <>
          <Invite code={code} />
          <Lobby me={view.me!.name} others={view.others} host={view.host} onStart={() => send({ t: 'start' })} />
        </>
      ) : (
        view.others.length > 0 && (
          <div className={view.others.length > 1 ? 'duel-friends' : ''}>
            {view.others.map((s, k) => (
              <TheirHalf key={k} v={view} them={s} k={k} offset={offset.current} />
            ))}
          </div>
        )
      )}
      <Half v={view} offset={offset.current} act={(m) => send(m)} />
      {view.phase !== 'lobby' && <Reactions v={view} send={send} />}
    </div>
  );
}

/** The friend's half: what they do, live. */
function TheirHalf({ v, them, k, offset }: { v: DuelView; them: SeatView; k: number; offset: number }) {
  const { t } = useI18n();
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
          <span>{them.again ? t('duel.theyAgain') : t('duel.theyDone', { n: v.log?.filter((x) => x.oth[k] === x.t).length ?? 0, of: v.n })}</span>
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
