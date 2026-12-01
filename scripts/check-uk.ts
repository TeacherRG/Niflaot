/**
 * The Ukrainian interface (01.12.2026): every key of the Russian strings is translated, with the same {placeholders},
 * the same HTML tags and the same plural forms; no Russian-only letters (ы, э, ъ, ё) — an untranslated string;
 * the project's spelling of Hebrew ה in Ukrainian is «г», not «ґ» (in Ukrainian ґ is a hard g).
 */
import ru from '../src/i18n/locales/ru';
import uk from '../src/i18n/locales/uk';

type V = string | Record<string, string>;
const errors: string[] = [];
const R = ru as unknown as Record<string, V>;
const U = uk as unknown as Record<string, V>;

const holes = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');
const tags = (s: string) => [...s.matchAll(/<\/?([a-z0-9]+)/gi)].map((m) => m[1].toLowerCase()).sort().join(',');
const strip = (s: string) => s.replace(/<[^>]*>/g, ' ');

for (const key of Object.keys(R)) {
  const r = R[key];
  const u = U[key];
  if (u === undefined) {
    errors.push(`${key}: no Ukrainian string`);
    continue;
  }
  if (typeof r !== typeof u) {
    errors.push(`${key}: ${typeof r === 'string' ? 'a string' : 'plural forms'} in Russian`);
    continue;
  }
  const pairs: [string, string][] =
    typeof r === 'string' ? [[r, u as string]] : Object.keys(r as object).map((k) => [(r as Record<string, string>)[k], (u as Record<string, string>)[k] ?? (u as Record<string, string>).other]);
  if (typeof r !== 'string' && Object.keys(r).sort().join() !== Object.keys(u as object).sort().join()) errors.push(`${key}: other plural forms`);
  for (const [a, b] of pairs) {
    if (holes(a) !== holes(b)) errors.push(`${key}: placeholders ${holes(a)} ≠ ${holes(b)}`);
    if (tags(a) !== tags(b)) errors.push(`${key}: tags differ`);
    if (/[ыэъёЫЭЪЁ]/.test(strip(b))) errors.push(`${key}: Russian letters — «${b.slice(0, 60)}»`);
  }
}
for (const key of Object.keys(U)) if (!(key in R)) errors.push(`${key}: no such key`);

if (errors.length) {
  console.error(`✗ Ukrainian interface: ${errors.length}\n  ${errors.slice(0, 60).join('\n  ')}`);
  process.exit(1);
}
console.log(`✓ Ukrainian interface: ${Object.keys(U).length} strings`);
