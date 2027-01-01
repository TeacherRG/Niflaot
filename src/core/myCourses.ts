/**
 * «Мои курсы» — the progress of each course the player chose (src/core/courses.ts), for the tile on the home page
 * (CoursesCard.tsx): how much is done of the whole course, what to open next and its link. Loaded only by the tile
 * (the cycle's data and the Chassidut texts are not in the main bundle).
 */
import { localToday, readingPlan } from './tanakh';
import { rangeLabel, type Section } from './tanakhCycle';
import { isDone } from './academy';
import { readDoneStore } from './tanakhDone';
import { allPassages, hsIsDone, hsLang, passageDate, readHsDone } from './hemshech';
import { GOAL, readCourse, xpToday } from './lashon';
import { inDeck, readWordStore, tanakhIds, WORDS_ALL } from './words';
import { currentMode } from './mode';
import { NIGUNIM } from '../nigun';
import { nigunCertificates, readNigunStore } from './nigunGame';
import { bookRoadmap } from './milestones';
import { civilDate } from './hebrewDate';
import { hsNextIndex, nextIndex } from './todayStudy';
import { koeletProgress } from './koelet';
import { chapterOn, readRambamDone } from './rambam';
import { readTanyaDone } from './tanya';
import { readSoferDone } from './sofer';
import { learnedCount } from './psukim';
import { STORIES_TOTAL, storiesRead } from './stories';
import { LIB_KEY, emptyStore, normStore, progressOf } from './library';
import { JEWISH } from '../library/jewish';
import { MOSHE } from '../library/moshe';
import { CH_KEY, LEVELS_GAIN, emptyStore as chEmpty, bestGain, normStore as chNorm } from './chochmaStore';
import type { Course, CourseChoice, Pace } from './courses';

export interface CourseRow {
  id: Course;
  /** done of the whole course */
  done: number;
  total: number;
  /** what comes next: the verses / the passage / the niggun; the book being read (Prophets, Writings) */
  next?: string;
  book?: { name: string; done: number; parts: number };
  /** the course is finished (or today's part of it is done) */
  finished?: boolean;
  /** today's part is done: the passage of the day read, or (at one's own pace) a passage marked today; «Святой язык» — the day's goal */
  today?: boolean;
  /** «Святой язык»: today's points and the day's goal (the bar is the whole course) */
  xp?: number;
  goal?: number;
  /** the Chassidut has not started yet: the day it opens */
  starts?: string;
  href: string;
}

type Lang = 'ru' | 'en' | 'de';

/** a mark («Я прочитал(а)», time in s; taken back — negative) was made on this local day */
const markedOn = (t: number, today: string) => {
  if (!(t > 0)) return false;
  const d = new Date(t * 1000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` === today;
};
const langOf = (locale: string): Lang => (locale === 'en' || locale === 'de' ? locale : 'ru');

function tanakh(sec: Section, choice: CourseChoice, lang: Lang, today: string): CourseRow {
  const plan = readingPlan(choice);
  const cycle = plan.days;
  const store = readDoneStore(plan.id);
  const i = nextIndex(sec, choice.pace, store, today, cycle);
  const day = cycle[i];
  const book = bookRoadmap(sec, store, cycle, today).find((b) => b.days.some((d) => d.date === day.date));
  return {
    id: sec,
    done: cycle.filter((d) => isDone(store, d.date, sec)).length,
    total: cycle.length,
    next: rangeLabel(sec, day[sec], lang),
    book: book && { name: book.book.name[lang], done: book.done, parts: book.days.length },
    finished: isDone(store, day.date, sec),
    today: isDone(store, day.date, sec) || Object.entries(store).some(([k, v]) => k.endsWith(`:${sec}`) && markedOn(v, today)),
    href: `#/${sec}/${day.date}`,
  };
}

function hemshech(pace: Pace, locale: string, lang: Lang, today: string): CourseRow {
  const all = allPassages();
  const read = readHsDone();
  const done = all.filter((x) => hsIsDone(read, x.p.id)).length;
  const k = hsNextIndex(pace, read, today);
  if (k < 0) return { id: 'hemshech', done, total: all.length, starts: civilDate(passageDate(0), lang), href: '#/hemshech' };
  const p = all[k].p;
  const today_ = hsIsDone(read, p.id) || Object.values(read).some((v) => markedOn(v, today));
  return { id: 'hemshech', done, total: all.length, next: p.title[hsLang(locale)], finished: hsIsDone(read, p.id), today: today_, href: `#/hemshech/${p.id}` };
}

/**
 * «Святой язык». Adults: the bar — the words of Tanakh one has (met in the course's lessons or in «Мои слова», «Учу» or
 * «Знаю») of all of them (owner, 10.11.2026: «отметил 500 слов, что знаю, а прогресса нет» — the bar was today's points).
 * Children: the day's goal, as before (their course — letters and the words of the portions' lessons, not in this bundle).
 */
