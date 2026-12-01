/**
 * Which night of Hanukkah it is (owner, 01.12.2026: «плашка «Сегодня — N-я ночь Хануки» над столом» of «Дрейдл»), by the
 * reader's city (`currentPlace`) — the evening of a civil day already belongs to the next Jewish date. The first night is the
 * evening before 25 Kislev; eight nights. Without a sunset (no city, polar night) the evening begins at 18:00 by the device.
 * Only the number of the night and the candles — no times and no halachic rules (the calendar of the site shows the times).
 */
import { HDate, months } from '@hebcal/core';
import { addDays, isoIn, wallTime } from './clock';
import { sunTimes } from './hebcal';
import { currentPlace } from './places';

export type ChanukahDay =
  /** before the evening: tonight — night `n` */
  | { kind: 'tonight'; n: number }
  /** evening or night: it is night `n` now */
  | { kind: 'now'; n: number }
  /** the daytime of the eighth day (the last night was yesterday) */
  | { kind: 'day8' }
  /** Hanukkah begins in `days` days (up to 30) */
  | { kind: 'until'; days: number };

const atNoon = (iso: string) => new Date(`${iso}T12:00:00`);

/** The night (1–8) that a Jewish date's evening begins: 25 Kislev — 1 … 2 or 3 Tevet — 8; otherwise 0. */
export function nightOf(iso: string): number {
  const h = new HDate(atNoon(iso));
  const first = new HDate(25, months.KISLEV, h.getFullYear());
  const n = h.abs() - first.abs() + 1;
  return n >= 1 && n <= 8 ? n : 0;
}

/** The Hanukkah of `now` in the city `zone` at `lat`, `lon` (pure: `scripts/check-dreidel.ts` checks it). */
export function chanukahAt(now: Date, zone: string, lat?: number, lon?: number): ChanukahDay | null {
  const today = isoIn(now, zone);
  const sunset = lat !== undefined && lon !== undefined ? sunTimes(today, lat, lon, zone).sunset : null;
  const evening = sunset ? now >= sunset : Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: zone }).format(now)) >= 18;
  // the evening of `today` belongs to the Jewish date of tomorrow
  const n = nightOf(addDays(today, 1));
  if (n) return evening ? { kind: 'now', n } : { kind: 'tonight', n };
  if (nightOf(today) === 8 && !evening) return { kind: 'day8' };
  for (let d = 1; d <= 30; d++) if (nightOf(addDays(today, d + 1)) === 1) return { kind: 'until', days: d };
  return null;
}

/** Hanukkah now, for the reader's city. */
export function chanukahNow(now = new Date()): ChanukahDay | null {
  const { place, zone } = currentPlace();
  try {
    return chanukahAt(now, zone || 'UTC', place?.lat, place?.lon);
  } catch {
    return null;
  }
}

/** The evening of the civil day `iso`: sunset in the city, or 18:00 there without one. */
function eveningOf(iso: string, zone: string, lat?: number, lon?: number): Date {
  const sunset = lat !== undefined && lon !== undefined ? sunTimes(iso, lat, lon, zone).sunset : null;
  return sunset ?? wallTime(iso, 18, 0, zone);
}

/**
 * For the countdown «ХАНУКА! 48:45:26»: when the evening of the next night begins — before Hanukkah the first night, on a day
 * of Hanukkah tonight's; null in the evening and night (it is Hanukkah now) and when it is more than a month away.
 */
export function chanukahEveningAt(now: Date, zone: string, lat?: number, lon?: number): Date | null {
  const day = chanukahAt(now, zone, lat, lon);
  const today = isoIn(now, zone);
  if (day?.kind === 'tonight') return eveningOf(today, zone, lat, lon);
  if (day?.kind === 'until') return eveningOf(addDays(today, day.days), zone, lat, lon);
  return null;
}

/** The same, for the reader's city. */
export function chanukahEvening(now = new Date()): Date | null {
  const { place, zone } = currentPlace();
  try {
    return chanukahEveningAt(now, zone || 'UTC', place?.lat, place?.lon);
  } catch {
    return null;
  }
}
