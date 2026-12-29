/**
 * «Мишне Тора — глава в день»: the slides of a chapter drawn by the project (instead of a Gemini Notebook presentation).
 *
 *   npx tsx scripts/rambam-make-slides.ts <id> [--only N] [--png]
 *
 * <id> — the chapter (ritual-slaughter-1). Input — src/rambam/decks/<id>.json, the content of the slides, written by hand
 * (by Claude from the PDF the owner sends, see the format below). Output — rambam-slides/<id>/pNN.webp (a book page: A4
 * upright, 1000 × 1414, drawn at 1.5× — the owner, 27.12.2026; rambam-slides.yml puts them in R2) and
 * public/rambam/slides/<id>/slides.json (hl, title, text — no marking by hand). A talk and the scribe's course are still
 * drawn lying down (NN.webp, 1376 × 768).
 * Slides sent by the owner as pictures (no deck; NN.webp and slides.json from fetch-rambam.py / fetch-tanya.py slides): the
 * same command — <id> forbidden-foods-13 or tanya-la-2-1 — sets each picture on a book page with its text (from slides.json)
 * in large type below → pNN.webp; the pictures NN.webp stay as the source. The file name differs from the lying one because
 * browsers keep an image of R2 for a year.  --only N — only slide N; --png — also NN.png in the scratch folder `.cache/rambam-deck/` to look at.
 *
 * Fonts (once, not in package.json): npm i --no-save @fontsource/pt-serif @fontsource/pt-sans-narrow
 * (+ @fontsource/noto-serif-hebrew, frank-ruhl-libre — already in the project). Icons — emoji (Noto Color Emoji of the system).
 *
 * The deck:
 * { "book": {"he": "ספר קדושה • הלכות שחיטה", "ru": "Книга Святости • Законы шхиты"},
 *   "slides": [
 *     {"kind": "title", "subtitle": "…", "parts": [{"he": "…", "ru": "…"}]},          // the first slide, hl: null
 *     {"hl": [1, 2], "title": "…", "lead": "…", "blocks": [ … ], "text"?: "…"},        // text — for slides.json; else — from lead + blocks
 *     {"kind": "summary", "title": "…", "blocks": [ … ]}                              // the summary, hl: null
 *   ]}
 * Blocks (any number, top to bottom):
 *   {"table": {"caption"?, "head": ["…"], "rows": [["…"]]}}           a cell «✓ …» / «✗ …» — green / red mark
 *   {"cards": {"caption"?, "items": [{"icon"?, "h"?, "b", "ok"?: true|false}]}}   2–4 cards in a row
 *   {"compare": {"left": {"icon"?, "h", "items": ["…"]}, "right": {…}, "arrow"?: true}}   two phases (a timeline arrow)
 *   {"flow": {"caption"?, "rows": [{"label"?, "steps": ["…"], "result"?: "…", "ok"?: bool}]}}   boxes → arrows
 *   {"tree": {"root": "…", "branches": [{"q": "…", "items": ["…"]}]}}   a decision tree
 *   {"box": {"h"?: "…", "b": "…"}}                                      a framed idea
 *   {"quote": {"he": "…", "ru": "…", "ref"?: "…"}}
 *   {"terms": [["שְׁחִיטָה", "что это"]]}                                  terms: the Hebrew word — its meaning
 *   {"conclusion": "…"}                                                  the ornamental frame at the bottom
 * Text: **bold**, *italic*; Hebrew runs (with niqqud) are set right to left in Noto Serif Hebrew by themselves.
 * The type fits the slide: little text — up to 130 %, too much — down to 62 % (the script says so: then shorten).
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';
import { heNum } from '../src/core/rambam';

const root = new URL('../', import.meta.url).pathname;
const [id, ...rest] = process.argv.slice(2);
if (!id) {
  console.error('usage: npx tsx scripts/rambam-make-slides.ts <id> [--only N] [--png]');
  process.exit(1);
}
const only = rest.includes('--only') ? Number(rest[rest.indexOf('--only') + 1]) : 0;
const png = rest.includes('--png');
// a talk of the Rebbe (src/sichot/decks/<id>.json): «סעיף א» in the corner instead of «הלכה», the talk's title on the first slide
// «Курс сойфера» (src/sofer/decks/<unit>.json): as a talk — the unit's title on the first slide, «סעיף» in the corner
const sofer = existsSync(`${root}src/sofer/decks/${id}.json`);
const sicha = sofer || existsSync(`${root}src/sichot/decks/${id}.json`);
const deckFile = sofer ? `${root}src/sofer/decks/${id}.json` : sicha ? `${root}src/sichot/decks/${id}.json` : `${root}src/rambam/decks/${id}.json`;
// the owner's ready pictures: no deck, but NN.webp and their slides.json
const picJson = id.startsWith('tanya-') ? `${root}public/tanya/slides/${id.slice(6)}/slides.json` : `${root}public/rambam/slides/${id}/slides.json`;
const pics = !existsSync(deckFile) && existsSync(picJson) ? readdirSync(`${root}rambam-slides/${id}`).filter((f) => /^\d\d\.webp$/.test(f)).sort() : [];
/** a book page (A4 upright) — the Rambam and the Tanya; else the slide lies down */
const upright = !sicha;
const [PW, PH, SCALE] = upright ? [1000, 1414, 1.5] : [1376, 768, 1];
const imgName = (i: number) => `${upright ? 'p' : ''}${String(i + 1).padStart(2, '0')}.webp`;
if (!existsSync(deckFile) && !pics.length) {
  console.error(`no ${deckFile}`);
  process.exit(1);
}

