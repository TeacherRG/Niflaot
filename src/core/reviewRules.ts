/**
 * «Отзывы» (владелец, 13.12.2026): the rules the site and the account server share (assistant/src/accounts.ts).
 * A review — stars 1–5 and plain text; one per account (writing again replaces it), only a 14+ account; it is shown after
 * the bot-moderator (Claude, `assistant/src/moderate.ts`) or the admin approved it (`#/admin/reviews`). The text is plain
 * text: the page renders it as text, never as HTML.
 */
export const REVIEW_MIN = 10;
export const REVIEW_MAX = 1000;
export const REPLY_MAX = 1000;
/** how many approved reviews the public list carries */
export const REVIEWS_SHOWN = 200;

export const validStars = (n: unknown): n is number => Number.isInteger(n) && (n as number) >= 1 && (n as number) <= 5;

/** plain text: no control characters, no runs of spaces, at most one empty line in a row, trimmed */
export function cleanReview(s: unknown, max = REVIEW_MAX): string {
  if (typeof s !== 'string') return '';
  return s
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000B-\u001F\u007F​-‏‪-‮⁦-⁩]/g, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, max);
}

/** no links in a review: spam and phishing (the site's own address is fine) */
export const hasLink = (s: string) =>
  /\b(https?:\/\/|www\.)/i.test(s.replace(/https?:\/\/(www\.)?niflaot\.app\S*/gi, '')) || /\b[a-z0-9-]+\.(com|net|org|ru|io|xyz|info|top|biz|me|ly)\b/i.test(s.replace(/niflaot\.app/gi, ''));

export type ReviewStatus = 'new' | 'ok' | 'hidden';
export interface Review {
  id: string;
  nick: string;
  stars: number;
  text: string;
  lang: string;
  at: number;
  reply?: string | null;
  status?: ReviewStatus;
  /** the admin only: what the bot-moderator decided and why */
  bot?: BotVerdict | null;
}
/** the bot-moderator: publish it, hide it, or leave it to a person */
export type BotDecision = 'publish' | 'reject' | 'human';
export interface BotVerdict {
  v: BotDecision;
  /** a short reason, in Russian, for the admin */
  why: string;
  /** who decided: Claude, or the word list when Claude can't be asked */
  by: 'ai' | 'list';
  at: number;
}
export interface ReviewList {
  reviews: Review[];
  /** all approved: their number, average and how many of each star (index 0 — one star) */
  count: number;
  avg: number;
  dist: number[];
  /** the signed-in account's own review, whatever its status */
  mine?: Review | null;
}

export function summarizeStars(stars: number[]) {
  const dist = [0, 0, 0, 0, 0];
  for (const s of stars) if (validStars(s)) dist[s - 1]++;
  const count = dist.reduce((a, b) => a + b, 0);
  const avg = count ? Math.round((dist.reduce((a, n, i) => a + n * (i + 1), 0) / count) * 10) / 10 : 0;
  return { count, avg, dist };
}

/*
 * Rough words — a safety net for the bot-moderator (владелец, 13.12.2026: «проверять комментарии, чтобы не было матов или
 * антисемитизма; непонятное — администратору»). Only unambiguous swear words and slurs, by the start of a word, so that
 * «обед», «небо», «жидкий», «скипидар» pass. A hit hides the review when Claude can't be asked; when Claude says it is fine,
 * a hit still leaves the review to a person.
 */
const ROUGH: RegExp[] = [
  // ru / uk mat
  /(?<!\p{L})(?:х[уy][йияеёюї]|п[иі]зд|[её]б(?:а(?:ть|л|н|т)|у(?:т|ч)|л(?:о|а|ан)|ёт|ет|и(?:сь|т))|(?:въ|вы|за|на|отъ|у|по|разъ|съ)[её]б|долбо[её]б|бля(?:д|т|\P{L}|$)|муда[кчл]|мудил|п[иі]д[оа]р|п[иі]дар|залуп|шлюх|гандон)/iu,
  // ru / uk antisemitic slurs: «жид», but not «жидкий» (liquid)
  /(?<!\p{L})(?:жид(?!к)|жыд|пархат)/iu,
  // en
  /(?<!\p{L})(?:fuck|shit|cunt|bitch|asshole|motherf|nigg|kike|faggot)/iu,
  // de
  /(?<!\p{L})(?:fotze|wichser|arschloch|hurensohn|schei(?:ß|ss)e|judensau|drecksjud|saujud)/iu,
  // he — not «זונה» alone: Rahav is «הַזּוֹנָה» in Yehoshua, and readers write about her
  /(?<!\p{L})(?:כוס\s*אמ|בן\s*זונה|מניאק|שרמוט)/u,
  // anywhere
  /heil\s*hitler|sieg\s*heil|хайль\s*гитлер|holo(?:hoax|caust\s+(?:is\s+a\s+|was\s+a\s+)?(?:lie|hoax|myth))/iu,
];

/** the rough words in a text (empty — none) */
export function roughWords(text: string): string[] {
  const out: string[] = [];
  for (const re of ROUGH) {
    const m = text.match(re);
    if (m) out.push(m[0]);
  }
  return out;
}
