/**
 * `#/cheder` — «Весёлый паровозик — едем в хедер» (владелец, 14.12.2026; меню → «Разное»): приложение для ребёнка 3 лет перед
 * Хахнасат ле-хедер. Ребёнок не читает — всё ведёт голос голубки (src/core/chederSpeech.ts): подсказки — на языке сайта (как озвучка
 * Пророков и Писаний), иврит — записями, как в «Святом языке». Слушай — смотри — повтори — вместе — вспомни сам.
 * **Всё — на одном экране, без прокрутки** (владелец, 14.12.2026: «критично важно для ребёнка»): страница — колонка высотой с экран,
 * размеры — от высоты экрана (container queries); нижней панели сайта здесь нет. Дизайн — по docs/DESIGN-CODE.md: одна главная кнопка
 * (`.btn`), вторая — `.btn.ghost`, состояние — не только цветом, без постоянного движения.
 * Главная — 4 огромные плитки: Алеф-Бет, стихи, «Повторяй за мной» (занятие дня по дням недели), «Мои звёздочки».
 * Данные и правила повторения — src/core/cheder.ts. Родителям — скрытый раздел (держать 🔒 две секунды).
 * Микрофона нет нарочно: сайт не включает распознавание речи (CLAUDE.md, «Разрешения браузера») — ребёнок говорит вслух,
 * а большая кнопка «Я повторил!» ведёт дальше; пауза и так кончается сама.
 */
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type PointerEvent as RPointerEvent } from 'react';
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
  markPainted,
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
  type Line,
  type Step,
  memoFile,
} from '../core/cheder';
import { hasVoice, onSpeaking, say, setPron, stopCheder } from '../core/chederSpeech';
import { celebrate, feedback } from '../core/fx';
import { useHeVoice } from '../core/heSpeech';
import { ChederAbc } from './ChederAbc';
import './chederPage.css';
import { PaintLetter } from './ChederPaint';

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
  title: {
    ru: 'Весёлый паровозик — едем в хедер',
    en: 'The Happy Train — Off to Cheder',
    de: 'Die fröhliche Eisenbahn — Ab in den Cheder',
  },
  letters: { ru: 'Буквы', en: 'Letters', de: 'Buchstaben' },
  painted: { ru: 'Готово!', en: 'Done!', de: 'Fertig!' },
  paintBtn: { ru: 'Разукрасить', en: 'Colour it', de: 'Ausmalen' },
  paintIt: { ru: 'Разукрась букву пальчиком', en: 'Colour the letter with your finger', de: 'Mal den Buchstaben mit dem Finger an' },
  downloads: { ru: 'Загрузки для родителей', en: 'Downloads for parents', de: 'Downloads für Eltern' },
  dlMemo: { ru: 'Памятка «Ахнасат ле-хедер»', en: 'Leaflet «Hachnasat le-Cheder»', de: 'Merkblatt «Hachnasat le-Cheder»' },
  dlMemoP: {
    ru: 'Когда и как подготовиться, что взять с собой, как проходит церемония — на одном листе (на русском).',
    en: 'When and how to prepare, what to bring, how the ceremony goes — on one page (in Russian).',
    de: 'Wann und wie vorbereiten, was mitbringen, wie die Zeremonie abläuft — auf einem Blatt (auf Russisch).',
  },
  dlTanya: { ru: 'Титульный лист Тании — в цвете', en: 'The Tanya title page — in colour', de: 'Titelblatt des Tanja — in Farbe' },
  dlTanyaP: {
    ru: 'Каждая буква своим цветом — повесить на стену или взять в хедер.',
    en: 'Every letter in its own colour — for the wall or to take to cheder.',
    de: 'Jeder Buchstabe in seiner Farbe — für die Wand oder für den Cheder.',
  },
  dlAbc: { ru: 'Алеф-бет и огласовки — в цвете', en: 'Alef-bet and vowel signs — in colour', de: 'Alef-Bet und Vokalzeichen — in Farbe' },
  dlAbcP: {
    ru: 'Все буквы, конечные и 12 огласовок — таблица на лист A4.',
    en: 'All the letters, the final forms and 12 vowel signs — a table on an A4 page.',
    de: 'Alle Buchstaben, Endformen und 12 Vokalzeichen — eine Tabelle auf A4.',
  },
  download: { ru: '⬇ Скачать', en: '⬇ Download', de: '⬇ Herunterladen' },
  printIt: { ru: '🖨 Распечатать / PDF', en: '🖨 Print / PDF', de: '🖨 Drucken / PDF' },
  verses: { ru: 'Стихи', en: 'Verses', de: 'Verse' },
  echo: {
    ru: 'Повторяй за мной',
    en: 'Say it after me',
    de: 'Sprich mir nach',
  },
  stars: { ru: 'Мои звёздочки', en: 'My stars', de: 'Meine Sterne' },
  repeated: { ru: 'Я повторил!', en: 'I said it!', de: 'Ich hab’s gesagt!' },
  again: { ru: 'Ещё раз', en: 'Again', de: 'Nochmal' },
  remembered: { ru: 'Я вспомнил!', en: 'I remember!', de: 'Ich weiß es!' },
  hint: { ru: 'Подскажи', en: 'Help me', de: 'Hilf mir' },
  home: { ru: 'Домой', en: 'Home', de: 'Nach Hause' },
  back: { ru: 'К плиткам', en: 'Back to the tiles', de: 'Zurück' },
  more: { ru: 'Ещё!', en: 'More!', de: 'Noch mehr!' },
  full: { ru: 'На весь экран', en: 'Full screen', de: 'Vollbild' },
  parents: {
    ru: 'Для родителей — держите 2 секунды',
    en: 'For parents — hold for 2 seconds',
    de: 'Für Eltern — 2 Sekunden halten',
  },
  bakasha: { ru: 'Просьба', en: 'The request', de: 'Die Bitte' },
  newSticker: {
    ru: 'Новая наклейка!',
    en: 'A new sticker!',
    de: 'Ein neuer Aufkleber!',
  },
  station: { ru: 'Станция', en: 'Station', de: 'Bahnhof' },
  week: {
    ru: 'Целая неделя занятий!',
    en: 'A whole week of learning!',
    de: 'Eine ganze Woche gelernt!',
  },
  learning: { ru: 'учит', en: 'learning', de: 'lernt' },
  knows: { ru: 'помнит', en: 'remembers', de: 'kann es' },
  nextWord: { ru: 'Следующее слово', en: 'Next word', de: 'Nächstes Wort' },
  prevWord: { ru: 'Предыдущее слово', en: 'Previous word', de: 'Voriges Wort' },
  goOn: {
    ru: 'Дальше заниматься',
    en: 'Back to the lesson',
    de: 'Weiter lernen',
  },
  swipe: {
    ru: 'Листайте слова стиха пальцем',
    en: 'Swipe through the words of the verse',
    de: 'Wische durch die Wörter des Verses',
  },
  heard: { ru: 'Послушали!', en: 'We listened!', de: 'Zugehört!' },
  listenCard: { ru: 'Слушаем', en: 'Listen', de: 'Zuhören' },
  pause: { ru: 'Пауза', en: 'Pause', de: 'Pause' },
  play: { ru: 'Дальше', en: 'Play', de: 'Weiter' },
  restart: { ru: 'Сначала', en: 'Restart', de: 'Von vorn' },
  slower: { ru: 'Медленнее', en: 'Slower', de: 'Langsamer' },
  faster: { ru: 'Быстрее', en: 'Faster', de: 'Schneller' },
  titlePage: { ru: 'Таблица букв и огласовок · Тания', en: 'Letters and vowel signs · Tanya', de: 'Buchstaben und Vokalzeichen · Tanja' },
  noVoice: {
    ru: 'На этом устройстве нет голоса иврита и нет связи с сервером озвучки — читайте слова ребёнку сами.',
    en: 'This device has no Hebrew voice and no connection to the voice server — read the words to the child yourself.',
    de: 'Dieses Gerät hat keine hebräische Stimme und keine Verbindung zum Sprachserver — lesen Sie dem Kind die Wörter selbst vor.',
  },
};