function lashon(): CourseRow {
  const s = readCourse();
  const xp = xpToday(s);
  const met = Object.keys(s.s).length;
  const base = { id: 'lashon' as const, next: String(met), xp: Math.min(xp, GOAL), goal: GOAL, today: xp >= GOAL, href: '#/lashon' };
  if (currentMode() !== 'adults') return { ...base, done: Math.min(xp, GOAL), total: GOAL, finished: xp >= GOAL };
  const deck = readWordStore();
  const words = new Set([...Object.keys(s.s).filter((k) => /^\d+$/.test(k)), ...tanakhIds(deck).filter((id) => inDeck(deck, id))]);
  const done = Math.min(words.size, WORDS_ALL);
  return { ...base, next: String(Math.max(met, words.size)), done, total: WORDS_ALL, finished: done >= WORDS_ALL };
}

function nigun(locale: string): CourseRow {
  const certs = nigunCertificates(NIGUNIM, readNigunStore());
  const k = certs.findIndex((c) => !c.progress.earned);
  const n = NIGUNIM[k < 0 ? 0 : k];
  return {
    id: 'nigun',
    done: certs.length - certs.filter((c) => !c.progress.earned).length,
    total: certs.length,
    next: n.title[locale as Lang] ?? n.title.ru,
    finished: k < 0,
    href: k < 0 ? '#/nigun' : `#/nigun/${n.id}`,
  };
}

/** «Тайна Коэлета»: the worlds done of seven (the game's own progress in this browser, src/core/koelet.ts) */
function koelet(): CourseRow {
  const p = koeletProgress();
  return { id: 'koelet', done: p.done, total: p.total, finished: p.finished, href: '#/koelet' };
}

/** «Еврейская библиотека»: shelves passed of five (the exams); next — books learned (src/core/library.ts) */
function library(lib = JEWISH, id: 'library' | 'moshe' = 'library', href = '#/books'): CourseRow {
  let store = emptyStore();
  try {
    store = normStore(JSON.parse(localStorage.getItem(LIB_KEY) ?? 'null'));
  } catch {}
  const p = progressOf(lib, store, currentMode() === 'kids');
  return { id, done: p.passed, total: p.shelves, next: `${p.learned}/${p.books}`, finished: p.finished, href };
}

/** «Хохма плиа»: продвижение по уровням шести заданий (0 у нетронутого курса); next — занятий пройдено (src/core/chochmaStore.ts) */
function chochma(): CourseRow {
  let store = chEmpty();
  try {
    store = chNorm(JSON.parse(localStorage.getItem(CH_KEY) ?? 'null'));
  } catch {}
  const done = bestGain(store);
  return { id: 'chochma', done, total: LEVELS_GAIN, next: String(store.n), finished: done >= LEVELS_GAIN, href: '#/chochma' };
}

/** «Мишне Тора»: chapters read («Я прочитал(а)») of the 1017 of the cycle; next — today's chapter */
function rambam(locale: string, today: string): CourseRow {
  const d = chapterOn(today);
  const done = Object.values(readRambamDone()).filter((v) => v > 0).length;
  return { id: 'rambam', done, total: 1017, next: `${locale === 'ru' && d.book.ru ? d.book.ru.split(' — ')[0] : d.book.en} ${d.perek}`, finished: false, href: '#/rambam' };
}

/** «Тания — урок в день»: days read («Я прочитал(а)»), of a year of the cycle */
/** «Курс сойфера»: прочитанные дни из 77 (src/core/sofer.ts) */
function sofer(): CourseRow {
  const done = Object.values(readSoferDone()).filter((v) => v > 0).length;
  return { id: 'sofer', done, total: 77, finished: done >= 77, href: '#/sofer' };
}
/** «12 псуким»: known by heart, of 12 */
function psukim(): CourseRow {
  const done = learnedCount();
  return { id: 'psukim', done, total: 12, finished: done >= 12, href: '#/psukim' };
}
/** «Рассказы Танаха»: прочитано из всех (src/core/stories.ts) */
function stories(): CourseRow {
  const done = storiesRead();
  return { id: 'stories', done, total: STORIES_TOTAL, finished: done >= STORIES_TOTAL, href: '#/stories' };
}
function tanya(): CourseRow {
  const done = Object.values(readTanyaDone()).filter((v) => v > 0).length;
  return { id: 'tanya', done, total: 355, finished: false, href: '#/tanya' };
}

/** The rows of the chosen courses, in the order of COURSES. */
export function myCourses(courses: Course[], choice: CourseChoice, locale: string): CourseRow[] {
  const lang = langOf(locale);
  const today = localToday();
  return courses.map((c) =>
    c === 'neviim' || c === 'ketuvim' ? tanakh(c, choice, lang, today) : c === 'hemshech' ? hemshech(choice.pace, locale, lang, today) : c === 'lashon' ? lashon() : c === 'koelet' ? koelet() : c === 'library' ? library() : c === 'moshe' ? library(MOSHE, 'moshe', '#/moshe') : c === 'chochma' ? chochma() : c === 'rambam' ? rambam(locale, today) : c === 'tanya' ? tanya() : c === 'sofer' ? sofer() : c === 'psukim' ? psukim() : c === 'stories' ? stories() : nigun(locale),
  );
}
