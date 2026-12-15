/**
 * «Наше сообщество» (src/core/community.ts, assistant/src/community.ts): the answer is checked on both ends, with no network —
 * GoatCounter is a stub. Run: npx tsx scripts/check-community.ts (part of `npm run check`).
 */
import { collect, HISTORY_DAY_MINUTES, HISTORY_MINUTES, minutesRoute, MAX_BATCH } from '../assistant/src/community';
import { countryName, flag, formatHours, normCommunity } from '../src/core/communityData';
import { LAND, LATLNG, MAP_H, MAP_W, project } from '../src/core/worldMap';

let failed = 0;
const ok = (cond: boolean, what: string) => {
  if (!cond) {
    failed++;
    console.error(`✗ ${what}`);
  }
};

// ── the Worker: what it asks GoatCounter and what it lets out ─────────────────────────────────────────────────────────────────
const calls: URL[] = [];
const realFetch = globalThis.fetch;
globalThis.fetch = (async (input: RequestInfo | URL) => {
  const url = new URL(String(input));
  calls.push(url);
  const body = url.pathname.endsWith('/stats/total')
    ? { total: Date.parse(url.searchParams.get('start') ?? '') < Date.parse('2026-12-01') ? 7900 : 120, total_events: Date.parse(url.searchParams.get('start') ?? '') < Date.parse('2026-12-01') ? 166 : 20 }
    : url.pathname.endsWith('/stats/locations') && url.searchParams.get('include_paths') === 'new-device'
    ? { stats: [{ id: 'UA', count: 147 }, { id: 'AT', count: 87 }, { id: 'LV', count: 2 }, { id: 'US', count: 0 }] }
    : url.pathname.endsWith('/stats/locations')
    ? { stats: [{ id: 'AT', count: 1657 }, { id: 'UA', count: 2174 }, { id: 'LV', count: 9 }, { id: 'IL', count: 10 }, { id: 'xx', count: 9 }, { id: 'US', count: 0 }] }
    : { hits: [] };
  return new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } });
}) as typeof fetch;

const asked: string[][] = [];
const data = await collect({ GOATCOUNTER_API_KEY: 'test' }, async (today, weekStart) => {
  asked.push([today, weekStart]);
  return { today: 342, week: 342, all: 6780 };
}, new Date('2026-12-15T13:40:00Z'));
globalThis.fetch = realFetch;

const places = calls.find((u) => u.pathname.endsWith('/stats/locations') && !u.searchParams.has('include_paths'));
ok(!!places && !places.searchParams.has('include_paths'), 'countries: by all the visits, not only by one event');
ok(!calls.some((u) => u.pathname.endsWith('/stats/hits')), 'hours: not from GoatCounter (it counts an event once per session, not per minute)');
ok(JSON.stringify(asked) === '[["2026-12-15","2026-12-09"]]', `hours: our own counter, today and the last 7 days (asked ${JSON.stringify(asked)})`);
ok(data.countries.map((c) => c.id).join() === 'UA,AT,IL', 'a country shows from 10 visits (LV with 9 stays out), the biggest first, no bad codes');
ok(data.countriesTotal === 4, 'countriesTotal counts every country with a device (AT, UA, LV, IL; not «xx», not a zero)');
ok(data.hours.today === 5.7 && data.hours.week === Math.round(((342 + 6 * HISTORY_DAY_MINUTES) / 60) * 10) / 10 && data.hours.all === Math.round(((6780 + HISTORY_MINUTES) / 60) * 10) / 10, `hours = minutes / 60, one decimal (got ${JSON.stringify(data.hours)})`);
ok(data.visits.all === 7900 && data.visits.today === 120 && data.visits.week === 120, `visits = GoatCounter total as is (got ${JSON.stringify(data.visits)})`);
ok(data.learners === 236, `learners = all the devices of the new-device event, every country (got ${data.learners})`);
ok(data.countries.length <= 10, 'at most 10 countries are let out');
ok(data.updated === '2026-12-15T13:00:00.000Z', 'counted up to the full hour');

