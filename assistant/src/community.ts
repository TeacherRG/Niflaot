/**
 * «Наше сообщество» — the public, aggregated side of the visit statistics (GoatCounter): in which countries people learn
 * and how many hours they have learned together. No names, no cities, no single visit: only counts, and a country shows
 * up only from MIN_COUNTRY devices, so a lone learner can't be picked out. The GoatCounter key stays in Worker secrets;
 * the answer is cached at the edge for an hour, so a crowd of readers costs GoatCounter a handful of requests a day.
 *
 * The numbers come from the events the site sends (src/core/analytics.ts):
 *   `new-device`    — once per device: its count by country = where the learners are;
 *   `active_minute` — one per minute of engaged use: its count / 60 = hours learned together (approximate).
 */
export interface CommunityEnv {
  GOATCOUNTER_API_KEY?: string;
  LIMITER?: { limit(o: { key: string }): Promise<{ success: boolean }> };
}

const API = 'https://niflaot.goatcounter.com/api/v0';
/** the events started being sent in 2026; «all time» counts from the first of January */
const SINCE = '2026-01-01T00:00:00Z';
const MIN_COUNTRY = 3;
const CACHE_SECONDS = 3600;

interface Stat { id?: string; name?: string; count?: number }
interface Hit { path?: string; count?: number }

const json = (data: unknown, status = 200, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', ...extra } });

export interface CommunityData {
  updated: string;
  /** countries with at least MIN_COUNTRY devices, the biggest first: ISO code and the number of devices */
  countries: { id: string; count: number }[];
  /** all the countries with a device, however few */
  countriesTotal: number;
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

/** minutes of engaged use in a period: how many `active_minute` events came */
async function minutes(env: CommunityEnv, start: Date, end: Date): Promise<number> {
  const body = await gc<{ hits?: Hit[] }>(env, 'stats/hits', {
    start: start.toISOString(),
    end: end.toISOString(),
    include_paths: 'active_minute',
    path_by_name: 'true',
    limit: '5',
  });
  return (body.hits ?? []).filter((h) => h.path === 'active_minute' || h.path === '/active_minute').reduce((a, h) => a + (h.count ?? 0), 0);
}

export async function collect(env: CommunityEnv, now = new Date()): Promise<CommunityData> {
  const end = new Date(now);
  end.setUTCMinutes(0, 0, 0);
  const today = new Date(end);
  today.setUTCHours(0, 0, 0, 0);
  const week = new Date(today);
  week.setUTCDate(week.getUTCDate() - 6);
  const since = new Date(SINCE);

  const [places, mToday, mWeek, mAll] = await Promise.all([
    gc<{ stats?: Stat[] }>(env, 'stats/locations', {
      start: since.toISOString(),
      end: end.toISOString(),
      include_paths: 'new-device',
      path_by_name: 'true',
      limit: '100',
    }),
    minutes(env, today, end),
    minutes(env, week, end),
    minutes(env, since, end),
  ]);

  const all = (places.stats ?? [])
    .filter((s) => /^[A-Z]{2}$/.test(s.id ?? '') && (s.count ?? 0) > 0)
    .map((s) => ({ id: s.id as string, count: s.count as number }))
    .sort((a, b) => b.count - a.count);
  const round = (m: number) => Math.round((m / 60) * 10) / 10;
  return {
    updated: end.toISOString(),
    countries: all.filter((c) => c.count >= MIN_COUNTRY),
    countriesTotal: all.length,
    hours: { today: round(mToday), week: round(mWeek), all: round(mAll) },
  };
}

export async function communityRoute(req: Request, env: CommunityEnv, ctx: { waitUntil(p: Promise<unknown>): void }): Promise<Response> {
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
    const data = await collect(env);
    const res = json(data, 200, { 'Cache-Control': `public, max-age=${CACHE_SECONDS}` });
    ctx.waitUntil(cache.put(key, res.clone()));
    return res;
  } catch {
    return json({ error: 'community_upstream_unavailable' }, 502, { 'Cache-Control': 'no-store' });
  }
}