type Item = { icon?: string; h?: string; b?: string; ok?: boolean };
type Block = {
  table?: { caption?: string; head?: string[]; rows: string[][] };
  cards?: { caption?: string; items: Item[] };
  compare?: { left: Item & { items?: string[] }; right: Item & { items?: string[] }; arrow?: boolean };
  flow?: { caption?: string; rows: { label?: string; steps: string[]; result?: string; ok?: boolean }[] };
  tree?: { root: string; branches: { q: string; items: string[] }[] };
  box?: { h?: string; b: string };
  quote?: { he: string; ru: string; ref?: string };
  conclusion?: string;
  terms?: [string, string][];
};
type Slide = { kind?: 'title' | 'summary'; hl?: [number, number] | number[]; title?: string; subtitle?: string; lead?: string; parts?: { he: string; ru: string }[]; blocks?: Block[]; text?: string; corner?: string; pic?: string };
type Deck = { book: { he: string; ru: string }; title?: { he: string; ru: string }; corner?: string; slides: Slide[] };
const deck: Deck = pics.length
  ? {
      book: { he: '', ru: '' },
      slides: (JSON.parse(readFileSync(picJson, 'utf8')).slides as { hl: [number, number] | null; title: string; text: string }[]).map((x, i) => ({
        hl: x.hl ?? undefined,
        title: x.title,
        text: x.text,
        pic: `data:image/webp;base64,${readFileSync(`${root}rambam-slides/${id}/${pics[i]}`).toString('base64')}`,
      })),
    }
  : JSON.parse(readFileSync(deckFile, 'utf8'));
const chapter = Number(id.match(/-(\d+)$/)?.[1] ?? 0);

// ---- text
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const W = `[\u05D0-\u05EA][\u0591-\u05C7\u05D0-\u05EA\u05F3\u05F4"'׳״־\\-]*`;
// a Hebrew phrase is one right-to-left run, with its commas, dots and «…» between the words — else its parts change places
const HE = new RegExp(`(?:…\\s*)?${W}(?:[\\s,;:.…?!–—]+${W})*[?!…]?`, 'g');
function rich(s = '') {
  return esc(s)
    .replace(HE, (m) => `<span class="he" dir="rtl">${m}</span>`)
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/\*(.+?)\*/g, '<i>$1</i>')
    .replace(/(^|\s)([✓✗])\s*/g, (_, sp, m) => `${sp}<span class="mk ${m === '✓' ? 'ok' : 'no'}">${m === '✓' ? '✔' : '✘'}</span> `);
}
const plain = (s = '') => s.replace(/\*\*?/g, '').replace(/(^|\s)[✓✗]\s*/g, '$1').trim();
const geresh = (n: number) => {
  const h = heNum(n);
  return h.length === 1 ? `${h}׳` : `${h.slice(0, -1)}״${h.slice(-1)}`;
};
const label = (hl?: number[]) => (hl ? `${sicha ? 'סעיף' : 'הלכה'} ${hl[0] === hl[1] || hl.length === 1 ? heNum(hl[0]) : `${heNum(hl[0])}-${heNum(hl[1])}`}` : '');

