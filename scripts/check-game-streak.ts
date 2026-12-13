/**
 * Серия по каждой игре (src/core/gameStreak.ts) — в `npm run check`: дни из журнала курса и из записей игр, Шабат не рвёт серию,
 * сегодня не сыграно — серия жива до конца дня, пропуск будня — рвёт; лучшая серия; вехи; тексты на всех языках.
 */
import { gameDays, streakOf, milestoneOf, STREAK_GAMES } from '../src/core/gameStreak';
import { CG_KEY } from '../src/core/chochmaGames';
import ru from '../src/i18n/locales/ru';
import en from '../src/i18n/locales/en';
import de from '../src/i18n/locales/de';
import he from '../src/i18n/locales/he';
import uk from '../src/i18n/locales/uk';

const errors: string[] = [];
const eq = (what: string, got: unknown, want: unknown) => JSON.stringify(got) !== JSON.stringify(want) && errors.push(`${what}: ${JSON.stringify(got)} ≠ ${JSON.stringify(want)}`);

// 2026-12-13 — воскресенье; 12-12 — Шабат
const s = (d: string[], today: string) => streakOf(new Set(d), today);
eq('played today, Friday before Shabbat', s(['2026-12-10', '2026-12-11', '2026-12-13'], '2026-12-13'), { n: 3, today: true, best: 3 });
eq('not yet today — alive', s(['2026-12-10', '2026-12-11'], '2026-12-13'), { n: 2, today: false, best: 2 });
eq('a weekday missed — broken', s(['2026-12-09', '2026-12-11'], '2026-12-13'), { n: 1, today: false, best: 1 });
eq('missed yesterday and today — 0', s(['2026-12-08', '2026-12-09'], '2026-12-11'), { n: 0, today: false, best: 2 });
eq('best of an old run', s(['2026-11-01', '2026-11-02', '2026-11-03', '2026-11-04', '2026-12-13'], '2026-12-13'), { n: 1, today: true, best: 4 });
eq('future days ignored', s(['2026-12-14'], '2026-12-13'), { n: 0, today: false, best: 0 });
eq('milestone 3', milestoneOf({ n: 3, today: true, best: 3 }), 3);
eq('no milestone if not today', milestoneOf({ n: 7, today: false, best: 7 }), 0);

// дни игр: журнал курса + записи игр
const store: Record<string, string> = {
  [CG_KEY]: JSON.stringify({ '2026-12-10': ['zip', 'melt'], '2026-12-11': ['groups'] }),
  'niflaot:word-day': JSON.stringify({ d: { '2026-12-09': 3 } }),
  'niflaot:groups': JSON.stringify({ d: { '2026-12-10': [1, 1] } }),
  'niflaot:zip': JSON.stringify({ d: { 'gen 1:1': ['2026-12-11', 3, 40, 0] } }),
  'niflaot:patches': JSON.stringify({ w: '2026-12-13', g: 4 }),
  'niflaot:chain': JSON.stringify({ t: '2026-12-13' }),
};
const get = (k: string) => store[k] ?? null;
eq('zip days', [...gameDays('zip', get)].sort(), ['2026-12-10', '2026-12-11']);
eq('groups days', [...gameDays('groups', get)].sort(), ['2026-12-10', '2026-12-11']);
eq('word-day days', [...gameDays('word-day', get)], ['2026-12-09']);
eq('patches days', [...gameDays('patches', get)], ['2026-12-13']);
eq('chain days', [...gameDays('chain', get)], ['2026-12-13']);
eq('broken storage', [...gameDays('zip', () => '{not json')], []);
eq('games', STREAK_GAMES.length, 7);

for (const [l, m] of Object.entries({ ru, en, de, he, uk }) as [string, Record<string, unknown>][])
  for (const k of ['win.gameStreak', 'gs.on', 'gs.keep', 'gs.mile']) if (!m[k]) errors.push(`${l}: no ${k}`);

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log('check-game-streak: streaks of every game ok');
