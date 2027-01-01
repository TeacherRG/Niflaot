import { useEffect, useMemo, useRef, useState } from 'react';
import { AllGamesLink } from './GamesList';
import { RaceLink } from './RaceLink';
import { Learned } from './Learned';
import { WinHero } from './GameWin';
import { useI18n } from '../i18n';
import { TopBar } from './TopBar';
import { Colophon } from './Colophon';
import { useMode } from '../core/mode';
import { markStudied, todayIso } from '../core/habit';
import { earn } from '../core/coins';
import { celebrate, feedback } from '../core/fx';
import { MemorySettings as Settings } from './MemorySettings';
import { FocusGame } from '../core/gameFocus';
import { Sheet } from './ui';
import { groupTiles, TilePicker } from './TilePicker';
import { keyLetter } from '../core/wordDay';
import { letterName } from '../core/letterNames';
import { useHebrewLevel } from '../core/hebrewLevel';
import { translitToken, type TrLang } from '../core/tehillimTranslit';
import { loadChapter, root } from '../core/reading';
import { useCanSayMelt, useSayMelt } from '../core/meltSpeech';
import BOOKS from '../tanakh/books.json';
import { MELT_SOURCE_LABEL, MELT_TEXTS, meltSource, meltText, type MeltSource, type MeltLang, type MeltText } from '../core/meltTexts';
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
  addMine,
  isDue,
  removeMine,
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
const PR = /^pr(\d{1,2})$/;
/** a chapter of Mishlei (`pr<chapter>`), 1–31 */
const mishleiOf = (id: string) => {
  const m = id.match(PR);
  const c = m ? Number(m[1]) : 0;
  return c >= 1 && c <= MISHLEI.length ? c : 0;
};
/** the verses of every chapter of Mishlei */
const MISHLEI = (BOOKS.books as { slug: string; verses: number[] }[]).find((b) => b.slug === 'proverbs')!.verses;
/** the verses of every chapter of Tehillim */
const PSALMS = (BOOKS.books as { slug: string; verses: number[] }[]).find((b) => b.slug === 'psalms')!.verses;
/** a chapter of Mishlei or Tehillim of a text id (`pr3`, `ps23`), 0 — neither */
const bookChapter = (id: string) => mishleiOf(id) || chapterOf(id);
/** a unit of Mishlei or Tehillim: `pr3:4` → «3:5» */
const bookRef = (unit: string) => {
  const [tid, i] = unit.split(':');
  return `${bookChapter(tid)}:${Number(i) + 1}`;
};
/** every word of the collection — the strange tiles of levels 3–5 */
const POOL = MELT_TEXTS.flatMap((x) => x.units.flatMap((u) => splitWords(u.he)));

/** a chapter of Mishlei: [Hebrew, English (JPS), ru?, de?] per verse — public/reading/mishlei/<c>.json (scripts/melt-mishlei.ts) */
const mishleiFiles = new Map<number, Promise<string[][]>>();
function loadMishlei(c: number): Promise<string[][]> {
  let p = mishleiFiles.get(c);
  if (!p) {
    p = fetch(`${root()}reading/mishlei/${c}.json`)
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.json();
      })
      .then((d: { v: string[][] }) => d.v);
    p.catch(() => mishleiFiles.delete(c));
    mishleiFiles.set(c, p);
  }
  return p;
}
/** a chapter of Tehillim: the Hebrew of «Святое чтение» and [English (JPS), ru?, de?] per verse — public/reading/tehillim-tr/<c>.json (scripts/melt-tehillim.ts) */
const psalmFiles = new Map<number, Promise<string[][]>>();
function loadPsalm(c: number): Promise<string[][]> {
  let p = psalmFiles.get(c);
  if (!p) {
    p = Promise.all([
      loadChapter(c),
      fetch(`${root()}reading/tehillim-tr/${c}.json`)
        .then((r) => (r.ok ? r.json() : { v: [] }))
        .then((d: { v: string[][] }) => d.v)
        .catch(() => [] as string[][]),
    ]).then(([he, tr]) => he.map((h, i) => [h, ...(tr[i] ?? [])]));
    p.catch(() => psalmFiles.delete(c));
    psalmFiles.set(c, p);
  }
  return p;
}
const mishleiText = (c: number, v: string[][]): MeltText => ({
  id: `pr${c}`,
  title: { ru: `Мишлей ${c}`, en: `Mishlei ${c}`, de: `Mischle ${c}` },
  ref: { ru: '', en: '', de: '' },
  // no translation of the project yet — the English of JPS (marked on the page)
  units: v.map(([he, en, ru, de], i) => ({ he, src: `Proverbs ${c}:${i + 1}`, tr: { ru: ru || en, en, de: de || en } })),
});

