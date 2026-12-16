/**
 * «Шореш-Лаб» (public/shoresh) in English and German (owner, 16.12.2026: «переведи Шореш-Лаб на английский и немецкий»).
 *
 * The Russian app stays the source. Every Russian run of text in its index.html and js/*.js — a string literal, a part of a
 * template between `${…}`, the text between tags — is a «segment»; its translation is in scripts/data/shoresh/tr.json =
 * {"<segment>": {"en": "…", "de": "…"}}. `build` writes public/shoresh/en/ and public/shoresh/de/: the same files with each
 * segment replaced in its place (comments stay Russian), `html lang` set, links to css/, assets/ one folder up.
 *
 *   npx tsx scripts/shoresh-i18n.ts list      — the segments with no translation (with the line they stand in)
 *   npx tsx scripts/shoresh-i18n.ts build     — write en/ and de/
 *   npx tsx scripts/shoresh-i18n.ts prune     — drop the translations no segment uses
 *   npx tsx scripts/shoresh-i18n.ts --check   — every segment translated, en/ and de/ up to date, no Cyrillic left, JS parses
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = 'public/shoresh';
const TR = 'scripts/data/shoresh/tr.json';
const LANGS = ['en', 'de'] as const;
type Lang = (typeof LANGS)[number];
const CYR = /[А-Яа-яЁё]/;
/** characters a translation may not hold: they would end the string, the tag or the template it stands in */
const BAD = /['"`<>{}\\]|\$\{/;

const files = () => ['index.html', ...readdirSync(join(ROOT, 'js')).filter((f) => f.endsWith('.js')).sort().map((f) => `js/${f}`)];

/** spans of comments: their Russian is for the reader of the code, not translated */
function commentSpans(src: string, html: boolean): [number, number][] {
  const pats = [/\/\*[\s\S]*?\*\//g, /^[ \t]*\/\/.*$/gm, /(?<=[;,{}()\]])[ \t]*\/\/[^\n]*$/gm];
  if (html) pats.unshift(/<!--[\s\S]*?-->/g);
  const out: [number, number][] = [];
  for (const p of pats) for (const m of src.matchAll(p)) out.push([m.index!, m.index! + m[0].length]);
  return out;
}

interface Seg {
  start: number;
  end: number;
  text: string;
}
/** the Russian runs of a file: between quotes, backticks, tags, braces; trimmed; a single letter (a key of the keyboard) is not text */
function segments(src: string, html: boolean): Seg[] {
  const cs = commentSpans(src, html);
  const out: Seg[] = [];
  for (const m of src.matchAll(/[^'"`<>{}\n]+/g)) {
    const a = m.index!;
    if (cs.some(([x, y]) => x <= a && a < y)) continue;
    const raw = m[0];
    if (!CYR.test(raw)) continue;
    // a template: `Корень ${x} загружен` — the «$» of «${» is code, not text
    const text = raw.replace(/\$$/, '').trim();
    if ((text.length <= 1 && !html) || !CYR.test(text)) continue;
    const lead = raw.length - raw.trimStart().length;
    out.push({ start: a + lead, end: a + lead + text.length, text });
  }
  return out;
}

const readTr = (): Record<string, Partial<Record<Lang, string>>> => (existsSync(TR) ? JSON.parse(readFileSync(TR, 'utf8')) : {});

function translate(name: string, src: string, lang: Lang, tr: ReturnType<typeof readTr>, missing: Set<string>): string {
  const html = name.endsWith('.html');
  let out = '';
  let at = 0;
  for (const s of segments(src, html)) {
    const t = tr[s.text]?.[lang];
    if (t == null) {
      missing.add(s.text);
      continue;
    }
    out += src.slice(at, s.start) + t;
    at = s.end;
  }
  out += src.slice(at);
  if (html) {
    out = out.replace('<html lang="ru">', `<html lang="${lang}">`);
    out = out.replace(/(href|src)="(css|assets|js)\//g, '$1="../$2/');
    out = out.replace(/(href|src)="\.\.\/js\//g, '$1="js/');
  }
  // pictures the scripts put on the page: one folder up
  out = out.replace(/(["'`(])assets\//g, '$1../assets/');
  return out;
}

const mode = process.argv[2];
const tr = readTr();
const missing = new Set<string>();
const errors: string[] = [];

for (const [k, v] of Object.entries(tr))
  for (const l of LANGS) {
    const t = v[l];
    if (t == null) continue;
    if (BAD.test(t)) errors.push(`${l}: forbidden character in «${t}» (for «${k}»)`);
    if (CYR.test(t)) errors.push(`${l}: Cyrillic in «${t}» (for «${k}»)`);
    if (t.trim() !== t || !t) errors.push(`${l}: empty or spaces around «${t}» (for «${k}»)`);
    const he = (s: string) => (s.match(/[א-ת]/g) ?? []).join('');
    if (he(t) !== he(k)) errors.push(`${l}: Hebrew letters differ in «${t}» (for «${k}»)`);
  }

const built: Record<string, string> = {};
for (const f of files()) {
  const src = readFileSync(join(ROOT, f), 'utf8');
  for (const l of LANGS) built[join(ROOT, l, f)] = translate(f, src, l, tr, missing);
}

// translations no segment uses any more (the app changed): `prune` drops them, `--check` complains
const used = new Set(files().flatMap((f) => segments(readFileSync(join(ROOT, f), 'utf8'), f.endsWith('.html')).map((x) => x.text)));
const unused = Object.keys(tr).filter((k) => !used.has(k));
if (mode === 'prune') {
  for (const k of unused) delete tr[k];
  writeFileSync(TR, `${JSON.stringify(Object.fromEntries(Object.entries(tr).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))), null, 1)}\n`);
  console.log(`dropped ${unused.length}`);
  process.exit(0);
}
if (unused.length) errors.push(`${unused.length} translations no longer used — npx tsx scripts/shoresh-i18n.ts prune`);

if (mode === 'list') {
  const ctx: Record<string, string> = {};
  for (const f of files()) {
    const src = readFileSync(join(ROOT, f), 'utf8');
    for (const s of segments(src, f.endsWith('.html'))) {
      if (!missing.has(s.text) || ctx[s.text]) continue;
      const a = src.lastIndexOf('\n', s.start) + 1;
      const b = src.indexOf('\n', s.end);
      ctx[s.text] = `${f}: ${src.slice(a, b < 0 ? undefined : b).trim().slice(0, 300)}`;
    }
  }
  console.log(JSON.stringify(ctx, null, 1));
  process.exit(0);
}

if (missing.size) errors.push(`${missing.size} segments without a translation — npx tsx scripts/shoresh-i18n.ts list`);
for (const [path, text] of Object.entries(built)) {
  const code = text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^[ \t]*\/\/.*$/gm, '').replace(/<!--[\s\S]*?-->/g, '');
  const cyr = code.split('\n').filter((ln) => CYR.test(ln) && !/(?<=[;,{}()\]])[ \t]*\/\//.test(ln) && !/'[а-яА-Я]'/.test(ln));
  if (cyr.length) errors.push(`${path}: Cyrillic left: ${cyr[0].trim().slice(0, 120)}`);
}

if (mode === 'build') {
  if (errors.length) {
    console.error(errors.slice(0, 40).join('\n'));
    process.exit(1);
  }
  for (const [path, text] of Object.entries(built)) {
    mkdirSync(join(path, '..'), { recursive: true });
    writeFileSync(path, text);
  }
  for (const path of Object.keys(built).filter((p) => p.endsWith('.js'))) execFileSync('node', ['--check', path]);
  console.log(`✓ Шореш-Лаб: written ${LANGS.join(', ')} — ${Object.keys(built).length} files`);
} else {
  for (const [path, text] of Object.entries(built))
    if (!existsSync(path) || readFileSync(path, 'utf8') !== text) errors.push(`${path}: out of date — npx tsx scripts/shoresh-i18n.ts build`);
  for (const path of Object.keys(built).filter((p) => p.endsWith('.js') && existsSync(p)))
    try {
      execFileSync('node', ['--check', path], { stdio: 'pipe' });
    } catch {
      errors.push(`${path}: does not parse`);
    }
  if (errors.length) {
    console.error(errors.slice(0, 40).join('\n'));
    process.exit(1);
  }
  console.log(`✓ Шореш-Лаб: ${Object.keys(tr).length} segments in ${LANGS.join(', ')}, en/ and de/ up to date`);
}
