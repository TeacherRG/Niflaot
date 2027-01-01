import { useEffect, useMemo, useRef, useState } from 'react';
import { useI18n } from '../i18n';
import { AllGamesLink } from './GamesList';
import { Bubble, GameBalanceLine, Invite, Lobby, RoomScore, SoundToggle, useNow } from './DuelParts';
import { clockText } from './GameKit';
import { useMode } from '../core/mode';
import { useAccount } from '../core/account';
import { markStudied, todayIso } from '../core/habit';
import { earn } from '../core/coins';
import { celebrate, sfx } from '../core/fx';
import { rng } from '../core/groups';
import { isRaceGame } from '../core/race';
import { MAX_SEATS, REACTIONS, ROOM_GAMES, SNAKE_POINTS, seatsMax, type RaceView } from '../core/raceRoom';
import { duelPlayer, rememberDuelName } from '../core/liveDuel';
import { raceOnline, useRaceRoom } from '../core/liveRace';
import { Board, Countdown, GAMES, Half, Learn, ReadyGate, WordLine, makeTask, useRaceBase, warmPics } from './RaceBoards';

/**
 * «Кто быстрее» — каждый на своём экране (`#/race/<код>`; владелец, 31.12.2026): комната до 8 игроков (змейка — двое). Правила —
 * src/core/raceRoom.ts, сервер — assistant/src/raceRoom.ts. Доска — та же, что на одном экране (RaceBoards.tsx), во весь экран;
 * сверху — сколько прошли друзья. Змейка — «Шореш-Лаб» в iframe (`?net=<место>`): страница передаёт поле и повороты через комнату.
 */
export function RaceOnline({ code }: { code: string }) {
  const { t } = useI18n();
  if (!raceOnline()) return <p className="duel-note">{t('duel.offline')}</p>;
  return <Room code={code} />;
}

type Send = (m: object) => void;

