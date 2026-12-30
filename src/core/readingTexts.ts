import type { MessageKey } from '../i18n/locales/ru';

/**
 * Тексты «Святого чтения» одной страницей, с пословным переводом (ru / en / de / uk), как «Письмо Рамбана»:
 * `#/reading/<id>`, данные — public/reading/<file>.json = {title, titleHe, sourceTitle, source, verses, gloss, chapter?, first?}.
 * Пословный перевод новых текстов — scripts/data/reading-texts/<id>.txt → `python3 scripts/build-reading-texts.py`.
 */
export interface ReadingText {
  id: string;
  file: string;
  title: MessageKey;
  /** the line under the title; none — no line (the Ten Commandments: owner, 16.12.2026) */
  lead?: MessageKey;
  /** буква в меню */
  mark: string;
}

export const READING_TEXTS: ReadingText[] = [
  { id: 'ani-maamin', file: 'ani-maamin', title: 'reading.aniMaamin', lead: 'reading.aniMaaminLead', mark: 'א' },
  { id: 'bitachon', file: 'bitachon', title: 'reading.bitachon', lead: 'reading.bitachonLead', mark: 'ב' },
  { id: 'dibrot', file: 'dibrot', title: 'reading.dibrot', mark: 'י' },
  { id: 'noach', file: 'noach', title: 'reading.noach', lead: 'reading.noachLead', mark: 'נ' },
  { id: 'ramban', file: 'ramban-letter', title: 'reading.rambanLetter', lead: 'reading.rambanLetterLead', mark: 'ר' },
  { id: 'shmad', file: 'shmad', title: 'reading.shmad', lead: 'reading.shmadLead', mark: 'ש' },
];

export const readingText = (id: string | undefined) => READING_TEXTS.find((x) => x.id === id);
