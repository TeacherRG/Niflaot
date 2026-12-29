/**
 * «Учёба каждый день» — одна учебная серия по всем разделам сайта (идея «петли привычки»: сигнал — напоминание,
 * действие — ежедневный минимум, награда — ✓ дня и серия). День засчитан, если в этот день сделано хоть что-то:
 * загадка урока, «Гематрия дня», отрывок Пророков / Писаний или Хасидута, вопросы, «Проверь себя», слова.
 * Шабат, праздники и 9 ава серию не рвут (src/core/restDays.ts); учёба в такой день тоже засчитывается.
 * **Восполнить пропуск** (как ташлумин — восполнение пропущенной молитвы): один пропущенный учебный день за последнюю
 * неделю раз в 30 дней можно восполнить — игрок нажимает «Восполнить», и следующее его дело (вчерашний
 * отрывок, «Слова Торы»…) засчитывается за пропущенный день; серия продолжается.
 * **Заморозка** (владелец, 28.12.2026): за каждые 7 дней серии — одна, в запасе не больше двух; пропущенный учебный день
 * тратит её сам, без нажатий, и на следующий день сайт говорит об этом окном (FreezeNotice.tsx). «Восполнить» — когда заморозок нет.
 *
 * localStorage `niflaot:study-days` = { "YYYY-MM-DD": 1 — учился, 2 — восполнен } (по дате устройства), синхронизируется с аккаунтом
 * (src/core/sync.ts, слияние — все дни обеих копий). Дни до появления журнала берутся из отметок с временем
 * («Я прочитал(а)», слова, «Гематрия дня»), так что серия не начинается с нуля.
 * Модуль без тяжёлых импортов: его вызывают все места, где игрок что-то сделал.
 */
import { useEffect, useState } from 'react';
import { track } from './analytics';
import { addDays, restReason } from './restDays';
import { practiceFromPage } from './chochmaGames';

export const STUDY_KEY = 'niflaot:study-days';
export const STUDY_EVENT = 'niflaot:study';
const EVENT = STUDY_EVENT;
/** «Гематрия дня» №1 (src/core/daily.ts) */
export const DAILY_START = '2026-10-11';

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const todayIso = () => iso(new Date());
/** Заморозка: одна за столько дней серии, столько в запасе; пропуски до этого дня (до неё) серию прерывали */
export const FREEZE_EVERY = 7;
export const FREEZE_MAX = 2;
export const FREEZE_START = '2026-12-28';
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
  // «Хохма плиа»: игра курса на этой странице — практика сегодня (src/core/chochmaGames.ts)
  practiceFromPage(today);
  const log: Record<string, number> = parse(STUDY_KEY) ?? {};
  const fix = parse(REPAIR_KEY);
  const repair = fix?.on === today && typeof fix.day === 'string' && !log[fix.day];
  if (log[today] && !repair) return;
  const firstDay = Object.keys(log).sort()[0];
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
  for (const k of ['niflaot:tanakh-done', 'niflaot:hemshech-done', 'niflaot:turim-done', 'niflaot:stories-done']) Object.values(parse(k) ?? {}).forEach(at);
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
  /** заморозок в запасе (0…FREEZE_MAX) */
  freezes: number;
  /** дни этой серии, которые сохранила заморозка */
  frozen: string[];
}

/**
 * Серия: учебный день без учёбы рвёт её, день отдыха — нет, **заморозка** — тоже нет (замороженный день к серии не прибавляется).
 * Всё считается из журнала дней: ничего отдельно не хранится, поэтому на всех устройствах аккаунта — одно и то же.
 */
export function habitStats(dates: Set<string>, today = todayIso(), repairs = 0): Habit {
  const days = [...dates].filter((d) => d <= today).sort();
  const studied = dates.has(today);
  let best = 0;
  let run = 0;
  let freezes = 0;
  let frozen: string[] = [];
  // день, на котором серия прервалась, если после него других таких нет: его одного хватит, чтобы её вернуть
  let miss: string | null = null;
  if (days.length)
    for (let d = days[0]; d <= today; d = addDays(d, 1)) {
      if (dates.has(d)) {
        best = Math.max(best, ++run);
        if (run % FREEZE_EVERY === 0) freezes = Math.min(FREEZE_MAX, freezes + 1);
      } else if (d !== today && !isRest(d)) {
        if (run > 0 && freezes > 0 && d >= FREEZE_START) {
          freezes--;
          frozen.push(d);
        } else {
          miss = run > 0 ? d : null;
          run = 0;
          freezes = 0;
          frozen = [];
        }
      }
    }
  // `run` — серия, дошедшая до сегодня (сегодня без учёбы её ещё не рвёт)
  if (repairs || (miss && miss < addDays(today, -7))) miss = null;
  const repair = miss ? { day: miss, streak: habitStats(new Set([...dates, miss]), today, 1).streak } : undefined;
  return { today: studied, streak: run, best, total: days.length, back: !studied && run === 0 && days.length > 0 && !repair, repair, freezes, frozen };
}

/** «Серия сохранена»: до какого замороженного дня окно уже показано (только на этом устройстве). */
export const FREEZE_SEEN = 'niflaot:freeze-seen';
/** Замороженные дни последней недели, о которых ещё не сказано, — для окна FreezeNotice; нет таких — null. */
export function freezeDue(today = todayIso(), dates = studyDates()): { days: string[]; streak: number; left: number; today: boolean } | null {
  const h = habitStats(dates, today);
  let seen = '';
  try {
    seen = localStorage.getItem(FREEZE_SEEN) ?? '';
  } catch {
    return null; // без хранилища окно открывалось бы каждый раз
  }
  const days = h.frozen.filter((d) => d > seen && d >= addDays(today, -7));
  return days.length ? { days, streak: h.streak, left: h.freezes, today: h.today } : null;
}
export function freezeSeen(day: string) {
  try {
    localStorage.setItem(FREEZE_SEEN, day);
  } catch {}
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
 * day after `d`: Shabbat and holidays between don't break it), `ice` — the same with the freezes in reserve.
 * Nothing studied yet — null.
 */
export function streakForReminder(today = todayIso()): { s: number; d: string; keep: string; ice: string } | null {
  const dates = studyDates();
  const days = [...dates].filter((x) => x <= today).sort();
  const d = days[days.length - 1];
  if (!d) return null;
  let keep = addDays(d, 1);
  while (isRest(keep)) keep = addDays(keep, 1);
  const h = habitStats(dates, d);
  let ice = keep;
  for (let n = h.freezes; n > 0 && ice >= FREEZE_START; n--) {
    ice = addDays(ice, 1);
    while (isRest(ice)) ice = addDays(ice, 1);
  }
  return { s: h.streak, d, keep, ice };
}