/** Mishlei and Tehillim — the books learned verse by verse, the same way */
const BOOK = {
  pr: { verses: MISHLEI, c: 3, v: 5, he: 'מִשְׁלֵי', h: 'ml.prH', p: 'ml.prP', mine: 'ml.prMine', verse: 'ml.prVerse', load: loadMishlei },
  ps: {
    verses: PSALMS,
    c: 23,
    v: 1,
    he: 'תְּהִלִּים',
    h: 'ml.psH',
    p: 'ml.psP',
    mine: 'ml.psMine',
    verse: 'ml.psVerse',
    load: loadPsalm,
  },
} as const;
/** первый стих после самого дальнего, что уже в коллекции или начат; ничего нет — стих по умолчанию */
function nextFree(book: 'pr' | 'ps', store: MeltStore): [number, number] {
  const b = BOOK[book];
  const seen = new Set<string>([...(store.m ?? []), ...Object.keys(store.u)]);
  let best: [number, number] | null = null;
  for (const u of seen) {
    const m = /^(pr|ps)(\d+):(\d+)$/.exec(u);
    if (!m || m[1] !== book) continue;
    const at: [number, number] = [Number(m[2]), Number(m[3]) + 1];
    if (!best || at[0] > best[0] || (at[0] === best[0] && at[1] > best[1])) best = at;
  }
  if (!best) return [b.c, b.v];
  let [c, v] = best;
  for (;;) {
    v++;
    if (v > b.verses[c - 1]) {
      if (c === b.verses.length) return best;
      c++;
      v = 1;
    }
    if (!seen.has(unitId(`${book}${c}`, v - 1))) return [c, v];
  }
}
const bookOf = (id: string) => (mishleiOf(id) ? BOOK.pr : chapterOf(id) ? BOOK.ps : null);

/** a chapter of Tehillim (verses, without a translation) or of Mishlei (with one) as a text */
function useText(id: string | undefined): MeltText | null | undefined {
  const c = id ? chapterOf(id) : 0;
  const pc = id ? mishleiOf(id) : 0;
  const [got, setGot] = useState<MeltText | null | undefined>(undefined);
  useEffect(() => {
    if (!c && !pc) return;
    setGot(undefined);
    if (pc)
      loadMishlei(pc)
        .then((v) => setGot(mishleiText(pc, v)))
        .catch(() => setGot(null));
    else
      loadPsalm(c)
        .then((v) =>
          setGot({
            id: `ps${c}`,
            title: { ru: `Теґилим ${c}`, en: `Tehillim ${c}`, de: `Tehillim ${c}` },
            ref: { ru: '', en: '', de: '' },
            // the project's translation where it is ready (chapters of the cycle), else the English of JPS (marked on the page)
            units: v.map(([he, en = '', ru, de], i) => ({ he, src: `Psalms ${c}:${i + 1}`, tr: { ru: ru || en, en, de: de || en } })),
          }),
        )
        .catch(() => setGot(null));
  }, [c, pc]);
  if (!id) return null;
  return c || pc ? got : (meltText(id) ?? null);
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

  if (!id) return <Home store={store} setStore={setStore} />;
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
  // Mishlei, Tehillim: the first verse of the collection of this chapter not learned yet
  const mineHere = bookOf(text.id) ? (opened.m ?? []).filter((u) => u.startsWith(`${text.id}:`)).map((u) => Number(u.split(':')[1])) : null;
  const first = mineHere ? (mineHere.find((i) => !learned(opened.u[unitId(text.id, i)])) ?? mineHere[0] ?? 0) : text.units.findIndex((_, i) => !learned(opened.u[unitId(text.id, i)]));
  const asked = Number(n);
  const index = asked >= 1 && asked <= text.units.length ? asked - 1 : first < 0 ? 0 : first;
  return <Game key={`${text.id}:${index}`} text={text} index={index} store={store} setStore={setStore} />;
}