// ---- blocks
const mark = (ok?: boolean) => (ok === undefined ? '' : `<span class="mk big ${ok ? 'ok' : 'no'}">${ok ? '✔' : '✘'}</span>`);
const cap = (c?: string) => (c ? `<div class="cap">${rich(c)}</div>` : '');
const ARR = '<div class="arr"><svg viewBox="0 0 36 24"><path d="M2 12h28M21 4l9 8-9 8" fill="none" stroke="#a8832f" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg></div>';
function block(b: Block): string {
  if (b.table) {
    const t = b.table;
    return `<div>${cap(t.caption)}<div class="tbl"><table>${t.head ? `<tr>${t.head.map((h) => `<th>${rich(h)}</th>`).join('')}</tr>` : ''}${t.rows
      .map((r) => `<tr>${r.map((c) => `<td>${rich(c)}</td>`).join('')}</tr>`)
      .join('')}</table></div></div>`;
  }
  if (b.cards)
    return `<div>${cap(b.cards.caption)}<div class="cards n${b.cards.items.length}">${b.cards.items
      .map((c) => `<div class="card">${c.icon ? `<div class="ic">${c.icon}</div>` : ''}<div class="cb">${c.h ? `<div class="ch">${rich(c.h)}</div>` : ''}${c.b ? `<div>${rich(c.b)}</div>` : ''}</div>${mark(c.ok)}</div>`)
      .join('')}</div></div>`;
  if (b.compare) {
    const side = (s: Item & { items?: string[] }) =>
      `<div class="side">${s.icon ? `<div class="sic">${s.icon}</div>` : ''}<div class="sh">${rich(s.h)}</div>${s.b ? `<div>${rich(s.b)}</div>` : ''}${s.items ? `<ul>${s.items.map((i) => `<li>${rich(i)}</li>`).join('')}</ul>` : ''}</div>`;
    return `<div class="compare${b.compare.arrow === false ? '' : ' arrow'}">${side(b.compare.left)}<div class="vline"></div>${side(b.compare.right)}</div>`;
  }
  if (b.flow)
    return `<div>${cap(b.flow.caption)}${b.flow.rows
      .map(
        (r) =>
          `<div class="flow">${r.label ? `<div class="fl">${rich(r.label)}</div>` : ''}${r.steps.map((s) => `<div class="step">${rich(s)}</div>`).join(ARR)}${
            r.result ? `${ARR}<div class="step res${r.ok === true ? ' ok' : r.ok === false ? ' no' : ''}">${rich(r.result)}</div>` : ''
          }</div>`,
      )
      .join('')}</div>`;
  if (b.tree)
    return `<div class="tree"><div class="troot step">${rich(b.tree.root)}</div><div class="tbr n${b.tree.branches.length}">${b.tree.branches
      .map((br) => `<div class="tcol"><div class="tq step">${rich(br.q)}</div><div class="tits">${br.items.map((i) => `<div class="step leaf">${rich(i)}</div>`).join('')}</div></div>`)
      .join('')}</div></div>`;
  if (b.box) return `<div class="frame box">${b.box.h ? `<div class="bh">${rich(b.box.h)}</div>` : ''}<div>${rich(b.box.b)}</div></div>`;
  if (b.quote)
    return `<div class="quote"><div class="qhe he" dir="rtl">${esc(b.quote.he)}</div><div class="qru">${rich(b.quote.ru)}${b.quote.ref ? ` <span class="ref">(${rich(b.quote.ref)})</span>` : ''}</div></div>`;
  if (b.terms)
    return `<div class="terms">${b.terms.map(([h, d]) => `<div class="tm"><div class="tmh he" dir="rtl">${esc(h)}</div><div class="tmd">${rich(d)}</div></div>`).join('')}</div>`;
  if (b.conclusion) return `<div class="concl"><span class="tag">Вывод</span>${rich(b.conclusion)}</div>`;
  return '';
}
function blockText(b: Block): string[] {
  if (b.table) return [b.table.caption ?? '', ...b.table.rows.map((r) => r.map(plain).join(' — '))];
  if (b.cards) return [b.cards.caption ?? '', ...b.cards.items.map((c) => [c.h, c.b].filter(Boolean).map((x) => plain(x)).join(': '))];
  if (b.compare) return [b.compare.left, b.compare.right].map((s) => [s.h, s.b, ...(s.items ?? [])].filter(Boolean).map((x) => plain(x)).join('; '));
  if (b.flow) return b.flow.rows.map((r) => [...r.steps, r.result].filter(Boolean).map((x) => plain(x)).join(' → '));
  if (b.tree) return b.tree.branches.map((br) => `${plain(br.q)} ${br.items.map(plain).join('; ')}`);
  if (b.box) return [[b.box.h, b.box.b].filter(Boolean).map((x) => plain(x)).join(': ')];
  if (b.quote) return [`«${plain(b.quote.ru)}»${b.quote.ref ? ` (${b.quote.ref})` : ''}`];
  if (b.conclusion) return [plain(b.conclusion)];
  if (b.terms) return b.terms.map(([h, d]) => `${h} — ${plain(d)}`);
  return [];
}
const dot = (s: string) => (/[.!?»)]$/.test(s) ? s : `${s}.`);
const slideText = (s: Slide) =>
  s.text ??
  [s.subtitle, s.lead, ...(s.blocks ?? []).flatMap(blockText), ...(s.parts ?? []).map((p) => `${p.he} — ${p.ru}`)]
    .filter((x): x is string => !!x && !!x.trim())
    .map((x) => dot(plain(x)))
    .join(' ');

// ---- the page
const year = new Intl.DateTimeFormat('en-u-ca-hebrew', { year: 'numeric' }).format(new Date()).replace(/\D/g, '');
/** the text of a picture — a sentence a paragraph (not after «гл.», «т. е.») */
const sentences = (x: string) =>
  x.split(/(?<=[^\s.]{4,}[.!?…][»)]?)\s+(?=[А-ЯЁ«\u05D0-\u05EA])/).reduce<string[]>((out, part) => {
    const last = out.at(-1);
    // a quotation of several sentences stays whole
    if (last && last.split('«').length > last.split('»').length) out[out.length - 1] = `${last} ${part}`;
    else out.push(part);
    return out;
  }, []);
