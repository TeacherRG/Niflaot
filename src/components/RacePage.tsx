import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { useI18n } from '../i18n';
import { AllGamesLink } from './GamesList';
import { TopBar } from './TopBar';
import { Colophon } from './Colophon';
import { SoundToggle, contentLang, useNow, watchSides } from './DuelParts';
import { clockText } from './GameKit';
import { useMode } from '../core/mode';
import { markStudied, todayIso } from '../core/habit';
import { earn } from '../core/coins';
import { celebrate, sfx } from '../core/fx';
import type { Dict } from '../core/words';
import { MELT_SOURCE_LABEL, meltSource, meltText, type MeltLang, type MeltSource } from '../core/meltTexts';
import { RACE_COUNT_MS, RACE_VERSES, addPast, isRaceGame, racePast, raceSet, saveRaceSet, type RaceGame } from '../core/race';
import { ROOM_GAMES, validCode, validGame, type RoomGame } from '../core/raceRoom';
import { createRace, raceOnline } from '../core/liveRace';
import { press, type Side } from '../core/raceKeys';
import { Board, Countdown, GAMES, Half, Learn, ReadyGate, WordLine, makeTask, useRaceBase, warmPics, type Task } from './RaceBoards';
import { RaceOnline } from './RaceOnline';
import { groupTiles, TilePicker } from './TilePicker';
import './duelPage.css';
import './racePage.css';

/**
 * «Кто быстрее» (`#/race`; владелец, 31.12.2026): «Слово», «Лестница слов», «Тающий стих», «Слово — картинка» и «Морфемная змейка»
 * вдвоём. `#/race/<игра>` — как играть: на одном экране (`…/local`) или каждый на своём (`#/race/<код>`, RaceOnline.tsx, до 8 игроков).
 * На одном экране половины — как в «Правде или лжи» (duelPage.css): на телефоне верхняя повёрнута к сидящему напротив, боком и
 * на компьютере — рядом. У каждого своё задание (src/core/race.ts); кто первым закончил, выиграл. Кнопки — `press`: на телефоне
 * два пальца одновременно (src/core/raceKeys.ts). Записи игр дня не меняются.
 */
export function RacePage({ view, how }: { view?: string; how?: string }) {
  const { t } = useI18n();
  const game = validGame(view) ? view : undefined;
  const code = !game && validCode(view?.toUpperCase()) ? view!.toUpperCase() : undefined;
  const local = how === 'local' && isRaceGame(view) ? view : undefined;
  useEffect(() => {
    document.title = `${game ? `${t(GAMES[game].name)} — ` : ''}${t('race.title')} · ${t('app.title')}`;
  }, [t, game]);
  return (
    <>
      <TopBar title={t(game ? GAMES[game].name : 'race.title')} />
      <main className="duel rc">{code ? <RaceOnline code={code} /> : local ? <Race game={local} /> : game ? <Choose game={game} /> : <Home />}</main>
      {!code && !local && <Colophon />}
    </>
  );
}

function Home() {
  const { t } = useI18n();
  const [code, setCode] = useState('');
  const typed = code.trim().toUpperCase();
  const enter = (e: FormEvent) => {
    e.preventDefault();
    if (validCode(typed)) location.hash = `#/race/${typed}`;
  };
  return (
    <div className="duel-home">
      <AllGamesLink />
      <h1>{t('race.title')}</h1>
      <p className="duel-lead">{t('race.lead')}</p>
      <div className="rc-games">
        {ROOM_GAMES.map((g) => (
          <a key={g} className="rc-game" href={`#/race/${g}`}>
            <span className="rc-game-i" aria-hidden="true">{GAMES[g].icon}</span>
            <b>{t(GAMES[g].name)}</b>
            <small>{t(GAMES[g].sub)}</small>
          </a>
        ))}
      </div>
      {raceOnline() && (
        <form className="duel-code" onSubmit={enter}>
          <label>
            {t('duel.haveCode')}
            <input value={code} onChange={(e) => setCode(e.target.value)} maxLength={5} autoCapitalize="characters" placeholder="ABCDE" />
          </label>
          <button type="submit" className="btn ghost" disabled={!validCode(typed)}>
            {t('duel.join')}
          </button>
        </form>
      )}
    </div>
  );
}

