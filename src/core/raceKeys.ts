/**
 * Два игрока за одним компьютером: у каждого свой курсор по кнопкам своей половины («Кто быстрее», RacePage.tsx). Левый — W A S D и
 * F, правый — стрелки и Enter. Курсор идёт к ближайшей кнопке в эту сторону — по тому, где кнопки стоят на экране, поэтому один и
 * тот же для клавиатуры букв, плиток и картинок. Кнопка под курсором помечена `data-cur` (ставится мимо React).
 */
import { useEffect, useRef, type RefObject } from 'react';

export type Side = 'left' | 'right';
const MOVES: Record<Side, Record<string, [number, number]>> = {
  left: { KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0] },
  right: { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] },
};
const PICK: Record<Side, string[]> = { left: ['KeyF'], right: ['Enter', 'NumpadEnter'] };

interface Box { x: number; y: number }
/** the nearest point from `from` in the direction [dx, dy]; −1 — none (exported for the check) */
export function nearest(from: Box, to: Box[], [dx, dy]: [number, number]): number {
  let best = -1;
  let cost = Infinity;
  to.forEach((p, i) => {
    const along = (p.x - from.x) * dx + (p.y - from.y) * dy;
    const aside = Math.abs((p.x - from.x) * dy) + Math.abs((p.y - from.y) * dx);
    if (along < 4) return;
    const c = along + aside * 2.2;
    if (c < cost) (cost = c), (best = i);
  });
  return best;
}
const centre = (e: Element): Box => {
  const r = e.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
};

export function useSideCursor(box: RefObject<HTMLElement | null>, side: Side) {
  const cur = useRef<HTMLElement | null>(null);
  const at = useRef<Box | null>(null);
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || !box.current) return;
      const move = MOVES[side][e.code];
      const pick = PICK[side].includes(e.code);
      if (!move && !pick) return;
      // a dialog over the game (the menu) keeps its keys
      if (document.querySelector('#root[inert]')) return;
      e.preventDefault();
      const all = [...box.current.querySelectorAll<HTMLButtonElement>('button[data-k]:not(:disabled)')];
      if (!all.length) return;
      const live = cur.current && all.includes(cur.current as HTMLButtonElement) ? cur.current : null;
      const set = (el: HTMLElement) => {
        box.current?.querySelectorAll('[data-cur]').forEach((x) => x.removeAttribute('data-cur'));
        el.setAttribute('data-cur', '');
        cur.current = el;
        at.current = centre(el);
      };
      if (!live) {
        // the button is gone (a taken tile, the next picture) — the closest to where it was
        const p = at.current;
        const el = p ? all.reduce((a, b) => (Math.hypot(centre(a).x - p.x, centre(a).y - p.y) <= Math.hypot(centre(b).x - p.x, centre(b).y - p.y) ? a : b)) : all[0];
        set(el);
        return;
      }
      if (pick) {
        if (!e.repeat) live.click();
        return;
      }
      const i = nearest(centre(live), all.map(centre), move);
      if (i >= 0) set(all[i]);
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [box, side]);
}

/**
 * A press that works while the other player's finger is down too: a phone gives no `click` for the second of two touches at once, so
 * the button acts on `pointerdown`; `click` is left to the keyboard and to screen readers (its `detail` is 0).
 */
export const press = (go: () => void) => ({
  onPointerDown: (e: { button: number; preventDefault(): void }) => {
    if (e.button === 0) go();
  },
  onClick: (e: { detail: number }) => {
    if (e.detail === 0) go();
  },
});
