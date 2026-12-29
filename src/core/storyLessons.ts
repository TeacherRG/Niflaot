/**
 * Уроки Танаха к рассказу «Рассказов Танаха» (владелец, 28.12.2026: «присоедини ссылки на наши уже существующие уроки Танаха к
 * детскому Танаху»): отрывки дня Пророков и Писаний о том же месте. Урок готов, когда к его дню есть «Вопросы к отрывку» —
 * они пишутся вместе с переводом проекта, поэтому список растёт сам, неделя за неделей. Проверка — scripts/check-stories.ts.
 */
import { BOOKS, rangeLabel, track, type CycleDay, type Section } from './tanakhCycle';
import { inRef, type StoryMeta } from './stories';
import { TORAH_CHAPTERS } from './torahBooks';

export interface StoryLesson {
  date: string;
  section: Section;
  range: [number, number];
}

/** Отрывки, где начинается место рассказа или где о нём не меньше половины стихов (задетый краем — урок другого рассказа). */
export function storyLessons(m: StoryMeta, days: CycleDay[], ready: (date: string) => boolean): StoryLesson[] {
  const out: StoryLesson[] = [];
  for (const section of ['neviim', 'ketuvim'] as const) {
    const all = track(section);
    for (const d of days) {
      if (!ready(d.date)) continue;
      const verses = all.slice(...d[section]).map((v) => ({ b: v.book.slug, c: v.chapter, v: v.verse }));
      const k = verses.filter((v) => m.r.some((r) => inRef(r, v))).length;
      if (k && (k * 2 >= verses.length || verses.some((v) => m.r.some((r) => r[0] === v.b && r[1] === v.c && r[2] === v.v))))
        out.push({ date: d.date, section, range: d[section] });
    }
  }
  return out;
}

export const lessonLabel = (l: StoryLesson, lang: 'ru' | 'en' | 'de' | 'uk' | 'he') => rangeLabel(l.section, l.range, lang);
/** адрес первого стиха урока — для читателя с личным годовым планом, у которого другие дни */
export const lessonVerse = (l: StoryLesson) => {
  const v = track(l.section)[l.range[0]];
  return `${v.book.slug}-${v.chapter}-${v.verse}`;
};

/** главы Теґилим рассказа — их читает чтец в «Святом чтении» */
export const storyPsalms = (m: StoryMeta) => [
  ...new Set(m.r.filter((r) => r[0] === 'psalms').flatMap(([, a, , z]) => Array.from({ length: z - a + 1 }, (_, i) => a + i))),
];
export const hasBook = (m: StoryMeta, slug: string) => m.r.some((r) => r[0] === slug);

/**
 * Место рассказа одной строкой — под названием (владелец, 28.12.2026: «у каждого рассказа вверху должно быть написано, какой
 * отрывок он рассказывает»): «Йеґошуа 5:13 – 6:27», «Теґилим 1; 8; 19»; целые главы — без стихов, книга — один раз.
 */
export function storyPlace(m: StoryMeta, lang: 'ru' | 'en' | 'de' | 'uk'): string {
  const sep = lang === 'de' ? ',' : ':';
  const out: string[] = [];
  let book = '';
  for (const [slug, c1, v1, c2, v2] of m.r) {
    const b = [...BOOKS, ...TORAH_CHAPTERS].find((x) => x.slug === slug)!;
    const whole = v1 === 1 && v2 === b.verses[c2 - 1];
    const text = whole
      ? c1 === c2 ? `${c1}` : `${c1}–${c2}`
      : c1 === c2
        ? `${c1}${sep}${v1}${v2 === v1 ? '' : `–${v2}`}`
        : `${c1}${sep}${v1} – ${c2}${sep}${v2}`;
    if (slug === book) out[out.length - 1] += `; ${text}`;
    else out.push(`${b.name[lang]} ${text}`);
    book = slug;
  }
  // U+2060 — чтобы «6–8» не рвалось на две строки
  return out.join(' · ').replace(/ – /g, '\u00a0–\u00a0').replace(/(\d)–(\d)/g, '$1\u2060–\u2060$2');
}
