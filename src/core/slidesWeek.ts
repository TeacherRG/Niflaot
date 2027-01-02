/**
 * Слайды за неделю одним PDF (владелец, 02.01.2027): «Тания — урок в день» и «Мишне Тора — глава в день», с воскресенья по Шабат
 * (оба цикла идут и в Шабат). Файлы собирает scripts/slides-pdf.py --weeks из PDF дней (.github/workflows/tanya-slides-pdf.yml) и
 * кладёт в R2: <tanya|rambam>-week-<воскресенье>/slides.pdf. Какие дни в неделе — здесь, одинаково на странице и в скрипте
 * (scripts/slides-weeks.ts). Нет слайдов дня — в файле остальные дни недели.
 */
import { addDays, chapterOn, loadSlides, slideSrc } from './rambam';
import { loadTanyaSlides, portionsOn } from './tanya';

export type SlidesKind = 'tanya' | 'rambam';
/** the Sunday of the week of this date */
export const sundayOf = (iso: string) => addDays(iso, -new Date(`${iso}T00:00:00Z`).getUTCDay());
export const daysOf = (sunday: string) => [0, 1, 2, 3, 4, 5, 6].map((n) => addDays(sunday, n));
export const weekName = (kind: SlidesKind, sunday: string) => `${kind}-week-${sunday}`;
export const weekPdf = (kind: SlidesKind, sunday: string) => slideSrc(weekName(kind, sunday), 'slides.pdf');
/** megabytes of a slide in these PDFs, about (for «≈ N МБ») */
const MB: Record<SlidesKind, number> = { tanya: 0.62, rambam: 0.29 };

/** what the week's file holds now: days with slides, slides, megabytes */
export async function weekHolds(kind: SlidesKind, sunday: string) {
  const counts = await Promise.all(
    daysOf(sunday).map(async (d) => {
      const lists = kind === 'rambam' ? [await loadSlides(chapterOn(d).id)] : await Promise.all((await portionsOn(d)).map(loadTanyaSlides));
      return lists.reduce((n, x) => n + (x?.length ?? 0), 0);
    }),
  );
  const slides = counts.reduce((a, b) => a + b, 0);
  return { days: counts.filter(Boolean).length, slides, mb: Math.max(1, Math.round(slides * MB[kind])) };
}
