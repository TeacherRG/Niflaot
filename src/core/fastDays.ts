/**
 * The public daytime fasts — the reminder «Завтра пост» the evening before and «Сегодня пост» at 7 in the morning
 * (owner, 15.12.2026: «отдельное напоминание вечером: завтра пост со стольких до стольких, по времени пользователя;
 * утром ещё раз, в 7»). Without dependencies: the push server (assistant/src/push.ts) builds it too, and its build has
 * no @hebcal. scripts/check-push.ts checks the table against @hebcal (diaspora and Israel are the same for these fasts).
 *
 * Tisha b'Av and Yom Kippur are not here: they begin the evening before, the message would be different.
 * The table ends in 2036 — check-push.ts warns a year before.
 */
/** localStorage of the page; the worker (which also builds this file) has none */
const ls = () => (globalThis as { localStorage?: { getItem(k: string): string | null; setItem(k: string, v: string): void } }).localStorage;
export type FastId = 'gedaliah' | 'tevet10' | 'esther' | 'tammuz17';

const LIST: [string, FastId][] = [
  ['2026-09-14', 'gedaliah'], ['2026-12-20', 'tevet10'], ['2027-03-22', 'esther'], ['2027-07-22', 'tammuz17'],
  ['2027-10-04', 'gedaliah'], ['2028-01-09', 'tevet10'], ['2028-03-09', 'esther'], ['2028-07-11', 'tammuz17'],
  ['2028-09-24', 'gedaliah'], ['2028-12-28', 'tevet10'], ['2029-02-28', 'esther'], ['2029-07-01', 'tammuz17'],
  ['2029-09-12', 'gedaliah'], ['2029-12-16', 'tevet10'], ['2030-03-18', 'esther'], ['2030-07-18', 'tammuz17'],
  ['2030-09-30', 'gedaliah'], ['2031-01-05', 'tevet10'], ['2031-03-06', 'esther'], ['2031-07-08', 'tammuz17'],
  ['2031-09-21', 'gedaliah'], ['2031-12-25', 'tevet10'], ['2032-02-25', 'esther'], ['2032-06-27', 'tammuz17'],
  ['2032-09-08', 'gedaliah'], ['2032-12-12', 'tevet10'], ['2033-03-14', 'esther'], ['2033-07-14', 'tammuz17'],
  ['2033-09-26', 'gedaliah'], ['2034-01-01', 'tevet10'], ['2034-03-02', 'esther'], ['2034-07-04', 'tammuz17'],
  ['2034-09-17', 'gedaliah'], ['2034-12-22', 'tevet10'], ['2035-03-22', 'esther'], ['2035-07-24', 'tammuz17'],
  ['2035-10-07', 'gedaliah'], ['2036-01-10', 'tevet10'], ['2036-03-12', 'esther'], ['2036-07-13', 'tammuz17'],
  ['2036-09-24', 'gedaliah'], ['2036-12-28', 'tevet10'],
];
export const FAST_DAYS: Record<string, FastId> = Object.fromEntries(LIST);

/** the morning reminder: 7:00 local (before the usual hours; the fast itself began at dawn) */
export const FAST_MORNING_HOUR = 7;

const nextDay = (iso: string) => new Date(Date.parse(`${iso}T12:00:00Z`) + 86_400_000).toISOString().slice(0, 10);

/**
 * The hour of the evening reminder before the fast `iso`: 20:00; when the eve is Shabbat (a fast moved to Sunday) or
 * Yom Tov (the eve of the Fast of Gedaliah is always the second day of Rosh Hashana) — after it has ended: 21:00,
 * in summer 23:00.
 */
export function fastEveHour(iso: string, id: FastId): number {
  const sunday = new Date(`${iso}T12:00:00Z`).getUTCDay() === 0;
  if (!sunday && id !== 'gedaliah') return 20;
  const month = Number(iso.slice(5, 7));
  return month >= 5 && month <= 8 ? 23 : 21;
}

/** Which fast reminder is due at this local date and hour: the evening before, the morning of the day, or none. */
export function fastPushDue(date: string, hour: number): { slot: 'eve' | 'morning'; fast: string; id: FastId } | null {
  if (FAST_DAYS[date] && hour === FAST_MORNING_HOUR) return { slot: 'morning', fast: date, id: FAST_DAYS[date] };
  const tomorrow = nextDay(date);
  const id = FAST_DAYS[tomorrow];
  if (id && hour === fastEveHour(tomorrow, id)) return { slot: 'eve', fast: tomorrow, id };
  return null;
}

/** The fasts of the next `days` days from `from` (YYYY-MM-DD), in order. */
export function fastsAhead(from: string, days = 400): { d: string; id: FastId }[] {
  const end = new Date(Date.parse(`${from}T12:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);
  return LIST.filter(([d]) => d >= from && d <= end).map(([d, id]) => ({ d, id }));
}

/**
 * The window «Завтра — пост» / «Сегодня — пост» on the site (owner, 19.12.2026: «времена постов — всплывающим окном,
 * уведомлением и во временах»): the eve — from 12:00 of the day before, the day — the whole fast day (FastNotice.tsx
 * itself stays closed once the fast is over). Once per slot on this device (`niflaot:fast-notice` = «<date>:<slot>»).
 */
export const FAST_NOTICE_KEY = 'niflaot:fast-notice';
export function fastNoticeDue(now = new Date()): { d: string; id: FastId; slot: 'eve' | 'day' } | null {
  const p = (n: number) => String(n).padStart(2, '0');
  const today = `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
  let hit: { d: string; id: FastId; slot: 'eve' | 'day' } | null = null;
  if (FAST_DAYS[today]) hit = { d: today, id: FAST_DAYS[today], slot: 'day' };
  else if (now.getHours() >= 12 && FAST_DAYS[nextDay(today)]) hit = { d: nextDay(today), id: FAST_DAYS[nextDay(today)], slot: 'eve' };
  if (!hit) return null;
  try {
    if (ls()?.getItem(FAST_NOTICE_KEY) === `${hit.d}:${hit.slot}`) return null;
  } catch {}
  return hit;
}
export function fastNoticeSeen(d: string, slot: string) {
  try {
    ls()?.setItem(FAST_NOTICE_KEY, `${d}:${slot}`);
  } catch {}
}