function slideHtml(s: Slide, n: number) {
  const corner = s.kind === 'title' ? (sofer ? (deck.corner ?? 'קסת הסופר') : sicha ? 'שיחה' : `פרק ${geresh(chapter)}`) : s.kind === 'summary' ? 'סיכום' : (s.corner ?? label(s.hl));
  let body: string;
  if (s.pic)
    body = `<img class="pic" src="${s.pic}"><div class="orn"><b>◆</b></div><div class="blocks ptext">${sentences(s.text ?? '').map((x) => `<p>${rich(x)}</p>`).join('')}</div>`;
  else if (s.kind === 'title')
    body = `<div class="tbook"><div class="he" dir="rtl">${esc(deck.book.he)}</div><div>(${esc(deck.book.ru)})</div></div>
      ${sicha && deck.title ? `<h1 class="big stitle">${rich(deck.title.ru)}</h1><div class="he stitle-he" dir="rtl">${esc(deck.title.he)}</div>` : `<h1 class="big">Глава ${chapter} <span class="he" dir="rtl">(פרק ${geresh(chapter)})</span></h1>`}
      <div class="orn"><b>◆</b></div><div class="sub">${rich(s.subtitle)}</div>
      <div class="parts n${s.parts?.length ?? 0}">${(s.parts ?? []).map((p, i) => `<div class="part"><div><span class="he" dir="rtl">${esc(p.he)}</span><span class="num">${i + 1}</span></div><div>${rich(p.ru)}</div></div>`).join('')}</div>`;
  else
    body = `<h1>${rich(s.title)}</h1><div class="orn"><b>◆</b></div>${s.lead ? `<div class="lead">${rich(s.lead)}</div>` : ''}<div class="blocks">${(s.blocks ?? []).map(block).join('')}</div>`;
  return `<section class="slide${s.kind ? ` ${s.kind}` : ''}" data-n="${n}">${s.pic ? '' : `<div class="corner he" dir="rtl">${corner}</div>`}<div class="in">${body}</div><div class="frm"><i></i><i></i><i></i><i></i></div><div class="copy">© niflaot.app ${year}</div></section>`;
}

const require = createRequire(import.meta.url);
function font(family: string, pkg: string, file: string, weight: number, style = 'normal') {
  let path: string;
  try {
    path = require.resolve(`@fontsource/${pkg}/files/${file}`);
  } catch {
    console.error(`no font @fontsource/${pkg} — npm i --no-save @fontsource/pt-serif @fontsource/pt-sans-narrow`);
    process.exit(1);
  }
  return `@font-face{font-family:'${family}';src:url(data:font/woff2;base64,${readFileSync(path).toString('base64')}) format('woff2');font-weight:${weight};font-style:${style}}`;
}
const fonts = [
  ...[400, 700].flatMap((w) => ['cyrillic', 'latin'].map((sub) => font('Serif', 'pt-serif', `pt-serif-${sub}-${w}-normal.woff2`, w))),
  ...['cyrillic', 'latin'].map((sub) => font('Serif', 'pt-serif', `pt-serif-${sub}-400-italic.woff2`, 400, 'italic')),
  ...[400, 700].flatMap((w) => ['cyrillic', 'latin'].map((sub) => font('Narrow', 'pt-sans-narrow', `pt-sans-narrow-${sub}-${w}-normal.woff2`, w))),
  ...[400, 600, 700].map((w) => font('Heb', 'noto-serif-hebrew', `noto-serif-hebrew-hebrew-${w}-normal.woff2`, w)),
  ...[500, 700].map((w) => font('HebTitle', 'frank-ruhl-libre', `frank-ruhl-libre-hebrew-${w}-normal.woff2`, w)),
].join('\n');

