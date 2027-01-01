/**
 * Серия по каждой игре (владелец, 13.12.2026: «серии по каждой игре»): сколько дней подряд сыграна эта игра. Шабат серию не рвёт
 * (сайт отдыхает) и не прибавляет; сегодня ещё не сыграно — серия ждёт до конца дня. Ничего нового не хранит: дни берутся из журнала
 * игр курса «Хохма плиа» (`niflaot:chochma-games`, его пишет `markStudied` на странице игры, синхронизируется) и из записей самих
 * игр — «Слово дня», «Четвёрки» (слова, книги и колена — одна игра), «Лестница» (дни по датам), Zip (даты собранных стихов), «Лоскуты» (день последней победы),
 * «Тающий стих» и «Цепочка» (день последней игры).
 * Модуль лёгкий — его берут плитка «Игры», страница «Игры» и экран победы.
 */
import { CG_KEY, COURSE_GAMES } from './chochmaGames';

export type GameStreak = { n: number; today: boolean; best: number };
export const STREAK_GAMES = COURSE_GAMES.map((g) => g.id);
/** вехи — на экране победы ленточка «7 дней подряд!» */
export const STREAK_MILESTONES = [3, 7, 14, 30, 50, 100, 180, 365];

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const parse = (raw: string | null): any => {
  try {
    return JSON.parse(raw ?? 'null');
  } catch {
    return null;
  }
};

/** дни, когда игра `id` сыграна; `get` — чтение localStorage (в проверках — свой) */
export function gameDays(id: string, get: (k: string) => string | null): Set<string> {
  const out = new Set<string>();
  const log = parse(get(CG_KEY));
  if (log && typeof log === 'object') for (const [d, g] of Object.entries(log)) if (DATE.test(d) && Array.isArray(g) && g.includes(id)) out.add(d);
  const own = parse(get(`niflaot:${id}`));
  if (own && typeof own === 'object') {
    if (id === 'word-day' || id === 'groups' || id === 'ladder') for (const d of Object.keys(own.d ?? {})) DATE.test(d) && out.add(d);
    if (id === 'zip') for (const r of Object.values<any>(own.d ?? {})) typeof r?.[0] === 'string' && DATE.test(r[0]) && out.add(r[0]);
    if (id === 'patches' && typeof own.w === 'string' && DATE.test(own.w)) out.add(own.w);
    // «Тающий стих», «Цепочка»: день последней игры
    if ((id === 'melt' || id === 'chain') && typeof own.t === 'string' && DATE.test(own.t)) out.add(own.t);
  }
  // «Четвёрки» — одна игра в трёх видах (слова, книги и колена, одна плитка на «Играх»): день засчитывает любой из них
  if (id === 'groups') {
    for (const k of ['niflaot:book-groups', 'niflaot:tribe-groups']) {
      const x = parse(get(k));
      if (x && typeof x === 'object') for (const d of Object.keys(x.d ?? {})) DATE.test(d) && out.add(d);
    }
  }
  return out;
}

const shift = (iso: string, n: number) => new Date(Date.parse(`${iso}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
const saturday = (iso: string) => new Date(`${iso}T12:00:00Z`).getUTCDay() === 6;

/** серия до `today`: сегодня сыграно — считается; нет — серия до вчерашнего дня (ещё жива); `best` — самая длинная */
export function streakOf(days: Set<string>, today: string): GameStreak {
  const played = days.has(today);
  let n = 0;
  for (let d = played ? today : shift(today, -1), guard = 0; guard < 800; d = shift(d, -1), guard++) {
    if (days.has(d)) n++;
    else if (!saturday(d)) break;
  }
  let best = 0;
  let run = 0;
  let prev = '';
  for (const d of [...days].filter((d) => d <= today).sort()) {
    let gap = prev ? shift(prev, 1) : d;
    while (gap < d && saturday(gap)) gap = shift(gap, 1);
    run = prev && gap === d ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  }
  return { n, today: played, best: Math.max(best, n) };
}

const read = (k: string) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
/** серия игры на этом устройстве; `playedNow` — экран победы: сегодняшняя игра уже сыграна, даже если журнал ещё не записан */
export function gameStreak(id: string, today: string, playedNow = false): GameStreak {
  const days = gameDays(id, read);
  if (playedNow) days.add(today);
  return streakOf(days, today);
}
/** веха, которой серия достигла сегодня, или 0 */
export const milestoneOf = (s: GameStreak) => (s.today && STREAK_MILESTONES.includes(s.n) ? s.n : 0);
