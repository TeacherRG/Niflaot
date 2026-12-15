/**
 * «Наше сообщество» — the public, aggregated side of the visit statistics (GoatCounter): in which countries people learn
 * and how many hours they have learned together. No names, no cities, no single visit: only counts, and a country shows
 * up only from MIN_COUNTRY devices, so a lone learner can't be picked out. The GoatCounter key stays in Worker secrets;
 * the answer is cached at the edge for 15 minutes, so a crowd of readers costs GoatCounter a handful of requests a day.
 *
 * Countries — GoatCounter's visits by country (all pages; 16.12.2026 — the owner: «put the biggest real numbers», the window
 * is there to draw people in); a country shows from MIN_COUNTRY visits. Visits — `stats/total`, as on the GoatCounter dashboard. Hours — NOT from GoatCounter: it counts an event once per visitor and session, so its `active_minute` was the
 * number of sessions, not of minutes (15.12.2026: «6 hours» from 560 devices). The site counts its engaged minutes itself
 * (src/core/activeTime.ts) and sends them here in batches — `POST /community/minutes {m}`; the Worker adds them to one counter
 * per UTC day (`Accounts.addMinutes`): no device, no account, no page.
 */
export interface CommunityEnv {
  GOATCOUNTER_API_KEY?: string;
  LIMITER?: { limit(o: { key: string }): Promise<{ success: boolean }> };
}

const API = 'https://niflaot.goatcounter.com/api/v0';
/** the events started being sent in 2026; «all time» counts from the first of January */
const SINCE = '2026-01-01T00:00:00Z';
/** a country shows from this many visits: the window is for drawing people in, and a few dots from one-off visits only make it look empty */
const MIN_COUNTRY = 10;
/** the window shows only the biggest countries (the owner, 15.12.2026: «просто 10 пунктов из этой статистики») */
const MAX_COUNTRIES = 10;
const CACHE_SECONDS = 900;

interface Stat { id?: string; name?: string; count?: number }
/** minutes counted by the Worker's own counter (Accounts.minutesTotals) */
export type MinutesTotals = { today: number; week: number; all: number };
export type MinutesSource = (today: string, weekStart: string) => Promise<MinutesTotals>;
/** one batch from a page: the client sends every few minutes, so more than this is not a real batch */
export const MAX_BATCH = 30;
/**
 * The time before our own counter (it started on 15.12.2026): GoatCounter kept only the sessions, not the minutes, so the
 * owner set an approximate figure — 200 hours (15.12.2026). Added to «all time» only.
 */
export const HISTORY_MINUTES = 200 * 60;
/** our counter starts on this day; before it — the owner's estimate, 25 hours a week (15.12.2026), for «this week» only */
export const COUNTER_START = '2026-12-15';
export const HISTORY_DAY_MINUTES = Math.round((25 * 60) / 7);

