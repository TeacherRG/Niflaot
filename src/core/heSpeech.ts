/**
 * «Святой язык»: голос иврита (замечание методиста, владелец, 30.11.2026: «чтение учат без звука»; «используй мой API Gemini»).
 * Запись — Gemini TTS сервера (assistant/src/tts.ts, язык `he`): тексты курса сборка пишет в `/tts/he/<slug>.json`
 * (scripts/prerender.ts, `lashonTexts`), сервер берёт текст только оттуда; первый ученик ждёт запись (несколько секунд),
 * дальше все слушают готовую. Нет сервера, лимит или запись не успела — голос браузера (speechSynthesis: только говорит,
 * разрешений не просит). Израильское чтение — как в курсе. Имена Всевышнего не произносятся.
 */
import { useEffect, useState } from 'react';
import type { Item } from './lashon';
import { SOUND, partHash, softEdges } from './speech';
import { alefBet } from './alefBet';
import { steady } from './audioOut';

/** тренажёр «Алеф-бет»: ключ `ab:<буква>` → название и слог */
const AB = new Map(alefBet('ru').map((x) => [x.key, x.say]));

const BASE = (import.meta.env?.VITE_ASSISTANT_URL ?? '').replace(/\/$/, '');

/** названия букв на иврите — голос читает их правильно (одна буква с огласовкой — не всегда) */
const LETTER_HE: Record<string, string> = {
  א: 'אָלֶף', ב: 'בֵּית', ג: 'גִּימֶל', ד: 'דָּלֶת', ה: 'הֵא', ו: 'וָו', ז: 'זַיִן', ח: 'חֵית', ט: 'טֵית', י: 'יוּד', כ: 'כַּף',
  ל: 'לָמֶד', מ: 'מֵם', נ: 'נוּן', ס: 'סָמֶךְ', ע: 'עַיִן', פ: 'פֵּא', צ: 'צָדִי', ק: 'קוּף', ר: 'רֵישׁ', ש: 'שִׁין', ת: 'תָּו',
  ך: 'כַּף סוֹפִית', ם: 'מֵם סוֹפִית', ן: 'נוּן סוֹפִית', ף: 'פֵּא סוֹפִית', ץ: 'צָדִי סוֹפִית',
};

const canSpeak = () => typeof window !== 'undefined' && 'speechSynthesis' in window;
const heVoice = () => (canSpeak() ? speechSynthesis.getVoices().find((v) => /^(he|iw)\b/i.test(v.lang)) : undefined);

/** есть ли на устройстве голос иврита (голоса приходят не сразу — ждём `voiceschanged`) */
export function useHeVoice(): boolean {
  const [ok, setOk] = useState(() => !!heVoice());
  useEffect(() => {
    if (!canSpeak() || ok) return;
    const on = () => setOk(!!heVoice());
    speechSynthesis.addEventListener('voiceschanged', on);
    on();
    return () => speechSynthesis.removeEventListener('voiceschanged', on);
  }, [ok]);
  return ok;
}

/** что произнести у элемента урока: у буквы — её название, у огласовки — слоги с ней, иначе — само слово; Имя — ничего */
export function sayOf(item: Item): string | undefined {
  if (AB.has(item.key)) return AB.get(item.key);
  if (LETTER_HE[item.key]) return LETTER_HE[item.key];
  if (item.key.startsWith('nk:')) return item.examples?.[0];
  const text = item.say ?? item.he;
  if (/[׳\-…]/.test(text) || /יהוה|אלהים|אלקים/.test(text.replace(/[֑-ׇ]/g, ''))) return undefined;
  return text;
}

/** файл записей, где лежит текст элемента (у сервера — один «диктор» на файл): буквы, чтение, слова по номеру, слова Торы */
export function lashonSlug(key: string): string {
  if (/^[\u05D0-\u05EA]$/.test(key) || key.startsWith('ab:')) return 'lashon-abc';
  if (/^(nk|sy):/.test(key)) return 'lashon-read';
  const n = key.replace(/^(rw|rf):/, '');
  if (/^\d+$/.test(n)) return `lashon-w${Number(n) % 16}`;
  return 'lashon-torah';
}

/** есть ли чем говорить: сервер записей или голос иврита браузера */
export function useCanSay(): boolean {
  const voice = useHeVoice();
  return !!BASE || voice;
}

const ready = new Map<string, Promise<string>>();
function recording(item: Item, text: string): Promise<string> {
  let p = ready.get(text);
  if (!p) {
    p = partHash('he', text)
      .then((h) => fetch(`${BASE}/tts/he/${lashonSlug(item.key)}/${h}.wav?c=${SOUND}`))
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
      // soft edges: a sound that starts at full loudness clicks as the player starts (src/core/speech.ts, softEdges)
      .then((b) => URL.createObjectURL(new Blob([softEdges(new Uint8Array(b)) as BlobPart], { type: 'audio/wav' })));
    p.catch(() => ready.delete(text));
    ready.set(text, p);
  }
  return p;
}
let audio: HTMLAudioElement | null = null;
let turn = 0;

/**
 * произнести элемент: запись Gemini; `auto` (новая карточка) — только если запись пришла за 3 с (иначе карточка уже
 * пройдена; запись всё равно делается — в следующий раз будет сразу), без неё — голос браузера
 */
export function sayItem(item: Item, auto = false) {
  const text = sayOf(item);
  if (!text) return;
  const me = ++turn;
  if (!BASE) return speakHe(text);
  const t0 = Date.now();
  recording(item, text).then(
    (url) => {
      if (me !== turn || (auto && Date.now() - t0 > 3000)) return;
      try {
        speechSynthesis?.cancel();
      } catch {}
      const a = (audio ??= new Audio());
      const go = () => {
        if (me !== turn) return;
        a.volume = 1;
        a.src = url;
        steady(a);
        a.play().catch(() => {});
      };
      // the sound before is still playing (a quick tap on the next letter): cut in the middle of a sound is a click —
      // it fades out in 40 ms first (on an iPhone the volume is read-only: there it is cut at once)
      if (a.paused || a.ended) return go();
      const from = performance.now();
      const step = () => {
        const k = 1 - (performance.now() - from) / 40;
        if (k <= 0 || me !== turn) return a.pause(), go();
        a.volume = k * k;
        requestAnimationFrame(step);
      };
      step();
    },
    () => me === turn && speakHe(text),
  );
}

export function speakHe(text: string) {
  const v = heVoice();
  if (!v) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/[֑-ֽ֯׀׃]/g, ''));
    u.voice = v;
    u.lang = v.lang;
    u.rate = 0.8;
    speechSynthesis.speak(u);
  } catch {}
}
