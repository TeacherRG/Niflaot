/**
 * «Сколько времени на учёбу сегодня» (owner, 08.12.2026: «в Академии отметить, а на главной маленькими цифрами на плитке
 * «Мои курсы» ~50 мин — без времени молитв, только учёба»): minutes of today's part of each chosen course — the words of
 * the text divided by the reading speed (as «≈ N мин» on the passage page: Hebrew aloud 100 words a minute, a translation
 * and commentary 180). Only courses with a part a day: the Prophets, the Writings (with Metzudat David, the passage one reads
 * now — at one's own pace the first one not read), Chassidut (Hemshech), Tanya (60 words a minute — a dense text) and the Mishneh Torah
 * (the Hebrew text and the slides, ½ min a slide), «Святой язык» (the day's goal — two lessons). «Тайна Коэлета» and the niggunim have no daily part.
 * Loads the texts of the day (public/…) — only where the numbers are shown.
 */
import { useEffect, useState } from 'react';
import type { Course, CourseChoice } from './courses';
import type { MessageKey } from '../i18n/locales/ru';

/** Hebrew words, as the Tanakh's reading time counts them (letters joined with vowels and marks) */
const heWords = (s: string) => s.replace(/⟦[^⟧]*⟧/g, '').match(/[א-ת][֑-ׇא-ת]*/g)?.length ?? 0;
const HE_WPM = 100;
/** today on this device (as localToday in tanakh.ts — that module carries the whole cycle) */
const localToday = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const SLIDE_MIN = 0.5;
/** «Святой язык»: the day's goal (20 points) — two lessons of ≈ 3–4 minutes */
const LASHON_MIN = 7;
/** «Рассказы Танаха»: a story a day, 4–8 minutes */
const STORY_MIN = 5;

export type StudyMinutes = Partial<Record<Course, number>>;

/** Tanya is dense: read slower than a verse (60 words a minute) */
const TANYA_WPM = 60;
const textMinutes = (paras: string[], slides: number, wpm = HE_WPM) => Math.max(1, Math.round(paras.reduce((a, p) => a + heWords(p), 0) / wpm + slides * SLIDE_MIN));

async function tanakhMin(choice: CourseChoice, locale: string): Promise<{ neviim?: number; ketuvim?: number; hemshech?: number }> {
  const { todayStudy, withMinutes } = await import('./todayStudy');
  const t = await withMinutes(todayStudy(locale, choice), locale);
  return { neviim: t.neviim.min, ketuvim: t.ketuvim.min, hemshech: 'min' in t.hs ? t.hs.min : undefined };
}

async function tanyaMin(today: string): Promise<number | undefined> {
  const { portionsOn, loadTanyaText, loadTanyaSlides } = await import('./tanya');
  const ids = await portionsOn(today);
  if (!ids.length) return undefined;
  const parts = await Promise.all(ids.map(async (id) => [await loadTanyaText(id), await loadTanyaSlides(id)] as const));
  const paras = parts.flatMap(([t]) => t?.sections.flatMap((s) => s.paras) ?? []);
  if (!paras.length) return undefined;
  return textMinutes(paras, parts.reduce((a, [, s]) => a + (s?.length ?? 0), 0), TANYA_WPM);
}

async function rambamMin(today: string): Promise<number | undefined> {
  const { chapterOn, loadText, loadSlides } = await import('./rambam');
  const id = chapterOn(today).id;
  const [text, slides] = await Promise.all([loadText(id), loadSlides(id)]);
  return text ? textMinutes(text.he, slides?.length ?? 0) : undefined;
}

/** today's minutes of each chosen course (a course whose part is not known — no number) */
export async function studyMinutes(choice: CourseChoice, locale: string, today: string): Promise<StudyMinutes> {
  const has = (c: Course) => choice.c.includes(c);
  const [tk, tanya, rambam] = await Promise.all([
    has('neviim') || has('ketuvim') || has('hemshech') ? tanakhMin(choice, locale).catch(() => ({})) : Promise.resolve({} as Awaited<ReturnType<typeof tanakhMin>>),
    has('tanya') ? tanyaMin(today).catch(() => undefined) : undefined,
    has('rambam') ? rambamMin(today).catch(() => undefined) : undefined,
  ]);
  const all: StudyMinutes = { ...tk, tanya, rambam, lashon: LASHON_MIN, stories: STORY_MIN };
  const out: StudyMinutes = {};
  for (const c of choice.c) if (all[c]) out[c] = all[c];
  return out;
}

export const totalMinutes = (m: StudyMinutes) => Object.values(m).reduce((a: number, v) => a + (v ?? 0), 0);

/** «≈ 50 мин» / «≈ 1 ч 10 мин» — a total rounded to 5 minutes */
export const roundTotal = (n: number) => (n < 10 ? n : Math.round(n / 5) * 5);

/** the minutes of today's study of the courses one chose (null — still counting); recounted when the choice changes */
export function useStudyMinutes(choice: CourseChoice, locale: string): StudyMinutes | null {
  const [m, setM] = useState<StudyMinutes | null>(null);
  const key = `${choice.c.join()}|${choice.pace}|${choice.years}|${choice.startDate ?? ''}|${locale}`;
  useEffect(() => {
    let live = true;
    studyMinutes(choice, locale, localToday()).then((x) => live && setM(x));
    return () => {
      live = false;
    };
    // the choice's content is the key (the object is new on every render)
  }, [key]);
  return m;
}

/** «≈ 50 мин», «≈ 1 ч 10 мин» */
export function formatMinutes(n: number, t: (k: MessageKey, p?: Record<string, string | number>) => string) {
  const r = roundTotal(n);
  return r < 60 ? t('study.min', { n: r }) : r % 60 ? t('study.hm', { h: Math.floor(r / 60), m: r % 60 }) : t('study.h', { h: r / 60 });
}
