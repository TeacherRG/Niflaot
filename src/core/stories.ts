/**
 * «Рассказы Танаха» — 114 пересказов всех Пророков и Писаний для детей и семьи (владелец, 28.12.2026; тексты — из его
 * репозитория DailyTanakh), пока только по-русски. Данные — `public/stories/`: `index.json` (книги и список: название,
 * минуты, места в Танахе) и `<n>.json` (сам рассказ). Правят прямо эти файлы; проверка — scripts/check-stories.ts.
 *
 * «Я прочитал(а)» — `niflaot:stories-done` = { <номер>: время, с; снятая — со знаком минус }, синхронизируется (`mergeDone`).
 */
import { useCallback, useEffect, useState } from 'react';
import { root } from './tanakh';
import { markStudied } from './habit';
import { earn } from './coins';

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

/** рассказы есть только по-русски (и на украинском сайте — его содержание русское) */
export const storiesIn = (locale: string) => locale === 'ru';

const get = <T,>(path: string): Promise<T | null> =>
  fetch(root() + path).then(
    (r) => (r.ok ? r.json().catch(() => null) : null),
    () => null,
  );
let index: Promise<StoriesIndex | null> | null = null;
export const loadStories = () =>
  (index ??= get<StoriesIndex>('stories/index.json').then((x) => {
    if (!x) index = null; // без сети — попробуем ещё раз при следующем заходе
    return x;
  }));
export const loadStory = (n: number) => get<Story>(`stories/${n}.json`);

export const allStories = (x: StoriesIndex): StoryMeta[] => x.books.flatMap((b) => b.stories);

export function useStories(on = true): StoriesIndex | null | undefined {
  const [x, set] = useState<StoriesIndex | null | undefined>(undefined);
  useEffect(() => {
    if (!on) return;
    let live = true;
    loadStories().then((v) => live && set(v));
    return () => {
      live = false;
    };
  }, [on]);
  return x;
}

const inRef = ([b, c1, v1, c2, v2]: StoryRef, v: { b: string; c: number | string; v: number | string }) => {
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

/** Что читать дальше: следующий непрочитанный после последнего прочитанного, иначе первый непрочитанный; всё прочитано — undefined. */
export function nextStory(all: StoryMeta[], done: Done): StoryMeta | undefined {
  const last = all.filter((s) => isRead(done, s.n)).sort((a, b) => done[b.n] - done[a.n])[0];
  return (last && all.find((s) => s.n > last.n && !isRead(done, s.n))) ?? all.find((s) => !isRead(done, s.n));
}
