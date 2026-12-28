/**
 * «Что вы хотите учить?» — the courses the player chose (the third question of the onboarding, ModePicker.tsx; changed in
 * the account window). The weekly Torah portion — the Baal HaTurim and «Нифлаот Ребе» — is the same for everyone and is not
 * a course to choose; the courses are the rest: the Prophets, the Writings, Chassidut («Ґемшех»), the Holy Language, the
 * niggunim and «Тайна Коэлета» (the adventure on the Book of Kohelet, src/core/koelet.ts). The home page shows the chosen ones in the tile «Мои курсы» (CoursesCard.tsx) and the adults' plan of the day
 * only these.
 * The Prophets and the Writings go either at the player's own pace (`own`: from the beginning of the chosen one- or
 * three-year plan, the first passage not read yet, whatever the date) or with the Academy (`cycle`: the passage of the day); Chassidut at one's own
 * pace — the first passage already open and not read (a passage opens on its day).
 * Anyone may also just look around first and choose later: «Добавить в мои курсы» on each course's page (AddCourse.tsx)
 * and «+ курс» in the tile.
 * localStorage `niflaot:courses` = { c, pace, years, startDate }, synced with the account (src/core/sync.ts).
 */
import { useEffect, useState } from 'react';
import type { Mode } from './mode';
import { isAdmin } from '../admin/github';
import { hebrewOnlyOk } from './hebrewOnly';
import type { HebrewLevel } from './hebrewLevel';

export type Course = 'neviim' | 'ketuvim' | 'stories' | 'hemshech' | 'tanya' | 'rambam' | 'lashon' | 'nigun' | 'koelet' | 'library' | 'chochma' | 'sofer' | 'psukim';
export const COURSES: Course[] = ['neviim', 'ketuvim', 'stories', 'hemshech', 'tanya', 'rambam', 'lashon', 'nigun', 'koelet', 'library', 'chochma', 'sofer', 'psukim'];
/** «Хохма плиа» — only in the admin's browser for now (owner, 11.12.2026: «слей хохма плиа, но только для админа»); true — for everyone */
export const CHOCHMA_PUBLIC = false;
/** courses only the admin sees: «Святая музыка» (owner, 01.11.2026) and, until it opens, «Хохма плиа» */
/** «Курс сойфера» — only in the admin's browser until the owner opens it (13.12.2026); true — for everyone */
export const SOFER_PUBLIC = false;
const ADMIN_ONLY: Course[] = [...(CHOCHMA_PUBLIC ? ['nigun'] : ['nigun', 'chochma']), ...(SOFER_PUBLIC ? [] : ['sofer'])] as Course[];
/** The courses offered to choose */
/** Tanya and «Мишне Тора» — Hebrew text without a translation: not offered to one who doesn't know the letters (src/core/hebrewOnly.ts) */
const HEBREW_ONLY: Course[] = ['tanya', 'rambam', 'sofer'];
/** «Рассказы Танаха» are in Russian and German: not on the English and the Hebrew site */
const storiesSite = () => typeof document === 'undefined' || /^(ru|uk|de)/.test(document.documentElement.lang);
const hiddenCourses = (level?: HebrewLevel): Course[] => [...(storiesSite() ? [] : (['stories'] as Course[])), ...(isAdmin() ? [] : ADMIN_ONLY), ...(hebrewOnlyOk(level) ? [] : HEBREW_ONLY)];
/** The courses offered to choose (`level` — the Hebrew level being chosen in the onboarding, not saved yet) */
export const shownCourses = (level?: HebrewLevel): Course[] => {
  const hide = hiddenCourses(level);
  return COURSES.filter((c) => !hide.includes(c));
};
const shown = (v: CourseChoice): CourseChoice => {
  const hide = hiddenCourses();
  return hide.length ? { ...v, c: v.c.filter((c) => !hide.includes(c)) } : v;
};
/** is «Хохма плиа» open in this browser */
export const chochmaShown = (): boolean => CHOCHMA_PUBLIC || isAdmin();
/** is «Курс сойфера» open in this browser */
export const soferShown = (): boolean => SOFER_PUBLIC || isAdmin();
export type Pace = 'own' | 'cycle';
export const PACES: Pace[] = ['own', 'cycle'];
export type PlanYears = 1 | 3;
export const PLAN_YEARS: PlanYears[] = [1, 3];

