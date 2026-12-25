/**
 * «Профессиональная притча» (MashalPage.tsx): карточка дня, выбранная профессия, отметка «пройдено», притча от ИИ.
 * Правила — mashalRules.ts. Карточка — public/maamarim/<маамар>/mashal/<NN>.json (пока только по-русски).
 * Профессия — `niflaot:profession` = {id?, own?}: только на устройстве. Отметки — `niflaot:mashal-done` =
 * {"<маамар>:<день>": время в с}: синхронизируются, как `niflaot:maamar-done`.
 * История для своей профессии — сервер проекта (assistant/src/mashal.ts): POST /mashal; ответ помнится на устройстве.
 * Где остановились — `niflaot:mashal-run` (одна игра, последняя): только на устройстве.
 * Аудиоквест — список готовых записей `…/mashal/audio.json` и выбор «Читать / Слушать» `niflaot:mashal-voice` (на устройстве).
 */
import { useCallback, useEffect, useState } from 'react';
import { localToday, root } from './tanakh';
import { markStudied } from './habit';
import { earn } from './coins';
import { ASSISTANT_URL } from './assistant';
import { dayOn } from './maamar';
import { MAAMARIM, dayFile, maamarById, type Maamar } from '../maamarim';
import { cardStamp, cleanProfession, parableProblems, professionKey, PROFESSIONS, type MashalCard, type ProId, type ProParable } from './mashalRules';
import type { AudioManifest } from './mashalAudio';

/** маамар игры: названный в адресе, а без него — последний, к которому есть карточки */
export const gameMaamar = (id?: string): Maamar => maamarById(id) ?? [...MAAMARIM].reverse().find((m) => m.mashal?.length) ?? MAAMARIM[MAAMARIM.length - 1];
/**
 * День игры: названный в адресе, а без него — день общего плана маамара, к которому есть карточка (до начала — первый).
 * Одинаково на странице игры и на её листе для печати.
 */
export function gameDay(m: Maamar, asked?: number, today = localToday()): number {
  const days = m.mashal ?? [];
  const plan = dayOn(m, today);
  return Math.max(1, Math.min(m.days.length, asked ?? [...days].reverse().find((d) => d <= plan) ?? days[0] ?? 1));
}

export const loadMashalCard = (id: string, day: number): Promise<MashalCard | null> =>
  fetch(`${root()}maamarim/${id}/mashal/${dayFile(day)}.json`).then(
    (r) => (r.ok ? (r.json() as Promise<MashalCard>).catch(() => null) : null),
    () => null,
  );

// ——— аудиоквест: список готовых записей голоса и выбор «Читать / Слушать» ———
/** список записей маамара (public/maamarim/<маамар>/mashal/audio.json); нет его — null: игра без голоса */
const audioLists = new Map<string, Promise<AudioManifest | null>>();
export function loadMashalAudio(id: string): Promise<AudioManifest | null> {
  let p = audioLists.get(id);
  if (!p) {
    p = fetch(`${root()}maamarim/${id}/mashal/audio.json`).then(
      (r) => (r.ok ? (r.json() as Promise<AudioManifest>).then((m) => (m && m.v === 1 && typeof m.base === 'string' && m.files ? m : null)).catch(() => null) : null),
      () => null,
    );
    audioLists.set(id, p);
  }
  return p;
}
/** как играть: читать или слушать (аудиоквест) — выбор на первом экране игры; только на устройстве */
export const MASHAL_VOICE_KEY = 'niflaot:mashal-voice';
export function readVoiceMode(): boolean {
  try {
    return localStorage.getItem(MASHAL_VOICE_KEY) === '1';
  } catch {
    return false;
  }
}
export function saveVoiceMode(on: boolean) {
  try {
    if (on) localStorage.setItem(MASHAL_VOICE_KEY, '1');
    else localStorage.removeItem(MASHAL_VOICE_KEY);
  } catch {}
}

