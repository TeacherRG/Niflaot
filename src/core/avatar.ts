import { useSyncExternalStore } from 'react';

/**
 * Аватарка (владелец, 17.12.2026: «добавь выбор аватарчика в настройках аккаунта»): значок из набора — на кнопке
 * аккаунта вверху каждой страницы и в шапке «Аккаунта». Хранится на устройстве (`niflaot:avatar` = {a, at}); с аккаунтом —
 * синхронизируется с прогрессом (src/core/sync.ts: побеждает выбранный позже). Пусто — прежняя иконка человечка.
 */
import { AVATAR_KEY, parseAvatar } from './avatarRules';
export { AVATARS } from './avatarRules';

const EVENT = 'niflaot:avatar';

const read = () => {
  try {
    return parseAvatar(localStorage.getItem(AVATAR_KEY))?.a ?? '';
  } catch {
    return '';
  }
};

export function setAvatar(a: string) {
  try {
    localStorage.setItem(AVATAR_KEY, JSON.stringify({ a, at: Date.now() }));
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

// the account brought a choice from another device — `niflaot:coins` / `niflaot:account-synced` (src/core/account.ts)
const EVENTS = [EVENT, 'storage', 'niflaot:coins', 'niflaot:account-synced'];
const subscribe = (f: () => void) => {
  EVENTS.forEach((e) => window.addEventListener(e, f));
  return () => EVENTS.forEach((e) => window.removeEventListener(e, f));
};

/** the chosen avatar, '' — none */
export const useAvatar = () => useSyncExternalStore(subscribe, read, () => '');
