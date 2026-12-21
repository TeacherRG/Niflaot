/**
 * «Моя семья» в «Цепочке» (владелец, 21.12.2026: «пользователь вводит имена своей семьи 1, 2, 3… и отправляет это как игру; остаётся только
 * у него, кому захочет — тому и пошлёт»): the names live only on this device (`niflaot:chain-family`) and in the link itself —
 * `#/chain/my/<base64url of {t, n}>`; nothing goes to a server, the visits counter sees `chain/my/link` (src/core/analytics.ts).
 */
import type { ChainItem, ChainList } from './chainLists';

export interface Family {
  /** the title, e.g. «Семья Коэн»; empty — the default one */
  t: string;
  /** the names in order */
  n: string[];
}
export const FAMILY_KEY = 'niflaot:chain-family';
export const FAMILY_MIN = 3;
export const FAMILY_MAX = 12;
export const NAME_MAX = 40;
export const TITLE_MAX = 40;

const clean = (s: unknown, max: number) =>
  typeof s === 'string' ? s.replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, max) : '';

/** a family as it may be played: the names cleaned, the empty ones dropped; null — fewer than FAMILY_MIN or a name twice */
export function normFamily(x: unknown): Family | null {
  if (!x || typeof x !== 'object') return null;
  const o = x as { t?: unknown; n?: unknown };
  const n = (Array.isArray(o.n) ? o.n : []).map((v) => clean(v, NAME_MAX)).filter(Boolean).slice(0, FAMILY_MAX);
  if (n.length < FAMILY_MIN) return null;
  if (new Set(n.map((v) => v.toLowerCase())).size !== n.length) return null;
  return { t: clean(o.t, TITLE_MAX), n };
}

function b64url(bytes: Uint8Array) {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export function encodeFamily(f: Family): string {
  return b64url(new TextEncoder().encode(JSON.stringify({ t: f.t, n: f.n })));
}
export function decodeFamily(code: string | undefined): Family | null {
  if (!code || !/^[A-Za-z0-9_-]{4,4000}$/.test(code)) return null;
  try {
    const bin = atob(code.replace(/-/g, '+').replace(/_/g, '/'));
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return normFamily(JSON.parse(new TextDecoder().decode(bytes)));
  } catch {
    return null;
  }
}

/** the family as a chain list: the name stands in place of the Hebrew; one part */
export function familyList(f: Family, title: string): ChainList {
  const t = f.t || title;
  return {
    id: 'my',
    g: 'more',
    title: { ru: t, en: t, de: t },
    he: '',
    parts: [{ items: f.n.map((x): ChainItem => [x, '', '', '']) }],
  };
}

/** the tiles of a family step: the names 1…step and, from step 3, up to two names not shown yet */
export function familyTiles(items: string[], step: number, seed: number): string[] {
  const tiles = items.slice(0, step);
  if (step >= 3) tiles.push(...items.slice(step, step + 2));
  // a steady shuffle: the same step and round — the same order
  let x = (seed * 2654435761 + step * 40503) >>> 0 || 1;
  for (let i = tiles.length - 1; i > 0; i--) {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    x >>>= 0;
    const j = x % (i + 1);
    [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
  }
  return tiles;
}

export function loadFamily(): Family | null {
  try {
    return normFamily(JSON.parse(localStorage.getItem(FAMILY_KEY) ?? 'null'));
  } catch {
    return null;
  }
}
export function saveFamily(f: Family) {
  try {
    localStorage.setItem(FAMILY_KEY, JSON.stringify(f));
  } catch {
    /* private mode */
  }
}
