/** Аватарка — набор и слияние двух устройств (без React: этот модуль читает и сервер через src/core/sync.ts). */
export const AVATARS = [
  '📜', '📖', '🕎', '✡️', '🕍', '🕯️', '🍷', '🍞',
  '🦁', '🐑', '🐫', '🕊️', '🦌', '🐟', '🐝', '🍯',
  '🌳', '🌴', '🍇', '🍎', '🌙', '⭐', '🔥', '🌊',
  '⛰️', '👑', '🎺', '🏺', '💡', '🧭', '📯', '🌾',
] as const;

export const AVATAR_KEY = 'niflaot:avatar';

/** the stored choice, checked: only an avatar of the set */
export function parseAvatar(raw: string | null | undefined): { a: string; at: number } | null {
  try {
    const v = raw ? JSON.parse(raw) : null;
    return v && typeof v.a === 'string' && (v.a === '' || (AVATARS as readonly string[]).includes(v.a)) && Number.isFinite(v.at) ? { a: v.a, at: v.at } : null;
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

