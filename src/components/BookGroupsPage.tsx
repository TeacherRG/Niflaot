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
import { routeLink, type Ref } from '../core/site';
import { WinHero } from './GameWin';
import { JEWISH } from '../library/jewish';
import { book, libLang, whenLabel } from '../core/library';
import { MISTAKES, matchOf, replay, rng, shuffle, squares, stats, type GroupsStore, type Guess } from '../core/groups';
import { bookDayNumber, loadBookGroups, makeBookPuzzle, saveBookGroups, type BookGroup } from '../core/bookGroups';

/**
 * `#/book-groups` — «Четвёрки: книги» (src/core/bookGroups.ts): 16 книг курса «Еврейская библиотека» — четыре группы по
 * четыре: один автор, одна эпоха, одна земля, одна полка. Головоломка в день, одна у всех; четыре ошибки.
 */
export function BookGroupsPage() {
  const { t, locale, ui } = useI18n();
  const lang = libLang(ui, locale);
  const kids = useMode() === 'kids';
  const lib = JEWISH;
  const today = todayIso();
  const [store, setStore] = useState<GroupsStore>(loadBookGroups);
  const [sel, setSel] = useState<string[]>([]);
  const [msg, setMsg] = useState('');
  const [shake, setShake] = useState(false);
  const [mix, setMix] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    document.title = `${t('bg.title')} · ${t('app.title')}`;
  }, [t]);

  const n = bookDayNumber(today);
  const puzzle = useMemo(() => makeBookPuzzle(lib, kids, n), [lib, kids, n]);
  const guesses: Guess[] = store.cur?.d === today ? store.cur.g : [];
  const played = replay(puzzle, guesses);

  const label = (g: BookGroup) =>
    g.kind === 'author'
      ? t('bg.author', { name: lib.books.find((b) => b.ak === g.key)!.a[lang] })
      : g.kind === 'era'
        ? t('bg.era', { era: t(`lib.era.${g.key}` as MessageKey) })
        : g.kind === 'land'
          ? t(`bg.land.${g.key}` as MessageKey)
          : t('bg.shelf', { shelf: lib.shelves[Number(g.key)].t[lang] });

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
    const after = replay(puzzle, next);
    const rec: GroupsStore = { ...store, cur: { d: today, g: next } };
    if (after.done) rec.d = { ...store.d, [today]: [after.mistakes, after.won ? 1 : 0] };
    saveBookGroups(rec);
    setStore(rec);
    setSel([]);
    const m = matchOf(puzzle, g);
    if (m >= 0) {
      feedback('right');
      markStudied();
      setMsg(t('grp.right', { name: label(puzzle.groups[m]) }));
      if (after.won) {
        earn('answer', `bg:${today}`);
        celebrate(after.mistakes ? 'small' : 'big', !kids);
        feedback(after.mistakes ? 'finish' : 'perfect');
      }
    } else {
      feedback('wrong', 0, null);
      setShake(true);
      setTimeout(() => setShake(false), 450);
      setMsg(after.done ? t('grp.lost') : after.lastAway ? t('grp.oneAway') : t('grp.wrong'));
    }
  };

  const st = stats(store.d, today);
  const shareText = (ref: Ref) =>
    t('bg.shareText', {
      n,
      result: played.won ? t('grp.shareWon', { k: played.mistakes }) : t('grp.shareLost'),
      squares: squares(puzzle, guesses),
      link: routeLink('book-groups', ref),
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
    const b = book(lib, id);
    return (
      <button key={id} type="button" className={`grp-tile bg-tile${sel.includes(id) ? ' on' : ''}`} aria-pressed={sel.includes(id)} onClick={() => toggle(id)} disabled={played.done}>
        <span>{b.t[lang]}</span>
        <small className="he" lang="he">
          {b.he}
        </small>
      </button>
    );
  };
  const solved = (k: number) => {
    const g = puzzle.groups[k];
    return (
      <div key={k} className={`grp-solved c${k + 1}`}>
        <b>{label(g)}</b>
        <span className="grp-solved-w bg-solved-w">{g.ids.map((id) => book(lib, id).t[lang]).join(' · ')}</span>
      </div>
    );
  };
  const rest = played.done ? puzzle.groups.map((_, k) => k).filter((k) => !played.found.includes(k)) : [];

  return (
    <>
      <TopBar title={t('bg.title')} />
      <div className="wrap zip grp bg">
        <header className="tk-head">
          <AllGamesLink />
          <h1>
            {t('bg.title')}{' '}
            <span className="he" lang="he">
              רְבִיעִיּוֹת סְפָרִים
            </span>
          </h1>
          <GroupsModes now="books" />
          <p className="ws-lead">{t('bg.lead')}</p>
          <p className="grp-kinds-top">
            <span>{t('bg.kinds')}</span>
            <span className="bg-k">{t('bg.k.author')}</span>
            <span className="bg-k">{t('bg.k.shelf')}</span>
            <span className="bg-k">{t('bg.k.land')}</span>
            <span className="bg-k">{t('bg.k.era')}</span>
          </p>
        </header>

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
        </div>
        <div className="grp-found">
          {played.found.map(solved)}
          {rest.map(solved)}
        </div>

        {!played.done && (
          <>
            <div className={`grp-board${shake ? ' shake' : ''}`} role="group" aria-label={t('bg.boardLabel')}>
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
            <h3>{t('grp.explain')}</h3>
            {puzzle.groups.map((g, k) => (
              <div key={k} className={`grp-ex c${k + 1}`}>
                <b>{label(g)}</b>
                <ul>
                  {g.ids.map((id) => {
                    const b = book(lib, id);
                    return (
                      <li key={id}>
                        <a href={`#/books/${b.shelf + 1}`}>
                          <b>{b.t[lang]}</b>
                        </a>{' '}
                        — {b.a[lang]}, {whenLabel(b, lang, kids)}; {b.pl[lang]}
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
            <p className="zip-how">
              <a href="#/books">{t('bg.toCourse')} →</a>
              {' · '}
              <a href="#/books/quartets">{t('lib.qtT')} →</a>
            </p>
          </section>
        )}

        <section className="pt-legend">
          <h2>{t('patches.rulesH')}</h2>
          <ul className="pt-rules">
            {(['bg.rule1', 'bg.rule2', 'bg.rule3'] as const).map((i) => (
              <li key={i}>{t(i)}</li>
            ))}
          </ul>
        </section>
      </div>
      <Colophon />
    </>
  );
}
