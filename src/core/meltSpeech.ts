/**
 * «Тающий стих»: голос стиха (владелец, 10.12.2026: «подключить озвучку ко всем видам стихов»). Как у «Святого языка»
 * (src/core/heSpeech.ts): запись Gemini TTS сервера (assistant/src/tts.ts, язык `he`); тексты сборка пишет в `/tts/he/melt-*.json`
 * (scripts/prerender.ts): `melt-texts` — подборка «Наизусть» (каждый стих и весь текст), `melt-pr<глава>`, `melt-ps<глава>` — стихи
 * Мишлей и Теґилим. Первый слушатель ждёт запись, дальше все слушают готовую; нет сервера или запись не вышла — голос браузера.
 * Имена — как при учёбе (Ашем, Элоким — `heSpoken`), знаки кантилляции не читаются.
 */
import { useEffect, useReducer, useRef } from 'react';
import { SOUND, partHash, softEdges } from './speech';
import { heSpoken } from './tanakhNarration';
import { speakHe, useHeVoice } from './heSpeech';
import { softStop, steady } from './audioOut';

const BASE = (import.meta.env?.VITE_ASSISTANT_URL ?? '').replace(/\/$/, '');

/** what the voice says: the cantillation dropped, the Names as in learning */
export const meltSpoken = (he: string): string => heSpoken(he.replace(/[֑-ֽ֯]/g, '')).trim();
/** the file of the worker's texts: a chapter of Mishlei / Tehillim, or the collection «Наизусть» */
export const meltSlug = (textId: string): string => (/^(pr|ps)\d+$/.test(textId) ? `melt-${textId}` : 'melt-texts');

const ready = new Map<string, Promise<string>>();
function recording(slug: string, text: string): Promise<string> {
  const key = `${slug}\n${text}`;
  let p = ready.get(key);
  if (!p) {
    p = partHash('he', text)
      .then((h) => fetch(`${BASE}/tts/he/${slug}/${h}.wav?c=${SOUND}`))
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
      // soft edges: a sound that starts at full loudness clicks as the player starts (src/core/speech.ts, softEdges)
      .then((b) => URL.createObjectURL(new Blob([softEdges(new Uint8Array(b)) as BlobPart], { type: 'audio/wav' })));
    p.catch(() => ready.delete(key));
    ready.set(key, p);
  }
  return p;
}

export type SayState = 'idle' | 'wait' | 'play';
let audio: HTMLAudioElement | null = null;
let turn = 0;
/** what is said now: whose turn and in what state (one voice on the page — a new verse stops the last) */
let cur: { who: number; s: SayState } = { who: 0, s: 'idle' };
const subs = new Set<() => void>();
const tell = (s: SayState, who: number) => {
  if (who !== turn) return;
  cur = { who, s };
  subs.forEach((f) => f());
};

/** stop whatever a verse is saying */
export function stopMelt() {
  turn++;
  softStop(audio);
  try {
    speechSynthesis?.cancel();
  } catch {}
  tell('idle', turn);
}

/** say a verse (or a whole text): the recording, else the browser's voice; returns its turn */
function say(textId: string, he: string): number {
  stopMelt();
  const me = turn;
  const text = meltSpoken(he);
  if (!text) return me;
  const browser = () => {
    if (me !== turn) return;
    speakHe(text);
    tell('idle', me);
  };
  if (!BASE) {
    browser();
    return me;
  }
  tell('wait', me);
  recording(meltSlug(textId), text).then((url) => {
    if (me !== turn) return;
    audio ??= new Audio();
    audio.src = url;
    audio.onended = () => tell('idle', me);
    steady(audio);
    audio.play().then(
      () => tell('play', me),
      () => tell('idle', me),
    );
  }, browser);
  return me;
}

/** is there a voice at all: the worker, or a Hebrew voice of the browser */
export function useCanSayMelt(): boolean {
  const voice = useHeVoice();
  return !!BASE || voice;
}

/** a 🔊 button: say / stop; its state — waiting for the recording or playing (only while this button's verse is said) */
export function useSayMelt(): { state: SayState; toggle: (textId: string, he: string) => void } {
  const [, force] = useReducer((x: number) => x + 1, 0);
  const mine = useRef(-1);
  useEffect(() => {
    subs.add(force);
    return () => {
      subs.delete(force);
      if (cur.who === mine.current && cur.s !== 'idle') stopMelt();
    };
  }, []);
  const state: SayState = cur.who === mine.current ? cur.s : 'idle';
  const toggle = (textId: string, he: string) => {
    if (state !== 'idle') stopMelt();
    else mine.current = say(textId, he);
  };
  return { state, toggle };
}
