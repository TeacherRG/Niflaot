/**
 * «Цепочка вдвоём» на сайте: комната на сервере (assistant/src/chainDuel.ts) и игра на этом устройстве (одному или вдвоём
 * на одном телефоне) — по одним правилам src/core/chainDuel.ts. Связь с комнатой — общая с «Правдой или ложью»
 * (`useRoom` в src/core/liveDuel.ts), как и id игрока и имя.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { again, chainDuelView, join, newChainDuel, pick, react, ready, start, tick, type ChainDuel, type ChainDuelView } from './chainDuel';
import type { ChainLang } from './chainLists';
import { duelOnline, useRoom } from './liveDuel';
import { readJSON as read, writeJSON as write } from './storage';

const BASE: string = (import.meta.env.VITE_ASSISTANT_URL ?? '').replace(/\/$/, '');
export const chainOnline = duelOnline;
const SET = 'niflaot:chain-duel-set';

/** Последний выбор: список, часть, имена — только на этом устройстве. */
export interface ChainSet {
  list?: string;
  part?: number;
  /** «Моя семья»: код цепочки (list `my`) */
  fam?: string;
  names?: [string, string];
}
export const chainSet = () => read<ChainSet>(SET, {});
export const saveChainSet = (s: ChainSet) => write(SET, { ...chainSet(), ...s });

export async function createChainDuel(list: string, part: number, lang: ChainLang, fam?: string): Promise<string> {
  const res = await fetch(`${BASE}/chain-duel/new`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ list, part, lang, ...(fam ? { fam } : {}) }) });
  if (!res.ok) throw new Error(`chain-duel/new: ${res.status}`);
  return ((await res.json()) as { code: string }).code;
}

export const useChainRoom = (code: string, pid: string) => useRoom<ChainDuelView>('chain-duel', code, pid);

export const LOCAL_PIDS = ['a', 'b'] as const;
export type ChainMsg = { t: string; k?: number; e?: number; list?: string; part?: number; fam?: string };

/** Игра на этом устройстве: та же комната в памяти страницы, таймер — по часам устройства. */
export function useLocalChain(list: string, part: number, lang: ChainLang, names: string[], solo: boolean, fam?: string) {
  const duel = useRef<ChainDuel | null>(null);
  const [, setN] = useState(0);
  const bump = () => setN((n) => n + 1);
  useEffect(() => {
    const now = Date.now();
    const d = newChainDuel('LOCAL', lang, list, part, now, Math.random, solo, fam);
    names.forEach((n, k) => join(d, LOCAL_PIDS[k], n, now));
    start(d, LOCAL_PIDS[0], now);
    duel.current = d;
    bump();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [list, part, lang, solo, fam]);
  useEffect(() => {
    const t = setInterval(() => {
      const d = duel.current;
      if (d && tick(d, Date.now())) bump();
    }, 250);
    return () => clearInterval(t);
  }, []);
  const act = useCallback((pid: string, m: ChainMsg) => {
    const d = duel.current;
    if (!d) return;
    const now = Date.now();
    const ok = m.t === 'pick' ? !!pick(d, pid, m.k, now) : m.t === 'ready' ? ready(d, pid, now) : m.t === 'again' ? again(d, pid, now) : m.t === 'react' ? react(d, pid, m.e, now) : false;
    if (ok) bump();
  }, []);
  const viewOf = (pid: string) => (duel.current ? chainDuelView(duel.current, Date.now(), pid) : null);
  return { viewOf, act, ready: !!duel.current };
}
