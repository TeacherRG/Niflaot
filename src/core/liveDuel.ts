/**
 * «Правда или ложь» на сайте: колоды, комната вдвоём на сервере (assistant/src/duel.ts) и игра на этом устройстве
 * (одному или вдвоём на одном телефоне) — по одним правилам src/core/duel.ts. id игрока и имя — в localStorage,
 * по коду комнаты: перезагрузка возвращает в ту же игру.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { again, answer, duelView, join, newDuel, react, ready, start, tick, type Duel, type DuelView } from './duel';
import { validDeck, type QuizDeck } from './quizGame';
import type { DeckInfo } from './quizDecks';
import { storyDeckFor } from './storyQuiz';
import { readJSON as read, writeJSON as write } from './storage';

const BASE: string = (import.meta.env.VITE_ASSISTANT_URL ?? '').replace(/\/$/, '');
export const duelOnline = () => !!BASE;
const PLAYER = 'niflaot:duel-player';
const SET = 'niflaot:duel-set';

const root = () => (import.meta.env.DEV ? import.meta.env.BASE_URL : new URL('..', import.meta.url).href).replace(/\/?$/, '/');

/** Колоды — те же, что у «Викторины вместе» (`/quiz/index.json`): детям — Тора и своя «Еврейская библиотека». */
export async function loadDuelDecks(adults: boolean): Promise<DeckInfo[]> {
  const res = await fetch(`${root()}quiz/index.json`, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`quiz index: ${res.status}`);
  const all = (await res.json()) as DeckInfo[];
  const today = new Date().toLocaleDateString('sv');
  const books = (d: DeckInfo) => d.kind !== 'books' || (d.id === 'books-kids') === !adults;
  // the children: the Torah, their books, gematria and the words of all three levels
  const kids = (d: DeckInfo) => ['torah', 'stories', 'books', 'gematria', 'words'].includes(d.kind);
  // no letters theme in «Правда или ложь» (owner, 16.12.2026: «убери буквы»; the deck stays for «Викторина вместе»)
  return all.filter((d) => d.kind !== 'letters' && (adults || kids(d)) && books(d) && storyDeckFor(d, adults) && (!d.from || d.from <= today)).reverse();
}

/** Колода целиком — для игры на этом устройстве. */
export async function loadDeck(id: string, lang: string): Promise<QuizDeck> {
  const res = await fetch(`${root()}quiz/${lang}/${id}.json`);
  const d = res.ok ? validDeck(await res.json()) : null;
  if (!d) throw new Error('deck');
  const today = new Date().toLocaleDateString('sv');
  d.questions = d.questions.filter((q) => !q.d || q.d <= today);
  return d;
}

/** Последний выбор: колода, режим, имена — только на этом устройстве. */
export interface DuelSet {
  deck?: string;
  names?: [string, string];
}
export const duelSet = () => read<DuelSet>(SET, {});
export const saveDuelSet = (s: DuelSet) => write(SET, { ...duelSet(), ...s });

export async function createDuel(deck: string, lang: string): Promise<string> {
  const res = await fetch(`${BASE}/duel/new`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ deck, lang, today: new Date().toLocaleDateString('sv') }) });
  if (!res.ok) throw new Error(`duel/new: ${res.status}`);
  return ((await res.json()) as { code: string }).code;
}

/** id игрока в этой комнате и имя, которое он вводил в прошлый раз. */
export function duelPlayer(code: string): { pid: string; name: string } {
  const p = read<{ code?: string; pid?: string; name?: string }>(PLAYER, {});
  if (p.code === code && p.pid) return { pid: p.pid, name: p.name ?? '' };
  const pid = Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => (b % 36).toString(36)).join('');
  write(PLAYER, { code, pid, name: p.name ?? '' });
  return { pid, name: p.name ?? '' };
}
export const rememberDuelName = (code: string, pid: string, name: string) => write(PLAYER, { code, pid, name });

export type Status = 'connecting' | 'open' | 'lost' | 'closed';

/** Связь с комнатой «Правды или лжи». */
export const useDuelRoom = (code: string, pid: string) => useRoom<DuelView>('duel', code, pid);

