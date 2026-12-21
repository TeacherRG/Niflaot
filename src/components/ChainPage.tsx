import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { Learned } from './Learned';
import { WinHero } from './GameWin';
import { useI18n } from '../i18n';
import { TopBar } from './TopBar';
import { Colophon } from './Colophon';
import { useMode } from '../core/mode';
import { markStudied, todayIso } from '../core/habit';
import { earn } from '../core/coins';
import { celebrate, feedback } from '../core/fx';
import { useHebrewLevel } from '../core/hebrewLevel';
import { translitToken, type TrLang } from '../core/tehillimTranslit';
import { keyLetter } from '../core/wordDay';
import { letterName } from '../core/letterNames';
import { ALLOWED, INTERVALS, bare, firstKey, letterCount, loadView, noNikud, saveView, type MeltView } from '../core/melt';
import { CHAIN_GROUPS, CHAIN_LISTS, CHAIN_TR, chainList, trOf, type ChainLang, type ChainList } from '../core/chainLists';
import { chainDueParts, chainLearned, chainTiles, finishStep, loadChain, partId, saveChain, startStep, type ChainOutcome, type ChainStore } from '../core/chain';
import { MemorySettings } from './MemorySettings';
import { Sheet } from './ui';
import { FocusGame } from '../core/gameFocus';
import { saveChainSet } from '../core/liveChain';
import { FAMILY_MAX, FAMILY_MIN, NAME_MAX, TITLE_MAX, decodeFamily, editHash, editIndex, encodeFamily, familyIndex, familyList, familyTiles, loadFamilies, normFamily, putFamily, saveFamilies, type Family } from '../core/chainFamily';
import { SITE_URL, type Ref } from '../core/site';
import { track } from '../core/analytics';

const ALEPH_BET = [...'אבגדהוזחטיכלמנסעפצקרשת'];
const ROWS = [ALEPH_BET.slice(0, 8), ALEPH_BET.slice(8, 15), ALEPH_BET.slice(15)];
const INPUT_KEY = 'niflaot:chain-input';
/** the chain's way to answer: tiles from the list, unless the player chose typing the first letters */
function chainInput(): MeltView['input'] {
  try {
    return localStorage.getItem(INPUT_KEY) === 'letters' ? 'letters' : 'tiles';
  } catch {
    return 'tiles';
  }
}
function saveChainInput(v: MeltView['input']) {
  try {
    if (v === 'letters') localStorage.setItem(INPUT_KEY, 'letters');
    else localStorage.removeItem(INPUT_KEY);
  } catch {
    /* private mode */
  }
}
/** every item of every list — the strange tiles */
const POOL = CHAIN_LISTS.flatMap((l) => l.parts.flatMap((p) => p.items.map((x) => x[0])));

/** how a part is named in lists: «Сыновья Яакова» or «Книги Танаха · Пророки» */
function partName(list: ChainList, p: number, lang: ChainLang) {
  const t = list.parts[p]?.t;
  return t ? `${list.title[lang]} · ${t[lang]}` : list.title[lang];
}

/**
 * `#/chain[/<list>[/<part>]]` — «Цепочка» (src/core/chain.ts): a list learned in order, link by link — the weekly portions, the books
 * of Tanakh, the sons of Yaakov, the kings, the blessings of the Amidah, the months, the plagues, the sefirot (src/core/chainLists.ts).
 */
export function ChainPage({ id, part }: { id?: string; part?: string }) {
  const { t, locale } = useI18n();
  const lang = locale as ChainLang;
  const list = id ? chainList(id) : undefined;
  const [store, setStore] = useState<ChainStore>(loadChain);
  useEffect(() => {
    document.title = `${list ? list.title[lang] + ' · ' : ''}${t('ch.title')} · ${t('app.title')}`;
  }, [t, list, lang]);

  if (!id) return <Home store={store} />;
  if (id === 'my') {
    if (!part) return <FamilyHome />;
    const at = editIndex(part);
    if (at !== null) return <FamilyEditor key={part} at={at} />;
    const f = decodeFamily(part);
    if (f) return <Game key={part} list={familyList(f, t('ch.my.title'))} p={0} store={store} setStore={setStore} family={part} />;
  }
  if (!list)
    return (
      <>
        <TopBar title={t('ch.title')} />
        <div className="wrap ml">
          <p className="zip-how">{t('ch.notFound')}</p>
          <a className="btn" href="#/chain">
            {t('ch.all')}
          </a>
        </div>
      </>
    );
  const asked = Number(part);
  if (list.parts.length > 1 && !(asked >= 1 && asked <= list.parts.length)) return <Parts list={list} store={store} />;
  const p = list.parts.length > 1 ? asked - 1 : 0;
  return <Game key={`${list.id}:${p}`} list={list} p={p} store={store} setStore={setStore} />;
}