export const COURSES_KEY = 'niflaot:courses';
const EVENT = 'niflaot:courses';

export interface CourseChoice {
  c: Course[];
  pace: Pace;
  years: PlanYears;
  startDate?: string;
}

const localToday = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/** The choice made, or null when the question was never answered. */
export function savedCourses(): CourseChoice | null {
  try {
    const v = JSON.parse(localStorage.getItem(COURSES_KEY) ?? 'null');
    if (!v || !Array.isArray(v.c)) return null;
    const years: PlanYears = v.years === 1 ? 1 : 3;
    return {
      c: COURSES.filter((c) => v.c.includes(c)),
      pace: v.pace === 'cycle' ? 'cycle' : 'own',
      years,
      startDate: years === 1 && typeof v.startDate === 'string' ? v.startDate : undefined,
    };
  } catch {
    return null;
  }
}

/** Someone who already read the Prophets or Writings before choosing a pace — went with the Academy (the old default). */
function readWithAcademy() {
  try {
    const v = JSON.parse(localStorage.getItem('niflaot:tanakh-done') ?? '{}');
    return Object.values(v).some((t) => typeof t === 'number' && t > 0);
  } catch {
    return false;
  }
}

/** Before a choice: the adults' courses, the children's courses. The pace — from the beginning (owner, 06.12.2026: «изначальные
 *  настройки учёбы курсов — с начала, а не с того места, что учит академия»); only a reader who already went with the
 *  Academy without choosing keeps the passage of the day, so their place does not jump back to Joshua 1:1. */
export const defaultCourses = (mode: Mode): CourseChoice =>
  mode === 'adults'
    ? { c: ['neviim', 'ketuvim', 'hemshech', 'lashon'], pace: readWithAcademy() ? 'cycle' : 'own', years: 3 }
    : { c: ['stories', 'lashon', 'nigun'], pace: 'own', years: 3 };

export const coursesOf = (mode: Mode): CourseChoice => savedCourses() ?? defaultCourses(mode);

export function setCourses(choice: CourseChoice) {
  const previous = savedCourses();
  const keepStart = previous?.pace === 'own' && previous.years === 1 && choice.pace === 'own' && choice.years === 1;
  const startDate = choice.pace === 'own' && choice.years === 1 ? (keepStart ? previous?.startDate : localToday()) : undefined;
  try {
    localStorage.setItem(COURSES_KEY, JSON.stringify({ c: COURSES.filter((c) => choice.c.includes(c)), pace: choice.pace, years: choice.years, startDate }));
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

/** The courses in effect for this mode; every component using it re-renders when they change. */
export function useCourses(mode: Mode): CourseChoice {
  const [v, set] = useState(() => shown(coursesOf(mode)));
  useEffect(() => {
    set(shown(coursesOf(mode)));
    const on = () => set(shown(coursesOf(mode)));
    const events = [EVENT, 'storage', 'niflaot:hebrew-level', 'niflaot:lashon'];
    for (const e of events) window.addEventListener(e, on);
    return () => {
      for (const e of events) window.removeEventListener(e, on);
    };
  }, [mode]);
  return v;
}

/** Add a course to «Мои курсы» or remove it (from its page or the home tile); the first change starts from the mode's usual courses. */
export function toggleCourse(mode: Mode, course: Course, on: boolean) {
  const { c, pace, years } = coursesOf(mode);
  setCourses({ c: on ? [...c, course] : c.filter((x) => x !== course), pace, years });
}

/** Whether the question was answered (the account window opens it while it wasn't). */
export const coursesChosen = () => savedCourses() !== null;
