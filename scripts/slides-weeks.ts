/**
 * Недели слайдов Тании и Рамбама — для PDF «Вся неделя» (src/core/slidesWeek.ts, scripts/slides-pdf.py --weeks):
 *   npx tsx scripts/slides-weeks.ts <файл.json> [<папка слайдов> …]
 * → [{name: "tanya-week-2027-01-03", days: [{label, dir}]}] — недели, где есть слайды хотя бы одного дня; названы папки —
 * только недели, в которых они стоят.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { addDays, chapterOn } from '../src/core/rambam';
import { tanyaKeys } from '../src/core/tanya';
import { daysOf, sundayOf, weekName, type SlidesKind } from '../src/core/slidesWeek';

const [out, ...changed] = process.argv.slice(2);
if (!out) throw new Error('slides-weeks.ts <file.json> [<slides folder> …]');
const index = JSON.parse(readFileSync('public/tanya/index.json', 'utf8')) as Record<'m' | 'p', Record<string, string>>;
const day = (d: string) => `${d.slice(8)}.${d.slice(5, 7)}.${d.slice(0, 4)}`;

function of(kind: SlidesKind, d: string) {
  if (kind === 'rambam') {
    const c = chapterOn(d);
    return existsSync(`public/rambam/slides/${c.id}/slides.json`) ? [{ dir: c.id, label: `${day(d)} · ${c.book.ru ?? c.book.en}, ${c.perek}` }] : [];
  }
  const { kind: year, keys } = tanyaKeys(d);
  return keys
    .map((k) => index[year][k])
    .filter((id) => id && existsSync(`public/tanya/slides/${id}/slides.json`))
    .map((id) => ({ dir: `tanya-${id}`, label: day(d) }));
}

const weeks = [];
// the slides of both courses start in the week of 22.11.2026; a year and a month ahead — all that may be ready
const end = addDays(new Date().toISOString().slice(0, 10), 400);
for (let s = sundayOf('2026-11-22'); s <= end; s = addDays(s, 7))
  for (const kind of ['tanya', 'rambam'] as const) {
    const days = daysOf(s).flatMap((d) => of(kind, d));
    if (days.length && (!changed.length || days.some((x) => changed.includes(x.dir)))) weeks.push({ name: weekName(kind, s), days });
  }
writeFileSync(out, JSON.stringify(weeks, null, 1));
console.log(`${weeks.length} недель: ${weeks.map((w) => `${w.name} (${w.days.length})`).join(', ')}`);
