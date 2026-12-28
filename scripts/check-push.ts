/**
 * Checks of the daily reminder (part of `npm run check`): the VAPID signature of assistant/src/vapid.ts verifies
 * with its public key as JWS ES256; the server's rules (assistant/src/rules.ts) — local time, no notifications on
 * Shabbat, only real push services; the same hours on the site and on the server; public/sw.js has its build
 * placeholders.
 */
import { readFileSync } from 'node:fs';
import { dayGamesReminder } from '../src/core/zipReminder';
import { makeVapidKeys, vapidAuth } from '../assistant/src/vapid';
import { PUSH_HOURS as SERVER_HOURS, localTime, restDay, validEndpoint, validTz } from '../assistant/src/rules';

const errors: string[] = [];
const err = (s: string) => errors.push(s);
const unb64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

// VAPID: header format, claims, signature
const keys = await makeVapidKeys();
const auth = await vapidAuth('https://fcm.googleapis.com/fcm/send/abc', keys, 'mailto:office@niflaot.app', Date.parse('2026-10-11T10:00:00Z'));
const m = auth.match(/^vapid t=([\w-]+)\.([\w-]+)\.([\w-]+), k=([\w-]+)$/);
if (!m) err(`vapid: header «${auth.slice(0, 40)}…» has the wrong form`);
else {
  const [, h, b, sig, k] = m;
  const head = JSON.parse(new TextDecoder().decode(unb64(h)));
  const claims = JSON.parse(new TextDecoder().decode(unb64(b)));
  if (head.alg !== 'ES256') err('vapid: alg is not ES256');
  if (claims.aud !== 'https://fcm.googleapis.com') err(`vapid: aud ${claims.aud}`);
  if (claims.exp !== Date.parse('2026-10-11T22:00:00Z') / 1000) err('vapid: exp is not now + 12 h');
  if (unb64(k).length !== 65 || unb64(k)[0] !== 4) err('vapid: the public key is not a raw P-256 point');
  if (unb64(sig).length !== 64) err('vapid: the signature is not r‖s (64 bytes)');
  const pub = await crypto.subtle.importKey('raw', unb64(k), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, pub, unb64(sig), new TextEncoder().encode(`${h}.${b}`));
  if (!ok) err('vapid: the signature does not verify with the public key');
}

// local time and Shabbat (Vienna: UTC+2 in October)
const vienna = (iso: string) => localTime('Europe/Vienna', new Date(iso));
const cases: [string, boolean][] = [
  ['2026-10-15T15:00:00Z', false], // Thursday 17:00
  ['2026-10-16T08:30:00Z', false], // Friday 10:30
  ['2026-10-16T10:00:00Z', true], // Friday 12:00
  ['2026-10-17T05:00:00Z', true], // Shabbat 07:00
  ['2026-10-17T20:00:00Z', true], // Saturday 22:00
  ['2026-10-18T05:00:00Z', false], // Sunday 07:00
];
for (const [iso, rest] of cases) {
  const l = vienna(iso);
  if (restDay(l.weekday, l.hour) !== rest) err(`rules: ${iso} (Vienna ${l.date} ${l.hour}:00) — rest ${!rest} instead of ${rest}`);
}
if (vienna('2026-10-15T22:30:00Z').date !== '2026-10-16') err('rules: local date after midnight');
if (localTime('America/New_York', new Date('2026-10-16T02:00:00Z')).weekday !== 4) err('rules: weekday behind UTC');

for (const e of ['https://fcm.googleapis.com/fcm/send/x', 'https://updates.push.services.mozilla.com/wpush/v2/x', 'https://web.push.apple.com/x', 'https://wns2-par02p.notify.windows.com/w/?token=x'])
  if (!validEndpoint(e)) err(`rules: push service refused: ${e}`);
for (const e of ['http://fcm.googleapis.com/x', 'https://evil.com/fcm.googleapis.com', 'https://fcm.googleapis.com.evil.com/x', 'https://localhost/x', 42])
  if (validEndpoint(e)) err(`rules: not a push service accepted: ${e}`);
if (!validTz('Europe/Vienna') || validTz('Mars/Olympus') || validTz(5)) err('rules: time zone check');

