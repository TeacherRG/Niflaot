/**
 * «Учёба каждый день» — одна учебная серия по всем разделам сайта (идея «петли привычки»: сигнал — напоминание,
 * действие — ежедневный минимум, награда — ✓ дня и серия). День засчитан, если в этот день сделано хоть что-то:
 * загадка урока, «Гематрия дня», отрывок Пророков / Писаний или Хасидута, вопросы, «Проверь себя», слова.
 * Шабат, праздники и 9 ава серию не рвут (src/core/restDays.ts); учёба в такой день тоже засчитывается.
 * **Восполнить пропуск** (как ташлумин — восполнение пропущенной молитвы): один пропущенный учебный день за последнюю
 * неделю раз в 30 дней можно восполнить — игрок нажимает «Восполнить», и следующее его дело (вчерашний
 * отрывок, «Слова Торы»…) засчитывается за пропущенный день; серия продолжается.
 *
 * **Заслуга (זְכוּת)** — защита серии (как «заморозка» в приложениях; «Тора защищает и спасает», Сота 21а): за первые
 * 3 дня подряд — первая заслуга, потом за каждые 7 дней учёбы подряд — ещё одна, держать можно `ZECHUT_MAX` (2).
 * Пропущен учебный день — заслуга сохраняет серию сама (серия не растёт, но и не сгорает); заслуг нет — восполнить пропуск
 * ещё можно (выше). Заслуги не хранятся: они **выводятся из журнала дней** (`walk`) — поэтому одинаковы на всех устройствах.
 *
 * localStorage `niflaot:study-days` = { "YYYY-MM-DD": 1 — учился, 2 — восполнен } (по дате устройства), синхронизируется с аккаунтом
 * (src/core/sync.ts, слияние — все дни обеих копий). Дни до появления журнала берутся из отметок с временем
 * («Я прочитал(а)», слова, «Гематрия дня»), так что серия не начинается с нуля.
 * Модуль без тяжёлых импортов: его вызывают все места, где игрок что-то сделал.
 */
import { useEffect, useState } from 'react';
import { track } from './analytics';
import { addDays, restReason } from './restDays';

export const STUDY_KEY = 'niflaot:study-days';
export const STUDY_EVENT = 'niflaot:study';
const EVENT = STUDY_EVENT;
/** «Гематрия дня» №1 (src/core/daily.ts) */
export const DAILY_START = '2026-10-11';

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const todayIso = () => iso(new Date());
/** «Восполнить» нажато: { day — пропущенный, on — когда нажато }; только на этом устройстве, до конца дня */
const REPAIR_KEY = 'niflaot:study-repair';

const parse = (k: string): any => {
  try {
    const v = JSON.parse(localStorage.getItem(k) ?? 'null');
    return v && typeof v === 'object' ? v : null;
  } catch {
    return null;
  }
};

/** Игрок что-то сделал сегодня (ответ, отметка, слово): день засчитан. */
export function markStudied() {
  const today = todayIso();
  const log: Record<string, number> = parse(STUDY_KEY) ?? {};
  const fix = parse(REPAIR_KEY);
  const repair = fix?.on === today && typeof fix.day === 'string' && !log[fix.day];
  if (log[today] && !repair) return;
  const firstDay = Object.keys(log).sort()[0];
  const first = !log[today];
  const ds = studyDates();
  ds.delete(today);
  const before = habitStats(ds, today, 1);
  log[today] ||= 1;
  funnel(log, firstDay, today);
  track('study_day', { key: today });
  if (repair) {
    log[fix.day] = 2;
    try {
      localStorage.removeItem(REPAIR_KEY);
    } catch {}
  }
  const old = addDays(today, -400);
  for (const k of Object.keys(log)) if (k < old) delete log[k];
  try {
    localStorage.setItem(STUDY_KEY, JSON.stringify(log));
  } catch {}
  window.dispatchEvent(new Event(EVENT));
  if (first) {
    const after = habitStats(studyDates(), today, 1);
    const news: HabitNews = {
      milestone: MILESTONES.includes(after.streak) && after.streak > before.streak ? after.streak : undefined,
      zechut: after.zechut > before.zechut ? after.zechut : undefined,
    };
    if (news.milestone || news.zechut) setTimeout(() => window.dispatchEvent(new CustomEvent(HABIT_NEWS, { detail: news })), 900);
  }
}

/** a milestone of the streak or a new «заслуга» — for the toast (src/components/HabitToast.tsx) */
export const HABIT_NEWS = 'niflaot:habit-news';
export interface HabitNews {
  milestone?: number;
  zechut?: number;
}

