/**
 * «Мишне Тора — глава в день»: the slides of a chapter drawn by the project (instead of a Gemini Notebook presentation).
 *
 *   npx tsx scripts/rambam-make-slides.ts <id> [--only N] [--png]
 *
 * <id> — the chapter (ritual-slaughter-1). Input — src/rambam/decks/<id>.json, the content of the slides, written by hand
 * (by Claude from the PDF the owner sends, see the format below). Output — rambam-slides/<id>/NN.webp (1376 × 768, as the
 * Gemini slides; rambam-slides.yml puts them in R2) and public/rambam/slides/<id>/slides.json (hl, title, text — no
 * marking by hand). --only N — only slide N; --png — also NN.png in the scratch folder `.cache/rambam-deck/` to look at.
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
 *   {"conclusion": "…"}                                                  the ornamental frame at the bottom
 * Text: **bold**, *italic*; Hebrew runs (with niqqud) are set right to left in Noto Serif Hebrew by themselves.
 * The type fits the slide: little text — up to 130 %, too much — down to 62 % (the script says so: then shorten).
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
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
const deckFile = `${root}src/rambam/decks/${id}.json`;
if (!existsSync(deckFile)) {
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
};
type Slide = { kind?: 'title' | 'summary'; hl?: [number, number] | number[]; title?: string; subtitle?: string; lead?: string; parts?: { he: string; ru: string }[]; blocks?: Block[]; text?: string };
type Deck = { book: { he: string; ru: string }; slides: Slide[] };
const deck: Deck = JSON.parse(readFileSync(deckFile, 'utf8'));
const chapter = Number(id.match(/-(\d+)$/)?.[1] ?? 0);

// ---- text
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const HE = /[א-ת][֑-ׇא-ת׳״"'׳״־\-]*(?:[ ]+[א-ת][֑-ׇא-ת׳״"'׳״־\-]*)*/g;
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
const label = (hl?: number[]) => (hl ? `הלכה ${hl[0] === hl[1] || hl.length === 1 ? heNum(hl[0]) : `${heNum(hl[0])}-${heNum(hl[1])}`}` : '');

