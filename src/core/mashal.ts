/**
 * «Профессиональная притча» (MashalPage.tsx): карточка дня, выбранная профессия, отметка «пройдено», притча от ИИ.
 * Правила — mashalRules.ts. Карточка — public/maamarim/<маамар>/mashal/<NN>.json (пока только по-русски).
 * Профессия — `niflaot:profession` = {id?, own?}: только на устройстве. Отметки — `niflaot:mashal-done` =
 * {"<маамар>:<день>": время в с}: синхронизируются, как `niflaot:maamar-done`.
 * Притча для своей профессии — сервер проекта (assistant/src/mashal.ts): POST /mashal; ответ помнится на устройстве.
 */
import { useCallback, useEffect, useState } from 'react';
import { root } from './tanakh';
import { markStudied } from './habit';
import { earn } from './coins';
import { ASSISTANT_URL } from './assistant';
import { dayFile } from '../maamarim';
import { cardStamp, cleanProfession, parableProblems, professionKey, PROFESSIONS, type MashalCard, type ProId, type ProParable } from './mashalRules';

export const loadMashalCard = (id: string, day: number): Promise<MashalCard | null> =>
  fetch(`${root()}maamarim/${id}/mashal/${dayFile(day)}.json`).then(
    (r) => (r.ok ? (r.json() as Promise<MashalCard>).catch(() => null) : null),
    () => null,
  );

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

// ——— притча своей профессии: сервер проекта ———
/** есть ли у сайта сервер, который составит притчу для любой профессии */
export const AI_PARABLES = !!ASSISTANT_URL;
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
export type Asked = { ok: true; parable: ProParable } | { ok: false; why: 'not' | 'busy' | 'fail' };
/**
 * Притча для профессии, которой нет среди готовых: сервер составляет её по карточке дня (карточку он берёт с сайта сам —
 * от нас уходят только маамар, день и слово профессии). Ответ проверяется ещё раз здесь и помнится на устройстве.
 */
export async function askParable(id: string, day: number, profession: string, card: MashalCard): Promise<Asked> {
  const pairs = card.pairs.length;
  const key = aiId(id, day, card, profession);
  const had = readAi()[key];
  if (had && !parableProblems(had, pairs).length) return { ok: true, parable: { text: had.text, pairs: had.pairs } };
  if (!AI_PARABLES) return { ok: false, why: 'fail' };
  try {
    const res = await fetch(`${ASSISTANT_URL.replace(/\/$/, '')}/mashal`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ maamar: id, day, lang: 'ru', profession }),
    });
    if (res.status === 429 || res.status === 503) return { ok: false, why: 'busy' };
    if (!res.ok) return { ok: false, why: 'fail' };
    const out = (await res.json()) as { ok?: boolean; text?: string; pairs?: string[] };
    if (!out.ok) return { ok: false, why: 'not' };
    const parable = { text: String(out.text ?? ''), pairs: Array.isArray(out.pairs) ? out.pairs.map(String) : [] };
    if (parableProblems(parable, pairs).length) return { ok: false, why: 'fail' };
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
