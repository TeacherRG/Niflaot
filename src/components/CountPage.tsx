import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { AllGamesLink } from './GamesList';
import { Sheet } from './ui';
import { useI18n } from '../i18n';
import { TopBar } from './TopBar';
import { useMode } from '../core/mode';
import { useAccount } from '../core/account';
import { markStudied } from '../core/habit';
import { earn, useGame } from '../core/coins';
import { localToday } from '../core/tanakh';
import { celebrate, feedback, flash, sfx, still } from '../core/fx';
import { VALUES } from '../core/gematria';
import { ALEPH_BET, letterName } from '../core/letterNames';
import { useHebrewLevel } from '../core/hebrewLevel';
import { COUNT_WORDS, LEVELS, REACTIONS, ROUNDS, TRIES, levelWords, roundMs, validCode, validLevel, type CountLang, type CountView, type Level, type SeatView } from '../core/countDuel';
import { duelPlayer, rememberDuelName } from '../core/liveDuel';
import { countBest, countOnline, countSet, createCount, LOCAL_PIDS, saveBest, saveCountSet, useCountRoom, useLocalCount, type CountMsg } from '../core/liveCount';
import { Bubble, Clock, contentLang, GameBalanceLine, GoOnNote, Invite, Lobby, RoomScore, SoundToggle, useNow, useRunning, watchSides } from './DuelParts';
import './duelPage.css';
import './countPage.css';

/**
 * «Посчитай, кто быстрей» (`#/count`; владелец, 17.12.2026: «13-я игра… под наш стиль; одиночная на время и
 * многопользовательская на наших комнатах»). Слово из проверенных гематрий уроков Бааль ґа-Турима — сосчитать в уме и
 * вписать число. Как «Цепочка с друзьями»: одному на время (`#/count/solo/<уровень>`), вдвоём на одном телефоне
 * (`#/count/local/<уровень>`, верхняя половина повёрнута) и с друзьями онлайн (`#/count/<код>`). Правила —
 * src/core/countDuel.ts, сервер — assistant/src/countDuel.ts, слова — src/core/countWords.json.
 */
export function CountPage({ view, a }: { view?: string; a?: string }) {
  const { t } = useI18n();
  useEffect(() => {
    document.title = `${t('ct.title')} · ${t('app.title')}`;
  }, [t]);
  const code = view?.toUpperCase();
  const lv = Number(a);
  return (
    <>
      <TopBar title={t('ct.title')} />
      <main className="duel ct">
        {!view ? (
          <CountHome />
        ) : view === 'solo' || view === 'local' ? (
          validLevel(lv) ? (
            <LocalGame level={lv} solo={view === 'solo'} />
          ) : (
            <p className="duel-note">{t('duel.closed')} — <a href="#/count">{t('ct.another')}</a></p>
          )
        ) : !validCode(code) ? (
          <p className="duel-note">{t('duel.closed')}</p>
        ) : !countOnline() ? (
          <p className="duel-note">{t('duel.offline')}</p>
        ) : (
          <OnlineGame code={code!} />
        )}
      </main>
    </>
  );
}

const ctLang = (locale: string) => contentLang(locale) as CountLang;
type Mark = 'ok' | 'bad' | 'late';
const initial = (name: string) => [...name.trim()][0]?.toUpperCase() ?? '?';
const secs = (ms: number) => (ms / 1000).toFixed(1);

/* ───────── the start page ───────── */