// ——— профессия ———
export const PROFESSION_KEY = 'niflaot:profession';
const PRO_EVENT = 'niflaot:profession';
export type Profession = { id: ProId } | { own: string };
export function readProfession(): Profession | null {
  try {
    const s = JSON.parse(localStorage.getItem(PROFESSION_KEY) ?? 'null');
    if (s && (PROFESSIONS as readonly string[]).includes(s.id)) return { id: s.id };
    const own = s && cleanProfession(s.own);
    return own ? { own } : null;
  } catch {
    return null;
  }
}
export function saveProfession(p: Profession | null) {
  try {
    if (p) localStorage.setItem(PROFESSION_KEY, JSON.stringify(p));
    else localStorage.removeItem(PROFESSION_KEY);
  } catch {}
  window.dispatchEvent(new Event(PRO_EVENT));
}
export function useProfession(): Profession | null {
  const [p, set] = useState(readProfession);
  useEffect(() => {
    const on = () => set(readProfession());
    window.addEventListener(PRO_EVENT, on);
    window.addEventListener('storage', on);
    return () => {
      window.removeEventListener(PRO_EVENT, on);
      window.removeEventListener('storage', on);
    };
  }, []);
  return p;
}

// ——— пройдено ———
export const MASHAL_DONE_KEY = 'niflaot:mashal-done';
const DONE_EVENT = 'niflaot:mashal-done';
export const mashalKey = (id: string, day: number) => `${id}:${day}`;
export function readMashalDone(): Record<string, number> {
  try {
    const s = JSON.parse(localStorage.getItem(MASHAL_DONE_KEY) ?? 'null');
    return s && typeof s === 'object' ? s : {};
  } catch {
    return {};
  }
}
export function useMashalDone(): [Record<string, number>, (id: string, day: number) => void] {
  const [s, set] = useState(readMashalDone);
  useEffect(() => {
    const on = () => set(readMashalDone());
    window.addEventListener(DONE_EVENT, on);
    window.addEventListener('storage', on);
    return () => {
      window.removeEventListener(DONE_EVENT, on);
      window.removeEventListener('storage', on);
    };
  }, []);
  const mark = useCallback((id: string, day: number) => {
    const x = readMashalDone();
    if ((x[mashalKey(id, day)] ?? 0) > 0) return;
    x[mashalKey(id, day)] = Math.floor(Date.now() / 1000);
    try {
      localStorage.setItem(MASHAL_DONE_KEY, JSON.stringify(x));
    } catch {}
    window.dispatchEvent(new Event(DONE_EVENT));
    markStudied();
    earn('answer', `pm:${id}:${day}`);
  }, []);
  return [s, mark];
}

// ——— где остановились ———
/**
 * Начатая игра дня: шаг, на котором читатель и до которого дошёл, ответ на вопрос (найден ли верный и какие варианты уже
 * отброшены), сколько пар соединено (пары — на притче самой главы, одни для всех профессий) и какие профессии сегодня уже
 * смотрели. Вышел посреди игры — на первом экране «Продолжить». Помнится одна игра — последняя; только на устройстве.
 */
export const MASHAL_RUN_KEY = 'niflaot:mashal-run';
export interface MashalRun {
  /** `<маамар>:<день>` */
  k: string;
  step: number;
  far: number;
  ok: boolean;
  no: number[];
  /** пар соединено */
  j: number;
  seen: string[];
}
const int = (x: unknown, lo: number, hi: number) => (typeof x === 'number' && Number.isInteger(x) ? Math.max(lo, Math.min(hi, x)) : lo);
export function readRun(id: string, day: number): MashalRun | null {
  try {
    const s = JSON.parse(localStorage.getItem(MASHAL_RUN_KEY) ?? 'null');
    if (!s || typeof s !== 'object' || s.k !== mashalKey(id, day)) return null;
    const far = int(s.far, 1, 5);
    // a game begun before 24.12.2026 kept the pairs by profession (`m`): the most of them is taken
    const old = s.m && typeof s.m === 'object' ? Math.max(0, ...Object.values(s.m).slice(0, 24).map((n) => int(n, 0, 12))) : 0;
    return {
      k: s.k,
      step: Math.min(int(s.step, 1, 5), far),
      far,
      ok: s.ok === true,
      no: Array.isArray(s.no) ? s.no.filter((x: unknown) => typeof x === 'number' && Number.isInteger(x) && x >= 0 && x < 8).slice(0, 8) : [],
      j: 'j' in s ? int(s.j, 0, 12) : old,
      seen: Array.isArray(s.seen) ? s.seen.filter((x: unknown) => typeof x === 'string').map((x: string) => x.slice(0, 60)).slice(0, 24) : [],
    };
  } catch {
    return null;
  }
}
export function saveRun(r: MashalRun) {
  try {
    localStorage.setItem(MASHAL_RUN_KEY, JSON.stringify(r));
  } catch {}
}
export function clearRun() {
  try {
    localStorage.removeItem(MASHAL_RUN_KEY);
  } catch {}
}

