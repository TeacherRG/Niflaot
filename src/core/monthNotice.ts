/**
 * «Итоги месяца» — the light part (App.tsx checks it on every visit): whether the window for the month that ended is due.
 * The report itself — src/core/studyReport.ts (loaded only with the window and «Моё обучение» in the Academy).
 */
import { studyDates } from './habit';

const monthOf = (iso: string) => iso.slice(0, 7);
function lastMonth(month: string) {
  const [y, m] = month.split('-').map(Number);
  const d = new Date(Date.UTC(y, m - 2, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}
const localToday = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/** Shown once per month: the last month the window was shown for (only on this device). */
export const NOTICE_KEY = 'niflaot:month-report';
/** The month to sum up now (the last one), or null: already shown, too late in the month, or nothing was studied in it. */
export function noticeDue(today = localToday(), dates: Set<string> = studyDates()): string | null {
  if (Number(today.slice(8)) > 10) return null;
  const last = lastMonth(monthOf(today));
  let seen: string | null = null;
  try {
    seen = localStorage.getItem(NOTICE_KEY);
  } catch {}
  if (seen && seen >= last) return null;
  if (![...dates].some((d) => monthOf(d) === last)) return null;
  return last;
}
export function noticeSeen(month: string) {
  try {
    localStorage.setItem(NOTICE_KEY, month);
  } catch {}
}
