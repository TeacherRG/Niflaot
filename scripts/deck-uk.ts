/**
 * Украинские вопросы «Викторины вместе» и «Правды или лжи» — словарь src/quiz/uk.json (см. src/core/deckUk.ts):
 *   npx tsx scripts/deck-uk.ts                     — чего не хватает (строкой; ничего не меняет)
 *   npx tsx scripts/deck-uk.ts list <папка>        — непереведённое, файлами `<k>.ru.txt`, строки «номер|текст»
 *                                                    по порядку вопросов (вопрос, потом варианты, верный первый); «·» — уже есть выше
 *   npx tsx scripts/deck-uk.ts import <папка> …    — `<k>.uk.txt` (те же номера) → в словарь; лишние строки словаря убирает
 *   npx tsx scripts/deck-uk.ts --check             — Имена, написание, число вариантов (в `npm run check`); непереведённое — предупреждение
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { buildDecks, type DayQuiz } from '../src/core/quizDecks';
import { asked } from '../src/core/deckUk';
import { storyData } from './story-data';
import { UK_NO } from './uk-rules';
import ru from '../src/i18n/locales/ru';
import en from '../src/i18n/locales/en';
import de from '../src/i18n/locales/de';
import uk from '../src/i18n/locales/uk';

const FILE = 'src/quiz/uk.json';
const dict = JSON.parse(readFileSync(FILE, 'utf8')) as Record<string, string>;
const dir = 'src/tanakh/quiz';
const tanakh = Object.fromEntries(readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => [f.slice(0, -5), JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as DayQuiz]));
const { decks } = buildDecks(tanakh, { ru, en, de, uk: { ...ru, ...uk } }, storyData());
const used = new Set(asked);
const missing = [...used].filter((s) => !dict[s]);
const [cmd, folder, ...only] = process.argv.slice(2);

/** ошибки одной строки перевода */
export function problems(src: string, tr: string): string[] {
  // чтение букв и сокращения латиницей в словах — нет; «…» и дефисы Имён — как в правилах рассказов
  const out = UK_NO.filter(([re]) => re.test(tr)).map(([, why]) => why);
  const nums = (s: string) => (s.match(/\d+/g) ?? []).sort().join();
  if (nums(src) !== nums(tr)) out.push('numbers differ');
  const he = (s: string) => (s.match(/[֐-׿]+/g) ?? []).sort().join();
  if (he(src) !== he(tr)) out.push('Hebrew differs');
  if (/\?$/.test(src.trim()) !== /\?$/.test(tr.trim())) out.push('the question mark');
  if (tr.length > 300) out.push('longer than 300');
  return out;
}

if (cmd === 'list') {
  mkdirSync(folder, { recursive: true });
  const SIZE = 9000;
  const seen = new Set<string>();
  let k = 0;
  let size = 0;
  let lines: string[] = [];
  const flush = () => {
    if (lines.some((l) => !l.startsWith('·'))) writeFileSync(`${folder}/${String(k++).padStart(2, '0')}.ru.txt`, lines.join('\n') + '\n');
    lines = [];
    size = 0;
  };
  let n = 0;
  for (const s of asked) {
    if (dict[s]) continue;
    if (size > SIZE && /\?$/.test(s)) flush();
    if (seen.has(s)) lines.push(`·|${s}`);
    else {
      seen.add(s);
      lines.push(`${++n}|${s}`);
      size += s.length;
    }
  }
  flush();
  console.log(`${seen.size} строк, файлов: ${k}`);
} else if (cmd === 'import') {
  let bad = 0;
  for (const f of readdirSync(folder).filter((x) => x.endsWith('.uk.txt') && (!only.length || only.includes(x.slice(0, -7))))) {
    const read = (x: string) => new Map(readFileSync(`${folder}/${x}`, 'utf8').split('\n').map((l) => /^(\d+)\|(.*)$/.exec(l)).filter((m) => m).map((m) => [m![1], m![2].trim()]));
    const src = read(f.replace('.uk.', '.ru.'));
    const tr = read(f);
    for (const [n, s] of src) {
      const t = tr.get(n);
      const p = t ? problems(s, t) : ['no translation'];
      if (p.length) console.error(`${f} ${n}: ${p.join('; ')} — ${t ?? s}`), bad++;
      if (t) dict[s] = t;
    }
  }
  if (!process.env.DRY) {
    const out = Object.fromEntries([...used].filter((s) => dict[s]).map((s) => [s, dict[s]]));
    writeFileSync(FILE, JSON.stringify(out, null, 0).replace(/","/g, '",\n"') + '\n');
  }
  console.log(`${bad} замечаний`);
} else {
  const errors = Object.entries(dict).flatMap(([s, t]) => problems(s, t).map((p) => `${p} — «${t}»`));
  for (const d of decks.uk)
    d.questions.forEach((q, i) => {
      if (new Set(q.o).size !== q.o.length) errors.push(`${d.id} ${i + 1}: одинаковые варианты — ${q.o.join(' / ')}`);
    });
  if (missing.length) {
    console.warn(`⚠ deck-uk: без украинского ${missing.length} строк (в играх — по-русски): «${missing.slice(0, 3).join('», «')}»… — npx tsx scripts/deck-uk.ts list <папка>`);
  }
  if (errors.length) {
    console.error(errors.map((e) => `✗ deck-uk: ${e}`).join('\n'));
    if (cmd === '--check') process.exit(1);
  } else console.log(`✓ Вопросы игр по-украински: ${Object.keys(dict).length} строк словаря`);
}