function Home({ store, setStore }: { store: MeltStore; setStore: (s: MeltStore) => void }) {
  const { t, locale } = useI18n();
  const lang = locale as MeltLang;
  const today = todayIso();
  const due = dueUnits(store, today);
  const total = Object.values(store.u).filter((s) => learned(s)).length;
  const label = (unit: string) => {
    const [tid, i] = unit.split(':');
    const href = `#/melt/${tid}/${Number(i) + 1}`;
    const b = bookOf(tid);
    if (b) return { href, name: t(b.verse, { r: bookRef(unit) }) };
    const x = meltText(tid);
    const name = x?.title[lang] ?? tid;
    return { href, name: x && x.units.length > 1 ? `${name} · ${t('ml.verse', { n: Number(i) + 1 })}` : name };
  };
  return (
    <>
      <TopBar title={t('ml.title')} />
      <div className="wrap zip ml">
        <header className="tk-head">
          <AllGamesLink />
          <h1>
            {t('ml.title')}{' '}
            <span className="he" lang="he" dir="rtl">
              בְּעַל פֶּה
            </span>
          </h1>
          <RaceLink game="melt" />
        </header>

        <BookBox book="pr" store={store} setStore={setStore} />

        {(due.length > 0 || total > 0) && (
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
              <p className="zip-how">{t('ml.dueNone')}</p>
            )}
            {total > 0 && <p className="ml-total"><Learned>{t('ml.total', { n: total })}</Learned></p>}
          </section>
        )}

        <BookBox book="ps" store={store} setStore={setStore} />

        <TextsBox store={store} />

        <details className="ml-set ml-about">
          <summary>{t('ml.howH')}</summary>
          <div className="ml-set-body">
            <p>{t('ml.lead')}</p>
          </div>
        </details>
      </div>
      <Colophon />
    </>
  );
}

/** 🔊 «Послушать»: the verse said aloud (src/core/meltSpeech.ts); again — stop */
function SayButton({ id, he }: { id: string; he: string }) {
  const { t } = useI18n();
  const can = useCanSayMelt();
  const { state, toggle } = useSayMelt();
  if (!can) return null;
  return (
    <p className="ml-say-row">
      <button type="button" className={`ml-say ${state}`} onClick={() => toggle(id, he)} aria-pressed={state !== 'idle'}>
        {state === 'idle' ? `🔊 ${t('ml.say')}` : state === 'wait' ? `⏳ ${t('ml.sayWait')}` : `■ ${t('ml.sayStop')}`}
      </button>
    </p>
  );
}

/**
 * «Наизусть — известные стихи и молитвы» — the same card as Mishlei and Tehillim (владелец, 10.12.2026: «в виде свайпа, чтобы всё
 * было в одном стиле»): a list to choose, ‹ › and a swipe to the next text, the text with its translation, «▶ Начать игру».
 */