const noise = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><filter id="f"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .36  0 0 0 0 .22  0 0 0 .09 0"/></filter><rect width="100%" height="100%" filter="url(#f)"/></svg>',
)}")`;
const css = `${fonts}
*{box-sizing:border-box;margin:0;padding:0}
h1,.lead,.box,.concl{text-wrap:balance}
body{background:#777}
:root{--ink:#2e241b;--ink2:#5a4632;--line:#8a7050;--gold:#a8832f;--gold2:#c9a75c;--gold3:#e8d6a6;--heb:#6b4a14;
  --cell:#fcf8ee;--cell2:#f5ecd8;--head1:#efe2c2;--head2:#e0cd9f;--ok:#3e7d36;--okbg:#e7efd9;--no:#ad3a2c;--nobg:#f5e1da}
.slide{width:1376px;height:768px;position:relative;overflow:hidden;color:var(--ink);font-family:'Narrow','Heb',sans-serif;
  background:radial-gradient(ellipse at 50% 42%,rgba(255,253,246,.95),rgba(255,251,240,0) 62%),
    radial-gradient(ellipse at 50% 50%,transparent 55%,rgba(128,96,48,.22) 100%),${noise},#f2e8d2;
  --k:1;font-size:calc(27px * var(--k));line-height:1.24;margin-bottom:8px}
/* the frame: a gold double line with diamonds in the corners */
.frm{position:absolute;inset:12px;border:1.6px solid var(--gold2);border-radius:4px;pointer-events:none}
.frm::before{content:'';position:absolute;inset:5px;border:.8px solid var(--gold3);border-radius:2px}
.frm i{position:absolute;width:13px;height:13px;background:var(--gold2);transform:rotate(45deg);box-shadow:0 0 0 3px #f6eedb}
.frm i:nth-child(1){left:-7px;top:-7px}.frm i:nth-child(2){right:-7px;top:-7px}.frm i:nth-child(3){left:-7px;bottom:-7px}.frm i:nth-child(4){right:-7px;bottom:-7px}
.in{position:absolute;inset:30px 66px 52px;display:flex;flex-direction:column;align-items:stretch}
.corner{position:absolute;top:26px;right:34px;font-family:'HebTitle','Heb';font-weight:700;font-size:27px;color:var(--heb);
  background:linear-gradient(#fbf4e2,#efe0bb);border:1.5px solid var(--gold2);border-radius:20px;padding:1px 16px 3px;box-shadow:0 1px 3px rgba(90,60,20,.18)}
.copy{position:absolute;left:30px;bottom:20px;display:flex;align-items:center;gap:8px;font-family:'Serif';font-size:19px;color:var(--ink2)}
.copy img{width:34px;height:34px}
.he{font-family:'Heb','Serif',serif;unicode-bidi:isolate;font-size:1.04em;color:var(--heb)}
h1{font-family:'Serif',serif;font-weight:700;font-size:calc(45px * min(var(--k), 1.05));line-height:1.12;text-align:center;margin:4px 160px 0;color:#3a2a19}
h1 .he{font-family:'Heb';font-weight:600}
.orn{display:flex;align-items:center;justify-content:center;gap:12px;margin:10px auto 0;width:420px;color:var(--gold)}
.orn::before,.orn::after{content:'';flex:1;height:1.5px;background:linear-gradient(90deg,transparent,var(--gold2))}
.orn::after{background:linear-gradient(270deg,transparent,var(--gold2))}
.orn b{font-size:15px;line-height:1}
.lead{font-family:'Serif';text-align:center;font-size:calc(27px * min(var(--k), 1.1));margin:10px 50px 0;line-height:1.32;color:var(--ink2)}
.lead .he{color:var(--heb)}
.blocks{flex:1;display:flex;flex-direction:column;justify-content:center;gap:calc(18px * var(--k));padding-top:12px}
b{font-weight:700}
.cap{font-family:'Serif';font-weight:700;text-align:center;font-size:calc(29px * var(--k));margin-bottom:10px;color:#3a2a19}
.frame{border:1.5px solid var(--gold2);border-radius:12px;padding:calc(12px * var(--k)) calc(18px * var(--k));background:rgba(253,249,238,.75);box-shadow:0 3px 10px rgba(90,60,20,.10)}
/* tables */
.tbl{border-radius:12px;overflow:hidden;border:1.5px solid var(--line);box-shadow:0 4px 12px rgba(90,60,20,.13)}
table{width:100%;border-collapse:collapse;background:var(--cell)}
th,td{border:1px solid #c9b48e;padding:calc(9px * var(--k)) 16px;text-align:center;vertical-align:middle}
tr>*:first-child{border-left:0}tr>*:last-child{border-right:0}tr:first-child>*{border-top:0}tr:last-child>*{border-bottom:0}
th{background:linear-gradient(var(--head1),var(--head2));font-family:'Serif';font-weight:700;font-size:1.02em;color:#3a2a19;border-bottom:1.5px solid var(--line)}
tr:nth-child(even) td{background:var(--cell2)}
td:first-child{font-weight:700;color:#3a2a19}
.mk{font-weight:700;font-family:sans-serif}.mk.ok{color:var(--ok)}.mk.no{color:var(--no)}
.mk.big{display:grid;place-items:center;flex:0 0 auto;width:calc(56px * var(--k));height:calc(56px * var(--k));border-radius:50%;margin-left:auto;font-size:calc(32px * var(--k));line-height:1}
.mk.big.ok{background:var(--okbg);border:2px solid var(--ok)}.mk.big.no{background:var(--nobg);border:2px solid var(--no)}
/* cards */
.cards{display:grid;gap:16px}.cards.n2{grid-template-columns:1fr 1fr}.cards.n3{grid-template-columns:repeat(3,1fr)}.cards.n4{grid-template-columns:1fr 1fr}
.card{display:flex;align-items:center;gap:16px;border:1.5px solid var(--gold2);background:linear-gradient(160deg,#fffcf4,#f4ead3);border-radius:14px;padding:calc(14px * var(--k)) 18px;box-shadow:0 4px 12px rgba(90,60,20,.12);position:relative}
.card::before{content:'';position:absolute;left:0;top:14px;bottom:14px;width:4px;border-radius:0 4px 4px 0;background:var(--gold2)}
.ic,.sic{font-family:'Noto Color Emoji';font-size:calc(40px * var(--k));line-height:1;display:grid;place-items:center;flex:0 0 auto;
  width:calc(74px * var(--k));height:calc(74px * var(--k));border-radius:50%;background:radial-gradient(#fffaf0,#efe1c0);border:1.5px solid var(--gold3);box-shadow:inset 0 -2px 4px rgba(120,90,40,.12)}
.ch{font-family:'Serif';font-weight:700;margin-bottom:4px;color:#3a2a19;font-size:1.02em}
/* compare */
.compare{display:grid;grid-template-columns:1fr 2px 1fr;gap:30px;position:relative;padding-top:24px}
.compare.arrow::before{content:'';position:absolute;left:10px;right:22px;top:6px;height:5px;border-radius:3px;background:linear-gradient(90deg,#c25a44,#d9a64a 48%,#5a8bbd 52%,#3f8f62)}
.compare.arrow::after{content:'';position:absolute;right:6px;top:-1px;border:9.5px solid transparent;border-left:16px solid #3f8f62}
.vline{background:linear-gradient(transparent,var(--gold2),transparent)}
.side{background:rgba(253,249,238,.7);border:1.5px solid var(--gold3);border-radius:14px;padding:14px 20px;box-shadow:0 3px 10px rgba(90,60,20,.09)}
.side .sh{font-family:'Serif';font-weight:700;text-align:center;font-size:1.08em;margin:6px 0 8px;color:#3a2a19}
.sic{margin:0 auto 2px}
ul{padding-left:1.1em;list-style:none}li{margin:6px 0;position:relative}
li::before{content:'';position:absolute;left:-1em;top:.5em;width:8px;height:8px;background:var(--gold2);transform:rotate(45deg)}
/* flow */
.flow{display:flex;align-items:center;gap:10px;margin:9px 0}
.fl{font-family:'Serif';font-weight:700;font-size:1.1em;flex:0 0 110px;color:var(--heb)}
.step{flex:1;border:1.5px solid var(--line);border-radius:14px;background:linear-gradient(#fbf5e6,#eee1c3);padding:calc(10px * var(--k)) 14px;text-align:center;box-shadow:0 3px 8px rgba(90,60,20,.14)}
.step.res.ok{border-color:var(--ok);background:linear-gradient(#f1f6e8,var(--okbg))}.step.res.no{border-color:var(--no);background:linear-gradient(#fbefea,var(--nobg))}
.step.res.ok::before{content:'✔ ';color:var(--ok);font-weight:700}.step.res.no::before{content:'✘ ';color:var(--no);font-weight:700}
.arr{flex:0 0 auto;width:calc(36px * var(--k));height:calc(24px * var(--k))}
.arr svg{width:100%;height:100%;display:block}
/* tree */
.tree{display:flex;flex-direction:column;align-items:center;gap:34px;position:relative}
.troot{flex:none;min-width:320px;font-family:'Serif';font-weight:700;background:linear-gradient(#f6ead0,#e6d3a8);border-color:var(--gold)}
.tbr{display:grid;gap:28px;width:100%;position:relative}.tbr.n2{grid-template-columns:1fr 1fr}.tbr.n3{grid-template-columns:repeat(3,1fr)}
.tbr::before{content:'';position:absolute;top:-19px;left:25%;right:25%;height:2px;background:var(--gold)}
.tbr.n3::before{left:16.6%;right:16.6%}
.troot{position:relative}.troot::after{content:'';position:absolute;left:50%;top:100%;width:2px;height:17px;background:var(--gold)}
.tcol{display:flex;flex-direction:column;gap:30px;position:relative}
.tcol::before,.tits::before{content:'';position:absolute;left:50%;width:2px;background:var(--gold)}
.tcol::before{top:-19px;height:19px}.tits{display:flex;gap:16px;position:relative}.tits::before{top:-30px;height:30px}
.tq{flex:none;font-weight:700;font-family:'Serif'}
.tits .leaf{background:linear-gradient(#fffcf4,#f4ead3)}
/* box, conclusion, quote */
.box{text-align:center;font-size:1.02em}.bh{font-family:'Serif';font-weight:700;font-size:1.12em;margin-bottom:4px;color:var(--heb)}
.concl{position:relative;text-align:center;font-size:1.1em;padding:calc(20px * var(--k)) 50px calc(14px * var(--k));margin-top:10px;
  background:linear-gradient(#fbf3df,#f1e3bf);border:2px solid var(--gold);box-shadow:inset 0 0 0 4px #fbf3df,inset 0 0 0 5px var(--gold2),0 4px 12px rgba(90,60,20,.15)}
.concl .tag{position:absolute;top:-15px;left:50%;transform:translateX(-50%);background:var(--gold);color:#fffaf0;font-family:'Serif';font-weight:700;font-size:17px;letter-spacing:2px;padding:2px 16px;border-radius:12px;text-transform:uppercase}
.quote{text-align:center;padding:10px 40px}.qhe{font-size:calc(34px * var(--k));font-weight:600;line-height:1.5;color:var(--heb)}
.qru{font-family:'Serif';font-style:italic;font-size:1.06em;margin-top:6px}.ref{font-style:normal;color:var(--ink2)}
.terms{display:grid;grid-template-columns:1fr 1fr;gap:10px 16px}
.terms:has(.tm:only-child){grid-template-columns:1fr}
.tm{display:flex;align-items:center;gap:14px;border:1.5px solid var(--gold3);border-radius:12px;background:rgba(253,249,238,.8);padding:calc(8px * var(--k)) 16px}
.tmh{flex:0 0 auto;font-size:1.18em;font-weight:700;color:var(--heb);min-width:4.2em;text-align:center;border-left:0}
.tmd{border-left:2px solid var(--gold2);padding-left:14px}
/* title */
.title .in{justify-content:center;align-items:center;text-align:center;padding-bottom:20px}
.tseal{width:110px;height:110px}
.tbook{font-family:'Serif';font-size:26px;padding:6px 40px 0;line-height:1.35;color:var(--ink2)}
.tbook .he{font-size:27px}
h1.big{font-family:'Serif';font-weight:700;font-size:80px;margin:6px 0 0;letter-spacing:1px}
h1.big .he{font-family:'HebTitle';font-weight:700}
.title .sub{font-family:'Serif';font-style:italic;font-size:30px;margin:12px 60px 0;line-height:1.3;color:var(--ink2)}
.parts{display:grid;gap:20px 44px;margin-top:34px;grid-template-columns:1fr 1fr;width:960px}
.parts.n3{grid-template-columns:repeat(3,1fr);width:1100px}
.part{border:1.5px solid var(--gold2);border-radius:14px;background:linear-gradient(160deg,#fffcf4,#f2e6cc);padding:16px 14px;font-size:28px;line-height:1.3;box-shadow:0 4px 12px rgba(90,60,20,.12)}
.part .he{font-size:34px;font-weight:600}
.title h1.big.stitle{font-size:60px;line-height:1.15;margin:14px 80px 0}.stitle-he{font-size:32px;font-weight:600;margin-top:6px}
.part .num{display:inline-grid;place-items:center;width:34px;height:34px;border-radius:50%;background:var(--gold);color:#fffaf0;font-family:'Serif';font-weight:700;font-size:19px;margin-left:10px;vertical-align:4px}
${upright ? `/* ---- the book page: A4 upright */
.slide{width:1000px;height:1414px}
.in{inset:88px 52px 62px}
h1{margin:0 24px;font-size:calc(46px * min(var(--k), 1.1))}
.lead{margin:12px 16px 0}
.blocks{justify-content:space-evenly;gap:calc(22px * var(--k))}
.quote{padding:6px 10px}
.arr{flex:none}
.tits{flex-direction:column;gap:14px}.tits::before{height:calc(100% + 30px);z-index:-1}
.tree{isolation:isolate}
.cards.n4{grid-template-columns:1fr 1fr}
/* one under another — where the type comes out larger (the page tries both) */
.stack .cards{grid-template-columns:1fr}
.terms{grid-template-columns:1fr}
.stack .flow{flex-direction:column;align-items:stretch;gap:8px}
.stack .flow+.flow{margin-top:calc(20px * var(--k));padding-top:calc(20px * var(--k));border-top:2px dashed var(--gold2)}
.stack .flow .fl{flex:none;text-align:center}
.stack .flow .step{flex:none}
.stack .flow .arr{align-self:center;transform:rotate(90deg);margin:3px 0}
.title .in{padding-bottom:60px}
.title .orn{margin-top:26px}
.title .sub{margin:26px 20px 0;font-size:34px}
.title h1.big{margin:26px 0 0}
.tbook{font-size:30px}.tbook .he{font-size:32px}
.parts,.parts.n3{width:100%;grid-template-columns:1fr;gap:20px;margin-top:48px}
.part{padding:20px 18px;font-size:30px}.part .he{font-size:38px}
.pic{display:block;width:100%;border:1.5px solid var(--gold2);border-radius:10px;box-shadow:0 4px 12px rgba(90,60,20,.18)}
.slide:has(.pic) .in{inset:44px 44px 62px}
.ptext{font-family:'Serif','Heb',serif;line-height:1.36;justify-content:flex-start;padding:26px 24px 0;gap:calc(16px * var(--k))}
.ptext p{padding-left:1.1em;position:relative}
.ptext p::before{content:'';position:absolute;left:0;top:.52em;width:10px;height:10px;background:var(--gold2);transform:rotate(45deg)}
` : ''}`;

