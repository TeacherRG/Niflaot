/**
 * Слайды дня в Telegram (владелец, 27.12.2026: «добавь отсылку ежедневную слайдов Тании, Рамбама в наш канал»): каждое утро —
 * PDF слайдов урока Тании и PDF слайдов главы «Мишне Торы» (страница — слайд на листе A4, scripts/slides-pdf.py собирает их из
 * rambam-slides/ — тот же файл, что «⬇ PDF» на сайте). Слайды — по-русски, поэтому только русский канал.
 *
 * Оба цикла идут каждый день, а в Шабат, праздники и 9 ава канал молчит — накануне уходят и слайды этих дней.
 * Слайдов дня ещё нет — урок пропускается с предупреждением в запуске.
 *
 * Запускает `.github/workflows/telegram-slides.yml` с 7:00 по Вене; что сегодня уже ушло — метка в кэше Actions
 * (`SLIDES_POSTED_FILE`). Бот и канал — как у «Пророков и Писаний»: secret `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_RU`.
 *
 * Проверить без отправки: `npx tsx scripts/telegram-slides.ts --dry [--date 2027-01-01] [--pdf]` (`--pdf` — ещё и собрать PDF
 * в `.cache/telegram-slides/`; нужен Pillow).
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { chapterOn } from '../src/core/rambam';
import { tanyaKeys } from '../src/core/tanya';
import { addDays, restReason } from '../src/core/restDays';
import { civilDate, jewishDate } from '../src/core/hebrewDate';
import { routeLink } from '../src/core/site';

const root = new URL('../', import.meta.url).pathname;
const args = process.argv.slice(2);
const DRY = args.includes('--dry');
const PDF = !DRY || args.includes('--pdf');
const dateArg = args.indexOf('--date');
const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const CHAT = process.env.TELEGRAM_CHAT_RU;

const now = new Date();
// the readers' date — Vienna's
const today = dateArg >= 0 ? args[dateArg + 1] : new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Vienna' }).format(now);
if (!/^\d{4}-\d\d-\d\d$/.test(today ?? '')) throw new Error('--date YYYY-MM-DD');
const markDone = (why: string) => {
  if (process.env.SLIDES_POSTED_FILE && !DRY) writeFileSync(process.env.SLIDES_POSTED_FILE, `${today} ${why}\n`);
};
if (restReason(today)) {
  console.log(`${today}: ${restReason(today)} — не публикуем (слайды этого дня ушли накануне).`);
  markDone('rest');
  process.exit(0);
}
// late on Friday, on the eve of a holiday — nothing (a manual run too)
const viennaHour = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Vienna', hour: 'numeric', hourCycle: 'h23' }).format(now));
if (!DRY && restReason(addDays(today, 1)) && viennaHour >= 13) {
  console.log('Канун Шабата или праздника, уже поздно — не публикуем.');
  process.exit(0);
}

const json = <T,>(p: string) => JSON.parse(readFileSync(root + p, 'utf8')) as T;
const html = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const INDEX = json<{ m: Record<string, string>; p: Record<string, string> }>('public/tanya/index.json');

type Doc = { dir: string; file: string; caption: string };
const docs: Doc[] = [];
const add = (kind: 'tanya' | 'rambam', id: string, date: string, head: string, he: string) => {
  const meta = `public/${kind}/slides/${id}/slides.json`;
  if (!existsSync(root + meta)) return console.log(`::warning::${date}: слайдов нет — ${kind} ${id}`);
  const n = json<{ slides: unknown[] }>(meta).slides.length;
  docs.push({
    dir: kind === 'tanya' ? `tanya-${id}` : id,
    file: `niflaot-${kind}-${date}.pdf`,
    caption: [
      `📖 <b>${html(head)}</b>`,
      he,
      `${html(civilDate(date, 'ru'))} · ${jewishDate(date)} · слайдов: ${n}`,
      `👉 ${html(routeLink(`${kind}/${date}`, 'channel', 'ru'))}`,
    ].join('\n'),
  });
};

// today and the days of rest right after it
const days = [today];
for (let d = addDays(today, 1); restReason(d); d = addDays(d, 1)) days.push(d);
for (const d of days) {
  const { kind, keys } = tanyaKeys(d);
  for (const id of keys.map((k) => INDEX[kind][k]).filter(Boolean))
    add('tanya', id, d, 'Тания — урок дня', json<{ where: string }>(`public/tanya/text/${id}.json`).where);
  const c = chapterOn(d);
  const text = `public/rambam/text/${c.id}.json`;
  const he = c.book.he ?? (existsSync(root + text) ? json<{ title: { he: string } }>(text).title.he : '');
  add('rambam', c.id, d, `Рамбам, «Мишне Тора» — ${c.book.ru?.split(' — ')[0] ?? c.book.en}, глава ${c.perek}`, he);
}
if (!docs.length) {
  // not marked as done: the slides may still come today
  console.log(`${today}: слайдов нет ни к одному уроку — отправлять нечего.`);
  process.exit(DRY ? 0 : 1);
}

const out = `${root}.cache/telegram-slides`;
if (PDF) {
  const r = spawnSync('python3', [`${root}scripts/slides-pdf.py`, out, ...docs.map((d) => d.dir)], { stdio: 'inherit' });
  if (r.status) throw new Error('slides-pdf.py: PDF не собран');
}

async function send(doc: Doc) {
  const pdf = readFileSync(`${out}/${doc.dir}.pdf`);
  for (let attempt = 1; ; attempt++) {
    const form = new FormData();
    form.append('chat_id', CHAT!);
    form.append('caption', doc.caption);
    form.append('parse_mode', 'HTML');
    form.append('document', new Blob([pdf], { type: 'application/pdf' }), doc.file);
    const res = await fetch(`https://api.telegram.org/bot${TOKEN}/sendDocument`, { method: 'POST', body: form });
    const j = (await res.json()) as { ok: boolean; description?: string; parameters?: { retry_after?: number } };
    if (j.ok) return;
    // only an answer «not now» is tried again: after a lost connection the file may be in the channel already
    if ((res.status !== 429 && res.status < 500) || attempt === 3) throw new Error(`sendDocument: ${j.description}`);
    await new Promise((r) => setTimeout(r, 1000 * Math.min(60, j.parameters?.retry_after ?? 10)));
  }
}

if (DRY) {
  for (const d of docs) console.log(`── ${d.file} (${d.dir})\n${d.caption}\n`);
} else {
  if (!TOKEN || !CHAT) throw new Error('TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_RU: не заданы');
  let failed = false;
  for (const d of docs)
    try {
      await send(d);
      console.log(`${d.file}: отправлен`);
      markDone('posted');
    } catch (e) {
      console.error(`::error::${d.file}: ${(e as Error).message}`);
      failed = true;
    }
  if (failed) process.exit(1);
}
