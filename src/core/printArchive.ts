/**
 * «Архив листов для печати» (владелец, 17.12.2026: «начни с архива» — печатные материалы не только в Telegram; «и Memo-игра»;
 * «не каждого, а за неделю сразу в один документ»). One PDF a week, in ru / en / de: the sheet «К шабатнему столу» of the
 * week's portion, the Memo game of its commentary lesson (cards to cut out, with the explanations) and «Неделя в Академии».
 * The list is computed here the same way on the page (#/print, PrintArchivePage.tsx) and in the workflow that makes the PDFs
 * (scripts/print-archive.ts, .github/workflows/print-archive.yml) — no index file anywhere. The PDFs lie in Cloudflare R2,
 * the bucket of the slides, under print/week/<Shabbat>-<lang>.pdf.
 */
import { LESSON_GROUPS, type ParshaId } from '../lessons';
import { tableSheet } from './shabbatTable';
import { weekStart } from './weekDigest';
import { CYCLE } from './tanakh';

export type PrintLang = 'ru' | 'en' | 'de';
export const PRINT_LANGS: PrintLang[] = ['ru', 'en', 'de'];
export type PrintKind = 'table' | 'memo' | 'digest';

/** One sheet of the week: the site's page it is made of and the element that is there when the page has drawn. */
export interface PrintPart {
  kind: PrintKind;
  route: string;
  ready: string;
  /** the Memo game's lesson */
  slug?: string;
}

export interface PrintWeek {
  /** the Shabbat of the week — the id of the PDF */
  shabbat: string;
  parsha?: ParshaId;
  parts: PrintPart[];
}

/** The public address of the R2 bucket niflaot-rambam (its domain files.niflaot.app, 17.12.2026) (the same as SLIDES_URL in src/core/rambam.ts — not imported: the workflow's script runs in Node). */
export const PRINT_URL = 'https://files.niflaot.app/print/';
export const pdfKey = (w: PrintWeek, lang: PrintLang) => `week/${w.shabbat}-${lang}.pdf`;
export const pdfUrl = (w: PrintWeek, lang: PrintLang) => PRINT_URL + pdfKey(w, lang);

const addDays = (d: string, n: number) => new Date(Date.parse(`${d}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);

/**
 * The weeks there are on `today`, the latest first. A week is there from its Sunday (the week's lessons are ready by then);
 * its digest — from Wednesday (as in Telegram), and only within the cycle of Prophets and Writings.
 */
export function archiveWeeks(today: string): PrintWeek[] {
  const first = weekStart(CYCLE[0].date);
  const oldest = LESSON_GROUPS.reduce((m, g) => (g.shabbat < m ? g.shabbat : m), first);
  const out: PrintWeek[] = [];
  for (let sunday = weekStart(today); addDays(sunday, 6) >= oldest; sunday = addDays(sunday, -7)) {
    const shabbat = addDays(sunday, 6);
    const g = LESSON_GROUPS.find((x) => x.shabbat === shabbat);
    const parts: PrintPart[] = [];
    if (g && tableSheet(g.id as ParshaId)) parts.push({ kind: 'table', route: `shabbat-table/${g.id}`, ready: '.st-head' });
    for (const l of g?.lessons ?? [])
      if (l.memo) parts.push({ kind: 'memo', route: `${l.slug}/print/memo`, ready: '.pm-head', slug: l.slug });
    if (sunday >= first && addDays(sunday, 3) <= today) parts.push({ kind: 'digest', route: `digest/${sunday}`, ready: '.wd-head' });
    if (parts.length) out.push({ shabbat, parsha: g?.id as ParshaId | undefined, parts });
  }
  return out;
}

/** The week of `today`: its sheets may still change (a lesson added, the digest from Wednesday), so it is made anew every day. */
export const isCurrent = (w: PrintWeek, today: string) => w.shabbat >= today;
