/**
 * «Архив листов для печати» (src/core/printArchive.ts, страница #/print): makes one PDF a week in ru / en / de — the sheet
 * «К шабатнему столу», the Memo game of the week's commentary lesson and «Неделя в Академии», one after another — the same
 * way «Печать» makes each of them (the live site's page in a headless browser), merged with pdf-lib, into
 * print-out/week/<Shabbat>-<lang>.pdf, and lists them in print-out/list.txt; .github/workflows/print-archive.yml puts them
 * into R2 (bucket niflaot-rambam, print/…).
 * A week that is already in R2 is skipped, except this week: its sheets may still change, so it is made anew.
 * On Shabbat — nothing (from Friday noon UTC).
 *
 *   npx tsx scripts/print-archive.ts [--date 2026-12-17] [--force] [--only 2026-12-19] [--dry]
 *
 * `--force` — every week anew; `--only` — just this week (its Shabbat); `--dry` — only print what would be made;
 * `PDF_SITE` — a local copy of the site, `CHROMIUM_PATH` — your own browser. Needs `npm i --no-save playwright pdf-lib`.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { archiveWeeks, isCurrent, pdfKey, pdfUrl, PRINT_LANGS, type PrintPart, type PrintWeek, type PrintLang } from '../src/core/printArchive';
import { SITE_URL } from '../src/core/site';

const args = process.argv.slice(2);
const arg = (name: string) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const DRY = args.includes('--dry');
const FORCE = args.includes('--force') || process.env.PRINT_FORCE === 'true';
const ONLY = arg('--only') || process.env.PRINT_ONLY || '';
const OUT = 'print-out';

const now = new Date();
const today = arg('--date') ?? now.toISOString().slice(0, 10);
const wd = now.getUTCDay();
if (!DRY && !arg('--date') && (wd === 6 || (wd === 5 && now.getUTCHours() >= 12))) {
  console.log('Шабат — сегодня листы не делаем.');
  process.exit(0);
}

async function inR2(url: string): Promise<boolean> {
  for (let i = 0; i < 3; i++) {
    try {
      const res = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(15_000) });
      return res.ok;
    } catch {
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
  return false;
}

const weeks = archiveWeeks(today).filter((w) => !ONLY || w.shabbat === ONLY);
if (ONLY && !weeks.length) {
  console.error(`Нет такой недели на ${today}: ${ONLY}`);
  process.exit(1);
}
const todo: [PrintWeek, PrintLang][] = [];
for (const w of weeks)
  for (const lang of PRINT_LANGS) {
    const fresh = FORCE || !!ONLY || isCurrent(w, today);
    if (fresh || !(await inR2(pdfUrl(w, lang)))) todo.push([w, lang]);
  }
console.log(`${today}: недель ${weeks.length}, сделать PDF: ${todo.length}`);
if (DRY) {
  for (const [w, lang] of todo) console.log(`  ${pdfKey(w, lang)}: ${w.parts.map((p) => p.kind).join(' + ')}`);
  process.exit(0);
}

const { chromium } = await import('playwright');
const { PDFDocument } = await import('pdf-lib');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });

async function partPdf(part: PrintPart, lang: PrintLang): Promise<Uint8Array> {
  const page = await browser.newPage();
  try {
    await page.route(/goatcounter/, (r) => r.abort());
    // a machine: no onboarding; the sheets are the same in both modes, and the Memo print is the kids' one
    await page.addInitScript(() => {
      localStorage.setItem('niflaot:mode', 'kids');
      localStorage.setItem('niflaot:hebrew', 'letters');
      localStorage.setItem('niflaot:tour', 'done');
      // the Memo in colour (владелец, 17.12.2026: «Мемо цветная»); a lesson without a colour set keeps its line art
      localStorage.setItem('niflaot:print-memo-options', JSON.stringify({ cards: true, info: true, color: false, pics: 'color' }));
    });
    await page.goto(`${process.env.PDF_SITE || SITE_URL}/?lang=${lang}#/${part.route}`, { waitUntil: 'load' });
    await page.waitForSelector(part.ready, { timeout: 60_000 });
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((r) => ((i.onload = r), (i.onerror = r))))));
    });
    await page.emulateMedia({ media: 'print' });
    return await page.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true });
  } finally {
    await page.close();
  }
}

const made: string[] = [];
let failed = 0;
try {
  for (const [w, lang] of todo) {
    const key = pdfKey(w, lang);
    try {
      const doc = await PDFDocument.create();
      doc.setTitle(`Niflaot · ${w.parsha ?? ''} · ${w.shabbat}`);
      doc.setAuthor('niflaot.app');
      for (const part of w.parts) {
        const src = await PDFDocument.load(await partPdf(part, lang));
        for (const p of await doc.copyPages(src, src.getPageIndices())) doc.addPage(p);
      }
      const pdf = await doc.save();
      const file = `${OUT}/${key}`;
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, pdf);
      made.push(key);
      console.log(`  ${key}: ${doc.getPageCount()} стр., ${Math.round(pdf.length / 1024)} KB`);
    } catch (e) {
      failed++;
      console.error(`  ${key}: ${(e as Error).message}`);
    }
  }
} finally {
  await browser.close();
}
mkdirSync(OUT, { recursive: true });
writeFileSync(`${OUT}/list.txt`, made.map((k) => `${k}\n`).join(''));
console.log(`Готово: ${made.length}, не вышло: ${failed}`);
if (failed) process.exit(1);