function Room({ code }: { code: string }) {
  const { t } = useI18n();
  const { me: account } = useAccount();
  const [{ pid, name: was }] = useState(() => duelPlayer(code));
  const relay = useRef<(m: unknown) => void>(() => {});
  const { view, status, error, send, offset } = useRaceRoom(code, pid, (m) => relay.current(m));
  const [name, setName] = useState(was || account?.user.nick || '');
  const hello = (n: string) => {
    if (!n.trim()) return;
    rememberDuelName(code, pid, n.trim());
    send({ t: 'hello', name: n.trim(), r: 1 });
  };
  useEffect(() => {
    if (status === 'open' && view && view.me < 0 && (was || account?.user.nick) && view.phase === 'lobby') hello(was || account?.user.nick || '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, !!view]);
  if (status === 'closed')
    return (
      <p className="duel-note">
        {t('duel.closed')} — <a href="#/race">{t('race.other')}</a>
      </p>
    );
  if (!view) return <p className="duel-note">{status === 'lost' ? t('duel.lost') : '…'}</p>;
  const title = t(GAMES[view.game].name);
  if (view.me < 0)
    return (
      <form
        className="duel-enter"
        onSubmit={(e) => {
          e.preventDefault();
          hello(name);
        }}
      >
        <AllGamesLink />
        <h1>{t('race.title')}</h1>
        <p className="duel-lead">{title}</p>
        {error === 'full' || error === 'busy' ? (
          <p className="duel-note">{t(error === 'full' ? (view.game === 'snake' ? 'race.tooMany' : 'duel.full') : 'duel.busy')}</p>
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
  const others = view.seats.filter((_, k) => k !== view.me);
  const lost = status === 'lost' && <p className="duel-lost">{t('duel.lost')}</p>;
  if (view.phase === 'lobby')
    return (
      <div className="duel-home">
        <AllGamesLink />
        <h1>
          <span aria-hidden="true">{GAMES[view.game].icon}</span> {title}
        </h1>
        {lost}
        <Invite code={code} path="race" msgKey="race.inviteMsg" title={t('race.title')} />
        <Lobby me={view.seats[view.me].name} room={view.seats[view.me].room} others={others} host={view.me === 0} onStart={() => send({ t: 'start' })} />
      </div>
    );
  return (
    <>
      {lost}
      {view.phase === 'play' && view.game === 'snake' ? (
        <SnakeFrame key={view.n} seat={view.me} send={send} relay={relay} />
      ) : (
        <Play key={view.n} v={view} send={send} offset={offset.current} />
      )}
    </>
  );
}

/** the race and its end: they share the task — the end shows what was learned */
function Play({ v, send, offset }: { v: RaceView; send: Send; offset: number }) {
  const { t } = useI18n();
  const game = isRaceGame(v.game) ? v.game : null;
  const base = useRaceBase(game);
  // everybody builds all the tasks from the seed of the room and takes the one of their seat; always for a full table —
  // so the tasks don't depend on how many have come
  const task = useMemo(() => (base ? makeTask(base, rng(v.seed), MAX_SEATS, [], undefined, v.mix ? { mix: v.mix, k: v.k ?? 0 } : undefined) : null), [base, v.seed, v.mix, v.k]);
  useEffect(() => {
    if (task) warmPics(task, v.me);
  }, [task, v.me]);
  const now = useNow(v.phase === 'play' || v.phase === 'ready') + offset;
  const left = v.at - now;
  const count = Math.ceil(left / 1000);
  const me = v.seats[v.me];
  // done or out is said once; the room answers with the end
  const [sent, setSent] = useState(false);
  useEffect(() => {
    if (v.phase === 'play' && task) sfx(count > 0 ? 'tick' : 'go');
  }, [Math.max(0, count), !!task]); // eslint-disable-line react-hooks/exhaustive-deps
  const others = v.seats.map((s, k) => ({ s, k })).filter((x) => x.k !== v.me);

  if (v.phase === 'final')
    return <Final v={v} send={send} learn={task && base ? <Learn task={task} k={v.me} dict={base.dict} /> : null} />;
  if (v.phase === 'ready') {
    const wait = v.seats.filter((s) => !s.ready).map((s) => s.name);
    return (
      <div className="duel-home">
        <h1>{t(GAMES[v.game].name)}</h1>
        {/* the button — when the task is loaded: nobody starts with an empty board */}
        <ReadyGate game={v.game} on={!!me.ready} wait={wait} keys={game ? 'race.keysOne' : undefined} onReady={!game || task ? () => send({ t: 'ready' }) : undefined}>
          <ul className="duel-lobby-list">
            {v.seats.map((s, k) => (
              <li key={k} className={k === v.me ? 'mine' : ''}>
                {s.ready ? '✓' : '…'} {s.name}
              </li>
            ))}
          </ul>
          {v.me === 0 && v.seats.length - wait.length > 1 && now >= (v.waitTill ?? 0) && (
            <button type="button" className="btn ghost" onClick={() => send({ t: 'without' })}>
              {t('race.without')}
            </button>
          )}
        </ReadyGate>
        <AllGamesLink />
      </div>
    );
  }
  if (!base || !task || !game) return <p className="duel-note">{t('grp.loading')}</p>;
  const live = left <= 0 && !me.out && !sent;
  return (
    <div className="duel-board two rc-board rc-online">
      <ul className={`rc-others${others.length > 3 ? ' many' : ''}`}>
        {others.map(({ s, k }) => (
          <li key={k} aria-label={`${s.name}: ${t('race.percent', { n: s.p })}`}>
            <span className="rc-other-name">{s.name}</span>
            <span className="rc-bar" aria-hidden="true">
              <i style={{ width: `${s.p}%` }} />
            </span>
            <Bubble r={s.react} />
          </li>
        ))}
        <li className="rc-sound">
          <SoundToggle />
        </li>
      </ul>
      <Half flip={false} side="right" name={me.name} wins={null} ms={Math.max(0, now - v.at)}>
        <Board
          task={task}
          k={v.me}
          dict={base.dict}
          live={live}
          way={(p) => send({ t: 'p', p: Math.min(99, p) })}
          done={() => {
            setSent(true);
            send({ t: 'done' });
          }}
          fail={() => send({ t: 'out' })}
        />
        {left > 0 && <Countdown n={count} game={game} keys="race.keysOne" />}
        {me.out && (
          <div className="rc-count out">
            <span>{t(me.away ? 'race.away' : 'race.waitOthers')}</span>
            {!me.away && task.game === 'word' && <WordLine dict={base.dict} w={task.w[v.me]} />}
          </div>
        )}
      </Half>
    </div>
  );
}

function Final({ v, send, learn }: { v: RaceView; send: Send; learn: React.ReactNode }) {
  const { t } = useI18n();
  const adults = useMode() === 'adults';
  const snake = v.game === 'snake';
  const table = v.seats.map((s, k) => ({ s, k })).sort((a, b) => b.s.score - a.s.score);
  const top = table[0].s.score;
  const winners = table.filter((x) => x.s.score === top);
  const tie = winners.length > 1;
  const mine = v.seats[v.me];
  const won = !tie && winners[0].k === v.me;
  const host = v.me === 0;
  useEffect(() => {
    sfx('finish');
    if (won) celebrate('big', adults);
    markStudied();
    earn('answer', `race:${v.game}:${todayIso()}`);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="duel-home rc-final">
      <h1>
        <span aria-hidden="true">{tie ? '🤝' : '🏆'}</span> {tie ? t('duel.draw') : won ? t('race.won', { s: snake ? '' : clockText(v.end - v.at) }) : t('duel.win', { name: winners[0].s.name })}
      </h1>
      <ol className="duel-table">
        {table.map(({ s, k }, i) => (
          <li key={k} className={(k === v.me ? 'mine' : '') + (i === 0 && !tie ? ' top' : '')}>
            <span className="duel-table-who">
              {i === 0 && !tie ? '🏆 ' : table.length > 2 ? `${i + 1}. ` : ''}
              {s.name}
              {k === v.me && <small> ({t('duel.you')})</small>}
            </span>
            <b className="num">{s.score}</b>
            <small className="duel-table-r">{snake ? t('race.parts', { n: Math.round(s.score / SNAKE_POINTS) }) : t('race.percent', { n: s.p })}</small>
            <RoomScore game={v.n} room={s.room} />
          </li>
        ))}
      </ol>
      <GameBalanceLine game="race" room={v.code} n={v.n} points={mine.score} />
      {host ? (
        <section className="rc-next">
          <h2>{t('race.nextH')}</h2>
          <div className="rc-next-btns">
            <button type="button" className="btn" onClick={() => send({ t: 'next', g: v.game })}>
              {t('duel.again')}
            </button>
            {ROOM_GAMES.filter((g) => g !== v.game).map((g) => (
              <button key={g} type="button" className="btn ghost" disabled={v.seats.length > seatsMax(g)} title={v.seats.length > seatsMax(g) ? t('race.tooMany') : undefined} onClick={() => send({ t: 'next', g })}>
                <span aria-hidden="true">{GAMES[g].icon}</span> {t(GAMES[g].name)}
                {v.seats.length > seatsMax(g) && <small> · {t('race.tooMany')}</small>}
              </button>
            ))}
          </div>
        </section>
      ) : (
        <p className="duel-note" role="status">
          {t('race.hostNext', { name: v.seats[0].name })}
        </p>
      )}
      <div className="duel-reacts" role="group" aria-label={t('duel.react')}>
        {REACTIONS.map((e, k) => (
          <button key={k} type="button" onClick={() => send({ t: 'react', e: k })}>
            {e}
          </button>
        ))}
      </div>
      {v.seats.map((s, k) => (k === v.me || !s.react ? null : <Bubble key={k} r={s.react} />))}
      {learn}
    </div>
  );
}

/** the snakes on two screens: the app in a frame over the page; its messages go through the room and back */
function SnakeFrame({ seat, send, relay }: { seat: number; send: Send; relay: React.RefObject<(m: unknown) => void> }) {
  const { t, locale } = useI18n();
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    relay.current = (m) => frame.current?.contentWindow?.postMessage({ shoresh: 's2', m }, location.origin);
    const on = (e: MessageEvent) => {
      if (e.origin !== location.origin || e.source !== frame.current?.contentWindow) return;
      const d = e.data as { shoresh?: string; m?: { over?: unknown; exit?: unknown } };
      if (d?.shoresh !== 's2' || !d.m) return;
      if (d.m.exit) location.hash = '#/race';
      else if (d.m.over) send({ t: 'snake', s: d.m.over });
      else send({ t: 'relay', m: d.m });
    };
    addEventListener('message', on);
    return () => {
      relay.current = () => {};
      removeEventListener('message', on);
      // the snake opens the browser's full screen itself (phones); the game is over — give it back
      if (document.fullscreenElement === document.documentElement) document.exitFullscreen().catch(() => {});
    };
  }, [send, relay]);
  return (
    <iframe
      ref={frame}
      className="rc-snake"
      src={`/shoresh/${locale === 'ru' ? '' : `${locale}/`}index.html?game=snake2&net=${seat}`}
      title={t('race.snake')}
    />
  );
}