// the site offers the hours the server accepts
const site = readFileSync('src/core/push.ts', 'utf8').match(/PUSH_HOURS = \[([^\]]+)\]/)?.[1].split(',').map(Number);
if (JSON.stringify(site) !== JSON.stringify(SERVER_HOURS)) err(`push hours: site ${site}, server ${SERVER_HOURS}`);

const sw = readFileSync('public/sw.js', 'utf8');
if (!sw.includes("/*__VERSION__*/ 'dev'") || !sw.includes('/*__PRECACHE__*/ []')) err('public/sw.js: no build placeholders');

// «После чего вы будете учиться?»: every anchor has an hour the server accepts and a first line in sw.js in every language
const anchors = Object.fromEntries(
  [...(readFileSync('src/core/push.ts', 'utf8').match(/ANCHORS = \{([^}]+)\}/)?.[1] ?? '').matchAll(/(\w+): (\d+)/g)].map((x) => [x[1], Number(x[2])]),
);
if (!Object.keys(anchors).length) err('push anchors: ANCHORS not found in src/core/push.ts');
for (const [a, h] of Object.entries(anchors)) {
  if (!(SERVER_HOURS as readonly number[]).includes(h)) err(`push anchor ${a}: hour ${h} is not one of the server's`);
  for (const lang of ['ru', 'en', 'de'])
    if (!new RegExp(`${lang}: \\{[^}]*\\b${a}: '`).test(sw)) err(`public/sw.js: ANCHOR_LINE.${lang}.${a} missing`);
}

// «Zip — стих Торы»: a line in every language; the reminder knows the level and the last solved day, nothing without a game
const zipLines = sw.match(/ZIP_LINE = \{([\s\S]*?)\n\};/)?.[1] ?? '';
for (const lang of ['ru', 'en', 'de'])
  if (!new RegExp(`\\b${lang}: '[^']*\\{n\\}`).test(zipLines)) err(`public/sw.js: ZIP_LINE.${lang} missing`);
{
  const { zipReminder } = await import('../src/core/zipReminder');
  const z = zipReminder(JSON.stringify({ l: 4, d: { 'Genesis 1:1': ['2026-10-30', 3, 50, 0], 'Genesis 2:3': ['2026-11-01', 4, 70, 1] } }));
  if (z?.l !== 4 || z.w !== '2026-11-01') err(`zip reminder: ${JSON.stringify(z)}`);
  if (zipReminder(null) || zipReminder('{"l":2,"d":{}}') || zipReminder('oops')) err('zip reminder: without a game there must be no line');
}

// the games of the day (public/sw.js, GAMES_LINE): only the games played before and not today, by name, in every language;
// src/core/zipReminder.ts gives the last day of each game played
{
  const code = sw.slice(sw.indexOf('const GAMES_LINE'), sw.indexOf('// «После чего вы будете учиться?»'));
  const { gamesLine } = new Function(`${code}; return { gamesLine };`)() as { gamesLine: (lang: string, g: unknown, today: string) => string };
  const today = '2026-12-13';
  if (gamesLine('ru', undefined, today)) err('GAMES_LINE: a line for a player who never played');
  if (gamesLine('ru', { wd: today, gr: today }, today)) err('GAMES_LINE: a line though all were played today');
  const ru = gamesLine('ru', { wd: '2026-12-12', gr: today, wl: '2026-12-01' }, today);
  if (ru !== 'Игры дня ждут: «Слово дня», «Лестница слов»') err(`GAMES_LINE.ru: ${ru}`);
  for (const lang of ['en', 'de']) if (!gamesLine(lang, { wd: '2026-12-12' }, today)) err(`GAMES_LINE.${lang} missing`);
  const store: Record<string, string> = {
    'niflaot:word-day': JSON.stringify({ d: { '2026-12-10': 3, '2026-12-11': 0 }, cur: { d: '2026-12-12', g: [] } }),
    'niflaot:ladder': JSON.stringify({ d: {} }),
  };
  const g = dayGamesReminder((k) => store[k] ?? null);
  if (g?.wd !== '2026-12-12' || 'gr' in (g ?? {}) || 'wl' in (g ?? {})) err(`dayGamesReminder: ${JSON.stringify(g)}`);
  if (dayGamesReminder(() => null) !== undefined) err('dayGamesReminder: something for a player who never played');
}