const pick = <X,>(a: readonly X[]) => a[Math.floor(Math.random() * a.length)];
const shuffle = <X,>(a: X[]) =>
  a
    .map((x) => [Math.random(), x] as const)
    .sort((p, q) => p[0] - q[0])
    .map((p) => p[1]);

/** пузырь голубки: подсказка на языке сайта и (крупно) иврит, о котором она */
type Bubble = { text: string; he?: string };
type Screen =
  | { k: 'home' }
  | { k: 'verses' }
  | { k: 'stars' }
  | { k: 'parent' }
  | { k: 'title' }
  | { k: 'downloads' }
  | {
      k: 'lesson';
      steps: Step[];
      from: 'letters' | 'verses' | 'echo';
      vi?: number;
      run: number;
    };

export function ChederPage() {
  const { locale } = useI18n();
  const lang: Lang = locale === 'en' || locale === 'de' ? locale : 'ru';
  const tr = (k: keyof typeof T) => T[k][lang];
  const [store, setStore] = useState<ChStore>(load);
  const [screen, setScreen] = useState<Screen>({ k: 'home' });
  const [bubble, setBubble] = useState<Bubble>({ text: DOVE.hello.t[lang] });
  const [talking, setTalking] = useState(false);
  const [full, setFull] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const voice = useHeVoice() || hasVoice();

  useEffect(() => {
    document.title = `${tr('title')} · Niflaot`;
  }, [lang]);
  useEffect(() => onSpeaking(setTalking), []);
  setPron(store.o.pron);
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
    setBubble({ text: DOVE.hello.t[lang] });
    setScreen(s);
  };
  const start = (from: 'letters' | 'verses' | 'echo', vi?: number) => {
    const steps =
      from === 'letters' ? letterLesson(store, today) : from === 'verses' ? verseLesson(store, vi ?? 0, today) : dayLesson(store, today, new Date().getDay());
    go({ k: 'lesson', steps, from, vi, run: Date.now() });
  };
  const hello = () => {
    if (talking) return stopCheder();
    setBubble({ text: DOVE.hello.t[lang] });
    say(DOVE.hello.t[lang], false, lang);
  };

  return (
    <>
      {!full && <TopBar title={tr('title')} />}
      <div ref={box} className={`wrap chd${full ? ' chd-full' : ''}`}>
        <header className="chd-head">
          {screen.k !== 'home' ? (
            <button type="button" className="chd-round" onClick={() => go({ k: 'home' })} aria-label={tr('back')} title={tr('back')}>
              🏠
            </button>
          ) : (
            <ParentLock label={tr('parents')} onOpen={() => go({ k: 'parent' })} />
          )}
          <button type="button" className={`chd-dove${talking ? ' talk' : ''}`} onClick={hello}>
            <span className="chd-dove-bird" aria-hidden="true">
              🕊️
            </span>
            <span className="chd-bubble">
              <span className="chd-bubble-t">{bubble.text}</span>
              {bubble.he && (
                <b className="he" lang="he" dir="rtl">
                  {bubble.he}
                </b>
              )}
            </span>
          </button>
          {/* «Мои звёздочки» — по нажатию на счёт звёзд, не плиткой (владелец, 15.12.2026: на главной — только 4 плитки) */}
          <button
            type="button"
            className={`chd-starcount${screen.k === 'stars' ? ' on' : ''}`}
            onClick={() => go(screen.k === 'stars' ? { k: 'home' } : { k: 'stars' })}
            aria-label={`${tr('stars')}: ${store.s}`}
            title={tr('stars')}
          >
            <span aria-hidden="true">⭐</span> <b>{store.s}</b>
          </button>
          <button
            type="button"
            className="chd-round"
            onClick={() => go(screen.k === 'downloads' ? { k: 'home' } : { k: 'downloads' })}
            aria-label={tr('downloads')}
            title={tr('downloads')}
          >
            📥
          </button>
          <button type="button" className="chd-round" onClick={toggleFull} aria-label={tr('full')} title={tr('full')}>
            {full ? '✕' : '⛶'}
          </button>
        </header>

        <div className="chd-body">
          {screen.k === 'home' && (
            <nav className="chd-tiles">
              <Tile color="amber" big="א ב" he="אָלֶף־בֵּית" label={tr('letters')} onClick={() => start('letters')} />
              <Tile color="green" big="📖" he="פְּסוּקִים" label={tr('verses')} onClick={() => go({ k: 'verses' })} />
              <Tile color="pink" big="🎤" he="חֲזוֹר אַחֲרַי" label={tr('echo')} onClick={() => start('echo')} />
              <Tile
                color="paper"
                big="אָ בּ שׁ"
                he="הַנְּקֻדּוֹת"
                label={tr('titlePage')}
                onClick={() => {
                  go({ k: 'title' });
                  setBubble({ text: DOVE.tap.t[lang] });
                  void say(DOVE.tap.t[lang], false, lang);
                }}
              />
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
                    className={`chd-vcard${v.main ? '' : ' side'}${v.listen ? ' listen' : ''}`}
                    onClick={() => {
                      setBubble({ text: v.title[lang] });
                      start('verses', vi);
                    }}
                  >
                    <span className="chd-vemoji" aria-hidden="true">
                      {v.emoji}
                    </span>
                    <span className="chd-vhe he" lang="he" dir="rtl">
                      {v.chunks
                        .slice(0, 2)
                        .map((c) => c.he)
                        .join(' ')}
                      …
                    </span>
                    {v.listen ? (
                      <span className="chd-vstars">🎧 {tr('listenCard')}</span>
                    ) : (
                      <span className="chd-vstars" role="img" aria-label={`${got} / ${v.chunks.length}`}>
                        {v.chunks.map((_, i) => (
                          <i key={i} className={seen(store, chunkId(v, i)) ? (known(store, chunkId(v, i)) ? 'k' : 's') : ''}>
                            {seen(store, chunkId(v, i)) ? '★' : '☆'}
                          </i>
                        ))}
                      </span>
                    )}
                    <small>
                      {v.main ? `${vi + 1}. ` : ''}
                      {v.title[lang]}
                    </small>
                  </button>
                );
              })}
            </div>
          )}

          {screen.k === 'stars' && <Achievements store={store} lang={lang} />}

          {screen.k === 'downloads' && <Downloads lang={lang} />}

          {screen.k === 'title' && <ChederAbc lang={lang} pron={store.o.pron} dove={(d, he) => setBubble({ text: d.t[lang], he })} />}

          {screen.k === 'parent' && <ParentPanel store={store} lang={lang} update={update} today={today} voice={voice} />}

          {screen.k === 'lesson' && (
            <Lesson
              key={screen.run}
              steps={screen.steps}
              store={store}
              lang={lang}
              setBubble={setBubble}
              update={update}
              onHome={() => go({ k: 'home' })}
              onMore={() => start(screen.from, screen.vi)}
              today={today}
            />
          )}
        </div>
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
      <span className="chd-tile-he he" lang="he" dir="rtl">
        {he}
      </span>
      <span className="chd-tile-label">{label}</span>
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
      className={`chd-round chd-lock${hold ? ' hold' : ''}`}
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
  /** главная кнопка (одна на экране) или дополнительная */
  main?: boolean;
}
interface Ui {
  big?: string;
  sub?: string;
  emoji?: string;
  chunks?: { n: number; he: string; show: boolean; hi: boolean }[];
  opts?: { id: string; he: string; wobble?: boolean }[];
  buttons?: Btn[];
  /** пауза на повтор: секунды */
  count?: number;
  hiBig?: boolean;
  /** одна буква — на всю сцену */
  letter?: boolean;
  /** «Давай разукрасим»: полая буква, ребёнок закрашивает её пальцем */
  paint?: string;
}

