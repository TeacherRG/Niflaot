import { pagesToPdf } from './readingShare';

/**
 * PDF из частей страницы — там, где печать браузера не работает (установленное приложение, браузеры Telegram и WhatsApp):
 * каждый элемент рисуется в картинку (html-to-image, грузится только здесь) и ложится на свой лист A4 в натуральную
 * величину (1 мм = 1 мм), с полями как у печати; выше листа — уменьшается. PDF собирает `pagesToPdf`.
 */
const PX_MM = 8; // ≈ 200 точек на дюйм
const CSS_MM = 96 / 25.4;
const A4 = { w: 210, h: 297, mx: 13, my: 14 };

export async function elementsToPdf(els: HTMLElement[]): Promise<Blob> {
  const { toCanvas } = await import('html-to-image');
  await document.fonts?.ready;
  const pages: HTMLCanvasElement[] = [];
  for (const el of els) {
    const shot = await toCanvas(el, { pixelRatio: PX_MM / CSS_MM, backgroundColor: '#ffffff' });
    const page = document.createElement('canvas');
    page.width = A4.w * PX_MM;
    page.height = A4.h * PX_MM;
    const ctx = page.getContext('2d')!;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, page.width, page.height);
    const maxW = (A4.w - 2 * A4.mx) * PX_MM;
    const maxH = (A4.h - 2 * A4.my) * PX_MM;
    const k = Math.min(1, maxW / shot.width, maxH / shot.height);
    const w = shot.width * k;
    const h = shot.height * k;
    ctx.drawImage(shot, (page.width - w) / 2, A4.my * PX_MM, w, h);
    pages.push(page);
  }
  return pagesToPdf(pages);
}

/** «Отправить…» телефона (там — «Сохранить в файлы»), где нельзя — скачать */
export async function saveFile(file: File): Promise<void> {
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: file.name });
      return;
    } catch (e) {
      if ((e as DOMException).name === 'AbortError') return;
    }
  }
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url;
  a.download = file.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