// the hook of the message (public/sw.js): praise when already learnt today, «don't break the streak» while it is alive
// (Shabbat between doesn't break it), else a motto — the same number of mottos in every language
{
  const code = sw.slice(sw.indexOf('const STREAK_LINE'), sw.indexOf('const dayNumber'));
  const { hookLine, MOTTO } = new Function(`${code}; return { hookLine, MOTTO };`)() as {
    hookLine: (lang: string, st: unknown, today: string, n: number) => string;
    MOTTO: Record<string, string[]>;
  };
  if (!(MOTTO.ru.length >= 7 && MOTTO.en.length === MOTTO.ru.length && MOTTO.de.length === MOTTO.ru.length)) err('sw.js: MOTTO — the same number in every language');
  for (const lang of ['ru', 'en', 'de']) for (const m of MOTTO[lang]) if (m.length > 80) err(`sw.js: MOTTO too long: ${m}`);
  const cases: [unknown, string, RegExp][] = [
    [{ s: 5, d: '2026-11-10', keep: '2026-11-11' }, '2026-11-10', /уже учились · серия 5/],
    [{ s: 5, d: '2026-11-09', keep: '2026-11-10' }, '2026-11-10', /5 дн\. подряд/],
    [{ s: 1, d: '2026-11-09', keep: '2026-11-10' }, '2026-11-10', /второй день/],
    [{ s: 5, d: '2026-11-08', keep: '2026-11-09' }, '2026-11-10', /^(?!.*подряд)/],
    [{ s: 9, d: '2027-01-04', keep: '2027-01-05', ice: '2027-01-06' }, '2027-01-06', /Заморозка сохранила вашу серию \(9/],
    [{ s: 9, d: '2027-01-04', keep: '2027-01-05', ice: '2027-01-06' }, '2027-01-07', /^(?!.*сери[юя] \()/],
    [null, '2026-11-10', /^(?!.*серия)/],
  ];
  for (const [st, today, re] of cases) if (!re.test(hookLine('ru', st, today, 0))) err(`sw.js hook ${JSON.stringify(st)} ${today}: ${hookLine('ru', st, today, 0)}`);
  // the streak for the reminder: learnt Fri 6.11 and Sun 8.11 (Shabbat between) — 2 days, continues on Mon 9.11
  const store: Record<string, string> = { 'niflaot:study-days': JSON.stringify({ '2026-11-06': 1, '2026-11-08': 1 }) };
  const g = globalThis as { localStorage?: unknown };
  const had = g.localStorage;
  g.localStorage = { getItem: (k: string) => store[k] ?? null, setItem: (k: string, v: string) => void (store[k] = v), removeItem: (k: string) => void delete store[k] };
  const { streakForReminder } = await import('../src/core/habit');
  const r = streakForReminder('2026-11-08');
  if (r?.s !== 2 || r.d !== '2026-11-08' || r.keep !== '2026-11-09') err(`streakForReminder: ${JSON.stringify(r)}`);
  store['niflaot:study-days'] = JSON.stringify({ '2026-11-05': 1, '2026-11-06': 1 });
  const f = streakForReminder('2026-11-06');
  if (f?.keep !== '2026-11-08') err(`streakForReminder over Shabbat: ${JSON.stringify(f)}`);
  // a freeze in reserve: 8 days in a row (3–11.1.2027 without Shabbat 9.1) — 12.1 goes on, and 13.1 with the freeze
  const log = (days: string[]) => (store['niflaot:study-days'] = JSON.stringify(Object.fromEntries(days.map((d) => [d, 1]))));
  const eight = ['03', '04', '05', '06', '07', '08', '10', '11'].map((d) => `2027-01-${d}`);
  log(eight);
  const ice = streakForReminder('2027-01-11');
  if (ice?.keep !== '2027-01-12' || ice.ice !== '2027-01-13') err(`streakForReminder with a freeze: ${JSON.stringify(ice)}`);
  // the window «Серия сохранена»: the next day, once
  const { freezeDue, freezeSeen } = await import('../src/core/habit');
  if (freezeDue('2027-01-12')) err('freeze: the window before anything was missed');
  const due = freezeDue('2027-01-13');
  if (due?.days.join() !== '2027-01-12' || due.streak !== 8 || due.left !== 0 || due.today) err(`freeze: the window the next day ${JSON.stringify(due)}`);
  freezeSeen('2027-01-12');
  if (freezeDue('2027-01-13')) err('freeze: the window twice');
  g.localStorage = had;
}

// «Учёба каждый день» (src/core/habit.ts): Shabbat doesn't break the streak, a missed weekday does
const { habitStats } = await import('../src/core/habit');
const st = (days: string[], today: string) => habitStats(new Set(days), today);
// Thu 22.10, Fri 23.10, (Shabbat 24.10), Sun 25.10 — today Mon 26.10, not yet learnt
let hs = st(['2026-10-22', '2026-10-23', '2026-10-25'], '2026-10-26');
if (hs.streak !== 3 || hs.today || hs.back) err(`habit: streak over Shabbat ${JSON.stringify(hs)}`);
hs = st(['2026-10-22', '2026-10-23', '2026-10-25', '2026-10-26'], '2026-10-26');
if (hs.streak !== 4 || !hs.today || hs.best !== 4 || hs.total !== 4) err(`habit: today counted ${JSON.stringify(hs)}`);
// Tue 20.10 missed: the streak starts again on Wed
hs = st(['2026-10-19', '2026-10-21', '2026-10-22'], '2026-10-22');
if (hs.streak !== 2 || hs.best !== 2) err(`habit: a missed weekday breaks it ${JSON.stringify(hs)}`);
hs = st(['2026-10-19'], '2026-10-22');
if (hs.streak !== 0 || !hs.back || hs.repair) err(`habit: two missed days break it ${JSON.stringify(hs)}`);
// «Восполнить»: one missed weekday after a streak — made up, the streak goes on; two missed — not; once in 30 days
hs = st(['2026-10-15', '2026-10-16', '2026-10-18'], '2026-10-20');
if (hs.repair?.day !== '2026-10-19' || hs.repair.streak !== 4) err(`habit: repair over Shabbat ${JSON.stringify(hs)}`);
hs = st(['2026-10-15', '2026-10-16'], '2026-10-21');
if (hs.repair || !hs.back) err(`habit: two missed days are not made up ${JSON.stringify(hs)}`);
if (habitStats(new Set(['2026-10-18']), '2026-10-20', 1).repair) err('habit: a second repair within 30 days');
hs = st(['2026-10-01'], '2026-10-22');
if (hs.repair || !hs.back) err(`habit: «С возвращением» ${JSON.stringify(hs)}`);
// freezes: one for every 7 days of the streak, two at most; a missed study day spends one by itself and doesn't add to the streak
{
  const { addDays, restReason } = await import('../src/core/restDays');
  const run = (from: string, n: number) => {
    const out: string[] = [];
    for (let d = from; out.length < n; d = addDays(d, 1)) if (!restReason(d)) out.push(d);
    return out;
  };
  const next = (d: string, n = 1) => run(addDays(d, 1), n)[n - 1];
  for (const [n, f] of [[6, 0], [7, 1], [13, 1], [14, 2], [30, 2]]) {
    const d = run('2027-01-03', n);
    const h = st(d, d[n - 1]);
    if (h.freezes !== f || h.streak !== n) err(`freeze: ${n} days — ${JSON.stringify(h)}`);
  }
  const d14 = run('2027-01-03', 14);
  const last = d14[13];
  let h = st(d14, next(last, 3)); // two missed — both frozen
  if (h.streak !== 14 || h.freezes !== 0 || h.frozen.length !== 2 || h.back) err(`freeze: two missed days ${JSON.stringify(h)}`);
  h = st([...d14, next(last, 3)], next(last, 3));
  if (h.streak !== 15 || h.total !== 15) err(`freeze: frozen days are not counted ${JSON.stringify(h)}`);
  h = st(d14, next(last, 4)); // the third is not covered: made up — the streak goes on
  if (h.streak !== 0 || h.repair?.day !== next(last, 3) || h.repair.streak !== 15) err(`freeze: the third missed day ${JSON.stringify(h)}`);
  h = st(d14, next(last, 5));
  if (h.streak !== 0 || h.repair || !h.back) err(`freeze: four missed days ${JSON.stringify(h)}`);
  h = st(run('2026-10-25', 20).filter((d) => d !== '2026-11-10'), '2026-11-12'); // before the freezes a missed day broke it
  if (h.frozen.length || h.streak > 3) err(`freeze: before FREEZE_START ${JSON.stringify(h)}`);
}

// The fast reminder (src/core/fastDays.ts): the table = @hebcal's public daytime fasts, the evening reminder after Shabbat /
// Yom Tov in the cities of the readers, the morning at 7, the texts of the service worker
{
  const { FAST_DAYS, fastPushDue, fastEveHour } = await import('../src/core/fastDays');
  const { HebrewCalendar, flags, Location, HDate } = await import('@hebcal/core');
  const { dayTimes } = await import('../src/core/hebcal');
  const ID: Record<string, string> = { 'Tzom Gedaliah': 'gedaliah', "Asara B'Tevet": 'tevet10', "Ta'anit Esther": 'esther', 'Tzom Tammuz': 'tammuz17' };
  const want: Record<string, string> = {};
  for (const e of HebrewCalendar.calendar({ start: new Date(2026, 8, 1), end: new Date(2036, 11, 31), il: false, noModern: true }))
    if (e.getFlags() & flags.MINOR_FAST && ID[e.getDesc()]) want[e.getDate().greg().toISOString().slice(0, 10)] = ID[e.getDesc()];
  if (JSON.stringify(want) !== JSON.stringify(FAST_DAYS)) err('fasts: the table of src/core/fastDays.ts differs from @hebcal');
  const last = Object.keys(FAST_DAYS).at(-1)!;
  if (Date.parse(last) - Date.now() < 365 * 864e5) console.warn(`⚠ fasts: the table ends ${last} — add the next years`);
  void Location; void HDate;
  // the evening before: after the end of Shabbat / Yom Tov (the sun 8.5° below) in these cities
  const cities: [string, number, number, string][] = [
    ['Vienna', 48.21, 16.37, 'Europe/Vienna'], ['Berlin', 52.52, 13.4, 'Europe/Berlin'], ['Kyiv', 50.45, 30.52, 'Europe/Kyiv'],
    ['Jerusalem', 31.78, 35.22, 'Asia/Jerusalem'], ['New York', 40.71, -74.01, 'America/New_York'], ['Moscow', 55.76, 37.62, 'Europe/Moscow'],
  ];
  for (const [d, id] of Object.entries(FAST_DAYS)) {
    const h = fastEveHour(d, id);
    const eve = new Date(Date.parse(`${d}T12:00:00Z`) - 864e5).toISOString().slice(0, 10);
    if (h === 20) continue;
    for (const [name, lat, lon, tz] of cities) {
      const end = dayTimes(eve, lat, lon, tz).shabbatEnd;
      const at = Date.parse(`${eve}T00:00:00Z`);
      const hourThere = end ? Number(new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', hourCycle: 'h23' }).format(end)) : 99;
      if (hourThere >= h) err(`fasts: ${d} ${id} — the evening reminder at ${h}:00 comes before the end of Shabbat / Yom Tov in ${name}`);
      void at;
    }
  }
  const due = (date: string, hour: number) => JSON.stringify(fastPushDue(date, hour));
  if (due('2026-12-19', 21) !== JSON.stringify({ slot: 'eve', fast: '2026-12-20', id: 'tevet10' })) err('fasts: 10 Tevet 5787 — the evening (Motzaei Shabbat) at 21:00');
  if (due('2026-12-19', 20) !== 'null') err('fasts: no reminder at 20:00 on Shabbat');
  if (due('2026-12-20', 7) !== JSON.stringify({ slot: 'morning', fast: '2026-12-20', id: 'tevet10' })) err('fasts: the morning of 10 Tevet at 7:00');
  if (due('2027-03-21', 20) !== JSON.stringify({ slot: 'eve', fast: '2027-03-22', id: 'esther' })) err('fasts: the Fast of Esther — the evening before at 20:00');
  if (due('2026-12-16', 7) !== 'null') err('fasts: a weekday without a fast');
  for (const k of ['FAST_NAME', 'FAST_TEXT', 'niflaot-fast']) if (!sw.includes(k)) err(`fasts: public/sw.js has no ${k}`);
  for (const id of new Set(Object.values(FAST_DAYS))) for (const l of ['ru', 'en', 'de']) if (!new RegExp(`${l}: \\{[^\\n]*${id}:`).test(sw)) err(`fasts: sw.js — no name of ${id} in ${l}`);
}

if (errors.length) {
  console.error(errors.map((e) => '✗ ' + e).join('\n'));
  process.exit(1);
}
console.log('✓ daily reminder: VAPID signature, Shabbat rules, push services, hours, anchors, service worker, study streak, fast reminders');
