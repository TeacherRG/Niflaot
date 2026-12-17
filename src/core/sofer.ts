/**
 * «Курс сойфера» (owner, 13.12.2026: «курс — „Кесет ґа-Софер“, и форма букв по Алтер Ребе, как „Мишне Тора“, со слайдами
 * к каждому симану»). The text — public/sofer/text/<unit>.json, the plan of 3 months — public/sofer/plan.json (scripts/fetch-sofer.py):
 * Keset HaSofer, simanim 1–28 (`k1` … `k28`), and after siman 5 — the forms of the letters of the Alter Rebbe, Shulchan Arukh
 * HaRav, Orach Chayim 36 (`ar36`) and the Mishnah Berurah on it (`mb36`); after Keset 28 — the writing of tefillin, Shulchan Arukh HaRav
 * and Mishnah Berurah, Orach Chayim 32 (`ar32`, `mb32`). A portion a study day (no Shabbat, festivals, 9 Av — restDays.ts), counted from SOFER_START.
 * The slides — one deck a unit (siman): public/sofer/slides/<unit>/slides.json, the images in R2 under `sofer-<unit>/`
 * (scripts/rambam-make-slides.ts, src/sofer/decks/<unit>.json); `hl` — the se'ifim (section numbers `n`).
 * «Я прочитал(а)» — localStorage `niflaot:sofer-done` = {<day number>: time in s, unchecked — negative}, synced.
 */
import { useCallback, useEffect, useState } from 'react';
import { root } from './tanakh';
import { markStudied } from './habit';
import { earn } from './coins';
import { addDays, restReason } from './restDays';
import type { Slide } from './rambam';

/** the first day of the course; at first 3 months — 77 study days (owner, 13.12.2026: «на 3 месяца»); with the Mishnah Berurah 36
 * and 32 and the Alter Rebbe 32 (owner, 17.12.2026) — 175 days, until July 2027; the first 25 days did not move */
export const SOFER_START = '2026-12-14';

export interface SoferUnit {
  id: string;
  where: string;
  title: string;
  src: 'keset' | 'sah' | 'mb';
  sections: { n: number; letter: string; title?: string; parts: string[] }[];
}
export interface SoferPlan {
  units: { id: string; where: string; title: string; src: 'keset' | 'sah' | 'mb'; n: number }[];
  /** a day: unit, from [section n, part], to [section n, part] — inclusive */
  days: { u: string; a: [number, number]; b: [number, number] }[];
}

const get = <T,>(path: string): Promise<T | null> =>
  fetch(root() + path).then(
    (r) => (r.ok ? (r.json() as Promise<T>).catch(() => null) : null),
    () => null,
  );
let plan: Promise<SoferPlan | null> | null = null;
export const loadPlan = () => (plan ??= get<SoferPlan>('sofer/plan.json'));
export const loadUnit = (id: string) => get<SoferUnit>(`sofer/text/${id}.json`);
export const loadSoferSlides = (id: string) => get<{ slides: Slide[] }>(`sofer/slides/${id}/slides.json`).then((x) => x?.slides ?? null);

export const isStudyDay = (iso: string) => !restReason(iso);

/** the number (1-based) of the course day on this date; 0 — before the start or a day of rest */
export function dayNumber(iso: string): number {
  if (iso < SOFER_START || !isStudyDay(iso)) return 0;
  let n = 0;
  for (let d = SOFER_START; d <= iso; d = addDays(d, 1)) if (isStudyDay(d)) n++;
  return n;
}
/** the date of course day n (1-based) */
export function dateOfDay(n: number): string {
  let d = SOFER_START;
  for (let k = 0; ; d = addDays(d, 1)) if (isStudyDay(d) && ++k === n) return d;
}
/** the course day to show on a date: that day, or — on a day of rest — the next study day; before the start — day 1 */
export function dayOn(iso: string): number {
  if (iso < SOFER_START) return 1;
  let d = iso;
  while (!isStudyDay(d)) d = addDays(d, 1);
  return dayNumber(d);
}

/** the part of a unit a day covers: its sections, each with only the parts of the day */
export function slice(unit: SoferUnit, day: SoferPlan['days'][number]): SoferUnit['sections'] {
  const key = (n: number, p: number) => n * 1000 + p;
  const a = key(...day.a);
  const b = key(...day.b);
  return unit.sections
    .map((s) => ({ ...s, parts: s.parts.filter((_, p) => key(s.n, p) >= a && key(s.n, p) <= b) }))
    .filter((s) => s.parts.length);
}

export const SOFER_DONE_KEY = 'niflaot:sofer-done';
const DONE_EVENT = 'niflaot:sofer-done';
export function readSoferDone(): Record<string, number> {
  try {
    const s = JSON.parse(localStorage.getItem(SOFER_DONE_KEY) ?? 'null');
    return s && typeof s === 'object' ? s : {};
  } catch {
    return {};
  }
}
/** the first course day not marked as read (own pace) */
export function firstUnread(total: number): number {
  const d = readSoferDone();
  for (let n = 1; n <= total; n++) if (!((d[n] ?? 0) > 0)) return n;
  return total;
}
export function useSoferDone(): [Record<string, number>, (day: number, on: boolean) => void] {
  const [s, set] = useState(readSoferDone);
  useEffect(() => {
    const on = () => set(readSoferDone());
    window.addEventListener(DONE_EVENT, on);
    window.addEventListener('storage', on);
    return () => {
      window.removeEventListener(DONE_EVENT, on);
      window.removeEventListener('storage', on);
    };
  }, []);
  const mark = useCallback((day: number, on: boolean) => {
    const x = readSoferDone();
    const now = Math.floor(Date.now() / 1000);
    x[day] = on ? now : -now;
    try {
      localStorage.setItem(SOFER_DONE_KEY, JSON.stringify(x));
    } catch {}
    window.dispatchEvent(new Event(DONE_EVENT));
    if (on) (markStudied(), earn('read', `sf:${day}`));
  }, []);
  return [s, mark];
}
