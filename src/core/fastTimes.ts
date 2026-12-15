/**
 * The times of the coming fasts in the reader's city (src/core/fastDays.ts) — for the reminder of the service worker
 * (public/sw.js), which can't compute the sun: from dawn (`alot`) to nightfall (`tzeit`), as on the «Часы» page
 * (the Chabad profile, src/core/clock.ts). Loaded only by `savePrefs` in src/core/push.ts. No city — dates only.
 */
import { currentSpot } from './alarm';
import { isoIn, timesOf } from './clock';
import { fastsAhead } from './fastDays';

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
