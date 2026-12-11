/**
 * Пословный перевод отрывков Торы в сидуре (владелец, 11.12.2026: «добавь переводы к отрывкам Торы в сидуре» — под каждым словом,
 * русский, немецкий, английский; показывается по выбору «Язык перевода» в «⚙ Настройки чтения»).
 * Данные — `public/reading/torah/gloss/<ru|de|en>/<книга>.json` = {"глава:стих": [перевод каждого слова]}: слово — как в сидуре
 * (кусок от буквы до пробела, слова через макаф — одно слово, `HEBREW_WORD` в `ShacharitPage.tsx`), "" — переведено вместе с соседним.
 * Переводятся стихи будничных чтений (понедельник, четверг, Рош ходеш, посты, Ханука, Пурим, Хол ґа-моэд) за `YEARS` лет — Израиль и диаспора.
 *   npx tsx scripts/torah-gloss.ts list <папка>   — какие стихи нужны: <папка>/<книга>.txt «глава:стих<TAB>слово | слово…» (без кантилляции)
 *   npx tsx scripts/torah-gloss.ts import <файлы> — строки «Книга глава:стих язык: перевод | перевод…» («–» — вместе с соседним) → JSON
 *   npx tsx scripts/torah-gloss.ts --check       — у каждого нужного стиха перевод каждого слова на трёх языках, Имена и стиль
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export const GLOSS_TORAH_LANGS = ['ru', 'de', 'en'] as const;
type L = (typeof GLOSS_TORAH_LANGS)[number];
const HEBREW_WORD = /[א-תיִ-ﭏ][א-ת־יִ-ﭏ֑-ׇװ-״'"]*/gu;
const YEARS = 6;
const ROOT = 'public/reading/torah';
const strip = (x: string) => x.replace(/[֑-ֽ֯׀]/g, '');
const tokens = (v: string) => [...v.matchAll(HEBREW_WORD)].map((m) => (m[0].endsWith('׃') ? m[0].slice(0, -1) : m[0]));

async function needed(): Promise<Map<string, Set<string>>> {
  const { readingsOn, TORAH_BOOKS } = await import('../src/core/torahReading');
  const out = new Map<string, Set<string>>(TORAH_BOOKS.map((b) => [b, new Set<string>()]));
  const books = Object.fromEntries(TORAH_BOOKS.map((b) => [b, Object.keys(JSON.parse(readFileSync(`${ROOT}/text/${b}.json`, 'utf8')))]));
  const d = new Date('2026-09-01T12:00:00Z');
  for (let i = 0; i < 365 * YEARS; i++, d.setUTCDate(d.getUTCDate() + 1)) {
    const iso = d.toISOString().slice(0, 10);
    for (const il of [false, true])
      for (const r of readingsOn(iso, il))
        for (const a of r.aliyot) {
          const keys = books[a.k];
          for (let k = keys.indexOf(a.b); k >= 0 && k <= keys.indexOf(a.e); k++) out.get(a.k)!.add(keys[k]);
        }
  }
  return out;
}

const text = (b: string): Record<string, string> => JSON.parse(readFileSync(`${ROOT}/text/${b}.json`, 'utf8'));
const file = (l: L, b: string) => `${ROOT}/gloss/${l}/${b}.json`;
const load = (l: L, b: string): Record<string, string[]> => (existsSync(file(l, b)) ? JSON.parse(readFileSync(file(l, b), 'utf8')) : {});
const order = (b: string, x: Record<string, string[]>) => {
  const keys = Object.keys(text(b));
  return Object.fromEntries(Object.entries(x).sort((p, q) => keys.indexOf(p[0]) - keys.indexOf(q[0])));
};

/** Имена и стиль, как в сидуре и Теґилим */
const BAD: Record<L, RegExp> = {
  ru: /(^|[^А-Яа-яЁё-])(Бог|Бога|Богу|Богом|Господь|Господа|Господу|Господом|божеств|псал|сатан)|[A-Za-z]/,
  de: /\b(Gott|Gottes|Götter|HERR|Psalm|Satan|Ihnen)\b/,
  en: /\b(God|God's|LORD|Lord|gods|Psalm|Satan)\b/,
};

async function main() {
  const [mode, ...rest] = process.argv.slice(2);
  if (mode === 'list') {
    const dir = rest[0];
    mkdirSync(dir, { recursive: true });
    for (const [b, set] of await needed()) {
      const t = text(b);
      const lines = Object.keys(t).filter((k) => set.has(k)).map((k) => `${k}\t${tokens(strip(t[k])).join(' | ')}`);
      writeFileSync(join(dir, `${b}.txt`), lines.join('\n') + '\n');
      console.log(b, lines.length);
    }
    return;
  }
  if (mode === 'import') {
    const got: Record<string, Record<string, Record<string, string[]>>> = {};
    let n = 0;
    for (const f of rest)
      for (const raw of readFileSync(f, 'utf8').split('\n')) {
        const m = /^(Genesis|Exodus|Leviticus|Numbers|Deuteronomy) (\d+:\d+) (ru|de|en):\s*(.*)$/.exec(raw.trim());
        if (!m) continue;
        const [, b, v, l, g] = m;
        const words = g.split('|').map((x) => x.trim()).map((x) => (x === '–' || x === '-' ? '' : x));
        const want = tokens(text(b)[v] ?? '').length;
        if (words.length !== want) {
          console.error(`✗ ${b} ${v} ${l}: ${words.length} ≠ ${want}`);
          continue;
        }
        ((got[l] ??= {})[b] ??= {})[v] = words;
        n++;
      }
    for (const [l, books] of Object.entries(got))
      for (const [b, verses] of Object.entries(books)) {
        mkdirSync(`${ROOT}/gloss/${l}`, { recursive: true });
        writeFileSync(file(l as L, b), JSON.stringify(order(b, { ...load(l as L, b), ...verses })) + '\n');
      }
    console.log(`imported ${n}`);
    return;
  }
  // --check
  const errors: string[] = [];
  let missing = 0;
  for (const [b, set] of await needed()) {
    const t = text(b);
    for (const l of GLOSS_TORAH_LANGS) {
      const g = load(l, b);
      for (const [v, words] of Object.entries(g)) {
        if (!(v in t)) errors.push(`${l} ${b} ${v}: no such verse`);
        else if (words.length !== tokens(t[v]).length) errors.push(`${l} ${b} ${v}: ${words.length} words ≠ ${tokens(t[v]).length}`);
        if (!words.some(Boolean)) errors.push(`${l} ${b} ${v}: empty`);
        for (const w of words) if (BAD[l].test(w)) errors.push(`${l} ${b} ${v}: «${w}»`);
      }
      for (const v of set) if (!g[v]) missing++;
    }
  }
  if (missing) console.warn(`⚠ torah gloss: ${missing} verse×language without translation`);
  if (errors.length) {
    console.error(errors.slice(0, 40).join('\n'));
    process.exit(1);
  }
  console.log('torah gloss: OK');
}
main();
