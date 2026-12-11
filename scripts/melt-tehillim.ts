/**
 * «Тающий стих» — раздел «Теґилим» (src/components/MeltPage.tsx): the translation of every chapter of Tehillim as a file
 * `public/reading/tehillim-tr/<chapter>.json` = {c, v: [[English (JPS), ru?, de?], …]} — the Hebrew stays the text of «Святое чтение»
 * (public/reading/tehillim/<chapter>.json); the English — from the days of the Tanakh cycle (public/tanakh/<date>.json, as on the page of
 * the day), ru / de — the project's translation where the cycle has one (src/tanakh/ru|de/psalms.json), else the verses translated ahead
 * (scripts/data/tehillim-ru|de.json = {"<chapter>:<verse>": text}, after JPS, by Rashi / Metzudat David). `npx tsx scripts/melt-tehillim.ts`
 * writes them, `--check` only compares (in `npm run check`).
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';

const check = process.argv.includes('--check');
const books = JSON.parse(readFileSync('src/tanakh/books.json', 'utf8')).books as { slug: string; verses: number[] }[];
const counts = books.find((b) => b.slug === 'psalms')!.verses;
const en = new Map<string, string>();
for (const f of readdirSync('public/tanakh').filter((x) => /^\d{4}-\d\d-\d\d\.json$/.test(x))) {
  const d = JSON.parse(readFileSync(`public/tanakh/${f}`, 'utf8'));
  for (const v of d.ketuvim?.verses ?? []) if (v.b === 'psalms') en.set(`${v.c}:${v.v}`, v.en ?? '');
}
const errors: string[] = [];
// the Names and the style of the project (as in the translation of the cycle)
const RULES: Record<string, [RegExp, string][]> = {
  ru: [
    [/(?<![\p{L}-])(?:Бог(?:а|у|ом|е)?|Господ(?:ь|а|у|ом|е))(?!\p{L})|божеств/u, 'Б-г, Г-сподь'],
    [/псал|сатан/iu, 'Теґилим, не псалом; обвинитель'],
    [/[a-z]/i, 'латиница'],
  ],
  de: [[/\b(Gott|Gottes|Götter|HERR|Psalm|Ihnen|Satan)\b/u, 'G-tt, der Ewige; Götzen; Stil']],
};
const own = (l: 'ru' | 'de'): Record<string, { t?: string }> => {
  const out: Record<string, { t?: string }> = existsSync(`src/tanakh/${l}/psalms.json`) ? JSON.parse(readFileSync(`src/tanakh/${l}/psalms.json`, 'utf8')) : {};
  const ahead: Record<string, string> = existsSync(`scripts/data/tehillim-${l}.json`) ? JSON.parse(readFileSync(`scripts/data/tehillim-${l}.json`, 'utf8')) : {};
  for (const [k, t] of Object.entries(ahead)) {
    for (const [re, why] of RULES[l]) if (re.test(t)) errors.push(`scripts/data/tehillim-${l}.json ${k}: ${why} — ${t}`);
    if (!/^\d+:\d+$/.test(k)) errors.push(`scripts/data/tehillim-${l}.json: «${k}» is not a verse`);
    if (!out[k]?.t) out[k] = { t };
  }
  return out;
};
const ru = own('ru');
const de = own('de');
mkdirSync('public/reading/tehillim-tr', { recursive: true });
let nRu = 0;
let nDe = 0;
counts.forEach((n, i) => {
  const c = i + 1;
  const he = JSON.parse(readFileSync(`public/reading/tehillim/${c}.json`, 'utf8')).v as string[];
  if (he.length !== n) errors.push(`Tehillim ${c}: ${he.length} verses in «Святое чтение», ${n} in the Tanakh`);
  const v: string[][] = [];
  for (let k = 1; k <= n; k++) {
    const e = en.get(`${c}:${k}`);
    if (!e) errors.push(`Tehillim ${c}:${k}: no English`);
    const row = [e ?? ''];
    const r = ru[`${c}:${k}`]?.t;
    const d = de[`${c}:${k}`]?.t;
    if (r) nRu++;
    if (d) nDe++;
    if (r || d) row.push(r ?? '', d ?? '');
    v.push(row);
  }
  const out = JSON.stringify({ c, v }) + '\n';
  const path = `public/reading/tehillim-tr/${c}.json`;
  if (check) {
    if (!existsSync(path) || readFileSync(path, 'utf8') !== out) errors.push(`${path}: not as the days of the cycle — run npx tsx scripts/melt-tehillim.ts`);
  } else writeFileSync(path, out);
});
if (errors.length) {
  console.error(`✗ melt-tehillim: ${errors.length}\n` + errors.slice(0, 20).join('\n'));
  process.exit(1);
}
console.log(`✓ melt-tehillim: ${counts.length} chapters, ${en.size} verses in English, ru ${nRu}, de ${nDe}`);
