/**
 * «Тания — урок в день»: pages of a book-encyclopedia for a day's portion, drawn by the project (instead of a Gemini Notebook deck).
 *
 *   npx tsx scripts/tanya-make-pages.ts <id> [--png]
 *   npx tsx scripts/tanya-make-pages.ts maamar:<maamar>-<NN> [--png]     «Маамар — глава в день» (maamar:bati-5727-03)
 *   npx tsx scripts/tanya-make-pages.ts maamar:<maamar>-<NN>:de [--png]  the same day in German: input — src/maamarim/pages/de/…,
 *                                                                        output — …-<NN>-de/ and slides/de/<NN>/slides.json
 *
 * <id> — the portion (la-3-8). Input — src/tanya/pages/<id>.json, written by hand from the text of the portion only.
 * Output — rambam-slides/tanya-<id>/pNN.webp (a book page: A4 upright, 1000 × 1414, two columns, drawn at 2× for print — the
 * owner, 27.12.2026; a day of a maamar still lies down: NN.webp, 1376 × 768, three columns; rambam-slides.yml puts them in R2)
 * and public/tanya/slides/<id>/slides.json (hl, title, text). --png — also the PNGs in .cache/tanya-pages/<id>/.
 * A day of a maamar: input — src/maamarim/pages/<maamar>-<NN>.json, output — rambam-slides/maamar-<maamar>-<NN>/ and
 * public/maamarim/<maamar>/slides/<NN>/slides.json; its file names the lines of the page itself — "label" (the large «Глава №1»),
 * "sub" (beside it), "running" (top right), "footer" (bottom left), "year".
 *
 * What a page must be — the owner's prompt, docs/SLIDES-PROMPT.md: the Tanya — an infographic, 200–260 words a page
 * around one large scheme (29.12.2026); a maamar — a book-encyclopedia (24.12.2026).
 *
 * Fonts (once, not in package.json): npm i --no-save @fontsource/pt-serif @fontsource/pt-sans-narrow
 *
 * The file:
 * { "chapter": 3, "date": "28 кислева 5787", "part": "Ликутей амарим",
 *   "pages": [{"hl": [1, 2], "title": "…", "text": "… for slides.json", "blocks": [ … ], "quote"?: Quote}] }
 * Blocks flow in columns (the type grows or shrinks so that the columns are full — no empty places):
 *   {"h": "subheading"}  {"p": "paragraph"}  {"lead": "first paragraph, larger"}
 *   {"terms": [["Хохма", "простое определение"]]}       key terms
 *   {"why": "…"}  {"think": "…"}  {"try": "…"}  {"note": {"h": "…", "b": "…"}}   boxes «Почему это важно», «Подумай», «Попробуй применить»
 *   {"sage": {"who": "Зоґар", "b": "…"}}                a comment of the sages
 *   {"chain": {"caption"?: "…", "steps": ["…"]}}        a cause-and-effect chain, top to bottom
 *   {"table": {"caption"?: "…", "head": ["…"], "rows": [["…"]]}}
 *   {"quote": Quote}                                    📜 Ключевая цитата in a column
 *   {"main": "…"}                                       🌟 Главная мысль главы
 * An infographic page (the Tanya since 29.12.2026) has a "scheme" above the columns, the whole width — one of:
 *   {"caption"?, "sides": [{"h", "pic"?: {"kind": "out|in|nest", "a", "b", "via"?, "la"?, "lb"?}, "items": ["…"]}]}   2–3 sides compared
 *   {"caption"?, "ladder": [{"h", "b"?}]}   steps going down, each lower and narrower · "flow" — the same steps in a chain
 *   {"caption"?, "hub": {"center", "items": [{"h", "b"?}]}}   a circle with 4–6 things around it
 *   {"caption"?, "table": {"head", "rows"}}
 * and a "quote" with "means" only; "text" may be left out.
 * Quote = {"text": "…", "ref"?: "…", "means": "…", "why"?: "…", "apply"?: "…"}; the page's "quote" goes in the wide band below.
 * Text: **bold**, *italic*.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';

const root = new URL('../', import.meta.url).pathname;
const [arg, ...rest] = process.argv.slice(2);
// «maamar:bati-5727-03» — a day of a maamar; otherwise — a portion of the Tanya
const mm = /^maamar:([a-z0-9-]+)-(\d\d)(?::(de))?$/.exec(arg ?? '');
const id = mm ? `${mm[1]}-${mm[2]}` : arg;
const lang = (mm?.[3] ?? 'ru') as 'ru' | 'de';
const file = mm ? `${root}src/maamarim/pages/${lang === 'ru' ? '' : `${lang}/`}${id}.json` : `${root}src/tanya/pages/${id}.json`;
if (!id || !existsSync(file)) {
  console.error(`usage: npx tsx scripts/tanya-make-pages.ts <id> | maamar:<maamar>-<NN> — no ${file}`);
  process.exit(1);
}
const png = rest.includes('--png');
/** --say — only what the voice reads and where it stands on the page (slides.json `say`); the pictures stay as they are */
const sayOnly = rest.includes('--say');
/** the Tanya — a book page (A4 upright, two columns); a maamar — lying down, three columns */
const upright = !mm;
const [PW, PH, COLS] = upright ? [1000, 1414, 2] : [1376, 768, 3];
const imgName = (i: number) => `${upright ? 'p' : ''}${String(i + 1).padStart(2, '0')}.webp`;