const slides = deck.slides;
const html = `<!doctype html><html lang="ru"><head><meta charset="utf-8"><style>${css}</style></head><body>${slides.map((s, i) => slideHtml(s, i + 1)).join('')}</body></html>`;
const cache = `${root}.cache/rambam-deck/${id}`;
mkdirSync(cache, { recursive: true });
writeFileSync(`${cache}/deck.html`, html);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: PW, height: PH }, deviceScaleFactor: SCALE });
await page.goto(`file://${cache}/deck.html`);
await page.evaluate(() => document.fonts.ready);
// too much text — smaller type, step by step
// (a string: tsx would add its helpers to a function passed to the page)
const shrunk: { n: number; k: number }[] = await page.evaluate(`(() => {
  const out = [];
  for (const s of document.querySelectorAll('.slide')) {
    const inner = s.querySelector('.in');
    const fit = () => {
      let k = ${upright ? 1.5 : 1.3};
      s.style.setProperty('--k', String(k));
      while ((inner.scrollHeight > inner.clientHeight + 1 || inner.scrollWidth > inner.clientWidth + 1) && k > 0.62) {
        k = Math.round((k - 0.03) * 100) / 100;
        s.style.setProperty('--k', String(k));
      }
      return k;
    };
    let k = fit();
    if (${upright}) {
      s.classList.add('stack');
      const st = fit();
      // a chain of three boxes and more in a row is too narrow to read — it goes down the page, even in a little smaller type
      const long = [...s.querySelectorAll('.flow')].some((f) => f.querySelectorAll('.step').length > 2);
      if (st < k + (long ? -0.2 : 0.02)) { s.classList.remove('stack'); k = fit(); } else k = st;
    }
    if (k < 1) out.push({ n: Number(s.dataset.n), k });
  }
  return out;
})()`);
const outDir = `${root}rambam-slides/${sofer ? `sofer-${id}` : sicha ? `sicha-${id}` : id}`;
mkdirSync(outDir, { recursive: true });
const pngs: string[] = [];
for (let i = 0; i < slides.length; i++) {
  if (only && only !== i + 1) continue;
  const p = `${cache}/${String(i + 1).padStart(2, '0')}.png`;
  await page.locator('.slide').nth(i).screenshot({ path: p });
  pngs.push(p);
}
await browser.close();
const conv = spawnSync(
  'python3',
  ['-I', '-c', 'import sys;from PIL import Image\nfor p,o in zip(sys.argv[1::2],sys.argv[2::2]): Image.open(p).convert("RGB").save(o,"WEBP",quality=80,method=4)', ...pngs.flatMap((p) => [p, `${outDir}/${imgName(Number(p.split('/').pop()!.slice(0, 2)) - 1)}`])],
  { stdio: 'inherit' },
);
if (conv.status) process.exit(conv.status);

