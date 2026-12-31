/**
 * «Memo с друзьями» на сайте: комната на сервере (assistant/src/memoDuel.ts) и игра вдвоём на одном телефоне — по одним
 * правилам src/core/memoDuel.ts. Связь с комнатой — общая с «Правдой или ложью» (`useRoom` в src/core/liveDuel.ts).
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { again, flip, join, memoDuelView, newMemoDuel, start, tick, type MemoDuel, type MemoDuelView } from './memoDuel';
import { duelOnline, useRoom } from './liveDuel';

const BASE: string = (import.meta.env.VITE_ASSISTANT_URL ?? '').replace(/\/$/, '');
export const memoOnline = duelOnline;

export async function createMemoDuel(slug: string, total: number, size: number): Promise<string> {
  const res = await fetch(`${BASE}/memo-duel/new`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ slug, total, size }) });
  if (!res.ok) throw new Error(`memo-duel/new: ${res.status}`);
  return ((await res.json()) as { code: string }).code;
}

export const useMemoRoom = (code: string, pid: string) => useRoom<MemoDuelView>('memo-duel', code, pid);

export const LOCAL_PIDS = ['a', 'b'] as const;
export type MemoMsg = { t: string; k?: number; e?: number; slug?: string; total?: number; size?: number };

/** Игра на этом устройстве: та же комната в памяти страницы; ходит тот, чья очередь. */
export function useLocalMemo(slug: string, total: number, size: number, names: string[]) {
  const duel = useRef<MemoDuel | null>(null);
  const [, setN] = useState(0);
  const bump = () => setN((n) => n + 1);
  useEffect(() => {
    const now = Date.now();
    const d = newMemoDuel('LOCAL', slug, total, size, now);
    names.forEach((n, k) => join(d, LOCAL_PIDS[k], n, now));
    start(d, LOCAL_PIDS[0], now);
    duel.current = d;
    bump();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, total, size]);
  useEffect(() => {
    const t = setInterval(() => {
      const d = duel.current;
      if (d && tick(d, Date.now())) bump();
    }, 200);
    return () => clearInterval(t);
  }, []);
  /** a message of the one whose turn it is; «again» — for both at once */
  const act = useCallback((m: MemoMsg) => {
    const d = duel.current;
    if (!d) return;
    const now = Date.now();
    let ok = false;
    if (m.t === 'flip') ok = !!flip(d, d.seats[d.turn].pid, m.k, now);
    else if (m.t === 'again') ok = d.seats.map((s) => again(d, s.pid, now)).some(Boolean);
    if (ok) bump();
  }, []);
  const view = () => (duel.current ? memoDuelView(duel.current, Date.now(), duel.current.seats[duel.current.turn]?.pid) : null);
  return { view, act, ready: !!duel.current };
}
