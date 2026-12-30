/**
 * «Святое чтение» — ежедневная порция Теґилим по еврейскому числу месяца (`#/reading[/day/<число>]`).
 * `#/reading/<глава>` остаётся прямым чтением одной главы, `#/reading/haazinu` — «Песнь Аазину» (Дварим 32).
 * Текст — public/reading/tehillim/<глава>.json (`python3 scripts/fetch-reading.py`: огласовки и знаки кантилляции, кери,
 * Имена — как во всём проекте). «Песнь Аазину» — public/reading/torah/haazinu.json (Sefaria, Deuteronomy 32).
 * Записи чтения — только на этом устройстве:
 *   `niflaot:reading` = {"<ключ чтения>": {best, last — слов в минуту; n — попыток}};
 *   `niflaot:reading-view` = {taamim, play, tr, pron, living, trDir, trBig, glossLang, size, bg} (`big` — старый «крупный шрифт» → size 3);
 *   `niflaot:reading-times:<ключ чтения>` — разметка аудио учителем (начало каждого слова, с).
 */
import { addDays, hebrewParts } from './restDays';
import { PRONS, TR_MODES, type Pron, type TrMode } from './tehillimTranslit';
import { readJSON as read, writeJSON as write } from './storage';

export const CHAPTERS = 150;

export interface PsalmPortion {
  chapter: number;
  fromVerse?: number;
  toVerse?: number;
}

export interface PsalmAudioTrack {
  chapter: number;
  src: string;
  markId: string;
}

export interface PersonalPsalm {
  chapter: number;
  name: string;
}

const PERSONAL_PSALMS_KEY = 'niflaot:reading-my-psalms';

export function personalPsalms(): PersonalPsalm[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(PERSONAL_PSALMS_KEY) ?? '[]');
    if (!Array.isArray(saved)) return [];
    return saved.filter(
      (item): item is PersonalPsalm =>
        item !== null &&
        typeof item === 'object' &&
        Number.isInteger(item.chapter) &&
        item.chapter >= 1 &&
        item.chapter <= CHAPTERS &&
        typeof item.name === 'string',
    );
  } catch {
    return [];
  }
}

export function savePersonalPsalms(psalms: PersonalPsalm[]): boolean {
  try {
    localStorage.setItem(PERSONAL_PSALMS_KEY, JSON.stringify(psalms));
    return true;
  } catch {
    return false;
  }
}

const WEEKLY_PORTIONS: [number, number][] = [
  [1, 29],
  [30, 50],
  [51, 72],
  [73, 89],
  [90, 106],
  [107, 119],
  [120, 150],
];

/** день недели (1 — воскресенье … 7 — Шабат) для даты */
export const weekdayOf = (iso: string) => new Date(`${iso}T12:00:00`).getDay() + 1;

/** порция Теґилим по дням недели: 1 — воскресенье (1–29) … 7 — Шабат (120–150) */
export function weekdayPortion(n: number): PsalmPortion[] {
  const p = WEEKLY_PORTIONS[n - 1];
  return p ? splitLong(psalms(p[0], p[1])) : [];
}

/** глава 119 целиком — две записи (119.mp3 — стихи 1–96, 119.2.mp3 — 97–176), поэтому и две части текста */
export const splitLong = (ps: PsalmPortion[]): PsalmPortion[] =>
  ps.flatMap((p) =>
    p.chapter === 119 && p.fromVerse === undefined
      ? [{ chapter: 119, fromVerse: 1, toVerse: 96 }, { chapter: 119, fromVerse: 97, toVerse: 176 }]
      : [p],
  );

const psalms = (from: number, to: number): PsalmPortion[] =>
  Array.from({ length: to - from + 1 }, (_, i) => ({ chapter: from + i }));

