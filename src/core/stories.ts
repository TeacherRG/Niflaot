/**
 * «Рассказы Танаха» — 153 пересказа всех Пророков и Писаний для детей и семьи (владелец, 28.12.2026; 114 — из его
 * репозитория DailyTanakh, 115–153 написаны проектом), по-русски, по-немецки, по-английски и по-украински (переводы —
 * `de/`, `en/`, `uk/`, владелец, 28.12.2026; `python3 scripts/stories-tr.py` собирает их `index.json`). Данные — `public/stories/`: `index.json` (книги и список: название,
 * минуты, места в Танахе) и `<n>.json` (сам рассказ). Правят прямо эти файлы; проверка — scripts/check-stories.ts.
 *
 * Номер рассказа `n` — постоянный (адрес, отметка), порядок чтения — порядок в `index.json`.
 * «Рассказ дня» (владелец, 28.12.2026: «в виде ежедневного изучения, как Танах обычный»): по рассказу в учебный день с
 * STORIES_START (без Шабата, праздников и 9 ава — restDays.ts), после последнего — снова с первого.
 *
 * «Я прочитал(а)» — `niflaot:stories-done` = { <номер>: время, с; снятая — со знаком минус }, синхронизируется (`mergeDone`).
 */
import { useCallback, useEffect, useState } from 'react';
import { root } from './tanakh';
import { markStudied } from './habit';
import { earn } from './coins';
import { addDays, restReason } from './restDays';
import { uiLang } from '../i18n/uiLang';

export const STORIES_START = '2026-12-29';
/** сколько рассказов всего (сверяет check-stories.ts) */
export const STORIES_TOTAL = 153;

/** [книга, глава, стих, глава, стих] — место в Танахе, которое пересказывает рассказ */
export type StoryRef = [string, number, number, number, number];
export interface StoryMeta {
  n: number;
  t: string;
  /** минут чтения */
  m: number;
  r: StoryRef[];
}
export interface StoryBook {
  title: string;
  section: 'neviim' | 'ketuvim';
  stories: StoryMeta[];
}
export interface StoriesIndex {
  books: StoryBook[];
}
export interface Story {
  n: number;
  title: string;
  intro: string;
  /** абзац — строка; `{q}` — выделенная мысль */
  parts: { h: string; p: (string | { q: string })[] }[];
  lesson: string;
  question: string;
  src: string;
}

/** рассказы есть на языке сайта: по-русски, по-украински, по-немецки, по-английски; на ивритском — по-английски */
export type StoryLang = 'ru' | 'de' | 'en' | 'uk';
export const storyLang = (locale: string): StoryLang => {
  const l = uiLang(locale);
  return l === 'de' || l === 'en' || l === 'uk' ? l : l === 'he' ? 'en' : 'ru';
};
const dir = (lang: StoryLang) => (lang === 'ru' ? 'stories/' : `stories/${lang}/`);

const get = <T,>(path: string): Promise<T | null> =>
  fetch(root() + path).then(
    (r) => (r.ok ? r.json().catch(() => null) : null),
    () => null,
  );
const indexNow: Partial<Record<StoryLang, StoriesIndex>> = {};
const index: Partial<Record<StoryLang, Promise<StoriesIndex | null>>> = {};
export const loadStories = (lang: StoryLang) =>
  (index[lang] ??= get<StoriesIndex>(`${dir(lang)}index.json`).then((x) => {
    if (x) indexNow[lang] = x;
    else delete index[lang]; // без сети — попробуем ещё раз при следующем заходе
    return x;
  }));
const loaded = new Map<string, Story>();
export const loadStory = (n: number, lang: StoryLang) =>
  get<Story>(`${dir(lang)}${n}.json`).then((s) => {
    if (s) loaded.set(`${lang}/${n}`, s);
    return s;
  });
/** рассказ, который уже загружен, — сразу, без «загружается» */
export const storyNow = (n: number, lang: StoryLang) => loaded.get(`${lang}/${n}`);

/**
 * Весь рассказ одной страницей — `/stories/<n>/` (`/de/…`, `/en/…`, `/uk/…`; пишет scripts/prerender.ts): настоящая страница
 * с полным текстом, поэтому браузер предлагает на ней режим чтения (владелец, 29.12.2026). Приложение открывает
 * на ней маршрут `stories/<n>/all`, не меняя адреса (src/core/pageHash.ts) — иначе Chrome не предложит «Прослушать эту страницу».
 */
export const storyPath = (n: number, lang: StoryLang) => `/${lang === 'ru' ? '' : `${lang}/`}stories/${n}/`;
export const storyOfPath = (path: string): { n: number; lang: StoryLang } | null => {
  const m = path.match(/^\/(?:(de|en|uk)\/)?stories\/(\d{1,3})\/?$/);
  return m && Number(m[2]) >= 1 && Number(m[2]) <= STORIES_TOTAL ? { n: Number(m[2]), lang: (m[1] as StoryLang) ?? 'ru' } : null;
};

