/**
 * The first players of the public leaderboard (владелец, 13.12.2026: «включи таблицу лидеров, добавь 15 ботов с именами
 * на разных языках приложения — для привлечения пользователей на первое время»). The server mixes them into `/leaders`
 * (assistant/src/accounts.ts); the admin sees them marked 🤖. Their numbers are not stored: they are counted from the dates,
 * the same on every request — a bot «plays» most days (never on Shabbat), so its points, «Гематрия дня» streak and days grow
 * slowly and its streak sometimes breaks. Real players take their places in the top 20 as they come; a nickname of a bot
 * cannot be taken (`isBotNick`). Remove a bot — delete its line; remove them all — `BOTS_ON = false`.
 */

export const BOTS_ON = true;

/** the day the bots «started» (their numbers are counted from it) */
export const BOTS_START = '2026-11-15';

interface Bot {
  nick: string;
  /** how often it plays, 0–1 */
  p: number;
  /** points on a day it plays: from, to */
  pts: [number, number];
}

export const BOTS: Bot[] = [
  { nick: 'Мойше77', p: 0.93, pts: [10, 30] },
  { nick: 'Хая_Мушка', p: 0.88, pts: [7, 25] },
  { nick: 'ДовБер', p: 0.8, pts: [10, 22] },
  { nick: 'Лея-Рахель', p: 0.72, pts: [5, 20] },
  { nick: 'TorahFan', p: 0.9, pts: [7, 27] },
  { nick: 'ShmuelK', p: 0.76, pts: [5, 22] },
  { nick: 'RivkyB', p: 0.66, pts: [5, 17] },
  { nick: 'Leah_Wien', p: 0.85, pts: [7, 25] },
  { nick: 'Benjamin_M', p: 0.7, pts: [5, 20] },
  { nick: 'JonathanB', p: 0.6, pts: [5, 15] },
  { nick: 'יוסי_תורה', p: 0.91, pts: [10, 27] },
  { nick: 'שרה_לומדת', p: 0.78, pts: [5, 22] },
  { nick: 'מנחם_מענדל', p: 0.68, pts: [5, 20] },
  { nick: 'Хана_Одеса', p: 0.82, pts: [7, 22] },
  { nick: 'Давид_Львів', p: 0.63, pts: [5, 17] },
];

const LC = new Set(BOTS.map((b) => b.nick.toLowerCase()));
export const isBotNick = (nick: string) => LC.has(nick.toLowerCase());

/** a number 0–1 from a text — the same every time */
function rand(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  h ^= h >>> 13;
  h = Math.imul(h, 0x5bd1e995);
  h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}

export interface BotRow {
  nick: string;
  points: number;
  streak: number;
  days: number;
}

/** the bots' numbers on `today` (YYYY-MM-DD) */
export function botRows(today: string): BotRow[] {
  if (!BOTS_ON) return [];
  const start = Date.parse(BOTS_START + 'T12:00:00Z');
  const end = Date.parse(today + 'T12:00:00Z');
  return BOTS.map((b) => {
    let points = 0;
    let streak = 0;
    let days = 0;
    for (let t = start; t <= end; t += 864e5) {
      const d = new Date(t);
      if (d.getUTCDay() === 6) continue; // Shabbat: neither plays nor breaks
      const iso = d.toISOString().slice(0, 10);
      if (rand(b.nick + iso) < b.p) {
        days++;
        streak++;
        points += Math.round(b.pts[0] + rand(iso + b.nick) * (b.pts[1] - b.pts[0]));
      } else if (iso !== today) streak = 0; // today may still come
    }
    return { nick: b.nick, points, streak, days };
  });
}

/**
 * The account's own place (владелец, 13.12.2026: «в личном кабинете — первые 3 и место пользователя; сколько очков до первого места»):
 * `others` — everyone else's values; equal values share a place. `toFirst` / `toNext` — how many more to pass the first /
 * the next one above (0 — already first).
 */
export function placeOf(others: number[], mine: number) {
  const above = others.filter((v) => v > mine);
  const rank = above.length + 1;
  const total = others.filter((v) => v > 0).length + 1;
  const toFirst = above.length ? Math.max(...above) - mine + 1 : 0;
  const toNext = above.length ? Math.min(...above) - mine + 1 : 0;
  return { rank, total, v: mine, toFirst, toNext };
}
export type Place = ReturnType<typeof placeOf>;