/** funnel events (analytics.ts): the first study, the next study after the first day (within 3 days — rest days), a 7-day streak */
function funnel(log: Record<string, number>, firstDay: string | undefined, today: string) {
  if (!firstDay) return track('first_lesson', { once: true });
  if (today > firstDay && today <= addDays(firstDay, 3)) track('return_next_day', { once: true });
  if (habitStats(new Set(Object.keys(log)), today).streak >= 7) track('streak_7', { once: true });
}

/** «Восполнить»: следующее дело сегодня засчитается за пропущенный день `day`. */
export function startRepair(day: string) {
  try {
    localStorage.setItem(REPAIR_KEY, JSON.stringify({ day, on: todayIso() }));
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}
const pendingRepair = (): string | null => {
  const fix = parse(REPAIR_KEY);
  return fix?.on === todayIso() && typeof fix.day === 'string' ? fix.day : null;
};
/** Восполнено за последние 30 дней. */
const recentRepairs = (today: string) => Object.entries(parse(STUDY_KEY) ?? {}).filter(([d, v]) => v === 2 && d >= addDays(today, -30)).length;

/** Все учебные дни: журнал и отметки с временем (с — секунды; снятая отметка — со знаком минус — не в счёт). */
export function studyDates(): Set<string> {
  const out = new Set(Object.keys(parse(STUDY_KEY) ?? {}));
  const at = (s: unknown) => {
    const n = Number(s);
    if (n > 0) out.add(iso(new Date(n * 1000)));
  };
  for (const k of ['niflaot:tanakh-done', 'niflaot:hemshech-done', 'niflaot:turim-done']) Object.values(parse(k) ?? {}).forEach(at);
  for (const k of ['niflaot:words', 'niflaot:torah-words'])
    for (const v of Object.values<any>(parse(k) ?? {})) at(Array.isArray(v) ? v[0] : v);
  for (const [n, r] of Object.entries<any>(parse('niflaot:daily') ?? {})) if (r?.done) out.add(addDays(DAILY_START, Number(n) - 1));
  return out;
}

const rest = new Map<string, boolean>();
const isRest = (d: string) => {
  let r = rest.get(d);
  if (r === undefined) rest.set(d, (r = restReason(d) !== null));
  return r;
};

export interface Habit {
  /** сегодня уже учились */
  today: boolean;
  /** дней подряд — до сегодня (или до вчера, пока сегодня ещё не учились) */
  streak: number;
  best: number;
  /** всего учебных дней */
  total: number;
  /** учились раньше, но серия прервалась — «С возвращением» */
  back: boolean;
  /** один пропуск можно восполнить: пропущенный день и серия, которая тогда продолжится */
  repair?: { day: string; streak: number };
  /** заслуги (защита серии) сейчас: 0…ZECHUT_MAX */
  zechut: number;
  /** сколько ещё дней учёбы подряд до следующей заслуги (0 — заслуг уже максимум) */
  zechutIn: number;
  /** последний день за неделю, который сохранила заслуга — «Заслуга сохранила вашу серию» */
  saved?: string;
  /** следующая веха серии и сколько до неё дней */
  goal: { n: number; left: number };
}

/** заслуг — не больше двух; первая — за 3 дня подряд, дальше — за каждые 7 */
export const ZECHUT_MAX = 2;
export const ZECHUT_FIRST = 3;
export const ZECHUT_EVERY = 7;
/** вехи серии: неделя, «хай», 40 дней, 70 лиц Торы, 100, 180 («десять раз хай»), год — праздник на сайте */
export const MILESTONES = [3, 7, 18, 40, 70, 100, 180, 250, 365, 500, 770, 1000];
export const nextGoal = (streak: number) => {
  const n = MILESTONES.find((m) => m > streak) ?? Math.ceil((streak + 1) / 100) * 100;
  return { n, left: n - streak };
};

interface Walk {
  run: number;
  best: number;
  bal: number;
  /** учебных дней подряд к следующей заслуге */
  earn: number;
  gifted: boolean;
  shields: Set<string>;
}

/**
 * Один проход по дням от первого учебного до `today`: серия, лучшая серия, заслуги и дни, которые они закрыли.
 * Учебный день — серия +1; день отдыха — ничего; пропущенный учебный день (не сегодня) — заслуга, если есть серия и
 * заслуга; иначе серия обнуляется.
 */
function walk(dates: Set<string>, today: string): Walk {
  const days = [...dates].filter((d) => d <= today).sort();
  const w: Walk = { run: 0, best: 0, bal: 0, earn: 0, gifted: false, shields: new Set() };
  if (!days.length) return w;
  for (let d = days[0]; d <= today; d = addDays(d, 1)) {
    if (dates.has(d)) {
      w.best = Math.max(w.best, ++w.run);
      w.earn++;
      const need = w.gifted ? ZECHUT_EVERY : ZECHUT_FIRST;
      if (w.earn >= need) {
        w.gifted = true;
        w.earn = 0;
        w.bal = Math.min(ZECHUT_MAX, w.bal + 1);
      }
    } else if (d !== today && !isRest(d)) {
      if (w.run > 0 && w.bal > 0) {
        w.bal--;
        w.shields.add(d);
      } else {
        w.run = 0;
        w.earn = 0;
      }
    }
  }
  return w;
}

/** Последний пропущенный учебный день (за неделю), если перед ним была серия и это единственный пропуск после неё. */
function missedDay(dates: Set<string>, today: string, covered: Set<string>): string | null {
  const skip = (d: string) => dates.has(d) || isRest(d) || covered.has(d);
  let d = addDays(today, -1);
  while (d >= addDays(today, -7) && skip(d)) d = addDays(d, -1);
  if (d < addDays(today, -7)) return null;
  for (let p = addDays(d, -1); p >= addDays(d, -7); p = addDays(p, -1)) {
    if (dates.has(p)) return d;
    if (!isRest(p) && !covered.has(p)) return null;
  }
  return null;
}

/** Серия: учебный день без учёбы рвёт её (если нет заслуги), день отдыха — нет. */
export function habitStats(dates: Set<string>, today = todayIso(), repairs = 0): Habit {
  const days = [...dates].filter((d) => d <= today).sort();
  const studied = dates.has(today);
  const w = walk(dates, today);
  // `run` — серия, дошедшая до сегодня (сегодня без учёбы её ещё не рвёт)
  const miss = repairs ? null : missedDay(dates, today, w.shields);
  const repair = miss ? { day: miss, streak: habitStats(new Set([...dates, miss]), today, 1).streak } : undefined;
  const saved = [...w.shields].filter((d) => d >= addDays(today, -7)).sort().pop();
  return {
    today: studied,
    streak: w.run,
    best: w.best,
    total: days.length,
    back: !studied && w.run === 0 && days.length > 0 && !repair,
    repair,
    zechut: w.bal,
    zechutIn: w.bal >= ZECHUT_MAX ? 0 : (w.gifted ? ZECHUT_EVERY : ZECHUT_FIRST) - w.earn,
    saved: w.run > 0 ? saved : undefined,
    goal: nextGoal(w.run),
  };
}

/** Серия и ✓ дня — и обновление, когда игрок что-то сделал (эта вкладка) или прогресс пришёл из аккаунта. */
const current = () => {
  const today = todayIso();
  return { ...habitStats(studyDates(), today, recentRepairs(today)), pending: pendingRepair() };
};

export function useHabit(): Habit & { pending: string | null } {
  const [h, set] = useState(current);
  useEffect(() => {
    const on = () => set(current());
    window.addEventListener(EVENT, on);
    window.addEventListener('storage', on);
    return () => {
      window.removeEventListener(EVENT, on);
      window.removeEventListener('storage', on);
    };
  }, []);
  return h;
}

/**
 * For the daily reminder (src/core/push.ts → public/sw.js, which can't read localStorage nor the rest days): the streak
 * through the last day of study `d`, and `keep` — the last day on which studying still continues it (the first ordinary
 * day after `d`: Shabbat and holidays between don't break it). `z` — «заслуги» left after `d`, `k` — the ordinary days
 * after `d` the streak lives through: k[0] = keep, k[i] — after i of them are covered by a «заслуга». Nothing studied — null.
 */
export function streakForReminder(today = todayIso()): { s: number; d: string; keep: string; z: number; k: string[] } | null {
  const dates = studyDates();
  const days = [...dates].filter((x) => x <= today).sort();
  const d = days[days.length - 1];
  if (!d) return null;
  const w = walk(dates, d);
  const k: string[] = [];
  let next = d;
  for (let i = 0; i <= w.bal; i++) {
    next = addDays(next, 1);
    while (isRest(next)) next = addDays(next, 1);
    k.push(next);
  }
  return { s: w.run, d, keep: k[0], z: w.bal, k };
}
