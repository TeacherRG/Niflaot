/**
 * «Дрейдл» — all players on one screen (owner, 07.12.2026: «чтобы все имена вмещались на экран, их не нужно было пролистывать»).
 * Starts the game server (wrangler dev) and the site (vite), opens a room as the host in Chromium, seats bots, spins once and,
 * in the pause after the spin, checks on phone, phone sideways and computer: the host's «Продолжать» is on screen, every
 * player's card is on screen without scrolling, nothing sticks out sideways, no page errors.
 * Run: node scripts/check-dreidel-layout.mjs   (SHOTS=<folder> — save screenshots). Not in `npm run check`: it needs a browser.
 */
import { spawn, execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require(execSync('npm root -g').toString().trim() + '/playwright')); }

const SERVER = 8799, SITE = 5173;
const ORIGIN = `http://localhost:${SITE}`;
const kids = [];
const start = (cmd, args, opts) => { const c = spawn(cmd, args, { stdio: 'ignore', detached: true, ...opts }); kids.push(c); return c; };
const stop = () => { for (const c of kids) try { process.kill(-c.pid, 'SIGTERM'); } catch {} };
process.on('exit', stop);

async function up(url) {
  for (let i = 0; i < 120; i++) { try { await fetch(url); return; } catch {} await new Promise((r) => setTimeout(r, 1000)); }
  throw new Error('did not start: ' + url);
}

start('npx', ['wrangler', 'dev', '--port', String(SERVER), '--var', `ALLOWED_ORIGINS:${ORIGIN}`], { cwd: 'assistant' });
start('npx', ['vite', '--port', String(SITE), '--strictPort'], { env: { ...process.env, VITE_ASSISTANT_URL: `http://localhost:${SERVER}` } });
await up(`http://localhost:${SERVER}/`);
await up(ORIGIN + '/');

const CASES = [
  [390, 844, 10], [360, 740, 6], [375, 667, 4], [390, 844, 30], [844, 390, 10], [740, 360, 6], [1280, 720, 10], [1440, 900, 30],
];
const NAMES = 'Анна-Мария Боря Вика Гриша Даня Ева Женя Зоя Илья Кира Лёва Мира Ноа Оля Петя Рая Соня Тима Ульяна Фима Хана Цви Шира Эли Юля Яков Авигайль Бенцион Гедалья'.split(' ');
const errors = [];
const browser = await chromium.launch({ args: ['--disable-blink-features=AutomationControlled'] });
if (process.env.SHOTS) mkdirSync(process.env.SHOTS, { recursive: true });

for (const [w, h, n] of CASES) {
  const tag = `${w}×${h}, ${n} игроков`;
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  await ctx.addInitScript(() => {
    const set = { 'niflaot:mode': 'adults', 'niflaot:hebrew': 'letters', 'niflaot:tour': 'done', 'niflaot:lang': 'ru', 'niflaot:dreidel-howto': '1',
      'niflaot:trial': String(Date.now()), 'niflaot:dreidel-daycard': new Date().toISOString().slice(0, 10) };
    for (const [k, v] of Object.entries(set)) localStorage.setItem(k, v);
  });
  const page = await ctx.newPage();
  const pageErrors = [];
  page.on('pageerror', (e) => pageErrors.push(e.message));
  const bots = [];
  try {
    await page.goto(ORIGIN + '/#/dreidel');
    await page.getByRole('button', { name: 'Организовать игру онлайн' }).click({ timeout: 20000 });
    await page.waitForURL(/dreidel\/host\//, { timeout: 20000 });
    const code = page.url().match(/host\/([A-Z0-9]{5})/)[1];
    const seat = page.locator('.dreidel-seat input');
    await page.locator('.dreidel-seat input, .dreidel-seated').first().waitFor({ timeout: 15000 });
    if (await seat.count()) { await seat.fill('Ведущий'); await page.locator('.dreidel-seat button').first().click(); }
    await page.locator('.dreidel-seated').waitFor({ timeout: 10000 });
    for (let i = 0; i < n - 1; i++) {
      const ws = new WebSocket(`ws://localhost:${SERVER}/dreidel/ws/${code}?role=player&pid=${('b' + i).repeat(12).slice(0, 22)}`, { headers: { Origin: ORIGIN } });
      await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
      ws.onmessage = (e) => { ws.last = JSON.parse(e.data); };
      ws.send(JSON.stringify({ t: 'hello', name: NAMES[i] }));
      bots.push(ws);
    }
    await page.waitForTimeout(800);
    await page.getByRole('button', { name: 'Начать игру' }).click();
    await page.locator('.dreidel-game').waitFor();
    await page.waitForTimeout(800);
    const spin = page.locator('.dreidel-spin');
    if (await spin.count()) await spin.click();
    else bots.find((b) => b.last?.me?.canSpin)?.send('{"t":"spin"}');
    await page.locator('.dreidel-next').waitFor({ timeout: 15000 });
    await page.waitForTimeout(900);
    const m = await page.evaluate(() => {
      const box = (el) => el?.getBoundingClientRect();
      const cards = [...document.querySelectorAll('.dreidel-coins li')].map(box);
      const next = box(document.querySelector('.dreidel-next'));
      return {
        cards: cards.length, bottom: Math.max(...cards.map((r) => r.bottom)), right: Math.max(...cards.map((r) => r.right)),
        next: next && next.top >= 0 && next.bottom <= innerHeight, vh: innerHeight, vw: innerWidth,
        wide: document.documentElement.scrollWidth > innerWidth + 1,
        mine: box(document.querySelector('.dreidel-mine'))?.right ?? 0,
      };
    });
    if (m.cards !== n) errors.push(`${tag}: карточек ${m.cards}, игроков ${n}`);
    if (!m.next) errors.push(`${tag}: «Продолжать» не на экране`);
    if (m.bottom > m.vh) errors.push(`${tag}: последняя карточка ниже экрана на ${Math.round(m.bottom - m.vh)} px`);
    if (m.right > m.vw || m.mine > m.vw || m.wide) errors.push(`${tag}: вылезает вбок`);
    if (pageErrors.length) errors.push(`${tag}: ошибки страницы — ${pageErrors.join(' | ')}`);
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/dreidel-${w}x${h}-${n}.png` });
  } catch (e) {
    errors.push(`${tag}: ${e.message.split('\n')[0]}`);
  }
  for (const b of bots) try { b.close(); } catch {}
  await ctx.close();
}
await browser.close();
stop();
if (errors.length) { for (const e of errors) console.error('✗ ' + e); process.exit(1); }
console.log(`✓ Дрейдл: в паузе после броска «Продолжать» и все игроки на одном экране — ${CASES.length} экранов, 4–30 игроков`);
process.exit(0);