// ——— притча своей профессии: сервер проекта ———
/** есть ли у сайта сервер, который составит притчу для любой профессии */
export const AI_PARABLES = !!ASSISTANT_URL;
const server = () => `${ASSISTANT_URL.replace(/\/$/, '')}/mashal`;
/**
 * Составляет ли сервер притчи прямо сейчас (GET /mashal → {ai}: лимит не «0» и ключ ИИ работает). «Другая профессия»
 * предлагается только тогда: поле, которое может ответить лишь отказом, — обещание, которого сайт не держит
 * (24.12.2026 ключ сервера оказался отклонён, а поле стояло). Спрашивается раз за заход на страницу.
 */
let ready: Promise<boolean> | null = null;
const READY_EVENT = 'niflaot:mashal-ready';
export const aiReady = (): Promise<boolean> =>
  (ready ??= !AI_PARABLES
    ? Promise.resolve(false)
    : fetch(server())
        .then((r) => (r.ok ? (r.json() as Promise<{ ai?: boolean }>) : null))
        .then(
          (x) => x?.ai === true,
          () => false,
        ));
/** null — ещё не знаем (поле пока не показывается) */
export function useAiReady(): boolean | null {
  const [x, set] = useState<boolean | null>(AI_PARABLES ? null : false);
  useEffect(() => {
    let live = true;
    const ask = () => void aiReady().then((v) => live && set(v));
    ask();
    window.addEventListener(READY_EVENT, ask);
    return () => {
      live = false;
      window.removeEventListener(READY_EVENT, ask);
    };
  }, []);
  return x;
}
const AI_KEY = 'niflaot:mashal-ai';
const AI_KEEP = 24;
type AiStore = Record<string, ProParable & { t: number }>;
// with the card's stamp: a card that was corrected later must not meet a parable composed for its old statements
const aiId = (id: string, day: number, card: MashalCard, profession: string) => `${id}:${day}:${cardStamp(card)}:${professionKey(profession)}`;
function readAi(): AiStore {
  try {
    const s = JSON.parse(localStorage.getItem(AI_KEY) ?? 'null');
    return s && typeof s === 'object' ? s : {};
  } catch {
    return {};
  }
}
/** not — «это не профессия»; busy — лимит дня или модель занята; off — притчи сейчас не составляются; fail — не получилось */
export type Asked = { ok: true; parable: ProParable } | { ok: false; why: 'not' | 'busy' | 'off' | 'fail' };
/**
 * Притча для профессии, которой нет среди готовых: сервер составляет её по карточке дня (карточку он берёт с сайта сам —
 * от нас уходят только маамар, день и слово профессии). Ответ проверяется ещё раз здесь и помнится на устройстве.
 */
export async function askParable(id: string, day: number, profession: string, card: MashalCard): Promise<Asked> {
  const key = aiId(id, day, card, profession);
  const had = readAi()[key];
  if (had && !parableProblems(had).length) return { ok: true, parable: { text: had.text } };
  if (!AI_PARABLES) return { ok: false, why: 'off' };
  try {
    const res = await fetch(server(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ maamar: id, day, lang: 'ru', profession }),
    });
    if (res.status === 503 && ((await res.json().catch(() => null)) as { error?: string } | null)?.error === 'off') {
      // сервер больше не составляет притч: поле «Другая профессия» убирается и у выбора профессии
      ready = Promise.resolve(false);
      window.dispatchEvent(new Event(READY_EVENT));
      return { ok: false, why: 'off' };
    }
    if (res.status === 429 || res.status === 503) return { ok: false, why: 'busy' };
    if (!res.ok) return { ok: false, why: 'fail' };
    const out = (await res.json()) as { ok?: boolean; text?: string };
    if (!out.ok) return { ok: false, why: 'not' };
    const parable = { text: String(out.text ?? '') };
    if (parableProblems(parable).length) return { ok: false, why: 'fail' };
    try {
      const all = readAi();
      all[key] = { ...parable, t: Math.floor(Date.now() / 1000) };
      const keep = Object.entries(all).sort((a, b) => b[1].t - a[1].t).slice(0, AI_KEEP);
      localStorage.setItem(AI_KEY, JSON.stringify(Object.fromEntries(keep)));
    } catch {}
    return { ok: true, parable };
  } catch {
    return { ok: false, why: 'fail' };
  }
}
