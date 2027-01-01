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
  ['#/cheder', 'kids', {}],
  // «От Моше до Моше» — курс о цепочке передачи Торы
  ['#/moshe', 'adults', { 'niflaot:library-tab': 'learn' }],
  ['#/moshe', 'adults', { 'niflaot:library-tab': 'shelves' }],
  ['#/moshe', 'adults', { 'niflaot:library-tab': 'train' }],
  ['#/moshe', 'kids', { 'niflaot:library-tab': 'learn' }],
  ['#/moshe/3', 'adults', {}],
  ['#/psukim', 'adults', {}],
  ['#/psukim', 'kids', {}],
  ['#/psukim/1', 'adults', {}],
  ['#/academy', 'adults', {}],
  ['#/academy', 'kids', {}],
  ['#/tanya', 'adults', {}],
  ['#/rambam', 'adults', {}],
  ['#/stories', 'kids', {}],
  ['#/stories/3', 'kids', {}],
  ['#/stories/3/2', 'kids', {}],
  ['#/stories/3/5', 'kids', {}],
  ['#/stories/3/all', 'kids', {}],
  ['#/clock/calendar', 'adults', {}],
  ['#/stories/91/99', 'kids', {}],
  ['#/maamar', 'adults', {}],
  ['#/maamar/bati-5727/3', 'adults', {}],
  // перевод рядом с текстом: два столбца (день 3 — по умолчанию), только перевод, только иврит; «Не знаю букв» — сразу перевод
  ['#/maamar/bati-5727/11', 'adults', { 'niflaot:maamar-view': 'tr' }],
  ['#/maamar/bati-5727/8', 'adults', { 'niflaot:maamar-view': 'he' }],
  ['#/maamar/bati-5727/5', 'adults', { 'niflaot:hebrew': 'none' }],
  ['#/mashal/bati-5727/4', 'adults', {}],
  ['#/mashal/bati-5727/4', 'adults', { 'niflaot:profession': '{"id":"dev"}' }],
  ['#/mashal/bati-5727/4', 'adults', { 'niflaot:profession': '{"id":"doctor"}', 'niflaot:mashal-run': '{"k":"bati-5727:4","q":1,"pro":"doctor","stage":"find","at":2,"ok":true,"missed":1,"joined":1,"lim":false}' }],
  // лист на бумаге: до выбора профессии и с выбранной
  ['#/mashal/print/bati-5727/4', 'adults', {}],
  ['#/mashal/print/bati-5727/4', 'adults', { 'niflaot:profession': '{"id":"dev"}' }],
  ['#/mashal/bati-5727/10', 'kids', { 'niflaot:profession': '{"id":"home"}', 'niflaot:hebrew': 'none' }],
  // аудиоквест: «Начало» дня 1 — с выбором «Читать | Слушать», когда записано всё (пометка ready в списке записей); до этого — обычное «Начало»
  ['#/mashal/bati-5727/1', 'adults', { 'niflaot:profession': '{"id":"dev"}', 'niflaot:mashal-voice': '1' }],
  ['#/mashal/bati-5727/1', 'adults', {}],
  ['#/games', 'adults', {}],
  ['#/quiz', 'adults', {}],
  ['#/quiz', 'kids', {}],
  ['#/groups', 'adults', {}],
  ['#/groups', 'kids', {}],
  ['#/account', 'adults', {}],
  // «Кто быстрее»: выбор игры и половины экрана
  ['#/race', 'adults', {}],
  ['#/duel', 'adults', {}],
  ['#/count', 'adults', {}],
  ['#/chain', 'adults', {}],
  ['#/race/pics', 'adults', {}],
  ['#/race/pics/local', 'adults', {}],
  ['#/race/ladder/local', 'kids', {}],
  ['#/word-day', 'adults', { 'niflaot:word-day-coach': '1' }],
  ['#/word-day', 'kids', { 'niflaot:word-day-coach': '1', 'niflaot:hebrew': 'none' }],
  ['#/groups', 'adults', { 'niflaot:groups-coach': '1' }],
  ['#/groups', 'kids', { 'niflaot:groups-coach': '1', 'niflaot:hebrew': 'none' }],
  // «Четвёрки»: книги — второй вид той же игры (переключатель «Слова · Книги»)
  ['#/book-groups', 'adults', {}],
  ['#/book-groups', 'kids', {}],
  ['#/ladder', 'adults', {}],
  ['#/ladder', 'kids', { 'niflaot:hebrew': 'none' }],
  ['#/zip', 'adults', {}],
  ['#/patches', 'adults', {}],
  ['#/chain/tribes', 'adults', {}],
  ['#/chain-duel/solo/tribes/0', 'adults', {}],
  ['#/chain-duel/local/tribes/0', 'adults', {}],
  ['#/pics', 'adults', {}],
  ['#/chain/moshe/3', 'adults', {}],
  ['#/chain/tribes', 'kids', { 'niflaot:hebrew': 'none' }],
  ['#/melt/shema', 'adults', {}],
  ['#/melt/pr3/5', 'kids', { 'niflaot:hebrew': 'none' }],
];
const WIDTHS = [360, 375, 390, 412, 430];
/** buttons that sit inside a line of text or on a keyboard: 44 px would cover the neighbours — the codex allows 32 */
const INLINE = '.tk-beacon, .wd-key';
/** the looks of the account («Вид», src/core/look.ts): a tile painted with the page's own colour disappears in some of them */
const LOOKS = [['как задумано', '', ''], ['белый', '', 'white'], ['кремовый', '', 'cream'], ['сепия', '', 'sepia'], ['тёмная', 'dark', ''], ['чёрный', 'dark', 'black']];
/** in the page: links, buttons and folds that look like tiles but merge with what is behind them */
const merged = async ([name, theme, bg]) => {
  const html = document.documentElement;
  const set = (k, v) => (v ? html.setAttribute(k, v) : html.removeAttribute(k));
  set('data-theme', theme);
  set('data-bg', bg);
  await new Promise((r) => setTimeout(r, 300)); // the colours change with a transition
  const ctx = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
  const rgba = (c) => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1); return [...ctx.getImageData(0, 0, 1, 1).data]; };
  const lum = (c) => { const [r, g, b] = c.map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)]; return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  // the solid colour seen at an element; a gradient or a picture on the way — null, not judged
  const seen = (el) => {
    const layers = [];
    for (let e = el; e; e = e.parentElement) {
      const s = getComputedStyle(e);
      if (s.backgroundImage !== 'none' && e !== document.body) return null;
      const c = rgba(s.backgroundColor);
      if (c[3]) layers.push(c);
      if (c[3] === 255) break;
    }
    return layers.reverse().reduce((o, c) => o.map((v, i) => v + (c[i] - v) * (c[3] / 255)), [255, 255, 255]);
  };
  const out = new Set();
  for (const el of (document.querySelector('.wrap') || document.querySelector('main') || document.body).querySelectorAll('a, button, details')) {
    const b = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    if (b.width < 90 || b.height < 44 || s.visibility === 'hidden' || parseFloat(s.borderTopLeftRadius) < 8 || el.closest('nav, .seg, .tk-mode, [inert]')) continue;
    const ring = s.boxShadow.match(/^((?:rgba?|color)\([^)]*\)) 0px 0px 0px [1-9]/)?.[1];
    const edge = parseFloat(s.borderTopWidth) ? s.borderTopColor : ring;
    const shadow = s.boxShadow !== 'none';
    if (!edge && !shadow) continue; // not a tile
    const [me, back] = [seen(el), seen(el.parentElement)];
    if (!me || !back || ratio(me, back) >= 1.04) continue;
    const line = edge ? ratio(rgba(edge), back) : 1;
    if (line < (shadow ? 1.2 : 1.3)) out.add(`плитка сливается с фоном (${name}): «${(el.getAttribute('aria-label') || el.textContent || el.className).replace(/\s+/g, ' ').trim().slice(0, 40)}»`);
  }
  return [...out];
};
const only = process.argv.slice(2);
// a route that is not in ROUTES is checked as it is: `#/neviim` (adults) or `#/neviim@kids`
const routes = only.length
  ? only.flatMap((a) => { const [r, m] = a.split('@'); const known = ROUTES.filter(([x, mode]) => x === r && (!m || mode === m)); return known.length ? known : [[r, m || 'adults', {}]]; })
  : ROUTES;

