/**
 * Слова Шореш-Лаб в общем словаре `#/dictionary` (владелец, 16.12.2026: «обработай словарь шорашим и влей то, чего нет в наш словарь»).
 *
 * Источник — `scripts/data/shoresh/words.json`: слова приложения «Шореш-Лаб» (`public/shoresh/js/data-roots.js` — подробно
 * разобранные корни и примеры каталога), приведённые к словарной форме (существительное — ед. ч., глагол — прошедшее «он» и
 * инфинитив с ל), с переводом ru / en / de. Порождённые приложением по шаблонам «словоформы» не берутся — многих таких слов нет.
 *
 * `npx tsx scripts/shoresh-lexicon.ts` → `public/lexicon/shoresh.json` = {ключ — буквы без огласовок: [слово, инфинитив | "",
 * корень, 1 — есть в Танахе в этой форме | 0, ru, en, de]}. Слова, которые уже есть в словаре Танаха (форма или инфинитив) или в
 * «Словах ґалахи», не берутся (полное и краткое написание — одно слово). `--check` — файл совпадает с источником, переводы на месте.
 */
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';

interface Src {
  head: string;
  inf?: string;
  root: string;
  ru: string;
  en: string;
  de: string;
}
type Out = Record<string, [string, string, string, 0 | 1, string, string, string]>;

const fin = (s: string) => s.replace(/ך/g, 'כ').replace(/ם/g, 'מ').replace(/ן/g, 'נ').replace(/ף/g, 'פ').replace(/ץ/g, 'צ');
const letters = (s: string) => fin(s.replace(/[֑-ׇ]/g, '').replace(/[^א-ת]/g, ''));
/** без букв-подпорок ו и י внутри слова: כתוב = כתב */
const bare = (s: string) => s[0] + s.slice(1).replace(/[וי]/g, '');

export function build(): Out {
  const src = JSON.parse(readFileSync('scripts/data/shoresh/words.json', 'utf8')) as Src[];
  const W = (JSON.parse(readFileSync('src/tanakh/words.json', 'utf8')) as { words: { he: string; inf?: string }[] }).words;
  const lex = JSON.parse(readFileSync('public/rambam/words/lexicon-ru.json', 'utf8')) as Record<string, [string, string, number?, string?]>;
  const ours = new Set<string>();
  const add = (s?: string) => {
    if (!s) return;
    const k = letters(s);
    if (k) ours.add(bare(k));
  };
  for (const w of W) (add(w.he), add(w.inf));
  for (const v of Object.values(lex)) (add(v[0]), add(v[3]));

  const forms = new Set<string>();
  const words = (t: string) => t.split(/[\s־]+/).forEach((x) => forms.add(letters(x)));
  for (const f of readdirSync('public/tanakh')) {
    if (!/^\d{4}-/.test(f)) continue;
    const d = JSON.parse(readFileSync(`public/tanakh/${f}`, 'utf8'));
    for (const s of ['neviim', 'ketuvim']) for (const v of d[s]?.verses ?? []) words(v.he);
  }
  const walk = (o: unknown): void => {
    if (typeof o === 'string') words(o);
    else if (o && typeof o === 'object') Object.values(o).forEach(walk);
  };
  for (const f of readdirSync('public/reading/torah/text')) walk(JSON.parse(readFileSync(`public/reading/torah/text/${f}`, 'utf8')));

  const out: Out = {};
  for (const w of src) {
    const k = letters(w.head);
    if (!k || out[k] || ours.has(bare(k)) || (w.inf && ours.has(bare(letters(w.inf))))) continue;
    out[k] = [w.head, w.inf ?? '', w.root, forms.has(k) ? 1 : 0, w.ru, w.en, w.de];
  }
  return Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b, 'he')));
}

const FILE = 'public/lexicon/shoresh.json';
const BAD = [/ё/, /\(.*(вр\.|ж\.р|мн\.ч)/, /[֑-ׇ]/];
function problems(o: Out) {
  const bad: string[] = [];
  for (const [k, [he, inf, root, , ru, en, de]] of Object.entries(o)) {
    if (!/[ְ-ׇ]/.test(he)) bad.push(`${k}: без огласовок`);
    if (inf && !inf.startsWith('ל')) bad.push(`${k}: инфинитив без ל`);
    if (!/^[א-ת]{2,5}$/.test(root)) bad.push(`${k}: корень «${root}»`);
    for (const [l, t] of [['ru', ru], ['en', en], ['de', de]] as const) {
      if (!t?.trim()) bad.push(`${k}: нет перевода ${l}`);
      else if (BAD.some((r) => r.test(t))) bad.push(`${k}: ${l} «${t}»`);
    }
    if (/\bGott\b|\bGod\b|\bБог\b/.test(`${ru} ${en} ${de}`)) bad.push(`${k}: Имя без дефиса`);
  }
  return bad;
}

if (process.argv[1]?.endsWith('shoresh-lexicon.ts')) {
  const o = build();
  const bad = problems(o);
  if (process.argv.includes('--check')) {
    const now = readFileSync(FILE, 'utf8');
    if (now !== JSON.stringify(o)) bad.push(`${FILE} устарел — запустите npx tsx scripts/shoresh-lexicon.ts`);
    if (bad.length) {
      console.error(bad.join('\n'));
      process.exit(1);
    }
    console.log(`Шореш-Лаб в словаре: ${Object.keys(o).length} слов — ok`);
  } else {
    if (bad.length) console.warn(bad.join('\n'));
    mkdirSync('public/lexicon', { recursive: true });
    writeFileSync(FILE, JSON.stringify(o));
    console.log(`${FILE}: ${Object.keys(o).length} слов, из них в Танахе в этой форме — ${Object.values(o).filter((x) => x[3]).length}`);
  }
}