/** a game is chosen: on one screen or each on their own */
function Choose({ game }: { game: RoomGame }) {
  const { t, locale } = useI18n();
  const [set] = useState(raceSet);
  const [names, setNames] = useState<[string, string]>(set.names ?? ['', '']);
  const [verse, setVerse] = useState(set.verse ?? '');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const lang = contentLang(locale) as MeltLang;
  const online = async () => {
    setBusy(true);
    try {
      location.hash = `#/race/${await createRace(game)}`;
    } catch {
      setNote(t('race.failed'));
      setBusy(false);
    }
  };
  return (
    <div className="duel-home">
      <a className="all-games" href="#/race">
        <span aria-hidden="true">←</span> {t('race.title')}
      </a>
      <h1>
        <span aria-hidden="true">{GAMES[game].icon}</span> {t(GAMES[game].name)}
      </h1>
      <p className="duel-lead">{t(GAMES[game].sub)}</p>
      {raceOnline() && (
        <section className="rc-way">
          <h2>{t('race.online')}</h2>
          <p>{t(game === 'snake' ? 'race.onlineSnakeP' : 'race.onlineP')}</p>
          <button type="button" className="btn" onClick={online} disabled={busy}>
            {t('race.onlineGo')}
          </button>
          {note && <p role="alert">{note}</p>}
        </section>
      )}
      <section className="rc-way">
        <h2>{t('race.local')}</h2>
        <p>{t(game === 'snake' ? 'race.localSnakeP' : 'race.how')}</p>
        {game !== 'snake' && (
          <div className="duel-names rc-names">
            {([0, 1] as const).map((k) => (
              <label key={k}>
                {t('duel.player', { n: k + 1 })}
                <input
                  value={names[k]}
                  maxLength={20}
                  placeholder={t('duel.player', { n: k + 1 })}
                  onChange={(e) => {
                    const n: [string, string] = k ? [names[0], e.target.value] : [e.target.value, names[1]];
                    setNames(n);
                    saveRaceSet({ names: n });
                  }}
                />
              </label>
            ))}
          </div>
        )}
        {game === 'melt' && (
          <div className="rc-verse">
            <TilePicker
              label={t('race.verse')}
              icon="🫧"
              title={RACE_VERSES.find((v) => v.id === verse)?.title[lang] ?? t('race.verseAny')}
              groups={[
                { id: 'any', tiles: [{ id: '', title: t('race.verseAny'), icon: '🎲' }] },
                ...groupTiles(RACE_VERSES, (v) => meltSource(meltText(v.id.split(':')[0])!), (g) => t(MELT_SOURCE_LABEL[g as MeltSource]), (v) => ({ id: v.id, title: v.title[lang], he: `${v.words.slice(0, 3).join(' ')}…` })),
              ]}
              value={verse}
              onPick={(id) => {
                setVerse(id);
                saveRaceSet({ verse: id });
              }}
            />
          </div>
        )}
        <a className="btn ghost" href={game === 'snake' ? '#/lashon/snake2' : `#/race/${game}/local`}>
          {t('race.localGo')}
        </a>
      </section>
    </div>
  );
}

/* ───────── one screen: two halves, the start, the first to finish ───────── */

