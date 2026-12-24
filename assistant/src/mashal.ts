/**
 * «Профессиональная притча» (src/core/mashalRules.ts, the site's MashalPage.tsx) — a parable for a profession the site
 * has no ready one for (the owner, 24.12.2026: «хасидут для любой профессии на основе нашего API: человек вводит
 * „программист“ — ему объясняется, как программисту»).
 *
 * POST /mashal {maamar, day, lang, profession} → {ok: true, text, pairs} | {ok: false} («this is not a profession»).
 * GET /mashal → {ai}: can a parable be composed now (the limit is not «0» and the model's key works) — the page offers
 * «Другая профессия» only then: an input that cannot answer is a promise the site does not keep.
 *
 * The page sends the word of the profession and nothing else about the reader. Everything said about the Torah stays
 * on the day's card, which the Worker takes from the site itself (never from the request): the model only finds images
 * from the work for the statements already written there, and its answer passes the same checks as the ready parables
 * (parableProblems: length, the number of images, no words about the Torah, no Hebrew, no Name in full, no markup).
 *
 * A composed parable is kept (Accounts: table `mashal`) and given to everyone who asks for the same profession on the
 * same day's card — one paid call per profession and day. The day's budget of everyone together (MASHAL_DAILY_LIMIT,
 * «0» — switched off) and of one IP stops a script from spending the key; over it the page offers the ready parables.
 *
 * No SDK here: the model is called through `compose`, so the route runs in the site's checks (scripts/check-mashal.ts).
 */
import { cleanProfession, notWork, parableKey, parablePrompt, readParable, type MashalCard, type ProParable } from '../../src/core/mashalRules';
import { roughWords } from '../../src/core/reviewRules';

export interface MashalEnv {
  SITE_URL?: string;
  /** parables composed a day for everyone together (UTC day); «0» switches the composing off. Default 300 */
  MASHAL_DAILY_LIMIT?: string;
}
/** what is kept for a profession on a day's card: the parable, or «not a profession» */
export type MashalKept = { ok: true; text: string; pairs: string[] } | { ok: false };
export interface MashalStore {
  get(key: string): Promise<MashalKept | null>;
  put(key: string, profession: string, value: MashalKept): Promise<void>;
  /** one more composition today — from everyone together and from this IP; false — over a limit */
  budget(day: string, ip: string, limit: number, perIp: number): Promise<boolean>;
}
export interface MashalDeps {
  store: MashalStore;
  /** the model: the text of its answer; null — it declined. Throws `busy` when the model is overloaded, `off` — its key is refused */
  compose(system: string, user: string): Promise<string | null>;
  /** the day's card from the site; null — there is none */
  card(maamar: string, day: number): Promise<MashalCard | null>;
  /** can the model be asked now: false — its key is refused (or there is none), so nothing new is composed */
  ready(): Promise<boolean>;
  /** the client's IP, hashed */
  ip: string;
}

export const MASHAL_DAILY = 300;
/** a family or a class share an IP; a person tries a few professions */
export const MASHAL_PER_IP = 15;
/** the cards are in Russian for now (the page says so) */
const LANGS = ['ru'];
const MAX_BODY = 400;

const json = (data: unknown, status = 200, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...extra } });

/** the day's card as the site publishes it (public/maamarim/<maamar>/mashal/<NN>.json) */
export async function siteCard(env: MashalEnv, maamar: string, day: number): Promise<MashalCard | null> {
  const site = (env.SITE_URL ?? 'https://niflaot.app').replace(/\/$/, '');
  const res = await fetch(`${site}/maamarim/${maamar}/mashal/${String(day).padStart(2, '0')}.json`, { headers: { Accept: 'application/json' } });
  if (!res.ok) return null;
  const c = (await res.json().catch(() => null)) as MashalCard | null;
  // the shape the prompt reads; anything else is not a card
  if (!c || typeof c !== 'object' || !Array.isArray(c.pairs) || c.pairs.length < 2 || c.pairs.length > 6) return null;
  if (typeof c.mashal?.text !== 'string' || !c.pairs.every((p) => typeof p?.m === 'string' && typeof p?.n === 'string') || typeof c.pro !== 'object' || !c.pro) return null;
  return c;
}

/** parables composed a day for everyone together; 0 — the composing is switched off */
const dailyLimit = (env: MashalEnv) => (env.MASHAL_DAILY_LIMIT === undefined || env.MASHAL_DAILY_LIMIT === '' ? MASHAL_DAILY : Number(env.MASHAL_DAILY_LIMIT) || 0);
const OFF = () => json({ error: 'off' }, 503, { 'Retry-After': '600' });