const MONTHLY_PORTIONS: PsalmPortion[][] = [
  psalms(1, 9), psalms(10, 17), psalms(18, 22), psalms(23, 28), psalms(29, 34),
  psalms(35, 38), psalms(39, 43), psalms(44, 48), psalms(49, 54), psalms(55, 59),
  psalms(60, 65), psalms(66, 68), psalms(69, 71), psalms(72, 76), psalms(77, 78),
  psalms(79, 82), psalms(83, 87), psalms(88, 89), psalms(90, 96), psalms(97, 103),
  psalms(104, 105), psalms(106, 107), psalms(108, 112), psalms(113, 118),
  [{ chapter: 119, fromVerse: 1, toVerse: 96 }],
  [{ chapter: 119, fromVerse: 97, toVerse: 176 }],
  psalms(120, 134), psalms(135, 139), psalms(140, 144), psalms(145, 150),
];

export function dailyPortion(day: number, combineLastDay = false): PsalmPortion[] {
  if (!Number.isInteger(day) || day < 1 || day > MONTHLY_PORTIONS.length) return [];
  const portion = MONTHLY_PORTIONS[day - 1];
  if (day === 29 && combineLastDay) return [...portion, ...MONTHLY_PORTIONS[29]].map((p) => ({ ...p }));
  return portion.map((p) => ({ ...p }));
}

/** Chapter recordings in public/reading/Audio — one per chapter (1–150), chapter 119 in two parts. */
export function chapterAudioTracks(portions: PsalmPortion[], readingId: ReadingId): PsalmAudioTrack[] {
  if (!portions.length || portions.some(({ chapter }) => chapter < 1 || chapter > CHAPTERS)) return [];
  return portions.map((portion) => {
    const secondHalf = portion.chapter === 119 && (portion.fromVerse ?? 1) > 96;
    const suffix = secondHalf ? '.2' : '';
    const part = portion.fromVerse ? `-${portion.fromVerse}` : '';
    return {
      chapter: portion.chapter,
      src: `reading/Audio/${portion.chapter}${suffix}.mp3`,
      markId: `${readingId}-${portion.chapter}${part}`,
    };
  });
}

/** Whether the current Hebrew month has 29 days, using the browser's Hebrew calendar. */
export function shortHebrewMonth(iso: string): boolean {
  const current = hebrewParts(iso);
  for (let offset = 1; offset <= 30; offset++) {
    const next = hebrewParts(addDays(iso, offset));
    if (next.year !== current.year || next.month !== current.month) return current.day + offset - 1 === 29;
  }
  return false;
}

/** Tehillim for the current day of the Hebrew month. */
export function hebrewDayForDate(iso: string): number {
  return hebrewParts(iso).day;
}

export function todayISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export const currentHebrewDay = () => hebrewDayForDate(todayISO());

// the site's root, as in src/core/tanakh.ts (not imported from there: it carries the whole cycle)
const up = '..';
export const root = () => (import.meta.env.DEV ? import.meta.env.BASE_URL : new URL(up, import.meta.url).href);

export interface ReadingIndex {
  book: string;
  he: string;
  version: { title: string; license: string; source: string };
  /** words in every chapter (through a space and a maqaf, without the paseq) */
  words: number[];
}

export interface HaazinuText {
  book: string;
  chapter: number;
  he: string;
  source: string;
  v: string[];
  /** пословный перевод (build-reading-texts.py): по стиху — перевод каждого куска с буквами */
  gloss?: Partial<Record<'ru' | 'en' | 'de' | 'uk', string[][]>>;
}

let index: Promise<ReadingIndex> | undefined;
let haazinu: Promise<HaazinuText> | undefined;
const chapters = new Map<number, Promise<string[]>>();

export function loadIndex(): Promise<ReadingIndex> {
  index ??= fetch(`${root()}reading/tehillim/index.json`).then((r) => {
    if (!r.ok) throw new Error(String(r.status));
    return r.json();
  });
  index.catch(() => (index = undefined));
  return index;
}

export function loadChapter(c: number): Promise<string[]> {
  let p = chapters.get(c);
  if (!p) {
    p = fetch(`${root()}reading/tehillim/${c}.json`)
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.json();
      })
      .then((d: { v: string[] }) => d.v);
    p.catch(() => chapters.delete(c));
    chapters.set(c, p);
  }
  return p;
}

const glosses = new Map<number, Promise<string[][]>>();
/**
 * Пословный немецкий перевод главы Теґилим (владелец, 02.12.2026: «перевод Теилим на немецкий как Сидур»): по стиху — перевод
 * каждого куска между пробелами, у которого есть буквы (слова через макаф — один кусок, пасек «׀» не считается), как `tokens`.
 */