// ---- blocks
const mark = (ok?: boolean) => (ok === undefined ? '' : `<span class="mk big ${ok ? 'ok' : 'no'}">${ok ? '✔' : '✘'}</span>`);
const cap = (c?: string) => (c ? `<div class="cap">${rich(c)}</div>` : '');
function block(b: Block): string {
  if (b.table) {
    const t = b.table;
    return `<div class="frame">${cap(t.caption)}<table>${t.head ? `<tr>${t.head.map((h) => `<th>${rich(h)}</th>`).join('')}</tr>` : ''}${t.rows
      .map((r) => `<tr>${r.map((c) => `<td>${rich(c)}</td>`).join('')}</tr>`)
      .join('')}</table></div>`;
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
          `<div class="flow">${r.label ? `<div class="fl">${rich(r.label)}</div>` : ''}${r.steps.map((s) => `<div class="step">${rich(s)}</div>`).join('<div class="arr">➔</div>')}${
            r.result ? `<div class="arr">➔</div><div class="step res${r.ok === true ? ' ok' : r.ok === false ? ' no' : ''}">${rich(r.result)}</div>` : ''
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
  if (b.conclusion) return `<div class="frame concl">${rich(b.conclusion)}</div>`;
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
function slideHtml(s: Slide, n: number) {
  const corner = s.kind === 'title' ? `פרק ${geresh(chapter)}` : label(s.hl);
  let body: string;
  if (s.kind === 'title')
    body = `<div class="tbook"><div class="he" dir="rtl">${esc(deck.book.he)}</div><div>(${esc(deck.book.ru)})</div></div>
      <h1 class="big">Глава ${chapter} <span class="he" dir="rtl">(פרק ${geresh(chapter)})</span></h1>
      <div class="sub">${rich(s.subtitle)}</div>
      <div class="parts n${s.parts?.length ?? 0}">${(s.parts ?? []).map((p, i) => `<div class="part"><div class="he" dir="rtl">${i + 1}. ${esc(p.he)}</div><div>(${rich(p.ru)})</div></div>`).join('')}</div>`;
  else
    body = `<h1>${rich(s.title)}</h1>${s.lead ? `<div class="lead">${rich(s.lead)}</div>` : ''}<div class="blocks">${(s.blocks ?? []).map(block).join('')}</div>`;
  return `<section class="slide${s.kind ? ` ${s.kind}` : ''}" data-n="${n}"><div class="corner he" dir="rtl">${corner}</div><div class="in">${body}</div><div class="copy">© niflaot.app ${year}</div></section>`;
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
body{background:#888}
:root{--ink:#33281e;--line:#4a3b2c;--soft:#b8a785;--paper:#f4eddd;--cell:#f7f1e3;--cell2:#efe6d2;--head:#e4d7bb;--ok:#3f8f3a;--no:#c43b2e}
.slide{width:1376px;height:768px;position:relative;overflow:hidden;color:var(--ink);font-family:'Narrow','Heb',sans-serif;
  background:radial-gradient(ellipse at 50% 45%,rgba(255,252,243,.85),rgba(255,252,243,0) 70%),radial-gradient(ellipse at 50% 50%,transparent 60%,rgba(120,95,55,.16)),${noise},var(--paper);
  --k:1;font-size:calc(27px * var(--k));line-height:1.22;margin-bottom:8px}
.in{position:absolute;inset:26px 64px 46px;display:flex;flex-direction:column;align-items:stretch}
.corner{position:absolute;top:16px;right:26px;font-family:'HebTitle','Heb';font-weight:700;font-size:31px;letter-spacing:.5px}
.copy{position:absolute;left:24px;bottom:12px;font-family:'Serif';font-size:21px;color:#2c241b}
.he{font-family:'Heb','Serif',serif;unicode-bidi:isolate;font-size:1.04em}
h1{font-family:'Serif',serif;font-weight:400;font-size:calc(48px * min(var(--k), 1.05));line-height:1.12;text-align:center;margin:6px 150px 0}
h1 .he{font-family:'Heb';font-weight:600}
.lead{font-family:'Serif';text-align:center;font-size:calc(28px * min(var(--k), 1.1));margin:14px 40px 0;line-height:1.3}
.blocks{flex:1;display:flex;flex-direction:column;justify-content:center;gap:calc(18px * var(--k));padding-top:14px}
b{font-weight:700}
.cap{font-family:'Serif';text-align:center;font-size:calc(31px * var(--k));margin-bottom:8px}
.frame{border:2px solid var(--soft);border-radius:7px;padding:calc(12px * var(--k)) calc(18px * var(--k));
  box-shadow:inset 0 0 0 5px var(--paper),inset 0 0 0 6.5px var(--soft);background:rgba(250,245,234,.55)}
table{width:100%;border-collapse:collapse;background:var(--cell)}
th,td{border:2px solid var(--line);padding:calc(9px * var(--k)) 14px;text-align:center;vertical-align:middle}
th{background:var(--head);font-family:'Serif';font-weight:400;font-size:1.08em}
tr:nth-child(odd) td{background:var(--cell2)}
td:first-child{font-weight:400}
.mk{font-weight:700}.mk.ok{color:var(--ok)}.mk.no{color:var(--no)}
.mk.big{font-size:calc(60px * var(--k));line-height:1;margin-left:auto;padding-left:14px;font-family:sans-serif}
.cards{display:grid;gap:14px}.cards.n2{grid-template-columns:1fr 1fr}.cards.n3{grid-template-columns:repeat(3,1fr)}.cards.n4{grid-template-columns:1fr 1fr}
.card{display:flex;align-items:center;gap:16px;border:2px solid var(--line);background:var(--cell);border-radius:6px;padding:calc(12px * var(--k)) 18px}
.card:nth-child(4n+2),.card:nth-child(4n+3){background:var(--cell2)}
.ic,.sic{font-family:'Noto Color Emoji';font-size:calc(52px * var(--k));line-height:1}
.ch{font-weight:700;margin-bottom:3px}
.compare{display:grid;grid-template-columns:1fr 4px 1fr;gap:34px;position:relative;padding-top:24px}
.compare.arrow::before{content:'';position:absolute;left:10px;right:10px;top:4px;height:5px;border-radius:3px;background:linear-gradient(90deg,#c9503f,#e0a040 48%,#5b8ec4 52%,#3f9a6a)}
.compare.arrow::after{content:'➔';position:absolute;right:-6px;top:-14px;font-size:38px;color:#3f9a6a}
.vline{background:#8a8f95;border-radius:2px}
.side{text-align:left}.side .sh{font-weight:700;text-align:center;font-size:1.06em;margin:4px 0 8px}
.sic{text-align:center;margin-bottom:4px}
ul{padding-left:1.1em}li{margin:4px 0}
.flow{display:flex;align-items:center;gap:12px;margin:8px 0}
.fl{font-family:'Serif';font-size:1.2em;flex:0 0 110px}
.step{flex:1;border:2px solid var(--line);border-radius:12px;background:#e8ddc5;padding:calc(10px * var(--k)) 14px;text-align:center;box-shadow:0 2px 3px rgba(60,40,20,.18)}
.step.res.ok{border-color:var(--ok);background:#e3ecd7}.step.res.no{border-color:var(--no);background:#f1dcd3}
.arr{font-size:calc(34px * var(--k));flex:0 0 auto}
.tree{display:flex;flex-direction:column;align-items:center;gap:30px;position:relative}
.troot{flex:0 0 auto;min-width:300px;border-radius:2px;background:var(--cell)}
.tbr{display:grid;gap:26px;width:100%}.tbr.n2{grid-template-columns:1fr 1fr}.tbr.n3{grid-template-columns:repeat(3,1fr)}
.tcol{display:flex;flex-direction:column;gap:28px;position:relative}
.tcol::before{content:'⬇';position:absolute;top:-33px;left:50%;transform:translateX(-50%);font-size:28px;line-height:1}
.tits::before{content:'⬇';position:absolute;margin-top:-31px;left:50%;transform:translateX(-50%);font-size:28px;line-height:1}
.tq,.troot{flex:none}.tits{position:relative}
.tq{border-radius:2px;background:var(--cell)}
.tits{display:flex;gap:16px}.tits .leaf{border-radius:2px;background:var(--cell);text-align:center}
.box{text-align:center;font-size:1.04em}.bh{font-family:'Serif';font-size:1.16em;margin-bottom:4px}
.concl{text-align:center;font-size:1.14em;padding:calc(16px * var(--k)) 40px}
.quote{text-align:center}.qhe{font-size:calc(34px * var(--k));font-weight:600;line-height:1.5}.qru{font-family:'Serif';font-style:italic;font-size:1.06em;margin-top:6px}
.ref{font-style:normal}
.title .in{justify-content:flex-start;align-items:center;text-align:center}
.tbook{font-family:'Serif';font-size:29px;border-bottom:1.5px solid #8c7d64;padding:24px 40px 8px;line-height:1.35}
.tbook .he{font-size:28px}
h1.big{font-family:'Serif';font-weight:700;font-size:84px;margin-top:22px;letter-spacing:1px}
h1.big .he{font-family:'HebTitle';font-weight:700}
.title .sub{font-family:'Narrow';font-size:34px;margin:10px 60px 0;line-height:1.3}
.parts{display:grid;gap:30px 120px;margin-top:56px;grid-template-columns:1fr 1fr;width:880px}
.parts.n3{grid-template-columns:repeat(3,1fr);gap:22px;width:1100px}
.part{border:1.5px solid #8c7d64;background:#efe8d7;padding:20px 12px;font-size:28px;line-height:1.3}
.part .he{font-size:33px}
`;

const slides = deck.slides;
const html = `<!doctype html><html lang="ru"><head><meta charset="utf-8"><style>${css}</style></head><body>${slides.map((s, i) => slideHtml(s, i + 1)).join('')}</body></html>`;
const cache = `${root}.cache/rambam-deck/${id}`;
mkdirSync(cache, { recursive: true });
writeFileSync(`${cache}/deck.html`, html);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1376, height: 768 }, deviceScaleFactor: 1 });
await page.goto(`file://${cache}/deck.html`);
await page.evaluate(() => document.fonts.ready);
// too much text — smaller type, step by step
// (a string: tsx would add its helpers to a function passed to the page)
const shrunk: { n: number; k: number }[] = await page.evaluate(`(() => {
  const out = [];
  for (const s of document.querySelectorAll('.slide')) {
    const inner = s.querySelector('.in');
    let k = 1.3;
    s.style.setProperty('--k', String(k));
    while ((inner.scrollHeight > inner.clientHeight + 1 || inner.scrollWidth > inner.clientWidth + 1) && k > 0.62) {
      k = Math.round((k - 0.03) * 100) / 100;
      s.style.setProperty('--k', String(k));
    }
    if (k < 1) out.push({ n: Number(s.dataset.n), k });
  }
  return out;
})()`);
const outDir = `${root}rambam-slides/${id}`;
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
  ['-I', '-c', 'import sys;from PIL import Image\nfor p,o in zip(sys.argv[1::2],sys.argv[2::2]): Image.open(p).convert("RGB").save(o,"WEBP",quality=80,method=6)', ...pngs.flatMap((p) => [p, `${outDir}/${p.split('/').pop()!.replace('.png', '.webp')}`])],
  { stdio: 'inherit' },
);
if (conv.status) process.exit(conv.status);

const jsonDir = `${root}public/rambam/slides/${id}`;
mkdirSync(jsonDir, { recursive: true });
const json = {
  slides: slides.map((s, i) => ({
    img: `${String(i + 1).padStart(2, '0')}.webp`,
    w: 1376,
    h: 768,
    hl: s.kind ? null : s.hl ? [s.hl[0], s.hl[1] ?? s.hl[0]] : null,
    title: s.kind === 'title' ? `Глава ${chapter}. ${plain(s.subtitle ?? '').replace(/\.$/, '')}` : plain(s.title ?? ''),
    text: slideText(s),
  })),
};
writeFileSync(`${jsonDir}/slides.json`, `${JSON.stringify(json, null, 1)}\n`);
for (const { n, k } of shrunk) console.log(`  slide ${n}: type ${Math.round(k * 100)} %${k <= 0.62 ? ' — still too long, shorten it' : ''}`);
console.log(`${id}: ${pngs.length} slides → ${outDir.replace(root, '')}, slides.json${png ? `, png — ${cache.replace(root, '')}` : ''}`);