const json = (data: unknown, status = 200, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', ...extra } });

export interface CommunityData {
  updated: string;
  /** countries with at least MIN_COUNTRY visits, the biggest first: ISO code and the number of visits */
  countries: { id: string; count: number }[];
  /** all the countries with a visit, however few */
  countriesTotal: number;
  /** visits (pages opened, without the site's own events): today (UTC day), the last 7 days, all time */
  visits: { today: number; week: number; all: number };
  /** hours learned together: today (UTC day), the last 7 days, all time */
  hours: { today: number; week: number; all: number };
}

async function gc<T>(env: CommunityEnv, endpoint: string, params: Record<string, string>): Promise<T> {
  const res = await fetch(`${API}/${endpoint}?${new URLSearchParams(params)}`, {
    headers: { Authorization: `Bearer ${env.GOATCOUNTER_API_KEY}`, 'Content-Type': 'application/json' },
  });
  if (!res.ok) throw new Error(`goatcounter_${res.status}`);
  return res.json() as Promise<T>;
}

export async function collect(env: CommunityEnv, counter: MinutesSource, now = new Date()): Promise<CommunityData> {
  const end = new Date(now);
  end.setUTCMinutes(0, 0, 0);
  const today = new Date(end);
  today.setUTCHours(0, 0, 0, 0);
  const week = new Date(today);
  week.setUTCDate(week.getUTCDate() - 6);
  const since = new Date(SINCE);

  const day = (d: Date) => d.toISOString().slice(0, 10);
  // visits = GoatCounter's own «visits» (`total`), the same number as on its dashboard (the owner, 15.12.2026: 7993)
  const visitsSince = async (from: Date) => {
    const t = await gc<{ total?: number }>(env, 'stats/total', { start: from.toISOString(), end: end.toISOString() });
    return Math.max(0, Math.round(t.total ?? 0));
  };
  const [places, minutes, vToday, vWeek, vAll] = await Promise.all([
    gc<{ stats?: Stat[] }>(env, 'stats/locations', { start: since.toISOString(), end: end.toISOString(), limit: '100' }),
    counter(day(today), day(week)),
    visitsSince(today),
    visitsSince(week),
    visitsSince(since),
  ]);

  const all = (places.stats ?? [])
    .filter((s) => /^[A-Z]{2}$/.test(s.id ?? '') && (s.count ?? 0) > 0)
    .map((s) => ({ id: s.id as string, count: s.count as number }))
    .sort((a, b) => b.count - a.count);
  const round = (m: number) => Math.round((m / 60) * 10) / 10;
  // the days of the last 7 that were before our counter: they count by the estimate, so the week isn't a near-empty one
  let early = 0;
  for (let d = new Date(week); day(d) < COUNTER_START && d <= today; d.setUTCDate(d.getUTCDate() + 1)) early++;
  return {
    updated: end.toISOString(),
    countries: all.filter((c) => c.count >= MIN_COUNTRY).slice(0, MAX_COUNTRIES),
    countriesTotal: all.length,
    visits: { today: vToday, week: Math.max(vWeek, vToday), all: Math.max(vAll, vWeek) },
    hours: { today: round(minutes.today), week: round(minutes.week + early * HISTORY_DAY_MINUTES), all: round(minutes.all + HISTORY_MINUTES) },
  };
}

/**
 * Learners — devices that opened the site: the `new-device` event (one per device, sent since 04.11.2026) in every country.
 * Only for the admin (the owner, 15.12.2026: «число учеников только для админа»): `GET /account/stats`, not `/community`.
 */
export async function learnersCount(env: CommunityEnv, now = new Date()): Promise<number | null> {
  if (!env.GOATCOUNTER_API_KEY) return null;
  const r = await gc<{ stats?: Stat[] }>(env, 'stats/locations', { start: new Date(SINCE).toISOString(), end: now.toISOString(), limit: '100', include_paths: 'new-device', path_by_name: 'true' }).catch(() => null);
  return r ? (r.stats ?? []).reduce((n, s) => n + (typeof s.count === 'number' && s.count > 0 ? s.count : 0), 0) : null;
}

/** a batch of engaged minutes from a page: the number only; the IP — as a hash, to cap one address a day */
export async function minutesRoute(req: Request, env: CommunityEnv, add: (day: string, ip: string, m: number) => Promise<number>, ipHash: string): Promise<Response> {
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);
  const ip = req.headers.get('CF-Connecting-IP') ?? 'unknown';
  if (env.LIMITER && !(await env.LIMITER.limit({ key: `minutes:${ip}` })).success) return json({ error: 'rate_limited' }, 429, { 'Retry-After': '60' });
  const body = (await req.json().catch(() => null)) as { m?: unknown } | null;
  const m = body?.m;
  if (typeof m !== 'number' || !Number.isInteger(m) || m < 1 || m > MAX_BATCH) return json({ error: 'bad_batch' }, 400);
  const added = await add(new Date().toISOString().slice(0, 10), ipHash, m);
  return json({ ok: true, added }, 200, { 'Cache-Control': 'no-store' });
}

export async function communityRoute(req: Request, env: CommunityEnv, counter: MinutesSource, ctx: { waitUntil(p: Promise<unknown>): void }): Promise<Response> {
  if (req.method !== 'GET') return json({ error: 'method_not_allowed' }, 405);
  if (!env.GOATCOUNTER_API_KEY) return json({ error: 'community_not_configured' }, 503, { 'Cache-Control': 'no-store' });

  // the cache key is the URL alone: one answer for everyone, whatever the origin (the CORS headers are added by the caller)
  const cache = (caches as unknown as { default: Cache }).default;
  const key = new Request(new URL('/community', req.url).toString());
  const hit = await cache.match(key);
  if (hit) return new Response(hit.body, { status: 200, headers: { 'Content-Type': 'application/json', 'Cache-Control': `public, max-age=${CACHE_SECONDS}` } });

  const ip = req.headers.get('CF-Connecting-IP') ?? 'unknown';
  if (env.LIMITER && !(await env.LIMITER.limit({ key: `community:${ip}` })).success) return json({ error: 'rate_limited' }, 429, { 'Retry-After': '60' });

  try {
    const data = await collect(env, counter);
    const res = json(data, 200, { 'Cache-Control': `public, max-age=${CACHE_SECONDS}` });
    ctx.waitUntil(cache.put(key, res.clone()));
    return res;
  } catch {
    return json({ error: 'community_upstream_unavailable' }, 502, { 'Cache-Control': 'no-store' });
  }
}