function Race({ game }: { game: RaceGame }) {
  const { t } = useI18n();
  const adults = useMode() === 'adults';
  const base = useRaceBase(game);
  /** 0 — nobody has pressed «Я готов(а)» yet */
  const [round, setRound] = useState(0);
  const [start, setStart] = useState(0);
  /** the end: the winner (null — a draw) and the time */
  const [end, setEnd] = useState<{ win: 0 | 1 | null; ms: number } | null>(null);
  const [out, setOut] = useState<[boolean, boolean]>([false, false]);
  const [wins, setWins] = useState<[number, number]>([0, 0]);
  const [bLeft, setBLeft] = useState(true);
  const [ready, setReady] = useState<[boolean, boolean]>([false, false]);
  const names = useMemo(() => ([0, 1] as const).map((k) => raceSet().names?.[k]?.trim() || t('duel.player', { n: k + 1 })), [t]);

  // a round begins when both have said they are ready (owner, 31.12.2026) — the first one and every next
  const [task, setTask] = useState<Task | null>(null);
  const both = useRef<[boolean, boolean]>([false, false]);
  const say = (k: 0 | 1) => {
    if (!base) return;
    both.current[k] = true;
    if (!both.current[1 - k]) return setReady([both.current[0], both.current[1]]);
    both.current = [false, false];
    setReady([false, false]);
    // the chosen verse — for one round; then others, not the ones of the last games
    const x = makeTask(base, Math.random, 2, racePast(), raceSet().verse);
    if (x.game === 'word') addPast(x.w.map((w) => w.id));
    if (x.game === 'melt') {
      addPast([x.v.id]);
      saveRaceSet({ verse: undefined });
    }
    warmPics(x, 0);
    warmPics(x, 1);
    setTask(x);
    setOut([false, false]);
    setEnd(null);
    setRound((n) => n + 1);
    setStart(Date.now() + RACE_COUNT_MS);
  };

  const now = useNow(!!task && !end);
  const left = start - now;
  const count = Math.ceil(left / 1000);
  const live = !!task && !end && left <= 0;
  useEffect(() => {
    if (!task || end || !start) return;
    sfx(count > 0 ? 'tick' : 'go');
  }, [Math.max(0, count), round]); // eslint-disable-line react-hooks/exhaustive-deps

  const over = useRef(0);
  const finish = (win: 0 | 1 | null) => {
    // one end a round, even when both finish in the same instant
    if (over.current === round) return;
    over.current = round;
    setEnd({ win, ms: Math.max(0, Date.now() - start) });
    if (win !== null) {
      setWins((w) => (win ? [w[0], w[1] + 1] : [w[0] + 1, w[1]]));
      celebrate('small', adults);
    }
    sfx('finish');
    markStudied();
    earn('answer', `race:${game}:${todayIso()}`);
  };
  const fail = (k: 0 | 1) => {
    if (out[1 - k]) return finish(null);
    setOut((o) => (k ? [o[0], true] : [true, o[1]]));
  };

  if (!base) return <p className="duel-note">{t('grp.loading')}</p>;
  const side = (k: 0 | 1, s: Side) => (
    <Half key={k} flip={k === 1} side={s} name={names[k]} wins={wins[k]} ms={end ? end.ms : start ? Math.max(0, now - start) : 0}>
      {!task ? (
        <ReadyGate game={game} on={ready[k]} wait={[names[1 - k]]} keys={s === 'left' ? 'race.keysL' : 'race.keysR'} onReady={() => say(k)} />
      ) : end ? (
        <End task={task} k={k} dict={base.dict} win={end.win} ms={end.ms} names={names} said={ready[k]} other={ready[1 - k]} again={() => say(k)} />
      ) : (
        <>
          <Board key={round} task={task} k={k} dict={base.dict} live={live && !out[k]} done={() => finish(k)} fail={() => fail(k)} />
          {!live && left > 0 && <Countdown n={count} game={game} keys={s === 'left' ? 'race.keysL' : 'race.keysR'} />}
          {out[k] && (
            <div className="rc-count out">
              <span>{t('race.out', { name: names[1 - k] })}</span>
              {task.game === 'word' && <WordLine dict={base.dict} w={task.w[k]} />}
            </div>
          )}
        </>
      )}
    </Half>
  );
  return (
    <div className="duel-board two rc-board" ref={(el) => watchSides(el, setBLeft)}>
      <SoundToggle />
      {side(1, bLeft ? 'left' : 'right')}
      {side(0, bLeft ? 'right' : 'left')}
    </div>
  );
}

function End({ task, k, dict, win, ms, names, said, other, again }: { task: Task; k: 0 | 1; dict: Dict; win: 0 | 1 | null; ms: number; names: string[]; said: boolean; other: boolean; again: () => void }) {
  const { t } = useI18n();
  // the last taps of the race don't start the next one
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setOpen(true), 1200);
    return () => clearTimeout(id);
  }, []);
  return (
    <div className={`rc-end${win === k ? ' won' : ''}`}>
      <h2>
        <span aria-hidden="true">{win === null ? '🤝 ' : win === k ? '🏆 ' : ''}</span>
        {win === null ? t('race.draw') : win === k ? t('race.won', { s: clockText(ms) }) : t('race.lost', { name: names[win] })}
      </h2>
      <Learn task={task} k={k} dict={dict} />
      <div className="rc-end-btns">
        {said ? (
          <p className="rc-ready-wait" role="status">
            <b>✓ {t('race.ready')}</b>
            <span>{t('race.waitFor', { names: names[1 - k] })}</span>
          </p>
        ) : (
          <button type="button" className="btn" data-k disabled={!open} {...press(again)}>
            {t(other ? 'race.ready' : 'duel.again')}
          </button>
        )}
        <a className="btn ghost" href="#/race">{t('race.other')}</a>
      </div>
    </div>
  );
}