export function loadGloss(c: number): Promise<string[][]> {
  let p = glosses.get(c);
  if (!p) {
    p = fetch(`${root()}reading/tehillim/de/${c}.json`)
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.json();
      })
      .then((d: { v: string[][] }) => d.v);
    p.catch(() => glosses.delete(c));
    glosses.set(c, p);
  }
  return p;
}

export function loadHaazinu(): Promise<HaazinuText> {
  haazinu ??= fetch(`${root()}reading/torah/haazinu.json`).then((r) => {
    if (!r.ok) throw new Error(String(r.status));
    return r.json();
  });
  haazinu.catch(() => (haazinu = undefined));
  return haazinu;
}

/** the cantillation marks (and meteg, paseq) — off when the reader turns them off */
const TAAMIM = /[֑-ֽ֯׀]/g;
export const stripTaamim = (s: string) => s.replace(TAAMIM, '');

export interface Token {
  /** as written (one chunk between spaces: words joined by a maqaf stay together) */
  s: string;
  /** words in it for counting (0 — the paseq «׀») */
  w: number;
}

/** A verse — chunks between spaces; the words are counted through the maqaf too, as in index.json. */
export function tokens(verse: string): Token[] {
  return verse
    .split(/\s+/)
    .filter(Boolean)
    .map((s) => ({ s, w: s.split('־').filter((x) => /[א-ת]/.test(x)).length }));
}

/** Пословный перевод под словом — всегда одной строкой (владелец, 08.12.2026: «строчки все ровные»): длинный — мельче. */
export const glossSize = (g: string) => (g.length > 30 ? ' rd-gl-xl' : g.length > 22 ? ' rd-gl-l' : g.length > 15 ? ' rd-gl-m' : '');

export type ReadingId = number | string;


/** what the player does: voice and highlight, the voice alone (no highlight), or the highlight alone (muted — a pace to read by) */
export type PlayMode = 'both' | 'voice' | 'light';
export const PLAY_MODES: PlayMode[] = ['both', 'voice', 'light'];
export interface View {
  taamim: boolean;
  big: boolean;
  play: PlayMode;
  /** иврит (по умолчанию) / транслит крупно и иврит мелко / только транслит — `tehillimTranslit.ts` */
  tr: TrMode;
  /** произношение транслита: ашкеназское (Хабад, по умолчанию) / сефардское */
  pron: Pron;
  /** маячки «Мысль к стиху» (Living the Mizmor, nafshi.org) — по умолчанию включены */
  living: boolean;
  /** с транслитом (Шахарит): строки справа налево, как оригинал, или слева направо, как транслит */
  trDir: 'rtl' | 'ltr';
  /** «транслит и иврит»: что крупнее — транслит или иврит */
  trBig: 'tr' | 'he';
  /** иврит и транслит / перевод: под каждым словом (подстрочник) или в два столбца — слева транслит / перевод, справа иврит (владелец, 16.12.2026) */
  cols: boolean;
  /** с пословным переводом: показывать только перевод, без иврита и транслита (владелец, 30.12.2026) */
  glOnly: boolean;
  /** язык пословного перевода (сидур — de, uk; Теґилим — de; письмо Рамбана — ru, en, de, uk); none — показывать транслитерацию */
  glossLang: 'none' | GlossLang;
  /** размер текста — шаги от обычного (−3 … +6), иврит и транслит вместе (владелец, 26.11.2026) */
  size: number;
  /** фон страниц «Святого чтения» */
  bg: ReadingBg;
}
/** языки пословного перевода сидура (владелец, 30.11.2026: украинский — в Минхе, Маариве и Биркат ґа-мазон, «как на немецком») */
export const GLOSS_LANGS = ['de', 'uk', 'ru', 'en'] as const;
export type GlossLang = (typeof GLOSS_LANGS)[number];
/** фон чтения: как на сайте / белый / бежевый / пергамент / сепия / серый / ночь (владелец, 26.11.2026: «бежевый, пергамент и какие ещё обычно ставят») */
export type ReadingBg = 'site' | 'white' | 'beige' | 'parchment' | 'sepia' | 'gray' | 'night';
export const READING_BGS: ReadingBg[] = ['site', 'white', 'beige', 'parchment', 'sepia', 'gray', 'night'];
export const SIZE_MIN = -3;
export const SIZE_MAX = 6;
/** во сколько раз крупнее обычного: шаг — 12 % */
export const sizeScale = (size: number) => Math.round((1 + 0.12 * size) * 100) / 100;
export const loadView = (): View => {
  const saved = read<Partial<View>>('niflaot:reading-view', {});
  const v: View = { taamim: false, big: false, play: 'both', tr: 'he', pron: 'ash', living: true, trDir: 'ltr', trBig: 'tr', cols: false, glOnly: false, glossLang: 'none', size: saved.big ? 3 : 0, bg: 'site', ...saved };
  if (!PLAY_MODES.includes(v.play)) v.play = 'both';
  if (!TR_MODES.includes(v.tr)) v.tr = 'he';
  if (!PRONS.includes(v.pron)) v.pron = 'ash';
  if (v.trDir !== 'rtl') v.trDir = 'ltr';
  // под каждым словом иврит всегда крупнее транслита и перевода (владелец, 16.12.2026: «перевод или транслит только меньше иврита»)
  v.trBig = 'he';
  v.cols = v.cols === true;
  v.glOnly = v.glOnly === true;
  if (!(GLOSS_LANGS as readonly string[]).includes(v.glossLang)) v.glossLang = 'none';
  // язык транслита — всегда язык сайта: отдельного выбора нет (владелец, 01.12.2026: «украинский есть в главном меню языков»)
  delete (v as Partial<View> & { trLang?: unknown }).trLang;
  // «Крупный шрифт» (галочка до 26.11.2026) — теперь размер текста
  if (typeof v.size !== 'number' || !Number.isFinite(v.size)) v.size = 0;
  v.size = Math.max(SIZE_MIN, Math.min(SIZE_MAX, Math.round(v.size)));
  v.big = false;
  if (!READING_BGS.includes(v.bg)) v.bg = 'site';
  return v;
};
export const saveView = (v: View) => write('niflaot:reading-view', v);

