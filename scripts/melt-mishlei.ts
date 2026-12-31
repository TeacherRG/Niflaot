/**
 * «Тающий стих» — раздел «Мишлей» (src/components/MeltPage.tsx): every chapter of Mishlei as a file
 * `public/reading/mishlei/<chapter>.json` = {c, v: [[Hebrew, English (JPS), ru?, de?], …]} — the Hebrew and the English from the days of
 * the Tanakh cycle (public/tanakh/<date>.json, as on the page of the day), the project's translation where the cycle has one
 * (src/tanakh/ru|de/proverbs.json; before the cycle reaches Mishlei — scripts/data/mishlei-ru|de.json, the verse after JPS,
 * read with Rashi and Metzudat David). `npx tsx scripts/melt-mishlei.ts` writes them, `--check` only compares (in `npm run check`).
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';

const check = process.argv.includes('--check');
const books = JSON.parse(readFileSync('src/tanakh/books.json', 'utf8')).books as { slug: string; verses: number[] }[];
const counts = books.find((b) => b.slug === 'proverbs')!.verses;
const he = new Map<string, [string, string]>();
for (const f of readdirSync('public/tanakh').filter((x) => /^\d{4}-\d\d-\d\d\.json$/.test(x))) {
  const d = JSON.parse(readFileSync(`public/tanakh/${f}`, 'utf8'));
  for (const v of d.ketuvim?.verses ?? []) if (v.b === 'proverbs') he.set(`${v.c}:${v.v}`, [v.he, v.en ?? '']);
}
/** the project's translation: the cycle's (src/tanakh/<l>/proverbs.json), else the verses translated ahead (scripts/data/mishlei-<l>.json) */
const own = (l: string): Record<string, { t?: string }> => {
  const cycle = existsSync(`src/tanakh/${l}/proverbs.json`) ? JSON.parse(readFileSync(`src/tanakh/${l}/proverbs.json`, 'utf8')) : {};
  const ahead: Record<string, string> = existsSync(`scripts/data/mishlei-${l}.json`) ? JSON.parse(readFileSync(`scripts/data/mishlei-${l}.json`, 'utf8')) : {};
  const out: Record<string, { t?: string }> = {};
  for (const [k, t] of Object.entries(ahead)) out[k] = { t };
  for (const [k, x] of Object.entries(cycle) as [string, { t?: string }][]) if (x.t) out[k] = { t: x.t };
  return out;
};
const ru = own('ru');
const de = own('de');
const errors: string[] = [];
// the Names and the style of the project (as in the translation of the cycle)
const RULES: Record<string, [RegExp, string][]> = {
  ru: [
    [/(?<![\p{L}-])(?:Бог(?:а|у|ом|е)?|Господ(?:ь|а|у|ом|е))(?!\p{L})|Всевышн/u, 'Б-г, Г-сподь'],
    [/псал(о|ом)м|Псал/iu, 'Теґилим, не псалом'],
    [/[a-z]/i, 'латиница'],
  ],
  de: [
    [/\b(Gott|Gottes|Herr|Herrn|HERR)\b/u, 'G-tt, der Ewige'],
    [/\b(Psalm|Ihnen)\b/u, 'Stil'],
  ],
};
for (const [l, m] of [
  ['ru', ru],
  ['de', de],
] as const)
  for (const [k, x] of Object.entries(m)) {
    const [c, v] = k.split(':').map(Number);
    if (!(c >= 1 && c <= counts.length && v >= 1 && v <= counts[c - 1])) errors.push(`${l} ${k}: no such verse`);
    for (const [re, why] of RULES[l]) if (x.t && re.test(x.t)) errors.push(`${l} ${k}: ${why} — ${x.t}`);
  }
mkdirSync('public/reading/mishlei', { recursive: true });
counts.forEach((n, i) => {
  const c = i + 1;
  const v: string[][] = [];
  for (let k = 1; k <= n; k++) {
    const x = he.get(`${c}:${k}`);
    if (!x || !x[0] || !x[1]) errors.push(`Mishlei ${c}:${k}: no Hebrew or English`);
    const row = [x?.[0] ?? '', x?.[1] ?? ''];
    const r = ru[`${c}:${k}`]?.t;
    const d = de[`${c}:${k}`]?.t;
    if (r || d) row.push(r ?? '', d ?? '');
    v.push(row);
  }
  const out = JSON.stringify({ c, v }) + '\n';
  const path = `public/reading/mishlei/${c}.json`;
  if (check) {
    if (!existsSync(path) || readFileSync(path, 'utf8') !== out) errors.push(`${path}: not as the days of the cycle — run npx tsx scripts/melt-mishlei.ts`);
  } else writeFileSync(path, out);
});
/**
 * «Кто быстрее», «Тающий стих» (src/core/race.ts): short verses of Mishlei anybody understands — next to the texts of «Наизусть», so
 * that a verse doesn't come back every other game (owner, 31.12.2026: «Шма Исраэль буквально через один… неинтересно»).
 */
const RACE = `3:1 3:2 3:6 3:13 3:15 3:18 3:27 3:30 3:35 10:1 10:7 10:8 10:11 10:12 10:19 10:25 11:2 11:13 11:14 11:17 11:25 11:30 12:14 12:15 12:16
  12:18 12:19 12:25 12:28 13:3 13:7 13:9 13:14 13:20 15:1 15:2 15:4 15:13 15:14 15:15 15:17 15:18 15:22 15:23 15:28 15:30 16:16 16:18 16:19 16:24
  16:31 16:32 17:1 17:6 17:9 17:17 17:22 17:27 17:28 18:4 18:13 18:15 18:16 18:17 20:3 20:5 20:13 20:15 20:18 20:29 22:1 22:6 22:9 22:28 27:1 27:2
  27:5 27:10 27:17 27:18 27:19`.split(/\s+/);
{
  const rows = RACE.map((r) => ({ r, he: he.get(r)?.[0] ?? '', en: he.get(r)?.[1] ?? '', ru: ru[r]?.t ?? '', de: de[r]?.t ?? '' }));
  for (const x of rows) if (!x.he || !x.en || !x.ru || !x.de) errors.push(`race ${x.r}: a text is missing`);
  const out = JSON.stringify(rows) + '\n';
  const path = 'public/reading/mishlei/race.json';
  if (check) {
    if (!existsSync(path) || readFileSync(path, 'utf8') !== out) errors.push(`${path}: old — run npx tsx scripts/melt-mishlei.ts`);
  } else writeFileSync(path, out);
}
if (errors.length) {
  console.error(`✗ melt-mishlei: ${errors.length}\n` + errors.slice(0, 20).join('\n'));
  process.exit(1);
}
console.log(`✓ melt-mishlei: ${counts.length} chapters, ${he.size} verses, translated ru ${Object.keys(ru).length}, de ${Object.keys(de).length}`);
