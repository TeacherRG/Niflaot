/**
 * «Отправить» в «Святом чтении» (владелец, 02.12.2026: «отправить Теилим не просто ссылку, а то, что в окне, — например набор личных Теилим;
 * человек выставил настройки — язык, иврит, транслит; в виде документа или картинки, именно в таком виде, с заголовком „Теилим“ и подписью
 * © niflaot.app»). Текст рисуется на canvas так, как он настроен на странице: только иврит; транслит и / или пословный перевод над словом;
 * направление строк; что крупнее. Страницы — пропорция A4; из них — картинки PNG или один PDF (JPEG внутри, без библиотек).
 */
import { track } from './analytics';

export interface ShareWord {
  he?: string;
  tr?: string;
  gl?: string;
}
export interface ShareVerse {
  n: string;
  words: ShareWord[];
}
export interface ShareBlock {
  heading: string;
  headingHe: string;
  /** «Мои главы»: для кого */
  forName?: string;
  verses: ShareVerse[];
}
export interface ShareDoc {
  title: string;
  titleHe: string;
  subtitle: string;
  blocks: ShareBlock[];
  /** как на странице: строки справа налево (иврит) или слева направо (транслит / перевод) */
  dir: 'rtl' | 'ltr';
  /** «что крупнее» — иврит */
  heBig: boolean;
  /** подпись внизу каждой страницы */
  footer: string;
  /** прямая ссылка на этот текст — строкой внизу страницы, в PDF ещё и нажимается */
  link?: string;
}

const W = 1080;
const H = Math.round(W * Math.SQRT2);
const M = 72;
const CW = W - 2 * M;
const PAPER = '#FBF8F1';
const INK = '#141A33';
const MUTED = '#6B7189';
const GOLD = '#A47C2F';
const TCHELET = '#2B4C7E';
const F = {
  display: '"Cormorant Garamond", Georgia, serif',
  he: '"Noto Serif Hebrew", "Frank Ruhl Libre", "Times New Roman", serif',
  body: 'Manrope, system-ui, sans-serif',
};

interface Piece {
  text: string;
  font: string;
  color: string;
  rtl: boolean;
  h: number;
}
interface Box {
  w: number;
  h: number;
  lines: Piece[][];
}
type Item = { kind: 'head'; text: string; he: string } | { kind: 'for'; text: string } | { kind: 'line'; boxes: Box[]; h: number; gap: number };

function wrapWords(ctx: CanvasRenderingContext2D, text: string, max: number): string[] {
  const out: string[] = [];
  let line = '';
  for (const w of text.split(' ')) {
    const t = line ? `${line} ${w}` : w;
    if (line && ctx.measureText(t).width > max) {
      out.push(line);
      line = w;
    } else line = t;
  }
  if (line) out.push(line);
  return out;
}

/** слово — столбик: транслит, перевод, иврит (что есть); иврит один — просто слово */
function wordBox(ctx: CanvasRenderingContext2D, w: ShareWord, heBig: boolean): Box {
  const stacked = [w.tr, w.gl].some((x) => x !== undefined);
  const sizes = !stacked ? { he: 40, tr: 0, gl: 0 } : heBig ? { he: 36, tr: 22, gl: 21 } : { he: 25, tr: 30, gl: w.tr !== undefined ? 22 : 27 };
  const parts: Piece[][] = [];
  if (w.tr !== undefined) parts.push([{ text: w.tr, font: `600 ${sizes.tr}px ${F.body}`, color: INK, rtl: false, h: sizes.tr * 1.35 }]);
  if (w.gl !== undefined) {
    const font = `500 ${sizes.gl}px ${F.body}`;
    ctx.font = font;
    parts.push(wrapWords(ctx, w.gl || ' ', 230).map((t) => ({ text: t, font, color: TCHELET, rtl: false, h: sizes.gl * 1.3 })));
  }
  if (w.he !== undefined) parts.push([{ text: w.he, font: `${stacked && !heBig ? 500 : 600} ${sizes.he}px ${F.he}`, color: stacked && !heBig ? MUTED : INK, rtl: true, h: sizes.he * 1.55 }]);
  let width = 0;
  let height = 0;
  const lines = parts.flat().map((p) => {
    ctx.font = p.font;
    width = Math.max(width, ctx.measureText(p.text).width);
    height += p.h;
    return [p];
  });
  return { w: Math.ceil(width), h: Math.ceil(height), lines };
}

