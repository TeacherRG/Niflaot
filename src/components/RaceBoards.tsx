import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useI18n } from '../i18n';
import type { MessageKey } from '../i18n/locales/ru';
import { contentLang, useNow } from './DuelParts';
import { clockText } from './GameKit';
import { useHebrewLevel } from '../core/hebrewLevel';
import { sfx } from '../core/fx';
import { letterName } from '../core/letterNames';
import { readHebrew } from '../core/translit';
import { headOf, loadDict, type Dict, type Word, type WordLang } from '../core/words';
import { shuffle, skeleton } from '../core/groups';
import { ALEPH_BET, LENGTH, TRIES, answers, display, keyMarks, loadForms, lookalikeFix, score } from '../core/wordDay';
import { LEN, hintNext, ladderWords, type Ladder } from '../core/ladder';
import { bare, type splitWords } from '../core/melt';
import type { MeltLang } from '../core/meltTexts';
import { PIC_WORDS, picSrc, type PicQuestion } from '../core/picWords';
import { HINT_MS, LADDER_STEPS, MISS_MS, PIC_N, WORD_HELP, raceLadders, RACE_VERSES, mishleiVerses, racePics, raceVerse, raceWords, turnVerse, turnWords, type MishleiRow, type RaceGame, type RaceVerse, type Turn } from '../core/race';
import { root } from '../core/tanakh';
import type { RoomGame } from '../core/raceRoom';
import { press, useSideCursor, type Side } from '../core/raceKeys';

/** «Кто быстрее» — задания и доски игроков: общие для игры на одном экране (RacePage.tsx) и с друзьями онлайн (RaceOnline.tsx). */

export const GAMES: Record<RoomGame, { icon: string; name: MessageKey; sub: MessageKey }> = {
  word: { icon: '🔤', name: 'race.word', sub: 'race.wordP' },
  ladder: { icon: '🪜', name: 'wl.title', sub: 'race.ladderP' },
  melt: { icon: '📜', name: 'ml.title', sub: 'race.meltP' },
  pics: { icon: '🖼️', name: 'pic.title', sub: 'race.picsP' },
  snake: { icon: '🐍', name: 'race.snake', sub: 'race.snakeP' },
};

export const GOAL: Record<RaceGame, MessageKey> = { word: 'race.goalWord', ladder: 'race.goalLadder', melt: 'race.goalMelt', pics: 'race.goalPics' };

export const goalN = (g: RaceGame) => (g === 'ladder' ? LADDER_STEPS : PIC_N);

/* ───────── the tasks ───────── */

export type Task =
  | { game: 'word'; w: Word[]; forms: Set<string> }
  | { game: 'ladder'; l: Ladder[]; nodes: Map<string, Word>; forms: Set<string> }
  | { game: 'melt'; v: RaceVerse }
  | { game: 'pics'; q: PicQuestion[][] };

/** the verses: «Наизусть» and Mishlei; no net — only the first ones */
const loadVerses = (): Promise<RaceVerse[]> =>
  fetch(`${root()}reading/mishlei/race.json`)
    .then((r) => (r.ok ? (r.json() as Promise<MishleiRow[]>) : []))
    .then((x) => [...RACE_VERSES, ...mishleiVerses(x)])
    .catch(() => RACE_VERSES);

