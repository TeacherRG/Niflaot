/**
 * «12 псуким» — progress: localStorage `niflaot:psukim-done` = {"<n>:p" — the puzzle assembled, "<n>:m" — the mission done,
 * "<n>:k" — known by heart: time in s, unmarked — negative}, synced with the account (mergeDone).
 * The view of the page — kids or adults — follows the site mode, the reader may switch it here (`niflaot:psukim-view`, this device).
 */
import { useCallback, useEffect, useState } from 'react';
import { markStudied } from './habit';
import { earn } from './coins';

export const PSUKIM_DONE_KEY = 'niflaot:psukim-done';
const EVENT = 'niflaot:psukim-done';
export type PasukMark = 'p' | 'm' | 'k';

export function readPsukimDone(): Record<string, number> {
  try {
    const s = JSON.parse(localStorage.getItem(PSUKIM_DONE_KEY) ?? 'null');
    return s && typeof s === 'object' && !Array.isArray(s) ? s : {};
  } catch {
    return {};
  }
}
export const isDone = (d: Record<string, number>, n: number, m: PasukMark) => (d[`${n}:${m}`] ?? 0) > 0;
/** how many of the 12 have this mark */
export const countDone = (d: Record<string, number>, m: PasukMark) => Array.from({ length: 12 }, (_, i) => i + 1).filter((n) => isDone(d, n, m)).length;
/** a pasuk is «learned» when it is known by heart */
export const learnedCount = (d = readPsukimDone()) => countDone(d, 'k');

export function usePsukimDone(): [Record<string, number>, (n: number, m: PasukMark, on: boolean) => void] {
  const [s, set] = useState(readPsukimDone);
  useEffect(() => {
    const on = () => set(readPsukimDone());
    window.addEventListener(EVENT, on);
    window.addEventListener('storage', on);
    return () => {
      window.removeEventListener(EVENT, on);
      window.removeEventListener('storage', on);
    };
  }, []);
  const mark = useCallback((n: number, m: PasukMark, on: boolean) => {
    const x = readPsukimDone();
    const now = Math.floor(Date.now() / 1000);
    if (on === isDone(x, n, m)) return;
    x[`${n}:${m}`] = on ? now : -now;
    try {
      localStorage.setItem(PSUKIM_DONE_KEY, JSON.stringify(x));
    } catch {}
    window.dispatchEvent(new Event(EVENT));
    if (on) (markStudied(), earn(m === 'p' ? 'answer' : 'read', `p12:${n}:${m}`));
  }, []);
  return [s, mark];
}

export type PsukimView = 'kids' | 'adults';
const VIEW_KEY = 'niflaot:psukim-view';
export function savedView(): PsukimView | null {
  try {
    const v = localStorage.getItem(VIEW_KEY);
    return v === 'kids' || v === 'adults' ? v : null;
  } catch {
    return null;
  }
}
export function saveView(v: PsukimView) {
  try {
    localStorage.setItem(VIEW_KEY, v);
  } catch {}
}
