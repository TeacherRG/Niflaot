import { useEffect, useMemo, useState } from 'react';
import { useI18n } from '../i18n';
import type { MessageKey } from '../i18n/locales/ru';
import { TopBar } from './TopBar';
import { Colophon } from './Colophon';
import { useMode } from '../core/mode';
import { markStudied, todayIso } from '../core/habit';
import { earn } from '../core/coins';
import { celebrate, feedback } from '../core/fx';
import { copyText } from '../core/format';
import { track } from '../core/analytics';
import { routeLink, type Ref } from '../core/site';
import { gematria } from '../core/gematria';
import { loadDict, type Dict, type WordLang } from '../core/words';
import { WinHero } from './GameWin';
import { Coach, DailyAdapt, DifficultyPicker, GameClock, HebrewBadge, clockText, useCoach, useDifficulty, useGameClock, type CoachStep, type Difficulty } from './GameKit';
import {
  MISTAKES,
  dayNumber,
  loadGroups,
  makePuzzle,
  matchOf,
  pools,
  replay,
  saveGroups,
  shown,
  shuffle,
  rng,
  squares,
  stats,
  valueOf,
  type Group,
  type GroupsStore,
  type Guess,
  type Puzzle,
} from '../core/groups';

const TR_KEY = 'niflaot:groups-tr';
/** the friendly clock: minutes by difficulty — generous; out of time, nothing is lost (владелец, 10.12.2026: «нужно время, но friendly») */
const LIMIT: Record<Difficulty, number> = { easy: 15, normal: 8, hard: 4 };
const COACH: CoachStep[] = [
  { sel: '.grp-board', t: 'grp.c.board.t', b: 'grp.c.board.b' },
  { sel: '.grp-kinds-top', t: 'grp.c.kinds.t', b: 'grp.c.kinds.b' },
  { sel: '.grp-go', t: 'grp.c.check.t', b: 'grp.c.check.b' },
  { sel: '.grp-lives', t: 'grp.c.lives.t', b: 'grp.c.lives.b' },
  { sel: '.grp .gk-clock', t: 'grp.c.clock.t', b: 'grp.c.clock.b' },
  { sel: '.grp .gk-set', t: 'grp.c.level.t', b: 'grp.c.level.b' },
];
const showTr = () => {
  try {
    return localStorage.getItem(TR_KEY) !== '0';
  } catch {
    return true;
  }
};
/** the letters of a word with their values: מִטָּה → «40 + 9 + 5» */
const sumOf = (he: string) => [...he.replace(/[^א-ת]/g, '')].map((c) => gematria(c)).join(' + ');

/**
 * `#/groups` — «Четвёрки» (src/core/groups.ts): 16 words of the Tanakh, four groups of four — two topics, a common root and an
 * equal gematria. A puzzle a day, the same for everybody; four mistakes allowed.
 */
