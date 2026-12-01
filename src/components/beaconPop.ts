import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';

/** where the beacon stands on the page (document coordinates) and whether a tap pinned the window */
export interface BeaconAt {
  x: number;
  top: number;
  bottom: number;
  pinned: boolean;
}

/**
 * One window over the beacons of a page (KeyPop, GemPop, LivingPop): with a mouse it opens on hover and closes a moment after the
 * mouse leaves both the beacon and the window; a tap pins it until a tap elsewhere or Esc. The window stands over the beacon,
 * or under it when there is no room, and never leaves the screen. `read` takes what the window needs from the beacon — it must be
 * stable (a module-level function); `relayout` — what changes the window's size (loaded data), to place it again.
 */
export function useBeaconPop<T extends object>(selector: string, read: (el: HTMLElement) => T, relayout: unknown[] = []) {
  const [open, setOpen] = useState<(T & BeaconAt) | null>(null);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let leave = 0;
    const show = (el: HTMLElement, pinned: boolean) => {
      clearTimeout(leave);
      const r = el.getBoundingClientRect();
      setOpen({ ...read(el), x: r.left + r.width / 2 + scrollX, top: r.top + scrollY, bottom: r.bottom + scrollY, pinned });
    };
    const hover = matchMedia('(hover: hover) and (pointer: fine)').matches;
    const beacon = (e: Event) => (e.target as HTMLElement | null)?.closest?.(selector) as HTMLElement | null;
    const inBox = (e: Event) => !!box.current?.contains(e.target as Node);
    const onOver = (e: MouseEvent) => {
      const el = beacon(e);
      if (el) show(el, false);
      else if (inBox(e)) clearTimeout(leave);
    };
    const onOut = (e: MouseEvent) => {
      if (!beacon(e) && !inBox(e)) return;
      leave = window.setTimeout(() => setOpen((o) => (o && !o.pinned ? null : o)), 250);
    };
    const onClick = (e: MouseEvent) => {
      const el = beacon(e);
      if (el) {
        e.preventDefault();
        show(el, true);
      } else if (!inBox(e)) setOpen(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null);
    if (hover) {
      document.addEventListener('mouseover', onOver);
      document.addEventListener('mouseout', onOut);
    }
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mouseover', onOver);
      document.removeEventListener('mouseout', onOut);
      document.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey);
      clearTimeout(leave);
    };
  }, [selector, read]);

  const [pos, setPos] = useState<CSSProperties>({ visibility: 'hidden' });
  useLayoutEffect(() => {
    if (!open || !box.current) return;
    const b = box.current.getBoundingClientRect();
    const left = Math.max(scrollX + 8, Math.min(open.x - b.width / 2, scrollX + document.documentElement.clientWidth - b.width - 8));
    const above = open.top - scrollY > b.height + 14;
    setPos({ left, top: above ? open.top - b.height - 8 : open.bottom + 8 });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- relayout: what changes the window's size
  }, [open, ...relayout]);

  return { open, setOpen, box, pos };
}
