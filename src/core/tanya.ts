/**
 * «Тания — урок в день» (the daily Tanya of Chitas): the portion of each day, as the Kehot edition divides it — the year starts
 * on 19 Kislev; a leap and a regular year have their own division (public/tanya/index.json, scripts/fetch-tanya.py).
 * When Cheshvan or Kislev has 29 days, the portion of the 30th is learned with the 29th (as in the Chitas booklets).
 * The text of a portion — public/tanya/text/<id>.json; its slides (if any) — public/tanya/slides/<id>/slides.json, the images in
 * R2 under `tanya-<id>/` (as the Rambam's).
 * «Я прочитал(а)» — localStorage `niflaot:tanya-done` = {<date>: time in s, unchecked — negative}, synced (as rambam-done).
 */
import { useCallback, useEffect, useState } from 'react';
import { HDate } from '@hebcal/core';
import { root } from './tanakh';
import { markStudied } from './habit';
import { earn } from './coins';
import { slideSrc, type Slide } from './rambam';

export interface TanyaText {
  id: string;
  /** the place where the portion starts: «לקוטי אמרים · פרק א» */
  where: string;
  sections: { n: number; letter: string; title?: string; paras: string[] }[];
}
interface TanyaIndex {
  src: string;
  m: Record<string, string>;
  p: Record<string, string>;
}

const hdateOf = (iso: string) => new HDate(new Date(`${iso}T12:00:00`));

/** the keys («<month>-<day>», month — as @hebcal/core) of the portions of this date, and whether the year is a leap one */
export function tanyaKeys(iso: string): { kind: 'm' | 'p'; keys: string[] } {
  const h = hdateOf(iso);
  const kind = h.isLeapYear() ? 'm' : 'p';
  const m = h.getMonth();
  const d = h.getDate();
  const keys = [`${m}-${d}`];
  if (d === 29 && h.daysInMonth() === 29) keys.push(`${m}-30`);
  return { kind, keys };
}

let index: Promise<TanyaIndex | null> | null = null;
const get = <T,>(path: string): Promise<T | null> =>
  fetch(root() + path).then(
    (r) => (r.ok ? (r.json() as Promise<T>).catch(() => null) : null),
    () => null,
  );
export const loadIndex = () => (index ??= get<TanyaIndex>('tanya/index.json'));

/** the ids of the portions of this date (one, or two when the 30th joins the 29th) */
export async function portionsOn(iso: string): Promise<string[]> {
  const ix = await loadIndex();
  if (!ix) return [];
  const { kind, keys } = tanyaKeys(iso);
  return keys.map((k) => ix[kind][k]).filter((x): x is string => !!x);
}
export const loadTanyaText = (id: string) => get<TanyaText>(`tanya/text/${id}.json`);
export const loadTanyaSlides = (id: string) => get<{ slides: Slide[] }>(`tanya/slides/${id}/slides.json`).then((x) => x?.slides ?? null);

/** слайды урока одним PDF, скачивается сразу (R2; .github/workflows/tanya-slides-pdf.yml собирает его из тех же слайдов) */
export const tanyaPdf = (id: string) => slideSrc(`tanya-${id}`, 'slides.pdf');

export const TANYA_DONE_KEY = 'niflaot:tanya-done';
const DONE_EVENT = 'niflaot:tanya-done';
export function readTanyaDone(): Record<string, number> {
  try {
    const s = JSON.parse(localStorage.getItem(TANYA_DONE_KEY) ?? 'null');
    return s && typeof s === 'object' ? s : {};
  } catch {
    return {};
  }
}
export function useTanyaDone(): [Record<string, number>, (date: string, on: boolean) => void] {
  const [s, set] = useState(readTanyaDone);
  useEffect(() => {
    const on = () => set(readTanyaDone());
    window.addEventListener(DONE_EVENT, on);
    window.addEventListener('storage', on);
    return () => {
      window.removeEventListener(DONE_EVENT, on);
      window.removeEventListener('storage', on);
    };
  }, []);
  const mark = useCallback((date: string, on: boolean) => {
    const x = readTanyaDone();
    const now = Math.floor(Date.now() / 1000);
    x[date] = on ? now : -now;
    try {
      localStorage.setItem(TANYA_DONE_KEY, JSON.stringify(x));
    } catch {}
    window.dispatchEvent(new Event(DONE_EVENT));
    if (on) (markStudied(), earn('read', `ty:${date}`));
  }, []);
  return [s, mark];
}