class Stop extends Error {}

interface Ctl {
  say: (he: string, slow?: boolean) => Promise<void>;
  /** голубка говорит подсказку на языке сайта, потом (если есть) иврит */
  dove: (d: Line, he?: string) => Promise<void>;
  wait: (ms: number) => Promise<void>;
  ask: (buttons: Btn[], countdown?: number) => Promise<string>;
  ui: (u: Ui | ((u: Ui) => Ui)) => void;
  /** сколько раз ребёнок листал слова (свайпом): подсмотрел — значит, вспомнил с подсказкой */
  peeks: () => number;
}

/** что листается свайпом в этом шаге: слова стиха или буквы Алеф-Бет */
type Word = {
  he: string;
  tr: string;
  say: string[];
  emoji?: string;
  letter?: boolean;
};
function swipeItems(s: Step | undefined, lang: Lang): Word[] | null {
  if (!s) return null;
  if (s.k === 'letterNew' || s.k === 'letterGame')
    return CH_LETTERS.map((l) => ({
      he: l.he,
      tr: `${l.name} · ${l.word} — ${l.tr[lang]}`,
      say: [l.name, l.word],
      emoji: l.emoji,
      letter: true,
    }));
  return CH_VERSES[s.v].chunks.map((ch) => ({
    he: ch.he,
    tr: ch.tr[lang],
    say: [spokenOf(ch)],
  }));
}
/** сказать подряд (имя буквы, потом слово); новый свайп обрывает */
let sayRun = 0;
async function sayAll(texts: string[]) {
  const me = ++sayRun;
  for (const t of texts) {
    if (me !== sayRun) return;
    await say(t);
  }
}

