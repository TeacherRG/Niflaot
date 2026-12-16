import { useEffect } from 'react';

/**
 * «Святое чтение» на телефоне (владелец, 16.12.2026: «увеличить полезную площадь чтения»): пока читатель листает текст вниз,
 * верхняя и нижняя панели сайта уезжают за край экрана (`html.rd-hide`), прокрутка вверх — возвращает их.
 * Только на узком экране (≤ 640 px, где есть нижняя панель); уходя со страницы — панели на месте.
 */
const NARROW = '(max-width: 640px)';

export function useHideChromeOnScroll(on = true) {
  useEffect(() => {
    if (!on || typeof window === 'undefined') return;
    const root = document.documentElement;
    const mq = window.matchMedia(NARROW);
    let last = window.scrollY;
    let hidden = false;
    const set = (h: boolean) => {
      if (h === hidden) return;
      hidden = h;
      root.classList.toggle('rd-hide', h);
    };
    const onScroll = () => {
      const y = window.scrollY;
      const d = y - last;
      if (!mq.matches || y < 80) {
        set(false);
        last = y;
        return;
      }
      // небольшой порог — дрожание пальца панели не дёргает
      if (d > 12) set(true);
      else if (d < -12) set(false);
      else return;
      last = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      root.classList.remove('rd-hide');
    };
  }, [on]);
}
