import { useEffect, useMemo, useState } from 'react';
import { AllGamesLink, GroupsModes } from './GamesList';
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
import { pageLink, type Ref } from '../core/site';
import { gematria } from '../core/gematria';
import { loadDict, type Dict, type WordLang } from '../core/words';
import { WinHero } from './GameWin';
import { Sheet } from './ui';
import { FocusGame } from '../core/gameFocus';
import { Coach, DailyAdapt, DifficultySeg, HebrewBadge, clockText, useCoach, useDifficulty, useGameClock, type CoachStep, type Difficulty } from './GameKit';
import {
  LEVEL_KINDS,
  LEVEL_MISTAKES,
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
  { sel: '.grp-time', t: 'grp.c.clock.t', b: 'grp.c.clock.b' },
  { sel: '.grp-set-btn', t: 'grp.c.level.t', b: 'grp.c.level.b' },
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
  const [rules, setRules] = useState(false);
  const [settings, setSettings] = useState(false);
  const [coach, openCoach, closeCoach] = useCoach('niflaot:groups-coach');
  const [diff, setDiff] = useDifficulty('groups');
  // the puzzle of the day is its own on each level (owner, 31.12.2026: «сделай легче и 3 уровня»)
  const mine = (s: GroupsStore) => s.cur?.d === today && (s.cur.l ?? 'hard') === diff;
  const [clockStart] = useState(() => (mine(store) ? (store.cur!.ms ?? 0) : 0));
  const max = LEVEL_MISTAKES[diff];
  useEffect(() => {
    setSel([]);
    setMsg('');
  }, [diff]);

  useEffect(() => {
    document.title = `${t('grp.title')} · ${t('app.title')}`;
  }, [t]);
  useEffect(() => {
    loadDict(locale as WordLang).then(setDict);
  }, [locale]);

  const n = dayNumber(today);
  const puzzle = useMemo<Puzzle | null>(() => (dict ? makePuzzle(pools(dict.words, dict.tr), n, diff) : null), [dict, n, diff]);
  const guesses: Guess[] = mine(store) ? store.cur!.g : [];
  const played = puzzle ? replay(puzzle, guesses, max) : null;
  const word = (id: string) => dict!.words[dict!.rank.get(id)! - 1];
  const ms = useGameClock(!!played && !played.done && !coach, clockStart, (v) =>
    setStore((s) => {
      const c = mine(s) ? s.cur! : { d: today, g: [] as Guess[], l: diff };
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
    const after = replay(puzzle, next, max);
    const rec: GroupsStore = { ...store, cur: { d: today, g: next, ms: Math.round(ms), l: diff } };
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
      link: pageLink('groups', locale, ref),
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

  const what = { easy: t('grp.d.easy', { m: LIMIT.easy }), normal: t('grp.d.normal', { m: LIMIT.normal }), hard: t('grp.d.hard', { m: LIMIT.hard }) };
  const limit = LIMIT[diff] * 60000;
  const over = ms >= limit;
  const lives = max - played.mistakes;
  const count = (k: 'topic' | 'root' | 'gem') => LEVEL_KINDS[diff].filter((x) => x === k).length;
  const kinds = (
    <p className="grp-kinds-top">
      <span>{t('grp.kindsShort')}</span>
      <span className="c1">{t('grp.ks.topicN', { n: count('topic') })}</span>
      {count('root') > 0 && <span className="c3">{t('grp.ks.root')}</span>}
      {count('gem') > 0 && <span className="c4">{t('grp.ks.gem')}</span>}
    </p>
  );

  return (
    <>
      <TopBar title={t('grp.title')} />
      <div className={`wrap zip grp${played.done ? ' grp-over' : ' grp-play'}`}>
        <FocusGame active={!played.done} />
        {/* шапка игры одной строкой — как в «Слове дня» (владелец, 15.12.2026: «сделай так же редизайн Четвёрок») */}
        <header className="wd-hd grp-hd">
          <AllGamesLink icon />
          <h1 className="wd-h1">
            {t('grp.title')} <span className="wd-no">{t('grp.no', { n })}</span>
          </h1>
          <span className="grp-lives" role="img" aria-label={t('grp.mistakesLeft', { k: lives })} title={t('grp.mistakesLeft', { k: lives })}>
            {Array.from({ length: max }, (_, i) => (
              <span key={i} className={i < lives ? 'on' : ''} aria-hidden="true">
                ●
              </span>
            ))}
          </span>
          <span
            className={`wd-time grp-time${over ? ' over' : limit - ms < limit / 4 ? ' low' : ''}`}
            role="timer"
            aria-label={t('gk.clockLabel', { t: clockText(ms), of: clockText(limit) })}
            title={t('gk.clockLabel', { t: clockText(ms), of: clockText(limit) })}
          >
            ⏱ {clockText(ms)}
          </span>
          <span className="wd-tools">
            <button type="button" className="wd-help grp-set-btn" onClick={() => setSettings(true)} aria-label={t('wd.settings')} title={t('wd.settings')}>
              ⚙
            </button>
            <button type="button" className="wd-help grp-rules-btn" onClick={() => setRules(true)} aria-label={t('wd.rules')} title={t('wd.rules')}>
              ?
            </button>
          </span>
          {!played.done && (
            <span className={`wd-clockbar${over ? ' over' : ''}`} aria-hidden="true">
              <i style={{ width: `${Math.max(0, 1 - ms / limit) * 100}%` }} />
            </span>
          )}
        </header>
        <GroupsModes now="words" />

        {!played.done && (
          <>
            {kinds}
            <div className="grp-field">
              <div className={`grp-board${shake ? ' shake' : ''}${trOn ? ' tr' : ''}`} role="group" aria-label={t('grp.boardLabel')}>
                {played.found.map(solved)}
                {board.map(tile)}
              </div>
            </div>
            <div className="grp-status">
              <DailyAdapt game="groups" today={today} value={diff} onChange={setDiff} what={what} />
              <p className="zip-how" role="status" aria-live="polite">
                {msg || (over ? t('wd.overShort') : t('grp.how', { k: sel.length }))}
              </p>
            </div>
            <div className="grp-actions">
              <button className="btn ghost" onClick={() => setMix((m) => m + 1)} aria-label={t('grp.shuffle')} title={t('grp.shuffle')}>
                ⤨ <span className="grp-act-l">{t('grp.shuffle')}</span>
              </button>
              <button className="btn ghost" onClick={() => setSel([])} disabled={!sel.length}>
                {t('grp.clear')}
              </button>
              <button className="btn grp-go" onClick={submit} disabled={sel.length !== 4}>
                {t('grp.check')}
              </button>
            </div>
          </>
        )}

        {played.done && (
          <>
            <div className="grp-found">
              {played.found.map(solved)}
              {rest.map(solved)}
            </div>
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
          </>
        )}
      </div>

      <Sheet open={rules} onClose={() => setRules(false)} title={t('wd.howtoH')} closeLabel={t('menu.close')}>
        <div className="wd-howto grp-howto">
          <p>
            <HebrewBadge need="letters" />
          </p>
          <p>{t('grp.lead')}</p>
          <ul className="pt-rules wd-rules">
            {(['grp.rule1', 'grp.rule2', 'grp.rule3'] as const).map((i) => (
              <li key={i}>{t(i)}</li>
            ))}
          </ul>
          <h3>{t('grp.kindsH')}</h3>
          <ul className="pt-rules grp-kinds">
            <li className="c1">{t('grp.kind.topic')}</li>
            <li className="c3">{t('grp.kind.root')}</li>
            <li className="c4">{t('grp.kind.gem')}</li>
          </ul>
          <button
            type="button"
            className="btn ghost"
            onClick={() => {
              setRules(false);
              setTimeout(openCoach, 150);
            }}
          >
            {t('wd.rulesStep')}
          </button>
        </div>
      </Sheet>
      <Sheet open={settings} onClose={() => setSettings(false)} title={t('wd.settings')} closeLabel={t('menu.close')}>
        <DifficultySeg value={diff} onChange={setDiff} what={what} />
        {diff === 'normal' && (
          <label className="grp-trs">
            <input type="checkbox" checked={tr} onChange={(e) => setTranslations(e.target.checked)} /> {t('grp.showTr')}
          </label>
        )}
      </Sheet>
      <Coach steps={COACH} open={coach} onClose={closeCoach} />
      {played.done && <Colophon />}
    </>
  );
}
