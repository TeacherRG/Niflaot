/**
 * The comments of a day of «Тора с Бааль ґа-Турим» in short: the verse, the title and what it teaches (one sentence) —
 * for «Неделя в Академии» (weekDigest.ts) and the card of the day at the end of «Дрейдл». Light: no cycle data.
 */
import type { Lesson } from '../lessons/types';
import { dayEntries, turimDayFor } from './turimDaily';

const count = (s: string, c: string) => s.split(c).length - 1;
/** No quotation cut in the middle: as many opening marks as closing ones (« », “ ” in English, „ “ in German). */
export const balanced = (s: string) =>
  count(s, '«') === count(s, '»') && (s.includes('„') ? count(s, '„') === count(s, '“') : count(s, '“') === count(s, '”')) && count(s, '"') % 2 === 0;

/** The first sentence of a text — the shortest beginning that ends a sentence with its quotes closed; the whole text if none. */
export function firstSentence(text: string): string {
  for (const m of text.matchAll(/[.!?…]+[»”“"]?(?=\s)/g)) {
    const head = text.slice(0, m.index + m[0].length);
    if (balanced(head)) return head;
  }
  return text;
}

export const stripHtml = (s: string) => s.replace(/<sup[^>]*><\/sup>/g, '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

/** A comment of Baal HaTurim in short: the verse, its title and what it teaches (one sentence). */
export interface TurimNote {
  ref: string;
  title: string;
  lesson: string;
}

/** The two comments of day `n` of a lesson. */
export function turimNotes(lesson: Lesson, n: number, lang: 'ru' | 'en' | 'de'): TurimNote[] {
  const text = lesson.texts[lang] ?? lesson.texts.ru!;
  return dayEntries(lesson, n).map((e): TurimNote => {
    if (e.memo !== undefined) {
      const m = text.memo?.items[e.memo];
      return { ref: e.ref, title: m?.title ?? '', lesson: firstSentence(stripHtml(m?.moral ?? '')) };
    }
    const it = e.text !== undefined ? text.daily?.items[e.text] : undefined;
    const expl = it?.b.match(/<p class="expl">([\s\S]*?)<\/p>/)?.[1] ?? '';
    // «Пояснение.» / «Explanation.» / «Erklärung.» — the label, not the sentence
    const said = stripHtml(expl.replace(/^\s*<b>[^<]*<\/b>\s*/, ''));
    return { ref: e.ref, title: it?.h ?? '', lesson: firstSentence(said) };
  });
}

/** Today's day of the Torah with Baal HaTurim (or the next one — on Shabbat), in short, with its link. */
export function turimToday(today: string, lang: 'ru' | 'en' | 'de') {
  const d = turimDayFor(today);
  if (!d) return null;
  return { lesson: d.lesson, n: d.n, date: d.date, notes: turimNotes(d.lesson, d.n, lang), href: `#/${d.lesson.slug}/day/${d.n}` };
}
