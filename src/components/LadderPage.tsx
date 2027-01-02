import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AllGamesLink } from './GamesList';
import { RaceLink } from './RaceLink';
import { WinHero } from './GameWin';
import { useI18n } from '../i18n';
import { TopBar } from './TopBar';
import { Sheet } from './ui';
import { FocusGame } from '../core/gameFocus';
import { Colophon } from './Colophon';
import { useMode } from '../core/mode';
import { markStudied, todayIso } from '../core/habit';
import { earn } from '../core/coins';
import { celebrate, feedback } from '../core/fx';
import { copyText } from '../core/format';
import { track } from '../core/analytics';
import { routeLink, type Ref } from '../core/site';
import { useHebrewLevel } from '../core/hebrewLevel';
import { letterName } from '../core/letterNames';
import { readHebrew } from '../core/translit';
import { loadDict, type Dict, type WordLang } from '../core/words';
import { ALEPH_BET, display, keyLetter, loadForms } from '../core/wordDay';
import { LEN, dayNumber, hintNext, ladderStats, ladderWords, loadLadder, makeLadder, rungs, saveLadder, type LadderStore } from '../core/ladder';

const ROWS = [ALEPH_BET.slice(0, 8), ALEPH_BET.slice(8, 15), ALEPH_BET.slice(15)];

/**
 * `#/ladder` — «Лестница слов» (src/core/ladder.ts): from a word of the Tanakh to another, changing one letter a step; every rung —
 * a word of the Prophets and Writings. A ladder a day, the same for everybody.
 */
