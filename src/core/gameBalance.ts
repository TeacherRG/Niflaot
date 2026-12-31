/**
 * «Игровой баланс» на сайте: очки сыгранной игры уходят в аккаунт (`POST /account/games/score`), сумма — оттуда же.
 * Гостю ничего не пишется. Правила — gameScore.ts.
 */
import { useEffect, useSyncExternalStore } from 'react';
import { authToken, useAccount } from './account';
import { announceCoins, refreshWallet } from './coins';
import { validScore, validScoreRef, type ScoreGame } from './gameScore';

const BASE = (import.meta.env?.VITE_ASSISTANT_URL ?? '').replace(/\/$/, '');

/** есть ли сервер аккаунтов (без него баланс негде хранить) */
export const gameBalanceOnline = !!BASE;

export interface GameBalance {
  /** сумма очков всех игр аккаунта; null — ещё не известна */
  total: number | null;
  /** сколько монет Pelecoin можно перевести сейчас и сколько ещё за сегодня */
  can?: number;
  left?: number;
  /** что добавила последняя записанная игра: её номер и очки */
  last?: { ref: string; gained: number };
}
let state: GameBalance = { total: null };
let owner: string | null = null;
const subs = new Set<() => void>();
const set = (s: GameBalance) => {
  state = s;
  subs.forEach((f) => f());
};
const subscribe = (f: () => void) => (subs.add(f), () => void subs.delete(f));
/** games already sent from this page: a screen may mount twice */
const sent = new Set<string>();

type Answer = { total: number; gained?: number; can?: number; left?: number };
const int = (x: unknown) => (Number.isInteger(x) ? (x as number) : undefined);
async function call(token: string, body?: object, path = 'score'): Promise<Answer | null> {
  try {
    const res = await fetch(`${BASE}/account/games/${path}`, {
      method: body ? 'POST' : 'GET',
      headers: { Authorization: `Bearer ${token}`, ...(body ? { 'Content-Type': 'application/json' } : {}) },
      ...(body ? { body: JSON.stringify(body) } : {}),
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const d = (await res.json()) as Record<string, unknown>;
    const total = int(d.total);
    return total === undefined ? null : { total, gained: int(d.gained), can: int(d.can), left: int(d.left) };
  } catch {
    return null;
  }
}

export async function loadGameBalance() {
  const token = authToken();
  if (!BASE || !token) return;
  const r = await call(token);
  if (r && token === authToken()) {
    owner = token;
    set({ ...state, total: r.total, can: r.can, left: r.left });
  }
}

/** Очки сыгранной игры — в баланс аккаунта; одна игра (`ref`) — один раз, сколько бы раз ни открыли её итог. */
export async function creditGame(game: ScoreGame, ref: string, points: number) {
  const token = authToken();
  if (!BASE || !token || !validScoreRef(ref) || !validScore(game, points) || sent.has(`${token}:${ref}`)) return;
  sent.add(`${token}:${ref}`);
  const r = await call(token, { game, ref, points });
  if (!r) return void sent.delete(`${token}:${ref}`);
  if (token !== authToken()) return;
  owner = token;
  set({ total: r.total, can: r.can, left: r.left, ...(r.gained ? { last: { ref, gained: r.gained } } : state.last ? { last: state.last } : {}) });
}

/** «Перевести в Pelecoin»: `coins` монет за очки баланса; false — не вышло (нет очков, предел дня, нет связи). */
export async function convertPoints(coins: number): Promise<boolean> {
  const token = authToken();
  if (!BASE || !token) return false;
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8).padEnd(6, '0');
  const r = await call(token, { coins, id }, 'convert');
  if (token !== authToken()) return false;
  // refused or the answer was lost: show what the server really holds
  if (!r) {
    await Promise.all([loadGameBalance(), refreshWallet(token)]);
    return false;
  }
  set({ total: r.total, can: r.can, left: r.left });
  await refreshWallet(token);
  announceCoins(coins);
  return true;
}

/** Баланс вошедшего: `signed` — есть аккаунт; сумма подгружается сама. */
export function useGameBalance(): GameBalance & { signed: boolean } {
  const { token } = useAccount();
  const s = useSyncExternalStore(subscribe, () => state, () => state);
  useEffect(() => {
    if (!token) return;
    if (owner !== token) {
      owner = token;
      set({ total: null });
      void loadGameBalance();
    }
  }, [token]);
  return { ...(token && owner === token ? s : { total: null }), signed: !!token && !!BASE };
}
