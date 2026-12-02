/**
 * «Мой отчёт» в Академии — что учили в каждый день месяца (владелец, 02.12.2026: «таблица или отчёт, какие даты были
 * выучены, а какие нет, и каждый месяц — отчёт, что было выучено»).
 *
 * Ничего нового не хранит — собирает из того, что уже есть и синхронизируется с аккаунтом:
 * журнал дней учёбы (`niflaot:study-days`, src/core/habit.ts) и отметки «Я прочитал(а)» по расписанию курсов —
 * Пророки и Писания (дата дня цикла), Хасидут (отрывок дня), Мишне Тора и Тания (глава / урок дня),
 * Тора с Бааль ґа-Турим и беседы Ребе по дням (день недели главы).
 * Курс входит в отчёт, если он выбран в «Моих курсах»; Тора по дням — у всех.
 */
import { addDays, restReason } from './restDays';
import { DAILY_START, studyDates, todayIso } from './habit';
import { isDone } from './academy';
import { readDoneStore } from './tanakhDone';
import { allPassages, hsIsDone, passageDate, readHsDone } from './hemshech';
import { chapterOn, readRambamDone } from './rambam';
import { readTanyaDone } from './tanya';
import { doneKey, readTurimDone, turimDays, turimIsDone, type DailySeries } from './turimDaily';
import type { CycleDay } from './tanakhCycle';
import type { Course } from './courses';

export type ReportCourse = 'neviim' | 'ketuvim' | 'hemshech' | 'rambam' | 'tanya' | 'turim' | 'rebbe';
/** Порядок столбцов отчёта. */
export const REPORT_COURSES: ReportCourse[] = ['turim', 'rebbe', 'neviim', 'ketuvim', 'hemshech', 'rambam', 'tanya'];

export interface ReportItem {
  course: ReportCourse;
  done: boolean;
  href: string;
}
export type DayStatus = 'studied' | 'repaired' | 'missed' | 'rest' | 'future' | 'before';
export interface ReportDay {
  date: string;
  status: DayStatus;
  /** Шабат, праздник, 9 ава */
  rest: boolean;
  items: ReportItem[];
}
export interface MonthReport {
  /** YYYY-MM */
  month: string;
  days: ReportDay[];
  /** столбцы, у которых в этом месяце было расписание */
  courses: ReportCourse[];
  /** учебные дни месяца до сегодня (без Шабата и праздников) и в сколько из них учились */
  learnDays: number;
  studied: number;
  /** по курсу: сделано / было по расписанию (до сегодня) */
  perCourse: Partial<Record<ReportCourse, { done: number; total: number }>>;
  /** самая длинная серия учёбы внутри месяца (Шабат и праздники не рвут) */
  bestRun: number;
}

