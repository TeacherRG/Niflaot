/**
 * «Весёлый паровозик»: голос (src/core/cheder.ts). Как у «Святого языка» (src/core/heSpeech.ts): запись Gemini TTS сервера
 * (assistant/src/tts.ts, язык `he`); все тексты сборка кладёт в `/tts/he/cheder.json` (scripts/prerender.ts). Первый слушатель
 * ждёт запись не дольше 4 с — потом говорит голос браузера (запись всё равно делается, в следующий раз — сразу). Нет ни сервера,
 * ни голоса иврита — занятие идёт дальше по времени (текст на экране). Один голос на странице: новая фраза обрывает старую.
 * `say` возвращает обещание, которое исполняется, когда фраза кончилась или её оборвали (`stopCheder`).
 */
import { partHash, softEdges } from './speech';

const BASE = (import.meta.env?.VITE_ASSISTANT_URL ?? '').replace(/\/$/, '');
const SLUG = 'cheder';

const canSpeak = () => typeof window !== 'undefined' && 'speechSynthesis' in window;
const heVoice = () => (canSpeak() ? speechSynthesis.getVoices().find((v) => /^(he|iw)\b/i.test(v.lang)) : undefined);

const ready = new Map<string, Promise<string>>();
function recording(text: string): Promise<string> {
  let p = ready.get(text);
  if (!p) {
    p = partHash('he', text)
      .then((h) => fetch(`${BASE}/tts/he/${SLUG}/${h}.wav`))
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
      .then((b) => URL.createObjectURL(new Blob([softEdges(new Uint8Array(b)) as BlobPart], { type: 'audio/wav' })));
    p.catch(() => ready.delete(text));
    ready.set(text, p);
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
  try {
    audio?.pause();
  } catch {}
  try {
    if (canSpeak()) speechSynthesis.cancel();
  } catch {}
  done?.();
  done = null;
  tell(false);
}

/** примерная длина фразы — если голоса нет совсем */
const guess = (text: string, slow: boolean) => (600 + text.replace(/[^א-ת]/g, '').length * 170) * (slow ? 1.25 : 1);

function browser(text: string, slow: boolean, me: number, finish: () => void) {
  const v = heVoice();
  if (!v) return void setTimeout(finish, guess(text, slow));
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/[֑-ֽ֯׀׃]/g, ''));
    u.voice = v;
    u.lang = v.lang;
    u.rate = slow ? 0.6 : 0.8;
    u.pitch = 1.1;
    u.onend = finish;
    u.onerror = finish;
    if (me === turn) speechSynthesis.speak(u);
    // safety: some browsers never fire `end`
    setTimeout(finish, guess(text, slow) * 2 + 4000);
  } catch {
    setTimeout(finish, guess(text, slow));
  }
}

/** сказать фразу на иврите; `slow` — медленнее (для нового слова) */
export function say(text: string, slow = false): Promise<void> {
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
    if (!BASE) return browser(text, slow, me, finish);
    let used = false;
    const fallback = () => {
      if (used || me !== turn) return;
      used = true;
      browser(text, slow, me, finish);
    };
    const timer = setTimeout(fallback, 4000);
    recording(text).then(
      (url) => {
        if (used || me !== turn) return;
        used = true;
        clearTimeout(timer);
        const a = (audio ??= new Audio());
        a.src = url;
        a.playbackRate = slow ? 0.8 : 1;
        a.onended = finish;
        a.onerror = finish;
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
export const hasVoice = () => !!BASE || !!heVoice();