// vite already runs on this port (several checks at once share one: vite allows one server per project) — use it
const up = await fetch(ORIGIN + '/').then(() => true, () => false);
const kid = up ? null : spawn('npx', ['vite', '--port', String(SITE), '--strictPort'], { stdio: 'ignore', detached: true });
const stop = () => { if (kid) try { process.kill(-kid.pid, 'SIGTERM'); } catch {} };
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
    const r = await page.evaluate((INLINE) => {
      const out = [];
      const vis = (el) => { const s = getComputedStyle(el); const b = el.getBoundingClientRect(); return s.visibility !== 'hidden' && s.display !== 'none' && b.width > 0 && b.height > 0 && !el.closest('[inert],[aria-hidden="true"]'); };
      const where = (el) => (el.getAttribute('aria-label') || el.textContent || el.getAttribute('class') || el.tagName).toString().replace(/\s+/g, ' ').trim().slice(0, 50);
      const doc = document.documentElement;
      if (doc.scrollWidth > innerWidth + 1) out.push(`горизонтальная прокрутка: ширина ${doc.scrollWidth} px`);
      const main = document.querySelector('.wrap') || document.querySelector('main') || document.body;
      // tap targets: buttons, summaries and links that look like buttons (not a link inside a sentence)
      for (const el of main.querySelectorAll('button, summary, a[class], [role=button]')) {
        if (!vis(el)) continue;
        const box = el.getBoundingClientRect();
        // an invisible ::before around a small button widens the area you can tap (beacons in a line of text)
        const pre = getComputedStyle(el, '::before');
        const grow = (a, c) => (pre.content !== 'none' && pre.position === 'absolute' ? Math.max(0, -(parseFloat(pre[a]) || 0)) + Math.max(0, -(parseFloat(pre[c]) || 0)) : 0);
        const b = { width: box.width + grow('left', 'right'), height: box.height + grow('top', 'bottom') };
        // the codex exception (п. 4): a beacon inside a line of text and a key of an on-screen keyboard — ≥ 32 px
        const min = el.matches(INLINE) ? 32 : 44;
        if (b.height < min - 0.5 || b.width < min - 0.5) out.push(`мала область нажатия ${Math.round(b.width)}×${Math.round(b.height)}: «${where(el)}»`);
      }
      // text size
      const small = new Map();
      const walk = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
      for (let n; (n = walk.nextNode()); ) {
        const el = n.parentElement;
        if (!n.textContent.trim() || !el || !vis(el)) continue;
        // text in an SVG with a viewBox: its font-size is in viewBox units — measure the drawn height instead
        const fs = el.closest('svg') ? Math.round(el.getBoundingClientRect().height * 10) / 10 : parseFloat(getComputedStyle(el).fontSize);
        if (fs < 12 - 0.01) small.set(where(el), fs);
      }
      for (const [k, fs] of small) out.push(`текст ${fs} px < 12: «${k}»`);
      // primary buttons on the first screen
      const prim = [...main.querySelectorAll('.btn:not(.ghost)')].filter((el) => vis(el) && el.getBoundingClientRect().top < innerHeight);
      if (prim.length > 1) out.push(`на первом экране ${prim.length} главных кнопки: ${prim.map((e) => '«' + where(e) + '»').join(', ')}`);
      // a toggle shows that it opens
      for (const el of main.querySelectorAll('[aria-expanded]')) {
        if (!vis(el)) continue;
        if (!/[▾▸▴▲▼›⌄]/.test(el.textContent + getComputedStyle(el, '::after').content + getComputedStyle(el, '::before').content) && !el.querySelector('i, svg, [class*="arrow"]')) out.push(`раскрывающийся без значка: «${where(el)}»`);
      }
      return out;
    }, INLINE);
    // a tile stands out from the page in every look (owner, 01.01.2027): by its fill, its edge or its shadow
    if (w === 390) for (const [name, theme, bg] of LOOKS) {
      r.push(...(await page.evaluate(merged, [name, theme, bg])));
    }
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