export function LadderPage() {
  const { t, locale } = useI18n();
  const adults = useMode() === 'adults';
  const level = useHebrewLevel();
  const today = todayIso();
  const [dict, setDict] = useState<Dict | null>(null);
  const [forms, setForms] = useState<Set<string> | null>(null);
  const [store, setStore] = useState<LadderStore>(loadLadder);
  const [sel, setSel] = useState<number | null>(null);
  const [msg, setMsg] = useState('');
  const [shake, setShake] = useState(false);
  const [copied, setCopied] = useState(false);
  const [rules, setRules] = useState(false);
  const [quit, setQuit] = useState(false);
  const ladderRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    document.title = `${t('wl.title')} · ${t('app.title')}`;
  }, [t]);
  useEffect(() => {
    loadDict(locale as WordLang).then(setDict);
    loadForms(LEN).then(setForms);
  }, [locale]);

  const n = dayNumber(today);
  const nodes = useMemo(() => (dict && forms ? ladderWords(dict.words, dict.tr, forms) : null), [dict, forms]);
  const ladder = useMemo(() => (nodes && dict && forms ? makeLadder(nodes, dict.words, n, forms) : null), [nodes, dict, forms, n]);
  const cur = ladder && store.cur?.d === today && store.cur.p[0] === ladder.from ? store.cur : ladder ? { d: today, p: [ladder.from], h: [] as number[] } : null;
  const path = cur?.p ?? [];
  const last = path[path.length - 1];
  const won = !!ladder && last === ladder.to;
  const gaveUp = !!cur && 'g' in cur && !!cur.g;
  const done = won || gaveUp;

  const save = useCallback(
    (c: NonNullable<LadderStore['cur']>, result?: [number, number]) => {
      const rec: LadderStore = { ...store, cur: c };
      if (result) rec.d = { ...store.d, [today]: result };
      saveLadder(rec);
      setStore(rec);
    },
    [store, today],
  );
  const warn = (m: string) => {
    setMsg(m);
    setShake(true);
    setTimeout(() => setShake(false), 450);
  };

  const step = useCallback(
    (next: string, hint: boolean) => {
      if (!ladder || !cur || done) return;
      const p = [...path, next];
      const h = hint ? [...cur.h, p.length - 1] : cur.h;
      setSel(null);
      setMsg('');
      if (next === ladder.to) {
        save({ ...cur, p, h }, [p.length - 1, h.length]);
        earn('answer', `wl:${today}`);
        markStudied();
        const perfect = p.length - 1 === ladder.best && !h.length;
        celebrate(perfect ? 'big' : 'small', adults);
        feedback(perfect ? 'perfect' : 'finish');
      } else {
        save({ ...cur, p, h });
        feedback('right');
      }
    },
    [ladder, cur, done, path, save, today, adults],
  );

  const press = useCallback(
    (c: string) => {
      if (!ladder || !forms || !nodes || done) return;
      if (sel === null) return warn(t('wl.pickFirst'));
      if (last[sel] === c) return setSel(null);
      const next = last.slice(0, sel) + c + last.slice(sel + 1);
      if (path.includes(next)) return warn(t('wl.again'));
      if (!forms.has(next) && !nodes.has(next)) return warn(t('wl.unknown', { w: [...next].map((x, i) => display(x, i, LEN)).join('') }));
      step(next, false);
    },
    [ladder, forms, nodes, done, sel, last, path, step, t],
  );
  const back = useCallback(() => {
    if (!cur || done || path.length < 2) return;
    save({ ...cur, p: path.slice(0, -1), h: cur.h.filter((i) => i < path.length - 1) });
    setSel(null);
    setMsg('');
  }, [cur, done, path, save]);
  const hint = () => {
    if (!ladder || !nodes || !forms || done) return;
    const next = hintNext(last, ladder.to, nodes, forms, path);
    if (!next) return warn(t('wl.noWay'));
    step(next, true);
  };
  const giveUp = () => {
    if (!cur || done || !ladder) return;
    save({ ...cur, g: 1 }, [0, cur.h.length]);
    feedback('wrong');
  };

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if ((e.target as HTMLElement)?.closest?.('input, textarea, select, button, a')) return;
      if (e.key === 'Backspace') back();
      else if (/^[1-3]$/.test(e.key)) setSel(Number(e.key) - 1);
      // the word is read right to left: ← — the next letter, → — the previous one
      else if (e.key === 'ArrowLeft') setSel((s) => Math.min(LEN - 1, s === null ? 0 : s + 1));
      else if (e.key === 'ArrowRight') setSel((s) => Math.max(0, s === null ? 0 : s - 1));
      else {
        const c = keyLetter(e.key);
        if (!c) return;
        press(c);
      }
      e.preventDefault();
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [press, back]);

  // the current rung stays in sight: the ladder scrolls inside its own box
  useEffect(() => {
    const box = ladderRef.current;
    const now = box?.querySelector<HTMLElement>('.wl-rung.now');
    if (!box || !now || box.scrollHeight <= box.clientHeight) return;
    box.scrollTo({ top: Math.max(0, now.offsetTop - box.clientHeight / 2 + now.offsetHeight / 2), behavior: 'smooth' });
  }, [path.length]);

  if (!dict || !forms || !nodes || !ladder || !cur) {
    return (
      <>
        <TopBar title={t('wl.title')} />
        <div className="wrap wl">
          <p className="zip-how">{t('grp.loading')}</p>
        </div>
      </>
    );
  }

  const steps = path.length - 1;
  const st = ladderStats(store.d, today);
  const word = (k: string) => nodes.get(k);
  const tiles = (k: string, prev?: string, edit = false) => (
    <span className="wl-tiles" dir="rtl">
      {[...k].map((c, i) => {
        const changed = prev !== undefined && prev[i] !== c;
        const cls = `wl-tile${changed ? ' ch' : ''}${edit && sel === i ? ' on' : ''}`;
        return edit ? (
          <button key={i} type="button" className={cls} lang="he" aria-pressed={sel === i} aria-label={t('wl.pickPos', { n: i + 1, l: letterName(c, locale) })} onClick={() => setSel(sel === i ? null : i)}>
            {display(c, i, LEN)}
          </button>
        ) : (
          <span key={i} className={cls} lang="he">
            {display(c, i, LEN)}
          </span>
        );
      })}
    </span>
  );
  const gloss = (k: string) => {
    const w = word(k);
    return w ? (
      <span className="wl-gloss">
        <span className="he" lang="he">
          {w.he}
        </span>
        {level !== 'reads' && <small> {readHebrew(w.he, locale)}</small>}
        <span> — {dict.tr[w.id]}</span>
      </span>
    ) : (
      <span className="wl-gloss wl-form">{t('wl.form')}</span>
    );
  };
  const shareText = (ref: Ref) =>
    t('wl.shareText', {
      n,
      result: gaveUp ? t('wl.shareLost') : t('wl.shareWon', { k: steps, best: ladder.best }),
      squares: rungs(steps, cur.h, gaveUp),
      link: routeLink('ladder', ref),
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
  const left = ladder.best; // shown as the aim

  return (
    <>
      <TopBar title={t('wl.title')} />
      <div className={`wrap zip wl${done ? ' wl-over' : ' wl-play'}`}>
        <FocusGame active={!done} />
        {/* шапка игры одной строкой — как в «Слове дня» и «Четвёрках» (владелец, 15.12.2026: «сделай так же редизайн Лестницы слов») */}
        <header className="wd-hd wl-hd">
          <AllGamesLink icon />
          <h1 className="wd-h1">
            {t('wl.title')} <span className="wd-no">{t('grp.no', { n })}</span>
          </h1>
          <span className="wl-count" role="status" aria-label={t('wl.steps', { k: steps, best: left })} title={t('wl.steps', { k: steps, best: left })}>
            🪜 {steps}
            <small> / {left}</small>
          </span>
          <span className="wd-tools">
            <RaceLink game="ladder" icon />
            {!done && (
              <button type="button" className="wd-help wl-hint-btn" onClick={hint} aria-label={t('wl.hint')} title={t('wl.hint')}>
                💡
              </button>
            )}
            {!done && (
              <button type="button" className="wd-help wl-quit-btn" onClick={() => setQuit(true)} aria-label={t('wl.giveUp')} title={t('wl.giveUp')}>
                🏳
              </button>
            )}
            <button type="button" className="wd-help" onClick={() => setRules(true)} aria-label={t('wd.rules')} title={t('wd.rules')}>
              ?
            </button>
          </span>
        </header>

        <ol ref={ladderRef} className={`wl-ladder${shake ? ' shake' : ''}`} aria-label={t('wl.ladderLabel')}>
          {path.map((k, i) => {
            const edit = i === path.length - 1 && !done;
            return (
              <li key={i} className={`wl-rung${i === 0 ? ' start' : ''}${cur.h.includes(i) ? ' hint' : ''}${edit ? ' now' : ''}${won && i === path.length - 1 ? ' end' : ''}`}>
                {tiles(k, i ? path[i - 1] : undefined, edit)}
                {gloss(k)}
              </li>
            );
          })}
          {!won && (
            <>
              <li className="wl-gap" aria-hidden="true">
                ⋮
              </li>
              <li className="wl-rung end goal">
                {tiles(ladder.to)}
                {gloss(ladder.to)}
              </li>
            </>
          )}
        </ol>

        {!done && (
          <>
            <p className={`zip-how wl-status${shake ? ' zip-warn' : ''}`} role="status" aria-live="polite">
              {msg || t(sel === null ? 'wl.how' : 'wl.howLetter')}
            </p>
            <div className="wd-keys" dir="rtl" aria-label={t('wd.keysLabel')}>
              {ROWS.map((row, i) => (
                <div key={i} className="wd-krow">
                  {row.map((c) => (
                    <button
                      key={c}
                      type="button"
                      className={`wd-key${sel !== null && last[sel] === c ? ' cur' : ''}`}
                      onClick={() => press(c)}
                      aria-label={letterName(c, locale)}
                      title={level === 'reads' ? undefined : letterName(c, locale)}
                    >
                      <span lang="he">{c}</span>
                      {level === 'none' && <small>{letterName(c, locale)}</small>}
                    </button>
                  ))}
                  {i === 2 && (
                    <button type="button" className="wd-key wide wl-back" onClick={back} disabled={path.length < 2} aria-label={t('wl.back')} title={t('wl.back')}>
                      ↶
                    </button>
                  )}
                </div>
              ))}
            </div>
          </>
        )}

        {done && (
          <section className="zip-win" aria-live="polite">
            <WinHero
              game="ladder"
              dare={() => share(true)}
              outcome={gaveUp ? 'lost' : steps === ladder.best && !cur.h.length ? 'perfect' : 'won'}
              title={gaveUp ? t('wl.lostH') : steps === ladder.best && !cur.h.length ? t('wl.perfect') : t('wl.won')}
              stats={[
                ...(gaveUp ? [] : [{ icon: '🪜', label: t('win.steps'), value: steps }]),
                ...(cur.h.length ? [{ icon: '💡', label: t('win.hints'), value: cur.h.length }] : []),
              ]}
            />
            {!gaveUp && <p className="zip-win-stats">{t('wl.vsBest', { k: steps, best: ladder.best, h: cur.h.length })}</p>}
            {(gaveUp || steps > ladder.best) && (
              <>
                <h3>{t('wl.shortest', { n: ladder.best })}</h3>
                <ol className="wl-ladder small">
                  {ladder.path.map((k, i) => (
                    <li key={i} className="wl-rung">
                      {tiles(k, i ? ladder.path[i - 1] : undefined)}
                      {gloss(k)}
                    </li>
                  ))}
                </ol>
              </>
            )}
            <h3>{t('wl.wordsH')}</h3>
            <ul className="wl-words">
              {[...new Set([...path, ...(gaveUp || steps > ladder.best ? ladder.path : [])])]
                .filter((k) => word(k))
                .map((k) => (
                  <li key={k}>
                    <a href={`#/words/${word(k)!.id}`}>
                      <span className="he" lang="he">
                        {word(k)!.he}
                      </span>{' '}
                      — {dict.tr[word(k)!.id]}
                    </a>
                  </li>
                ))}
            </ul>
            <pre className="grp-squares" aria-hidden="true">
              {rungs(steps, cur.h, gaveUp)}
            </pre>
            <p className="zip-win-stats">{t('grp.stats', st)}</p>
            <div className="share-btns zip-share">
              <button className="btn gold" onClick={() => share()}>
                {copied ? t('final.copied') : `📤 ${t('grp.share')}`}
              </button>
              <a className="btn ghost" href={`https://wa.me/?text=${encodeURIComponent(shareText('wa'))}`} target="_blank" rel="noopener">
                WhatsApp
              </a>
            </div>
            <p className="zip-how">{t('grp.tomorrow')}</p>
            <RaceLink game="ladder" />
          </section>
        )}

      </div>
      <Sheet open={rules} onClose={() => setRules(false)} title={t('wd.howtoH')} closeLabel={t('menu.close')}>
        <div className="wd-howto">
          <p>{t('wl.lead')}</p>
          <ul className="pt-rules wd-rules">
            {(['wl.rule1', 'wl.rule2', 'wl.rule3', 'wl.rule4'] as const).map((k) => (
              <li key={k}>{t(k)}</li>
            ))}
            <li>{t('wd.rule.finals')}</li>
          </ul>
          <RaceLink game="ladder" />
        </div>
      </Sheet>
      <Sheet open={quit} onClose={() => setQuit(false)} title={t('wl.giveUp')} closeLabel={t('menu.close')}>
        <div className="wd-howto">
          <p>{t('wl.giveUpQ')}</p>
          <div className="zip-actions">
            <button className="btn" onClick={() => setQuit(false)}>
              {t('wl.keepPlaying')}
            </button>
            <button
              className="btn ghost"
              onClick={() => {
                setQuit(false);
                giveUp();
              }}
            >
              🏳 {t('wl.giveUp')}
            </button>
          </div>
        </div>
      </Sheet>
      {done && <Colophon />}
    </>
  );
}