function numBox(ctx: CanvasRenderingContext2D, n: string, stacked: boolean): Box {
  const font = `700 ${stacked ? 22 : 26}px ${F.body}`;
  ctx.font = font;
  return { w: Math.ceil(ctx.measureText(n).width), h: stacked ? 30 : 60, lines: [[{ text: n, font, color: GOLD, rtl: false, h: 30 }]] };
}

function layout(ctx: CanvasRenderingContext2D, d: ShareDoc): Item[] {
  const items: Item[] = [];
  for (const b of d.blocks) {
    items.push({ kind: 'head', text: b.heading, he: b.headingHe });
    if (b.forName) items.push({ kind: 'for', text: b.forName });
    for (const v of b.verses) {
      const stacked = v.words.some((w) => w.tr !== undefined || w.gl !== undefined);
      const gap = stacked ? 16 : 14;
      const boxes = [numBox(ctx, v.n, stacked), ...v.words.map((w) => wordBox(ctx, w, d.heBig))];
      let line: Box[] = [];
      let used = 0;
      const flush = () => {
        if (line.length) items.push({ kind: 'line', boxes: line, h: Math.max(...line.map((x) => x.h)) + (stacked ? 14 : 4), gap });
        line = [];
        used = 0;
      };
      for (const x of boxes) {
        const need = (line.length ? gap : 0) + x.w;
        if (line.length && used + need > CW) flush();
        line.push(x);
        used += (line.length > 1 ? gap : 0) + x.w;
      }
      flush();
      const last = items[items.length - 1];
      if (last.kind === 'line') last.h += stacked ? 10 : 8;
    }
  }
  return items;
}

const itemH = (it: Item) => (it.kind === 'head' ? 86 : it.kind === 'for' ? 44 : it.h);

function drawText(ctx: CanvasRenderingContext2D, p: Piece, cx: number, baseline: number) {
  ctx.font = p.font;
  ctx.fillStyle = p.color;
  ctx.direction = p.rtl ? 'rtl' : 'ltr';
  ctx.textAlign = 'center';
  ctx.fillText(p.text, cx, baseline);
}

