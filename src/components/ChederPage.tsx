/**
 * `#/cheder` — «Весёлый паровозик — к хедеру» (владелец, 14.12.2026; меню → «Разное»): приложение для ребёнка 3 лет перед
 * Хахнасат ле-хедер. Ребёнок не читает — всё ведёт голос голубки (src/core/chederSpeech.ts): слушай — смотри — повтори — вместе —
 * вспомни сам. Главная — 4 огромные плитки: Алеф-Бет, стихи, «Повторяй за мной» (занятие дня по дням недели), «Мои звёздочки».
 * Данные и правила повторения — src/core/cheder.ts. Родителям — скрытый раздел (держать 🔒 две секунды).
 * Микрофона нет нарочно: сайт не включает распознавание речи (CLAUDE.md, «Разрешения браузера») — ребёнок говорит вслух,
 * а большая кнопка «Я повторил!» ведёт дальше; пауза и так кончается сама.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useI18n } from '../i18n';
import { TopBar } from './TopBar';
import {
  CH_LETTERS,
  CH_VERSES,
  DOVE,
  STATIONS,
  STICKERS,
  chunkId,
  dayKey,
  dayLesson,
  dayNum,
  emptyStore,
  introduce,
  isDue,
  known,
  letterId,
  letterLesson,
  lettersSeen,
  normStore,
  phraseId,
  phraseSay,
  repeatToday,
  seen,
  spokenOf,
  stickersOf,
  touch,
  verseId,
  verseLesson,
  verseSay,
  weekDone,
  weekOf,
  type ChStore,
  type L3,
  type Step,
} from '../core/cheder';
import { hasVoice, onSpeaking, say, stopCheder } from '../core/chederSpeech';
import { celebrate, feedback } from '../core/fx';
import { useHeVoice } from '../core/heSpeech';
import './chederPage.css';

const KEY = 'niflaot:cheder';
function load(): ChStore {
  try {
    return normStore(JSON.parse(localStorage.getItem(KEY) || 'null'));
  } catch {
    return emptyStore();
  }
}
function save(s: ChStore) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {}
}

type Lang = 'ru' | 'en' | 'de';
const T: Record<string, L3> = {
  title: { ru: 'Весёлый паровозик — к хедеру', en: 'The Happy Train — ready for cheder', de: 'Die fröhliche Eisenbahn — bereit für den Cheder' },
  letters: { ru: 'Буквы', en: 'Letters', de: 'Buchstaben' },
  verses: { ru: 'Стихи', en: 'Verses', de: 'Verse' },
  echo: { ru: 'Повторяй за мной', en: 'Say it after me', de: 'Sprich mir nach' },
  stars: { ru: 'Мои звёздочки', en: 'My stars', de: 'Meine Sterne' },
  repeated: { ru: 'Я повторил!', en: 'I said it!', de: 'Ich hab’s gesagt!' },
  again: { ru: 'Ещё раз', en: 'Again', de: 'Nochmal' },
  remembered: { ru: 'Я вспомнил!', en: 'I remember!', de: 'Ich weiß es!' },
  hint: { ru: 'Подскажи', en: 'Help me', de: 'Hilf mir' },
  home: { ru: 'Домой', en: 'Home', de: 'Nach Hause' },
  more: { ru: 'Ещё!', en: 'More!', de: 'Noch mehr!' },
  stop: { ru: 'Тише', en: 'Quiet', de: 'Leise' },
  full: { ru: 'На весь экран', en: 'Full screen', de: 'Vollbild' },
  parents: { ru: 'Для родителей — держите 2 секунды', en: 'For parents — hold for 2 seconds', de: 'Für Eltern — 2 Sekunden halten' },
  bakasha: { ru: 'Просьба', en: 'The request', de: 'Die Bitte' },
  newSticker: { ru: 'Новая наклейка!', en: 'A new sticker!', de: 'Ein neuer Aufkleber!' },
  station: { ru: 'Станция', en: 'Station', de: 'Bahnhof' },
  week: { ru: 'Целая неделя занятий! 🎉', en: 'A whole week of learning! 🎉', de: 'Eine ganze Woche gelernt! 🎉' },
  noVoice: {
    ru: 'На этом устройстве нет голоса иврита и нет связи с сервером озвучки — читайте слова ребёнку сами.',
    en: 'This device has no Hebrew voice and no connection to the voice server — read the words to the child yourself.',
    de: 'Dieses Gerät hat keine hebräische Stimme und keine Verbindung zum Sprachserver — lesen Sie dem Kind die Wörter selbst vor.',
  },
};

const pick = <X,>(a: readonly X[]) => a[Math.floor(Math.random() * a.length)];
const shuffle = <X,>(a: X[]) => a.map((x) => [Math.random(), x] as const).sort((p, q) => p[0] - q[0]).map((p) => p[1]);

type Screen = { k: 'home' } | { k: 'verses' } | { k: 'stars' } | { k: 'parent' } | { k: 'lesson'; steps: Step[]; from: 'letters' | 'verses' | 'echo'; vi?: number; run: number };

export function ChederPage() {
  const { locale } = useI18n();
  const lang: Lang = locale === 'en' || locale === 'de' ? locale : 'ru';
  const tr = (k: keyof typeof T) => T[k][lang];
  const [store, setStore] = useState<ChStore>(load);
  const [screen, setScreen] = useState<Screen>({ k: 'home' });
  const [dove, setDove] = useState<{ he: string; tr: L3 }>(DOVE.hello);
  const [talking, setTalking] = useState(false);
  const [full, setFull] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const heVoice = useHeVoice();
  const voice = heVoice || hasVoice();

  useEffect(() => {
    document.title = `${tr('title')} · Niflaot`;
  }, [lang]);
  useEffect(() => onSpeaking(setTalking), []);
  useEffect(() => () => stopCheder(), []);
  useEffect(() => {
    const f = () => setFull(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', f);
    return () => document.removeEventListener('fullscreenchange', f);
  }, []);

  const update = (f: (s: ChStore) => ChStore) =>
    setStore((s) => {
      const n = f(s);
      save(n);
      return n;
    });

  const toggleFull = () => {
    const el = box.current;
    if (document.fullscreenElement) return void document.exitFullscreen?.().catch(() => {});
    if (el?.requestFullscreen) el.requestFullscreen().catch(() => setFull((x) => !x));
    else setFull((x) => !x);
  };

  const today = dayNum();
  const go = (s: Screen) => {
    stopCheder();
    setScreen(s);
  };
  const start = (from: 'letters' | 'verses' | 'echo', vi?: number) => {
    const steps = from === 'letters' ? letterLesson(store, today) : from === 'verses' ? verseLesson(store, vi ?? 0, today) : dayLesson(store, today, new Date().getDay());
    go({ k: 'lesson', steps, from, vi, run: Date.now() });
  };

  return (
    <>
      {!full && <TopBar title={tr('title')} />}
      <div ref={box} className={`chd${full ? ' chd-full' : ''}`}>
        <div className="chd-cloud c1" aria-hidden="true" />
        <div className="chd-cloud c2" aria-hidden="true" />
        <header className="chd-head">
          {screen.k !== 'home' ? (
            <button type="button" className="chd-round" onClick={() => go({ k: 'home' })} aria-label={tr('home')}>
              🏠
            </button>
          ) : (
            <ParentLock label={tr('parents')} onOpen={() => go({ k: 'parent' })} />
          )}
          <button type="button" className={`chd-dove${talking ? ' talk' : ''}`} onClick={() => (talking ? stopCheder() : (setDove(DOVE.hello), say(DOVE.hello.he)))}>
            <span className="chd-dove-bird" aria-hidden="true">
              🕊️
            </span>
            <span className="chd-bubble">
              <b lang="he" dir="rtl">
                {dove.he}
              </b>
              <small>{dove.tr[lang]}</small>
            </span>
          </button>
          <span className="chd-starcount" aria-label={`${store.s} ⭐`}>
            ⭐ <b>{store.s}</b>
          </span>
          <button type="button" className="chd-round small" onClick={toggleFull} aria-label={tr('full')} title={tr('full')}>
            {full ? '✕' : '⛶'}
          </button>
        </header>
        {!voice && (screen.k === 'home' || screen.k === 'parent') && <p className="chd-novoice">{tr('noVoice')}</p>}

        {screen.k === 'home' && (
          <nav className="chd-tiles">
            <Tile color="amber" big="א ב" he="אָלֶף־בֵּית" label={tr('letters')} onClick={() => start('letters')} />
            <Tile color="green" big="📖" he="פְּסוּקִים" label={tr('verses')} onClick={() => go({ k: 'verses' })} />
            <Tile color="pink" big="🎤" he="חֲזוֹר אַחֲרַי" label={tr('echo')} onClick={() => start('echo')} />
            <Tile color="sky" big="⭐" he="הַכּוֹכָבִים שֶׁלִּי" label={tr('stars')} onClick={() => go({ k: 'stars' })} />
          </nav>
        )}

        {screen.k === 'verses' && (
          <div className="chd-verses">
            {CH_VERSES.map((v, vi) => {
              const got = v.chunks.filter((_, i) => seen(store, chunkId(v, i))).length;
              return (
                <button
                  key={v.id}
                  type="button"
                  className={`chd-vcard${v.main ? '' : ' side'}`}
                  onClick={() => {
                    setDove({ he: v.chunks[0].he, tr: v.title });
                    start('verses', vi);
                  }}
                >
                  <span className="chd-vemoji" aria-hidden="true">
                    {v.emoji}
                  </span>
                  <span className="chd-vhe" lang="he" dir="rtl">
                    {v.chunks.slice(0, 2).map((c) => c.he).join(' ')}…
                  </span>
                  <span className="chd-vstars" aria-label={`${got}/${v.chunks.length}`}>
                    {v.chunks.map((_, i) => (
                      <i key={i} className={seen(store, chunkId(v, i)) ? (known(store, chunkId(v, i)) ? 'k' : 's') : ''}>
                        ★
                      </i>
                    ))}
                  </span>
                  <small>
                    {v.main ? `${vi + 1}. ` : `${tr('bakasha')} · `}
                    {v.title[lang]}
                  </small>
                </button>
              );
            })}
          </div>
        )}

        {screen.k === 'stars' && <Achievements store={store} lang={lang} />}

        {screen.k === 'parent' && <ParentPanel store={store} lang={lang} update={update} today={today} />}

        {screen.k === 'lesson' && (
          <Lesson
            key={screen.run}
            steps={screen.steps}
            store={store}
            lang={lang}
            setDove={setDove}
            update={update}
            onHome={() => go({ k: 'home' })}
            onMore={() => start(screen.from, screen.vi)}
            today={today}
          />
        )}
      </div>
    </>
  );
}

function Tile({ color, big, he, label, onClick }: { color: string; big: string; he: string; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      className={`chd-tile ${color}`}
      onClick={() => {
        feedback('pair');
        onClick();
      }}
    >
      <span className="chd-tile-big" aria-hidden="true">
        {big}
      </span>
      <span className="chd-tile-he" lang="he" dir="rtl">
        {he}
      </span>
      <small>{label}</small>
    </button>
  );
}

/** 🔒 — держать 2 секунды: ребёнок нечаянно не откроет */
function ParentLock({ label, onOpen }: { label: string; onOpen: () => void }) {
  const [hold, setHold] = useState(false);
  const timer = useRef<number>(0);
  const down = () => {
    setHold(true);
    timer.current = window.setTimeout(() => {
      setHold(false);
      onOpen();
    }, 2000);
  };
  const up = () => {
    clearTimeout(timer.current);
    setHold(false);
  };
  return (
    <button
      type="button"
      className={`chd-round small chd-lock${hold ? ' hold' : ''}`}
      aria-label={label}
      title={label}
      onPointerDown={down}
      onPointerUp={up}
      onPointerLeave={up}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => e.key === 'Enter' && e.repeat && onOpen()}
    >
      🔒
    </button>
  );
}

