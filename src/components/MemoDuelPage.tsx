import { useEffect, useMemo, useRef, useState } from 'react';
import { AllGamesLink } from './GamesList';
import { useI18n } from '../i18n';
import { TopBar } from './TopBar';
import { useMode } from '../core/mode';
import { useAccount } from '../core/account';
import { markStudied } from '../core/habit';
import { celebrate, sfx, still } from '../core/fx';
import { LESSONS } from '../lessons';
import type { Lesson } from '../lessons/types';
import { memoImages } from '../core/memo';
import { REACTIONS, SIZES, validCode, type MemoDuelView, type SeatView } from '../core/memoDuel';
import { duelPlayer, rememberDuelName } from '../core/liveDuel';
import { memoOnline, useLocalMemo, useMemoRoom, type MemoMsg } from '../core/liveMemo';
import { Bubble, Clock, GameBalanceLine, GoOnNote, Invite, Lobby, RoomScore, SoundToggle, useNow } from './DuelParts';
import { groupTiles, TilePicker } from './TilePicker';
import './duelPage.css';
import './memoDuelPage.css';

/**
 * «Memo с друзьями» (`#/memo-duel/<код>` — онлайн до 8 игроков, `#/memo-duel/local/<урок>/<пар>` — вдвоём на одном
 * телефоне; владелец, 31.12.2026: «мемо сделать по примеру, как и все остальные, чтобы это было многопользовательское»).
 * Одно поле на всех, на карточках только картинки урока; ходят по очереди. Правила — src/core/memoDuel.ts, сервер —
 * assistant/src/memoDuel.ts. Вход — со страницы Memo урока (Memo.tsx, «Играть вместе»).
 */
export function MemoDuelPage({ view, a, b }: { view?: string; a?: string; b?: string }) {
  const { t } = useI18n();
  useEffect(() => {
    document.title = `${t('memo.mTitle')} · ${t('app.title')}`;
  }, [t]);
  const code = view?.toUpperCase();
  const lesson = view === 'local' ? memoLesson(a) : undefined;
  return (
    <>
      <TopBar title={t('memo.mTitle')} />
      <main className="duel md">
        {view === 'local' ? (
          lesson ? (
            <LocalGame lesson={lesson} size={Math.min(Number(b) || SIZES[0], lesson.memo!.items.length)} />
          ) : (
            <p className="duel-note">{t('duel.closed')}</p>
          )
        ) : !validCode(code) ? (
          <p className="duel-note">{t('duel.closed')}</p>
        ) : !memoOnline() ? (
          <p className="duel-note">{t('duel.offline')}</p>
        ) : (
          <OnlineGame code={code!} />
        )}
      </main>
    </>
  );
}

/** the lessons that have a Memo with pictures */
const MEMO_LESSONS = LESSONS.filter((l) => l.memo && memoImages(l).length >= l.memo.items.length);
const memoLesson = (slug?: string): Lesson | undefined => MEMO_LESSONS.find((l) => l.slug === slug);

/* ───────── the board: one for everybody ───────── */

interface BoardProps {
  v: MemoDuelView;
  lesson: Lesson;
  offset: number;
  act: (m: MemoMsg) => void;
  /** two on one device: whoever's turn it is plays */
  local?: boolean;
}