/** страницы, как на экране: заголовок «Теґилим», подпись © niflaot.app */
export async function renderSharePages(d: ShareDoc, pageLabel: (n: number, of: number) => string): Promise<HTMLCanvasElement[]> {
  await Promise.all(
    [`600 40px ${F.he}`, `500 25px ${F.he}`, `600 30px ${F.body}`, `500 22px ${F.body}`, `600 64px ${F.display}`].map((f) =>
      document.fonts.load(f, 'Aa Ая Ää אבְּ').catch(() => undefined),
    ),
  );
  const measure = document.createElement('canvas').getContext('2d')!;
  const items = layout(measure, d);
  // по страницам: заголовок главы не остаётся один внизу страницы
  const TOP1 = 250;
  const TOP = 130;
  const BOTTOM = H - 110;
  const pages: Item[][] = [[]];
  let y = TOP1;
  items.forEach((it, i) => {
    const h = itemH(it);
    const keep = it.kind !== 'line' ? itemH(items[i + 1] ?? it) + (items[i + 1]?.kind === 'for' ? itemH(items[i + 2] ?? it) : 0) : 0;
    if (y + h + keep > BOTTOM && pages[pages.length - 1].length) {
      pages.push([]);
      y = TOP;
    }
    pages[pages.length - 1].push(it);
    y += h;
  });
  return pages.map((page, pi) => {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#E4DCC6';
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 28, W - 56, H - 56);
    let yy: number;
    if (pi === 0) {
      ctx.textBaseline = 'alphabetic';
      ctx.direction = 'ltr';
      ctx.textAlign = 'center';
      ctx.fillStyle = INK;
      ctx.font = `600 64px ${F.display}`;
      ctx.fillText(d.title, W / 2, 128);
      ctx.fillStyle = GOLD;
      ctx.font = `600 38px ${F.he}`;
      ctx.direction = 'rtl';
      ctx.fillText(d.titleHe, W / 2, 180);
      ctx.direction = 'ltr';
      ctx.fillStyle = MUTED;
      ctx.font = `500 24px ${F.body}`;
      ctx.fillText(d.subtitle, W / 2, 218);
      ctx.fillStyle = GOLD;
      ctx.fillRect(W / 2 - 60, 234, 120, 2);
      yy = TOP1;
    } else {
      ctx.direction = 'ltr';
      ctx.textAlign = 'center';
      ctx.fillStyle = MUTED;
      ctx.font = `500 22px ${F.body}`;
      ctx.fillText(`${d.title} · ${d.subtitle}`, W / 2, 84);
      yy = TOP;
    }
    for (const it of page) {
      if (it.kind === 'head') {
        ctx.direction = 'ltr';
        ctx.textAlign = 'center';
        ctx.fillStyle = INK;
        ctx.font = `700 30px ${F.body}`;
        const a = it.text ? `${it.text}  ·  ` : '';
        ctx.font = `700 30px ${F.body}`;
        const aw = ctx.measureText(a).width;
        ctx.font = `600 32px ${F.he}`;
        const hw = ctx.measureText(it.he).width;
        let x = (W - aw - hw) / 2;
        ctx.textAlign = 'left';
        ctx.font = `700 30px ${F.body}`;
        ctx.fillText(a, x, yy + 52);
        x += aw;
        ctx.font = `600 32px ${F.he}`;
        ctx.fillStyle = GOLD;
        ctx.direction = 'rtl';
        ctx.textAlign = 'right';
        ctx.fillText(it.he, x + hw, yy + 52);
      } else if (it.kind === 'for') {
        ctx.direction = 'ltr';
        ctx.textAlign = 'center';
        ctx.fillStyle = GOLD;
        ctx.font = `italic 600 24px ${F.body}`;
        ctx.fillText(it.text, W / 2, yy + 28);
      } else {
        const total = it.boxes.reduce((s, b) => s + b.w, 0) + it.gap * (it.boxes.length - 1);
        // строки — по ширине, как на странице (text-align: justify); последняя строка стиха — от начала
        const spare = CW - total;
        const full = spare < CW * 0.18 && it.boxes.length > 1;
        const gap = full ? it.gap + spare / (it.boxes.length - 1) : it.gap;
        let x = d.dir === 'rtl' ? W - M : M;
        for (const b of it.boxes) {
          const cx = d.dir === 'rtl' ? x - b.w / 2 : x + b.w / 2;
          let by = yy;
          for (const [p] of b.lines) {
            by += p.h;
            drawText(ctx, p, cx, by - p.h * 0.28);
          }
          x += (d.dir === 'rtl' ? -1 : 1) * (b.w + gap);
        }
      }
      yy += itemH(it);
    }
    ctx.direction = 'ltr';
    ctx.font = `600 22px ${F.body}`;
    ctx.fillStyle = GOLD;
    ctx.textAlign = 'left';
    ctx.fillText(d.footer, M, d.link ? H - 80 : H - 62);
    ctx.fillStyle = MUTED;
    ctx.textAlign = 'right';
    if (pages.length > 1) ctx.fillText(pageLabel(pi + 1, pages.length), W - M, d.link ? H - 80 : H - 62);
    if (d.link) {
      // адрес без https:// и ?ref — короче, его можно и набрать
      ctx.textAlign = 'left';
      ctx.font = `500 20px ${F.body}`;
      ctx.fillStyle = MUTED;
      ctx.fillText(shortLink(d.link), M, H - 48, CW);
    }
    return c;
  });
}

const blobOf = (c: HTMLCanvasElement, type: string, q?: number) =>
  new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('toBlob failed'))), type, q));