/** the dictionary and the word lists a game needs; null — loading (or no game) */
export function useRaceBase(game: RaceGame | null) {
  const { locale } = useI18n();
  const lang = locale as WordLang;
  const [dict, setDict] = useState<Dict | null>(null);
  const [got, setGot] = useState<{ game: RaceGame; forms: Set<string>; verses: RaceVerse[] } | null>(null);
  useEffect(() => {
    if (!game) return;
    let on = true;
    loadDict(lang).then((d) => on && setDict(d));
    const need = game === 'word' ? LENGTH : game === 'ladder' ? LEN : 0;
    if (need) loadForms(need).then((f) => on && setGot({ game, forms: f, verses: [] }));
    else if (game === 'melt') loadVerses().then((verses) => on && setGot({ game, forms: new Set(), verses }));
    else setGot({ game, forms: new Set(), verses: [] });
    return () => {
      on = false;
    };
  }, [lang, game]);
  return useMemo(() => {
    if (!dict || !game || got?.game !== game) return null;
    const { forms, verses } = got;
    return {
      game,
      dict,
      forms,
      verses,
      list: game === 'word' ? answers(dict.words, dict.tr, forms) : [],
      nodes: game === 'ladder' ? ladderWords(dict.words, dict.tr, forms) : new Map<string, Word>(),
      pics: game === 'pics' ? PIC_WORDS.filter((id) => dict.tr[id] && dict.rank.has(id)) : [],
    };
  }, [dict, got, game]);
}
export type RaceBase = NonNullable<ReturnType<typeof useRaceBase>>;

/** the tasks of `n` players; `seen` — words and verses of the last games; `verse` — the chosen one; `turn` — a room online: its own order */
export function makeTask(b: RaceBase, rnd: () => number, n: number, seen: string[] = [], verse?: string, turn?: Turn): Task {
  const rank = (id: string) => b.dict.rank.get(id) ?? 1e9;
  if (b.game === 'word') return { game: 'word', w: turn ? turnWords(b.list, rank, turn, n) : raceWords(b.list, rank, rnd, seen, n), forms: b.forms };
  if (b.game === 'ladder') return { game: 'ladder', l: raceLadders(b.nodes, b.dict.words, b.forms, rnd, n), nodes: b.nodes, forms: b.forms };
  if (b.game === 'melt') return { game: 'melt', v: turn ? turnVerse(b.verses, turn) : raceVerse(verse, rnd, seen, b.verses) };
  return { game: 'pics', q: racePics(b.pics, rnd, n) };
}
/** the pictures of the first questions of player `k` — ahead of the start */
export function warmPics(task: Task, k: number) {
  if (task.game === 'pics') for (const x of task.q[k].slice(0, 2)) for (const id of x.options) new Image().src = picSrc(id);
}

/** what a board gets: `live` — taps count; `way` — how far, 0–99 %; it reports once: done or out of tries */
export interface BoardProps {
  dict: Dict;
  live: boolean;
  done: () => void;
  fail: () => void;
  way?: (p: number) => void;
}
export function Board({ task, k, ...p }: BoardProps & { task: Task; k: number }) {
  return task.game === 'word' ? (
    <WordHalf {...p} word={task.w[k]} forms={task.forms} />
  ) : task.game === 'ladder' ? (
    <LadderHalf {...p} ladder={task.l[k]} nodes={task.nodes} forms={task.forms} />
  ) : task.game === 'melt' ? (
    <MeltHalf {...p} verse={task.v} />
  ) : (
    <PicsHalf {...p} round={task.q[k]} />
  );
}

/** «3, 2, 1» over the board: what to do and, at a computer, the keys */
export function Countdown({ n, game, keys }: { n: number; game: RaceGame; keys: MessageKey }) {
  const { t } = useI18n();
  return (
    <div className="rc-count" aria-live="assertive">
      <b key={n} className="num">{n}</b>
      <span>{t(GOAL[game], { n: goalN(game) })}</span>
      <small className="rc-keys">{t(keys)}</small>
    </div>
  );
}

/** before the start: what to do and «Я готов(а)»; the countdown begins when everybody has pressed (owner, 31.12.2026) */
export function ReadyGate({ game, on, wait, keys, onReady, children }: { game: RoomGame; on: boolean; wait: string[]; keys?: MessageKey; onReady?: () => void; children?: ReactNode }) {
  const { t } = useI18n();
  return (
    <div className="rc-body rc-ready">
      <span className="rc-game-i" aria-hidden="true">{GAMES[game].icon}</span>
      <p className="rc-ready-goal">{game === 'snake' ? t('race.snakeP') : t(GOAL[game], { n: goalN(game) })}</p>
      {keys && <small className="rc-keys">{t(keys)}</small>}
      {on ? (
        <p className="rc-ready-wait" role="status">
          <b>✓ {t('race.ready')}</b>
          <span>{t('race.waitFor', { names: wait.join(', ') })}</span>
        </p>
      ) : (
        <>
          <button type="button" className="btn" data-k disabled={!onReady} {...press(() => onReady?.())}>
            {t('race.ready')}
          </button>
          <p className="rc-note">{t('race.readyP')}</p>
        </>
      )}
      {children}
    </div>
  );
}