function Head({ title, he, lead, back }: { title: string; he?: string; lead?: string; back?: string }) {
  const { t } = useI18n();
  return (
    <header className="tk-head">
      {back && (
        <p className="ml-crumb">
          <a href={back}>← {t('ch.all')}</a>
        </p>
      )}
      <h1>
        {title}{' '}
        {he && (
          <span className="he" lang="he">
            {he}
          </span>
        )}
      </h1>
      {lead && <p className="ws-lead">{lead}</p>}
    </header>
  );
}

/** how far a list is: links mastered of all links, parts learned */
function progressOf(list: ChainList, store: ChainStore) {
  let got = 0;
  let all = 0;
  let learned = 0;
  list.parts.forEach((p, i) => {
    const s = store.u[partId(list.id, i)];
    all += p.items.length;
    got += chainLearned(s) ? p.items.length : Math.min(s?.[0] ?? 0, p.items.length);
    if (chainLearned(s)) learned++;
  });
  return { got, all, learned };
}

function Home({ store }: { store: ChainStore }) {
  const { t, locale } = useI18n();
  const lang = locale as ChainLang;
  const due = chainDueParts(store, todayIso());
  return (
    <>
      <TopBar title={t('ch.title')} />
      <div className="wrap zip ml">
        <Head title={t('ch.title')} he="שַׁרְשֶׁרֶת" lead={t('ch.lead')} />
        <section className="ml-box">
          <h2>{t('ml.dueH')}</h2>
          {due.length ? (
            <ul className="ml-due">
              {due.map((u) => {
                const [lid, i] = u.split(':');
                const l = chainList(lid);
                if (!l) return null;
                return (
                  <li key={u}>
                    <a href={l.parts.length > 1 ? `#/chain/${lid}/${Number(i) + 1}` : `#/chain/${lid}`}>↻ {partName(l, Number(i), lang)}</a>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="zip-how">{t(Object.keys(store.u).length ? 'ch.dueNone' : 'ch.dueFirst')}</p>
          )}
        </section>
        <section className="ml-box ch-my-box">
          <h2>{t('ch.my.h')}</h2>
          <p className="zip-how">{t('ch.my.p')}</p>
          <a className="btn ghost" href="#/chain/my">
            👪 {t(loadFamilies().length ? 'ch.my.open' : 'ch.my.make')}
          </a>
        </section>
        {CHAIN_GROUPS.map((g) => (
          <section key={g} className="ml-box">
            <h2>{t(`ch.g.${g}` as 'ch.g.tanakh')}</h2>
            <ul className="ml-texts">
              {CHAIN_LISTS.filter((l) => l.g === g).map((l) => {
                const pr = progressOf(l, store);
                const all = pr.learned === l.parts.length;
                return (
                  <li key={l.id}>
                    <a className={`ml-card${all ? ' done' : ''}`} href={`#/chain/${l.id}`}>
                      <span className="ml-card-t">
                        {l.title[lang]}
                      </span>
                      <span className="ml-card-he he" lang="he">
                        {l.he}
                      </span>
                      <span className="ml-card-s">
                        {t('ch.links', { n: pr.all })}
                        {pr.got > 0 && !all && <> · <Learned>{t('ch.got', { n: pr.got })}</Learned></>}
                      </span>
                      <CardState done={all} started={pr.got > 0} />
                    </a>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
      <Colophon />
    </>
  );
}

// state on one line, the action on its own button (owner, 10.12.2026: «„в коллекции — учить“ непонятно» — same in «Цепочка»)
function CardState({ done, started }: { done: boolean; started: boolean }) {
  const { t } = useI18n();
  return (
    <>
      {done && <span className="ml-card-state done"><Learned>{t('ch.stateDone')}</Learned></span>}
      <span className="ml-card-go">▶ {t(done ? 'ch.goReview' : started ? 'ch.goOn' : 'ch.goLearn')}</span>
    </>
  );
}

function Parts({ list, store }: { list: ChainList; store: ChainStore }) {
  const { t, locale } = useI18n();
  const lang = locale as ChainLang;
  return (
    <>
      <TopBar title={t('ch.title')} />
      <div className="wrap zip ml">
        <Head title={list.title[lang]} he={list.he} lead={list.note?.[lang] ?? t('ch.partsP')} back="#/chain" />
        <ul className="ml-texts">
          {list.parts.map((p, i) => {
            const s = store.u[partId(list.id, i)];
            const done = chainLearned(s);
            return (
              <li key={i}>
                <a className={`ml-card${done ? ' done' : ''}`} href={`#/chain/${list.id}/${i + 1}`}>
                  <span className="ml-card-t">
                    {p.t?.[lang] ?? i + 1}
                  </span>
                  <span className="ml-card-he he" lang="he">
                    {p.items
                      .slice(0, 3)
                      .map((x) => x[0])
                      .join(' · ')}
                    …
                  </span>
                  <span className="ml-card-s">{(s?.[0] ?? 0) > 0 ? <Learned>{t('ch.gotOf', { n: s?.[0] ?? 0, m: p.items.length })}</Learned> : t('ch.gotOf', { n: 0, m: p.items.length })}</span>
                  <CardState done={done} started={(s?.[0] ?? 0) > 0} />
                </a>
              </li>
            );
          })}
        </ul>
      </div>
      <Colophon />
    </>
  );
}

type Phase = 'whole' | 'show' | 'look' | 'recall';

function Game({ list, p, store: shared, setStore: setShared, family }: { list: ChainList; p: number; store: ChainStore; setStore: (s: ChainStore) => void; family?: string }) {
  // «Моя семья»: progress only for this visit — the names are not kept in the chain's store, no coins
  const [own, setOwn] = useState<ChainStore>({ u: {} });
  const store = family ? own : shared;
  const setStore = family ? setOwn : setShared;
  const { t, locale, ui } = useI18n();
  const lang = locale as ChainLang;
  const adults = useMode() === 'adults';
  const heLevel = useHebrewLevel();
  const today = todayIso();
  const unit = partId(list.id, p);
  const part = list.parts[p];
  const n = part.items.length;
  const he = useMemo(() => part.items.map((x) => x[0]), [part]);
  // the way to answer is the chain's own (owner, 09.12.2026: «изначально — выбирать из списка слов; печатать — более сложный уровень»):
  // «Первые буквы», chosen in «Тающий стих», does not switch the chain to typing
  const [view, setViewState] = useState<MeltView>(() => (family ? { ...loadView(), input: 'tiles', tr: false, trans: false, nikud: true } : { ...loadView(), input: chainInput() }));
  const setView = (v: Partial<MeltView>) =>
    setViewState((x) => {
      const nv = { ...x, ...v };
      if (v.input) saveChainInput(v.input);
      const { input: _input, ...rest } = v;
      if (Object.keys(rest).length) saveView({ ...loadView(), ...rest });
      return nv;
    });
  const review = chainLearned(store.u[unit]);
  const [step, setStep] = useState(() => startStep(store.u[unit], n));
  // before learning link by link — the whole chain at once, then it hides (владелец, 09.12.2026: «сначала показать всю цепочку целиком»)
  const [phase, setPhase] = useState<Phase>(review ? 'recall' : 'whole');
  const [hiding, setHiding] = useState(false);
  // the whole chain at once, without learning link by link (владелец, 13.12.2026: «сыграть сразу и собрать цепочку без того, чтобы учиться»)
  const [rush, setRush] = useState(false);
  const hideWhole = () => {
    if (hiding) return;
    const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    setHiding(true);
    // the chain hides where the reader sees it: back to its top first
    document.querySelector('.ch-main')?.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    setTimeout(() => {
      setHiding(false);
      setPhase('show');
    }, reduced ? 0 : 900);
  };
  const [round, setRound] = useState(0);
  const [k, setK] = useState(0);
  const [used, setUsed] = useState<Set<number>>(new Set());
  const [errors, setErrors] = useState(0);
  const [streak, setStreak] = useState(0);
  const [shake, setShake] = useState(false);
  const [bad, setBad] = useState<string | null>(null);
  const [result, setResult] = useState<{ outcome: ChainOutcome; errors: number; days: number } | null>(null);
  const [peek, setPeek] = useState(false);
  const [rules, setRules] = useState(false);
  const [settings, setSettings] = useState(false);

  const letters = view.input === 'letters';
  const tiles = useMemo(() => (family ? familyTiles(he, step, round + 1) : chainTiles(he, step, POOL, `${unit}:${step}:${round}`)), [he, step, unit, round, family]);
  /** the text of a link: Hebrew — right to left; a family name — as it was typed */
  const word = family ? { className: 'ch-name', dir: 'auto' as const } : { className: 'he', lang: 'he', dir: 'rtl' as const };
  const trLang: TrLang = ui === 'uk' ? 'uk' : lang;
  const show = (w: string) => (view.nikud ? w : noNikud(w));
  const read = (w: string) =>
    CHAIN_TR[w]?.[trLang] ??
    w
      .split(/\s+/)
      .map((x) => translitToken(x, trLang))
      .join(' ');
  const lives = ALLOWED + 1 - errors;
  const recall = phase === 'recall' && !result;
  const chainRef = useRef<HTMLOListElement>(null);
  useEffect(() => {
    if (!recall) return;
    chainRef.current?.querySelector('.ch-link.cur')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [recall, k, step]);
  const busy = !recall || peek || k >= step;

  const restart = (s: number, ph: Phase, r = round) => {
    setStep(s);
    setPhase(ph);
    setRound(r);
    setK(0);
    setUsed(new Set());
    setErrors(0);
    setStreak(0);
    setResult(null);
    setPeek(false);
    setBad(null);
  };

  const finish = (errs: number) => {
    const r = finishStep(store, unit, n, step, errs, today);
    if (!family) saveChain(r.store);
    setStore(r.store);
    setPeek(false);
    const after = r.store.u[unit];
    if (r.outcome !== 'fail' && r.outcome !== 'forgot') markStudied();
    if (r.outcome === 'learned') {
      if (!family) earn('answer', `ch:${unit}`);
      feedback('perfect');
      celebrate('big', adults);
    } else if (r.outcome === 'review') {
      if (!family) earn('answer', `ch:${unit}:${after[1]}`);
      feedback('finish');
      celebrate('small', adults);
    } else if (r.outcome === 'step' || r.outcome === 'practice') feedback('finish');
    setResult({ outcome: r.outcome, errors: errs, days: after ? INTERVALS[after[1]] : 0 });
  };

  const miss = () => {
    const e = errors + 1;
    setErrors(e);
    setStreak(0);
    feedback('wrong');
    setShake(true);
    setTimeout(() => setShake(false), 400);
    if (e > ALLOWED) finish(e);
  };
  const right = () => {
    setStreak(streak + 1);
    feedback('right', streak + 1);
    if (k + 1 === step) finish(errors);
    setK(k + 1);
  };
  const press = (i: number) => {
    if (busy || used.has(i)) return;
    if (family ? tiles[i] === he[k] : bare(tiles[i]) === bare(he[k])) {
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
    if (c === firstKey(he[k])) right();
    else {
      setBad(c);
      setTimeout(() => setBad(null), 450);
      miss();
    }
  };
  const typeRef = useRef(type);
  typeRef.current = type;
  useEffect(() => {
    if (!letters) return;
    const on = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || (e.target as HTMLElement)?.closest?.('textarea,select,input:not([type=checkbox]):not([type=radio])')) return;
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

  const nextPart = list.parts.findIndex((_, i) => i !== p && !chainLearned(store.u[partId(list.id, i)]));
  const item = part.items[step - 1];
  const back = family ? '#/chain/my' : list.parts.length > 1 ? `#/chain/${list.id}` : '#/chain';
  const sub = list.parts.length > 1 ? part.t?.[lang] : list.note?.[lang];

  /** one link on the screen: the Hebrew, how it reads, the translation */
  const passed = !!result && result.outcome !== 'fail' && result.outcome !== 'forgot';
  const link = (i: number, open: boolean) => {
    const x = part.items[i];
    const cur = recall && i === k;
    const filled = i < k || passed;
    const visible = open || filled;
    return (
      <li key={i} className={`ch-link${cur ? ' cur' : ''}${filled && phase === 'recall' ? ' put' : ''}`}>
        <span className="ch-num">{i + 1}</span>
        <span className="ch-body">
          {visible ? (
            <>
              <span {...word} className={`ch-he ${word.className}`}>
                {show(x[0])}
              </span>
              {view.tr && (
                <small className="ml-tr" lang={trLang}>
                  {read(x[0])}
                </small>
              )}
              {view.trans && <small className="ch-tr"><TrText s={trOf(x, lang)} /></small>}
            </>
          ) : (
            <span className={`ml-slot ch-slot${letters ? ' dots' : ''}`} lang="he">
              {letters ? '·'.repeat(Math.min(letterCount(x[0]), 6)) : '?'}
            </span>
          )}
        </span>
      </li>
    );
  };

  const over = !!result && (result.outcome === 'learned' || result.outcome === 'review' || result.outcome === 'practice');
  const mainRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // a new phase starts at the top of the chain
    if (phase !== 'recall') mainRef.current?.scrollTo({ top: 0 });
  }, [phase, step]);

  const status = phase === 'whole' ? t(step > 1 ? 'ch.wholeOn' : 'ch.wholeP', { n })
    : phase === 'show' && !result ? (step === 1 ? t('ch.showFirst') : t('ch.showP', { n: step }))
    : phase === 'look' ? t('ch.lookP', { n: step })
    : recall ? (letters ? t('ch.howLetters') : t('ch.howTiles'))
    : '';

  const resultBox = result && (
    <div className={`ml-result ${result.outcome === 'step' ? 'level' : result.outcome}`} role="status">
      {result.outcome === 'step' && (
        <>
          <p className="ml-res-h">{t('ch.passed', { n: step, m: n })}</p>
          <button type="button" className="btn primary" onClick={() => restart(step + 1, 'show', 0)}>
            {t('ch.next')}
          </button>
        </>
      )}
      {result.outcome === 'fail' && (
        <>
          <p className="ml-res-h">{t('ch.failed', { m: ALLOWED })}</p>
          <button type="button" className="btn primary" onClick={() => restart(step, 'look', round + 1)}>
            {t('ch.lookAgain')}
          </button>
          <button type="button" className="btn ghost" onClick={() => restart(step, 'recall', round + 1)}>
            {t('ml.again')}
          </button>
        </>
      )}
      {result.outcome === 'forgot' && (
        <>
          <p className="ml-res-h">{t('ch.forgot')}</p>
          <button type="button" className="btn primary" onClick={() => restart(n, 'look', round + 1)}>
            {t('ch.lookAgain')}
          </button>
        </>
      )}
      {over && (
        <>
          <WinHero
            game="chain"
            outcome={result.errors ? 'won' : 'perfect'}
            title={t(result.outcome === 'learned' ? 'ch.learned' : 'ml.reviewOk')}
            stats={[
              { icon: '♥', label: t('win.lives'), value: Math.max(0, 3 - result.errors) },
              ...(!family && result.outcome !== 'practice' && result.days ? [{ icon: '📅', label: t('win.days'), value: result.days }] : []),
            ]}
          />
          <p>{family ? t('ch.my.done') : result.outcome === 'practice' ? t('ch.practiceP') : result.outcome === 'learned' ? t('ch.learnedP') : t('ml.reviewP', { n: result.days })}</p>
          {family && <FamilyShare code={family} />}
          {!family && nextPart >= 0 && (
            <a className="btn primary" href={`#/chain/${list.id}/${nextPart + 1}`}>
              {t('ch.nextPart')}
            </a>
          )}
          {family && <FamilyKeep code={family} />}
          <a className="btn ghost" href="#/chain">
            {t('ch.all')}
          </a>
        </>
      )}
    </div>
  );

  if (over)
    return (
      <>
        <TopBar title={t('ch.title')} />
        <div className={`wrap zip ml ch ch-over${view.big ? ' ml-bigv' : ''}`}>
          <Head title={list.title[lang]} he={list.he} lead={sub} back={back} />
          <ol className="ch-chain">{part.items.map((_, i) => link(i, true))}</ol>
          {resultBox}
          {!family && <MemorySettings view={view} set={setView} />}
        </div>
        <Colophon />
      </>
    );

  const stepLabel = review ? t('ch.reviewAll', { n }) : rush ? t('ch.wholeH', { n }) : t('ch.stepOf', { n: step, m: n });
  return (
    <>
      <TopBar title={t('ch.title')} />
      <div className={`wrap zip ml ch ch-play${view.big ? ' ml-bigv' : ''}`}>
        <FocusGame active />
        {/* шапка игры одной строкой — как в «Слове дня», «Четвёрках» и «Лестнице слов» (владелец, 15.12.2026: «сделай так же редизайн Цепочки») */}
        <header className="wd-hd ch-hd">
          <a className="wd-help ch-back" href={back} aria-label={t('ch.all')} title={t('ch.all')}>
            ←
          </a>
          <h1 className="wd-h1 ch-h1" title={sub ? `${list.title[lang]} · ${sub}` : list.title[lang]}>
            {list.title[lang]}
            {sub && list.parts.length > 1 && <span className="wd-no">{sub}</span>}
          </h1>
          <span className="ch-count" role="status" aria-label={stepLabel} title={stepLabel}>
            🔗 {review || rush ? n : step}
            <small> / {n}</small>
          </span>
          <span className="wd-tools">
            {family && (
              <a className="wd-help" href="#/chain-duel" onClick={() => saveChainSet({ list: 'my', fam: family, part: 0 })} aria-label={t('ch.my.playFriends')} title={t('ch.my.playFriends')}>
                👥
              </a>
            )}
            {!family && (
              <button type="button" className="wd-help ch-set-btn" onClick={() => setSettings(true)} aria-label={t('ml.set')} title={t('ml.set')}>
                ⚙
              </button>
            )}
            <button type="button" className="wd-help" onClick={() => setRules(true)} aria-label={t('wd.rules')} title={t('wd.rules')}>
              ?
            </button>
          </span>
        </header>
        <span className="ch-dots" aria-hidden="true">
          {part.items.map((_, i) => (
            <span key={i} className={review || (!rush && i < step - 1) || (i === step - 1 && passed) ? 'on' : i === step - 1 ? 'now' : undefined} />
          ))}
        </span>

        <div ref={mainRef} className={`ch-main${phase === 'show' && !result ? ' center' : ''}`}>
          {phase === 'whole' && (
            <div className="ch-whole">
              <p className="ch-new-h">{t('ch.wholeH', { n })}</p>
              <ol className={`ch-chain${hiding ? ' ch-hiding' : ''}`}>{part.items.map((_, i) => link(i, !hiding))}</ol>
            </div>
          )}
          {phase === 'show' && !result && (
            <div className="ch-new">
              <p className="ch-new-h">{step === 1 ? t('ch.first') : t('ch.newLink', { n: step })}</p>
              <p {...word} className={`ch-new-he ${word.className}`}>
                {show(item[0])}
              </p>
              {view.tr && (
                <p className="ml-tr ch-new-tr" lang={trLang}>
                  {read(item[0])}
                </p>
              )}
              {view.trans && <p className="ch-new-t"><TrText s={trOf(item, lang)} /></p>}
            </div>
          )}
          {(phase === 'look' || phase === 'recall') && (
            <ol ref={chainRef} className={`ch-chain${shake ? ' shake' : ''}`}>
              {part.items.slice(0, step).map((_, i) => link(i, phase === 'look' || peek || passed))}
            </ol>
          )}
        </div>

        {status && <p className="ch-status">{status}</p>}

        <div className="ch-foot">
          {phase === 'whole' && (
            <>
              <button type="button" className="btn primary ml-go" onClick={hideWhole} disabled={hiding}>
                {step > 1 ? t('ch.wholeGoOn', { n: step }) : t('ch.wholeGo')}
              </button>
              {n > 1 && step < n && (
                <button
                  type="button"
                  className="btn ghost ch-whole-btn"
                  disabled={hiding}
                  onClick={() => {
                    setRush(true);
                    restart(n, 'recall');
                  }}
                >
                  ⚡ {t('ch.rush', { n })}
                </button>
              )}
            </>
          )}
          {phase === 'show' && !result && (
            <>
              <button type="button" className="btn primary ml-go" onClick={() => setPhase('recall')}>
                {step === 1 ? t('ch.go1') : t('ch.go', { n: step })}
              </button>
              <button type="button" className="btn ghost ch-whole-btn" onClick={() => setPhase('whole')}>
                👁 {t('ch.wholeBtn')}
              </button>
            </>
          )}
          {phase === 'look' && (
            <button type="button" className="btn primary ml-go" onClick={() => setPhase('recall')}>
              {t('ch.goAgain')}
            </button>
          )}
          {recall && (
            <div className="ch-dock">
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
                  title={t('ch.peekD')}
                >
                  👁 {t('ml.peek')}
                </button>
              </div>
              {letters ? (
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
                <div className="ml-tiles" dir={family ? 'auto' : 'rtl'}>
                  {tiles.map((w, i) => (
                    <button key={i} type="button" {...word} className={`ml-tile ${word.className}${bad === `t${i}` ? ' bad' : ''}`} disabled={used.has(i) || busy} onClick={() => press(i)}>
                      {show(w)}
                      {view.tr && (
                        <small className="ml-tr" lang={trLang} dir="ltr">
                          {read(w)}
                        </small>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
          {resultBox}
        </div>
      </div>
      <Sheet open={rules} onClose={() => setRules(false)} title={t('wd.howtoH')} closeLabel={t('menu.close')}>
        <div className="wd-howto">
          <p>{t(family ? 'ch.my.lead' : 'ch.lead')}</p>
          {sub && <p className="zip-how">{sub}</p>}
          <p><b>👁 {t('ml.peek')}.</b> {t('ch.peekD')}</p>
        </div>
      </Sheet>
      <Sheet open={settings} onClose={() => setSettings(false)} title={t('ml.set')} closeLabel={t('menu.close')}>
        <MemorySettings view={view} set={setView} plain />
      </Sheet>
    </>
  );
}

/** «Авраґам родился · 1948 · 1813 до н. э.» — the years after « · » in their own colour (owner, 09.12.2026: «года выделить цветом») */
function TrText({ s }: { s: string }) {
  const [text, ...years] = s.split(' · ');
  if (!years.length || !/\d/.test(years[0])) return <>{s}</>;
  return (
    <>
      {text}
      {years.map((y, i) => {
        // «69 н. э. (по другому счёту — 70)» — the remark after the year, small and allowed to wrap
        const [year, note] = y.split(/ (?=\()/);
        return (
          <Fragment key={i}>
            <span className="ch-year">{year}</span>
            {note && <small className="ch-year-note">{note}</small>}
          </Fragment>
        );
      })}
    </>
  );
}

/** the link to a family chain: no `?lang` — it opens in the friend's own language */
const familyLink = (code: string, ref: Ref) => `${SITE_URL}/?ref=${ref}#/chain/my/${code}`;

/** «Отправить как игру»: the names go only in the link (owner, 21.12.2026: «кому захочет — тому и пошлёт») */
function FamilyShare({ code }: { code: string }) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  const native = typeof navigator !== 'undefined' && 'share' in navigator;
  const msg = (ref: Ref) => t('ch.my.msg', { link: familyLink(code, ref) });
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(familyLink(code, 'copy'));
      setCopied(true);
      track('share');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt(t('share.copy'), familyLink(code, 'copy'));
    }
  };
  return (
    <div className="ch-my-share" role="group" aria-label={t('ch.my.send')}>
      <p className="ch-my-h">📤 {t('ch.my.send')}</p>
      <div className="ch-my-btns">
        {native && (
          <button
            type="button"
            className="btn primary"
            onClick={() => {
              track('share');
              navigator.share({ text: t('ch.my.msg', { link: '' }).trim(), url: familyLink(code, 'share') }).catch(() => {});
            }}
          >
            {t('share.more')}
          </button>
        )}
        <a className="btn ghost" href={'https://wa.me/?text=' + encodeURIComponent(msg('wa'))} target="_blank" rel="noopener noreferrer" onClick={() => track('share')}>
          WhatsApp
        </a>
        <a className="btn ghost" href={`https://t.me/share/url?url=${encodeURIComponent(familyLink(code, 'tg'))}&text=${encodeURIComponent(t('ch.my.msg', { link: '' }).trim())}`} target="_blank" rel="noopener noreferrer" onClick={() => track('share')}>
          Telegram
        </a>
        <button type="button" className="btn ghost" onClick={copy}>
          {t(copied ? 'share.copied' : 'share.copy')}
        </button>
      </div>
      <p className="ch-my-note">🔒 {t('ch.my.private')}</p>
    </div>
  );
}

/** `#/chain/my` — «Моя семья»: the names 1, 2, 3… in order; kept only on this device */
/** the end of a family game: change the names; a chain that came by link — first kept on this device */
function FamilyKeep({ code }: { code: string }) {
  const { t } = useI18n();
  const f = useMemo(() => decodeFamily(code), [code]);
  const [saved, setSaved] = useState(() => (f ? familyIndex(loadFamilies(), f) >= 0 : true));
  const keep = () => {
    let list = loadFamilies();
    let i = f ? familyIndex(list, f) : -1;
    if (f && i < 0) {
      list = putFamily(list, f, -1);
      saveFamilies(list);
      i = 0;
    }
    return i;
  };
  return (
    <>
      <button type="button" className="btn ghost" onClick={() => (location.hash = editHash(keep()))}>
        ✎ {t('ch.my.edit')}
      </button>
      {!saved && (
        <button type="button" className="btn ghost" onClick={() => (keep(), setSaved(true))}>
          ⭐ {t('ch.my.keep')}
        </button>
      )}
      <a className="btn ghost" href="#/chain-duel" onClick={() => saveChainSet({ list: 'my', fam: code, part: 0 })}>
        👥 {t('ch.my.friends')}
      </a>
      {saved && <a href="#/chain/my">{t('ch.my.mine')}</a>}
    </>
  );
}

/** `#/chain/my`: the own chains of this device — play, change, delete, a new one */
function FamilyHome() {
  const { t } = useI18n();
  const [list, setList] = useState<Family[]>(loadFamilies);
  if (!list.length) return <FamilyEditor at={-1} />;
  const del = (i: number) => {
    const f = list[i];
    if (!window.confirm(t('ch.my.delQ', { t: f.t || t('ch.my.title') }))) return;
    const next = list.filter((_, j) => j !== i);
    saveFamilies(next);
    setList(next);
  };
  return (
    <>
      <TopBar title={t('ch.title')} />
      <div className="wrap zip ml ch-my">
        <Head title={t('ch.my.mine')} lead={t('ch.my.listP')} back="#/chain" />
        <section className="ml-box">
          <ul className="ch-my-list">
            {list.map((f, i) => (
              <li key={encodeFamily(f)} className="ch-my-item">
                <a className="ch-my-play" href={`#/chain/my/${encodeFamily(f)}`}>
                  <b dir="auto">{f.t || t('ch.my.title')}</b>
                  <span dir="auto">{f.n.join(' → ')}</span>
                </a>
                <div className="ch-my-acts">
                  <a className="btn primary" href={`#/chain/my/${encodeFamily(f)}`}>
                    ▶ {t('ch.my.play')}
                  </a>
                  <a className="btn ghost" href={editHash(i)}>
                    ✎ {t('ch.my.change')}
                  </a>
                  <a className="btn ghost" href="#/chain-duel" onClick={() => saveChainSet({ list: 'my', fam: encodeFamily(f), part: 0 })}>
                    👥 {t('ch.my.friends')}
                  </a>
                  <button type="button" className="wd-help" aria-label={t('ch.my.del')} title={t('ch.my.del')} onClick={() => del(i)}>
                    🗑
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <a className="btn ghost" href={editHash(-1)}>
            ＋ {t('ch.my.new')}
          </a>
        </section>
      </div>
      <Colophon />
    </>
  );
}

function FamilyEditor({ at }: { at: number }) {
  const { t } = useI18n();
  const all = useMemo(loadFamilies, []);
  const saved = at >= 0 ? all[at] : undefined;
  const [title, setTitle] = useState(saved?.t ?? '');
  const [names, setNames] = useState<string[]>(() => {
    const n = saved?.n ?? [];
    return n.length >= 5 ? n : [...n, ...Array(5 - n.length).fill('')];
  });
  const [tried, setTried] = useState(false);
  const fam = normFamily({ t: title, n: names });
  const filled = names.filter((x) => x.trim()).length;
  const twice = filled >= FAMILY_MIN && !fam;
  const code = fam ? encodeFamily(fam) : '';
  const set = (i: number, v: string) => setNames(names.map((x, j) => (j === i ? v : x)));
  const play = () => {
    setTried(true);
    if (!fam) return;
    saveFamilies(putFamily(all, fam, saved ? at : -1));
    location.hash = `#/chain/my/${code}`;
  };
  /** saved — and on to «Цепочка с друзьями» with this chain chosen */
  const friends = () => {
    setTried(true);
    if (!fam) return;
    saveFamilies(putFamily(all, fam, saved ? at : -1));
    saveChainSet({ list: 'my', fam: code, part: 0 });
    location.hash = '#/chain-duel';
  };
  const remove = () => {
    if (!saved || !window.confirm(t('ch.my.delQ', { t: saved.t || t('ch.my.title') }))) return;
    saveFamilies(all.filter((_, j) => j !== at));
    location.hash = '#/chain/my';
  };
  return (
    <>
      <TopBar title={t('ch.title')} />
      <div className="wrap zip ml ch-my">
        <Head title={t(saved ? 'ch.my.editH' : 'ch.my.h')} lead={t('ch.my.lead')} back={all.length ? '#/chain/my' : '#/chain'} />
        <section className="ml-box">
          <label className="ch-my-row">
            <span>{t('ch.my.titleL')}</span>
            <input type="text" value={title} maxLength={TITLE_MAX} placeholder={t('ch.my.title')} onChange={(e) => setTitle(e.target.value)} dir="auto" />
          </label>
          <p className="zip-how">{t('ch.my.order')}</p>
          <ol className="ch-my-names">
            {names.map((x, i) => (
              <li key={i}>
                <span className="ch-num">{i + 1}</span>
                <input
                  type="text"
                  value={x}
                  maxLength={NAME_MAX}
                  dir="auto"
                  placeholder={t('ch.my.nameP', { n: i + 1 })}
                  aria-label={t('ch.my.nameP', { n: i + 1 })}
                  onChange={(e) => set(i, e.target.value)}
                />
                {names.length > FAMILY_MIN && (
                  <button type="button" className="wd-help" aria-label={t('ch.my.remove')} title={t('ch.my.remove')} onClick={() => setNames(names.filter((_, j) => j !== i))}>
                    ×
                  </button>
                )}
              </li>
            ))}
          </ol>
          {names.length < FAMILY_MAX && (
            <button type="button" className="btn ghost" onClick={() => setNames([...names, ''])}>
              ＋ {t('ch.my.add')}
            </button>
          )}
          {(tried || twice) && !fam && <p className="ch-my-err" role="alert">{t(twice ? 'ch.my.twice' : 'ch.my.few', { n: FAMILY_MIN })}</p>}
          <div className="ch-my-go">
            <button type="button" className="btn primary" onClick={play}>
              ▶ {t(saved ? 'ch.my.savePlay' : 'ch.my.alone')}
            </button>
            <button type="button" className="btn ghost" onClick={friends}>
              👥 {t('ch.my.playFriends')}
            </button>
            <small>{t('ch.my.friendsP')}</small>
          </div>
          {saved && (
            <p>
              <button type="button" className="btn ghost" onClick={remove}>
                🗑 {t('ch.my.del')}
              </button>
            </p>
          )}
        </section>
        {fam && <FamilyShare code={code} />}
      </div>
      <Colophon />
    </>
  );
}
