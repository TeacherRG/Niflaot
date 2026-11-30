/**
 * «Святой язык»: голос иврита (замечание методиста, владелец, 30.11.2026: «чтение учат без звука») — голос браузера
 * (speechSynthesis: только говорит, разрешений не просит, на сервер ничего не уходит). Израильское чтение — как в курсе.
 * Нет голоса иврита на устройстве — кнопки нет. Имена Всевышнего голос не произносит.
 */
import { useEffect, useState } from 'react';
import type { Item } from './lashon';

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
  if (LETTER_HE[item.key]) return LETTER_HE[item.key];
  if (item.key.startsWith('nk:')) return item.examples?.[0];
  if (/[׳\-…]/.test(item.he) || /יהוה|אלהים|אלקים/.test(item.he.replace(/[֑-ׇ]/g, ''))) return undefined;
  return item.he;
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
