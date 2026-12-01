/**
 * The rules of the daily reminder, without Cloudflare APIs (scripts/check-push.ts checks them in Node):
 * the hours one can pick, the languages, local time of a time zone, no notifications on Shabbat,
 * which push addresses are accepted.
 */

/** the same list as PUSH_HOURS in src/core/push.ts on the site */
export const PUSH_HOURS = [7, 8, 13, 16, 17, 19];
export const LANGS = ['ru', 'en', 'de'];
/** only real push services: the worker must never be made to post to other addresses */
const PUSH_HOSTS = /(^|\.)(fcm\.googleapis\.com|android\.googleapis\.com|push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com)$/;

/** local date (YYYY-MM-DD), weekday (0 = Sunday) and hour of a time zone */
export function localTime(tz: string, now = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'short', hour: '2-digit', hourCycle: 'h23' })
      .formatToParts(now)
      .map((p) => [p.type, p.value]),
  );
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    weekday: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday),
    hour: Number(parts.hour),
  };
}

/**
 * The evening reminder of a streak at risk (src/push.ts): at EVENING_HOUR local (21:00 for those who chose 19:00), only on a day
 * the site named (`alert` — the ordinary days the streak lives through, src/core/habit.ts streakForReminder) and only if
 * nothing was learnt that day (`done` — the last day of study the site reported).
 */
export const EVENING_HOUR = 20;
export const eveningHour = (hour: number) => (hour >= EVENING_HOUR - 1 ? EVENING_HOUR + 1 : EVENING_HOUR);
const ISO = /^\d{4}-\d{2}-\d{2}$/;
export const validDay = (d: unknown): d is string => typeof d === 'string' && ISO.test(d);
/** up to 4 days, each YYYY-MM-DD */
export const validAlert = (a: unknown): a is string[] => Array.isArray(a) && a.length <= 4 && a.every(validDay);
export const eveningDue = (s: { hour: number; alert: string | null; done: string | null; eve: string | null }, l: { hour: number; date: string; weekday: number }) => {
  if (l.hour !== eveningHour(s.hour) || restDay(l.weekday, l.hour) || s.done === l.date || s.eve === l.date) return false;
  try {
    const a = JSON.parse(s.alert ?? '[]');
    return Array.isArray(a) && a.includes(l.date);
  } catch {
    return false;
  }
};

/** Shabbat and the hours before it: no notifications */
export const restDay = (weekday: number, hour: number) => weekday === 6 || (weekday === 5 && hour >= 12);

export const validTz = (tz: unknown): tz is string => {
  if (typeof tz !== 'string' || tz.length > 64) return false;
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz });
    return true;
  } catch {
    return false;
  }
};

export function validEndpoint(e: unknown): e is string {
  if (typeof e !== 'string' || e.length > 1024) return false;
  try {
    const u = new URL(e);
    return u.protocol === 'https:' && PUSH_HOSTS.test(u.hostname);
  } catch {
    return false;
  }
}


/* accounts (src/accounts.ts) */

export const validEmail = (e: unknown): e is string => typeof e === 'string' && e.length <= 254 && /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(e);
/** 3–20 letters, digits, space, _ or -; not only digits */
export const validNick = (n: unknown): n is string =>
  typeof n === 'string' && /^[\p{L}\p{N}][\p{L}\p{N} _-]{1,18}[\p{L}\p{N}]$/u.test(n) && !/^\d+$/.test(n);

/**
 * Every route with the methods it takes (anything else: 405 with `Allow`, an unknown path: 404) — so a GET
 * never reaches a handler that reads a body, and a write is never done by a GET (a link, a mail scanner).
 */
const ROUTES: Record<string, string[]> = {
  '/config': ['GET'],
  '/chat-quota': ['POST'],
  '/code': ['POST'],
  '/login': ['POST'],
  '/google': ['POST'],
  '/newsletter/code': ['POST'],
  '/newsletter/confirm': ['POST'],
  '/newsletter/unsubscribe': ['POST'],
  '/newsletter/deliver': ['POST'],
  '/consent': ['POST'],
  '/consent/resend': ['POST'],
  '/leaders': ['GET'],
  '/stats': ['GET'],
  '/me': ['GET'],
  '/profile': ['POST'],
  '/logout': ['POST'],
  '/delete': ['POST'],
  '/progress': ['GET', 'PUT'],
  '/pushka': ['GET', 'POST'],
  '/wallet': ['GET'],
  '/wallet/init': ['POST'],
  '/wallet/earn': ['POST'],
  '/wallet/buy': ['POST'],
  '/dreidel-ticket': ['POST'],
  '/internal/dreidel/consume': ['POST'],
  '/internal/dreidel/reserve': ['POST'],
  '/internal/dreidel/settle': ['POST'],
  '/class': ['POST'],
  '/class/join': ['POST'],
  '/class/leave': ['POST'],
  '/class/remove': ['POST'],
};
/** `/class/<id>` — a teacher's view of their class */
export const methodsFor = (path: string): string[] | undefined =>
  ROUTES[path] ?? (/^\/class\/[A-Za-z0-9_-]{1,32}$/.test(path) ? ['GET'] : undefined);