/* ───────── a player's part of the screen ───────── */

export function Half({ flip, side, name, wins, ms, children }: { flip: boolean; side: Side; name: string; wins: number | null; ms: number; children: ReactNode }) {
  const { t } = useI18n();
  const box = useRef<HTMLElement>(null);
  useSideCursor(box, side);
  return (
    <section ref={box} className={`duel-half rc-half${flip ? ' flip' : ''}`} aria-label={name}>
      <header className="rc-hud">
        <b className="rc-name">{name}</b>
        {wins !== null && (
          <span className="rc-wins" aria-label={t('race.wins', { n: wins })} title={t('race.wins', { n: wins })}>
            🏆 <b className="num">{wins}</b>
          </span>
        )}
        <span className="rc-time num" role="timer">⏱ {clockText(ms)}</span>
      </header>
      {children}
    </section>
  );
}

/** a word with its reading and translation */
export function WordLine({ dict, w }: { dict: Dict; w: Word }) {
  const { locale } = useI18n();
  const level = useHebrewLevel();
  return (
    <span className="rc-line">
      <span className="he" lang="he">{headOf(w)}</span>
      {level !== 'reads' && <small>{readHebrew(headOf(w), locale)}</small>}
      <span>— {dict.tr[w.id]}</span>
    </span>
  );
}

/** what was learned in the race: the word, the ladder, the verse, the ten words of player `k` */
export function Learn({ task, k, dict }: { task: Task; k: number; dict: Dict }) {
  const { locale } = useI18n();
  const lang = contentLang(locale) as MeltLang;
  return (
    <div className="rc-learn">
      {task.game === 'word' && <WordLine dict={dict} w={task.w[k]} />}
      {task.game === 'ladder' &&
        task.l[k].path.map((x) => {
          const w = task.nodes.get(x);
          return w ? <WordLine key={x} dict={dict} w={w} /> : null;
        })}
      {task.game === 'melt' && (
        <>
          <p className="he rc-verse-he" lang="he" dir="rtl">{task.v.words.join(' ')}</p>
          <p>{task.v.tr[lang]}</p>
        </>
      )}
      {task.game === 'pics' &&
        task.q[k].map((q) => {
          const w = dict.words[(dict.rank.get(q.id) ?? 1) - 1];
          return w ? <WordLine key={q.id} dict={dict} w={w} /> : null;
        })}
    </div>
  );
}

/* ───────── the letters ───────── */