function CountHome() {
  const { t } = useI18n();
  const set = countSet();
  const [level, setLevel] = useState<Level>(set.level ?? 1);
  const [names, setNames] = useState<[string, string]>(set.names ?? ['', '']);
  const [two, setTwo] = useState(false);
  const [lvOpen, setLvOpen] = useState(false);
  const [howOpen, setHowOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const [code, setCode] = useState('');
  const pick = (l: Level) => {
    setLevel(l);
    saveCountSet({ level: l });
    setLvOpen(false);
  };
  const online = async () => {
    setBusy(true);
    setNote('');
    try {
      location.hash = `#/count/${await createCount(level)}`;
    } catch {
      setNote(t('duel.offline'));
    } finally {
      setBusy(false);
    }
  };
  const local = () => {
    saveCountSet({ names });
    location.hash = `#/count/local/${level}`;
  };
  const typed = code.toUpperCase().replace(/[^A-Z0-9]/g, '');
  const best = countBest(level);
  return (
    <div className="duel-home">
      <AllGamesLink />
      <h1>{t('ct.title')}</h1>
      <p className="duel-he he" lang="he">
        מִי יְחַשֵּׁב מַהֵר יוֹתֵר
      </p>
      <p className="duel-lead">{t('ct.lead', { n: ROUNDS })}</p>
      <details className="duel-step ct-fold" open={lvOpen} onToggle={(e) => setLvOpen(e.currentTarget.open)}>
        <summary>
          <h2>{t('ct.level')}</h2>
          <span className="ct-fold-now">
            <span aria-hidden="true">{['🌱', '🔥', '👑'][level - 1]}</span> {t(`ct.lv${level}` as 'ct.lv1')}
          </span>
          <span className="ct-fold-arrow" aria-hidden="true">▾</span>
        </summary>
        <div className="ct-levels" role="radiogroup" aria-label={t('ct.level')}>
          {LEVELS.map((l) => (
            <button key={l} type="button" role="radio" aria-checked={level === l} className={'ct-level' + (level === l ? ' on' : '')} onClick={() => pick(l)}>
              <span className="ct-level-i" aria-hidden="true">{['🌱', '🔥', '👑'][l - 1]}</span>
              <b>{t(`ct.lv${l}` as 'ct.lv1')}</b>
              <small>{t(`ct.lv${l}P` as 'ct.lv1P', { n: levelWords(l).length, s: roundMs(l) / 1000 })}</small>
            </button>
          ))}
        </div>
      </details>
      {best && <p className="duel-pick-note">{t('ct.best', { s: best.s, r: best.r, n: ROUNDS, t: secs(best.ms) })}</p>}
      <details className="duel-step ct-fold" open={howOpen} onToggle={(e) => setHowOpen(e.currentTarget.open)}>
        <summary>
          <h2>{t('duel.how')}</h2>
          <span className="ct-fold-now" aria-hidden="true">⏱ 👥{countOnline() ? ' 🌐' : ''}</span>
          <span className="ct-fold-arrow" aria-hidden="true">▾</span>
        </summary>
        <div className="duel-ways">
          <a className="duel-way" href={`#/count/solo/${level}`}>
            <span className="duel-way-i" aria-hidden="true">⏱</span>
            <b>{t('ct.solo')}</b>
            <small>{t('ct.soloP')}</small>
          </a>
          <button type="button" className={'duel-way' + (two ? ' open' : '')} onClick={() => setTwo((x) => !x)} aria-expanded={two}>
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
          {countOnline() && (
            <button type="button" className="duel-way" onClick={online} disabled={busy}>
              <span className="duel-way-i" aria-hidden="true">🌐</span>
              <b>{t('duel.online')}</b>
              <small>{t('ct.onlineP')}</small>
            </button>
          )}
        </div>
        {countOnline() && (
          <form
            className="duel-code"
            onSubmit={(e) => {
              e.preventDefault();
              if (validCode(typed)) location.hash = `#/count/${typed}`;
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
      </details>
      {note && <p className="duel-note">{note}</p>}
      <details className="ct-why">
        <summary>{t('ct.whyH')} ▾</summary>
        <p>{t('ct.why')}</p>
      </details>
    </div>
  );
}

/* ───────── the letters' values: folded, free ───────── */

function LetterValues() {
  const { t, locale } = useI18n();
  const none = useHebrewLevel() === 'none';
  return (
    <details className="ct-abc">
      <summary>{t('ct.abc')} ▾</summary>
      <div className="ct-abc-grid">
        {ALEPH_BET.map((c) => (
          <span key={c} className="ct-abc-c">
            <b className="he" lang="he">{c}</b>
            <small className="num">{VALUES[c]}</small>
            {none && <small className="ct-abc-n">{letterName(c, locale as 'ru')}</small>}
          </span>
        ))}
      </div>
      <p className="ct-abc-f">{t('ct.finals')}</p>
    </details>
  );
}

/* ───────── the keypad: the same on a phone and two at one phone ───────── */

function Keypad({ value, set, onOk, disabled }: { value: string; set: (v: string) => void; onOk: () => void; disabled?: boolean }) {
  const { t } = useI18n();
  const add = (d: string) => value.length < 5 && set(value === '0' ? d : value + d);
  return (
    <div className="ct-pad" role="group" aria-label={t('ct.pad')}>
      {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
        <button key={d} type="button" disabled={disabled} onClick={() => add(d)}>{d}</button>
      ))}
      <button type="button" disabled={disabled || !value} onClick={() => set(value.slice(0, -1))} aria-label={t('ct.erase')}>⌫</button>
      <button type="button" disabled={disabled} onClick={() => add('0')}>0</button>
      <button type="button" className="ct-ok" disabled={disabled || !value} onClick={onOk}>OK</button>
    </div>
  );
}

/* ───────── one half: count, see the answer, the end ───────── */

interface HalfProps {
  v: CountView;
  offset: number;
  act: (m: CountMsg) => void;
  local?: boolean;
  flip?: boolean;
  sound?: boolean;
  /** solo at a computer: digits, Backspace, Enter */
  keys?: boolean;
}

function Half({ v, offset, act, local, flip, sound = true, keys }: HalfProps) {
  const { t, locale } = useI18n();
  const lang = ctLang(locale);
  const live = v.phase === 'count' || v.phase === 'reveal';
  const now = useNow(live) + offset;
  const me = v.me!;
  const w = COUNT_WORDS[v.word];
  const before = v.phase === 'count' && now < v.at;
  const count = Math.ceil((v.at - now) / 1000);
  const left = Math.max(0, v.deadline - now);
  const span = Math.max(1, v.deadline - v.at);
  const sec = Math.ceil(left / 1000);
  const score = useRunning(me.score);
  const say = (fx: Parameters<typeof sfx>[0]) => sound && sfx(fx);
  const [typed, setTyped] = useState('');
  const box = useRef<HTMLDivElement>(null);
  const done = me.right || me.misses >= TRIES;
  // a new word — an empty field
  useEffect(() => setTyped(''), [v.round, v.game]);
  // the countdown ticks, «go» when the word opens
  const lastCount = useRef(0);
  useEffect(() => {
    if (v.phase !== 'count') return;
    if (before && count !== lastCount.current) {
      lastCount.current = count;
      say('tick');
    } else if (!before && lastCount.current) {
      lastCount.current = 0;
      say('go');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [before, count, v.phase]);
  const lastSec = useRef(0);
  useEffect(() => {
    if (v.phase === 'count' && !done && sec <= 5 && sec > 0 && sec !== lastSec.current) {
      lastSec.current = sec;
      say('urgent');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sec, v.phase, done]);
  // right — a sound and a flash; wrong — the field shakes
  const was = useRef({ right: me.right, miss: me.misses, round: v.round, game: v.game });
  useEffect(() => {
    const p = was.current;
    if (p.round === v.round && p.game === v.game) {
      if (me.right && !p.right) {
        if (sound) feedback('right', me.total, box.current);
        else flash(box.current, 'right');
        markStudied();
      } else if (me.misses > p.miss) {
        if (sound) feedback('wrong', 0, box.current);
        else flash(box.current, 'wrong');
        setTyped('');
      }
    }
    was.current = { right: me.right, miss: me.misses, round: v.round, game: v.game };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [me.right, me.misses, v.round, v.game]);
  const send = () => typed && act({ t: 'answer', v: Number(typed) });
  // the answer opens: the mark of the round in the progress line, the points of the round, a streak of right words
  const [marks, setMarks] = useState<Mark[]>([]);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [got, setGot] = useState(0);
  const scoreAt = useRef(0);
  const shownFor = useRef(-1);
  useEffect(() => {
    if (v.phase !== 'reveal' || shownFor.current === v.round) return;
    shownFor.current = v.round;
    const next = me.right ? streak + 1 : 0;
    setStreak(next);
    setBestStreak((b) => Math.max(b, next));
    setGot(me.score - scoreAt.current);
    scoreAt.current = me.score;
    setMarks((m) => {
      const x = [...m];
      x[v.round] = me.right ? 'ok' : me.last !== undefined || me.misses ? 'bad' : 'late';
      return x;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v.phase, v.round]);
  useEffect(() => {
    setMarks([]);
    setStreak(0);
    setBestStreak(0);
    scoreAt.current = 0;
    shownFor.current = -1;
  }, [v.game]);
  // solo at a computer: the number from the keyboard
  const keyState = useRef({ v, typed, done, before });
  keyState.current = { v, typed, done, before };
  useEffect(() => {
    if (!keys) return;
    const h = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA')) return;
      const k = keyState.current;
      if (k.v.phase === 'count' && !k.done && !k.before) {
        if (/^[0-9]$/.test(e.key) && k.typed.length < 5) setTyped(k.typed === '0' ? e.key : k.typed + e.key);
        else if (e.key === 'Backspace') setTyped(k.typed.slice(0, -1));
        else if (e.key === 'Enter' && k.typed) act({ t: 'answer', v: Number(k.typed) });
        else return;
        e.preventDefault();
      } else if (e.key === 'Enter' && k.v.phase === 'reveal' && !k.v.me?.next) {
        e.preventDefault();
        act({ t: 'next', r: k.v.round });
      }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [keys, act]);

  return (
    <section className={'duel-half ct-half' + (flip ? ' flip' : '')}>
      <header className="dg-hud">
        <span className="dg-ava" aria-hidden="true">{initial(me.name)}</span>
        <span className="dg-who">
          <span className="dg-name">{me.name}</span>
          <b className="num dg-score">★ {score}</b>
        </span>
        {streak >= 2 && v.phase !== 'final' && (
          <span className="dg-streak" key={streak} title={t('duel.streak', { n: streak })}>
            🔥 {streak}
          </span>
        )}
        {local && v.others[0] && (
          <span className="dg-other">
            {v.others[0].name} <b className="num">{v.others[0].score}</b>
          </span>
        )}
        {v.phase !== 'final' && (
          <span className="dg-count num">
            {v.round + 1}
            <small>/{v.rounds}</small>
          </span>
        )}
        {v.phase === 'count' && !before && (
          <span className="dg-clock">
            <Clock left={left} span={span} />
          </span>
        )}
      </header>
      {v.phase !== 'final' && (
        <>
          <p className="dg-level">{t(`ct.lv${v.level}` as 'ct.lv1')}</p>
          <ol className="dg-progress" aria-hidden="true">
            {Array.from({ length: v.rounds }, (_, k) => (
              <li key={k} className={marks[k] ?? (k === v.round ? 'now' : '')} />
            ))}
          </ol>
        </>
      )}
      {before && (
        <div className="duel-countdown dg-countdown" aria-live="polite">
          <span>{t('ct.getReady', { n: v.round + 1 })}</span>
          <b key={count} className="num">{count}</b>
        </div>
      )}
      {(v.phase === 'count' && !before) || v.phase === 'reveal' ? (
        <>
          <div ref={box} className={'ct-word dg-card' + (v.phase === 'reveal' ? ' open' : '') + (me.right ? ' right' : '')}>
            <span className="ct-q">{t('ct.q')}</span>
            <b className="he" lang="he">{w.d}</b>
            <small>«{w.g[lang]}»</small>
            {v.phase === 'reveal' ? (
              <span className="ct-n num">= {w.n}</span>
            ) : (
              <span className={'ct-typed num' + (typed ? '' : ' empty')} aria-live="polite">{typed || '?'}</span>
            )}
          </div>
          {v.phase === 'count' &&
            (done ? (
              <p className="duel-wait">
                {me.right ? t('ct.rightMe', { s: secs(me.ms ?? 0) }) : t('ct.outMe')} {local || !v.others.length ? '' : t('duel.waitThem')}
              </p>
            ) : (
              <>
                <p className="ct-tries">{me.misses ? t('ct.tryAgain', { n: TRIES - me.misses }) : t('ct.ask')}</p>
                <Keypad value={typed} set={setTyped} onOk={send} />
              </>
            ))}
          {v.phase === 'reveal' && <Reveal v={v} act={act} local={local} got={got} />}
        </>
      ) : null}
      {v.phase === 'count' && !before && !local && <LetterValues />}
      {v.phase === 'final' && <Final v={v} act={act} local={local} sound={sound} best={bestStreak} />}
    </section>
  );
}

const FactOne = lazy(() => import('./FactsPage').then((m) => ({ default: m.FactOne })));

/**
 * «Почему так?» — карточка ленты в окне поверх игры (владелец, 17.12.2026: «прочитал, нажимаю назад — меня выкидывает из
 * игры, она начинается заново»): игра живёт только в памяти страницы, поэтому со страницы не уходим; «назад» телефона
 * закрывает окно (шаг в истории без смены адреса — hashchange не срабатывает).
 */
function WhyLink({ id, className }: { id: string; className?: string }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    history.pushState({ ctWhy: 1 }, '');
    const back = () => setOpen(false);
    addEventListener('popstate', back);
    return () => {
      removeEventListener('popstate', back);
      if (history.state?.ctWhy) history.back();
    };
  }, [open]);
  return (
    <>
      <button type="button" className={'ct-why-btn' + (className ? ' ' + className : '')} onClick={() => setOpen(true)}>
        {t('ct.whyLink')} →
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={t('ct.whyLink')} closeLabel={t('ct.whyClose')}>
        <Suspense fallback={<p className="ct-why-wait">…</p>}>{open && <FactOne id={id} />}</Suspense>
      </Sheet>
    </>
  );
}

/** After the word: its number, the equality of the lesson and what it teaches; «Next». */
function Reveal({ v, act, local, got }: { v: CountView; act: HalfProps['act']; local?: boolean; got: number }) {
  const { t, locale } = useI18n();
  const lang = ctLang(locale);
  const w = COUNT_WORDS[v.word];
  const me = v.me!;
  const last = v.round + 1 >= v.rounds;
  return (
    <div className={'ct-reveal dg-reveal ' + (me.right ? 'ok' : me.last !== undefined ? 'bad' : 'late')} aria-live="polite">
      <p className="dg-verdict">
        <span className="dg-v-i" aria-hidden="true">{me.right ? '★' : me.last !== undefined ? '💡' : '⏱'}</span>
        <b>{me.right ? t('ct.rightMe', { s: secs(me.ms ?? 0) }) : me.last !== undefined ? t('ct.wrongMe', { v: me.last, n: w.n }) : t('ct.lateMe', { n: w.n })}</b>
        {me.right && got > 0 && <span className="dg-pts num">+{got}</span>}
        {!me.right && <small>{t('duel.encourage')}</small>}
      </p>
      {!local && (
        <>
          <p className="ct-eq he" lang="he">{w.e}</p>
          {w.t[lang] && <p className="ct-thought">{w.t[lang]}</p>}
          <WhyLink id={w.f} className="ct-why-link" />
        </>
      )}
      {v.others.length > 0 && !local && (
        <ul className="ct-them">
          {v.others.map((s, k) => (
            <li key={k} className={s.right ? 'ok' : ''}>
              {s.name}: {s.right ? `✓ ${secs(s.ms ?? 0)} ${t('ct.sec')}` : '✗'}
            </li>
          ))}
        </ul>
      )}
      <button type="button" className="btn dg-next" disabled={me.next} onClick={() => act({ t: 'next', r: v.round })}>
        {me.next ? t('duel.waitThem') : last ? t('ct.toEnd') : `${t('ct.next')} →`}
      </button>
    </div>
  );
}

function Final({ v, act, local, sound, best }: { v: CountView; act: HalfProps['act']; local?: boolean; sound?: boolean; best: number }) {
  const { t, locale } = useI18n();
  const lang = ctLang(locale);
  const adults = useMode() === 'adults';
  const me = v.me!;
  const them = v.others[0];
  const table = [{ s: me as SeatView, mine: true }, ...v.others.map((s) => ({ s, mine: false }))].sort((a, b) => b.s.score - a.s.score);
  const tie = table.length > 1 && table[1].s.score === table[0].s.score;
  const won = !them || me.score >= table[0].s.score;
  const right = me.total;
  const time = (me.log ?? []).reduce((a, ms) => a + (ms >= 0 ? ms : roundMs(v.level)), 0);
  const good = right >= Math.ceil(v.rounds * 0.75);
  // «Продолжить» (owner, 31.12.2026): with friends online the room goes on — the host picks the level, the points stay
  const online = !local && !v.solo && !!them;
  const [goOn, setGoOn] = useState(false);
  const head = !them
    ? right === v.rounds
      ? t('duel.perfect')
      : good
        ? t('duel.great')
        : right >= v.rounds / 2
          ? t('duel.good')
          : t('duel.keepGoing')
    : tie
      ? t('duel.draw')
      : t('duel.win', { name: table[0].s.name });
  const score = useRunning(me.score);
  // the record alone, and +3 Pelecoin from 6 of 8 right — once a day for each level; on one phone — the lower half
  const [record, setRecord] = useState(false);
  const game = useGame();
  const [coin, setCoin] = useState<'won' | 'had' | null>(null);
  const done = useRef(-1);
  useEffect(() => {
    if (done.current === v.game || !sound) return;
    done.current = v.game;
    if (v.solo) setRecord(saveBest(v.level, { s: me.score, r: right, ms: time }));
    if (good && game) setCoin(earn('answer', `ct:${localToday()}:${v.level}`) ? 'won' : 'had');
    feedback(right === v.rounds ? 'perfect' : 'finish', 0, null);
    if (!still()) celebrate(right === v.rounds ? 'grand' : good ? 'big' : 'small', adults);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v.game]);
  const [only, setOnly] = useState(false);
  const words = (v.words ?? []).map((k, i) => ({ w: COUNT_WORDS[k], ms: me.log?.[i] ?? -1, i }));
  const mistakes = words.filter((x) => x.ms < 0).length;
  const shown = words.filter((x) => !only || x.ms < 0);
  return (
    <div className="duel-final dg-final">
      <div className={'dg-hero' + (won ? ' won' : '')}>
        <p className={'duel-cup' + (won ? ' won' : '')} aria-hidden="true">{!them ? (good ? '🏆' : right >= v.rounds / 2 ? '⭐' : '🌱') : tie ? '🤝' : won ? '🏆' : '🤝'}</p>
        <h2>{head}</h2>
        {!them && <p className="duel-big num">{score}</p>}
        <p className="dg-hero-sub">
          {t(`ct.lv${v.level}` as 'ct.lv1')}
          {record && <b className="ct-record"> · {t('ct.record')}</b>}
        </p>
      </div>
      {them && (
        <ol className="duel-table">
          {table.map(({ s: x, mine }, k) => (
            <li key={k} className={(mine ? 'mine' : '') + (k === 0 && !tie ? ' top' : '')}>
              <span className="duel-table-who">
                {k === 0 && !tie ? '🏆 ' : table.length > 2 ? `${k + 1}. ` : ''}
                {x.name}
                {mine && <small> ({t('duel.you')})</small>}
              </span>
              <b className="num">{x.score}</b>
              <small className="duel-table-r">{t('duel.of', { i: x.total, n: v.rounds })}</small>
              <RoomScore game={v.game} room={x.room} />
            </li>
          ))}
        </ol>
      )}
      <ul className="dg-stats">
        <li>
          <b className="num">
            {right}/{v.rounds}
          </b>
          <small>{t('duel.rightsShort')}</small>
        </li>
        <li>
          <b className="num">
            {Math.round(time / 1000)} {t('ct.sec')}
          </b>
          <small>{t('ct.timeLabel')}</small>
        </li>
        <li>
          <b className="num">🔥 {best}</b>
          <small>{t('duel.bestStreak')}</small>
        </li>
        {game && coin === 'won' && (
          <li className="won">
            <b className="num">🪙 +3</b>
            <small>Pelecoin</small>
          </li>
        )}
      </ul>
      {game && !local && <p className={'duel-coin' + (coin === 'won' ? ' won' : '')}>{coin === 'won' ? t('ct.coinWon') : coin === 'had' ? t('ct.coinHad') : t('ct.coinHint')}</p>}
      {!local && <GameBalanceLine game="count" room={online ? v.code : undefined} n={v.game} points={me.score} />}
      <div className="duel-final-btns">
        <button type="button" className="btn" disabled={me.again} onClick={() => act({ t: 'again' })}>
          {me.again ? t('duel.waitAgain') : t('duel.again')}
        </button>
        {online ? (
          v.host && (
            <button type="button" className={'btn ghost' + (goOn ? ' open' : '')} aria-expanded={goOn} onClick={() => setGoOn((x) => !x)}>
              {t('duel.goOn')} ▾
            </button>
          )
        ) : (
          <a className="btn ghost" href="#/count">
            {t('ct.another')}
          </a>
        )}
      </div>
      {online && v.host && goOn && (
        <section className="duel-goon">
          <p>{t('duel.goOnHint')}</p>
          <div className="ct-levels" role="group" aria-label={t('ct.level')}>
            {LEVELS.map((l) => (
              <button key={l} type="button" className={'ct-level' + (v.level === l ? ' on' : '')} onClick={() => act({ t: 'level', l })}>
                <span className="ct-level-i" aria-hidden="true">{['🌱', '🔥', '👑'][l - 1]}</span>
                <b>{t(`ct.lv${l}` as 'ct.lv1')}</b>
                <small>{t(`ct.lv${l}P` as 'ct.lv1P', { n: levelWords(l).length, s: roundMs(l) / 1000 })}</small>
              </button>
            ))}
          </div>
        </section>
      )}
      {online && !v.host && them && <GoOnNote host={them.name} />}
      {!local && v.words && (
        <section className="dg-review">
          <div className="dg-review-hd">
            <h3>{t('ct.words')}</h3>
            <div className="seg dg-seg" role="group">
              <button type="button" className={only ? '' : 'on'} aria-pressed={!only} onClick={() => setOnly(false)}>
                {t('duel.all')}
              </button>
              <button type="button" className={only ? 'on' : ''} aria-pressed={only} onClick={() => setOnly(true)} disabled={!mistakes}>
                {t('duel.mistakes', { n: mistakes })}
              </button>
            </div>
          </div>
          {only && !mistakes ? (
            <p className="duel-note">{t('duel.noMistakes')}</p>
          ) : (
            <ol className="dg-log">
              {shown.map(({ w, ms, i }) => (
                <li key={i} className={ms >= 0 ? 'ok' : 'bad'}>
                  <span className="dg-log-n num">{i + 1}</span>
                  <div className="dg-log-b">
                    <span className="ct-log-w">
                      <b className="he" lang="he">{w.d}</b>
                      <b className="num">= {w.n}</b>
                    </span>
                    <span className="dg-log-q">«{w.g[lang]}»</span>
                    <span className="dg-log-a">
                      <span className={'dg-chip ' + (ms >= 0 ? 'yes' : 'no')}>{ms >= 0 ? `✓ ${secs(ms)} ${t('ct.sec')}` : '✗'}</span>
                      <WhyLink id={w.f} />
                    </span>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>
      )}
    </div>
  );
}

/* ───────── on this device ───────── */

function LocalGame({ level, solo }: { level: Level; solo: boolean }) {
  const { t } = useI18n();
  const { me: account } = useAccount();
  const saved = countSet().names ?? ['', ''];
  const names = useMemo(
    () => (solo ? [account?.user.nick || t('duel.you')] : [saved[0].trim() || t('duel.player', { n: 1 }), saved[1].trim() || t('duel.player', { n: 2 })]),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [solo],
  );
  const game = useLocalCount(level, names, solo);
  const [, setBLeft] = useState(true);
  if (!game.ready) return <p className="duel-note">…</p>;
  const a = game.viewOf(LOCAL_PIDS[0])!;
  if (solo)
    return (
      <div className="duel-board solo">
        <SoundToggle />
        <Half v={a} offset={0} act={(m) => game.act('a', m)} keys />
      </div>
    );
  const b = game.viewOf(LOCAL_PIDS[1])!;
  return (
    <div className="duel-board two" ref={(el) => watchSides(el, setBLeft)}>
      <SoundToggle />
      <Half v={b} offset={0} act={(m) => game.act('b', m)} local flip sound={false} />
      <Half v={a} offset={0} act={(m) => game.act('a', m)} local />
    </div>
  );
}

/* ───────── online ───────── */

function OnlineGame({ code }: { code: string }) {
  const { t } = useI18n();
  const { me: account } = useAccount();
  const [{ pid, name: was }] = useState(() => duelPlayer(code));
  const { view, status, error, send, offset } = useCountRoom(code, pid);
  const [name, setName] = useState(was || account?.user.nick || '');
  const hello = (n: string) => {
    if (!n.trim()) return;
    rememberDuelName(code, pid, n.trim());
    send({ t: 'hello', name: n.trim() });
  };
  useEffect(() => {
    if (status === 'open' && view && !view.me && (was || account?.user.nick) && view.phase === 'lobby') hello(was || account?.user.nick || '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, !!view]);
  if (status === 'closed') return <p className="duel-note">{t('duel.closed')} — <a href="#/count">{t('ct.another')}</a></p>;
  if (!view) return <p className="duel-note">{status === 'lost' ? t('duel.lost') : '…'}</p>;
  if (!view.me)
    return (
      <form
        className="duel-enter"
        onSubmit={(e) => {
          e.preventDefault();
          hello(name);
        }}
      >
        <AllGamesLink />
      <h1>{t('ct.title')}</h1>
        <p className="duel-lead">{t(`ct.lv${view.level}` as 'ct.lv1')}</p>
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
          <Invite code={code} path="count" msgKey="ct.inviteMsg" title={t('ct.title')} />
          {view.game > 1 && <p className="duel-next-up">{t('duel.nextUp', { name: t(`ct.lv${view.level}` as 'ct.lv1') })}</p>}
          <Lobby me={view.me.name} room={view.me.room} others={view.others} host={view.host} onStart={() => send({ t: 'start' })} />
        </>
      ) : (
        view.others.length > 0 &&
        view.phase === 'count' && (
          <div className="ct-friends" aria-live="polite">
            {view.others.map((s, k) => (
              <Friend key={k} s={s} />
            ))}
          </div>
        )
      )}
      {view.phase !== 'lobby' && <Half v={view} offset={offset.current} act={(m) => send(m)} />}
      {view.phase !== 'lobby' && <Reactions v={view} send={send} />}
    </div>
  );
}

/** A friend while counting: thinking / ✓ in N s / tries left — not the number. */
function Friend({ s }: { s: SeatView }) {
  const { t } = useI18n();
  const was = useRef({ right: s.right, m: s.misses, r: s.react?.[1] });
  useEffect(() => {
    const w = was.current;
    if (s.right && !w.right) sfx('lock');
    else if (s.misses > w.m || (s.react && s.react[1] !== w.r)) sfx('pop');
    was.current = { right: s.right, m: s.misses, r: s.react?.[1] };
  }, [s.right, s.misses, s.react]);
  return (
    <span className={'ct-friend' + (s.right ? ' ok' : s.misses >= TRIES ? ' out' : '')}>
      <b>{s.name}</b> <span className="num">{s.score}</span>{' '}
      <small>{s.right ? `✓ ${secs(s.ms ?? 0)} ${t('ct.sec')}` : s.misses >= TRIES ? '✗' : s.misses ? t('ct.theyMiss', { n: s.misses }) : t('ct.theyThink')}</small>
      <Bubble r={s.react} />
    </span>
  );
}

function Reactions({ v, send }: { v: CountView; send: (m: object) => void }) {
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
