/**
 * The Hebrew voice of the browser for «Святой язык — уроки» (owner, 30.11.2026: a language course without sound): the word on
 * the card of a new word, a 🔊 next to a word, «Что прозвучало?». No permission — speechSynthesis only speaks; no voice on the
 * device (many Android phones, Firefox) — no button and no listening questions. The voice reads as Hebrew is read today in
 * Israel (sefardi-modern), not the Ashkenazi reading of the Tehillim pages — said once in the course. A Name of the Al-mighty
 * is never spoken.
 */
import { useEffect, useState } from 'react';

const isHe = (v: SpeechSynthesisVoice) => /^(he|iw)\b/i.test(v.lang ?? '');
function voice(): SpeechSynthesisVoice | undefined {
  try {
    return speechSynthesis.getVoices().find(isHe);
  } catch {
    return undefined;
  }
}
const supported = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

/** a Name (or a form of it) — not spoken */
export const isDivineName = (w: string) =>
  /יהוה|יהו?ה|ה׳|[׳]|^[ובלכמה]*א-?ל(ה|ק)(ים|י|ינו|יך|יכם|יהם)?$|צב-?אות|^[ובלכמה]*אדנ?י$|^[ובלכמה]*שדי$/.test(w.replace(/[֑-ׇ]/g, ''));

/** the device has a Hebrew voice (the voices come a moment after the page — the hook updates) */
export function useHeVoice(): boolean {
  const [ok, setOk] = useState(() => supported() && !!voice());
  useEffect(() => {
    if (!supported()) return;
    const on = () => setOk(!!voice());
    on();
    speechSynthesis.addEventListener?.('voiceschanged', on);
    return () => speechSynthesis.removeEventListener?.('voiceschanged', on);
  }, []);
  return ok;
}

export function speakHe(text: string, rate = 0.8) {
  if (!supported() || isDivineName(text)) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'he-IL';
    u.rate = rate;
    const v = voice();
    if (v) u.voice = v;
    speechSynthesis.speak(u);
  } catch {}
}