// ── the minutes: a batch is a number 1…MAX_BATCH, nothing else reaches the counter ─────────────────────────────────────────────
const added: number[] = [];
const post = (body: unknown, method = 'POST') =>
  minutesRoute(new Request('https://w/community/minutes', { method, body: method === 'POST' ? JSON.stringify(body) : undefined }), {}, async (_d, _ip, m) => {
    added.push(m);
    return m;
  }, 'hash');
ok((await post({ m: 5 })).status === 200 && added.join() === '5', 'a batch of 5 minutes is counted');
for (const bad of [{ m: 0 }, { m: -1 }, { m: 2.5 }, { m: MAX_BATCH + 1 }, { m: '5' }, {}, null])
  ok((await post(bad)).status === 400, `a bad batch is refused: ${JSON.stringify(bad)}`);
ok((await post(null, 'GET')).status === 405, 'minutes: POST only');
ok(added.length === 1, 'refused batches add nothing');

// ── the site: only a well-formed answer is used ───────────────────────────────────────────────────────────────────────────────
const good = normCommunity(JSON.parse(JSON.stringify(data)));
ok(!!good && good.countries.length === 3 && good.hours.all === data.hours.all, 'the Worker\'s answer passes the site\'s check');
ok(good?.learners === 236 && normCommunity({ ...data, learners: undefined })?.learners === null, 'learners: passed on, or null in an old answer');
ok(normCommunity(null) === null && normCommunity({}) === null && normCommunity('x') === null, 'junk is refused');
ok(normCommunity({ ...data, countries: [{ id: 'at', count: 5 }] }) === null, 'a country code must be two capitals');
ok(normCommunity({ ...data, countries: [{ id: 'AT', count: -1 }] }) === null, 'a negative count is refused');
ok(normCommunity({ ...data, hours: { today: NaN, week: 1, all: 1 } }) === null, 'NaN hours are refused');
ok(normCommunity({ ...data, countries: [{ id: 'UA', count: 3 }, { id: 'AT', count: 9 }] })?.countries[0].id === 'AT', 'sorted by count');

// ── small helpers and the map ──────────────────────────────────────────────────────────────────────────────────────────────
ok(flag('AT') === '🇦🇹' && flag('il') === '' && flag('UA') === '🇺🇦', 'flag from the ISO code');
ok(countryName('AT', 'en') === 'Austria' && countryName('AT', 'ru') === 'Австрия' && countryName('AT', 'de') === 'Österreich', 'country names by the language of the site');
ok(formatHours(5.74, 'ru') === '5,7' && formatHours(1034.2, 'en') === '1,034', 'hours: a decimal while small, whole later');
ok(LAND.startsWith('M') && LAND.length > 20000, 'the land path is there');
const [ax, ay] = project(LATLNG.AT[0], LATLNG.AT[1]);
ok(ax > 520 && ax < 560 && ay > 100 && ay < 140, `Austria lies in the middle of Europe on the map (${ax.toFixed(0)}, ${ay.toFixed(0)})`);
ok(project(84, -180)[0] === 0 && project(84, -180)[1] === 0 && Math.round(project(-58, 180)[0]) === MAP_W && Math.round(project(-58, 180)[1] * 10) / 10 === MAP_H, 'the corners of the window');
ok(['AT', 'UA', 'US', 'IL', 'DE', 'RU', 'AR'].every((c) => LATLNG[c]), 'the countries of our learners have a place');

if (failed) {
  console.error(`\ncheck-community: ${failed} failed`);
  process.exit(1);
}
console.log('check-community: ok');

// a week fully after the counter started: no estimate in it
globalThis.fetch = (async () => new Response(JSON.stringify({ stats: [] }), { status: 200 })) as typeof fetch;
const later = await collect({ GOATCOUNTER_API_KEY: 'test' }, async () => ({ today: 60, week: 600, all: 6000 }), new Date('2026-12-30T10:00:00Z'));
if (later.hours.week !== 10) {
  console.error(`✗ a week after the counter's start is counted as is (got ${later.hours.week})`);
  process.exit(1);
}