function TextsBox({ store }: { store: MeltStore }) {
  const { t, locale } = useI18n();
  const lang = locale as MeltLang;
  const doneOf = (x: MeltText) => x.units.filter((_, i) => learned(store.u[unitId(x.id, i)])).length;
  // opens on the first text not learned yet
  const [i, setI] = useState(() => Math.max(0, MELT_TEXTS.findIndex((x) => doneOf(x) < x.units.length)));
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const x = MELT_TEXTS[i];
  const done = doneOf(x);
  const all = done === x.units.length;
  const step = (d: 1 | -1) => setI((k) => Math.min(MELT_TEXTS.length - 1, Math.max(0, k + d)));
  const learnedTexts = MELT_TEXTS.filter((y) => doneOf(y) === y.units.length).length;
  return (
    <section className="ml-box ml-pr ml-tx">
      <h2>{t('ml.textsH')}</h2>
      <p className="ml-pr-lead">{t('ml.textsS', { n: MELT_TEXTS.length })}{learnedTexts > 0 && <> · <Learned>{t('ch.got', { n: learnedTexts })}</Learned></>}</p>
      <div className="ml-pick">
        <TilePicker
          label={t('ml.textPick').replace(/:$/, '')}
          icon="🫧"
          title={x.title[lang]}
          groups={groupTiles(MELT_TEXTS, meltSource, (g) => t(MELT_SOURCE_LABEL[g as MeltSource]), (y) => ({ id: String(MELT_TEXTS.indexOf(y)), title: y.title[lang], he: `${y.units[0].he.split(' ').slice(0, 3).join(' ')}…`, badge: doneOf(y) === y.units.length ? '🏆' : undefined }))}
          value={String(i)}
          onPick={(id) => setI(Number(id))}
        />
      </div>
      <div
        className="ml-pr-preview"
        onTouchStart={(e) => (swipe.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
        onTouchEnd={(e) => {
          const from = swipe.current;
          swipe.current = null;
          if (!from) return;
          const dx = e.changedTouches[0].clientX - from.x;
          const dy = e.changedTouches[0].clientY - from.y;
          if (Math.abs(dx) > 50 && Math.abs(dx) > 1.5 * Math.abs(dy)) step(dx < 0 ? 1 : -1);
        }}
      >
        <div className="ml-pr-nav">
          <button type="button" className="ml-pr-arrow" onClick={() => step(-1)} aria-label={t('ml.textPrev')} disabled={i === 0}>
            ‹
          </button>
          <span className="ml-pr-ref">
            {x.title[lang]}
            {x.gist && <small className="ml-tx-gist"> — {x.gist[lang]}</small>}
          </span>
          <button type="button" className="ml-pr-arrow" onClick={() => step(1)} aria-label={t('ml.textNext')} disabled={i === MELT_TEXTS.length - 1}>
            ›
          </button>
        </div>
        {x.units.map((u, k) => (
          <p key={k} className="ml-pr-he he" lang="he" dir="rtl">
            {splitWords(u.he).join(' ')}
          </p>
        ))}
        <SayButton id={x.id} he={x.units.map((u) => u.he).join(' ')} />
        <p className="ml-pr-tr">{x.units.map((u) => u.tr[lang]).join(' ')}</p>
        <p className="ml-tx-ref">
          {x.ref[lang]}
          {x.units.length > 1 || done ? <> · {done ? <Learned>{t('ml.learnedOf', { n: done, m: x.units.length })}</Learned> : t('ml.learnedOf', { n: done, m: x.units.length })}</> : ''}
        </p>
        <div className="ml-pr-state">
          {all && <p className="ml-pr-status done"><Learned>{t('ml.textDoneS')}</Learned></p>}
          <a className="btn primary ml-pr-play" href={`#/melt/${x.id}`}>
            ▶ {t('ml.prStart')}
          </a>
        </div>
      </div>
    </section>
  );
}

/**
 * A book learned verse by verse — Mishlei (`pr`) and Tehillim (`ps`), the same way: choose a chapter and a verse, see it,
 * «▶ Начать игру» (the verse joins «Мои стихи», `m`); the verses of this book the reader plays.
 */
function BookBox({ book, store, setStore }: { book: 'pr' | 'ps'; store: MeltStore; setStore: (s: MeltStore) => void }) {
  const { t, locale } = useI18n();
  const lang = locale as MeltLang;
  const today = todayIso();
  const b = BOOK[book];
  // открывается на следующем стихе после самого дальнего, что уже в коллекции или выучен (владелец, 10.12.2026: «этот стих я уже прошёл»)
  const [start] = useState(() => nextFree(book, store));
  const [c, setC] = useState<number>(start[0]);
  const [v, setV] = useState<number>(start[1]);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const [rows, setRows] = useState<string[][] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setRows(null);
    setFailed(false);
    b.load(c)
      .then(setRows)
      .catch(() => setFailed(true));
  }, [b, c]);
  const max = b.verses[c - 1];
  const verse = Math.min(v, max);
  const unit = unitId(`${book}${c}`, verse - 1);
  const mine = (store.m ?? []).filter((u) => bookOf(u.split(':')[0]) === b);
  const row = rows?.[verse - 1];
  const own = row ? (lang === 'ru' ? row[2] : lang === 'de' ? row[3] : row[1]) : '';
  const change = (next: MeltStore) => {
    saveMelt(next);
    setStore(next);
  };
  const href = (u: string) => `#/melt/${u.split(':')[0]}/${Number(u.split(':')[1]) + 1}`;
  /** соседний стих (через границу главы) */
  const step = (d: 1 | -1) => {
    let nc = c;
    let nv = verse + d;
    if (nv < 1) {
      if (c === 1) return;
      nc = c - 1;
      nv = b.verses[nc - 1];
    } else if (nv > max) {
      if (c === b.verses.length) return;
      nc = c + 1;
      nv = 1;
    }
    setC(nc);
    setV(nv);
  };
  const done = learned(store.u[unit]);
  return (
    <section className={`ml-box ml-pr ml-${book}`}>
      <h2>
        {t(b.h)}{' '}
        <span className="he" lang="he" dir="rtl">
          {b.he}
        </span>
      </h2>
      <p className="ml-pr-lead">{t(b.p)}</p>
      <div className="ml-pick">
        <TilePicker
          small
          label={t('ml.psPick')}
          title={c}
          groups={[{ id: 'n', dense: true, tiles: Array.from({ length: b.verses.length }, (_, k) => ({ id: String(k + 1), title: String(k + 1) })) }]}
          value={String(c)}
          onPick={(id) => setC(Number(id))}
        />
        <TilePicker
          small
          label={t('ml.prPickV')}
          title={verse}
          groups={[{ id: 'n', dense: true, tiles: Array.from({ length: max }, (_, k) => ({ id: String(k + 1), title: String(k + 1) })) }]}
          value={String(verse)}
          onPick={(id) => setV(Number(id))}
        />
      </div>
      {failed ? (
        <p className="zip-how">{t('ml.notFound')}</p>
      ) : row ? (
        <div
          className="ml-pr-preview"
          onTouchStart={(e) => (swipe.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
          onTouchEnd={(e) => {
            const from = swipe.current;
            swipe.current = null;
            if (!from) return;
            const dx = e.changedTouches[0].clientX - from.x;
            const dy = e.changedTouches[0].clientY - from.y;
            // свайп вбок: влево — следующий стих (как листать книгу), вправо — предыдущий
            if (Math.abs(dx) > 50 && Math.abs(dx) > 1.5 * Math.abs(dy)) step(dx < 0 ? 1 : -1);
          }}
        >
          <div className="ml-pr-nav">
            <button type="button" className="ml-pr-arrow" onClick={() => step(-1)} aria-label={t('ml.prPrev')} disabled={c === 1 && verse === 1}>
              ‹
            </button>
            <span className="ml-pr-ref">{t(b.verse, { r: `${c}:${verse}` })}</span>
            <button
              type="button"
              className="ml-pr-arrow"
              onClick={() => step(1)}
              aria-label={t('ml.prNext')}
              disabled={c === b.verses.length && verse === max}
            >
              ›
            </button>
          </div>
          <p className="ml-pr-he he" lang="he" dir="rtl">
            {splitWords(row[0]).join(' ')}
          </p>
          <SayButton id={`${book}${c}`} he={row[0]} />
          {row.length > 1 && (
            <p className="ml-pr-tr">
              {own || row[1]}
              {lang !== 'en' && !own && <small> {t('ml.prJps')}</small>}
            </p>
          )}
          <div className="ml-pr-state">
            {done && <p className="ml-pr-status done"><Learned>{t('ml.prDoneS')}</Learned></p>}
            <a className="btn primary ml-pr-play" href={href(unit)} onClick={() => mine.includes(unit) || change(addMine(store, unit))}>
              ▶ {t('ml.prStart')}
            </a>
          </div>
        </div>
      ) : (
        <p className="zip-how">{t('grp.loading')}</p>
      )}
      <h3 className="ml-pr-h3">{t(b.mine, { n: mine.length })}</h3>
      {mine.length ? (
        <ul className="ml-pr-list">
          {mine.map((u) => {
            const st = store.u[u];
            return (
              <li key={u}>
                <a href={href(u)} className={learned(st) ? 'done' : undefined}>
                  {isDue(st, today) ? '↻ ' : learned(st) ? '🏆 ' : ''}
                  {t(b.verse, { r: bookRef(u) })}
                  {!learned(st) && st && st[0] > 0 && <small> · {t('ml.prLevel', { n: st[0] })}</small>}
                </a>
                <button type="button" className="ml-pr-x" aria-label={t('ml.prRemove')} title={t('ml.prRemove')} onClick={() => change(removeMine(store, u))}>
                  ×
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="zip-how">{t('ml.prNone')}</p>
      )}
    </section>
  );
}

const ALEPH_BET = [...'אבגדהוזחטיכלמנסעפצקרשת'];
const ROWS = [ALEPH_BET.slice(0, 8), ALEPH_BET.slice(8, 15), ALEPH_BET.slice(15)];

function Game({ text, index, store, setStore }: { text: MeltText; index: number; store: MeltStore; setStore: (s: MeltStore) => void }) {
  const { t, locale, ui } = useI18n();
  const lang = locale as MeltLang;
  const adults = useMode() === 'adults';
  const heLevel = useHebrewLevel();
  const today = todayIso();
  const unit = unitId(text.id, index);
  const state = store.u[unit];
  const words = useMemo(() => splitWords(text.units[index].he), [text, index]);
  const [view, setViewState] = useState(() => loadView());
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
  const [rules, setRules] = useState(false);
  const [settings, setSettings] = useState(false);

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

  const filled = new Set(order.slice(0, k));
  const bk = bookOf(text.id);
  const isBook = !!bk;
  // the collection of this book (Mishlei or Tehillim)
  const mine = (store.m ?? []).filter((u) => bookOf(u.split(':')[0]) === bk);
  // Mishlei, Tehillim: the next verse of the collection not learned; elsewhere — the next verse of the text
  const nextMine = isBook ? [...mine.slice(mine.indexOf(unit) + 1), ...mine.slice(0, Math.max(0, mine.indexOf(unit)))].find((u) => u !== unit && !learned(store.u[u])) : undefined;
  const nextUnit = isBook ? -1 : text.units.findIndex((_, i) => i !== index && !learned(store.u[unitId(text.id, i)]));
  const nextHref = nextMine ? `#/melt/${nextMine.split(':')[0]}/${Number(nextMine.split(':')[1]) + 1}` : nextUnit >= 0 ? `#/melt/${text.id}/${nextUnit + 1}` : null;
  const jps = isBook && lang !== 'en' && !!tr && tr === text.units[index].tr.en;
  // a verse of Mishlei / Tehillim opened to play joins «Мои стихи» by itself (владелец, 10.12.2026: «добавить в коллекцию — лишнее»)
  useEffect(() => {
    if (!isBook || mine.includes(unit)) return;
    const next = addMine(store, unit);
    saveMelt(next);
    setStore(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unit]);
  const slot = (w: string) => {
    if (level >= LEVELS) return ' ';
    if (!letters) return firstLetter(w);
    // the first letter is the answer here — only its length (from level 4 — nothing but the length)
    return '·'.repeat(Math.min(letterCount(w), 6));
  };

  const over = !!result && (result.outcome === 'learned' || result.outcome === 'review' || result.outcome === 'practice');
  const title = bk ? t(bk.verse, { r: `${bookChapter(text.id)}:${index + 1}` }) : text.title[lang];
  if (over)
    return (
      <>
        <TopBar title={t('ml.title')} />
        <div className={`wrap zip ml ml-over${view.big ? ' ml-bigv' : ''}`}>
        <header className="tk-head">
          <p className="ml-crumb">
            <a href="#/melt">← {t('ml.all')}</a>
          </p>
          <h1>{bk ? t(bk.verse, { r: `${bookChapter(text.id)}:${index + 1}` }) : text.title[lang]}</h1>
          {text.gist && <p className="ml-gist">{text.gist[lang]}</p>}
          {text.ref[lang] && <p className="ml-ref">{text.ref[lang]}</p>}
        </header>

        {isBook ? (
          mine.includes(unit) ? (
            mine.length > 1 && (
              <nav className="ml-units" aria-label={t('ml.units')}>
                {mine.map((u) => (
                  <a key={u} href={`#/melt/${u.split(':')[0]}/${Number(u.split(':')[1]) + 1}`} aria-current={u === unit ? 'page' : undefined} className={learned(store.u[u]) ? 'done' : undefined}>
                    {learned(store.u[u]) ? '🏆' : ''}
                    {bookRef(u)}
                  </a>
                ))}
              </nav>
            )
          ) : null
        ) : text.units.length > 1 && (
          <nav className="ml-units" aria-label={t('ml.units')}>
            {text.units.map((_, i) => (
              <a key={i} href={`#/melt/${text.id}/${i + 1}`} aria-current={i === index ? 'page' : undefined} className={learned(store.u[unitId(text.id, i)]) ? 'done' : undefined}>
                {learned(store.u[unitId(text.id, i)]) ? '🏆' : ''}
                {t('ml.verse', { n: i + 1 })}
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
        {(reading || !!result) && <SayButton id={text.id} he={text.units[index].he} />}
        {tr && view.trans && (
          <p className="ml-trans">
            {tr}
            {jps && <small className="ml-jps"> {t('ml.prJps')}</small>}
          </p>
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
                <WinHero
              game="melt"
                  outcome={result.errors ? 'won' : 'perfect'}
                  title={t(result.outcome === 'learned' ? 'ml.learned' : 'ml.reviewOk')}
                  stats={[
                    { icon: '♥', label: t('win.lives'), value: Math.max(0, 3 - result.errors) },
                    ...(result.outcome !== 'practice' && result.days ? [{ icon: '📅', label: t('win.days'), value: result.days }] : []),
                  ]}
                />
                <p>{result.outcome === 'practice' ? t('ml.practiceP') : result.outcome === 'learned' ? t('ml.learnedP') : t('ml.reviewP', { n: result.days })}</p>
                {nextHref && (
                  <a className="btn primary" href={nextHref}>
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

  return (
    <>
      <TopBar title={t('ml.title')} />
      <div className={`wrap zip ml ml-play${view.big ? ' ml-bigv' : ''}`}>
        <FocusGame active />
        {/* шапка игры одной строкой — как в «Слове дня», «Четвёрках», «Лестнице» и «Цепочке» (владелец, 15.12.2026: «сделай так же редизайн Тающего стиха») */}
        <header className="wd-hd mlg-hd">
          <a className="wd-help" href="#/melt" aria-label={t('ml.all')} title={t('ml.all')}>
            ←
          </a>
          <h1 className="wd-h1 mlg-h1" title={title}>
            {title}
          </h1>
          <span className="wd-tools">
            <button type="button" className="wd-help mlg-set-btn" onClick={() => setSettings(true)} aria-label={t('ml.set')} title={t('ml.set')}>
              ⚙
            </button>
            <button type="button" className="wd-help" onClick={() => setRules(true)} aria-label={t('wd.rules')} title={t('wd.rules')}>
              ?
            </button>
          </span>
        </header>
        <ol className="ml-steps" aria-label={t('ml.levels')}>
          {[...Array(LEVELS + 1).keys()].map((l) => (
            <li key={l} aria-current={l === level ? 'step' : undefined} className={l < level || (l === level && result && result.outcome !== 'fail' && result.outcome !== 'forgot') ? 'done' : l === level ? 'now' : undefined}>
              {l === 0 ? t('ml.level0') : l}
            </li>
          ))}
        </ol>
        <div className="mlg-main">
          {text.gist && <p className="ml-gist">{text.gist[lang]}</p>}
          {text.ref[lang] && <p className="ml-ref">{text.ref[lang]}</p>}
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
        {(reading || !!result) && <SayButton id={text.id} he={text.units[index].he} />}
        {tr && view.trans && (
          <p className="ml-trans">
            {tr}
            {jps && <small className="ml-jps"> {t('ml.prJps')}</small>}
          </p>
        )}

        </div>
        {!result && (
          <p className="ml-how mlg-status">
          {level === 0 ? t('ml.readP') : letters ? t(level >= 4 ? 'ml.howLettersN' : 'ml.howLetters') : level >= LEVELS ? t('ml.hintNone') : level === 4 ? t('ml.hintFirst') : t('ml.howL')}
        </p>
        )}

        <div className="mlg-foot">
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
                <WinHero
              game="melt"
                  outcome={result.errors ? 'won' : 'perfect'}
                  title={t(result.outcome === 'learned' ? 'ml.learned' : 'ml.reviewOk')}
                  stats={[
                    { icon: '♥', label: t('win.lives'), value: Math.max(0, 3 - result.errors) },
                    ...(result.outcome !== 'practice' && result.days ? [{ icon: '📅', label: t('win.days'), value: result.days }] : []),
                  ]}
                />
                <p>{result.outcome === 'practice' ? t('ml.practiceP') : result.outcome === 'learned' ? t('ml.learnedP') : t('ml.reviewP', { n: result.days })}</p>
                {nextHref && (
                  <a className="btn primary" href={nextHref}>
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

        </div>
      </div>
      <Sheet open={rules} onClose={() => setRules(false)} title={t('wd.howtoH')} closeLabel={t('menu.close')}>
        <div className="wd-howto">
          <p>{t('ml.lead')}</p>
          <p><b>👁 {t('ml.peek')}.</b> {t('ml.peekD')}</p>
        <h3 className="mlg-units-h">{t('ml.units')}</h3>
        {isBook ? (
          mine.includes(unit) ? (
            mine.length > 1 && (
              <nav className="ml-units" aria-label={t('ml.units')}>
                {mine.map((u) => (
                  <a key={u} href={`#/melt/${u.split(':')[0]}/${Number(u.split(':')[1]) + 1}`} aria-current={u === unit ? 'page' : undefined} className={learned(store.u[u]) ? 'done' : undefined}>
                    {learned(store.u[u]) ? '🏆' : ''}
                    {bookRef(u)}
                  </a>
                ))}
              </nav>
            )
          ) : null
        ) : text.units.length > 1 && (
          <nav className="ml-units" aria-label={t('ml.units')}>
            {text.units.map((_, i) => (
              <a key={i} href={`#/melt/${text.id}/${i + 1}`} aria-current={i === index ? 'page' : undefined} className={learned(store.u[unitId(text.id, i)]) ? 'done' : undefined}>
                {learned(store.u[unitId(text.id, i)]) ? '🏆' : ''}
                {t('ml.verse', { n: i + 1 })}
              </a>
            ))}
          </nav>
        )}

        </div>
      </Sheet>
      <Sheet open={settings} onClose={() => setSettings(false)} title={t('ml.set')} closeLabel={t('menu.close')}>
        <Settings view={view} set={setView} plain />
      </Sheet>
    </>
  );
}
