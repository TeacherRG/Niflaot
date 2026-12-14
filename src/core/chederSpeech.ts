/**
 * «Весёлый паровозик»: голос (src/core/cheder.ts). Иврит — как у «Святого языка» (src/core/heSpeech.ts), подсказки голубки — на языке
 * сайта, как озвучка Пророков и Писаний: запись Gemini TTS сервера (assistant/src/tts.ts); тексты сборка кладёт в
 * `/tts/<he|ru|en|de>/cheder.json` (scripts/prerender.ts), сервер берёт текст только оттуда. Первый слушатель ждёт запись не дольше
 * 4 с — потом говорит голос браузера (запись всё равно делается, в следующий раз — сразу). Нет ни сервера, ни голоса — занятие идёт
 * дальше по времени (текст на экране). Один голос на странице: новая фраза обрывает старую. `say` возвращает обещание, которое
 * исполняется, когда фраза кончилась или её оборвали (`stopCheder`).
 */
import { SOUND, partHash, softEdges } from './speech';
import { ashkenazi, type Pron } from './cheder';
import { softStop, steady } from './audioOut';

/** произношение иврита: «a» — ашкеназское (по умолчанию), «s» — сефардское; ставит страница из настроек родителя */
let pron: Pron = 'a';
export const setPron = (p: Pron) => void (pron = p);

const BASE = (import.meta.env?.VITE_ASSISTANT_URL ?? '').replace(/\/$/, '');
const SLUG = 'cheder';

export type ChLang = 'he' | 'ru' | 'en' | 'de';
const canSpeak = () => typeof window !== 'undefined' && 'speechSynthesis' in window;
const LANG_RE: Record<ChLang, RegExp> = { he: /^(he|iw)\b/i, ru: /^ru\b/i, en: /^en\b/i, de: /^de\b/i };
const voiceOf = (lang: ChLang) => (canSpeak() ? speechSynthesis.getVoices().find((v) => LANG_RE[lang].test(v.lang)) : undefined);

const ready = new Map<string, Promise<string>>();
function recording(lang: ChLang, text: string): Promise<string> {
  const key = `${lang}\n${text}`;
  let p = ready.get(key);
  if (!p) {
    p = partHash(lang, text)
      .then((h) => fetch(`${BASE}/tts/${lang}/${SLUG}/${h}.wav?c=${SOUND}`))
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
      .then((b) => URL.createObjectURL(new Blob([softEdges(new Uint8Array(b)) as BlobPart], { type: 'audio/wav' })));
    p.catch(() => ready.delete(key));
    ready.set(key, p);
  }
  return p;
}

let audio: HTMLAudioElement | null = null;
let turn = 0;
let done: (() => void) | null = null;
const subs = new Set<(on: boolean) => void>();
const tell = (on: boolean) => subs.forEach((f) => f(on));

/** говорит ли голубка (для анимации) */
export function onSpeaking(f: (on: boolean) => void) {
  subs.add(f);
  return () => void subs.delete(f);
}

export function stopCheder() {
  turn++;
  // плавно: оборванная на середине волна — щелчок (src/core/audioOut.ts)
  softStop(audio);
  try {
    if (canSpeak()) speechSynthesis.cancel();
  } catch {}
  done?.();
  done = null;
  tell(false);
}

/** примерная длина фразы — если голоса нет совсем */
const guess = (lang: ChLang, text: string, slow: boolean) => (600 + text.length * (lang === 'he' ? 150 : 65)) * (slow ? 1.25 : 1);

function browser(lang: ChLang, text: string, slow: boolean, me: number, finish: () => void) {
  const v = voiceOf(lang);
  if (!v) return void setTimeout(finish, guess(lang, text, slow));
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/[֑-ֽ֯׀׃]/g, ''));
    u.voice = v;
    u.lang = v.lang;
    u.rate = lang === 'he' ? (slow ? 0.6 : 0.8) : 0.95;
    u.pitch = 1.1;
    u.onend = finish;
    u.onerror = finish;
    if (me === turn) speechSynthesis.speak(u);
    // safety: some browsers never fire `end`
    setTimeout(finish, guess(lang, text, slow) * 2 + 4000);
  } catch {
    setTimeout(finish, guess(lang, text, slow));
  }
}

/** сказать фразу: иврит (`he`) или подсказку голубки на языке сайта; `slow` — медленнее (новое слово) */
export function say(text: string, slow = false, lang: ChLang = 'he'): Promise<void> {
  if (lang === 'he' && pron === 'a') text = ashkenazi(text);
  stopCheder();
  const me = turn;
  return new Promise<void>((resolve) => {
    let over = false;
    const finish = () => {
      if (over) return;
      over = true;
      if (me === turn) tell(false);
      if (done === finish) done = null;
      resolve();
    };
    done = finish;
    tell(true);
    if (!BASE) return browser(lang, text, slow, me, finish);
    let used = false;
    const fallback = () => {
      if (used || me !== turn) return;
      used = true;
      browser(lang, text, slow, me, finish);
    };
    const timer = setTimeout(fallback, 4000);
    recording(lang, text).then(
      (url) => {
        if (used || me !== turn) return;
        used = true;
        clearTimeout(timer);
        const a = (audio ??= new Audio());
        a.src = url;
        a.playbackRate = slow ? 0.8 : 1;
        a.onended = finish;
        a.onerror = finish;
        steady(a);
        a.play().catch(finish);
      },
      () => {
        clearTimeout(timer);
        fallback();
      },
    );
  });
}

/** есть ли чем говорить: сервер записей или голос иврита браузера */
export const hasVoice = () => !!BASE || !!voiceOf('he');
