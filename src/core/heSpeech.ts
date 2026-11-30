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

/**
 * A Name (or a form of it) — not spoken, not an option of a listening question. By the letters and, where a word of the same
 * letters is not a Name, by the vowels: אֲדֹנָי (a Name) — אֲדֹנִי «мой господин»; שַׁדַּי — שָׂדַי «мои поля»; אֱלוֹהַּ — אֵלֶּה «эти»;
 * the project's own spelling with a hyphen or geresh (אֵ-ל, שַׁ-דַּי, ה׳) — always.
 */
export function isDivineName(w: string): boolean {
  const d = w.normalize('NFD');
  const l = d.replace(/[^\u05D0-\u05EA\-׳'־]/g, '').replace(/־/g, '');
  const pre = '^[ובלכמה]*';
  if (/[א-ת][-׳']|[-][א-ת]/.test(l) && /[אה]|ש|צב/.test(l)) return true;
  if (/יהוה|יהוה/.test(l)) return true;
  if (new RegExp(`${pre}(אלהים|אלקים|אלהי|אלקי|אלהינו|אלקינו|אלהיך|אלקיך|אלהיכם|אלקיכם|אלהיהם|אלקיהם|אלוה|אלוק)$`).test(l)) return true;
  if (new RegExp(`${pre}אלה$`).test(l)) return /ֹ/.test(d) && !/ל[\u05B0-\u05BB]*ּ/.test(d);
  if (new RegExp(`${pre}יה$`).test(l)) return /הּ|ה[\u05B0-\u05BB]*\u05BC/.test(d) && !/[\u05B0-\u05BB]/.test(d.slice(0, d.indexOf('י')));
  if (new RegExp(`${pre}אדני$`).test(l)) return /נ[\u05BC]*ָ/.test(d);
  if (new RegExp(`${pre}שדי$`).test(l)) return /ש[\u05B0-\u05BC]*\u05C1/.test(d);
  return /צבאות$/.test(l);
}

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
