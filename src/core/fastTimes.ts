/**
 * The times of the coming fasts in the reader's city (src/core/fastDays.ts) — for the reminder of the service worker
 * (public/sw.js), which can't compute the sun: from dawn (`alot`) to nightfall (`tzeit`), as on the «Часы» page
 * (the Chabad profile, src/core/clock.ts). Loaded only by `savePrefs` in src/core/push.ts. No city — dates only.
 */
import { currentSpot } from './alarm';
import { isoIn, timesOf } from './clock';
import { FAST_DAYS, fastsAhead, type FastId } from './fastDays';
import type { Spot } from './clock';

const hm = (d: Date | null, zone: string) =>
  d ? new Intl.DateTimeFormat('en-GB', { timeZone: zone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d) : undefined;

export function fastTimes(now = new Date()): { d: string; id: string; s?: string; e?: string }[] {
  const spot = currentSpot();
  const zone = spot?.zone ?? Intl.DateTimeFormat().resolvedOptions().timeZone ?? 'UTC';
  return fastsAhead(isoIn(now, zone)).map(({ d, id }) => {
    if (!spot) return { d, id };
    const t = timesOf(d, spot);
    return { d, id, s: hm(t.alot, spot.zone), e: hm(t.tzeit, spot.zone) };
  });
}

/** The fast of the day `iso` (or of the day after it, `tomorrow`) with its start and end in the city — for the «Часы» page and the window. */
export function fastOf(iso: string, spot: Spot | null): { d: string; id: FastId; tomorrow: boolean; s: Date | null; e: Date | null } | null {
  const next = new Date(Date.parse(`${iso}T12:00:00Z`) + 86_400_000).toISOString().slice(0, 10);
  const d = FAST_DAYS[iso] ? iso : FAST_DAYS[next] ? next : null;
  if (!d) return null;
  const t = spot ? timesOf(d, spot) : null;
  return { d, id: FAST_DAYS[d], tomorrow: d !== iso, s: t?.alot ?? null, e: t?.tzeit ?? null };
}
