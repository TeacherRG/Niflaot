import { useEffect, useMemo, useState } from 'react';
import { AllGamesLink, GroupsModes } from './GamesList';
import { useI18n } from '../i18n';
import { TopBar } from './TopBar';
import { Colophon } from './Colophon';
import { useMode } from '../core/mode';
import { markStudied, todayIso } from '../core/habit';
import { earn } from '../core/coins';
import { celebrate, feedback } from '../core/fx';
import { copyText } from '../core/format';
import { track } from '../core/analytics';
import { routeLink, type Ref } from '../core/site';
import { WinHero } from './GameWin';
import { dayNumber, matchOf, replay, rng, shuffle, squares, stats, type GroupsStore, type Guess } from '../core/groups';
import { HOUR_SIGNS } from '../core/kabbalahHours';
import { TRIBE_ATTRS, TRIBE_GROUPS_START, loadTribeGroups, makeTribePuzzle, parseTile, saveTribeGroups, tileText, tribeMistakes, type TribeAttr } from '../core/tribeGroups';

/**
 * `#/tribe-groups` — «Четвёрки: колена» (src/core/tribeGroups.ts): 16 плиток — четыре колена, у каждого его месяц, знак, камень,
 * буква или чувство. Головоломка в день, одна у всех; под игрой — таблица соответствий, её можно открыть и до игры.
 */
