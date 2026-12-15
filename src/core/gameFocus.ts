/**
 * «Игра на весь экран» (владелец, 15.12.2026, редизайн «Слова дня»: «во время активной игры допускается скрытие панели, нижняя панель
 * не должна перекрывать клавиатуру»): пока идёт партия, страница игры просит спрятать нижнюю панель сайта (`TabBar`) — ☰ в верхней
 * панели тогда снова виден. Партия кончилась или ушли со страницы — панель возвращается.
 */
import { useEffect, useSyncExternalStore } from 'react';

let on = 0;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

/** the page of a game: `active` — a game is being played right now */
export function useGameFocus(active: boolean) {
  useEffect(() => {
    if (!active) return;
    on++;
    emit();
    return () => {
      on--;
      emit();
    };
  }, [active]);
}

/** is a game being played now (the tab bar hides) */
export const useIsGameFocus = () =>
  useSyncExternalStore(
    (f) => (subs.add(f), () => subs.delete(f)),
    () => on > 0,
    () => false,
  );

/** a component form of `useGameFocus` — for pages that decide in their JSX */
export function FocusGame({ active }: { active: boolean }) {
  useGameFocus(active);
  return null;
}