/* ───────── занятие ───────── */

interface Btn {
  id: string;
  label: ReactNode;
  kind?: 'go' | 'soft' | 'opt';
}
interface Ui {
  big?: string;
  sub?: string;
  emoji?: string;
  /** кусочки стиха на экране: номер → видно ли, подсвечено ли */
  chunks?: { n: number; he: string; show: boolean; hi: boolean; done: boolean }[];
  opts?: { id: string; he: string; emoji?: string; wobble?: boolean }[];
  buttons?: Btn[];
  /** пауза на повтор: секунды */
  count?: number;
  hiBig?: boolean;
}

class Stop extends Error {}

interface Ctl {
  say: (he: string, slow?: boolean) => Promise<void>;
  dove: (d: { he: string; tr: L3 }, extra?: string) => Promise<void>;
  wait: (ms: number) => Promise<void>;
  ask: (buttons: Btn[], countdown?: number) => Promise<string>;
  ui: (u: Ui | ((u: Ui) => Ui)) => void;
}

function Lesson({
  steps,
  store,
  lang,
  setDove,
  update,
  onHome,
  onMore,
  today,
}: {
  steps: Step[];
  store: ChStore;
  lang: Lang;
  setDove: (d: { he: string; tr: L3 }) => void;
  update: (f: (s: ChStore) => ChStore) => void;
  onHome: () => void;
  onMore: () => void;
  today: number;
}) {
  const tr = (k: keyof typeof T) => T[k][lang];
  const [n, setN] = useState(0);
  const [ui, setUi] = useState<Ui>({});
  const [end, setEnd] = useState<null | { sticker: string | null; week: boolean }>(null);
  const answer = useRef<((id: string) => void) | null>(null);
  const before = useRef(stickersOf(store));
  const storeRef = useRef(store);
  storeRef.current = store;

  useEffect(() => {
    if (n >= steps.length) return;
    let alive = true;
    let tick = 0;
    const check = () => {
      if (!alive) throw new Stop();
    };
    const c: Ctl = {
      say: async (he, slow) => {
        check();
        await say(he, slow);
        check();
      },
      dove: async (d, extra) => {
        check();
        setDove({ he: extra ? `${d.he} ${extra}` : d.he, tr: d.tr });
        await c.say(extra ? `${d.he} ${extra}` : d.he);
      },
      wait: (ms) =>
        new Promise<void>((res, rej) => {
          window.setTimeout(() => (alive ? res() : rej(new Stop())), ms);
        }),
      ask: (buttons, countdown) =>
        new Promise<string>((res, rej) => {
          if (!alive) return rej(new Stop());
          setUi((u) => ({ ...u, buttons, count: countdown }));
          let left = countdown ?? 0;
          if (countdown)
            tick = window.setInterval(() => {
              left--;
              setUi((u) => ({ ...u, count: Math.max(0, left) }));
              if (left <= 0) answer.current?.('timeout');
            }, 1000);
          answer.current = (id) => {
            clearInterval(tick);
            answer.current = null;
            setUi((u) => ({ ...u, buttons: undefined, count: undefined }));
            if (alive) res(id);
            else rej(new Stop());
          };
        }),
      ui: (u) => {
        check();
        setUi(typeof u === 'function' ? u : () => u);
      },
    };
    runStep(steps[n], c, storeRef.current, lang, today, update)
      .then(() => alive && setN((x) => x + 1))
      .catch(() => {});
    return () => {
      alive = false;
      clearInterval(tick);
      answer.current?.('stop');
      stopCheder();
    };
  }, [n]);

  const ended = useRef(false);
  useEffect(() => {
    if (n < steps.length || ended.current) return;
    ended.current = true;
    // конец занятия: звёздочка, наклейка, неделя
    const s = storeRef.current;
    const k = dayKey(today);
    let x: ChStore = { ...s, s: s.s + 1, d: { ...s.d, [k]: (s.d[k] ?? 0) + 1 } };
    const w = weekOf(today);
    const week = weekDone(x, today) && !x.wk.includes(w);
    if (week) x = { ...x, wk: [...x.wk, w].slice(-30) };
    update(() => x);
    const got = stickersOf(x);
    const sticker = got > before.current ? STICKERS[(got - 1) % STICKERS.length] : null;
    setEnd({ sticker, week });
    celebrate(week ? 'grand' : 'big');
    feedback('finish');
    setDove(DOVE.star);
    say(DOVE.star.he).then(() => {
      if (!ended.current) return;
      setDove(DOVE.rest);
      return say(DOVE.rest.he);
    });
  }, [n]);

  const progress = Math.min(1, n / steps.length);
  return (
    <section className="chd-lesson">
      <div className="chd-track" aria-hidden="true">
        <span className="chd-gift">🎁</span>
        <span className="chd-train" style={{ insetInlineStart: `calc(${progress * 86}% )` }}>
          🚂
        </span>
        <span className="chd-rail" />
      </div>
      {end ? (
        <div className="chd-end">
          <div className="chd-end-star">⭐</div>
          {end.sticker && (
            <p className="chd-end-sticker">
              <span>{end.sticker}</span>
              {tr('newSticker')}
            </p>
          )}
          {end.week && <p className="chd-end-week">{tr('week')}</p>}
          <div className="chd-end-btns">
            <button type="button" className="chd-btn soft" onClick={onHome}>
              🏠 {tr('home')}
            </button>
            <button type="button" className="chd-btn go" onClick={onMore}>
              ▶ {tr('more')}
            </button>
          </div>
        </div>
      ) : (
        <Stage ui={ui} onAnswer={(id) => answer.current?.(id)} />
      )}
    </section>
  );
}