export async function mashalRoute(req: Request, env: MashalEnv, deps: MashalDeps): Promise<Response> {
  // «is a parable for any profession composed now?» — nothing about the reader; browsers keep the answer for 5 minutes
  if (req.method === 'GET') return json({ ai: dailyLimit(env) > 0 && (await deps.ready().catch(() => true)) }, 200, { 'Cache-Control': 'public, max-age=300' });
  if (req.method !== 'POST') return json({ error: 'method' }, 405, { Allow: 'GET, POST' });
  const raw = await req.text().catch(() => '');
  if (raw.length > MAX_BODY) return json({ error: 'large' }, 413);
  let body: { maamar?: unknown; day?: unknown; lang?: unknown; profession?: unknown } | null = null;
  try {
    body = JSON.parse(raw);
  } catch {}
  if (!body || typeof body !== 'object') return json({ error: 'json' }, 400);
  const maamar = typeof body.maamar === 'string' && /^[a-z0-9-]{1,40}$/.test(body.maamar) ? body.maamar : null;
  const day = typeof body.day === 'number' && Number.isInteger(body.day) && body.day >= 1 && body.day <= 99 ? body.day : null;
  const lang = typeof body.lang === 'string' && LANGS.includes(body.lang) ? body.lang : null;
  const profession = cleanProfession(body.profession);
  if (!maamar || !day || !lang || !profession) return json({ error: 'input' }, 400);
  // a rough word, a criminal trade, an office of another religion — not a profession to draw a parable from: no card, no model
  if (roughWords(profession).length || notWork(profession)) return json({ ok: false });

  const card = await deps.card(maamar, day).catch(() => null);
  if (!card) return json({ error: 'card' }, 404);
  const key = parableKey(maamar, day, lang, card, profession);
  const pairs = card.pairs.length;

  const kept = await deps.store.get(key).catch(() => undefined);
  // without the store nothing is composed: every composition is paid, and the store is also its budget
  if (kept === undefined) return json({ error: 'busy' }, 503, { 'Retry-After': '60' });
  if (kept) return json(kept.ok ? { ok: true, text: kept.text, pairs: kept.pairs } : { ok: false });

  const limit = dailyLimit(env);
  // switched off, or the model's key is refused: nothing is asked and the day's budget is not spent (the kept parables above are still given)
  if (limit <= 0 || !(await deps.ready().catch(() => true))) return OFF();
  const allowed = await deps.store.budget(new Date().toISOString().slice(0, 10), deps.ip, limit, MASHAL_PER_IP).catch(() => null);
  if (allowed === null) return json({ error: 'busy' }, 503, { 'Retry-After': '60' });
  if (!allowed) return json({ error: 'daily' }, 429, { 'Retry-After': '3600' });

  const { system, user } = parablePrompt(card, profession);
  let parable: ProParable | null = null;
  let problems: string[] = [];
  // a second try names what was wrong with the first; a third would only spend the key
  for (let attempt = 0; attempt < 2 && !parable; attempt++) {
    let answer: string | null;
    try {
      answer = await deps.compose(system, attempt ? `${user}\n\nYour previous answer was not accepted: ${problems.join('; ')}. Write it anew, keeping every rule.` : user);
    } catch (e) {
      console.warn('mashal:', e instanceof Error ? e.message : e);
      if (e instanceof Error && e.message === 'off') return OFF();
      return e instanceof Error && e.message === 'busy' ? json({ error: 'busy' }, 503, { 'Retry-After': '60' }) : json({ error: 'failed' }, 502);
    }
    const read = readParable(answer, pairs);
    if (read.ok) {
      // the list of rough words of «Отзывы»: such a parable is not shown, whatever the model thought
      if (roughWords(`${read.parable.text} ${read.parable.pairs.join(' ')}`).length) problems = ['rough words'];
      else parable = read.parable;
    } else if (read.why === 'not') {
      await deps.store.put(key, profession, { ok: false }).catch(() => {});
      return json({ ok: false });
    } else problems = read.problems;
  }
  if (!parable) {
    console.warn('mashal: refused —', problems.join('; '));
    return json({ error: 'failed' }, 502);
  }
  await deps.store.put(key, profession, { ok: true, ...parable }).catch((e) => console.warn('mashal: not kept —', e instanceof Error ? e.message : e));
  return json({ ok: true, text: parable.text, pairs: parable.pairs });
}
