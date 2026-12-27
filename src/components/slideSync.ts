import { useCallback, useEffect, useRef, useState } from 'react';

/** a slide explains the units [first, last] of the text (halachot, sections of a sicha); null — the title or the summary */
export interface SyncSlide {
  hl: [number, number] | null;
}

/**
 * Slides on one side, the text on the other (RambamPage, SichaPage): the units of the text carry `data-h="<n>"`. The two halves
 * follow each other both ways — turning a slide scrolls the text to its units, scrolling the text turns the slide. Each side
 * acts only once its scroll has stopped (a finger's momentum, a long smooth scroll), and a scroll started by the other side is
 * not taken for the reader's own (no ping-pong). `key` — the text shown: a new one starts at the first slide.
 */
export function useSlideSync(slides: SyncSlide[] | null, key: string) {
  const [active, setActive] = useState(0);
  const textBox = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const aside = useRef<HTMLElement>(null);
  const opened = useRef(false); // the first slide on opening the page: the text stays where it is
  useEffect(() => {
    setActive(0);
    opened.current = false;
  }, [key]);

  const lit = slides?.[active]?.hl ?? null;
  const auto = useRef({ text: 0, slide: 0 }); // until when a scroll we started is still running (ms)
  const quietText = useRef(false); // the next slide change came from the text: don't scroll the text back
  /** the text scrolls in its own column (side by side) or with the page (a phone upright, the slide stuck above) */
  const ownColumn = () => {
    const box = textBox.current;
    return !!box && box.scrollHeight > box.clientHeight + 4;
  };
  /** a book page (A4 upright) on a phone: it isn't stuck above the text — it is as tall as the screen; the text goes below it */
  const apart = () => !ownColumn() && !!aside.current && getComputedStyle(aside.current).position === 'static';
  useEffect(() => {
    if (!lit) return;
    if (!opened.current) {
      opened.current = true;
      return;
    }
    if (quietText.current) {
      quietText.current = false;
      return;
    }
    if (apart()) return; // the reader is looking at the slide: the page stays where it is
    const box = textBox.current;
    const el = box?.querySelector<HTMLElement>(`[data-h="${lit[0]}"]`);
    if (!box || !el) return;
    const own = ownColumn();
    // the page scrolls under the slide stuck above it: where its bottom will be once stuck, not where it is now
    const a = aside.current;
    const under = own ? box.getBoundingClientRect().top : a ? (parseFloat(getComputedStyle(a).top) || 0) + a.offsetHeight : 60;
    const by = el.getBoundingClientRect().top - under - 8;
    if (Math.abs(by) < 3) return;
    auto.current.text = Date.now() + 2500;
    const behavior = Math.abs(by) < 1500 ? 'smooth' : 'auto';
    if (own) box.scrollBy({ top: by, behavior });
    else scrollBy({ top: by, behavior });
  }, [lit]);

  const goSlide = useCallback((k: number, fromText = false) => {
    const el = track.current;
    if (!el) return;
    // by the strip's own direction, not the page's: the strip is always left to right (`dir="ltr"`), and on the Hebrew
    // interface the page's «rtl» sent it to a negative place — the arrows, a tap on a part and the text turned nothing
    const left = el.clientWidth * k * (getComputedStyle(el).direction === 'rtl' ? -1 : 1);
    if (Math.abs(el.scrollLeft - left) < 3) return;
    if (fromText) auto.current.slide = Date.now() + 2500;
    // a neighbour — smoothly; far away — at once (a smooth run over many snapped slides takes seconds)
    el.scrollTo({ left, behavior: Math.abs(el.scrollLeft - left) <= el.clientWidth * 1.5 ? 'smooth' : 'auto' });
  }, []);
  const activeRef = useRef(active);
  activeRef.current = active;
  // the slide counts once the strip has stopped: a smooth turn over several slides must not drag the text through each of them
  const settle = useRef(0);
  const onTrack = () => {
    clearTimeout(settle.current);
    settle.current = window.setTimeout(() => {
      const el = track.current;
      if (!el) return;
      const k = Math.round(Math.abs(el.scrollLeft) / el.clientWidth);
      if (Date.now() < auto.current.slide) {
        auto.current.slide = 0;
        if (k !== activeRef.current) quietText.current = true;
      }
      setActive(k);
    }, 140);
  };
  const slideOf = useCallback((n: number) => slides?.findIndex((s) => s.hl && n >= s.hl[0] && n <= s.hl[1]) ?? -1, [slides]);
  /** a tap on a unit's number: its slide */
  const openUnit = (n: number) => {
    const k = slideOf(n);
    if (k < 0) return;
    goSlide(k, true);
    if (apart()) aside.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  // scrolling the text: once it stops, the first unit at the top of the reading place — its slide, if the slide in view isn't one of its
  useEffect(() => {
    if (!slides) return;
    const box = textBox.current;
    if (!box) return;
    let timer = 0;
    const settled = () => {
      if (Date.now() < auto.current.text) {
        auto.current.text = 0; // our own scroll has ended
        return;
      }
      if (Date.now() < auto.current.slide) return; // the strip is still turning
      const low = aside.current?.getBoundingClientRect().bottom ?? 0;
      if (apart() && low > 120) return; // the slide is still in view — it isn't turned under the reader's eyes
      const top = apart() ? 84 : ownColumn() ? box.getBoundingClientRect().top + 24 : (aside.current?.getBoundingClientRect().bottom ?? 60) + 24;
      const first = [...box.querySelectorAll<HTMLElement>('[data-h]')].find((h) => h.getBoundingClientRect().bottom > top);
      if (!first) return;
      const n = Number(first.dataset.h);
      const cur = slides[activeRef.current]?.hl;
      if (cur && n >= cur[0] && n <= cur[1]) return;
      const k = slideOf(n);
      if (k < 0 || k === activeRef.current) return;
      goSlide(k, true);
    };
    const on = () => {
      clearTimeout(timer);
      timer = window.setTimeout(settled, 160);
    };
    box.addEventListener('scroll', on, { passive: true });
    addEventListener('scroll', on, { passive: true });
    return () => {
      box.removeEventListener('scroll', on);
      removeEventListener('scroll', on);
      clearTimeout(timer);
    };
  }, [slides, goSlide, slideOf]);

  return { active, lit, textBox, track, aside, goSlide, onTrack, openUnit };
}

const SHORT_LANDSCAPE = '(orientation: landscape) and (max-height: 500px)';
/**
 * The reading mode «на весь экран»: `html.rm-focus` hides the top bar, the dates, the heading, the bottom bar and the
 * floating buttons, so the slide and the text take the whole screen. A phone turned sideways enters it by itself (the
 * screen is low); the button also asks the browser for the real full screen (on a tap — no prompt; iPhone has none).
 */
export function useFocus() {
  const [on, setOn] = useState(() => typeof matchMedia === 'function' && matchMedia(SHORT_LANDSCAPE).matches);
  useEffect(() => {
    const mq = matchMedia(SHORT_LANDSCAPE);
    const change = () => {
      setOn(mq.matches);
      if (!mq.matches && document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    };
    mq.addEventListener('change', change);
    return () => mq.removeEventListener('change', change);
  }, []);
  useEffect(() => {
    const html = document.documentElement;
    html.classList.toggle('rm-focus', on);
    return () => html.classList.remove('rm-focus');
  }, [on]);
  // leaving the page leaves the browser's full screen too
  useEffect(() => () => void (document.fullscreenElement && document.exitFullscreen?.().catch(() => {})), []);
  const toggle = () => {
    if (on) {
      setOn(false);
      if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    } else {
      setOn(true);
      document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {});
    }
  };
  return { on, toggle };
}
