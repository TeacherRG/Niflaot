/** Live connection helpers for multiplayer dreidel rooms. */
import { useCallback, useEffect, useRef, useState } from 'react';
import { readJSON as read, writeJSON as write } from './storage';

const BASE: string = (import.meta.env?.VITE_ASSISTANT_URL ?? '').replace(/\/$/, '');
const HOSTS = 'niflaot:dreidel-host';
const PLAYER = 'niflaot:dreidel-player';

export const dreidelAvailable = () => !!BASE;
export async function createDreidelRoom(pe = false): Promise<string> {
  const response = await fetch(BASE + '/dreidel/new', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pe }) });
  if (!response.ok) throw new Error('Could not create dreidel room: ' + response.status);
  const { code, key } = await response.json() as { code: string; key: string };
  const rooms = read<Record<string, [string, number]>>(HOSTS, {});
  rooms[code] = [key, Date.now()];
  write(HOSTS, rooms);
  return code;
}
export const dreidelHostKey = (code: string) => read<Record<string, [string, number]>>(HOSTS, {})[code]?.[0];

export function dreidelPlayer(code: string): { pid: string; name: string } {
  const all = read<Record<string, { pid: string; name: string }>>(PLAYER, {});
  if (all[code]) return all[code];
  const pid = Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => (b % 36).toString(36)).join('');
  const value = { pid, name: '' };
  all[code] = value;
  write(PLAYER, all);
  return value;
}
export function saveDreidelName(code: string, name: string) {
  const all = read<Record<string, { pid: string; name: string }>>(PLAYER, {});
  if (!all[code]) all[code] = dreidelPlayer(code);
  all[code].name = name;
  write(PLAYER, all);
}

export type DreidelStatus = 'connecting' | 'open' | 'lost' | 'closed';
export type DreidelView = {
  code: string;
  phase: 'lobby' | 'playing' | 'final';
  players: { name: string; coins: number }[];
  count: number;
  /** the game was stopped by the host / by the room's time limit */
  ended?: 'host' | 'time' | 'rounds' | null;
  /** the round now and how many there are; the turn's deadline (server clock); «Ещё партию» is possible */
  round?: number;
  rounds?: number;
  turnEnd?: number | null;
  /** after a spin the game waits for the host's «Продолжать» */
  waiting?: boolean;
  /** house rules: coins each at the start, the dreidel of Israel (פ instead of ש) */
  start?: number;
  pe?: boolean;
  again?: boolean;
  pot: number;
  turnName: string | null;
  last: { id: number; name: string; face: 'נ' | 'ג' | 'ה' | 'ש'; delta: number; at: number; ante?: 'round' | 'empty'; auto?: boolean } | null;
  now: number;
  /** `gained` — Pelecoin credited to the account after the game; `capped` — today's limit of rewarded games is reached */
  me: { name: string; coins: number; canSpin: boolean; account?: boolean; gained?: number; capped?: boolean } | null;
};

export function useDreidelRoom(code: string, query: string | (() => Promise<string>)) {
  const [view, setView] = useState<DreidelView | null>(null);
  const [status, setStatus] = useState<DreidelStatus>('connecting');
  const [error, setError] = useState('');
  const ws = useRef<WebSocket | null>(null);
  const reconnectRef = useRef<() => void>(() => {});
  useEffect(() => {
    let alive = true;
    let tries = 0;
    let ever = false;
    let timer: ReturnType<typeof setTimeout>;
    const connect = async () => {
      try {
        const suffix = typeof query === 'function' ? await query() : query;
        if (!alive) return;
        const socket = new WebSocket(BASE.replace(/^http/, 'ws') + '/dreidel/ws/' + code + '?' + suffix);
        ws.current = socket;
        socket.onopen = () => { tries = 0; ever = true; setStatus('open'); };
        socket.onmessage = (event) => {
          const message = JSON.parse(String(event.data));
          if (message.error) { setError(String(message.error)); return; }
          setError('');
          setView(message as DreidelView);
        };
        socket.onclose = (event) => {
          if (!alive) return;
          if (event.code === 4000 || (!ever && tries >= 2)) { setStatus('closed'); return; }
          setStatus(ever ? 'lost' : 'connecting');
          timer = setTimeout(() => { void connect(); }, Math.min(15000, 1000 * 2 ** tries++));
        };
      } catch (error) {
        if (!alive) return;
        setError(error instanceof Error && error.message === 'escrow' ? 'escrow' : 'ticket');
        setStatus('closed');
      }
    };
    void connect();
    // A phone keeps a page in the background while its owner shares the link in WhatsApp; the socket may die there and still
    // look open («zombie»), so nothing comes any more — the host stayed in the lobby when the game began. Back on screen after
    // a few seconds away (or back online) — always connect afresh: the server sends the room at once.
    let hiddenAt = 0;
    const fresh = () => {
      const old = ws.current;
      if (old) { old.onclose = null; old.onmessage = null; try { old.close(); } catch {} }
      clearTimeout(timer);
      tries = 0;
      void connect();
    };
    reconnectRef.current = fresh;
    const wake = () => {
      if (document.visibilityState === 'hidden') { hiddenAt = Date.now(); return; }
      const dead = !ws.current || ws.current.readyState > 1;
      if (dead || (hiddenAt && Date.now() - hiddenAt > 3000)) fresh();
      hiddenAt = 0;
    };
    const online = () => fresh();
    document.addEventListener('visibilitychange', wake);
    window.addEventListener('online', online);
    return () => {
      alive = false; clearTimeout(timer); reconnectRef.current = () => {};
      document.removeEventListener('visibilitychange', wake); window.removeEventListener('online', online);
      ws.current?.close();
    };
  }, [code, query]);
  const send = useCallback((message: object) => {
    if (ws.current?.readyState === 1) ws.current.send(JSON.stringify(message));
  }, []);
  const reconnect = useCallback(() => reconnectRef.current(), []);
  return { view, status, error, send, reconnect };
}