/**
 * Разметка записи по паузам чтеца (`scripts/reading-times.py` → public/reading/times/<запись>.json):
 * начало каждого куска со словами, с. Нет файла — null, подсветка — по оценке.
 */
const autoCache = new Map<string, Promise<number[] | null>>();
export function loadAutoTimes(src: string): Promise<number[] | null> {
  const name = src.replace(/^.*\//, '').replace(/\.mp3$/, '');
  let p = autoCache.get(name);
  if (!p) {
    p = fetch(`${root()}reading/times/${name}.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then((t) => (Array.isArray(t) ? (t as number[]) : null))
      .catch(() => null);
    autoCache.set(name, p);
  }
  return p;
}

const TIMES = (c: ReadingId) => `niflaot:reading-times:${c}`;
export const markedTimes = (c: ReadingId): number[] | null => read<number[] | null>(TIMES(c), null);
export const saveTimes = (c: ReadingId, t: number[]) => write(TIMES(c), t);

/**
 * When each token starts in a recording of `duration` s: the marked times (one per counted word-chunk), else an
 * estimate — in proportion to the letters, so a long word takes longer (that is why the highlight may lag or hurry).
 */
export function startTimes(toks: Token[], duration: number, times?: number[] | null): number[] {
  const words = toks.map((x, i) => (x.w ? i : -1)).filter((i) => i >= 0);
  const out = new Array<number>(toks.length).fill(0);
  if (times && times.length === words.length) {
    words.forEach((i, k) => (out[i] = times[k]));
  } else {
    const len = toks.map((x) => (x.w ? x.s.replace(/[^א-ת]/g, '').length + 1 : 0));
    const total = len.reduce((a, b) => a + b, 0) || 1;
    let t = 0;
    toks.forEach((_, i) => {
      out[i] = (t / total) * duration;
      t += len[i];
    });
  }
  // the paseq — at the time of the word before it
  for (let i = 1; i < toks.length; i++) if (!toks[i].w) out[i] = out[i - 1];
  return out;
}
