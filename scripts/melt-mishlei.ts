/**
 * «Тающий стих» — раздел «Мишлей» (src/components/MeltPage.tsx): every chapter of Mishlei as a file
 * `public/reading/mishlei/<chapter>.json` = {c, v: [[Hebrew, English (JPS), ru?, de?], …]} — the Hebrew and the English from the days of
 * the Tanakh cycle (public/tanakh/<date>.json, as on the page of the day), the project's translation where the cycle has one
 * (src/tanakh/ru|de/proverbs.json). `npx tsx scripts/melt-mishlei.ts` writes them, `--check` only compares (in `npm run check`).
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
const own = (l: string): Record<string, { t?: string }> => (existsSync(`src/tanakh/${l}/proverbs.json`) ? JSON.parse(readFileSync(`src/tanakh/${l}/proverbs.json`, 'utf8')) : {});
const ru = own('ru');
const de = own('de');
const errors: string[] = [];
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
if (errors.length) {
  console.error(`✗ melt-mishlei: ${errors.length}\n` + errors.slice(0, 20).join('\n'));
  process.exit(1);
}
console.log(`✓ melt-mishlei: ${counts.length} chapters, ${he.size} verses`);