function Board({ v, lesson, offset, act, local }: BoardProps) {
  const { t, pick } = useI18n();
  const adults = useMode() === 'adults';
  const images = useMemo(() => memoImages(lesson), [lesson]);
  const text = pick(lesson.texts).value.memo;
  const now = useNow(v.phase === 'play') + offset;
  const before = v.phase === 'play' && now < v.at;
  const count = Math.ceil((v.at - now) / 1000);
  const mine = local || v.me === v.turn;
  const waiting = v.hide !== undefined;
  const left = Math.max(0, v.deadline - now);
  const turnName = v.seats[v.turn]?.name ?? '';
  const pairs = v.cards.length / 2;
  const foundN = v.owner.filter((o) => o >= 0).length / 2;

  // a pair found — a sound and a day of the streak; a miss — a soft one; my turn — «go»
  const was = useRef({ found: foundN, hide: v.hide, turn: v.turn, game: v.game });
  useEffect(() => {
    const w = was.current;
    if (w.game === v.game) {
      if (foundN > w.found) {
        sfx('lock');
        if (mine) markStudied();
      } else if (v.hide !== undefined && v.hide !== w.hide) sfx('pop');
      else if (v.turn !== w.turn && v.me === v.turn && !local) sfx('go');
    }
    was.current = { found: foundN, hide: v.hide, turn: v.turn, game: v.game };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [foundN, v.hide, v.turn, v.game]);
  const done = useRef(-1);
  useEffect(() => {
    if (v.phase !== 'final' || done.current === v.game) return;
    done.current = v.game;
    sfx('finish');
    if (!still()) celebrate('big', adults);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v.phase, v.game]);

  return (
    <section className="md-game">
      <ul className="md-seats" aria-label={t('duel.atTable', { n: v.seats.length })}>
        {v.seats.map((s, k) => (
          <li key={k} className={(v.phase === 'play' && k === v.turn ? 'turn' : '') + (!local && k === v.me ? ' mine' : '')}>
            <span className="md-seat-name">{s.name}</span>
            <b className="num">🃏 {s.n}</b>
            <Bubble r={s.react} />
          </li>
        ))}
      </ul>
      {v.phase === 'play' && (
        <p className={'md-status' + (mine && !before ? ' mine' : '')} role="status" aria-live="polite">
          {before ? (
            <>
              {t('memo.getReady')} <b className="num">{count}</b>
            </>
          ) : (
            <>
              <span>{mine && !local ? t('memo.yourTurn') : t('memo.theirTurn', { name: turnName })}</span>
              {!waiting && <Clock left={left} span={Math.max(1, v.deadline - v.at)} />}
            </>
          )}
        </p>
      )}
      {v.phase !== 'final' && (
        <div className={`memo-board md-board${pairs > 6 ? ' full' : ''}`}>
          {v.cards.map((p, i) => {
            const open = p >= 0;
            const found = v.owner[i] >= 0;
            return (
              <button
                key={`${v.game}:${i}`}
                type="button"
                className={`mc${open ? ' open' : ''}${found ? ' found' : ''}`}
                disabled={open || !mine || waiting || before || v.phase !== 'play'}
                aria-label={open && text ? t('memo.cardPic', { caption: text.items[p]?.caption ?? '' }) : t('memo.closed')}
                onClick={() => act({ t: 'flip', k: i })}
              >
                <span className="mc-in">
                  <span className="mc-back" aria-hidden="true">
                    <span>✦</span>
                  </span>
                  <span className="mc-face" aria-hidden="true">
                    {open && <span className="mc-pic">{images[p] && <img src={images[p]} alt="" draggable={false} />}</span>}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      )}
      {v.phase === 'final' && <Final v={v} lesson={lesson} act={act} local={local} />}
    </section>
  );
}

function Final({ v, lesson, act, local }: { v: MemoDuelView; lesson: Lesson; act: BoardProps['act']; local?: boolean }) {
  const { t, pick } = useI18n();
  const images = useMemo(() => memoImages(lesson), [lesson]);
  const text = pick(lesson.texts).value.memo;
  const me: SeatView | undefined = v.seats[v.me];
  const table = v.seats.map((s, k) => ({ s, mine: !local && k === v.me })).sort((x, y) => y.s.score - x.s.score);
  const tie = table.length > 1 && table[1].s.score === table[0].s.score;
  const won = !local && !!me && me.score >= table[0].s.score;
  const host = v.seats[0];
  const [goOn, setGoOn] = useState(false);
  const played = [...new Set(v.cards)].sort((x, y) => x - y);
  return (
    <div className="duel-final dg-final">
      <div className={'dg-hero' + (won || local ? ' won' : '')}>
        <p className={'duel-cup' + (won || local ? ' won' : '')} aria-hidden="true">{won || local ? '🏆' : '🃏'}</p>
        <h2>{tie ? t('duel.draw') : t('duel.win', { name: table[0].s.name })}</h2>
        <p className="dg-hero-sub">{pick(lesson.texts).value.title}</p>
      </div>
      <ol className="duel-table">
        {table.map(({ s: x, mine }, k) => (
          <li key={k} className={(mine ? 'mine' : '') + (k === 0 && !tie ? ' top' : '')}>
            <span className="duel-table-who">
              {k === 0 && !tie ? '🏆 ' : table.length > 2 ? `${k + 1}. ` : ''}
              {x.name}
              {mine && <small> ({t('duel.you')})</small>}
            </span>
            <b className="num">{x.score}</b>
            <small className="duel-table-r">{t('memo.pairsN', { n: x.n })}</small>
            <RoomScore game={v.game} room={x.room} />
          </li>
        ))}
      </ol>
      {!local && me && <GameBalanceLine game="memo" room={v.code} n={v.game} points={me.score} />}
      <div className="duel-final-btns">
        <button type="button" className="btn" disabled={!local && (!me || me.again)} onClick={() => act({ t: 'again' })}>
          {!local && me?.again ? t('duel.waitAgain') : t('duel.again')}
        </button>
        {local ? (
          <a className="btn ghost" href={`#/${lesson.slug}/memo`}>
            {t('memo.menu')}
          </a>
        ) : (
          v.host && (
            <button type="button" className={'btn ghost' + (goOn ? ' open' : '')} aria-expanded={goOn} onClick={() => setGoOn((x) => !x)}>
              {t('duel.goOn')} ▾
            </button>
          )
        )}
      </div>
      {!local && v.host && goOn && <NextMemo v={v} onPick={(m) => act({ t: 'next', ...m })} />}
      {!local && !v.host && host && <GoOnNote host={host.name} />}
      {text && (
        <div className="memo-review md-review">
          <h3>{t('memo.review')}</h3>
          <ul>
            {played.map((p) => (
              <li key={p}>
                {images[p] && <img src={images[p]} alt="" loading="lazy" />}
                <span>
                  <b>{/[.!?…]$/.test(text.items[p].title) ? text.items[p].title : text.items[p].title + '.'}</b> {text.items[p].moral}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/** «Продолжить»: the host picks the Memo (a lesson) and how many pairs — the same room. */
function NextMemo({ v, onPick }: { v: MemoDuelView; onPick: (m: { slug: string; total: number; size: number }) => void }) {
  const { t, pick } = useI18n();
  const [slug, setSlug] = useState(v.slug);
  const [size, setSize] = useState(v.cards.length / 2);
  const lesson = memoLesson(slug) ?? MEMO_LESSONS[0];
  const total = lesson?.memo?.items.length ?? 0;
  const sizes = [...new Set([...SIZES.filter((s) => s < total), total])];
  const n = sizes.includes(size) ? size : sizes[0];
  if (!lesson) return null;
  return (
    <section className="duel-goon">
      <p>{t('duel.goOnHint')}</p>
      <TilePicker
        label={t('memo.title')}
        title={pick(lesson.texts).value.title}
        icon="🃏"
        groups={groupTiles(
          MEMO_LESSONS,
          (l) => (l.slug.startsWith('baal-haturim') ? 'turim' : l.slug.startsWith('rebbe') ? 'rebbe' : 'other'),
          (g) => (g === 'other' ? undefined : t(`lq.level.${g}` as 'lq.level.turim')),
          (l) => ({ id: l.slug, title: pick(l.texts).value.title, img: memoImages(l)[0] }),
        )}
        value={lesson.slug}
        onPick={setSlug}
      />
      <SizeSeg sizes={sizes} value={n} onChange={setSize} />
      <button type="button" className="btn" onClick={() => onPick({ slug: lesson.slug, total, size: n })}>
        {t('duel.choose')}
      </button>
    </section>
  );
}

function SizeSeg({ sizes, value, onChange }: { sizes: number[]; value: number; onChange: (n: number) => void }) {
  const { t } = useI18n();
  return (
    <div className="seg md-sizes" role="group" aria-label={t('memo.sizeL')}>
      {sizes.map((s) => (
        <button key={s} type="button" className={s === value ? 'on' : ''} aria-pressed={s === value} onClick={() => onChange(s)}>
          {t('memo.sizeN', { n: s })}
        </button>
      ))}
    </div>
  );
}

/* ───────── on this device ───────── */

function LocalGame({ lesson, size }: { lesson: Lesson; size: number }) {
  const { t } = useI18n();
  const names = useMemo(() => [t('duel.player', { n: 1 }), t('duel.player', { n: 2 })], [t]);
  const game = useLocalMemo(lesson.slug, lesson.memo!.items.length, size, names);
  const v = game.view();
  if (!game.ready || !v) return <p className="duel-note">…</p>;
  return (
    <div className="duel-board md-wrap">
      <AllGamesLink />
      <h1 className="md-h1">{t('memo.mTitle')}</h1>
      <SoundToggle />
      <Board v={v} lesson={lesson} offset={0} act={game.act} local />
    </div>
  );
}

/* ───────── online ───────── */

function OnlineGame({ code }: { code: string }) {
  const { t, pick } = useI18n();
  const { me: account } = useAccount();
  const [{ pid, name: was }] = useState(() => duelPlayer(code));
  const { view, status, error, send, offset } = useMemoRoom(code, pid);
  const [name, setName] = useState(was || account?.user.nick || '');
  const hello = (n: string) => {
    if (!n.trim()) return;
    rememberDuelName(code, pid, n.trim());
    send({ t: 'hello', name: n.trim() });
  };
  useEffect(() => {
    if (status === 'open' && view && view.me < 0 && (was || account?.user.nick) && view.phase === 'lobby') hello(was || account?.user.nick || '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, !!view]);
  if (status === 'closed') return <p className="duel-note">{t('duel.closed')}</p>;
  if (!view) return <p className="duel-note">{status === 'lost' ? t('duel.lost') : '…'}</p>;
  const lesson = memoLesson(view.slug);
  if (!lesson) return <p className="duel-note">{t('duel.closed')}</p>;
  const title = pick(lesson.texts).value.title;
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
        <h1>{t('memo.mTitle')}</h1>
        <p className="duel-lead">{title}</p>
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
  const me = view.seats[view.me];
  const others = view.seats.filter((_, k) => k !== view.me);
  return (
    <div className="duel-board online md-wrap">
      {status === 'lost' && <p className="duel-lost">{t('duel.lost')}</p>}
      {view.phase === 'lobby' ? (
        <>
          <AllGamesLink />
          <h1 className="md-h1">{t('memo.mTitle')}</h1>
          <Invite code={code} path="memo-duel" msgKey="memo.inviteMsg" title={t('memo.mTitle')} />
          <p className="duel-next-up">
            {title} · {t('memo.sizeN', { n: view.cards.length / 2 })}
          </p>
          <Lobby me={me.name} room={me.room} others={others} host={view.host} onStart={() => send({ t: 'start' })} />
        </>
      ) : (
        <>
          <Board v={view} lesson={lesson} offset={offset.current} act={(m) => send(m)} />
          <div className="duel-reacts" role="group" aria-label={t('duel.react')}>
            {REACTIONS.map((e, k) => (
              <button key={k} type="button" onClick={() => send({ t: 'react', e: k })}>
                {e}
              </button>
            ))}
            <SoundToggle />
          </div>
        </>
      )}
    </div>
  );
}