function Lesson({
  steps,
  store,
  lang,
  setBubble,
  update,
  onHome,
  onMore,
  today,
}: {
  steps: Step[];
  store: ChStore;
  lang: Lang;
  setBubble: (b: Bubble) => void;
  update: (f: (s: ChStore) => ChStore) => void;
  onHome: () => void;
  onMore: () => void;
  today: number;
}) {
  const tr = (k: keyof typeof T) => T[k][lang];
  const [n, setN] = useState(0);
  const [ui, setUi] = useState<Ui>({});
  const [end, setEnd] = useState<null | {
    sticker: string | null;
    week: boolean;
  }>(null);
  const answer = useRef<((id: string) => void) | null>(null);
  const before = useRef(stickersOf(store));
  const storeRef = useRef(store);
  storeRef.current = store;
  /*
   * Листание слов стиха (владелец, 14.12.2026: «свайпом следующее слово, чтобы прослушать следующее в предложении»): свайп или ‹ ›
   * показывает соседнее слово стиха и говорит его. Пока ребёнок листает, занятие стоит (`gate`); фраза, которую листание оборвало,
   * потом звучит заново; «Дальше заниматься» — назад к занятию.
   */
  const [peek, setPeek] = useState<{ i: number; dir: 1 | -1 } | null>(null);
  const peekRef = useRef<number | null>(null);
  const peekSeq = useRef(0);
  const resumers = useRef<(() => void)[]>([]);
  const uiRef = useRef(ui);
  uiRef.current = ui;
  const items = swipeItems(steps[n], lang);
  /** что говорила голубка до листания: после «Дальше заниматься» — вернуть */
  const lastBubble = useRef<Bubble | null>(null);
  const baseIdx = () => {
    const step = steps[n];
    if (step?.k === 'letterNew' || step?.k === 'letterGame') return step.i;
    const lit = uiRef.current.chunks?.find((x) => x.hi);
    if (lit) return lit.n;
    if (step?.k === 'chunk') return step.i;
    if (step?.k === 'phrase') return CH_VERSES[step.v].phrases[step.i][0];
    return 0;
  };
  const showWord = (i: number, dir: 1 | -1) => {
    if (!items) return;
    if (peekRef.current === null) peekSeq.current++;
    peekRef.current = i;
    setPeek({ i, dir });
    // голубка называет то, что на экране, а не букву занятия (владелец, 15.12.2026: «вверху гимель, а на карточке тет»)
    const w = items[i];
    setBubble(w.letter ? { text: DOVE.letter.t[lang], he: w.say[0] } : { text: DOVE.word.t[lang], he: w.he });
    void sayAll(items[i].say);
  };
  const move = (d: 1 | -1) => {
    if (!items || end) return;
    const last = items.length - 1;
    const cur = peekRef.current ?? baseIdx();
    showWord(Math.max(0, Math.min(last, cur + d)), d);
  };
  /*
   * «🎨 Разукрасить» — у каждой буквы на экране, в любой момент (владелец, 15.12.2026: «нет кнопок разукрасить, то показывает, то убирает»):
   * занятие встаёт на паузу, как при листании, буква — на всю сцену; «Готово!» — назад к букве, «Дальше заниматься» — к занятию.
   */
  const [free, setFree] = useState<string | null>(null);
  const paintNow = () => {
    if (!items) return;
    const i = peekRef.current ?? baseIdx();
    if (!items[i]?.letter) return;
    if (peekRef.current === null) showWord(i, 1);
    sayRun++;
    stopCheder();
    setFree(items[i].he);
  };
  const paintDone = () => {
    const he = free;
    setFree(null);
    const i = CH_LETTERS.findIndex((l) => l.he === he);
    if (i >= 0) update((s) => markPainted(s, i));
  };
  const resume = () => {
    setFree(null);
    sayRun++;
    stopCheder();
    peekRef.current = null;
    setPeek(null);
    if (lastBubble.current) setBubble(lastBubble.current);
    const r = resumers.current;
    resumers.current = [];
    r.forEach((f) => f());
  };

  useEffect(() => {
    if (n >= steps.length) return;
    let alive = true;
    let tick = 0;
    const check = () => {
      if (!alive) throw new Stop();
    };
    /** пока ребёнок листает слова — ждём */
    const gate = async () => {
      check();
      while (peekRef.current !== null) {
        await new Promise<void>((r) => resumers.current.push(r));
        check();
      }
    };
    /** фраза; оборвало листание — после него звучит заново */
    const speak = async (text: string, slow = false, lng?: Lang) => {
      for (;;) {
        await gate();
        const seq = peekSeq.current;
        await say(text, slow, lng);
        check();
        if (seq === peekSeq.current) return;
      }
    };
    const c: Ctl = {
      say: (he, slow) => speak(he, slow),
      dove: async (d, he) => {
        await gate();
        lastBubble.current = { text: d.t[lang], he };
        setBubble(lastBubble.current);
        await speak(d.t[lang], false, lang);
        if (he) await c.say(he);
      },
      wait: async (ms) => {
        await gate();
        await new Promise<void>((res, rej) => {
          window.setTimeout(() => (alive ? res() : rej(new Stop())), ms);
        });
        await gate();
      },
      peeks: () => peekSeq.current,
      ask: (buttons, countdown) =>
        new Promise<string>((res, rej) => {
          if (!alive) return rej(new Stop());
          setUi((u) => ({ ...u, buttons, count: countdown }));
          let left = countdown ?? 0;
          if (countdown)
            tick = window.setInterval(() => {
              if (peekRef.current !== null) return;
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
      const r = resumers.current;
      resumers.current = [];
      r.forEach((f) => f());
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
    let x: ChStore = {
      ...s,
      s: s.s + 1,
      d: { ...s.d, [k]: (s.d[k] ?? 0) + 1 },
    };
    const w = weekOf(today);
    const week = weekDone(x, today) && !x.wk.includes(w);
    if (week) x = { ...x, wk: [...x.wk, w].slice(-30) };
    update(() => x);
    const got = stickersOf(x);
    const sticker = got > before.current ? STICKERS[(got - 1) % STICKERS.length] : null;
    setEnd({ sticker, week });
    celebrate(week ? 'grand' : 'big');
    feedback('finish');
    setBubble({ text: DOVE.star.t[lang] });
    say(DOVE.star.t[lang], false, lang).then(() => {
      if (!ended.current) return;
      setBubble({ text: DOVE.rest.t[lang] });
      return say(DOVE.rest.t[lang], false, lang);
    });
  }, [n]);

  const progress = Math.min(1, n / steps.length);
  return (
    <section className="chd-lesson">
      <div className="chd-track" role="progressbar" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={Math.min(n, steps.length)}>
        <span className="chd-rail" aria-hidden="true" />
        <span className="chd-train" aria-hidden="true" style={{ insetInlineStart: `${progress * 84}%` }}>
          🚂
        </span>
        <span className="chd-gift" aria-hidden="true">
          🎁
        </span>
      </div>
      {end ? (
        <div className="chd-stage chd-end">
          <div className="chd-end-star" aria-hidden="true">
            ⭐
          </div>
          {end.sticker && (
            <p className="chd-end-sticker">
              <span aria-hidden="true">{end.sticker}</span>
              {tr('newSticker')}
            </p>
          )}
          {end.week && <p className="chd-end-week">🎉 {tr('week')}</p>}
          <div className="chd-btns">
            <button type="button" className="btn ghost chd-btn" onClick={onHome}>
              🏠 {tr('home')}
            </button>
            <button type="button" className="btn chd-btn" onClick={onMore}>
              ▶ {tr('more')}
            </button>
          </div>
        </div>
      ) : (
        <Stage
          ui={ui}
          onAnswer={(id) => answer.current?.(id)}
          words={items}
          peek={peek}
          onMove={move}
          onResume={resume}
          tr={tr}
          free={free}
          onPaint={paintNow}
          onPainted={paintDone}
        />
      )}
    </section>
  );
}

/** самый крупный шрифт (16–640 px), при котором el помещается в box (el — сама коробка: по прокрутке) */
function fitText(el: HTMLElement | null, boxOf: (el: HTMLElement) => HTMLElement) {
  if (!el) return;
  const box = boxOf(el);
  const fits = () =>
    box === el
      ? el.scrollHeight <= el.clientHeight + 1 && el.scrollWidth <= el.clientWidth + 1
      : el.offsetWidth <= box.clientWidth && el.offsetHeight <= box.clientHeight;
  const fit = () => {
    let lo = 16;
    let hi = 640;
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1;
      el.style.fontSize = `${m}px`;
      if (fits()) lo = m;
      else hi = m;
    }
    el.style.fontSize = `${lo}px`;
  };
  fit();
  const ro = new ResizeObserver(fit);
  ro.observe(box);
  return () => ro.disconnect();
}

function Stage({
  ui,
  onAnswer,
  words,
  peek,
  onMove,
  onResume,
  tr,
  free,
  onPaint,
  onPainted,
}: {
  free: string | null;
  onPaint: () => void;
  onPainted: () => void;
  ui: Ui;
  onAnswer: (id: string) => void;
  words: Word[] | null;
  peek: { i: number; dir: 1 | -1 } | null;
  onMove: (d: 1 | -1) => void;
  onResume: () => void;
  tr: (k: keyof typeof T) => string;
}) {
  /*
   * Свайп по сцене: иврит читается справа налево, следующее слово стоит левее — палец ведёт вправо (слово приходит слева),
   * как листают еврейскую книгу; левая стрелка ‹ — тоже следующее. С клавиатуры — ← и →.
   */
  /* слова стиха и слово при листании — самым крупным шрифтом, при котором всё помещается на сцене (владелец, 15.12.2026) */
  const fitRef = useRef<HTMLDivElement>(null);
  const peekRef = useRef<HTMLButtonElement>(null);
  const chunkKey = ui.chunks?.map((c) => (c.show ? c.he : '*') + (c.hi ? '!' : '')).join('|') ?? '';
  useLayoutEffect(() => fitText(fitRef.current, (el) => el), [chunkKey]);
  const peekKey = words && peek ? words[peek.i].he : '';
  const bigRef = useRef<HTMLDivElement>(null);
  const bigKey = ui.letter && ui.big && !ui.opts ? ui.big : '';
  useLayoutEffect(() => fitText(bigKey ? bigRef.current : null, (el) => el.parentElement!), [bigKey]);
  useLayoutEffect(() => fitText(peekKey ? peekRef.current : null, (el) => el.parentElement!), [peekKey]);
  const from = useRef<{ x: number; y: number } | null>(null);
  useEffect(() => {
    if (!words) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') onMove(1);
      else if (e.key === 'ArrowRight') onMove(-1);
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [words, onMove]);
  const swipe = words && !ui.paint
    ? {
        onPointerDown: (e: RPointerEvent) => void (from.current = { x: e.clientX, y: e.clientY }),
        onPointerCancel: () => void (from.current = null),
        onPointerUp: (e: RPointerEvent) => {
          const f = from.current;
          from.current = null;
          if (!f) return;
          const dx = e.clientX - f.x;
          const dy = e.clientY - f.y;
          if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
          onMove(dx > 0 ? 1 : -1);
        },
      }
    : {};
  const paintBtn = (
    <button type="button" className="chd-paint-btn" onClick={onPaint}>
      <span aria-hidden="true">🎨</span> {tr('paintBtn')}
    </button>
  );
  const nav = (paint: boolean) =>
    words && (
      <div className="chd-topnav">
        <button type="button" className="chd-arrow next" onClick={() => onMove(1)} aria-label={tr('nextWord')} title={tr('nextWord')}>
          ‹
        </button>
        {paint && paintBtn}
        <button type="button" className="chd-arrow prev" onClick={() => onMove(-1)} aria-label={tr('prevWord')} title={tr('prevWord')}>
          ›
        </button>
      </div>
    );
  if (free) {
    return (
      <div className="chd-stage">
        <div className="chd-show">
          <PaintLetter key={free} he={free} label={tr('paintIt')} onDone={() => {}} />
        </div>
        <div className="chd-btns">
          <button type="button" className="btn chd-btn" onClick={onPainted}>
            ✓ {tr('painted')}
          </button>
        </div>
      </div>
    );
  }
  if (words && peek) {
    const w = words[peek.i];
    return (
      <div className="chd-stage">
        <div className="chd-show chd-swipe" {...swipe} aria-label={tr('swipe')}>
          {nav(!!w.letter)}
          {w.emoji && (
            <div className="chd-emoji" aria-hidden="true">
              {w.emoji}
            </div>
          )}
          <div className="chd-peekbox">
            <button
              key={peek.i}
              ref={peekRef}
              type="button"
              className={`chd-big chd-peek he hi${w.letter ? ' letter' : ''} ${peek.dir > 0 ? 'in-next' : 'in-prev'}`}
              lang="he"
              dir="rtl"
              onClick={() => void sayAll(w.say)}
            >
              {w.he}
            </button>
          </div>
          <div className="chd-sub">{w.tr}</div>
          {words.length <= 12 ? (
            <div className="chd-dots" dir="rtl" aria-label={`${peek.i + 1} / ${words.length}`} role="img">
              {words.map((_, i) => (
                <i key={i} className={i === peek.i ? 'on' : ''} />
              ))}
            </div>
          ) : (
            <div className="chd-where" dir="rtl" aria-label={`${peek.i + 1} / ${words.length}`} role="img">
              <i style={{ width: `${((peek.i + 1) / words.length) * 100}%` }} />
            </div>
          )}
        </div>
        <div className="chd-btns">
          <button type="button" className="btn chd-btn" onClick={onResume}>
            ▶ {tr('goOn')}
          </button>
        </div>
      </div>
    );
  }
  return (
    <div className="chd-stage">
      <div className={`chd-show${words ? ' chd-swipe' : ''}`} {...swipe}>
        {!ui.opts && !ui.paint && nav(!!(ui.letter && ui.big))}
        {ui.paint && <PaintLetter key={ui.paint} he={ui.paint} label={tr('paintIt')} onDone={() => onAnswer('painted')} />}
        {ui.emoji && (
          <div className="chd-emoji" aria-hidden="true">
            {ui.emoji}
          </div>
        )}
        {ui.big &&
          (bigKey ? (
            <div className="chd-peekbox">
              <div ref={bigRef} className={`chd-big he${ui.hiBig ? ' hi' : ''} letter`} lang="he" dir="rtl">
                {ui.big}
              </div>
            </div>
          ) : (
            <div className={`chd-big he${ui.hiBig ? ' hi' : ''}${ui.letter ? ' letter' : ''}`} lang="he" dir="rtl">
              {ui.big}
            </div>
          ))}
        {ui.chunks && (
          <div ref={fitRef} className={`chd-chunks he${ui.chunks.length > 8 ? ' long' : ''}`} lang="he" dir="rtl">
            {ui.chunks.map((c) => (
              <span key={c.n} className={`chd-chunk${c.hi ? ' hi' : ''}${c.show ? '' : ' hidden'}`}>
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
                <span className="he" lang="he" dir="rtl">
                  {o.he}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="chd-btns">
        {ui.buttons?.map((b) => (
          <button key={b.id} type="button" className={`btn chd-btn${b.main ? '' : ' ghost'}`} onClick={() => onAnswer(b.id)}>
            {b.label}
            {b.main && ui.count !== undefined && ui.count > 0 && (
              <span className="chd-count" aria-hidden="true">
                {ui.count}
              </span>
            )}
          </button>
        ))}
      </div>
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
    { id: 'again', label: <>🔊 {tr('again')}</> },
    { id: 'ok', label: <>🎤 {tr('repeated')}</>, main: true },
  ];
  const recallBtns: Btn[] = [
    { id: 'hint', label: <>💡 {tr('hint')}</> },
    { id: 'ok', label: <>✓ {tr('remembered')}</>, main: true },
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
    // первое задание — разукрасить полую букву пальчиком (владелец, 15.12.2026), потом — повторить её
    c.ui({ paint: l.he });
    await c.dove(DOVE.paint, l.name);
    const painted = await c.ask([{ id: 'ok', label: <>✓ {tr('painted')}</>, main: true }]);
    if (painted === 'stop') return;
    update((s) => markPainted(s, step.i));
    await praise();
    await c.dove(DOVE.repeatLetter);
    c.ui({
      big: l.he,
      emoji: l.emoji,
      sub: `${l.name} · ${l.word} — ${l.tr[lang]}`,
      letter: true,
    });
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
    // букву, выученную до раскраски, ребёнок ещё не раскрашивал — сначала раскрасить (владелец, 15.12.2026: «где разукрашка буквы?»)
    if (!store.pt?.includes(step.i)) {
      c.ui({ paint: l.he });
      await c.dove(DOVE.paint, l.name);
      const painted = await c.ask([{ id: 'ok', label: <>✓ {tr('painted')}</>, main: true }]);
      if (painted === 'stop') return;
      update((s) => markPainted(s, step.i));
      await praise();
      c.ui({});
    }
    const pool = CH_LETTERS.map((_, i) => i).filter((i) => i !== step.i);
    const seenPool = pool.filter((i) => seen(store, letterId(i)));
    const others = shuffle(seenPool.length >= 2 ? seenPool : pool).slice(0, 2);
    const opts = shuffle([step.i, ...others]);
    const kind = (['where', 'same', 'starts'] as const)[(step.i + store.s) % 3];
    const optUi = (wob?: number) =>
      opts.map((i) => ({
        id: String(i),
        he: CH_LETTERS[i].he,
        wobble: i === wob,
      }));
    const question = async () => {
      if (kind === 'where') {
        c.ui({ opts: optUi(), emoji: '👂' });
        await c.dove(DOVE.where, l.name);
      } else if (kind === 'same') {
        c.ui({ opts: optUi(), big: l.he, letter: true });
        await c.dove(DOVE.same);
      } else {
        c.ui({ opts: optUi(), emoji: l.emoji });
        await c.dove(DOVE.starts, l.word);
      }
    };
    await question();
    let wrong = 0;
    const p0 = c.peeks();
    for (;;) {
      const a = await c.ask([]);
      if (a === 'stop' || a === 'timeout') return;
      const i = Number(a);
      if (i === step.i) {
        c.ui((u) => ({
          ...u,
          opts: u.opts?.filter((o) => o.id === a),
          big: undefined,
          emoji: l.emoji,
        }));
        await praise();
        await c.say(l.name);
        break;
      }
      wrong++;
      feedback('wrong');
      c.ui((u) => ({ ...u, opts: optUi(i) }));
      await c.dove(DOVE.thisIs, CH_LETTERS[i].name);
      await c.dove(DOVE.again);
      if (wrong >= 2) {
        // мягко: остаётся только правильная
        c.ui((u) => ({
          ...u,
          opts: u.opts?.filter((o) => o.id === String(step.i)).map((o) => ({ ...o, wobble: false })),
        }));
        await c.say(l.name);
        continue;
      }
      await question();
    }
    if (wrong === 0 && c.peeks() !== p0) wrong = 1; // листал буквы — ответ с подсказкой
    update((s) =>
      seen(s, letterId(step.i)) ? touch(s, letterId(step.i), wrong === 0 ? true : wrong === 1 ? 'hint' : false, today) : introduce(s, letterId(step.i), today),
    );
    return;
  }

  const v = CH_VERSES[step.v];
  const view = (show: (i: number) => boolean, hi: (i: number) => boolean = () => false, only?: [number, number]) =>
    v.chunks.map((ch, i) => ({ n: i, he: ch.he, show: show(i), hi: hi(i) })).filter((x) => !only || (x.n >= only[0] && x.n <= only[1]));
  /** голубка читает кусочки по одному, кусочек светится */
  const readChunks = async (a: number, b: number, slow = false) => {
    for (let i = a; i <= b; i++) {
      c.ui((u) => ({
        ...u,
        chunks: u.chunks?.map((x) => ({ ...x, hi: x.n === i })),
      }));
      await c.say(spokenOf(v.chunks[i]), slow);
    }
    c.ui((u) => ({
      ...u,
      chunks: u.chunks?.map((x) => ({ ...x, hi: false })),
    }));
  };
  const hiAll = (on: boolean) => c.ui((u) => ({ ...u, chunks: u.chunks?.map((x) => ({ ...x, hi: on })) }));

  if (step.k === 'chunk') {
    const ch = v.chunks[step.i];
    const text = spokenOf(ch);
    const id = chunkId(v, step.i);
    const hi = (on: boolean) => c.ui((u) => ({ ...u, hiBig: on }));
    /** стих — всегда с начала: голубка читает уже знакомое до этого слова, слова светятся по очереди */
    const fromStart = async () => {
      c.ui({ chunks: view((i) => i < step.i, undefined, [0, step.i]) });
      await c.dove(DOVE.fromStart);
      await readChunks(0, step.i - 1);
    };
    if (step.mode === 'recall') {
      if (step.i > 0) {
        await fromStart();
        await c.dove(DOVE.whatNext);
        c.ui({ big: '⭐', sub: '' });
      } else {
        c.ui({ big: ch.he, sub: ch.tr[lang] });
        await c.dove(DOVE.remember);
      }
      const p0 = c.peeks();
      // подсмотрел слово свайпом — вспомнил с подсказкой
      const a = (await c.ask(recallBtns)) === 'ok' && c.peeks() === p0 ? 'ok' : 'hint';
      c.ui({ big: ch.he, sub: ch.tr[lang], hiBig: true });
      await c.say(text);
      hi(false);
      if (a === 'ok') await praise();
      update((s) => touch(s, id, a === 'ok' ? true : 'hint', today));
      return;
    }
    // новое и «эхо»: слушаем — смотрим — повторяем (— вместе — вспоминаем); новое слово — после стиха с начала
    if (step.mode === 'new' && step.i > 0) {
      await fromStart();
      c.ui({ big: ch.he, sub: ch.tr[lang] });
      await c.dove(DOVE.newWord);
    }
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
    const p0 = c.peeks();
    const a = (await c.ask(recallBtns)) === 'ok' && c.peeks() === p0 ? 'ok' : 'hint';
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
      await yourTurn(phraseSay(v, step.i), false, hiAll, pause + 2);
      await c.dove(DOVE.together);
      await readChunks(a, b);
      await c.wait(pause * 500);
    }
    // вспомни сам: виден первый кусочек
    c.ui({ chunks: view((i) => i === a, undefined, [a, b]) });
    await c.dove(DOVE.self);
    await c.say(spokenOf(v.chunks[a]));
    const p0 = c.peeks();
    const ans = (await c.ask(recallBtns)) === 'ok' && c.peeks() === p0 ? 'ok' : 'hint';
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

  /*
   * Карточка «Слушаем» (пирог, яйцо) — с проигрывателем (владелец, 14.12.2026: «добавь проигрыватель в „Послушай“»): голубка читает,
   * слово светится; ⏸ — пауза на этом слове, ▶ — дальше с него, ⏮ — с начала, 🐢 / 🐇 — медленно или обычно. Без заучивания.
   */
  if (step.k === 'listen') {
    const last = v.chunks.length - 1;
    let pos = 0;
    let slow = true;
    const show = (i: number) => c.ui((u) => ({ ...u, chunks: view(() => true, (j) => j === i) }));
    show(-1);
    await c.dove(DOVE.listen);
    const speedBtn = (): Btn => ({ id: 'speed', label: slow ? <>🐇 {tr('faster')}</> : <>🐢 {tr('slower')}</> });
    for (;;) {
      // играет: кнопки работают во время чтения
      let pressed: string | null = null;
      void c
        .ask([{ id: 'start', label: <>⏮ {tr('restart')}</> }, speedBtn(), { id: 'pause', label: <>⏸ {tr('pause')}</>, main: true }])
        .then((id) => {
          pressed = id;
          stopCheder();
        })
        .catch(() => {});
      while (pos <= last && !pressed) {
        show(pos);
        await c.say(spokenOf(v.chunks[pos]), slow);
        if (!pressed) pos++;
      }
      const got = pressed as string | null;
      if (got === 'start') pos = 0;
      if (got === 'speed') slow = !slow;
      if (got === 'start' || got === 'speed') continue;
      // пауза или конец
      const done = pos > last;
      show(done ? -1 : pos);
      const a = await c.ask(
        done
          ? [{ id: 'start', label: <>🔊 {tr('again')}</> }, speedBtn(), { id: 'ok', label: <>✓ {tr('heard')}</>, main: true }]
          : [{ id: 'start', label: <>⏮ {tr('restart')}</> }, speedBtn(), { id: 'play', label: <>▶ {tr('play')}</>, main: true }],
      );
      if (a === 'ok') break;
      if (a === 'start') pos = 0;
      if (a === 'speed') {
        slow = !slow;
        if (done) pos = 0;
      }
      if (a === 'play' && done) pos = 0;
    }
    await praise();
    return;
  }

  // весь стих
  const id = verseId(v);
  const last = v.chunks.length - 1;
  if (step.mode !== 'self') {
    c.ui({ chunks: view(() => true) });
    await c.dove(DOVE.whole);
    await readChunks(0, last, step.mode === 'new');
    await yourTurn(verseSay(v), false, hiAll, pause + 4);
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
    c.ui({
      chunks: view(
        (j) => shown.has(j),
        (j) => j === i,
      ),
    });
    await c.dove(DOVE.whatNext);
    const p0 = c.peeks();
    const a = await c.ask(recallBtns);
    hints.push(a !== 'ok' || c.peeks() !== p0);
    shown.add(i);
    c.ui({
      chunks: view(
        (j) => shown.has(j),
        (j) => j === i,
      ),
    });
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
      <div className="chd-ach-stars" aria-label={`${tr('stars')}: ${store.s}`}>
        <span aria-hidden="true">⭐</span>
        <b>{store.s}</b>
      </div>
      <div className="chd-ach-line" role="img" aria-label={`${tr('station')} ${station} / ${STATIONS}`}>
        <span className="chd-ach-rail" aria-hidden="true" />
        {Array.from({ length: STATIONS }, (_, i) => (
          <span key={i} className={`chd-ach-st${i < station ? ' on' : ''}`} aria-hidden="true">
            {i < station ? '🏁' : '🚉'}
          </span>
        ))}
        <span className="chd-ach-train" aria-hidden="true" style={{ insetInlineStart: `${(station / STATIONS) * 88}%` }}>
          🚂
        </span>
      </div>
      <div className="chd-ach-stickers" role="img" aria-label={`${got} / ${STICKERS.length}`}>
        {STICKERS.map((x, i) => (
          <span key={i} className={i < got ? 'on' : ''} aria-hidden="true">
            {i < got ? x : '?'}
          </span>
        ))}
      </div>
      <div className="chd-ach-letters he" lang="he" dir="rtl">
        {CH_LETTERS.map((l, i) => (
          <span key={l.he} className={seen(store, letterId(i)) ? (known(store, letterId(i)) ? 'k' : 's') : ''} title={l.name}>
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
  methodH: {
    ru: 'Как это устроено',
    en: 'How it works',
    de: 'Wie es funktioniert',
  },
  how: {
    ru: 'Занятие — 3–5 минут, одна новая вещь за раз. Голубка ведёт голосом: слушаем → смотрим (слово светится) → «теперь ты» (пауза на повтор) → вместе → «а ты помнишь?» (вспомнить без подсказки). Выученное возвращается само: на следующий день, через 3 дня, через неделю, потом раз в неделю; забытое — на шаг назад, не с начала. Ошибок и проигрышей нет — только похвала.',
    en: 'A lesson takes 3–5 minutes, one new thing at a time. The dove leads by voice: listen → look (the word lights up) → «your turn» (a pause to repeat) → together → «do you remember?» (recall without a hint). Learned items come back by themselves: the next day, after 3 days, after a week, then weekly; a forgotten one goes one step back, not to the start. No mistakes and no losing — only praise.',
    de: 'Eine Lektion dauert 3–5 Minuten, immer nur eine neue Sache. Die Taube führt mit der Stimme: hören → sehen (das Wort leuchtet) → «jetzt du» (Pause zum Nachsprechen) → zusammen → «weißt du es noch?» (ohne Hilfe erinnern). Gelerntes kommt von selbst wieder: am nächsten Tag, nach 3 Tagen, nach einer Woche, dann wöchentlich; Vergessenes geht einen Schritt zurück, nicht an den Anfang. Keine Fehler, kein Verlieren — nur Lob.',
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
  pron: { ru: 'Произношение иврита', en: 'Hebrew pronunciation', de: 'Hebräische Aussprache' },
  pronA: { ru: 'Ашкеназское', en: 'Ashkenazi', de: 'Aschkenasisch' },
  pronS: { ru: 'Сефардское', en: 'Sephardi', de: 'Sephardisch' },
  pronNote: {
    ru: 'Ашкеназское — как в хедере Хабада: камац — «о» (Тойро), холам — «ой», цере — «эй», ת без точки — «с»; буквы — алеф, бейс, далед, тоф, соф. Сефардское — как в Израиле: Тора, бет, далет, тав. Голос — записи иврита, ашкеназское чтение построено проектом; носителем и раввином не проверено.',
    en: 'Ashkenazi — as in a Chabad cheder: kamatz is «o» (Toyro), cholam «oy», tzere «ey», ת without the dot «s»; letters — aleph, beis, daled, tof, sof. Sephardi — as in Israel: Torah, bet, dalet, tav. The voice is a Hebrew recording; the Ashkenazi reading is built by the project, not checked by a native speaker or a rabbi.',
    de: 'Aschkenasisch — wie im Chabad-Cheder: Kamaz ist «o» (Tojro), Cholam «oj», Zere «ej», ת ohne Punkt «s»; Buchstaben — Alef, Bejs, Daled, Tof, Sof. Sephardisch — wie in Israel: Tora, Bet, Dalet, Taw. Die Stimme ist eine hebräische Aufnahme; die aschkenasische Lesung baut das Projekt, von Muttersprachler und Rabbiner nicht geprüft.',
  },
  newN: {
    ru: 'Новых букв за занятие',
    en: 'New letters per lesson',
    de: 'Neue Buchstaben pro Lektion',
  },
  pause: {
    ru: 'Пауза на повтор',
    en: 'Pause to repeat',
    de: 'Pause zum Nachsprechen',
  },
  sec: { ru: 'с', en: 's', de: 's' },
  lettersH: { ru: 'Буквы', en: 'Letters', de: 'Buchstaben' },
  legend: {
    ru: '· — ещё нет · ★ — учит · ✓ — помнит',
    en: '· — not yet · ★ — learning · ✓ — remembers',
    de: '· — noch nicht · ★ — lernt · ✓ — kann es',
  },
  versesH: { ru: 'Стихи', en: 'Verses', de: 'Verse' },
  whole: { ru: 'весь стих', en: 'whole verse', de: 'ganzer Vers' },
  phrase: { ru: 'фраза', en: 'phrase', de: 'Satz' },
  next: { ru: 'повтор', en: 'review', de: 'Wiederholung' },
  todayRev: { ru: 'сегодня', en: 'today', de: 'heute' },
  notYet: { ru: 'ещё не начато', en: 'not started', de: 'nicht begonnen' },
  repeat: {
    ru: 'Повторить сегодня',
    en: 'Review today',
    de: 'Heute wiederholen',
  },
  repeated: {
    ru: '✓ Поставлено на сегодня',
    en: '✓ Set for today',
    de: '✓ Für heute gesetzt',
  },
  due: { ru: 'Пора повторить', en: 'Due for review', de: 'Zu wiederholen' },
  dueNone: {
    ru: 'Сегодня повторять нечего.',
    en: 'Nothing to review today.',
    de: 'Heute gibt es nichts zu wiederholen.',
  },
  hist: {
    ru: 'Занятия за 14 дней',
    en: 'Lessons in 14 days',
    de: 'Lektionen in 14 Tagen',
  },
  last: { ru: 'Последнее занятие', en: 'Last lesson', de: 'Letzte Lektion' },
  never: { ru: 'ещё не было', en: 'none yet', de: 'noch keine' },
  reset: {
    ru: 'Начать всё сначала',
    en: 'Start over',
    de: 'Von vorn beginnen',
  },
  resetQ: {
    ru: 'Стереть весь прогресс ребёнка на этом устройстве?',
    en: 'Erase all of the child’s progress on this device?',
    de: 'Den ganzen Fortschritt des Kindes auf diesem Gerät löschen?',
  },
  device: {
    ru: 'Прогресс хранится только на этом устройстве.',
    en: 'The progress is kept on this device only.',
    de: 'Der Fortschritt wird nur auf diesem Gerät gespeichert.',
  },
};

function ParentPanel({
  store,
  lang,
  update,
  today,
  voice,
}: {
  store: ChStore;
  lang: Lang;
  update: (f: (s: ChStore) => ChStore) => void;
  today: number;
  voice: boolean;
}) {
  const p = (k: keyof typeof P) => P[k][lang];
  const tr = (k: keyof typeof T) => T[k][lang];
  const [marked, setMarked] = useState<string[]>([]);
  const fmt = (n: number) =>
    new Date(n * 86400000).toLocaleDateString(lang === 'ru' ? 'ru-RU' : lang === 'de' ? 'de-DE' : 'en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  const when = (id: string) => {
    const r = store.m[id];
    if (!r) return p('notYet');
    return `${known(store, id) ? `✓ ${tr('knows')}` : `★ ${tr('learning')}`} · ${p('next')}: ${r[1] <= today ? p('todayRev') : fmt(r[1])}`;
  };
  const stateOf = (id: string) => (seen(store, id) ? (known(store, id) ? 'k' : 's') : '');
  const mark = (id: string) => (seen(store, id) ? (known(store, id) ? '✓' : '★') : '·');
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
  const lastDay = Object.keys(store.d)
    .filter((k) => store.d[k])
    .sort()
    .pop();
  const Fold = ({ h, open, children }: { h: string; open?: boolean; children: ReactNode }) => (
    <details className="chd-fold" open={open}>
      <summary>
        {h} <span aria-hidden="true">▾</span>
      </summary>
      {children}
    </details>
  );
  return (
    <div className="chd-parent">
      <h2>{p('h')}</h2>
      {!voice && <p className="chd-note">{tr('noVoice')}</p>}
      <p className="chd-sum">
        {p('last')}: {lastDay ? fmt(new Date(`${lastDay}T00:00:00Z`).getTime() / 86400000) : p('never')} · ⭐ {store.s} · {p('lettersH')} {lettersSeen(store)}/
        {CH_LETTERS.length}
      </p>

      <Fold h={`${p('due')} (${due.length})`} open>
        {due.length ? (
          <ul className="chd-due">
            {due.map((id) => (
              <li key={id} className={id[0] === 'v' ? undefined : 'he'} lang={id[0] === 'v' ? undefined : 'he'}>
                {label(id)}
              </li>
            ))}
          </ul>
        ) : (
          <p>{p('dueNone')}</p>
        )}
      </Fold>

      <Fold h={p('versesH')}>
        {CH_VERSES.map((v) => (
          <div key={v.id} className="chd-pverse">
            <div className="chd-pverse-h">
              <b>{v.title[lang]}</b>
              <small>{v.ref[lang]}</small>
            </div>
            <p className="chd-pverse-he he" lang="he" dir="rtl">
              {v.full}
            </p>
            <p className="chd-note">{v.meaning[lang]}</p>
            {v.note && <p className="chd-note">{v.note[lang]}</p>}
            {!v.listen && (
              <>
                <ul>
                  {v.chunks.map((ch, i) => (
                    <li key={i} className={stateOf(chunkId(v, i))}>
                      <span className="he" lang="he" dir="rtl">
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
                  className="btn ghost"
                  onClick={() => {
                    update((s) => repeatToday(s, v.id, today));
                    setMarked((m) => [...m, v.id]);
                  }}
                >
                  {marked.includes(v.id) ? p('repeated') : p('repeat')}
                </button>
              </>
            )}
          </div>
        ))}
      </Fold>

      <Fold h={p('lettersH')}>
        <p className="chd-note">{p('legend')}</p>
        <div className="chd-pletters he" lang="he" dir="rtl">
          {CH_LETTERS.map((l, i) => (
            <span key={l.he} className={stateOf(letterId(i))} title={`${l.name} — ${when(letterId(i))}`}>
              {l.he}
              <small>{mark(letterId(i))}</small>
            </span>
          ))}
        </div>
      </Fold>

      <Fold h={p('hist')}>
        <div className="chd-hist">
          {days.map((d) => (
            <span key={d} title={fmt(d)} className={store.d[dayKey(d)] ? 'on' : ''}>
              {store.d[dayKey(d)] ?? '·'}
            </span>
          ))}
        </div>
      </Fold>

      <Fold h={p('settings')} open>
        <div className="chd-set">
          <span>{p('pron')}</span>
          <div className="seg">
            {(['a', 's'] as const).map((x) => (
              <button
                key={x}
                type="button"
                aria-pressed={store.o.pron === x}
                className={store.o.pron === x ? 'on' : ''}
                onClick={() => {
                  setPron(x);
                  update((s) => ({ ...s, o: { ...s.o, pron: x } }));
                  void say('תּוֹרָה צִוָּה־לָנוּ מֹשֶׁה');
                }}
              >
                {p(x === 'a' ? 'pronA' : 'pronS')}
              </button>
            ))}
          </div>
        </div>
        <p className="chd-note">{p('pronNote')}</p>
        <div className="chd-set">
          <span>{p('newN')}</span>
          <div className="seg">
            {([1, 2] as const).map((n) => (
              <button
                key={n}
                type="button"
                aria-pressed={store.o.n === n}
                className={store.o.n === n ? 'on' : ''}
                onClick={() => update((s) => ({ ...s, o: { ...s.o, n } }))}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
        <div className="chd-set">
          <span>{p('pause')}</span>
          <div className="seg">
            {([3, 5] as const).map((n) => (
              <button
                key={n}
                type="button"
                aria-pressed={store.o.pause === n}
                className={store.o.pause === n ? 'on' : ''}
                onClick={() => update((s) => ({ ...s, o: { ...s.o, pause: n } }))}
              >
                {n} {p('sec')}
              </button>
            ))}
          </div>
        </div>
        <p className="chd-note">{p('device')}</p>
        <button
          type="button"
          className="btn ghost chd-danger"
          onClick={() => {
            if (confirm(p('resetQ'))) update(() => emptyStore());
          }}
        >
          {p('reset')}
        </button>
      </Fold>

      <Fold h={p('methodH')}>
        <p>{p('how')}</p>
        <p>{p('week')}</p>
        <p className="chd-note">{p('mic')}</p>
        <p className="chd-note">{p('ceremony')}</p>
      </Fold>
    </div>
  );
}

/** «Загрузки для родителей» (владелец, 15.12.2026): памятка — скачать и распечатать, цветные Тания и алеф-бет — распечатать (#/cheder/print/<вид>) */
function Downloads({ lang }: { lang: Lang }) {
  const { ui } = useI18n();
  const tr = (k: keyof typeof T) => T[k][lang];
  const items = [
    { kind: 'memo', t: tr('dlMemo'), p: tr('dlMemoP'), thumb: <img src={`/${memoFile(ui).replace('.jpg', '-thumb.webp')}`} alt="" />, file: `/${memoFile(ui)}` },
    { kind: 'tanya', t: tr('dlTanya'), p: tr('dlTanyaP'), thumb: <span style={{ color: '#2563eb' }}>תניא</span> },
    { kind: 'abc', t: tr('dlAbc'), p: tr('dlAbcP'), thumb: <span><span style={{ color: '#dc2626' }}>א</span><span style={{ color: '#2563eb' }}>בּ</span></span> },
  ];
  return (
    <div className="chd-dl">
      <h2 className="sr-only">{tr('downloads')}</h2>
      {items.map((x) => (
        <div key={x.kind} className="chd-dl-card">
          <div className="chd-dl-thumb he" lang="he" aria-hidden="true">
            {x.thumb}
          </div>
          <div className="chd-dl-text">
            <b>{x.t}</b>
            <small>{x.p}</small>
            <div className="chd-dl-btns">
              {x.file && (
                <a className="btn" href={x.file} download={x.file?.split('/').pop()}>
                  {tr('download')}
                </a>
              )}
              <a className={`btn${x.file ? ' ghost' : ''}`} href={`#/cheder/print/${x.kind}`}>
                {tr('printIt')}
              </a>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
