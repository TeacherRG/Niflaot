/**
 * «Маамар — глава в день» (src/maamarim): день курса ↔ дата, текст и слайды дня, «Я прочитал(а)».
 * День — учебный (без Шабата, праздников и 9 ава — restDays.ts), считается от `start` маамара; все дни открыты сразу —
 * «сегодняшний» только подсказывает, где идёт общий план (до начала — день 1).
 * Текст дня — public/maamarim/<id>/text/<NN>.json: `sections` — иврит; у вступления проекта — `i18n` (ru / en / de).
 * Перевод текста дня — public/maamarim/<id>/tr/<язык>/<NN>.json: абзацы перевода по тем же частям (`n`), что у текста;
 * как его показать — рядом с ивритом, вместо него или не показывать — выбирает читатель (`niflaot:maamar-view`, только на устройстве).
 * «Я прочитал(а)» — localStorage `niflaot:maamar-done` = {"<id>:<день>": время в с, снятая — со знаком минус}, синхронизируется
 * (слияние — как у `tanya-done`).
 */
import { useCallback, useEffect, useState } from 'react';
import { root } from './tanakh';
import { markStudied } from './habit';
import { earn } from './coins';
import { addDays, restReason } from './restDays';
import type { Slide } from './rambam';
import { dayFile, type Maamar, type MaamarLang } from '../maamarim';

export interface MaamarSection {
  n: number;
  letter: string;
  title?: string;
  paras: string[];
}
export interface MaamarText {
  id: string;
  /** место в маамаре, на иврите: «באתי לגני תשכ״ז · סעיף א» */
  where: string;
  src: 'intro' | 'ryz' | 'rebbe';
  /** язык текста: иврит или (вступление) язык содержания */
  lang: 'he' | MaamarLang;
  sections: MaamarSection[];
}
type Raw = Omit<MaamarText, 'lang' | 'sections'> & { sections?: MaamarSection[]; i18n?: Partial<Record<MaamarLang, MaamarSection[]>> };

const get = <T,>(path: string): Promise<T | null> =>
  fetch(root() + path).then(
    (r) => (r.ok ? (r.json() as Promise<T>).catch(() => null) : null),
    () => null,
  );

/** текст дня; у вступления — на языке содержания (нет его — по-русски) */
export function pickText(raw: Raw, lang: MaamarLang): MaamarText | null {
  if (raw.sections?.length) return { id: raw.id, where: raw.where, src: raw.src, lang: 'he', sections: raw.sections };
  const own = raw.i18n?.[lang]?.length ? lang : 'ru';
  const sections = raw.i18n?.[own];
  return sections?.length ? { id: raw.id, where: raw.where, src: raw.src, lang: own, sections } : null;
}
export const loadMaamarText = (id: string, day: number, lang: MaamarLang) =>
  get<Raw>(`maamarim/${id}/text/${dayFile(day)}.json`).then((x) => (x ? pickText(x, lang) : null));
/** файл слайдов дня на языке: русские — slides/<NN>/, другие — slides/<язык>/<NN>/ */
export const slidesFile = (id: string, day: number, lang: MaamarLang) => `maamarim/${id}/slides/${lang === 'ru' ? '' : `${lang}/`}${dayFile(day)}/slides.json`;
export interface MaamarSlides {
  lang: MaamarLang;
  slides: Slide[];
}
/** слайды дня на языке содержания; нет их — русские */
export const loadMaamarSlides = (m: Maamar, day: number, lang: MaamarLang): Promise<MaamarSlides | null> => {
  const load = (l: MaamarLang) => get<{ slides: Slide[] }>(slidesFile(m.id, day, l)).then((x) => (x?.slides?.length ? { lang: l, slides: x.slides } : null));
  return lang !== 'ru' && m.slides?.includes(lang) ? load(lang).then((x) => x ?? load('ru')) : load('ru');
};
/** перевод текста дня: абзацы по номеру части текста */
export interface MaamarTr {
  lang: MaamarLang;
  parts: Record<number, string[]>;
}
export const loadMaamarTr = (id: string, day: number, lang: MaamarLang): Promise<MaamarTr | null> =>
  get<{ sections?: { n: number; paras: string[] }[] }>(`maamarim/${id}/tr/${lang}/${dayFile(day)}.json`).then((x) => {
    const parts: Record<number, string[]> = {};
    for (const s of x?.sections ?? []) if (Array.isArray(s.paras) && s.paras.length) parts[s.n] = s.paras;
    return Object.keys(parts).length ? { lang, parts } : null;
  });

