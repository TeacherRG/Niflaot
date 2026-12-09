import { useEffect, useMemo, useRef, useState } from 'react';
import { useI18n } from '../i18n';
import { TopBar } from './TopBar';
import { Colophon } from './Colophon';
import { useMode } from '../core/mode';
import { markStudied, todayIso } from '../core/habit';
import { earn } from '../core/coins';
import { canVibe, celebrate, feedback, setSound, setVibe, soundOn, vibeOn } from '../core/fx';
import { keyLetter } from '../core/wordDay';
import { letterName } from '../core/letterNames';
import { useHebrewLevel } from '../core/hebrewLevel';
import { translitToken, type TrLang } from '../core/tehillimTranslit';
import { loadChapter } from '../core/reading';
import { MELT_TEXTS, meltText, type MeltLang, type MeltText } from '../core/meltTexts';
import {
  INTERVALS,
  LEVELS,
  ALLOWED,
  bare,
  dueUnits,
  finishLevel,
  firstKey,
  firstLetter,
  hiddenAt,
  letterCount,
  loadView,
  noNikud,
  saveView,
  learned,
  loadMelt,
  saveMelt,
  splitWords,
  startLevel,
  tilesOf,
  unitId,
  type MeltStore,
  type MeltView,
  type Outcome,
} from '../core/melt';

const PS = /^ps(\d{1,3})$/;
const chapterOf = (id: string) => {
  const m = id.match(PS);
  const c = m ? Number(m[1]) : 0;
  return c >= 1 && c <= 150 ? c : 0;
};
/** every word of the collection — the strange tiles of levels 3–5 */
const POOL = MELT_TEXTS.flatMap((x) => x.units.flatMap((u) => splitWords(u.he)));

/** a chapter of Tehillim as a text: its verses, without a translation */
function useText(id: string | undefined): MeltText | null | undefined {
  const c = id ? chapterOf(id) : 0;
  const [ps, setPs] = useState<MeltText | null | undefined>(undefined);
  useEffect(() => {
    if (!c) return;
    setPs(undefined);
    loadChapter(c)
      .then((v) =>
        setPs({
          id: `ps${c}`,
          title: { ru: `Теґилим ${c}`, en: `Tehillim ${c}`, de: `Tehillim ${c}` },
          ref: { ru: '', en: '', de: '' },
          units: v.map((he, i) => ({ he, src: `Psalms ${c}:${i + 1}`, tr: { ru: '', en: '', de: '' } })),
        }),
      )
      .catch(() => setPs(null));
  }, [c]);
  if (!id) return null;
  return c ? ps : (meltText(id) ?? null);
}

/**
 * `#/melt[/<text>[/<verse>]]` — «Тающий стих» (src/core/melt.ts): a verse to learn by heart. The collection «Наизусть»
 * (src/core/meltTexts.ts) or any chapter of Tehillim verse by verse (`ps<chapter>`); the words melt away level by level.
 */
export function MeltPage({ id, n }: { id?: string; n?: string }) {
  const { t, locale } = useI18n();
  const text = useText(id);
  const [store, setStore] = useState<MeltStore>(loadMelt);
  // the verse to open is chosen once, when the page opens: learning it must not jump to the next one
  const [opened] = useState(store);
  useEffect(() => {
    document.title = `${text ? text.title[locale as MeltLang] + ' · ' : ''}${t('ml.title')} · ${t('app.title')}`;
  }, [t, text, locale]);

  if (!id) return <Home store={store} />;
  if (text === undefined)
    return (
      <>
        <TopBar title={t('ml.title')} />
        <div className="wrap ml">
          <p className="zip-how">{t('grp.loading')}</p>
        </div>
      </>
    );
  if (text === null)
    return (
      <>
        <TopBar title={t('ml.title')} />
        <div className="wrap ml">
          <p className="zip-how">{t('ml.notFound')}</p>
          <a className="btn" href="#/melt">
            {t('ml.all')}
          </a>
        </div>
      </>
    );
  const first = text.units.findIndex((_, i) => !learned(opened.u[unitId(text.id, i)]));
  const asked = Number(n);
  const index = asked >= 1 && asked <= text.units.length ? asked - 1 : first < 0 ? 0 : first;
  return <Game key={`${text.id}:${index}`} text={text} index={index} store={store} setStore={setStore} />;
}

