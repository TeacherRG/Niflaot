import { useSyncExternalStore } from 'react';
import { AVATAR_KEY, AVATAR_MAX, AVATAR_PX, parseAvatar } from './avatarRules';

/**
 * Аватарка (владелец, 17.12.2026: «выбор аватарчика в настройках аккаунта… не надо смайлики — загрузка с телефона, с
 * компьютера»): своя картинка — на кнопке аккаунта вверху каждой страницы и в шапке «Аккаунта». Картинка уменьшается
 * в браузере до квадрата 160×160 (середина снимка) и хранится на устройстве (`niflaot:avatar`); со входом во взрослый
 * аккаунт — синхронизируется с прогрессом (src/core/sync.ts: побеждает выбранная позже). У детей — только на устройстве
 * (`snapshot` в src/core/account.ts). Пусто — прежняя иконка человечка.
 */
const EVENT = 'niflaot:avatar';

const read = () => {
  try {
    return parseAvatar(localStorage.getItem(AVATAR_KEY))?.a ?? '';
  } catch {
    return '';
  }
};

export function setAvatar(a: string): boolean {
  try {
    localStorage.setItem(AVATAR_KEY, JSON.stringify({ a, at: Date.now() }));
  } catch {
    return false;
  }
  window.dispatchEvent(new Event(EVENT));
  return true;
}

/** A photo from the phone or the computer → the middle square, AVATAR_PX, webp (jpeg where the browser has no webp). */
export async function avatarFromFile(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('type');
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    if (!side) throw new Error('empty');
    const c = document.createElement('canvas');
    c.width = c.height = AVATAR_PX;
    const g = c.getContext('2d')!;
    g.imageSmoothingQuality = 'high';
    g.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, AVATAR_PX, AVATAR_PX);
    for (const q of [0.85, 0.7, 0.5]) {
      let d = c.toDataURL('image/webp', q);
      if (!d.startsWith('data:image/webp')) d = c.toDataURL('image/jpeg', q);
      if (d.length <= AVATAR_MAX) return d;
    }
    throw new Error('big');
  } finally {
    URL.revokeObjectURL(url);
  }
}

// the account brought a picture from another device — `niflaot:coins` / `niflaot:account-synced` (src/core/account.ts)
const EVENTS = [EVENT, 'storage', 'niflaot:coins', 'niflaot:account-synced'];
const subscribe = (f: () => void) => {
  EVENTS.forEach((e) => window.addEventListener(e, f));
  return () => EVENTS.forEach((e) => window.removeEventListener(e, f));
};

/** the picture (a data URL), '' — none */
export const useAvatar = () => useSyncExternalStore(subscribe, read, () => '');