const pad = (n: number) => String(n).padStart(2, '0');
export const monthOf = (iso: string) => iso.slice(0, 7);
export function shiftMonth(month: string, n: number) {
  const [y, m] = month.split('-').map(Number);
  const d = new Date(Date.UTC(y, m - 1 + n, 1));
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}`;
}
export const isMonth = (s: string | undefined): s is string => !!s && /^\d{4}-(0[1-9]|1[0-2])$/.test(s);

/** Первый день учёбы на этом устройстве (или начало «Гематрии дня» — сайта в нынешнем виде). */
export function firstDay(dates = studyDates()) {
  const all = [...dates].sort();
  return all[0] && all[0] < DAILY_START ? all[0] : DAILY_START;
}
/** Месяцы, за которые есть отчёт: от первого дня до текущего. */
export function reportMonths(today = todayIso(), dates = studyDates()): string[] {
  const out: string[] = [];
  for (let m = monthOf(firstDay(dates)); m <= monthOf(today); m = shiftMonth(m, 1)) out.push(m);
  return out;
}

export interface ReportInput {
  courses: Course[];
  /** дни плана Пророков и Писаний (трёхлетний цикл или свой годовой план) и его id */
  planDays: CycleDay[];
  planId: string;
  today?: string;
}

/** Отчёт за месяц `YYYY-MM`. */
export function monthReport(month: string, input: ReportInput): MonthReport {
  const today = input.today ?? todayIso();
  const dates = studyDates();
  const journal = (() => {
    try {
      return (JSON.parse(localStorage.getItem('niflaot:study-days') ?? 'null') ?? {}) as Record<string, number>;
    } catch {
      return {} as Record<string, number>;
    }
  })();
  const start = firstDay(dates);
  const has = (c: Course) => input.courses.includes(c);

  const read = readDoneStore(input.planId);
  const planOn = new Map(input.planDays.map((d) => [d.date, d]));
  const hsDone = readHsDone();
  const hsOn = new Map(allPassages().map((x, k) => [passageDate(k), x.p.id]));
  const rmDone = readRambamDone();
  const tyDone = readTanyaDone();
  const tuDone = readTurimDone();
  const series = (s: DailySeries) => new Map(turimDays(s).map((d) => [d.date, d]));
  const turim = series('turim');
  const rebbe = series('rebbe');

  const first = `${month}-01`;
  const days: ReportDay[] = [];
  for (let d = first; monthOf(d) === month; d = addDays(d, 1)) {
    const rest = restReason(d) !== null;
    const items: ReportItem[] = [];
    for (const [course, map] of [
      ['turim', turim],
      ['rebbe', rebbe],
    ] as const) {
      const t = map.get(d);
      if (t)
        items.push({
          course,
          done: turimIsDone(tuDone, doneKey(t.lesson, t.n)),
          href: `#/${t.lesson.slug}/day/${t.n}`,
        });
    }
    if (planOn.has(d))
      for (const sec of ['neviim', 'ketuvim'] as const)
        if (has(sec))
          items.push({
            course: sec,
            done: isDone(read, d, sec),
            href: `#/${sec}/${d}`,
          });
    const hs = hsOn.get(d);
    if (hs && has('hemshech'))
      items.push({
        course: 'hemshech',
        done: hsIsDone(hsDone, hs),
        href: `#/hemshech/${hs}`,
      });
    // Мишне Тора и Тания идут и в Шабат: сайт тогда закрыт — главу можно прочитать до или после
    if (has('rambam') && d >= start)
      items.push({
        course: 'rambam',
        done: (rmDone[chapterOn(d).id] ?? 0) > 0,
        href: `#/rambam/${d}`,
      });
    if (has('tanya') && d >= start)
      items.push({
        course: 'tanya',
        done: (tyDone[d] ?? 0) > 0,
        href: `#/tanya/${d}`,
      });
    const status: DayStatus =
      d > today
        ? 'future'
        : journal[d] === 2
          ? 'repaired'
          : dates.has(d)
            ? 'studied'
            : d < start
              ? 'before'
              : rest
                ? 'rest'
                : d === today
                  ? 'future'
                  : 'missed';
    days.push({
      date: d,
      status,
      rest,
      items: d > today ? items.map((x) => ({ ...x, done: false })) : items,
    });
  }

  const past = days.filter((x) => x.date <= today);
  const learn = past.filter((x) => !x.rest && x.status !== 'before' && !(x.date === today && x.status === 'future'));
  const perCourse: MonthReport['perCourse'] = {};
  for (const x of past)
    for (const it of x.items) {
      const r = (perCourse[it.course] ??= { done: 0, total: 0 });
      r.total++;
      if (it.done) r.done++;
    }
  let run = 0;
  let bestRun = 0;
  for (const x of past) {
    if (x.status === 'studied' || x.status === 'repaired') bestRun = Math.max(bestRun, ++run);
    else if (x.status === 'missed') run = 0;
  }
  return {
    month,
    days,
    courses: REPORT_COURSES.filter((c) => days.some((x) => x.items.some((it) => it.course === c))),
    learnDays: learn.length,
    studied: learn.filter((x) => x.status === 'studied' || x.status === 'repaired').length,
    perCourse,
    bestRun,
  };
}
