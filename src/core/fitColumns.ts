import { useEffect, type RefObject } from 'react';

/**
 * «Два столбца» сидура и «Святого чтения» (владелец, 16.12.2026: «в столбцах главное — чтобы было использовано всё пространство
 * экрана; перевод может быть меньше по шрифту только потому, что в нём больше слов»): у каждой строки левый столбец (транслит,
 * перевод) берёт самый крупный шрифт, при котором он не выше ивритского, — оба столбца кончаются вместе, пустоты под ними нет.
 * Не крупнее `MAX_OF_HE` иврита (иврит — главный) и не меньше 12 px. Пересчитывается при изменении ширины, размера шрифта и текста.
 * Длинное слово не шире своего столбца (владелец, 17.12.2026: на телефоне без переносов по слогам «поднимающаяся» залезало на иврит) —
 * такой шрифт тоже «слишком крупный»; на 12 px слово всё равно не влезает — его переносит CSS (`overflow-wrap`).
 */
const ROWS: [row: string, left: string, right: string][] = [
  ['.sd-cols', '.sd-col-l', '.shacharit-line.he'],
  ['.rd-cols', '.rd-col-l', '.rd-col-he'],
];
const MIN_PX = 12;
const MAX_OF_HE = 0.9;

function fit(root: HTMLElement) {
  const rows: { l: HTMLElement; r: HTMLElement; px: number; lo: number; hi: number }[] = [];
  for (const [row, left, right] of ROWS)
    for (const el of root.querySelectorAll<HTMLElement>(row)) {
      const l = el.querySelector<HTMLElement>(left);
      const r = el.querySelector<HTMLElement>(right);
      if (l && r) rows.push({ l, r, px: 0, lo: MIN_PX, hi: 0 });
    }
  if (!rows.length) return;
  // все чтения, потом все записи — без лишних пересчётов вёрстки; поиск размера — делением пополам
  for (const x of rows) {
    const he = parseFloat(getComputedStyle(x.r).fontSize) || 20;
    x.hi = Math.max(MIN_PX, Math.round(he * MAX_OF_HE * 2) / 2);
    x.px = x.hi;
  }
  for (const x of rows) x.l.style.fontSize = `${x.px}px`;
  // слишком крупный — выше иврита или слово шире столбца
  const over = (x: (typeof rows)[number]) => x.l.offsetHeight > x.r.offsetHeight + 2 || x.l.scrollWidth > x.l.clientWidth + 1;
  for (let pass = 0; pass < 6; pass++) {
    const h = rows.map((x) => [x.l.offsetHeight, x.r.offsetHeight, over(x) ? 1 : 0]);
    rows.forEach((x, k) => {
      const [hl, hr, bad] = h[k];
      if (!bad) x.lo = x.px;
      else x.hi = x.px - 0.5;
      x.px = x.lo >= x.hi ? x.lo : Math.round(((x.lo + x.hi) / 2) * 2) / 2;
      if (pass === 0 && bad && hl > hr + 2) x.px = Math.max(MIN_PX, Math.min(x.hi, Math.floor(x.px * Math.sqrt(hr / hl) * 2) / 2));
    });
    for (const x of rows) x.l.style.fontSize = `${x.px}px`;
    if (rows.every((x) => x.lo >= x.hi)) break;
  }
  // последняя проверка: высота не больше ивритской (иначе — нижняя граница)
  const h = rows.map(over);
  rows.forEach((x, k) => h[k] && (x.l.style.fontSize = `${x.lo}px`));
}

export function useFitColumns(ref: RefObject<HTMLElement | null>, on: boolean, deps: unknown[]) {
  useEffect(() => {
    const root = ref.current;
    if (!on || !root) return;
    let raf = 0;
    const run = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => fit(root));
    };
    run();
    // шрифты догружаются, меняется ширина экрана или размер текста
    // (высота меняется и от самой подгонки — смотрим только на ширину)
    let w = root.clientWidth;
    const ro = new ResizeObserver(() => {
      if (root.clientWidth === w) return;
      w = root.clientWidth;
      run();
    });
    ro.observe(root);
    document.fonts?.ready.then(run);
    const mo = new MutationObserver(run);
    mo.observe(root, { childList: true, subtree: true });
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      mo.disconnect();
      for (const el of root.querySelectorAll<HTMLElement>('.sd-col-l,.rd-col-l')) el.style.fontSize = '';
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on, ...deps]);
}