function Home({ store }: { store: MeltStore }) {
  const { t, locale } = useI18n();
  const lang = locale as MeltLang;
  const today = todayIso();
  const [ch, setCh] = useState(23);
  const due = dueUnits(store, today);
  const total = Object.values(store.u).filter((s) => learned(s)).length;
  const label = (unit: string) => {
    const [tid, i] = unit.split(':');
    const c = chapterOf(tid);
    const x = meltText(tid);
    const name = c ? t('ml.psTitle', { n: c }) : (x?.title[lang] ?? tid);
    const many = c || (x && x.units.length > 1);
    return { href: `#/melt/${tid}/${Number(i) + 1}`, name: many ? `${name} · ${c ? `${c}:${Number(i) + 1}` : t('ml.verse', { n: Number(i) + 1 })}` : name };
  };
  const chapters = [...new Set(Object.keys(store.u).map((k) => k.split(':')[0]).filter((k) => chapterOf(k)))].sort((a, b) => chapterOf(a) - chapterOf(b));
  return (
    <>
      <TopBar title={t('ml.title')} />
      <div className="wrap zip ml">
        <header className="tk-head">
          <h1>
            {t('ml.title')}{' '}
            <span className="he" lang="he">
              בְּעַל פֶּה
            </span>
          </h1>
          <p className="ws-lead">{t('ml.lead')}</p>
        </header>

        <section className="ml-box">
          <h2>{t('ml.dueH')}</h2>
          {due.length ? (
            <ul className="ml-due">
              {due.map((u) => {
                const l = label(u);
                return (
                  <li key={u}>
                    <a href={l.href}>↻ {l.name}</a>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="zip-how">{t(total ? 'ml.dueNone' : 'ml.dueFirst')}</p>
          )}
          {total > 0 && <p className="ml-total">{t('ml.total', { n: total })}</p>}
        </section>

        <section className="ml-box">
          <h2>{t('ml.textsH')}</h2>
          <ul className="ml-texts">
            {MELT_TEXTS.map((x) => {
              const done = x.units.filter((_, i) => learned(store.u[unitId(x.id, i)])).length;
              const all = done === x.units.length;
              return (
                <li key={x.id}>
                  <a className={`ml-card${all ? ' done' : ''}`} href={`#/melt/${x.id}`}>
                    <span className="ml-card-t">
                      {all && '✓ '}
                      {x.title[lang]}
                    </span>
                    <span className="ml-card-he he" lang="he">
                      {splitWords(x.units[0].he).slice(0, 4).join(' ')}…
                    </span>
                    <span className="ml-card-s">
                      {x.ref[lang]}
                      {x.units.length > 1 || done ? ` · ${t('ml.learnedOf', { n: done, m: x.units.length })}` : ''}
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="ml-box">
          <h2>{t('ml.psH')}</h2>
          <p className="zip-how">{t('ml.psP')}</p>
          <div className="ml-pick">
            <label>
              {t('ml.psPick')}{' '}
              <input type="number" min={1} max={150} value={ch} onChange={(e) => setCh(Math.max(1, Math.min(150, Number(e.target.value) || 1)))} />
            </label>
            <a className="btn" href={`#/melt/ps${ch}`}>
              {t('ml.psOpen')}
            </a>
          </div>
          {chapters.length > 0 && (
            <ul className="ml-due">
              {chapters.map((k) => (
                <li key={k}>
                  <a href={`#/melt/${k}`}>{t('ml.psTitle', { n: chapterOf(k) })}</a>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
      <Colophon />
    </>
  );
}

const ALEPH_BET = [...'אבגדהוזחטיכלמנסעפצקרשת'];
const ROWS = [ALEPH_BET.slice(0, 8), ALEPH_BET.slice(8, 15), ALEPH_BET.slice(15)];

/** «⚙ Настройки»: what the verse shows and how to answer (this device only) */
function Settings({ view, set }: { view: MeltView; set: (v: Partial<MeltView>) => void }) {
  const { t } = useI18n();
  const [sound, setSnd] = useState(soundOn);
  const [vibe, setVb] = useState(vibeOn);
  const box = (on: boolean, change: (on: boolean) => void, label: string, hint?: string) => (
    <label className="ml-set-row">
      <input type="checkbox" checked={on} onChange={(e) => change(e.target.checked)} />
      <span>
        {label}
        {hint && <small>{hint}</small>}
      </span>
    </label>
  );
  return (
    <details className="ml-set">
      <summary>⚙ {t('ml.set')}</summary>
      <div className="ml-set-body">
        <fieldset>
          <legend>{t('ml.setInput')}</legend>
          {(['tiles', 'letters'] as const).map((m) => (
            <label key={m} className="ml-set-row">
              <input type="radio" name="ml-input" checked={view.input === m} onChange={() => set({ input: m })} />
              <span>
                {t(m === 'tiles' ? 'ml.inTiles' : 'ml.inLetters')}
                <small>{t(m === 'tiles' ? 'ml.inTilesD' : 'ml.inLettersD')}</small>
              </span>
            </label>
          ))}
        </fieldset>
        <fieldset>
          <legend>{t('ml.setText')}</legend>
          {box(view.tr, (on) => set({ tr: on }), t('ml.translit'), t('ml.setTrD'))}
          {box(view.nikud, (on) => set({ nikud: on }), t('ml.setNikud'), t('ml.setNikudD'))}
          {box(view.trans, (on) => set({ trans: on }), t('ml.setTrans'), t('ml.setTransD'))}
          {box(view.big, (on) => set({ big: on }), t('ml.setBig'))}
        </fieldset>
        <fieldset>
          <legend>{t('ml.setFx')}</legend>
          {box(sound, (on) => (setSound(on), setSnd(on)), t('ml.setSound'))}
          {canVibe() && box(vibe, (on) => (setVibe(on), setVb(on)), t('ml.setVibe'))}
        </fieldset>
      </div>
    </details>
  );
}

function Game({ text, index, store, setStore }: { text: MeltText; index: number; store: MeltStore; setStore: (s: MeltStore) => void }) {
  const { t, locale, ui } = useI18n();
  const lang = locale as MeltLang;
  const adults = useMode() === 'adults';
  const heLevel = useHebrewLevel();
  const today = todayIso();
  const unit = unitId(text.id, index);
  const state = store.u[unit];
  const words = useMemo(() => splitWords(text.units[index].he), [text, index]);
  const [view, setViewState] = useState(() => loadView(heLevel === 'none'));
  const setView = (v: Partial<MeltView>) =>
    setViewState((x) => {
      const n = { ...x, ...v };
      saveView(n);
      return n;
    });
  const [level, setLevel] = useState(() => startLevel(state));
  const [round, setRound] = useState(0);
  const [k, setK] = useState(0);
  const [used, setUsed] = useState<Set<number>>(new Set());
  const [errors, setErrors] = useState(0);
  const [streak, setStreak] = useState(0);
  const [shake, setShake] = useState(false);
  const [bad, setBad] = useState<string | null>(null);
  const [result, setResult] = useState<{ outcome: Outcome; errors: number; days: number } | null>(null);
  const [peek, setPeek] = useState(false);

  const letters = view.input === 'letters';
  const hidden = useMemo(() => hiddenAt(unit, words.length, level, round), [unit, words.length, level, round]);
  const order = useMemo(() => [...hidden].sort((a, b) => a - b), [hidden]);
  const tiles = useMemo(() => tilesOf(words, hidden, level, POOL, `${unit}:${level}:${round}`), [words, hidden, level, unit, round]);
  const trLang: TrLang = ui === 'uk' ? 'uk' : lang;
  const tr = text.units[index].tr[lang];
  const reading = level === 0 || peek;
  const show = (w: string) => (view.nikud ? w : noNikud(w));
  const lives = ALLOWED + 1 - errors;

  const reset = (lv: number, r = round) => {
    setLevel(lv);
    setRound(r);
    setK(0);
    setUsed(new Set());
    setErrors(0);
    setStreak(0);
    setResult(null);
    setPeek(false);
    setBad(null);
  };

  const finish = (lv: number, errs: number) => {
    const r = finishLevel(store, unit, lv, errs, today);
    saveMelt(r.store);
    setStore(r.store);
    if (lv === 0) return reset(1);
    setPeek(false);
    const after = r.store.u[unit];
    if (r.outcome !== 'fail' && r.outcome !== 'forgot') markStudied();
    if (r.outcome === 'learned') {
      earn('answer', `ml:${unit}`);
      feedback('perfect');
      celebrate('big', adults);
    } else if (r.outcome === 'review') {
      earn('answer', `ml:${unit}:${after[1]}`);
      feedback('finish');
      celebrate('small', adults);
    } else if (r.outcome === 'level' || r.outcome === 'practice') feedback('finish');
    setResult({ outcome: r.outcome, errors: errs, days: after ? INTERVALS[after[1]] : 0 });
  };

  /** a mistake (or a peek): one life less; no lives left — the level stops at once */
  const miss = () => {
    const e = errors + 1;
    setErrors(e);
    setStreak(0);
    feedback('wrong');
    setShake(true);
    setTimeout(() => setShake(false), 400);
    if (e > ALLOWED) finish(level, e);
  };
  const right = () => {
    setStreak(streak + 1);
    feedback('right', streak + 1);
    if (k + 1 === order.length) finish(level, errors);
    setK(k + 1);
  };
  const busy = !!result || reading || k >= order.length;

  const press = (i: number) => {
    if (busy || used.has(i)) return;
    if (bare(tiles[i]) === bare(words[order[k]])) {
      setUsed(new Set(used).add(i));
      right();
    } else {
      setBad(`t${i}`);
      setTimeout(() => setBad(null), 450);
      miss();
    }
  };
  const type = (c: string) => {
    if (busy) return;
    if (c === firstKey(words[order[k]])) right();
    else {
      setBad(c);
      setTimeout(() => setBad(null), 450);
      miss();
    }
  };
  // «Первые буквы» from the keyboard: a Hebrew key or the Latin key of the Israeli layout
  const typeRef = useRef(type);
  typeRef.current = type;
  useEffect(() => {
    if (!letters) return;
    const on = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || (e.target as HTMLElement)?.closest?.('input,textarea,select,summary,button')) return;
      const c = keyLetter(e.key);
      if (!c) return;
      e.preventDefault();
      typeRef.current(c);
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [letters]);

  const startPeek = () => {
    if (busy || peek) return;
    setPeek(true);
    miss();
  };

  const filled = new Set(order.slice(0, k));
  const nextUnit = text.units.findIndex((_, i) => i !== index && !learned(store.u[unitId(text.id, i)]));
  const isPs = !!chapterOf(text.id);
  const slot = (w: string) => {
    if (level >= LEVELS) return ' ';
    if (!letters) return firstLetter(w);
    // the first letter is the answer here — only its length (from level 4 — nothing but the length)
    return '·'.repeat(Math.min(letterCount(w), 6));
  };

  return (
    <>
      <TopBar title={t('ml.title')} />
      <div className={`wrap zip ml${view.big ? ' ml-bigv' : ''}`}>
        <header className="tk-head">
          <p className="ml-crumb">
            <a href="#/melt">← {t('ml.all')}</a>
          </p>
          <h1>{text.title[lang]}</h1>
          {text.ref[lang] && <p className="ml-ref">{text.ref[lang]}</p>}
        </header>

        {text.units.length > 1 && (
          <nav className="ml-units" aria-label={t('ml.units')}>
            {text.units.map((_, i) => (
              <a key={i} href={`#/melt/${text.id}/${i + 1}`} aria-current={i === index ? 'page' : undefined} className={learned(store.u[unitId(text.id, i)]) ? 'done' : undefined}>
                {learned(store.u[unitId(text.id, i)]) ? '✓' : ''}
                {isPs ? `${i + 1}` : t('ml.verse', { n: i + 1 })}
              </a>
            ))}
          </nav>
        )}

        <ol className="ml-steps" aria-label={t('ml.levels')}>
          {[...Array(LEVELS + 1).keys()].map((l) => (
            <li key={l} aria-current={l === level ? 'step' : undefined} className={l < level || (l === level && result && result.outcome !== 'fail' && result.outcome !== 'forgot') ? 'done' : l === level ? 'now' : undefined}>
              {l === 0 ? t('ml.level0') : l}
            </li>
          ))}
        </ol>
        <p className="ml-how">
          {level === 0 ? t('ml.readP') : letters ? t(level >= 4 ? 'ml.howLettersN' : 'ml.howLetters') : level >= LEVELS ? t('ml.hintNone') : level === 4 ? t('ml.hintFirst') : t('ml.howL')}
        </p>

        <div className={`ml-verse he${shake ? ' shake' : ''}`} lang="he" dir="rtl">
          {words.map((w, i) => {
            const gone = !reading && hidden.has(i) && !filled.has(i);
            const cur = !reading && !result && order[k] === i;
            return (
              <span key={i} className={`ml-w${gone ? ' gone' : ''}${cur ? ' cur' : ''}${!reading && filled.has(i) ? ' put' : ''}`}>
                {gone ? <span className={`ml-slot${letters ? ' dots' : ''}`}>{slot(w)}</span> : show(w)}
                {view.tr && !gone && (
                  <small className="ml-tr" lang={trLang} dir="ltr">
                    {translitToken(w, trLang)}
                  </small>
                )}
              </span>
            );
          })}
        </div>
        {tr && view.trans && <p className="ml-trans">{tr}</p>}

        {level > 0 && !result && (
          <div className="ml-tools">
            <span className="ml-lives" aria-label={t('ml.lives', { n: Math.max(0, lives) })} title={t('ml.lives', { n: Math.max(0, lives) })}>
              {[...Array(ALLOWED + 1).keys()].map((i) => (
                <span key={i} className={i < lives ? 'on' : 'off'} aria-hidden="true">
                  ♥
                </span>
              ))}
            </span>
            <button
              type="button"
              className={`btn ghost ml-peek${peek ? ' on' : ''}`}
              disabled={busy && !peek}
              onPointerDown={startPeek}
              onPointerUp={() => setPeek(false)}
              onPointerLeave={() => setPeek(false)}
              onPointerCancel={() => setPeek(false)}
              onContextMenu={(e) => e.preventDefault()}
              onKeyDown={(e) => (e.key === ' ' || e.key === 'Enter') && (e.preventDefault(), startPeek())}
              onKeyUp={() => setPeek(false)}
              title={t('ml.peekD')}
            >
              👁 {t('ml.peek')}
            </button>
          </div>
        )}

        {level === 0 ? (
          <button type="button" className="btn primary ml-go" onClick={() => finish(0, 0)}>
            {t('ml.start')}
          </button>
        ) : result ? (
          <div className={`ml-result ${result.outcome}`} role="status">
            {result.outcome === 'level' && (
              <>
                <p className="ml-res-h">{t('ml.passed', { n: level })}</p>
                <p>{t(level + 1 >= LEVELS ? 'ml.nextLast' : 'ml.nextP', { n: level + 1 })}</p>
                <button type="button" className="btn primary" onClick={() => reset(level + 1, 0)}>
                  {t('ml.next')}
                </button>
              </>
            )}
            {result.outcome === 'fail' && (
              <>
                <p className="ml-res-h">{t('ml.failed', { n: result.errors, m: ALLOWED })}</p>
                <button type="button" className="btn primary" onClick={() => reset(level, round + 1)}>
                  {t('ml.again')}
                </button>
                {level > 1 && (
                  <button type="button" className="btn ghost" onClick={() => reset(level - 1, round + 1)}>
                    {t('ml.easier')}
                  </button>
                )}
                <button type="button" className="btn ghost" onClick={() => reset(0, round + 1)}>
                  {t('ml.reread')}
                </button>
              </>
            )}
            {result.outcome === 'forgot' && (
              <>
                <p className="ml-res-h">{t('ml.forgot')}</p>
                <button type="button" className="btn primary" onClick={() => reset(LEVELS - 1, round + 1)}>
                  {t('ml.again')}
                </button>
              </>
            )}
            {(result.outcome === 'learned' || result.outcome === 'review' || result.outcome === 'practice') && (
              <>
                <p className="ml-res-h">{t(result.outcome === 'learned' ? 'ml.learned' : 'ml.reviewOk')}</p>
                <p>{result.outcome === 'practice' ? t('ml.practiceP') : result.outcome === 'learned' ? t('ml.learnedP') : t('ml.reviewP', { n: result.days })}</p>
                {nextUnit >= 0 && (
                  <a className="btn primary" href={`#/melt/${text.id}/${nextUnit + 1}`}>
                    {t('ml.nextVerse')}
                  </a>
                )}
                <a className="btn ghost" href="#/melt">
                  {t('ml.all')}
                </a>
              </>
            )}
          </div>
        ) : letters ? (
          <div className="ml-keys" dir="rtl" aria-label={t('ml.keys')}>
            {ROWS.map((row, i) => (
              <div key={i} className="ml-keyrow">
                {row.map((c) => (
                  <button key={c} type="button" className={`ml-key he${bad === c ? ' bad' : ''}`} lang="he" disabled={busy} onClick={() => type(c)} aria-label={letterName(c, locale)} title={heLevel === 'reads' ? undefined : letterName(c, locale)}>
                    {c}
                    {heLevel === 'none' && <small>{letterName(c, locale)}</small>}
                  </button>
                ))}
              </div>
            ))}
          </div>
        ) : (
          <div className="ml-tiles" dir="rtl">
            {tiles.map((w, i) => (
              <button key={i} type="button" className={`ml-tile he${bad === `t${i}` ? ' bad' : ''}`} lang="he" disabled={used.has(i) || busy} onClick={() => press(i)}>
                {show(w)}
                {view.tr && (
                  <small className="ml-tr" lang={trLang} dir="ltr">
                    {translitToken(w, trLang)}
                  </small>
                )}
              </button>
            ))}
          </div>
        )}

        <Settings view={view} set={setView} />
      </div>
      <Colophon />
    </>
  );
}
