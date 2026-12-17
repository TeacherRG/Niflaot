/**
 * Аватарка — проверка и слияние двух устройств (без React: этот модуль читает и сервер через src/core/sync.ts).
 * `niflaot:avatar` = {a, at}: `a` — картинка, уменьшенная на устройстве до квадрата AVATAR_PX (data:image/webp|jpeg), '' — нет.
 */
export const AVATAR_KEY = 'niflaot:avatar';
export const AVATAR_PX = 160;
/** больше — не картинка аватара (160×160 webp ≈ 5–12 КБ) */
export const AVATAR_MAX = 60_000;

const IMG = /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/;

/** the stored choice, checked: '' or a small picture */
export function parseAvatar(raw: string | null | undefined): { a: string; at: number } | null {
  try {
    const v = raw ? JSON.parse(raw) : null;
    return v && typeof v.a === 'string' && (v.a === '' || (v.a.length <= AVATAR_MAX && IMG.test(v.a))) && Number.isFinite(v.at) ? { a: v.a, at: v.at } : null;
  } catch {
    return null;
  }
}

/** two devices: the one chosen later */
export function mergeAvatar(a: string, b: string): string {
  const x = parseAvatar(a);
  const y = parseAvatar(b);
  if (!x) return b;
  if (!y) return a;
  return y.at > x.at ? b : a;
}
