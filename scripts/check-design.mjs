/**
 * Дизайн-кодекс «Нифлаот» (docs/DESIGN-CODE.md, владелец, 14.12.2026) — то, что можно измерить.
 * Starts the site (vite) and opens every page of ROUTES on 360, 375, 390, 412 and 430 px wide phones, and checks:
 * no horizontal scroll of the page; buttons and link-buttons ≥ 44 × 44 px (a link inside a sentence does not count);
 * text ≥ 12 px; at most one primary button (`.btn` without `ghost`) on the first screen; no JavaScript errors;
 * a toggle (`aria-expanded`) has an arrow or words. Each finding: page, width, what and where.
 * Run: node scripts/check-design.mjs [route[@kids]…]   (SHOTS=<folder> — screenshots; PORT=<n> — the port of vite).
 * Not in `npm run check`: it needs a browser.
 */
import { spawn, execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require(execSync('npm root -g').toString().trim() + '/playwright')); }

const SITE = Number(process.env.PORT || 5181);
const ORIGIN = `http://localhost:${SITE}`;
/** the pages to check: [route, mode, localStorage to set] — a new or redesigned page goes here */
const ROUTES = [
  ['#/books', 'adults', { 'niflaot:library-tab': 'learn' }],
  ['#/books', 'adults', { 'niflaot:library-tab': 'shelves' }],
  ['#/books', 'adults', { 'niflaot:library-tab': 'train' }],
  ['#/books', 'kids', { 'niflaot:library-tab': 'learn' }],
  ['#/books/2', 'adults', {}],
];
const WIDTHS = [360, 375, 390, 412, 430];
const only = process.argv.slice(2);
// a route that is not in ROUTES is checked as it is: `#/neviim` (adults) or `#/neviim@kids`
const routes = only.length
  ? only.flatMap((a) => { const [r, m] = a.split('@'); const known = ROUTES.filter(([x, mode]) => x === r && (!m || mode === m)); return known.length ? known : [[r, m || 'adults', {}]]; })
  : ROUTES;

const kid = spawn('npx', ['vite', '--port', String(SITE), '--strictPort'], { stdio: 'ignore', detached: true });
const stop = () => { try { process.kill(-kid.pid, 'SIGTERM'); } catch {} };
process.on('exit', stop);
for (let i = 0; ; i++) {
  try { await fetch(ORIGIN + '/'); break; } catch {}
  if (i > 120) throw new Error('vite did not start');
  await new Promise((r) => setTimeout(r, 1000));
}

const browser = await chromium.launch({ args: ['--disable-blink-features=AutomationControlled'] });
if (process.env.SHOTS) mkdirSync(process.env.SHOTS, { recursive: true });
const found = [];

for (const [route, mode, extra] of routes) {
  for (const w of WIDTHS) {
    const tag = `${route} ${mode}${extra['niflaot:library-tab'] ? ' ' + extra['niflaot:library-tab'] : ''}`;
    const ctx = await browser.newContext({ viewport: { width: w, height: 800 } });
    await ctx.addInitScript(([mode, extra]) => {
      const set = { 'niflaot:mode': mode, 'niflaot:hebrew': 'letters', 'niflaot:tour': 'done', 'niflaot:lang': 'ru', 'niflaot:trial': String(Date.now()), ...extra };
      for (const [k, v] of Object.entries(set)) localStorage.setItem(k, v);
    }, [mode, extra]);
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(ORIGIN + '/' + route);
    await page.waitForTimeout(2500);
    const r = await page.evaluate(() => {
      const out = [];
      const vis = (el) => { const s = getComputedStyle(el); const b = el.getBoundingClientRect(); return s.visibility !== 'hidden' && s.display !== 'none' && b.width > 0 && b.height > 0 && !el.closest('[inert],[aria-hidden="true"]'); };
      const where = (el) => (el.getAttribute('aria-label') || el.textContent || el.className || el.tagName).toString().replace(/\s+/g, ' ').trim().slice(0, 50);
      const doc = document.documentElement;
      if (doc.scrollWidth > innerWidth + 1) out.push(`горизонтальная прокрутка: ширина ${doc.scrollWidth} px`);
      const main = document.querySelector('.wrap') || document.body;
      // tap targets: buttons, summaries and links that look like buttons (not a link inside a sentence)
      for (const el of main.querySelectorAll('button, summary, a[class], [role=button]')) {
        if (!vis(el)) continue;
        const b = el.getBoundingClientRect();
        if (b.height < 44 - 0.5 || b.width < 44 - 0.5) out.push(`мала область нажатия ${Math.round(b.width)}×${Math.round(b.height)}: «${where(el)}»`);
      }
      // text size
      const small = new Map();
      const walk = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
      for (let n; (n = walk.nextNode()); ) {
        const el = n.parentElement;
        if (!n.textContent.trim() || !el || !vis(el)) continue;
        const fs = parseFloat(getComputedStyle(el).fontSize);
        if (fs < 12 - 0.01) small.set(where(el), fs);
      }
      for (const [k, fs] of small) out.push(`текст ${fs} px < 12: «${k}»`);
      // primary buttons on the first screen
      const prim = [...main.querySelectorAll('.btn:not(.ghost)')].filter((el) => vis(el) && el.getBoundingClientRect().top < innerHeight);
      if (prim.length > 1) out.push(`на первом экране ${prim.length} главных кнопки: ${prim.map((e) => '«' + where(e) + '»').join(', ')}`);
      // a toggle shows that it opens
      for (const el of main.querySelectorAll('[aria-expanded]')) {
        if (!vis(el)) continue;
        if (!/[▾▸▴▲▼›⌄]/.test(el.textContent) && !el.querySelector('i, svg')) out.push(`раскрывающийся без значка: «${where(el)}»`);
      }
      return out;
    });
    for (const e of errors) r.push('ошибка JS: ' + e);
    for (const x of r) found.push([tag, w, x]);
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${route.replace(/\W+/g, '_')}-${mode}-${extra['niflaot:library-tab'] ?? ''}-${w}.png`, fullPage: true });
    await ctx.close();
  }
}
await browser.close();
stop();
// one finding repeated on every width — once, with the widths
const grouped = new Map();
for (const [head, w, what] of found) grouped.set(head + ' | ' + what, [...(grouped.get(head + ' | ' + what) ?? []), w]);
if (!grouped.size) console.log(`✓ дизайн-кодекс: ${routes.length} страниц × ${WIDTHS.length} ширин — без замечаний`);
else {
  for (const [k, ws] of grouped) { const [head, what] = k.split(' | '); console.log(`✗ ${head} (${ws.join(', ')} px): ${what}`); }
  process.exitCode = 1;
}