type Quote = { text: string; ref?: string; means: string; why?: string; apply?: string };
type Block = {
  h?: string; p?: string; lead?: string; terms?: [string, string][]; why?: string; think?: string; try?: string;
  note?: { h: string; b: string }; sage?: { who: string; b: string }; chain?: { caption?: string; steps: string[] };
  table?: { caption?: string; head: string[]; rows: string[][] }; quote?: Quote; main?: string;
};
type Step = { h: string; b?: string };
/** a drawing: `out` — a leaves b behind · `in` — there is no outside (only light, no outline) · `nest` — b inside a */
type Pic = { kind: 'out' | 'in' | 'nest'; a: string; b: string; via?: string; la?: string; lb?: string };
type Side = { h: string; pic?: Pic; items: string[] };
/** the large scheme of an infographic page: the whole width, above the columns — one of these */
type Scheme = { caption?: string; sides?: Side[]; ladder?: Step[]; flow?: Step[]; hub?: { center: string; items: Step[] }; table?: { head: string[]; rows: string[][] } };
/** a page with a scheme — an infographic; its text for slides.json is put together from the page unless written */
type Page = { hl: [number, number]; title: string; text?: string; scheme?: Scheme; blocks: Block[]; quote?: Quote };
type Book = { chapter: number; date: string; part: string; pages: Page[]; label?: string; sub?: string; running?: string; footer?: string; year?: string };
const book: Book = JSON.parse(readFileSync(file, 'utf8'));
const year = book.year ?? book.date?.match(/\d{4}/)?.[0] ?? '5787';
// the lines of the page: the Tanya's own, or the ones the file names
const label = book.label ?? `Глава №${book.chapter}`;
const subLine = book.sub ?? book.date;
const running = book.running ?? `Тания · ${book.part} · глава ${book.chapter}`;
const footerLine = book.footer ?? 'Тания — урок в день';

// the words of the page itself, in its language
const L = {
  ru: { quote: 'Ключевая цитата', q: ['«', '»'], means: 'Что это означает.', whyQ: 'Почему это важно.', apply: 'Как применить.', terms: 'Ключевые термины', why: 'Почему это важно', think: 'Подумай', try: 'Попробуй применить', sage: 'Комментарий мудрецов', main: 'Главная мысль главы', page: (n: number, m: number) => `стр. ${n} из ${m}` },
  de: { quote: 'Schlüsselzitat', q: ['„', '“'], means: 'Was es bedeutet.', whyQ: 'Warum es wichtig ist.', apply: 'Was du damit tun kannst.', terms: 'Schlüsselbegriffe', why: 'Warum das wichtig ist', think: 'Denk nach', try: 'Probier es aus', sage: 'Worte der Weisen', main: 'Der Hauptgedanke des Kapitels', page: (n: number, m: number) => `Seite ${n} von ${m}` },
}[lang];
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// Б-г, Г-сподь, G-tt do not break at the hyphen (U+2060, as joinNames on the site)
const rich = (s = '') => esc(s).replace(/(^|[^А-Яа-яЁё])([БГ])-(?=[а-я])/g, '$1$2-\u2060').replace(/гл\. (?=\d)/g, 'гл.\u00a0').replace(/G-tt/g, 'G-\u2060tt').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>');
const plain = (s = '') => s.replace(/\*\*?/g, '');