/** рисунок к рассказу (SVG проекта; подписи — public/stories/art/alt.json) */
export const storyArt = (n: number) => `${root()}stories/art/${n}.svg`;
let alts: Promise<Record<string, Record<StoryLang, string>> | null> | undefined;
export const loadStoryAlts = () => (alts ??= get<Record<string, Record<StoryLang, string>>>('stories/art/alt.json'));

export const allStories = (x: StoriesIndex): StoryMeta[] => x.books.flatMap((b) => b.stories);

export function useStories(locale: string, on = true): StoriesIndex | null | undefined {
  const lang = storyLang(locale);
  const [x, set] = useState<StoriesIndex | null | undefined>(() => (on ? indexNow[lang] : undefined));
  useEffect(() => {
    if (!on) return;
    let live = true;
    loadStories(lang).then((v) => live && set(v));
    return () => {
      live = false;
    };
  }, [on, lang]);
  return x;
}

export const inRef = ([b, c1, v1, c2, v2]: StoryRef, v: { b: string; c: number | string; v: number | string }) => {
  const c = Number(v.c);
  const n = Number(v.v);
  return b === v.b && (c > c1 || (c === c1 && n >= v1)) && (c < c2 || (c === c2 && n <= v2));
};
/** Рассказ об этом отрывке: пересказывает больше всего его стихов и не меньше половины; поровну — тот, что о меньшем куске Танаха. */
export function storyOfVerses(x: StoriesIndex, verses: { b: string; c: number | string; v: number | string }[]): StoryMeta | undefined {
  const size = (s: StoryMeta) => s.r.reduce((a, r) => a + (r[3] - r[1]) * 25 + r[4] - r[2] + 1, 0);
  let best: { s: StoryMeta; k: number } | undefined;
  for (const s of allStories(x)) {
    const k = verses.filter((v) => s.r.some((r) => inRef(r, v))).length;
    if (k && (!best || k > best.k || (k === best.k && size(s) < size(best.s)))) best = { s, k };
  }
  return best && best.k * 2 >= verses.length ? best.s : undefined;
}

/* ───── рассказ дня ───── */

const dayNo = new Map<string, number>();
/** Который по счёту учебный день с начала (0 — первый); до начала и в день отдыха — null. */
export function storyDayIndex(iso: string): number | null {
  if (iso < STORIES_START || restReason(iso)) return null;
  const known = dayNo.get(iso);
  if (known !== undefined) return known;
  let k = 0;
  for (let d = STORIES_START; d <= iso; d = addDays(d, 1)) if (!restReason(d)) dayNo.set(d, k++);
  return dayNo.get(iso) ?? null;
}
/** Ближайший учебный день: сам день или следующий за Шабатом / праздником; до начала — первый день. */
export function storyDay(iso: string): string {
  let d = iso < STORIES_START ? STORIES_START : iso;
  while (restReason(d)) d = addDays(d, 1);
  return d;
}
/** Соседний учебный день; раньше первого — null */
export function stepDay(iso: string, dir: 1 | -1): string | null {
  let d = addDays(iso, dir);
  while (d >= STORIES_START && restReason(d)) d = addDays(d, dir);
  return d < STORIES_START ? null : d;
}
export const storyOn = (all: StoryMeta[], iso: string): StoryMeta | undefined => {
  const k = storyDayIndex(iso);
  return k === null ? undefined : all[k % all.length];
};

/* ───── «Я прочитал(а)» ───── */

export const STORIES_DONE_KEY = 'niflaot:stories-done';
const EVENT = 'niflaot:stories-done';
type Done = Record<string, number>;
const read = (): Done => {
  try {
    const s = JSON.parse(localStorage.getItem(STORIES_DONE_KEY) ?? 'null');
    return s && typeof s === 'object' ? s : {};
  } catch {
    return {};
  }
};
export const isRead = (s: Done, n: number) => (s[n] ?? 0) > 0;
export function useStoriesDone(): [Done, (n: number, on: boolean) => void] {
  const [s, set] = useState(read);
  useEffect(() => {
    const on = () => set(read());
    window.addEventListener(EVENT, on);
    window.addEventListener('storage', on);
    return () => {
      window.removeEventListener(EVENT, on);
      window.removeEventListener('storage', on);
    };
  }, []);
  const mark = useCallback((n: number, on: boolean) => {
    const x = read();
    const now = Math.floor(Date.now() / 1000);
    x[n] = on ? now : -now;
    try {
      localStorage.setItem(STORIES_DONE_KEY, JSON.stringify(x));
    } catch {}
    window.dispatchEvent(new Event(EVENT));
    if (on) (markStudied(), earn('read', `st:${n}`));
  }, []);
  return [s, mark];
}

/** Сколько рассказов прочитано (для «Моих курсов») */
export const storiesRead = () => Object.values(read()).filter((t) => t > 0).length;

/** Что читать дальше: следующий по порядку непрочитанный после последнего прочитанного, иначе первый непрочитанный; всё прочитано — undefined. */
export function nextStory(all: StoryMeta[], done: Done): StoryMeta | undefined {
  const last = all.filter((s) => isRead(done, s.n)).sort((a, b) => done[b.n] - done[a.n])[0];
  return (last && all.slice(all.indexOf(last) + 1).find((s) => !isRead(done, s.n))) ?? all.find((s) => !isRead(done, s.n));
}