export function GroupsPage() {
  const { t, locale } = useI18n();
  const adults = useMode() === 'adults';
  const today = todayIso();
  const [dict, setDict] = useState<Dict | null>(null);
  const [store, setStore] = useState<GroupsStore>(loadGroups);
  const [sel, setSel] = useState<string[]>([]);
  const [msg, setMsg] = useState('');
  const [shake, setShake] = useState(false);
  const [mix, setMix] = useState(0);
  const [tr, setTr] = useState(showTr);
  const [copied, setCopied] = useState(false);
  const [coach, openCoach, closeCoach] = useCoach('niflaot:groups-coach');
  const [diff, setDiff] = useDifficulty('groups');
  const [clockStart] = useState(() => (store.cur?.d === today ? (store.cur.ms ?? 0) : 0));

  useEffect(() => {
    document.title = `${t('grp.title')} · ${t('app.title')}`;
  }, [t]);
  useEffect(() => {
    loadDict(locale as WordLang).then(setDict);
  }, [locale]);

  const n = dayNumber(today);
  const puzzle = useMemo<Puzzle | null>(() => (dict ? makePuzzle(pools(dict.words, dict.tr), n) : null), [dict, n]);
  const guesses: Guess[] = store.cur?.d === today ? store.cur.g : [];
  const played = puzzle ? replay(puzzle, guesses) : null;
  const word = (id: string) => dict!.words[dict!.rank.get(id)! - 1];
  const ms = useGameClock(!!played && !played.done && !coach, clockStart, (v) =>
    setStore((s) => {
      const c = s.cur?.d === today ? s.cur : { d: today, g: [] as Guess[] };
      if (c.ms === Math.round(v)) return s;
      const r: GroupsStore = { ...s, cur: { ...c, ms: Math.round(v) } };
      saveGroups(r);
      return r;
    }),
  );
  // translations under the words: easy — always, hard — never, normal — as the player chose
  const trOn = diff === 'easy' ? true : diff === 'hard' ? false : tr;

  const label = (g: Group) =>
    g.kind === 'topic' ? t(`ln.gr.${g.key}` as MessageKey) : g.kind === 'root' ? t('grp.root', { root: [...g.key].join('-') }) : t('grp.gem', { n: g.key });

  const left = puzzle && played ? puzzle.order.filter((id) => !played.found.some((k) => puzzle.groups[k].ids.includes(id))) : [];
  const board = useMemo(() => (mix ? shuffle(rng(mix * 131 + n), left) : left), [mix, left.join()]);

  if (!dict || !puzzle || !played) {
    return (
      <>
        <TopBar title={t('grp.title')} />
        <div className="wrap grp">
          <p className="zip-how">{t('grp.loading')}</p>
        </div>
      </>
    );
  }

  const toggle = (id: string) => {
    if (played.done) return;
    setMsg('');
    setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : s.length < 4 ? [...s, id] : s));
  };
  const submit = () => {
    if (sel.length !== 4 || played.done) return;
    const g = [...sel].sort();
    if (guesses.some((x) => x.join() === g.join())) {
      setMsg(t('grp.already'));
      return;
    }
    const next = [...guesses, g];
    const after = replay(puzzle, next);
    const rec: GroupsStore = { ...store, cur: { d: today, g: next, ms: Math.round(ms) } };
    if (after.done) rec.d = { ...store.d, [today]: [after.mistakes, after.won ? 1 : 0] };
    saveGroups(rec);
    setStore(rec);
    setSel([]);
    if (matchOf(puzzle, g) >= 0) {
      feedback('right');
      markStudied();
      setMsg(t('grp.right', { name: label(puzzle.groups[matchOf(puzzle, g)]) }));
      if (after.won) {
        earn('answer', `gr:${today}`);
        celebrate(after.mistakes ? 'small' : 'big', adults);
        feedback(after.mistakes ? 'finish' : 'perfect');
      }
    } else {
      feedback('wrong', 0, null);
      setShake(true);
      setTimeout(() => setShake(false), 450);
      setMsg(after.done ? t('grp.lost') : after.lastAway ? t('grp.oneAway') : t('grp.wrong'));
    }
  };
  const setTranslations = (on: boolean) => {
    setTr(on);
    try {
      localStorage.setItem(TR_KEY, on ? '1' : '0');
    } catch {
      /* private mode */
    }
  };

  const st = stats(store.d, today);
  const shareText = (ref: Ref) =>
    t('grp.shareText', {
      n,
      result: played.won ? t('grp.shareWon', { k: played.mistakes }) : t('grp.shareLost'),
      squares: squares(puzzle, guesses) + `\n⏱ ${clockText(ms)}`,
      link: routeLink('groups', ref, locale),
    });
  const share = async (dare = false) => {
    const say = (ref: Ref) => (dare ? t('win.dareText') + '\n\n' : '') + shareText(ref);
    try {
      if (navigator.share) return await navigator.share({ text: say('share') }), track('share');
    } catch (e) {
      if ((e as Error).name === 'AbortError') return;
    }
    if (await copyText(say('copy'))) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const tile = (id: string) => {
    const w = word(id);
    return (
      <button key={id} type="button" className={`grp-tile${sel.includes(id) ? ' on' : ''}`} aria-pressed={sel.includes(id)} onClick={() => toggle(id)} disabled={played.done}>
        <span className="he" lang="he">
          {shown(w)}
        </span>
        {trOn && <small>{dict.tr[id]}</small>}
      </button>
    );
  };
  const solved = (k: number) => {
    const g = puzzle.groups[k];
    return (
      <div key={k} className={`grp-solved c${k + 1}`}>
        <b>{label(g)}</b>
        <span className="grp-solved-w">
          {g.ids.map((id) => (
            <span key={id} className="he" lang="he">
              {shown(word(id))}
            </span>
          ))}
        </span>
      </div>
    );
  };
  // shown after the game: the groups not found, in their order
  const rest = played.done ? puzzle.groups.map((_, k) => k).filter((k) => !played.found.includes(k)) : [];

  return (
    <>
      <TopBar title={t('grp.title')} />
      <div className="wrap zip grp">
        <header className="tk-head">
          <h1>
            {t('grp.title')}{' '}
            <span className="he" lang="he">
              רְבִיעִיּוֹת
            </span>
          </h1>
          <p className="ws-lead">
            <HebrewBadge need="letters" /> {t('grp.lead')}
          </p>
          {/* виды групп — сразу на виду, и на телефоне (владелец, 08.12.2026: «непонятно, что темы не только гематрий») */}
          <p className="grp-kinds-top">
            <span>{t('grp.kindsShort')}</span>
            <span className="c1">{t('grp.ks.topic')}</span>
            <span className="c3">{t('grp.ks.root')}</span>
            <span className="c4">{t('grp.ks.gem')}</span>
          </p>
        </header>
        {!played.done && <DailyAdapt game="groups" today={today} value={diff} onChange={setDiff} what={{ easy: t('grp.d.easy', { m: LIMIT.easy }), normal: t('grp.d.normal', { m: LIMIT.normal }), hard: t('grp.d.hard', { m: LIMIT.hard }) }} />}

        <div className="zip-bar">
          <span className="zip-level">{t('grp.no', { n })}</span>
          <span className="zip-ref grp-lives" aria-label={t('grp.mistakesLeft', { k: MISTAKES - played.mistakes })}>
            {t('grp.mistakesLeftShort')}{' '}
            {Array.from({ length: MISTAKES }, (_, i) => (
              <span key={i} className={i < MISTAKES - played.mistakes ? 'on' : ''} aria-hidden="true">
                ●
              </span>
            ))}
          </span>
          <button type="button" className="wd-help" onClick={openCoach} aria-label={t('gk.how')} title={t('gk.how')}>
            ?
          </button>
        </div>
        <GameClock ms={ms} limit={LIMIT[diff] * 60000} done={played.done} />
        <div className="grp-found">
          {played.found.map(solved)}
          {rest.map(solved)}
        </div>

        {!played.done && (
          <>
            <div className={`grp-board${shake ? ' shake' : ''}`} role="group" aria-label={t('grp.boardLabel')}>
              {board.map(tile)}
            </div>
            <p className="zip-how" role="status" aria-live="polite">
              {msg || t('grp.how', { k: sel.length })}
            </p>
            <div className="zip-actions">
              <button className="btn" onClick={() => setMix((m) => m + 1)}>
                ⤨ {t('grp.shuffle')}
              </button>
              <button className="btn" onClick={() => setSel([])} disabled={!sel.length}>
                {t('grp.clear')}
              </button>
              <button className="btn gold grp-go" onClick={submit} disabled={sel.length !== 4}>
                {t('grp.check')}
              </button>
            </div>
            {diff === 'normal' && (
              <label className="grp-trs">
                <input type="checkbox" checked={tr} onChange={(e) => setTranslations(e.target.checked)} /> {t('grp.showTr')}
              </label>
            )}
          </>
        )}

        {played.done && (
          <section className="zip-win" aria-live="polite">
            <WinHero
              game="groups"
              dare={() => share(true)}
              outcome={played.won ? (played.mistakes ? 'won' : 'perfect') : 'lost'}
              title={played.won ? t(played.mistakes ? 'grp.won' : 'grp.perfect') : t('grp.lostH')}
              stats={[
                { icon: '✖', label: t('win.mistakes'), value: played.mistakes },
                { icon: '⏱', label: t('win.time'), value: Math.round(ms / 1000), show: (v: number) => clockText(v * 1000) },
              ]}
            />
            <pre className="grp-squares" aria-hidden="true">
              {squares(puzzle, guesses)}
            </pre>
            <p className="zip-win-stats">{t('grp.stats', st)}</p>
            <h3>{t('grp.explain')}</h3>
            {puzzle.groups.map((g, k) => (
              <div key={k} className={`grp-ex c${k + 1}`}>
                <b>{label(g)}</b>
                <small>{t(`grp.kind.${g.kind}`)}</small>
                <ul>
                  {g.ids.map((id) => {
                    const w = word(id);
                    return (
                      <li key={id}>
                        <a href={`#/words/${id}`}>
                          <span className="he" lang="he">
                            {shown(w)}
                          </span>{' '}
                          — {dict.tr[id]}
                        </a>
                        {g.kind === 'gem' && (
                          <small dir="ltr">
                            {' '}
                            {sumOf(shown(w))} = {valueOf(w)}
                          </small>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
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

        <DifficultyPicker value={diff} onChange={setDiff} what={{ easy: t('grp.d.easy', { m: LIMIT.easy }), normal: t('grp.d.normal', { m: LIMIT.normal }), hard: t('grp.d.hard', { m: LIMIT.hard }) }} />
        <section className="pt-legend">
          <h2>{t('patches.rulesH')}</h2>
          <ul className="pt-rules">
            {(['grp.rule1', 'grp.rule2', 'grp.rule3'] as const).map((i) => (
              <li key={i}>{t(i)}</li>
            ))}
          </ul>
          <h2>{t('grp.kindsH')}</h2>
          <ul className="pt-rules grp-kinds">
            <li className="c1">{t('grp.kind.topic')}</li>
            <li className="c3">{t('grp.kind.root')}</li>
            <li className="c4">{t('grp.kind.gem')}</li>
          </ul>
        </section>
      </div>
      <Coach steps={COACH} open={coach} onClose={closeCoach} />
      <Colophon />
    </>
  );
}