function quoteHtml(q: Quote, wide = false) {
  return `<div class="quote${wide ? ' wide' : ''}"><div class="qh">📜 ${L.quote}</div>
    <div class="qt">${L.q[0]}${rich(lang === 'de' ? q.text.replace(/„/g, '‚').replace(/“/g, '‘') : q.text)}${L.q[1]}${q.ref ? ` <span class="ref">— ${rich(q.ref)}</span>` : ''}</div>
    <div class="qx"><p><b>${L.means}</b> ${rich(q.means)}</p>${q.why ? `<p><b>${L.whyQ}</b> ${rich(q.why)}</p>` : ''}${q.apply ? `<p><b>${L.apply}</b> ${rich(q.apply)}</p>` : ''}</div></div>`;
}
function block(b: Block) {
  if (b.h) return `<h3>${rich(b.h)}</h3>`;
  if (b.lead) return `<p class="lead">${rich(b.lead)}</p>`;
  if (b.p) return `<p>${rich(b.p)}</p>`;
  if (b.terms) return `<div class="terms"><div class="bh">${L.terms}</div>${b.terms.map(([t, d]) => `<p><b class="term">${rich(t)}</b> — ${rich(d)}</p>`).join('')}</div>`;
  if (b.why) return `<div class="box why"><div class="bh">◆ ${L.why}</div><p>${rich(b.why)}</p></div>`;
  if (b.think) return `<div class="box think"><div class="bh">? ${L.think}</div><p>${rich(b.think)}</p></div>`;
  if (b.try) return `<div class="box try"><div class="bh">✓ ${L.try}</div><p>${rich(b.try)}</p></div>`;
  if (b.note) return `<div class="box note"><div class="bh">${rich(b.note.h)}</div><p>${rich(b.note.b)}</p></div>`;
  if (b.sage) return `<div class="sage"><div class="bh">${L.sage} · ${rich(b.sage.who)}</div><p>${rich(b.sage.b)}</p></div>`;
  if (b.chain)
    return `<div class="chain">${b.chain.caption ? `<div class="bh">${rich(b.chain.caption)}</div>` : ''}${b.chain.steps.map((s) => `<div class="st">${rich(s)}</div>`).join('<div class="ar">↓</div>')}</div>`;
  if (b.table)
    return `<table>${b.table.caption ? `<caption>${rich(b.table.caption)}</caption>` : ''}<thead><tr>${b.table.head.map((h) => `<th>${rich(h)}</th>`).join('')}</tr></thead><tbody>${b.table.rows.map((r) => `<tr>${r.map((c) => `<td>${rich(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  if (b.quote) return quoteHtml(b.quote);
  if (b.main) return `<div class="main"><div class="bh">🌟 ${L.main}</div><p>${rich(b.main)}</p></div>`;
  throw new Error(`unknown block ${JSON.stringify(b)}`);
}
// a subheading never stays alone at the bottom of a column: it goes with the block after it
function grouped(bs: Block[]) {
  const out: string[] = [];
  for (let i = 0; i < bs.length; i++)
    out.push(bs[i].h && bs[i + 1] ? `<div class="grp">${block(bs[i])}${block(bs[++i])}</div>` : block(bs[i]));
  return out.join('');
}
let gl = 0;
function picSvg(x: Pic) {
  // a label of several words — a line each, in the middle of its circle
  const t = (cx: number, cy: number, w: string, c: string) => {
    const lines = w.split('|');
    const step = c === 'big' ? 30 : 23;
    return lines.map((l, i) => `<text x="${cx}" y="${cy + (i - (lines.length - 1) / 2) * step}" class="${c}">${rich(l)}</text>`).join('');
  };
  const light = () => `<defs><radialGradient id="gl${++gl}"><stop offset="0" stop-color="#f3cf74"/><stop offset=".55" stop-color="#f8e6b4"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><ellipse cx="220" cy="105" rx="220" ry="105" fill="url(#gl${gl})"/>`;
  if (x.kind === 'out')
    return `<svg viewBox="0 0 440 210"><circle cx="92" cy="96" r="74" class="c1"/>${t(92, 104, x.a, 'big')}
       <path d="M176 96 H292" class="arr"/><path d="M286 84 L306 96 L286 108 Z" class="hd"/>${t(238, 76, x.via ?? '', 'sm')}
       <circle cx="366" cy="96" r="54" class="c2"/>${t(366, 104, x.b, 'mid')}${t(366, 180, x.lb ?? '', 'sm')}${t(92, 196, x.la ?? '', 'sm')}</svg>`;
  if (x.kind === 'in')
    return `<svg viewBox="0 0 440 210">${light()}<circle cx="146" cy="92" r="62" class="c3"/>${t(146, 100, x.a, 'mid')}
       <path d="M210 92 H246" class="arr"/><path d="M242 81 L260 92 L242 103 Z" class="hd"/><circle cx="312" cy="92" r="50" class="c2"/>${t(312, 100, x.b, 'mid')}${t(220, 190, x.via ?? '', 'sm')}</svg>`;
  return `<svg viewBox="0 0 440 234"><ellipse cx="220" cy="100" rx="190" ry="96" class="c1"/>${t(220, 38, x.a, 'mid')}<ellipse cx="220" cy="118" rx="116" ry="54" class="c3"/>${t(220, 126, x.b, 'mid')}${t(220, 222, x.via ?? '', 'sm')}</svg>`;
}
const steps = (xs: Step[], kind: string) =>
  `<div class="${kind}">${xs.map((x, i) => `<div class="sp" style="--i:${i}"><span class="no">${i + 1}</span><div><b>${rich(x.h)}</b>${x.b ? `<div>${rich(x.b)}</div>` : ''}</div></div>`).join('<div class="dn">↓</div>')}</div>`;
function schemeHtml(s: Scheme) {
  let b = '';
  if (s.sides) b = `<div class="sides n${s.sides.length}">${s.sides.map((x, i) => `<div class="side s${i}"><div class="sh">${rich(x.h)}</div>${x.pic ? picSvg(x.pic) : ''}<ol>${x.items.map((y) => `<li><span>${rich(y)}</span></li>`).join('')}</ol></div>`).join('')}</div>`;
  else if (s.ladder) b = steps(s.ladder, 'ladder');
  else if (s.flow) b = steps(s.flow, 'flow');
  else if (s.hub) {
    const half = Math.ceil(s.hub.items.length / 2);
    const col = (xs: Step[], c: string) => `<div class="hc ${c}">${xs.map((x) => `<div class="hi"><b>${rich(x.h)}</b>${x.b ? `<div>${rich(x.b)}</div>` : ''}</div>`).join('')}</div>`;
    b = `<div class="hub">${col(s.hub.items.slice(0, half), 'l')}<div class="hm"><div>${rich(s.hub.center)}</div></div>${col(s.hub.items.slice(half), 'r')}</div>`;
  } else if (s.table) b = `<table><thead><tr>${s.table.head.map((h) => `<th>${rich(h)}</th>`).join('')}</tr></thead><tbody>${s.table.rows.map((r) => `<tr>${r.map((c) => `<td>${rich(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  return `<div class="scheme">${s.caption ? `<div class="bh">${rich(s.caption)}</div>` : ''}${b}</div>`;
}
const dot = (x: string) => (/[.!?…]»?$/.test(x) ? x : `${x}.`);
const step1 = (x: Step) => dot(x.b ? `${x.h}: ${x.b}` : x.h);
/** the page in words — for the alt of the picture and the AI teacher */
function pageText(p: Page) {
  const s = p.scheme;
  const out = [
    s?.caption, ...(s?.sides ?? []).flatMap((x) => [`${x.h}: ${x.items.join('; ')}`]), ...[...(s?.ladder ?? []), ...(s?.flow ?? [])].map(step1),
    ...(s?.hub ? [s.hub.center.replace(/\|/g, ' '), ...s.hub.items.map(step1)] : []), ...(s?.table?.rows ?? []).map((r) => r.join(' — ')),
    ...p.blocks.flatMap((b) => [
      b.lead, b.p, ...(b.terms ?? []).map(([t, d]) => `${t} — ${d}`), b.why, b.think, b.try, b.note && `${b.note.h}: ${b.note.b}`, b.sage && `${b.sage.who}: ${b.sage.b}`,
      ...(b.chain?.steps ?? []), ...(b.table?.rows ?? []).map((r) => r.join(' — ')), b.main,
    ]),
    p.quote && `${L.q[0]}${p.quote.text}${L.q[1]} ${p.quote.means}`,
  ];
  return out.filter((x): x is string => !!x).map((x) => dot(plain(x))).join(' ');
}
function pageHtml(p: Page, n: number) {
  return `<section class="page${p.scheme ? ' info' : ''}" data-n="${n}"><div class="in">
    <header><div class="ch">${esc(label)}<span class="dt">${esc(subLine)}</span></div><div class="pt">${esc(running)}</div></header>
    <h2>${rich(p.title)}</h2>${p.scheme ? schemeHtml(p.scheme) : ''}
    <div class="cols"><div class="pool">${grouped(p.blocks)}</div></div>
    ${p.quote ? quoteHtml(p.quote, true) : ''}
    <footer><span>${esc(footerLine)}</span><span class="c">© Niflaot.app ${year}</span><span>${L.page(n, book.pages.length)}</span></footer>
  </div></section>`;
}

const require = createRequire(import.meta.url);
function font(family: string, pkg: string, f: string, weight: number, style = 'normal') {
  const path = require.resolve(`@fontsource/${pkg}/files/${f}`);
  return `@font-face{font-family:'${family}';src:url(data:font/woff2;base64,${readFileSync(path).toString('base64')}) format('woff2');font-weight:${weight};font-style:${style}}`;
}
let fonts: string;
try {
  fonts = [
    ...[400, 700].flatMap((w) => ['cyrillic', 'latin'].map((s) => font('Serif', 'pt-serif', `pt-serif-${s}-${w}-normal.woff2`, w))),
    ...[400, 700].flatMap((w) => ['cyrillic', 'latin'].map((s) => font('Serif', 'pt-serif', `pt-serif-${s}-${w}-italic.woff2`, w, 'italic'))),
    ...[400, 700].flatMap((w) => ['cyrillic', 'latin'].map((s) => font('Narrow', 'pt-sans-narrow', `pt-sans-narrow-${s}-${w}-normal.woff2`, w))),
  ].join('\n');
} catch {
  console.error('no fonts — npm i --no-save @fontsource/pt-serif @fontsource/pt-sans-narrow');
  process.exit(1);
}

const css = `${fonts}
*{box-sizing:border-box;margin:0;padding:0}
body{background:#888}
:root{--ink:#2a2118;--ink2:#5b4633;--gold:#a07a2c;--gold2:#c8a660;--gold3:#efe1bd;--blue:#2f5d7c;--blue2:#e6eef3;--green:#3d6b3a;--green2:#e8f0e2;--wine:#7a2f2a;--wine2:#f6e9e4}
.page{width:1376px;height:768px;position:relative;overflow:hidden;color:var(--ink);background:#fbf8f1;margin-bottom:8px;
  --k:1;font-family:'Serif',serif;font-size:calc(15px * var(--k));line-height:1.36}
.in{position:absolute;inset:18px 30px 10px;display:flex;flex-direction:column;border-top:2px solid var(--gold);}
.in::before{content:'';position:absolute;left:0;right:0;top:3px;border-top:.8px solid var(--gold2)}
header{display:flex;justify-content:space-between;align-items:baseline;padding-top:8px}
.ch{font-size:34px;font-weight:700;letter-spacing:.2px;line-height:1.05}
.ch .dt{font-weight:400;font-size:26px;color:var(--ink2);margin-left:16px;padding-left:16px;border-left:1.5px solid var(--gold2)}
.pt{font-family:'Narrow';font-size:17px;color:var(--gold);text-transform:uppercase;letter-spacing:1.2px}
h2{font-size:calc(21px * var(--k));font-weight:400;font-style:italic;color:var(--wine);margin:2px 0 6px;padding-bottom:5px;border-bottom:.8px solid var(--gold2)}
.cols{flex:1;min-height:0;display:grid;grid-template-columns:1fr 1fr 1fr;gap:0 26px;overflow:hidden}
.col{display:flex;flex-direction:column;justify-content:space-between;min-height:0;overflow:hidden;position:relative}
.col+.col::before{content:'';position:absolute;left:-13px;top:0;bottom:0;border-left:.8px solid var(--gold3)}
.col{line-height:calc(1.36 * var(--lh,1))}.col>*{flex:none}
.quote .qt{line-height:calc(1.3 * var(--lh,1))}
p{orphans:2;widows:2}
p{margin:0 0 .42em;text-align:justify;hyphens:auto}
p.lead{font-size:1.07em}
p.lead::first-letter{float:left;font-size:3.1em;line-height:.82;margin:.06em .08em 0 0;color:var(--gold);font-weight:700}
h3{font-family:'Narrow';font-weight:700;font-size:1.16em;color:var(--blue);text-transform:uppercase;letter-spacing:.6px;margin:.35em 0 .2em;break-after:avoid}
b.term{color:var(--wine)}
.bh{font-family:'Narrow';font-weight:700;font-size:1.02em;text-transform:uppercase;letter-spacing:.7px;margin-bottom:.2em}
.box,.terms,.sage,.chain,.main,table,.quote{margin:.15em 0 .55em}
.box{padding:.4em .65em .2em;border-radius:3px}
.box p{text-align:left}
.why{background:var(--gold3);border-left:4px solid var(--gold)}.why .bh{color:var(--gold)}
.think{background:var(--blue2);border-left:4px solid var(--blue)}.think .bh{color:var(--blue)}
.try{background:var(--green2);border-left:4px solid var(--green)}.try .bh{color:var(--green)}
.note{border:1px solid var(--gold2);background:#fff}.note .bh{color:var(--ink2)}
.terms{border-top:1.5px solid var(--wine);border-bottom:1.5px solid var(--wine);padding:.3em 0 .05em}
.terms .bh{color:var(--wine)}.terms p{text-align:left;margin-bottom:.25em}
.sage{padding:.3em .1em .1em 1.2em;border-left:1.5px solid var(--gold2);font-style:italic}.sage .bh{font-style:normal;color:var(--gold)}
.chain{border:1px solid var(--gold2);border-radius:3px;padding:.4em .5em;background:#fff;text-align:center}.chain .bh{color:var(--ink2)}
.chain .st{border:1px solid var(--blue);border-radius:2px;padding:.18em .4em;background:var(--blue2);font-size:.95em;line-height:calc(1.25 * var(--lh,1))}
.chain .ar{color:var(--gold);font-weight:700;line-height:1.05}
table{width:100%;border-collapse:collapse;font-size:.93em;line-height:calc(1.25 * var(--lh,1))}
caption{font-family:'Narrow';font-weight:700;text-transform:uppercase;letter-spacing:.6px;color:var(--ink2);text-align:left;padding-bottom:.15em}
th{background:var(--gold3);font-family:'Narrow';font-size:1.05em;text-align:left;padding:.2em .35em;border-bottom:1.5px solid var(--gold)}
td{padding:.2em .35em;border-bottom:.8px solid var(--gold3);vertical-align:top}
.quote{border:1.5px solid var(--wine);background:var(--wine2);padding:.4em .7em .15em;border-radius:3px}
.quote .qh{font-family:'Narrow';font-weight:700;text-transform:uppercase;letter-spacing:.8px;color:var(--wine);font-size:1.02em}
.quote .qt{font-size:1.12em;font-style:italic;font-weight:700;margin:.1em 0 .25em}
.quote .ref{font-style:normal;font-weight:400;font-size:.82em;color:var(--ink2)}
.quote .qx p{text-align:left;margin-bottom:.2em}
.quote.wide{margin:.5em 0 0;flex:none}
.quote.wide .qx{display:grid;grid-template-columns:1fr 1fr 1fr;gap:20px}
.main{background:linear-gradient(180deg,#fff8e4,#f6e9c4);border:1.5px solid var(--gold);padding:.45em .7em .2em;text-align:center}
.main .bh{color:var(--gold)}.main p{text-align:center;font-weight:700;font-size:1.05em}
footer{display:flex;justify-content:space-between;font-family:'Narrow';font-size:14px;color:var(--ink2);border-top:.8px solid var(--gold2);margin-top:6px;padding-top:3px}
footer .c{font-family:'Serif';font-weight:700;color:var(--ink)}
${upright ? `.page{width:1000px;height:1414px}
.in{inset:26px 40px 18px}
.ch{font-size:36px}.pt{font-size:15px;letter-spacing:.8px}
h2{font-size:calc(22px * var(--k));margin:6px 0 10px;padding-bottom:8px}
.cols{grid-template-columns:1fr 1fr;gap:0 34px}
.col+.col::before{left:-17px}
.quote.wide{margin-top:.8em}
footer{font-size:15px;margin-top:10px;padding-top:5px}
.info h2{font-size:32px;font-style:normal;font-weight:700;line-height:1.15;margin:10px 0 16px;padding-bottom:14px;text-wrap:balance}
.info p{text-align:left;hyphens:manual}.info .main p{text-align:center;text-wrap:balance}
.scheme{--s:1;font-size:calc(21px * var(--s));line-height:1.3;margin-bottom:20px;flex:none}
.scheme>.bh{text-align:center;font-size:1.19em;color:var(--ink2);margin-bottom:.4em}
.sides{display:grid;grid-template-columns:1fr 1fr;gap:20px}.sides.n3{grid-template-columns:1fr 1fr 1fr;gap:14px}
.side{border-radius:14px;padding:.65em .85em .45em;background:#fff;border:2px solid var(--blue)}.side.s1{border-color:var(--gold2)}.side.s2{border-color:var(--green)}
.sh{font-family:'Narrow';font-weight:700;font-size:1.28em;line-height:1.12;text-align:center;color:var(--blue);padding-bottom:.3em;text-wrap:balance}.s1 .sh{color:var(--gold)}.s2 .sh{color:var(--green)}
.side svg{display:block;width:100%;margin:2px 0 4px}
.side text{font-family:'Narrow';font-weight:700;text-anchor:middle;fill:var(--ink)}
.side .big{font-size:28px}.side .mid{font-size:22px}.side .sm{font-size:18px;font-weight:400;fill:var(--ink2)}
.c1{fill:var(--blue2);stroke:var(--blue);stroke-width:2.5}.c2{fill:#fff;stroke:var(--ink2);stroke-width:2}.c3{fill:#fff8e4;stroke:var(--gold);stroke-width:2.5}
.arr{stroke:var(--wine);stroke-width:4;fill:none}.hd{fill:var(--wine)}
.side ol{list-style:none;counter-reset:n}.side li{counter-increment:n;display:flex;gap:.5em;align-items:center;padding:.3em 0;border-top:1px solid var(--gold3)}
.side li::before,.no{content:counter(n);flex:none;width:1.35em;height:1.35em;border-radius:50%;background:var(--blue);color:#fff;font:700 .88em/1.35em 'Narrow';text-align:center}
.s1 li::before{background:var(--gold)}.s2 li::before{background:var(--green)}
.sp{display:flex;gap:.65em;align-items:center;background:#fff;border:2px solid var(--blue);border-radius:12px;padding:.42em .8em}
.sp b,.hi b{font-family:'Narrow';font-size:1.16em;color:var(--blue)}.sp .no{font-size:1.1em}
.sp:last-child{border-color:var(--gold2);background:#fff8e4}.sp:last-child b{color:var(--gold)}.sp:last-child .no{background:var(--gold)}
.ladder .sp{margin:0 calc(var(--i) * 34px)}
.dn{text-align:center;color:var(--wine);font-weight:700;line-height:1.15}
.hub{display:grid;grid-template-columns:1fr 250px 1fr;gap:18px;align-items:center}
.hc{display:flex;flex-direction:column;gap:14px}.hi{background:#fff;border:2px solid var(--blue);border-radius:12px;padding:.5em .75em;position:relative}
.hi::after{content:'';position:absolute;top:50%;width:18px;border-top:3px solid var(--gold2)}.l .hi::after{right:-20px}.r .hi::after{left:-20px}
.hm{width:250px;height:250px;border-radius:50%;background:radial-gradient(#fff3cf,#f6e3ae);border:3px solid var(--gold);display:flex;align-items:center;justify-content:center;text-align:center;font-family:'Narrow';font-weight:700;font-size:1.3em;line-height:1.15;padding:14px}
.scheme table{font-size:1em;line-height:1.3;margin:0;background:#fff;border:2px solid var(--gold2)}.scheme th{font-size:1.1em;padding:.4em .6em}.scheme td{padding:.42em .6em}.scheme td:first-child{font-weight:700;color:var(--blue)}
.scheme td+td,.scheme th+th{border-left:1px solid var(--gold3)}
.info .quote.wide .qx{display:block}
` : ''}`;

const html = `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><style>${css}</style></head><body>${book.pages.map((p, i) => pageHtml(p, i + 1)).join('')}</body></html>`;
const cache = `${root}.cache/${mm ? 'maamar' : 'tanya'}-pages/${id}${lang === 'ru' ? '' : `-${lang}`}`;
mkdirSync(cache, { recursive: true });
writeFileSync(`${cache}/pages.html`, html);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: PW, height: PH }, deviceScaleFactor: 2 });
await page.goto(`file://${cache}/pages.html`);
await page.evaluate(() => document.fonts.ready);
// the largest type with which the columns still hold everything: the columns are full, nothing is cut
// the largest type with which three columns hold every block (a block is not split); what is left over in a column
// goes evenly between its blocks — no empty place at the bottom
const ks: { n: number; k: number }[] = await page.evaluate(`(() => {
  const out = [];
  for (const s of document.querySelectorAll('.page')) {
    const c = s.querySelector('.cols');
    let blocks = [...c.querySelector('.pool').children];
    c.innerHTML = '';
    const cols = ${JSON.stringify(Array.from({ length: COLS }, (_, i) => i))}.map(() => { const d = document.createElement('div'); d.className = 'col'; c.appendChild(d); return d; });
    // the heights of the blocks at this type; then the split into three columns with the lowest highest column
    const lay = (k) => {
      s.style.setProperty('--k', String(k));
      cols.forEach((d) => { d.style.justifyContent = 'flex-start'; d.replaceChildren(); });
      cols[0].style.overflow = 'visible';
      blocks.forEach((b) => cols[0].appendChild(b));
      const tops = blocks.map((b) => b.offsetTop);
      const end = cols[0].scrollHeight;
      cols[0].style.overflow = '';
      const H = cols[0].clientHeight;
      const h = (i, j) => (j < blocks.length ? tops[j] : end) - tops[i];
      let best = null;
      for (let x = 1; x < blocks.length; x++)
        for (let y = ${COLS === 2} ? blocks.length : x + 1; y < blocks.length + ${COLS === 2 ? 1 : 0}; y++) {
          const m = Math.max(h(0, x), h(x, y), y < blocks.length ? h(y, blocks.length) : 0);
          if (!best || m < best.m) best = { m, x, y };
        }
      if (!best || best.m > H) return false;
      blocks.forEach((b, i) => cols[i < best.x ? 0 : i < best.y ? 1 : 2].appendChild(b));
      if (cols.some((d) => d.scrollHeight > d.clientHeight)) return false; // the frame of the last box would be cut
      fill = Math.min(h(0, best.x), h(best.x, best.y), ${COLS === 2} ? H : h(best.y, blocks.length)) / H;
      return true;
    };
    let fill = 0;
    const fit = () => {
      let lo = 0.6, hi = 1.8;
      for (let j = 0; j < 18; j++) { const m = (lo + hi) / 2; if (lay(m)) lo = m; else hi = m; }
      lay(lo);
      return lo;
    };
    let lo = fit();
    // an infographic: the scheme and the columns in type of about one size, as large as fits
    const sc = s.querySelector('.scheme');
    if (sc) for (let z = 1.3; z >= 0.8; z -= 0.03) {
      sc.style.setProperty('--s', String(z));
      lo = fit();
      if (lo * 15 >= 21 * z * 0.94) break;
    }
    // the key terms may stand before any section: where the columns come out fullest (the pages in Russian drawn as a book stay as they were)
    const terms = document.documentElement.lang === 'ru' && !sc ? null : blocks.find((b) => b.matches('.terms'));
    if (terms) {
      const others = blocks.filter((b) => b !== terms);
      let best = { score: fill + lo, order: blocks };
      others.forEach((b, i) => {
        if (i < 1 || !b.matches('.grp,.box,.chain')) return;
        blocks = [...others.slice(0, i), terms, ...others.slice(i)];
        const k = fit();
        if (fill + k > best.score + 0.02) best = { score: fill + k, order: blocks };
      });
      blocks = best.order;
      lo = fit();
    }
    // a column with space left: a little more air between the lines (up to +20 %), the rest — between its blocks
    for (const d of cols) {
      let a = 1, b = 1.2;
      for (let j = 0; j < 12; j++) { const m = (a + b) / 2; d.style.setProperty('--lh', String(m)); if (d.scrollHeight <= d.clientHeight + 1) a = m; else b = m; }
      d.style.setProperty('--lh', String(a));
      d.style.justifyContent = '';
    }
    out.push({ n: Number(s.dataset.n), k: Math.round(lo * 100) / 100 });
  }
  return out;
})()`);
// what the voice reads, block by block, and where each block stands on the page (parts of its width and height): «Слушать слайды»
// lights the block that is heard (src/core/slidesNarration.ts). The reading order is the page's: the title, the scheme, the columns, the quote
const says: { t: string; b: number[] }[][] = await page.evaluate(`(() => {
  const SAY = 'h2,.scheme>.bh,.side,.sp,.hm,.hi,tr,caption,.col h3,.col>p,.grp>p,.terms,.box,.sage,.chain,.quote,.main';
  const hide = [...document.querySelectorAll('svg,.no,.ar,.dn')];
  hide.forEach((e) => (e.style.display = 'none'));
  // innerText gives capitals where the page sets them in capitals — the voice would spell them
  const plainCase = document.head.appendChild(Object.assign(document.createElement('style'), { textContent: '*{text-transform:none!important}' }));
  const text = (el) => el.innerText.replace(/\\u2060/g, '').replace(/[◆✓↓|]|\\p{Extended_Pictographic}|\\uFE0F/gu, ' ').split(/\\n+/)
    .map((x) => x.replace(/\\t+/g, ' — ').replace(/\\s+/g, ' ').replace(/^\\? /, '').trim()).filter((x) => /\\p{L}/u.test(x))
    .map((x) => (/[.!?…:]["»“”)]*$/.test(x) ? x : x + '.')).join(' ');
  const pages = [...document.querySelectorAll('.page')].map((s) => {
    const all = [...s.querySelectorAll(SAY)];
    return all.filter((e) => !all.some((o) => o !== e && o.contains(e))).map((e) => ({ e, t: text(e) })).filter((x) => x.t);
  });
  hide.forEach((e) => (e.style.display = ''));
  plainCase.remove();
  const r4 = (x) => Math.round(x * 10000) / 10000;
  return pages.map((us, i) => {
    const P = document.querySelectorAll('.page')[i].getBoundingClientRect();
    return us.map(({ e, t }) => { const r = e.getBoundingClientRect(); return { t, b: [r4((r.left - P.left) / P.width), r4((r.top - P.top) / P.height), r4(r.width / P.width), r4(r.height / P.height)] }; });
  });
})()`);
const outDir = mm ? `${root}rambam-slides/maamar-${id}${lang === 'ru' ? '' : `-${lang}`}` : `${root}rambam-slides/tanya-${id}`;
mkdirSync(outDir, { recursive: true });
const pngs: string[] = [];
for (let i = 0; i < book.pages.length; i++) {
  const p = `${cache}/${String(i + 1).padStart(2, '0')}.png`;
  await page.locator('.page').nth(i).screenshot({ path: p });
  pngs.push(p);
}
await browser.close();
const jsonDir = mm ? `${root}public/maamarim/${mm[1]}/slides/${lang === 'ru' ? '' : `${lang}/`}${mm[2]}` : `${root}public/tanya/slides/${id}`;
if (sayOnly) {
  // the page drawn now must be the picture readers already have: otherwise the blocks would be lit in the wrong places
  const cmp = spawnSync(
    'python3',
    ['-I', '-c', 'import sys;from PIL import Image,ImageChops,ImageStat\nfor p,o in zip(sys.argv[1::2],sys.argv[2::2]):\n a=Image.open(p).convert("L").resize((250,354));b=Image.open(o).convert("L").resize((250,354));print(round(ImageStat.Stat(ImageChops.difference(a,b)).mean[0],2))', ...pngs.flatMap((p, i) => [p, `${outDir}/${imgName(i)}`])],
    { encoding: 'utf8' },
  );
  const diffs = cmp.stdout.trim().split('\n').map(Number);
  if (cmp.status || diffs.length !== pngs.length || diffs.some((d) => !(d < 2))) {
    console.error(`${id}: the page drawn now is not the stored picture (difference ${diffs.join(', ')}) — draw the pages again without --say`);
    process.exit(1);
  }
  const old = JSON.parse(readFileSync(`${jsonDir}/slides.json`, 'utf8'));
  old.slides.forEach((s: { say?: unknown }, i: number) => (s.say = says[i]));
  writeFileSync(`${jsonDir}/slides.json`, `${JSON.stringify(old, null, 1)}\n`);
  console.log(`${id}: say — ${says.map((x) => x.length).join(', ')} blocks`);
  process.exit(0);
}
const conv = spawnSync(
  'python3',
  ['-I', '-c', 'import sys;from PIL import Image\nfor p,o in zip(sys.argv[1::2],sys.argv[2::2]): Image.open(p).convert("RGB").save(o,"WEBP",quality=82,method=4)', ...pngs.flatMap((p) => [p, `${outDir}/${imgName(Number(p.split('/').pop()!.slice(0, 2)) - 1)}`])],
  { stdio: 'inherit' },
);
if (conv.status) process.exit(conv.status);

mkdirSync(jsonDir, { recursive: true });
const json = { slides: book.pages.map((p, i) => ({ img: imgName(i), w: PW, h: PH, hl: p.hl, title: plain(p.title), text: plain(p.text ?? pageText(p)), say: says[i] })) };
writeFileSync(`${jsonDir}/slides.json`, `${JSON.stringify(json, null, 1)}\n`);
for (const { n, k } of ks) console.log(`  page ${n}: type ${Math.round(k * 100)} %${k < 0.75 ? ' — too much text, shorten it' : k > 1.4 ? ' — little text' : ''}`);
console.log(`${id}: ${pngs.length} pages → ${outDir.replace(root, '')}, slides.json${png ? `, png — ${cache.replace(root, '')}` : ''}`);
