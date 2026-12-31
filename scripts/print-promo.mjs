/**
 * Флаер и плакат проекта для типографии → print/*.pdf (31.12.2026).
 *   node scripts/print-promo.mjs
 * Плакат A3 и флаер A5 (2 стороны) — с вылетом 3 мм (TrimBox ставит scripts/print-promo-boxes.py);
 * «для дома» — A4, два флаера рядом, без вылета. Загадка плаката — из урока «Ваеце» (סלם = סיני = 130, проверено кодом урока).
 * Стихов Торы и Имён на листах нет нарочно: рекламу выбрасывают.
 */
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { writeFileSync, rmSync } from 'node:fs';
import path from 'node:path';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const qrcode = require('qrcode-generator');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const u = (p) => pathToFileURL(path.join(root, p)).href;

const RIDDLE_URL = 'https://niflaot.app/?ref=qr#/baal-haturim-vayetze/r/2';
const HOME_URL = 'https://niflaot.app/?ref=qr';
const VAL = { ס: 60, ל: 30, ם: 40, י: 10, נ: 50 };
const sum = (w) => [...w].reduce((s, c) => s + VAL[c], 0);
if (sum('סלם') !== 130 || sum('סיני') !== 130) throw new Error('gematria');

function qr(url) {
  const q = qrcode(0, 'M'); q.addData(url); q.make();
  const n = q.getModuleCount(); let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c + 4} ${r + 4}h1v1h-1z`;
  return `<svg class="qr" viewBox="0 0 ${n + 8} ${n + 8}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#141A33"/></svg>`;
}
const fonts = ['cormorant-garamond/600.css', 'cormorant-garamond/700.css', 'manrope/500.css', 'manrope/600.css', 'manrope/800.css', 'frank-ruhl-libre/700.css']
  .map((f) => `<link rel="stylesheet" href="${u('node_modules/@fontsource/' + f)}">`).join('');
const css = `*{box-sizing:border-box;margin:0;padding:0}html{background:${'#141A33'}}body{font-family:Manrope;color:#141A33;-webkit-print-color-adjust:exact;print-color-adjust:exact}
h1,h2{font-family:"Cormorant Garamond";font-weight:700;line-height:1;text-wrap:balance}.he{font-family:"Frank Ruhl Libre";font-weight:700}
.pg{position:relative;overflow:hidden;break-after:page}.pg:last-child{break-after:auto}.qr{display:block}.abs{position:absolute}`;

/* лестница и гора — единицы SVG = мм */
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const stars = Array.from({ length: 150 }, () => `<circle cx="${(rnd() * 303).toFixed(1)}" cy="${(rnd() * 300).toFixed(1)}" r="${(0.15 + rnd() * 0.4).toFixed(2)}" fill="#F3DFA8" opacity="${(0.25 + rnd() * 0.6).toFixed(2)}"/>`).join('');
const T = (x, y, s, t, f, extra = '') => `<text x="${x}" y="${y}" font-size="${s}" fill="${f}" ${extra}>${t}</text>`;
const HE = 'font-family="Frank Ruhl Libre" font-weight="700" text-anchor="middle"';
const NUM = 'font-family="Manrope" font-weight="600"';
function art() {
  const G = '#D8B565'; let s = '';
  // лестница: рейки сходятся кверху, между перекладинами — буквы
  const rail = (y) => { const k = (y - 118) / (316 - 118); return [70 - (21 + 8 * k), 70 + (21 + 8 * k)]; };
  const [a0, b0] = rail(117), [a1, b1] = rail(322);
  s += `<g stroke="${G}" stroke-linecap="round" fill="none"><path stroke-width="4.6" d="M${a0} 117L${a1} 322M${b0} 117L${b1} 322"/>`;
  for (const y of [126, 184, 242, 300]) { const [a, b] = rail(y); s += `<path stroke-width="3.6" d="M${a} ${y}H${b}"/>`; }
  s += '</g>';
  [['ס', 60, 172], ['ל', 30, 232], ['ם', 40, 288]].forEach(([c, n, y]) => { s += T(70, y, 52, c, '#FFF6DF', HE) + T(rail(y)[1] + 8, y - 8, 15, n, G, NUM); });
  // гора
  s += `<path d="M203 116L211 120 222 138 232 146 243 168 256 180 268 206 284 226 303 262V326H108L124 296 136 280 148 246 162 226 170 196 182 176 188 148 196 134Z" fill="#33407A"/>`;
  s += `<path d="M211 120L222 138 232 146 243 168 256 180 268 206 284 226 303 262V326H262L250 292 256 262 240 236 243 206 230 184 230 160 217 144Z" fill="#26305F"/>`;
  [['ס', 60, 168], ['י', 10, 206], ['נ', 50, 252], ['י', 10, 292]].forEach(([c, n, y], i) => { s += T(202, y, 44, c, '#FFF6DF', HE) + T(221, y - 7, 15, n, G, NUM); });
  const cap = (x, t) => T(x, 314, 7.4, t, '#F3DFA8', 'font-family="Manrope" font-weight="600" text-anchor="middle"');
  return s + cap(70, 'лестница') + cap(205, 'Синай');
}
const poster = `<div class="pg" style="width:303mm;height:426mm;background:#141A33;color:#FFF6DF">
<svg class="abs" style="inset:0" width="303mm" height="426mm" viewBox="0 0 303 426"><defs><radialGradient id="g" cx=".5" cy=".95" r=".8"><stop offset="0" stop-color="#3A4685"/><stop offset="1" stop-color="#141A33"/></radialGradient></defs>
<rect width="303" height="330" fill="url(#g)"/>${stars}${art()}</svg>
<h1 class="abs" style="left:21mm;right:21mm;top:18mm;font-size:30.5mm;line-height:.92;white-space:nowrap">Что общего<br>у лестницы Яакова<br>и горы Синай?</h1>
<div class="abs" style="left:0;right:0;bottom:0;height:104mm;background:#FBF7EF;color:#141A33;padding:11mm 21mm 0;display:flex;gap:13mm">
 <div style="flex:1"><p style="font-size:8.4mm;font-weight:800;line-height:1.25">Сложите числа у букв.<br>Потом спросите: почему?</p>
 <div style="display:flex;gap:7mm;align-items:center;margin-top:8mm"><img src="${u('scripts/assets/niflaot-logo.webp')}" style="width:43mm">
 <div><h2 style="font-size:17mm">Нифлаот</h2><p style="font-size:5.7mm;line-height:1.42;font-weight:500;margin-top:2.5mm">Академия Торы, где ответ находят сами.<br>Больше 15 игр на экране, Memo и листы<br>к шабатнему столу на бумаге. Бесплатно.</p></div></div></div>
 <div style="width:62mm;text-align:center">${qr(RIDDLE_URL)}<p style="font-size:5.6mm;font-weight:600;margin-top:1.5mm;line-height:1.25">Разгадка в уроке</p><p style="font-size:8mm;font-weight:800">niflaot.app</p></div>
</div></div>`;

const card = (n) => `<i style="background:url(${u(`src/lessons/26-baal-haturim-shemot/memo/color/${n}.webp`)}) center 50%/100% auto"></i>`;
const front = `<div class="face" style="background:#141A33;color:#FFF6DF">
<img class="abs" style="left:-66mm;top:-12mm;width:224mm;height:126mm" src="${u('src/lessons/04-shalosh-shaot/art/hero.webp')}">
<div class="abs" style="left:0;top:84mm;width:154mm;height:31mm;background:linear-gradient(#141A3300,#141A33 94%)"></div>
<div class="abs" style="left:14mm;right:14mm;top:115mm"><h1 style="font-size:18.5mm;line-height:.92;white-space:nowrap">Тора, в&nbsp;которую<br>играют</h1>
<p style="font-size:5mm;line-height:1.42;font-weight:500;margin-top:5mm">Загадки, игры и иврит на экране.<br>Memo и вопросы для семьи — за столом.</p></div>
<div class="abs" style="left:14mm;right:14mm;bottom:12mm;display:flex;align-items:center;gap:5mm"><img src="${u('scripts/assets/niflaot-logo.webp')}" style="width:27mm"><div><b style="font:700 9.5mm/1 'Cormorant Garamond'">Нифлаот</b><p style="font-size:4mm;font-weight:500;margin-top:1mm">Академия Торы от 8 до 120</p></div><b style="margin-left:auto;font-size:5.6mm;font-weight:800;color:#D8B565">niflaot.app</b></div></div>`;
const back = `<div class="face" style="background:#FBF7EF">
<div class="abs" style="left:14mm;right:14mm;top:14mm"><h2 style="font-size:11.5mm">Играйте на экране</h2>
<ul><li><b>Zip</b> — собрать стих Торы одной линией</li><li><b>Слово дня</b> и <b>Четвёрки</b> — иврит Танаха</li><li><b>Тающий стих</b> и <b>Цепочка</b> — выучить наизусть</li><li><b>Правда или ложь</b> — вдвоём или с друзьями</li><li><b>Викторина</b> — для класса и общины, до 60 человек</li></ul>
<h2 style="font-size:11.5mm;margin-top:8.5mm">Печатайте к Шабату</h2>
<div class="cards">${['02', '08', '09', '04'].map(card).join('')}</div>
<ul style="margin-top:4mm"><li><b>Memo</b> по недельной главе: вырезать и искать пары</li><li><b>К шабатнему столу</b>: беседа Ребе, гематрии, вопросы</li><li><b>Четвёрки</b>: 72 карты о еврейских книгах</li></ul></div>
<div class="abs" style="left:0;right:0;bottom:0;height:56mm;background:#141A33;color:#FFF6DF;padding:9mm 14mm 0;display:flex;gap:7mm"><div style="width:37mm">${qr(HOME_URL)}</div>
<div><h2 style="font-size:8.6mm;white-space:nowrap">Начните с одной загадки</h2><p style="font-size:4.1mm;line-height:1.45;font-weight:500;margin-top:3mm">Наведите камеру телефона на код.<br>Бесплатно и без рекламы.<br>Иврит знать не обязательно.</p><b style="display:block;margin-top:2mm;font-size:5mm;color:#D8B565">niflaot.app</b></div></div></div>`;
const fcss = `.face{position:relative;overflow:hidden;width:154mm;height:216mm}ul{list-style:none;margin-top:3.5mm;font-size:4.15mm;line-height:1.35;font-weight:500}li{margin-top:1.7mm}li b{font-weight:800}
.cards{display:flex;gap:4mm;margin-top:4mm}.cards i{flex:1;aspect-ratio:1;border-radius:3mm}`;
// два флаера на A4 (альбомный): каждый 148,5 × 210, вылет срезан
const two = (f) => `<div class="pg" style="width:297mm;height:210mm;display:flex">${`<div style="width:148.5mm;height:210mm;overflow:hidden;position:relative"><div style="position:absolute;left:-2.75mm;top:-3mm">${f}</div></div>`.repeat(2)}</div>`;

const b = await chromium.launch(); const p = await b.newPage();
async function pdf(name, w, h, body, extra = '') {
  const f = path.join(root, 'print', '.tmp.html');
  writeFileSync(f, `<!doctype html><html lang="ru"><meta charset="utf-8"><title>Нифлаот</title>${fonts}<style>@page{size:${w}mm ${h}mm;margin:0}${css}${extra}</style>${body}`);
  await p.goto(pathToFileURL(f).href); await p.evaluate(() => document.fonts.ready);
  await p.pdf({ path: path.join(root, 'print', name), width: `${w}mm`, height: `${h}mm`, printBackground: true });
  rmSync(f);
}
await pdf('niflaot-plakat-A3.pdf', 303, 426, poster);
await pdf('niflaot-flyer-A5.pdf', 154, 216, `<div class="pg">${front}</div><div class="pg">${back}</div>`, fcss);
await pdf('niflaot-flyer-doma-A4.pdf', 297, 210, two(front) + two(back), fcss);
await b.close();