export function TribeGroupsPage() {
  const { t, ui } = useI18n();
  const kids = useMode() === 'kids';
  const max = tribeMistakes(kids);
  const today = todayIso();
  const [store, setStore] = useState<GroupsStore>(loadTribeGroups);
  const [sel, setSel] = useState<string[]>([]);
  const [msg, setMsg] = useState('');
  const [shake, setShake] = useState(false);
  const [mix, setMix] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    document.title = `${t('tg.title')} · ${t('app.title')}`;
  }, [t]);

  const n = dayNumber(today, TRIBE_GROUPS_START);
  const puzzle = useMemo(() => makeTribePuzzle(n, kids), [kids, n]);
  const guesses: Guess[] = store.cur?.d === today ? store.cur.g : [];
  const played = replay(puzzle, guesses, max);

  const say = (attr: TribeAttr, row: number) => tileText(`${attr}-${row}`, ui).text;
  const label = (row: number) => `${say('tribe', row)} · ${say('month', row)}`;
  /** всё остальное о колене: знак, камень, буква, чувство (детям — без чувства) */
  const about = (row: number) =>
    TRIBE_ATTRS.filter((a) => a !== 'tribe' && a !== 'month' && !(kids && a === 'sense'))
      .map((a) => `${t(`clock.km.${a}`).toLowerCase()} — ${say(a, row)}`)
      .join(', ');

  const left = puzzle.order.filter((id) => !played.found.some((k) => puzzle.groups[k].ids.includes(id)));
  const board = useMemo(() => (mix ? shuffle(rng(mix * 131 + n), left) : left), [mix, left.join()]);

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
    const rec: GroupsStore = { ...store, cur: { d: today, g: next } };
    if (after.done) rec.d = { ...store.d, [today]: [after.mistakes, after.won ? 1 : 0] };
    saveTribeGroups(rec);
    setStore(rec);
    setSel([]);
    const m = matchOf(puzzle, g);
    if (m >= 0) {
      feedback('right');
      markStudied();
      setMsg(t('grp.right', { name: label(puzzle.groups[m].row) }));
      if (after.won) {
        earn('answer', `tg:${today}`);
        celebrate(after.mistakes ? 'small' : 'big', !kids);
        feedback(after.mistakes ? 'finish' : 'perfect');
      }
    } else {
      feedback('wrong', 0, null);
      setShake(true);
      setTimeout(() => setShake(false), 450);
      setMsg(after.done ? t('grp.lost') : after.lastAway ? t('tg.oneAway') : t('grp.wrong'));
    }
  };

  const st = stats(store.d, today);
  const shareText = (ref: Ref) =>
    t('tg.shareText', {
      n,
      result: played.won ? t('grp.shareWon', { k: played.mistakes }) : t('grp.shareLost'),
      squares: squares(puzzle, guesses),
      link: routeLink('tribe-groups', ref),
    });
  const share = async (dare = false) => {
    const body = (ref: Ref) => (dare ? t('win.dareText') + '\n\n' : '') + shareText(ref);
    try {
      if (navigator.share) return await navigator.share({ text: body('share') }), track('share');
    } catch (e) {
      if ((e as Error).name === 'AbortError') return;
    }
    if (await copyText(body('copy'))) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const tile = (id: string) => {
    const x = tileText(id, ui);
    const { attr } = parseTile(id);
    // «Ахлама (аметист)» — пояснение своей строкой: на узкой плитке длинное слово рвалось
    const [main, gloss] = attr === 'stone' ? x.text.split(/ \(|\)/) : [x.text];
    return (
      <button key={id} type="button" className={`grp-tile bg-tile${sel.includes(id) ? ' on' : ''}`} aria-pressed={sel.includes(id)} onClick={() => toggle(id)} disabled={played.done}>
        <span className={attr === 'letter' ? 'he' : undefined} lang={attr === 'letter' ? 'he' : undefined}>
          {main}
        </span>
        {gloss && <small>{gloss}</small>}
        {attr === 'letter' ? (
          <small>{t('clock.km.letter')}</small>
        ) : (
          ui !== 'he' && (
            <small className="he" lang="he">
              {x.he}
            </small>
          )
        )}
      </button>
    );
  };
  const solved = (k: number) => {
    const g = puzzle.groups[k];
    return (
      <div key={k} className={`grp-solved c${k + 1}`}>
        <b>{label(g.row)}</b>
        <span className="grp-solved-w bg-solved-w">{puzzle.attrs.slice(2).map((a) => say(a, g.row)).join(' · ')}</span>
      </div>
    );
  };
  const rest = played.done ? puzzle.groups.map((_, k) => k).filter((k) => !played.found.includes(k)) : [];

  return (
    <>
      <TopBar title={t('tg.title')} />
      <div className="wrap zip grp bg tg">
        <header className="tk-head">
          <AllGamesLink />
          <h1>
            {t('tg.title')}{' '}
            <span className="he" lang="he">
              רְבִיעִיּוֹת שְׁבָטִים
            </span>
          </h1>
          <GroupsModes now="tribes" />
          <p className="ws-lead">{t('tg.lead')}</p>
          <p className="grp-kinds-top">
            <span>{t('tg.kinds')}</span>
            {puzzle.attrs.map((a) => (
              <span key={a} className="bg-k">
                {t(`clock.km.${a}`)}
              </span>
            ))}
          </p>
        </header>

        <div className="zip-bar">
          <span className="zip-level">{t('grp.no', { n })}</span>
          <span className="zip-ref grp-lives" aria-label={t('grp.mistakesLeft', { k: max - played.mistakes })}>
            {t('grp.mistakesLeftShort')}{' '}
            {Array.from({ length: max }, (_, i) => (
              <span key={i} className={i < max - played.mistakes ? 'on' : ''} aria-hidden="true">
                ●
              </span>
            ))}
          </span>
        </div>
        <div className="grp-found">
          {played.found.map(solved)}
          {rest.map(solved)}
        </div>

        {!played.done && (
          <>
            <div className={`grp-board${shake ? ' shake' : ''}`} role="group" aria-label={t('tg.boardLabel')}>
              {board.map(tile)}
            </div>
            <p className="zip-how" role="status" aria-live="polite">
              {msg || t('grp.how', { k: sel.length })}
            </p>
            <div className="zip-actions">
              <button className="btn ghost" onClick={() => setMix((m) => m + 1)}>
                ⤨ {t('grp.shuffle')}
              </button>
              <button className="btn ghost" onClick={() => setSel([])} disabled={!sel.length}>
                {t('grp.clear')}
              </button>
              <button className="btn gold grp-go" onClick={submit} disabled={sel.length !== 4}>
                {t('grp.check')}
              </button>
            </div>
          </>
        )}

        {played.done && (
          <section className="zip-win" aria-live="polite">
            <WinHero
              game="groups"
              dare={() => share(true)}
              outcome={played.won ? (played.mistakes ? 'won' : 'perfect') : 'lost'}
              title={played.won ? t(played.mistakes ? 'grp.won' : 'grp.perfect') : t('grp.lostH')}
              stats={[{ icon: '✖', label: t('win.mistakes'), value: played.mistakes }]}
            />
            <pre className="grp-squares" aria-hidden="true">
              {squares(puzzle, guesses)}
            </pre>
            <p className="zip-win-stats">{t('grp.stats', st)}</p>
            <h3>{t('tg.explain')}</h3>
            {puzzle.groups.map((g, k) => (
              <div key={k} className={`grp-ex c${k + 1}`}>
                <b>{label(g.row)}</b>
                <p>{about(g.row)}</p>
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
            <p className="zip-how">
              <a href="#/clock">{t('tg.toClock')} →</a>
            </p>
          </section>
        )}

        <section className="pt-legend">
          <h2>{t('patches.rulesH')}</h2>
          <ul className="pt-rules">
            {(['tg.rule1', 'tg.rule2', 'tg.rule3'] as const).map((i) => (
              <li key={i}>{t(i, { k: max })}</li>
            ))}
          </ul>
          <details className="tg-table">
            <summary>
              {t('tg.tableH')} <span aria-hidden="true">▾</span>
            </summary>
            <ul>
              {HOUR_SIGNS.map((h, row) => (
                <li key={h.tribe}>
                  <b>{label(row)}</b>
                  <span>{about(row)}</span>
                </li>
              ))}
            </ul>
            <p>{t('tg.source')}</p>
          </details>
        </section>
      </div>
      <Colophon />
    </>
  );
}