const ROWS = [ALEPH_BET.slice(0, 8), ALEPH_BET.slice(8, 15), ALEPH_BET.slice(15)];
function Keyboard({ marks, on, del, enter }: { marks?: Record<string, string>; on: (c: string) => void; del: () => void; enter?: () => void }) {
  const { t, locale } = useI18n();
  return (
    <div className="wd-keys rc-kb" dir="rtl" aria-label={t('wd.keysLabel')}>
      {ROWS.map((row, i) => (
        <div key={i} className="wd-krow">
          {row.map((c) => (
            <button key={c} type="button" data-k className={`wd-key${marks?.[c] ? ` ${marks[c]}` : ''}`} aria-label={letterName(c, locale)} {...press(() => on(c))}>
              <span lang="he">{c}</span>
            </button>
          ))}
          {i === 1 && (
            <button type="button" data-k className="wd-key wd-del" aria-label={t(enter ? 'wd.del' : 'wl.back')} {...press(del)}>
              {enter ? '⌫' : '↶'}
            </button>
          )}
          {i === 2 && enter && (
            <button type="button" data-k className="wd-key wide enter" {...press(enter)}>
              {t('wd.enter')}
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

/** a short message of a half: shows for 3 s */
function useNote(): [string, (s: string) => void] {
  const [note, set] = useState('');
  useEffect(() => {
    if (!note) return;
    const id = setTimeout(() => set(''), 3000);
    return () => clearTimeout(id);
  }, [note]);
  return [note, set];
}
const spell = (w: string, len: number) => [...w].map((c, i) => display(c, i, len)).join('');

/* ───────── «Слово» ───────── */

function WordHalf({ dict, live, done, fail, way, word, forms }: BoardProps & { word: Word; forms: Set<string> }) {
  const { t } = useI18n();
  const answer = skeleton(word.he);
  const [guesses, setGuesses] = useState<string[]>([]);
  const [typed, setTyped] = useState('');
  const [note, setNote] = useNote();
  const marks = useMemo(() => keyMarks(guesses, answer), [guesses, answer]);
  const enter = () => {
    if (!live) return;
    if (typed.length < LENGTH) return setNote(t('wd.short', { n: LENGTH }));
    if (typed !== answer && !forms.has(typed)) {
      const fix = lookalikeFix(typed, (w) => forms.has(w));
      sfx('wrong');
      setNote(t('wd.unknownShort', { w: spell(typed, LENGTH) }) + (fix ? ` ${spell(fix.word, LENGTH)}?` : ''));
      return;
    }
    const g = [...guesses, typed];
    setGuesses(g);
    setTyped('');
    setNote('');
    if (typed === answer) done();
    else if (g.length >= TRIES) {
      sfx('wrong');
      fail();
    } else {
      sfx('lock');
      way?.(Math.max(...g.map((x) => score(x, answer).filter((m) => m === 'g').length)) * 20 + g.length);
    }
  };
  const n = guesses.length;
  return (
    <>
      <div className="rc-body">
        <div className="rc-tries" dir="rtl">
          {Array.from({ length: TRIES }, (_, r) => {
            const w = guesses[r] ?? (r === n ? typed : '');
            const m = guesses[r] ? score(guesses[r], answer) : null;
            return (
              <div key={r} className={`rc-try${r === n && live ? ' now' : ''}`}>
                {Array.from({ length: LENGTH }, (_, i) => (
                  <span key={i} className={`wd-cell${m ? ` ${m[i]}` : ''}`} lang="he">{w[i] ? display(w[i], i) : ''}</span>
                ))}
              </div>
            );
          })}
        </div>
        <p className="rc-note" role="status">
          {note ||
            (n >= WORD_HELP[0] ? (
              <>
                💡 {dict.tr[word.id]}
                {n >= WORD_HELP[1] && (
                  <>
                    {' · '}
                    <span className="he" lang="he">{answer[0]}…</span>
                  </>
                )}
              </>
            ) : (
              t('race.wordHelp', { n: WORD_HELP[0] })
            ))}
        </p>
      </div>
      <Keyboard marks={marks} on={(c) => live && setTyped((s) => (s.length < LENGTH ? s + c : s))} del={() => live && setTyped((s) => s.slice(0, -1))} enter={enter} />
    </>
  );
}

/* ───────── «Лестница слов» ───────── */

function LadderHalf({ dict, live, done, way, ladder, nodes, forms }: BoardProps & { ladder: Ladder; nodes: Map<string, Word>; forms: Set<string> }) {
  const { t } = useI18n();
  const [path, setPath] = useState([ladder.from]);
  const [sel, setSel] = useState(0);
  const [note, setNote] = useNote();
  const [hintAt, setHintAt] = useState(0);
  const now = useNow(hintAt > 0);
  const last = path[path.length - 1];
  const step = (w: string) => {
    setPath((p) => [...p, w]);
    setNote('');
    if (w === ladder.to) done();
    else {
      sfx('pair');
      way?.([...w].filter((c, i) => c === ladder.to[i]).length * 30 + 5);
    }
  };
  const letter = (c: string) => {
    if (!live || hintAt || last[sel] === c) return;
    const w = last.slice(0, sel) + c + last.slice(sel + 1);
    if (path.includes(w)) return setNote(t('wl.again'));
    if (!forms.has(w) && !nodes.has(w)) {
      sfx('wrong');
      return setNote(t('wl.unknown', { w: spell(w, LEN) }));
    }
    step(w);
  };
  const back = () => live && !hintAt && path.length > 1 && setPath((p) => p.slice(0, -1));
  // the hint: the next step of the shortest way, after a wait
  useEffect(() => {
    if (!hintAt) return;
    const id = setTimeout(() => {
      setHintAt(0);
      const w = hintNext(last, ladder.to, nodes, forms, path);
      if (w) step(w);
      else setNote(t('wl.noWay'));
    }, Math.max(0, hintAt - Date.now()));
    return () => clearTimeout(id);
  }, [hintAt]); // eslint-disable-line react-hooks/exhaustive-deps
  const gloss = (k: string) => {
    const w = nodes.get(k);
    return <span className="rc-gloss">{w ? dict.tr[w.id] : t('wl.form')}</span>;
  };
  return (
    <>
      <div className="rc-body">
        <p className="rc-path he" lang="he" dir="rtl">
          {path.slice(0, -1).map((w, i) => (
            <span key={i}>{spell(w, LEN)} ←</span>
          ))}
        </p>
        <div className="rc-rung now">
          <span className="wl-tiles" dir="rtl">
            {[...last].map((c, i) => (
              <button key={i} type="button" data-k className={`wl-tile${sel === i ? ' on' : ''}`} lang="he" aria-pressed={sel === i} aria-label={t('wl.pickPos', { n: i + 1, l: c })} {...press(() => live && setSel(i))}>
                {display(c, i, LEN)}
              </button>
            ))}
          </span>
          {gloss(last)}
        </div>
        <div className="rc-rung goal">
          <span className="wl-tiles" dir="rtl">
            {[...ladder.to].map((c, i) => (
              <span key={i} className={`wl-tile${last[i] === c ? ' ch' : ''}`} lang="he">{display(c, i, LEN)}</span>
            ))}
          </span>
          {gloss(ladder.to)}
        </div>
        <p className="rc-note" role="status">
          {note || t('race.ladderHow')}{' '}
          <button type="button" data-k className="rc-hint" disabled={!!hintAt} aria-label={t('race.hint', { s: HINT_MS / 1000 })} title={t('race.hint', { s: HINT_MS / 1000 })} {...press(() => live && !hintAt && setHintAt(Date.now() + HINT_MS))}>
            💡 {hintAt ? Math.max(1, Math.ceil((hintAt - now) / 1000)) : `${HINT_MS / 1000} ${t('race.sec')}`}
          </button>
        </p>
      </div>
      <Keyboard on={letter} del={back} />
    </>
  );
}

/* ───────── «Тающий стих» ───────── */

type Words = ReturnType<typeof splitWords>;
function MeltHalf({ live, done, way, verse }: BoardProps & { verse: RaceVerse }) {
  const { t, locale } = useI18n();
  const lang = contentLang(locale) as MeltLang;
  const [hidden, setHidden] = useState(false);
  const [taken, setTaken] = useState<number[]>([]);
  const [miss, setMiss] = useState<number | null>(null);
  const tiles = useMemo(() => shuffle(Math.random, verse.words as Words), [verse]);
  useEffect(() => {
    if (miss === null) return;
    const id = setTimeout(() => setMiss(null), MISS_MS);
    return () => clearTimeout(id);
  }, [miss]);
  const pick = (i: number) => {
    if (!live || miss !== null || taken.includes(i)) return;
    if (bare(tiles[i]) !== bare(verse.words[taken.length])) {
      sfx('wrong');
      return setMiss(i);
    }
    const next = [...taken, i];
    setTaken(next);
    if (next.length === verse.words.length) done();
    else {
      sfx('pair');
      way?.(Math.round((99 * next.length) / verse.words.length));
    }
  };
  if (!hidden)
    return (
      <div className="rc-body rc-look">
        <p className="he rc-verse-he" lang="he" dir="rtl">{verse.words.join(' ')}</p>
        <p className="rc-verse-tr">{verse.tr[lang]}</p>
        <button type="button" className="btn" data-k {...press(() => live && setHidden(true))}>
          {t('race.hide')}
        </button>
      </div>
    );
  return (
    <div className="rc-body">
      <p className="he rc-slots" lang="he" dir="rtl">
        {verse.words.map((w, i) => (
          <span key={i} className={i < taken.length ? 'got' : i === taken.length ? 'now' : ''}>{i < taken.length ? w : i + 1}</span>
        ))}
      </p>
      <div className="rc-tiles" dir="rtl">
        {tiles.map((w, i) => (
          <button key={i} type="button" data-k className={`rc-tile he${miss === i ? ' bad' : ''}`} lang="he" disabled={taken.includes(i)} {...press(() => pick(i))}>
            {w}
          </button>
        ))}
      </div>
      <p className="rc-note" role="status">{miss === null ? t('race.meltHow') : t('race.miss')}</p>
    </div>
  );
}

/* ───────── «Слово — картинка» ───────── */

function PicsHalf({ dict, live, done, way, round }: BoardProps & { round: PicQuestion[] }) {
  const { t, locale } = useI18n();
  const level = useHebrewLevel();
  const [i, setI] = useState(0);
  const [miss, setMiss] = useState<string[]>([]);
  const [wait, setWait] = useState(false);
  const [ok, setOk] = useState(false);
  const q = round[i];
  const w = dict.words[(dict.rank.get(q.id) ?? 1) - 1];
  useEffect(() => {
    for (const id of round[i + 1]?.options ?? []) new Image().src = picSrc(id);
  }, [round, i]);
  useEffect(() => {
    if (!wait) return;
    const id = setTimeout(() => setWait(false), MISS_MS);
    return () => clearTimeout(id);
  }, [wait]);
  useEffect(() => {
    if (!ok) return;
    const id = setTimeout(() => {
      setOk(false);
      setMiss([]);
      setI((n) => n + 1);
    }, 450);
    return () => clearTimeout(id);
  }, [ok]);
  const pick = (id: string) => {
    if (!live || wait || ok || miss.includes(id)) return;
    if (id !== q.id) {
      sfx('wrong');
      setMiss((m) => [...m, id]);
      return setWait(true);
    }
    if (i + 1 === round.length) return done();
    sfx('right');
    way?.(Math.round((99 * (i + 1)) / round.length));
    setOk(true);
  };
  return (
    <div className="rc-body rc-pics">
      <div className="rc-pic-word">
        <small className="num">{t('duel.of', { i: i + 1, n: round.length })}</small>
        <b className="he" lang="he">{headOf(w)}</b>
        {level === 'none' && <small>{readHebrew(headOf(w), locale as WordLang)}</small>}
        <small className="rc-pic-tr">{ok ? dict.tr[q.id] : wait ? t('race.miss') : ''}</small>
        <span className="rc-bar" aria-hidden="true"><i style={{ width: `${((i + (ok ? 1 : 0)) / round.length) * 100}%` }} /></span>
      </div>
      <div className={`rc-pic-grid${wait ? ' wait' : ''}`}>
        {q.options.map((id, k) => (
          <button key={id} type="button" data-k className={`rc-pic${miss.includes(id) ? ' bad' : ''}${ok && id === q.id ? ' ok' : ''}`} aria-label={`${t('pic.option')} ${k + 1}`} {...press(() => pick(id))}>
            <img src={picSrc(id)} alt="" draggable={false} />
          </button>
        ))}
      </div>
    </div>
  );
}