/** как показан текст дня с переводом: в два столбца (перевод слева, иврит справа), только иврит или только перевод */
export type MaamarView = 'cols' | 'he' | 'tr';
export const MAAMAR_VIEWS: MaamarView[] = ['cols', 'he', 'tr'];
const VIEW_KEY = 'niflaot:maamar-view';
/** выбор читателя; null — ещё не выбирал (тогда — два столбца, а тому, кто не читает на иврите, — перевод) */
export function readMaamarView(): MaamarView | null {
  try {
    const v = localStorage.getItem(VIEW_KEY) as MaamarView | null;
    return v && MAAMAR_VIEWS.includes(v) ? v : null;
  } catch {
    return null;
  }
}
export function saveMaamarView(v: MaamarView) {
  try {
    localStorage.setItem(VIEW_KEY, v);
  } catch {}
}

/** папка картинок слайдов дня в R2 (rambam-slides/<она>/ в git) */
export const slidesDir = (id: string, day: number, lang: MaamarLang = 'ru') => `maamar-${id}-${dayFile(day)}${lang === 'ru' ? '' : `-${lang}`}`;

export const isStudyDay = (iso: string) => !restReason(iso);

/** дата дня n (с 1) */
export function dateOfDay(m: Maamar, n: number): string {
  let d = m.start;
  for (let k = 0; ; d = addDays(d, 1)) if (isStudyDay(d) && ++k === n) return d;
}
/** день плана на эту дату: в день отдыха — ближайший следующий учебный; до начала — 1; после конца — последний */
export function dayOn(m: Maamar, iso: string): number {
  if (iso < m.start) return 1;
  let d = iso;
  while (!isStudyDay(d)) d = addDays(d, 1);
  let n = 0;
  for (let x = m.start; x <= d && n < m.days.length; x = addDays(x, 1)) if (isStudyDay(x)) n++;
  return Math.max(1, n);
}

export const MAAMAR_DONE_KEY = 'niflaot:maamar-done';
const DONE_EVENT = 'niflaot:maamar-done';
export const doneKey = (id: string, day: number) => `${id}:${day}`;
export function readMaamarDone(): Record<string, number> {
  try {
    const s = JSON.parse(localStorage.getItem(MAAMAR_DONE_KEY) ?? 'null');
    return s && typeof s === 'object' ? s : {};
  } catch {
    return {};
  }
}
export function useMaamarDone(): [Record<string, number>, (id: string, day: number, on: boolean) => void] {
  const [s, set] = useState(readMaamarDone);
  useEffect(() => {
    const on = () => set(readMaamarDone());
    window.addEventListener(DONE_EVENT, on);
    window.addEventListener('storage', on);
    return () => {
      window.removeEventListener(DONE_EVENT, on);
      window.removeEventListener('storage', on);
    };
  }, []);
  const mark = useCallback((id: string, day: number, on: boolean) => {
    const x = readMaamarDone();
    const now = Math.floor(Date.now() / 1000);
    x[doneKey(id, day)] = on ? now : -now;
    try {
      localStorage.setItem(MAAMAR_DONE_KEY, JSON.stringify(x));
    } catch {}
    window.dispatchEvent(new Event(DONE_EVENT));
    if (on) (markStudied(), earn('read', `mm:${id}:${day}`));
  }, []);
  return [s, mark];
}
