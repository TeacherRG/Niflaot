/**
 * Sections that are Hebrew text without a translation — «Хумаш с Раши» (`#/reading/chumash`), «Мишне Тора» (`#/rambam`),
 * Tanya (`#/tanya`), the sicha text (`#/sicha`) and the maamar by days (`#/maamar`): the slides are there, but the text itself is only Hebrew. A player who
 * said «Не знаю букв» (src/core/hebrewLevel.ts) does not see them — nor in the menu, nor among the courses (owner, 12.12.2026:
 * «если человек отметил, что он не знает букв, убрать всё, что только на иврите без переводов»); they appear by themselves
 * once he learned to read words in «Святой язык» — the part «Чтение», words by syllables (`rw:` items, 24 in 4 units):
 * `READ_WORDS` of them met in the course — or when he changes the level.
 * A maamar that has a translation in the reader's language (`maamarTr`, src/maamarim/index.ts — owner, 24.12.2026) is not
 * Hebrew-only for him: the callers (App.tsx, Panels.tsx, MashalPage.tsx) open it to everyone, and the page starts on the translation.
 * Kept light: no course data, just the stored store (`niflaot:lashon`, src/core/lashonStore.ts).
 */
import { useEffect, useState } from 'react';
import { hebrewLevel, type HebrewLevel } from './hebrewLevel';

/** words read by syllables («Чтение» → `rw-1…4`, 6 each) that open the Hebrew-only sections — three of the four units */
export const READ_WORDS = 18;
const LASHON_KEY = 'niflaot:lashon';
const EVENTS = ['niflaot:hebrew-level', 'niflaot:lashon', 'storage'];

/** how many words the reader read in the course part «Чтение» */
export function wordsRead(): number {
  try {
    const s = (JSON.parse(localStorage.getItem(LASHON_KEY) || '{}') as { s?: Record<string, number> }).s ?? {};
    return Object.keys(s).filter((k) => k.startsWith('rw:')).length;
  } catch {
    return 0;
  }
}

/** may this reader see the Hebrew-only sections (the level — when it is being chosen and not saved yet) */
export const hebrewOnlyOk = (level: HebrewLevel = hebrewLevel()): boolean => level !== 'none' || wordsRead() >= READ_WORDS;

/** routes of the Hebrew-only sections (`#/tanya/ka-6` — an article in translation — is not one of them) */
export const isHebrewOnlyRoute = (slug?: string, view?: string): boolean =>
  slug === 'rambam' || slug === 'sofer' || slug === 'sicha' || slug === 'maamar' || (slug === 'tanya' && view !== 'ka-6') || (slug === 'reading' && view === 'chumash');

export function useHebrewOnlyOk(): boolean {
  const [ok, set] = useState(hebrewOnlyOk);
  useEffect(() => {
    const on = () => set(hebrewOnlyOk());
    on();
    for (const e of EVENTS) window.addEventListener(e, on);
    return () => {
      for (const e of EVENTS) window.removeEventListener(e, on);
    };
  }, []);
  return ok;
}
