/**
 * «Посчитай, кто быстрей» на сайте: комната на сервере (assistant/src/countDuel.ts) и игра на этом устройстве (одному — на
 * время, вдвоём на одном телефоне) — по одним правилам src/core/countDuel.ts. Связь с комнатой — общая с «Правдой или
 * ложью» (`useRoom` в src/core/liveDuel.ts), как и id игрока и имя.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { again, answer, countView, join, newCountDuel, next, react, start, tick, type CountDuel, type CountView, type Level } from './countDuel';
import { duelOnline, useRoom } from './liveDuel';
import { readJSON as read, writeJSON as write } from './storage';

const BASE: string = (import.meta.env.VITE_ASSISTANT_URL ?? '').replace(/\/$/, '');
export const countOnline = duelOnline;
const SET = 'niflaot:count-set';
const BEST = 'niflaot:count-best';

/** Последний выбор: уровень, имена — только на этом устройстве. */
export interface CountSet {
  level?: Level;
  names?: [string, string];
}
export const countSet = () => read<CountSet>(SET, {});
export const saveCountSet = (s: CountSet) => write(SET, { ...countSet(), ...s });

/** Рекорд одному по уровню: {очки, верных, время игры в мс} — только на этом устройстве. */
export type Best = { s: number; r: number; ms: number };
export const countBest = (lv: Level): Best | undefined => read<Record<string, Best>>(BEST, {})[lv];
/** Записать результат; true — новый рекорд. */
export function saveBest(lv: Level, b: Best): boolean {
  const all = read<Record<string, Best>>(BEST, {});
  const was = all[lv];
  if (was && (was.s > b.s || (was.s === b.s && was.ms <= b.ms))) return false;
  write(BEST, { ...all, [lv]: b });
  return true;
}

export async function createCount(level: Level): Promise<string> {
  const res = await fetch(`${BASE}/count/new`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ level }) });
  if (!res.ok) throw new Error(`count/new: ${res.status}`);
  return ((await res.json()) as { code: string }).code;
}

export const useCountRoom = (code: string, pid: string) => useRoom<CountView>('count', code, pid);

export const LOCAL_PIDS = ['a', 'b'] as const;
export type CountMsg = { t: string; v?: number; r?: number; e?: number; l?: number };

/** Игра на этом устройстве: та же комната в памяти страницы, таймер — по часам устройства. */
export function useLocalCount(level: Level, names: string[], solo: boolean) {
  const duel = useRef<CountDuel | null>(null);
  const [, setN] = useState(0);
  const bump = () => setN((n) => n + 1);
  useEffect(() => {
    const now = Date.now();
    const d = newCountDuel('LOCAL', level, now, Math.random, solo);
    names.forEach((n, k) => join(d, LOCAL_PIDS[k], n, now));
    start(d, LOCAL_PIDS[0], now);
    duel.current = d;
    bump();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level, solo]);
  useEffect(() => {
    const t = setInterval(() => {
      const d = duel.current;
      if (d && tick(d, Date.now())) bump();
    }, 250);
    return () => clearInterval(t);
  }, []);
  const act = useCallback((pid: string, m: CountMsg) => {
    const d = duel.current;
    if (!d) return;
    const now = Date.now();
    const ok =
      m.t === 'answer' ? !!answer(d, pid, m.v, now) : m.t === 'next' ? next(d, pid, m.r, now) : m.t === 'again' ? again(d, pid, now) : m.t === 'react' ? react(d, pid, m.e, now) : false;
    if (ok) bump();
  }, []);
  const viewOf = (pid: string) => (duel.current ? countView(duel.current, Date.now(), pid) : null);
  return { viewOf, act, ready: !!duel.current };
}