if (pics.length) {
  // hl, title and text stay as they were written by hand — only the image and its size change
  const old = JSON.parse(readFileSync(picJson, 'utf8'));
  old.slides = old.slides.map((x: object, i: number) => ({ ...x, img: imgName(i), w: PW, h: PH }));
  writeFileSync(picJson, `${JSON.stringify(old, null, 1)}\n`);
  for (const { n, k } of shrunk) console.log(`  slide ${n}: type ${Math.round(k * 100)} %`);
  console.log(`${id}: ${pngs.length} pictures on book pages`);
  process.exit(0);
}
const jsonDir = sofer ? `${root}public/sofer/slides/${id}` : sicha ? `${root}public/sichot/${id}` : `${root}public/rambam/slides/${id}`;
mkdirSync(jsonDir, { recursive: true });
const json = {
  slides: slides.map((s, i) => ({
    img: imgName(i),
    w: PW,
    h: PH,
    hl: s.kind ? null : s.hl ? [s.hl[0], s.hl[1] ?? s.hl[0]] : null,
    title: s.kind === 'title' ? `${sicha ? (deck.title?.ru ?? '') : `Глава ${chapter}`}. ${plain(s.subtitle ?? '').replace(/\.$/, '')}` : plain(s.title ?? ''),
    text: slideText(s),
  })),
};
writeFileSync(`${jsonDir}/slides.json`, `${JSON.stringify(json, null, 1)}\n`);
for (const { n, k } of shrunk) console.log(`  slide ${n}: type ${Math.round(k * 100)} %${k <= 0.62 ? ' — still too long, shorten it' : ''}`);
console.log(`${id}: ${pngs.length} slides → ${outDir.replace(root, '')}, slides.json${png ? `, png — ${cache.replace(root, '')}` : ''}`);