/** «https://niflaot.app/?ref=share#/reading/23» → «niflaot.app/#/reading/23» */
export const shortLink = (url: string) => url.replace(/^https?:\/\//, '').replace(/\?[^#]*/, '');

/** страница PDF: готовый JPEG и его размер в точках картинки */
export interface PdfPage {
  jpeg: Uint8Array;
  width: number;
  height: number;
}
export const pageJpeg = async (c: HTMLCanvasElement): Promise<PdfPage> => ({ jpeg: new Uint8Array(await (await blobOf(c, 'image/jpeg', 0.9)).arrayBuffer()), width: c.width, height: c.height });

/** PDF из страниц: каждая страница — JPEG во весь лист A4; `link` — нажимается вся полоса подписи внизу */
export async function pagesToPdf(pages: HTMLCanvasElement[], link?: string): Promise<Blob> {
  return jpegsToPdf(await Promise.all(pages.map(pageJpeg)), link);
}
/** то же из готовых JPEG: длинный документ собирают по листу, не держа в памяти холсты всех страниц (src/core/domPdf.ts) */
export function jpegsToPdf(pages: PdfPage[], link?: string): Blob {
  const enc = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [];
  let len = 0;
  const push = (x: string | Uint8Array) => {
    const b = typeof x === 'string' ? enc.encode(x) : x;
    chunks.push(b);
    len += b.length;
  };
  const obj = (n: number, body: string | (() => void)) => {
    offsets[n] = len;
    push(`${n} 0 obj\n`);
    if (typeof body === 'string') push(body);
    else body();
    push('\nendobj\n');
  };
  const pw = 595.28;
  const ph = Math.round((pw * H) / W * 100) / 100;
  const n = pages.length;
  // 1 — каталог, 2 — страницы, дальше по три объекта на страницу: страница, содержимое, картинка; ссылка — последним объектом
  const total = 3 + n * 3 + (link ? 1 : 0);
  const annot = link ? ` /Annots [${total - 1} 0 R]` : '';
  push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  obj(2, `<< /Type /Pages /Count ${n} /Kids [${pages.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}] >>`);
  pages.forEach((p, i) => {
    const pg = 3 + i * 3;
    const draw = `q ${pw} 0 0 ${ph} 0 0 cm /Im0 Do Q`;
    obj(pg, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im0 ${pg + 2} 0 R >> >> /Contents ${pg + 1} 0 R${annot} >>`);
    obj(pg + 1, `<< /Length ${draw.length} >>\nstream\n${draw}\nendstream`);
    obj(pg + 2, () => {
      push(`<< /Type /XObject /Subtype /Image /Width ${p.width} /Height ${p.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpeg.length} >>\nstream\n`);
      push(p.jpeg);
      push('\nendstream');
    });
  });
  if (link) {
    // полоса подписи (низ страницы, 130 px из H) — нажатие открывает текст на сайте
    const y = Math.round((ph * 130) / H * 100) / 100;
    obj(total - 1, `<< /Type /Annot /Subtype /Link /Rect [0 0 ${pw} ${y}] /Border [0 0 0] /A << /S /URI /URI (${link.replace(/[()\\]/g, (ch) => `\\${ch}`)}) >> >>`);
  }
  const xref = len;
  push(`xref\n0 ${total}\n0000000000 65535 f \n`);
  for (let k = 1; k < total; k++) push(`${String(offsets[k]).padStart(10, '0')} 00000 n \n`);
  push(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(chunks as BlobPart[], { type: 'application/pdf' });
}

/** картинки (PNG) или документ (PDF) — через «Отправить…» телефона; где нельзя — скачать */
export async function shareFiles(d: ShareDoc, kind: 'png' | 'pdf', name: string, text: string, pageLabel: (n: number, of: number) => string): Promise<'shared' | 'saved'> {
  const pages = await renderSharePages(d, pageLabel);
  const files =
    kind === 'pdf'
      ? [new File([await pagesToPdf(pages, d.link)], `${name}.pdf`, { type: 'application/pdf' })]
      : await Promise.all(pages.map(async (p, i) => new File([await blobOf(p, 'image/png')], pages.length > 1 ? `${name}-${i + 1}.png` : `${name}.png`, { type: 'image/png' })));
  if (navigator.canShare?.({ files })) {
    try {
      await navigator.share({ files, title: d.title, text });
      track('share');
      return 'shared';
    } catch (e) {
      if ((e as DOMException).name === 'AbortError') return 'shared';
    }
  }
  for (const f of files) {
    const url = URL.createObjectURL(f);
    const a = document.createElement('a');
    a.href = url;
    a.download = f.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }
  return 'saved';
}