/** Связь с комнатой (`/<path>/ws/<код>`): вид, отправка, состояние; обрыв — переподключение, возвращение на вкладку — сразу. */
export function useRoom<V extends { now: number }>(path: string, code: string, pid: string, onRelay?: (m: unknown) => void) {
  const relay = useRef(onRelay);
  relay.current = onRelay;
  const [view, setView] = useState<V | null>(null);
  const [status, setStatus] = useState<Status>('connecting');
  const [error, setError] = useState('');
  const offset = useRef(0);
  const ws = useRef<WebSocket | null>(null);
  useEffect(() => {
    let alive = true;
    let tries = 0;
    let ever = false;
    let timer: ReturnType<typeof setTimeout>;
    const connect = () => {
      const s = new WebSocket(`${BASE.replace(/^http/, 'ws')}/${path}/ws/${code}?pid=${pid}`);
      ws.current = s;
      s.onopen = () => {
        tries = 0;
        ever = true;
        setStatus('open');
      };
      s.onmessage = (e) => {
        const m = JSON.parse(String(e.data));
        // a message of another player that the room only passes on (the snakes of «Кто быстрее»)
        if ('relay' in m) return relay.current?.(m.relay);
        if (m.error) return setError(String(m.error));
        offset.current = m.now - Date.now();
        setError('');
        setView(m);
      };
      s.onclose = (e) => {
        if (!alive) return;
        if (e.code === 4000 || (!ever && tries >= 2)) return setStatus('closed');
        setStatus(ever ? 'lost' : 'connecting');
        timer = setTimeout(connect, Math.min(15000, 1000 * 2 ** tries++));
      };
    };
    connect();
    const wake = () => {
      if (document.visibilityState === 'visible' && ws.current && ws.current.readyState > 1) {
        clearTimeout(timer);
        connect();
      }
    };
    document.addEventListener('visibilitychange', wake);
    return () => {
      alive = false;
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', wake);
      ws.current?.close();
    };
  }, [path, code, pid]);
  const send = useCallback((m: object) => {
    if (ws.current?.readyState === 1) ws.current.send(JSON.stringify(m));
  }, []);
  return { view, status, error, send, offset };
}

/** вернулись от источника — столько ещё не листаем дальше сами */
const BACK_MS = 20_000;
export const LOCAL_PIDS = ['a', 'b'] as const;

/**
 * Игра на этом устройстве — одному или вдвоём на одном телефоне: та же комната, что на сервере, но в памяти страницы;
 * таймер — по часам устройства. `act(pid, сообщение)` — как сообщение по WebSocket.
 */
export function useLocalDuel(deck: QuizDeck | null, names: string[], solo: boolean) {
  const duel = useRef<Duel | null>(null);
  const hold = useRef(false);
  const [, setN] = useState(0);
  const bump = () => setN((n) => n + 1);
  useEffect(() => {
    if (!deck) return;
    const now = Date.now();
    const d = newDuel('LOCAL', '', deck, now, Math.random, solo);
    names.forEach((n, k) => join(d, LOCAL_PIDS[k], n, now));
    start(d, LOCAL_PIDS[0], now);
    duel.current = d;
    bump();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deck, solo]);
  useEffect(() => {
    const t = setInterval(() => {
      const d = duel.current;
      if (!d) return;
      const now = Date.now();
      // the source is being read («ⓘ», the lesson in another tab) — the next statement waits
      if (d.phase === 'reveal' && (hold.current || document.hidden)) d.deadline = Math.max(d.deadline, now + BACK_MS);
      if (tick(d, now)) bump();
    }, 250);
    // back from the lesson: the browser slows the timer of a hidden tab, so the time is given again here
    const back = () => {
      const d = duel.current;
      if (d?.phase === 'reveal') d.deadline = Math.max(d.deadline, Date.now() + BACK_MS);
    };
    document.addEventListener('visibilitychange', back);
    return () => {
      clearInterval(t);
      document.removeEventListener('visibilitychange', back);
    };
  }, []);
  const act = useCallback((pid: string, m: { t: string; i?: number; v?: boolean; e?: number }) => {
    const d = duel.current;
    if (!d) return;
    const now = Date.now();
    const ok =
      m.t === 'answer' ? answer(d, pid, m.i, m.v, now) : m.t === 'next' ? ready(d, pid, m.i, now) : m.t === 'again' ? again(d, pid, now) : m.t === 'react' ? react(d, pid, m.e, now) : false;
    if (ok) bump();
  }, []);
  const viewOf = (pid: string) => (duel.current ? duelView(duel.current, Date.now(), pid) : null);
  const setHold = useCallback((on: boolean) => void (hold.current = on), []);
  return { viewOf, act, hold: setHold, ready: !!duel.current };
}