function Stage({ ui, onAnswer }: { ui: Ui; onAnswer: (id: string) => void }) {
  return (
    <div className="chd-stage">
      {ui.emoji && (
        <div className="chd-emoji" aria-hidden="true">
          {ui.emoji}
        </div>
      )}
      {ui.big && (
        <div className={`chd-big${ui.hiBig ? ' hi' : ''}`} lang="he" dir="rtl">
          {ui.big}
        </div>
      )}
      {ui.chunks && (
        <div className="chd-chunks" lang="he" dir="rtl">
          {ui.chunks.map((c, i) => (
            <span key={i} className={`chd-chunk${c.hi ? ' hi' : ''}${c.done ? ' done' : ''}${c.show ? '' : ' hidden'}`}>
              {c.show ? c.he : '⭐'}
            </span>
          ))}
        </div>
      )}
      {ui.sub && <div className="chd-sub">{ui.sub}</div>}
      {ui.opts && (
        <div className="chd-opts">
          {ui.opts.map((o) => (
            <button key={o.id} type="button" className={`chd-opt${o.wobble ? ' wobble' : ''}`} onClick={() => onAnswer(o.id)} disabled={!ui.buttons}>
              <span lang="he" dir="rtl">
                {o.he}
              </span>
              {o.emoji && <small aria-hidden="true">{o.emoji}</small>}
            </button>
          ))}
        </div>
      )}
      {ui.buttons && ui.buttons.length > 0 && (
        <div className="chd-btns">
          {ui.buttons.map((b) => (
            <button key={b.id} type="button" className={`chd-btn ${b.kind ?? 'go'}`} onClick={() => onAnswer(b.id)}>
              {b.label}
              {b.kind !== 'soft' && ui.count !== undefined && ui.count > 0 && (
                <span className="chd-count" aria-hidden="true">
                  {ui.count}
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ───────── сценарии шагов ───────── */

async function runStep(step: Step, c: Ctl, store: ChStore, lang: Lang, today: number, update: (f: (s: ChStore) => ChStore) => void) {
  const tr = (k: keyof typeof T) => T[k][lang];
  const pause = store.o.pause;
  const praise = async () => {
    feedback('right');
    await c.dove(pick(DOVE.praise));
  };
  const repeatBtns: Btn[] = [
    { id: 'ok', label: <>🎤 {tr('repeated')}</>, kind: 'go' },
    { id: 'again', label: <>🔊 {tr('again')}</>, kind: 'soft' },
  ];
  const recallBtns: Btn[] = [
    { id: 'ok', label: <>✓ {tr('remembered')}</>, kind: 'go' },
    { id: 'hint', label: <>💡 {tr('hint')}</>, kind: 'soft' },
  ];
  /** «теперь ты»: пауза на повтор; «ещё раз» — голубка повторяет */
  const yourTurn = async (text: string, slow: boolean, hi: (on: boolean) => void, secs: number = pause) => {
    await c.dove(DOVE.you);
    for (let k = 0; k < 4; k++) {
      const a = await c.ask(repeatBtns, secs);
      if (a !== 'again') return;
      hi(true);
      await c.say(text, slow);
      hi(false);
    }
  };

  if (step.k === 'letterNew') {
    const l = CH_LETTERS[step.i];
    c.ui({ big: l.he, emoji: l.emoji, sub: `${l.name} · ${l.word}` });
    await c.dove(DOVE.letter, l.name);
    c.ui((u) => ({ ...u, hiBig: true }));
    await c.say(l.name, true);
    await c.wait(300);
    await c.say(l.word);
    c.ui((u) => ({ ...u, hiBig: false }));
    await yourTurn(l.name, true, (on) => c.ui((u) => ({ ...u, hiBig: on })));
    await praise();
    update((s) => introduce(s, letterId(step.i), today));
    return;
  }

  if (step.k === 'letterGame') {
    const l = CH_LETTERS[step.i];
    const pool = CH_LETTERS.map((_, i) => i).filter((i) => i !== step.i && CH_LETTERS[i].he !== l.he);
    const seenPool = pool.filter((i) => seen(store, letterId(i)));
    const others = shuffle(seenPool.length >= 2 ? seenPool : pool).slice(0, 2);
    const opts = shuffle([step.i, ...others]);
    const kind = (['where', 'same', 'starts'] as const)[(step.i + store.s) % 3];
    const optUi = (wob?: number) => opts.map((i) => ({ id: String(i), he: CH_LETTERS[i].he, wobble: i === wob }));
    const question = async () => {
      if (kind === 'where') {
        c.ui({ opts: optUi(), emoji: '👂' });
        await c.dove(DOVE.where, `${l.name}?`);
      } else if (kind === 'same') {
        c.ui({ opts: optUi(), big: l.he });
        await c.dove(DOVE.same);
      } else {
        c.ui({ opts: optUi(), emoji: l.emoji });
        await c.dove(DOVE.starts, `${l.word}?`);
      }
    };
    await question();
    let wrong = 0;
    for (;;) {
      const a = await c.ask([]);
      if (a === 'stop' || a === 'timeout') return;
      const i = Number(a);
      if (i === step.i) {
        c.ui((u) => ({ ...u, opts: u.opts?.filter((o) => o.id === a), big: l.he, emoji: l.emoji }));
        await praise();
        await c.say(l.name);
        break;
      }
      wrong++;
      feedback('wrong');
      c.ui((u) => ({ ...u, opts: optUi(i) }));
      await c.dove(DOVE.thisIs, `${CH_LETTERS[i].name}.`);
      await c.dove(DOVE.again);
      if (wrong >= 2) {
        // мягко: показать правильную
        c.ui((u) => ({ ...u, opts: u.opts?.filter((o) => o.id === String(step.i)) }));
        await c.say(l.name);
        continue;
      }
      await question();
    }
    update((s) => (seen(s, letterId(step.i)) ? touch(s, letterId(step.i), wrong === 0 ? true : wrong === 1 ? 'hint' : false, today) : introduce(s, letterId(step.i), today)));
    return;
  }

  const v = CH_VERSES[step.v];
  const view = (show: (i: number) => boolean, hi: (i: number) => boolean = () => false, only?: [number, number]) =>
    v.chunks
      .map((ch, i) => ({ n: i, he: ch.he, show: show(i), hi: hi(i), done: false }))
      .filter((x) => !only || (x.n >= only[0] && x.n <= only[1]));
  /** голубка читает кусочки по одному, кусочек светится */
  const readChunks = async (a: number, b: number, slow = false) => {
    for (let i = a; i <= b; i++) {
      c.ui((u) => ({ ...u, chunks: u.chunks?.map((x) => ({ ...x, hi: x.n === i })) }));
      await c.say(spokenOf(v.chunks[i]), slow);
    }
    c.ui((u) => ({ ...u, chunks: u.chunks?.map((x) => ({ ...x, hi: false })) }));
  };

  if (step.k === 'chunk') {
    const ch = v.chunks[step.i];
    const text = spokenOf(ch);
    const id = chunkId(v, step.i);
    const hi = (on: boolean) => c.ui((u) => ({ ...u, hiBig: on }));
    if (step.mode === 'recall') {
      if (step.i > 0) {
        const prev = v.chunks[step.i - 1];
        c.ui({ big: prev.he, sub: '…' });
        await c.say(spokenOf(prev));
        c.ui({ big: '⭐', sub: '' });
        await c.dove(DOVE.whatNext);
      } else {
        c.ui({ big: ch.he, sub: ch.tr[lang] });
        await c.dove(DOVE.remember);
      }
      const a = await c.ask(recallBtns);
      c.ui({ big: ch.he, sub: ch.tr[lang], hiBig: true });
      await c.say(text);
      hi(false);
      if (a === 'ok') await praise();
      update((s) => touch(s, id, a === 'ok' ? true : 'hint', today));
      return;
    }
    // новое и «эхо»: слушаем — смотрим — повторяем (— вместе — вспоминаем)
    c.ui({ big: ch.he, sub: ch.tr[lang] });
    await c.dove(DOVE.listen);
    hi(true);
    await c.say(text, true);
    hi(false);
    await yourTurn(text, true, hi);
    if (step.mode === 'new') {
      await c.dove(DOVE.together);
      await c.wait(250);
      hi(true);
      await c.say(text, true);
      hi(false);
      await c.wait(pause * 400);
    }
    await c.dove(DOVE.remember);
    const a = await c.ask(recallBtns);
    if (a === 'hint') {
      hi(true);
      await c.say(text);
      hi(false);
    }
    await praise();
    update((s) => (step.mode === 'new' ? introduce(s, id, today) : touch(s, id, a === 'ok' ? true : 'hint', today)));
    return;
  }

  if (step.k === 'phrase') {
    const [a, b] = v.phrases[step.i];
    const id = phraseId(v, step.i);
    if (step.mode === 'new') {
      c.ui({ chunks: view(() => true, undefined, [a, b]) });
      await c.dove(DOVE.listen);
      await readChunks(a, b, true);
      await yourTurn(phraseSay(v, step.i), false, (on) => c.ui((u) => ({ ...u, chunks: u.chunks?.map((x) => ({ ...x, hi: on })) })), pause + 2);
      await c.dove(DOVE.together);
      await readChunks(a, b);
      await c.wait(pause * 500);
    }
    // вспомни сам: виден первый кусочек
    c.ui({ chunks: view((i) => i === a, undefined, [a, b]) });
    await c.dove(DOVE.self);
    await c.say(spokenOf(v.chunks[a]));
    const ans = await c.ask(recallBtns);
    c.ui({ chunks: view(() => true, undefined, [a, b]) });
    await readChunks(a, b);
    if (ans === 'ok') await praise();
    update((s) => {
      let x = step.mode === 'new' ? introduce(s, id, today) : touch(s, id, ans === 'ok' ? true : 'hint', today);
      for (let i = a; i <= b; i++) if (ans === 'ok' && x.m[chunkId(v, i)]) x = touch(x, chunkId(v, i), true, today);
      return x;
    });
    return;
  }

  // весь стих
  const id = verseId(v);
  const last = v.chunks.length - 1;
  if (step.mode !== 'self') {
    c.ui({ chunks: view(() => true) });
    await c.dove(DOVE.whole);
    await readChunks(0, last, step.mode === 'new');
    await yourTurn(verseSay(v), false, (on) => c.ui((u) => ({ ...u, chunks: u.chunks?.map((x) => ({ ...x, hi: on })) })), pause + 4);
    await c.dove(DOVE.together);
    await readChunks(0, last);
    await c.wait(pause * 500);
  }
  if (step.mode === 'echo') {
    await praise();
    update((s) => ({ ...touch(s, id, true, today), st: s.st + 1 }));
    return;
  }
  // «расскажи сам»: кусочек за кусочком; не вспомнил — голубка подсказывает
  const hints: boolean[] = [];
  const shown = new Set<number>([0]);
  c.ui({ chunks: view((i) => shown.has(i)) });
  await c.dove(DOVE.self);
  await c.say(spokenOf(v.chunks[0]));
  hints.push(false);
  for (let i = 1; i <= last; i++) {
    c.ui({ chunks: view((j) => shown.has(j), (j) => j === i) });
    const a = await c.ask(recallBtns);
    hints.push(a !== 'ok');
    shown.add(i);
    c.ui({ chunks: view((j) => shown.has(j), (j) => j === i) });
    await c.say(spokenOf(v.chunks[i]));
  }
  c.ui({ chunks: view(() => true) });
  await praise();
  const misses = hints.filter(Boolean).length;
  update((s) => {
    let x = seen(s, id) ? touch(s, id, misses === 0 ? true : misses <= 2 ? 'hint' : false, today) : introduce(s, id, today);
    hints.forEach((h, i) => {
      if (x.m[chunkId(v, i)]) x = touch(x, chunkId(v, i), h ? false : true, today);
    });
    return { ...x, st: x.st + 1 };
  });
}

/* ───────── «Мои звёздочки» ───────── */

function Achievements({ store, lang }: { store: ChStore; lang: Lang }) {
  const tr = (k: keyof typeof T) => T[k][lang];
  const got = stickersOf(store);
  const station = store.st % (STATIONS + 1);
  return (
    <div className="chd-ach">
      <div className="chd-ach-stars">
        <span>⭐</span>
        <b>{store.s}</b>
      </div>
      <div className="chd-ach-line" aria-label={`${tr('station')} ${station}`}>
        {Array.from({ length: STATIONS }, (_, i) => (
          <span key={i} className={i < station ? 'on' : ''}>
            {i < station ? '🏁' : '🚉'}
          </span>
        ))}
        <span className="chd-ach-train" style={{ insetInlineStart: `${(station / STATIONS) * 92}%` }}>
          🚂
        </span>
      </div>
      <div className="chd-ach-stickers">
        {STICKERS.map((x, i) => (
          <span key={i} className={i < got ? 'on' : ''}>
            {i < got ? x : '❓'}
          </span>
        ))}
      </div>
      <div className="chd-ach-letters" lang="he" dir="rtl">
        {CH_LETTERS.map((l, i) => (
          <span key={l.he} className={seen(store, letterId(i)) ? (known(store, letterId(i)) ? 'k' : 's') : ''}>
            {l.he}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ───────── родителям ───────── */

const P: Record<string, L3> = {
  h: { ru: 'Для родителей', en: 'For parents', de: 'Für Eltern' },
  how: {
    ru: 'Занятие — 3–5 минут, одна новая вещь за раз. Голубка ведёт: слушаем → смотрим (слово светится) → «теперь ты» (пауза на повтор) → вместе → «а ты помнишь?» (вспомнить без подсказки). Выученное возвращается само: на следующий день, через 3 дня, через неделю, потом раз в неделю; забытое — на шаг назад, не с начала. Ошибок и проигрышей нет — только похвала.',
    en: 'A lesson takes 3–5 minutes, one new thing at a time. The dove leads: listen → look (the word lights up) → «your turn» (a pause to repeat) → together → «do you remember?» (recall without a hint). Learned items come back by themselves: the next day, after 3 days, after a week, then weekly; a forgotten one goes one step back, not to the start. No mistakes and no losing — only praise.',
    de: 'Eine Lektion dauert 3–5 Minuten, immer nur eine neue Sache. Die Taube führt: hören → sehen (das Wort leuchtet) → «jetzt du» (Pause zum Nachsprechen) → zusammen → «weißt du es noch?» (ohne Hilfe erinnern). Gelerntes kommt von selbst wieder: am nächsten Tag, nach 3 Tagen, nach einer Woche, dann wöchentlich; Vergessenes geht einen Schritt zurück, nicht an den Anfang. Keine Fehler, kein Verlieren — nur Lob.',
  },
  week: {
    ru: '«Повторяй за мной» — занятие дня: вс — праздничное повторение всего выученного; пн–вт — эхо; ср — фразы; чт — весь стих и трудные слова; пт — «расскажи сам» с подсказками. Пять дней занятий за неделю — праздник.',
    en: '«Say it after me» is the lesson of the day: Sun — a festive review of all that is learned; Mon–Tue — echo; Wed — phrases; Thu — the whole verse and the hard words; Fri — «say it yourself» with hints. Five days of learning in a week — a celebration.',
    de: '«Sprich mir nach» ist die Lektion des Tages: So — festliche Wiederholung von allem Gelernten; Mo–Di — Echo; Mi — Sätze; Do — der ganze Vers und schwierige Wörter; Fr — «sag es allein» mit Hilfen. Fünf Lerntage in einer Woche — ein Fest.',
  },
  mic: {
    ru: 'Микрофона нет нарочно: распознавание речи путает нечёткую речь малыша. Ребёнок говорит вслух, а большая кнопка «Я повторил!» (или сама пауза) ведёт дальше.',
    en: 'There is no microphone on purpose: speech recognition mistakes a toddler’s unclear speech. The child speaks aloud, and the big «I said it!» button (or the pause itself) moves on.',
    de: 'Ein Mikrofon gibt es absichtlich nicht: Spracherkennung versteht die undeutliche Sprache eines Kleinkinds falsch. Das Kind spricht laut, und der große Knopf «Ich hab’s gesagt!» (oder die Pause selbst) geht weiter.',
  },
  ceremony: {
    ru: 'На церемонии Хахнасат ле-хедер читают «Тора цива лану Моше» (Дварим 33:4), просьбу «Тора теґе эмунати…» и первый стих Ваикра. Просьба — не третий стих: она отдельной карточкой. Имя Всевышнего голос произносит «Ашем», как при учёбе. Тексты сверены с Ленинградским кодексом; раввином не проверено.',
    en: 'At the Hachnasat le-Cheder ceremony one reads «Torah tzivah lanu Moshe» (Devarim 33:4), the request «Torah tehei emunati…» and the first verse of Vayikra. The request is not a third verse: it has its own card. The voice says the Name of G-d as «Hashem», as in learning. The texts are checked against the Leningrad Codex; not checked by a rabbi.',
    de: 'Bei der Zeremonie Hachnasat le-Cheder liest man «Tora ziwa lanu Mosche» (Dewarim 33,4), die Bitte «Tora tehe emunati…» und den ersten Vers von Wajikra. Die Bitte ist kein dritter Vers: Sie hat eine eigene Karte. Die Stimme sagt den Namen G-ttes als «Haschem», wie beim Lernen. Die Texte sind mit dem Codex Leningradensis verglichen; von einem Rabbiner nicht geprüft.',
  },
  settings: { ru: 'Настройки', en: 'Settings', de: 'Einstellungen' },
  newN: { ru: 'Новых букв за занятие', en: 'New letters per lesson', de: 'Neue Buchstaben pro Lektion' },
  pause: { ru: 'Пауза на повтор', en: 'Pause to repeat', de: 'Pause zum Nachsprechen' },
  sec: { ru: 'с', en: 's', de: 's' },
  lettersH: { ru: 'Буквы', en: 'Letters', de: 'Buchstaben' },
  legend: { ru: 'светло — ещё нет · жёлтое — учит · зелёное — помнит', en: 'pale — not yet · yellow — learning · green — remembers', de: 'blass — noch nicht · gelb — lernt · grün — kann es' },
  versesH: { ru: 'Стихи', en: 'Verses', de: 'Verse' },
  whole: { ru: 'весь стих', en: 'whole verse', de: 'ganzer Vers' },
  phrase: { ru: 'фраза', en: 'phrase', de: 'Satz' },
  next: { ru: 'повтор', en: 'review', de: 'Wiederholung' },
  todayRev: { ru: 'сегодня', en: 'today', de: 'heute' },
  notYet: { ru: 'ещё не начат', en: 'not started', de: 'nicht begonnen' },
  repeat: { ru: 'Повторить сегодня', en: 'Review today', de: 'Heute wiederholen' },
  repeated: { ru: '✓ Поставлено на сегодня', en: '✓ Set for today', de: '✓ Für heute gesetzt' },
  due: { ru: 'Пора повторить', en: 'Due for review', de: 'Zu wiederholen' },
  dueNone: { ru: 'Сегодня повторять нечего.', en: 'Nothing to review today.', de: 'Heute gibt es nichts zu wiederholen.' },
  hist: { ru: 'Занятия за 14 дней', en: 'Lessons in 14 days', de: 'Lektionen in 14 Tagen' },
  last: { ru: 'Последнее занятие', en: 'Last lesson', de: 'Letzte Lektion' },
  never: { ru: 'ещё не было', en: 'none yet', de: 'noch keine' },
  reset: { ru: 'Начать всё сначала', en: 'Start over', de: 'Von vorn beginnen' },
  resetQ: { ru: 'Стереть весь прогресс ребёнка на этом устройстве?', en: 'Erase all of the child’s progress on this device?', de: 'Den ganzen Fortschritt des Kindes auf diesem Gerät löschen?' },
  device: {
    ru: 'Прогресс хранится только на этом устройстве.',
    en: 'The progress is kept on this device only.',
    de: 'Der Fortschritt wird nur auf diesem Gerät gespeichert.',
  },
};

function ParentPanel({ store, lang, update, today }: { store: ChStore; lang: Lang; update: (f: (s: ChStore) => ChStore) => void; today: number }) {
  const p = (k: keyof typeof P) => P[k][lang];
  const [marked, setMarked] = useState<string[]>([]);
  const fmt = (n: number) => new Date(n * 86400000).toLocaleDateString(lang === 'ru' ? 'ru-RU' : lang === 'de' ? 'de-DE' : 'en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  const when = (id: string) => {
    const r = store.m[id];
    if (!r) return p('notYet');
    return r[1] <= today ? p('todayRev') : fmt(r[1]);
  };
  const stateOf = (id: string) => (seen(store, id) ? (known(store, id) ? 'k' : 's') : '');
  const due = Object.keys(store.m).filter((k) => isDue(store, k, today));
  const label = (id: string) => {
    const [k, vid, n] = id.split(':');
    if (k === 'l') return vid;
    const v = CH_VERSES.find((x) => x.id === vid)!;
    if (k === 'c') return v.chunks[Number(n)].he;
    if (k === 'p') return v.phrases[Number(n)].map((i) => v.chunks[i].he).join(' … ');
    return `${v.title[lang]} (${p('whole')})`;
  };
  const days = Array.from({ length: 14 }, (_, i) => today - 13 + i);
  const lastDay = Object.keys(store.d).filter((k) => store.d[k]).sort().pop();
  return (
    <div className="chd-parent">
      <h2>{p('h')}</h2>
      <p>{p('how')}</p>
      <p>{p('week')}</p>
      <p className="chd-note">{p('mic')}</p>
      <p className="chd-note">{p('ceremony')}</p>

      <h3>{p('settings')}</h3>
      <div className="chd-set">
        <span>{p('newN')}</span>
        {([1, 2] as const).map((n) => (
          <button key={n} type="button" className={store.o.n === n ? 'on' : ''} onClick={() => update((s) => ({ ...s, o: { ...s.o, n } }))}>
            {n}
          </button>
        ))}
      </div>
      <div className="chd-set">
        <span>{p('pause')}</span>
        {([3, 5] as const).map((n) => (
          <button key={n} type="button" className={store.o.pause === n ? 'on' : ''} onClick={() => update((s) => ({ ...s, o: { ...s.o, pause: n } }))}>
            {n} {p('sec')}
          </button>
        ))}
      </div>

      <h3>{p('lettersH')}</h3>
      <p className="chd-note">{p('legend')}</p>
      <div className="chd-pletters" lang="he" dir="rtl">
        {CH_LETTERS.map((l, i) => (
          <span key={l.he} className={stateOf(letterId(i))} title={`${l.name} — ${p('next')}: ${when(letterId(i))}`}>
            {l.he}
          </span>
        ))}
      </div>

      <h3>{p('versesH')}</h3>
      {CH_VERSES.map((v) => (
        <div key={v.id} className="chd-pverse">
          <div className="chd-pverse-h">
            <b>
              {v.emoji} {v.title[lang]}
            </b>
            <small>{v.ref[lang]}</small>
          </div>
          <p className="chd-pverse-he" lang="he" dir="rtl">
            {v.full}
          </p>
          <p className="chd-note">{v.meaning[lang]}</p>
          <ul>
            {v.chunks.map((ch, i) => (
              <li key={i} className={stateOf(chunkId(v, i))}>
                <span lang="he" dir="rtl">
                  {ch.he}
                </span>{' '}
                — {ch.tr[lang]} · <small>{when(chunkId(v, i))}</small>
              </li>
            ))}
            {v.phrases.map((_, i) => (
              <li key={`p${i}`} className={stateOf(phraseId(v, i))}>
                {p('phrase')} {i + 1} · <small>{when(phraseId(v, i))}</small>
              </li>
            ))}
            <li className={stateOf(verseId(v))}>
              {p('whole')} · <small>{when(verseId(v))}</small>
            </li>
          </ul>
          <button
            type="button"
            className="chd-pbtn"
            onClick={() => {
              update((s) => repeatToday(s, v.id, today));
              setMarked((m) => [...m, v.id]);
            }}
          >
            {marked.includes(v.id) ? p('repeated') : p('repeat')}
          </button>
        </div>
      ))}

      <h3>{p('due')}</h3>
      {due.length ? (
        <ul className="chd-due">
          {due.map((id) => (
            <li key={id} lang={id[0] === 'v' ? undefined : 'he'}>
              {label(id)}
            </li>
          ))}
        </ul>
      ) : (
        <p>{p('dueNone')}</p>
      )}

      <h3>{p('hist')}</h3>
      <div className="chd-hist">
        {days.map((d) => (
          <span key={d} title={fmt(d)} className={store.d[dayKey(d)] ? 'on' : ''}>
            {store.d[dayKey(d)] ?? ''}
          </span>
        ))}
      </div>
      <p>
        {p('last')}: {lastDay ? fmt(new Date(`${lastDay}T00:00:00Z`).getTime() / 86400000) : p('never')} · ⭐ {store.s} · {lettersSeen(store)}/{CH_LETTERS.length}
      </p>
      <p className="chd-note">{p('device')}</p>
      <button
        type="button"
        className="chd-pbtn danger"
        onClick={() => {
          if (confirm(p('resetQ'))) update(() => emptyStore());
        }}
      >
        {p('reset')}
      </button>
    </div>
  );
}
