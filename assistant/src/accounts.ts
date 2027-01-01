/**
 * Accounts of the site («Войти», src/core/account.ts on the site). A guest needs none of this — everything works
 * without an account; an account keeps the progress on every device, puts the player on the leaderboards, into
 * classes, and counts the questions to the AI teacher.
 *
 * One Durable Object `Accounts` (SQLite). Login and newsletter confirmation: a 6-digit code to the email (Resend, secret RESEND_API_KEY;
 * without it registration is off — `/account/config` says so) or «Войти через Google» (`/google`, src/google.ts;
 * variable GOOGLE_CLIENT_ID) — the same account by the same email. Codes and session tokens are kept only as SHA-256
 * hashes. A child under 14 (Austria / GDPR art. 8): the account stays **pending** — nothing synced, not on the
 * boards, not in classes — until a parent confirms by the link sent to the parent's email.
 * Kept per account: email, nickname, age group (14+ / under 14), parent's email (under 14), language, the synced
 * progress (src/core/sync.ts), its summary, classes, the count of AI questions. «Удалить аккаунт» deletes all of it.
 */
import { DurableObject } from 'cloudflare:workers';
import { methodsFor, validEmail, validNick } from './rules';
import { verifyGoogleToken } from './google';
import { mergeSnapshots, summarize, type Snapshot } from '../../src/core/sync';
import { GIFT_AGE_DAYS, GIFT_DAY, GIFT_MAX, GIFT_ROUND, PUSHKA_TARGET, isCause, pushkaAdd, winningCause, type PushkaState } from '../../src/core/coinsRules';
import { CONVERT_DAY, POINTS_PER_COIN, SCORE_DAY, SCORE_GAMES, convertible, validConvertId, validScore, validScoreGame, validScoreRef } from '../../src/core/gameScore';
import { DREIDEL_REWARD_GAMES, DREIDEL_REWARD_MAX } from '../../src/core/dreidelRules';
import { balance as coinBalance, normCoins, type CoinStore } from '../../src/core/coinsRules';
import { botRows, isBotNick, placeOf } from '../../src/core/leaderBots';
import { REPLY_MAX, REVIEW_MAX, REVIEW_MIN, REVIEWS_SHOWN, cleanReview, hasLink, summarizeStars, validStars, type BotVerdict, type Review, type ReviewList } from '../../src/core/reviewRules';
import { moderateReview } from './moderate';
import { learnersCount } from './community';

export interface MailEnv {
  /** GoatCounter, read only: the admin's count of learners (community.ts, learnersCount) */
  GOATCOUNTER_API_KEY?: string;
  RESEND_API_KEY?: string;
  /** e.g. «Нифлаот <noreply@niflaot.app>» — the domain must be verified at Resend */
  MAIL_FROM?: string;
  /** the site, for links in the emails */
  SITE_URL?: string;
  /** public URL of this Worker; used for RFC 8058 one-click unsubscribe */
  ASSISTANT_URL?: string;
  /** «Войти через Google»: the OAuth client id (Google Cloud → Credentials; public). Without it — no Google button */
  GOOGLE_CLIENT_ID?: string;
  /** emails with codes a day (UTC) from everyone together; default 300 — the sender's day quota and its reputation */
  MAIL_DAILY_LIMIT?: string;
  /** local development only (`wrangler dev --var DEV_CODES:1`): codes go to the log instead of an email */
  DEV_CODES?: string;
  /** Shared secret used only by scheduled GitHub Actions to deliver newsletter issues */
  NEWSLETTER_SECRET?: string;
  /** Shared only between the Worker and Dreidel Durable Objects for escrow and one-time tickets. */
  DREIDEL_INTERNAL_SECRET?: string;
  /** the bot-moderator of «Отзывы» (Claude); without it — the rough-word list and the admin */
  ANTHROPIC_API_KEY?: string;
}

const CODE_TTL = 10 * 60_000;
const CODE_TRIES = 5;
const SESSION_TTL = 180 * 864e5;
// a Durable Object SQLite value holds up to 2 MB; 256 KB was too little for a reader of many courses (21.12.2026)
const MAX_PROGRESS = 1536 * 1024;
/** the parent's consent email: not more often than once in 2 minutes and 5 times a day per account */
const CONSENT_GAP = 2 * 60_000;
const CONSENT_PER_DAY = 5;
/** Protection from one client taking everyone's day: emails with codes a day (everyone; MAIL_DAILY_LIMIT) and from one IP,
 *  questions to the AI teacher from one IP (the shared day — CHAT_DAILY_LIMIT in the worker). */
const MAIL_DAILY = 300;
const MAIL_PER_IP = 15;
const CHAT_PER_IP = 100;
/** The first server wallet takes the device's balance, at most LEGACY_PER_DAY a day since Pelecoin began. */
const PELECOIN_START = '2026-11-12T00:00:00Z';
const LEGACY_PER_DAY = 120;
/** «Пользователи» in the admin: the GitHub token must be able to push here (src/admin/github.ts — the same repo) */
const ADMIN_REPO = 'TeacherRG/Niflaot';
const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const LANGS = ['ru', 'en', 'de'] as const;
type Lang = (typeof LANGS)[number];

const enc = new TextEncoder();
const b64url = (buf: ArrayBuffer | Uint8Array) =>
  btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const sha = async (s: string) => b64url(await crypto.subtle.digest('SHA-256', enc.encode(s)));
const random = (n: number) => b64url(crypto.getRandomValues(new Uint8Array(n)));
const json = (o: unknown, status = 200) => Response.json(o, { status });
const fail = (error: string, status = 400) => json({ error }, status);

const lang = (l: unknown): Lang => (LANGS.includes(l as Lang) ? (l as Lang) : 'ru');
const clamp = (n: unknown, max: number) => (Number.isFinite(n) ? Math.max(0, Math.min(max, Math.floor(n as number))) : 0);

type User = {
  id: string;
  email: string;
  nick: string | null;
  age: 'adult' | 'child' | null;
  parent_email: string | null;
  parent_ok: number;
  board: number;
  lang: string;
  /** when the account was last seen (written at most once an hour) */
  last: number;
  /** when the account was made */
  created: number;
};
type BoardKey = 'points' | 'streak' | 'days';
type BoardRow = { id: string; nick: string; bot: boolean; points: number; streak: number; days: number };
const active = (u: User) => !!u.nick && (u.age === 'adult' || (u.age === 'child' && u.parent_ok === 1));

/* ───── emails ───── */

const MAIL = {
  code: {
    ru: (c: string) => ({ subject: `Нифлаот: код для входа ${c}`, text: `Ваш код для входа на Нифлаот: ${c}\n\nОн действует 10 минут. Если вы не входили на сайт — просто не обращайте внимания на это письмо.` }),
    en: (c: string) => ({ subject: `Niflaot: your sign-in code ${c}`, text: `Your Niflaot sign-in code: ${c}\n\nIt is valid for 10 minutes. If you didn't try to sign in, just ignore this email.` }),
    de: (c: string) => ({ subject: `Niflaot: dein Anmeldecode ${c}`, text: `Dein Anmeldecode für Niflaot: ${c}\n\nEr gilt 10 Minuten. Wenn du dich nicht anmelden wolltest, beachte diese E-Mail einfach nicht.` }),
  },
  newsletterCode: {
    ru: (c: string) => ({ subject: `Нифлаот: код подтверждения подписки ${c}`, text: `Код подтверждения подписки на рассылку Нифлаот: ${c}\n\nОн действует 10 минут. Если вы не подписывались, просто не обращайте внимания на это письмо.` }),
    en: (c: string) => ({ subject: `Niflaot: newsletter confirmation code ${c}`, text: `Your Niflaot newsletter confirmation code: ${c}\n\nIt is valid for 10 minutes. If you did not subscribe, ignore this email.` }),
    de: (c: string) => ({ subject: `Niflaot: Bestätigungscode für den Newsletter ${c}`, text: `Dein Niflaot-Newsletter-Bestätigungscode: ${c}\n\nEr gilt 10 Minuten. Wenn du dich nicht angemeldet hast, kannst du diese E-Mail ignorieren.` }),
  },
  consent: {
    ru: (nick: string, link: string) => ({
      subject: `Нифлаот: ваш ребёнок просит разрешения — ${nick}`,
      text: `Здравствуйте!\n\nВаш ребёнок зарегистрировался на сайте Нифлаот (niflaot.app) — уроки-игры по Торе — под ником «${nick}» и указал ваш адрес как адрес родителя.\n\nДетям до 14 лет нужно согласие родителя. С согласием сайт будет хранить: email ребёнка, ник, прогресс в уроках; ник и очки видны учителю класса, если ребёнок вступит в класс. Подробно — ${'{site}'}/#/privacy\n\nЧтобы разрешить, откройте ссылку и нажмите «Разрешаю»:\n${link}\n\nЕсли вы не согласны или не знаете, о чём речь, — ничего не делайте: без вашего согласия прогресс не сохраняется, а через 30 дней запись удаляется.`,
    }),
    en: (nick: string, link: string) => ({
      subject: `Niflaot: your child asks for permission — ${nick}`,
      text: `Hello!\n\nYour child has signed up on Niflaot (niflaot.app) — Torah lessons as games — as “${nick}” and gave your address as the parent's.\n\nChildren under 14 need a parent's consent. With it, the site keeps: the child's email, nickname and lesson progress; the nickname and points are shown to the teacher of a class the child joins. Details — ${'{site}'}/#/privacy\n\nTo allow it, open the link and tap “I allow”:\n${link}\n\nIf you don't agree or don't know what this is about, do nothing: without your consent no progress is kept, and after 30 days the record is deleted.`,
    }),
    de: (nick: string, link: string) => ({
      subject: `Niflaot: Dein Kind bittet um Erlaubnis — ${nick}`,
      text: `Hallo!\n\nDein Kind hat sich auf Niflaot (niflaot.app) — Tora-Lektionen als Spiele — als „${nick}“ angemeldet und deine Adresse als Adresse eines Elternteils angegeben.\n\nKinder unter 14 brauchen die Zustimmung eines Elternteils. Damit speichert die Seite: die E-Mail des Kindes, den Spitznamen und den Lernfortschritt; Spitzname und Punkte sind für die Lehrkraft einer Klasse sichtbar, der das Kind beitritt. Mehr dazu — ${'{site}'}/#/privacy\n\nUm es zu erlauben, öffne den Link und tippe auf „Ich erlaube es“:\n${link}\n\nWenn du nicht einverstanden bist oder nicht weißt, worum es geht, tu nichts: Ohne deine Zustimmung wird kein Fortschritt gespeichert, und nach 30 Tagen wird der Eintrag gelöscht.`,
    }),
  },
};

async function sendMail(env: MailEnv, to: string, m: { subject: string; text: string }) {
  if (!env.RESEND_API_KEY && env.DEV_CODES === '1') return console.log(`[dev mail] to ${to}: ${m.subject}\n${m.text}`);
  if (!env.RESEND_API_KEY) throw new Error('mail is not configured');
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: env.MAIL_FROM || 'Niflaot <onboarding@resend.dev>', to: [to], subject: m.subject, text: m.text }),
  });
  if (!res.ok) throw new Error(`resend ${res.status}: ${await res.text().catch(() => '')}`);
}

/* ───── the Durable Object ───── */

/** a family or a class shares an address: generous, but one address can't fill the counter */
export const MINUTES_PER_IP = 3000;
/** composed parables of «Профессиональная притча» kept at most (the oldest go first) */
const MASHAL_KEEP = 20000;

export class Accounts extends DurableObject<MailEnv> {
  private sql = this.ctx.storage.sql;

  constructor(ctx: DurableObjectState, env: MailEnv) {
    super(ctx, env);
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS pushka_gifts (id TEXT PRIMARY KEY, user TEXT NOT NULL, round INTEGER NOT NULL, amount INTEGER NOT NULL,
        cause TEXT NOT NULL, day TEXT NOT NULL, at INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS pushka_rounds (n INTEGER PRIMARY KEY, coins INTEGER NOT NULL, closed INTEGER, cause TEXT);
      CREATE TABLE IF NOT EXISTS wallets (user TEXT PRIMARY KEY, balance INTEGER NOT NULL CHECK(balance >= 0), initialized INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS wallet_ledger (id TEXT PRIMARY KEY, user TEXT NOT NULL, kind TEXT NOT NULL, amount INTEGER NOT NULL, balance_after INTEGER NOT NULL, ref TEXT, at INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS wallet_reservations (user TEXT NOT NULL, ref TEXT NOT NULL, amount INTEGER NOT NULL, status TEXT NOT NULL, at INTEGER NOT NULL, PRIMARY KEY(user, ref));
      CREATE TABLE IF NOT EXISTS game_scores (id TEXT PRIMARY KEY, user TEXT NOT NULL, game TEXT NOT NULL, points INTEGER NOT NULL, at INTEGER NOT NULL);
      CREATE INDEX IF NOT EXISTS game_scores_user ON game_scores (user, at);
      CREATE TABLE IF NOT EXISTS dreidel_tickets (hash TEXT PRIMARY KEY, user TEXT NOT NULL, room TEXT NOT NULL, expires INTEGER NOT NULL, used INTEGER NOT NULL DEFAULT 0);
      CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, nick TEXT, nick_lc TEXT UNIQUE,
        age TEXT, parent_email TEXT, parent_ok INTEGER NOT NULL DEFAULT 0, consent TEXT, board INTEGER NOT NULL DEFAULT 1,
        lang TEXT NOT NULL DEFAULT 'ru', created INTEGER NOT NULL, last INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS codes (email TEXT PRIMARY KEY, hash TEXT NOT NULL, expires INTEGER NOT NULL,
        tries INTEGER NOT NULL DEFAULT 0, sent INTEGER NOT NULL, sent_hour INTEGER NOT NULL DEFAULT 1);
      CREATE TABLE IF NOT EXISTS sessions (hash TEXT PRIMARY KEY, user TEXT NOT NULL, expires INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS progress (user TEXT PRIMARY KEY, data TEXT NOT NULL, summary TEXT NOT NULL, updated INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS classes (id TEXT PRIMARY KEY, code TEXT UNIQUE NOT NULL, name TEXT NOT NULL, teacher TEXT NOT NULL, created INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS members (class TEXT NOT NULL, user TEXT NOT NULL, joined INTEGER NOT NULL, PRIMARY KEY (class, user));
      CREATE TABLE IF NOT EXISTS ai (user TEXT NOT NULL, day TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (user, day));
      CREATE TABLE IF NOT EXISTS chat_day (day TEXT PRIMARY KEY, n INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS mail_day (day TEXT PRIMARY KEY, n INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS ip_day (kind TEXT NOT NULL, day TEXT NOT NULL, ip TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (kind, day, ip));
      CREATE TABLE IF NOT EXISTS consent_mail (user TEXT PRIMARY KEY, sent INTEGER NOT NULL, day TEXT NOT NULL, n INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS newsletter_codes (email TEXT PRIMARY KEY, hash TEXT NOT NULL, expires INTEGER NOT NULL,
        tries INTEGER NOT NULL DEFAULT 0, sent INTEGER NOT NULL, sent_hour INTEGER NOT NULL DEFAULT 1,
        frequency TEXT NOT NULL, lang TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS newsletter_subscribers (email TEXT PRIMARY KEY, frequency TEXT NOT NULL, lang TEXT NOT NULL,
        active INTEGER NOT NULL DEFAULT 1, created INTEGER NOT NULL, updated INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS newsletter_unsub_tokens (hash TEXT PRIMARY KEY, email TEXT NOT NULL, created INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS newsletter_deliveries (email TEXT NOT NULL, frequency TEXT NOT NULL, issue TEXT NOT NULL,
        sent INTEGER NOT NULL, PRIMARY KEY(email, frequency, issue));
      CREATE TABLE IF NOT EXISTS reviews (id TEXT PRIMARY KEY, user TEXT UNIQUE NOT NULL, stars INTEGER NOT NULL, text TEXT NOT NULL,
        lang TEXT NOT NULL, at INTEGER NOT NULL, status TEXT NOT NULL, reply TEXT, reply_at INTEGER);
      CREATE TABLE IF NOT EXISTS active_minutes (day TEXT PRIMARY KEY, m INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS active_ip (day TEXT NOT NULL, ip TEXT NOT NULL, m INTEGER NOT NULL, PRIMARY KEY (day, ip));
      CREATE TABLE IF NOT EXISTS review_bot (id TEXT PRIMARY KEY, v TEXT NOT NULL, why TEXT NOT NULL, by TEXT NOT NULL, at INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS mashal (key TEXT PRIMARY KEY, ok INTEGER NOT NULL, text TEXT NOT NULL, pairs TEXT NOT NULL, profession TEXT NOT NULL, at INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS mashal_day (day TEXT PRIMARY KEY, n INTEGER NOT NULL);
    `);
  }

  private one<T extends Record<string, SqlStorageValue>>(q: string, ...b: unknown[]): T | undefined {
    return this.sql.exec<T>(q, ...b).toArray()[0];
  }

  /** Create a wallet exactly once from the legacy synced balance and import its old debits. */
  private initializeWallet(u: User) {
    let w = this.one<{ balance: number; initialized: number }>('SELECT balance, initialized FROM wallets WHERE user = ?', u.id);
    if (!w) {
      const progress = this.one<{ data: string }>('SELECT data FROM progress WHERE user = ?', u.id);
      let store: CoinStore = normCoins(null);
      try {
        const raw = progress ? JSON.parse(progress.data)['niflaot:coins'] : null;
        store = normCoins(raw ? JSON.parse(raw) : null);
        // `x` is a server-only escrow adjustment; never trust a client-synced legacy value for migration.
        store.x = 0;
      } catch {}
      const at = Date.now();
      // The legacy balance comes from the device (client-synced progress), so it is capped by what a learner could have
      // earned at most since Pelecoin began (12.11.2026): otherwise a forged progress would print coins for the pushka.
      const legacyMax = LEGACY_PER_DAY * Math.max(1, Math.ceil((at - Date.parse(PELECOIN_START)) / 864e5));
      const legacy = Math.min(coinBalance(store), legacyMax);
      this.ctx.storage.transactionSync(() => {
        this.sql.exec('INSERT OR IGNORE INTO wallets (user, balance, initialized) VALUES (?, ?, ?)', u.id, legacy, at);
        const current = this.one<{ balance: number; initialized: number }>('SELECT balance, initialized FROM wallets WHERE user = ?', u.id);
        if (!current) return;
        for (const [day, [total]] of Object.entries(store.d)) {
          if (!total) continue;
          this.sql.exec(
            'INSERT OR IGNORE INTO wallet_ledger (id, user, kind, amount, balance_after, ref, at) VALUES (?, ?, ?, ?, ?, ?, ?)',
            `legacy:earned:${u.id}:${day}`, u.id, 'legacy:earned', total, legacy, day, Date.parse(day + 'T12:00:00Z'),
          );
        }
        // Preserve recent idempotency markers: a passage or answer already rewarded on a device
        // must not be rewarded again when that account first moves to the server wallet.
        for (const [day, [, ids]] of Object.entries(store.d)) {
          if (!ids) continue;
          for (const legacyId of Object.keys(ids)) {
            const kind = legacyId.startsWith('r:') ? 'read' : legacyId.startsWith('a:') ? 'answer' : legacyId === 'c' ? 'chest' : '';
            if (!kind) continue;
            const rewardId = kind === 'chest' ? `chest:${day}` : legacyId.slice(2);
            this.sql.exec(
              'INSERT OR IGNORE INTO wallet_ledger (id, user, kind, amount, balance_after, ref, at) VALUES (?, ?, ?, ?, ?, ?, ?)',
              `earn:${u.id}:${kind}:${rewardId}`, u.id, `earn:${kind}`, 0, legacy, rewardId, Date.parse(day + 'T12:00:00Z'),
            );
          }
        }
        for (const [day, [total, ids]] of Object.entries(store.g)) {
          if (ids && Object.keys(ids).length) {
            for (const [legacyId, amount] of Object.entries(ids)) {
              const giftId = legacyId.includes(':') ? legacyId.slice(legacyId.indexOf(':') + 1) : legacyId;
              const ledgerId = /^[a-z0-9]{6,24}$/.test(giftId) ? `gift:${u.id}:${giftId}` : `legacy:give:${u.id}:${day}:${legacyId}`;
              this.sql.exec(
                'INSERT OR IGNORE INTO wallet_ledger (id, user, kind, amount, balance_after, ref, at) VALUES (?, ?, ?, ?, ?, ?, ?)',
                ledgerId, u.id, 'give', -amount, coinBalance(store), giftId, Date.parse(day + 'T12:00:00Z'),
              );
            }
          } else if (total) {
            this.sql.exec(
              'INSERT OR IGNORE INTO wallet_ledger (id, user, kind, amount, balance_after, ref, at) VALUES (?, ?, ?, ?, ?, ?, ?)',
              `legacy:give:${u.id}:${day}`, u.id, 'give', -total, coinBalance(store), day, Date.parse(day + 'T12:00:00Z'),
            );
          }
        }
        for (const [item, cost] of Object.entries(store.i)) this.sql.exec(
          'INSERT OR IGNORE INTO wallet_ledger (id, user, kind, amount, balance_after, ref, at) VALUES (?, ?, ?, ?, ?, ?, ?)',
          `legacy:buy:${u.id}:${item}`, u.id, 'buy', -cost, coinBalance(store), item, 0,
        );
      });
      w = this.one<{ balance: number; initialized: number }>('SELECT balance, initialized FROM wallets WHERE user = ?', u.id);
    }
    return w ?? null;
  }

  private wallet(u: User) {
    return this.one<{ balance: number; initialized: number }>('SELECT balance, initialized FROM wallets WHERE user = ?', u.id) ?? null;
  }

  private async user(req: Request): Promise<User | null> {
    const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer /, '');
    if (!token || token.length > 100) return null;
    const s = this.one<{ user: string; expires: number }>('SELECT user, expires FROM sessions WHERE hash = ?', await sha(token));
    if (!s || s.expires < Date.now()) return null;
    const u = this.one<User>('SELECT * FROM users WHERE id = ?', s.user);
    // a write only once an hour: every signed-in request would otherwise write to storage (the free plan's daily quota)
    if (u && Date.now() - u.last > 3600_000) this.sql.exec('UPDATE users SET last = ? WHERE id = ?', Date.now(), u.id);
    return u ?? null;
  }

  private me(u: User) {
    const classes = this.sql
      .exec<{ id: string; name: string; code: string; teacher: string }>(
        `SELECT c.id, c.name, c.code, c.teacher FROM classes c WHERE c.teacher = ?
         UNION SELECT c.id, c.name, c.code, c.teacher FROM classes c JOIN members m ON m.class = c.id WHERE m.user = ?`,
        u.id, u.id,
      )
      .toArray()
      .map((c) => ({ id: c.id, name: c.name, code: c.teacher === u.id ? c.code : undefined, teacher: c.teacher === u.id }));
    const today = new Date().toISOString().slice(0, 10);
    const ai = this.one<{ today: number; total: number }>(
      'SELECT COALESCE(SUM(CASE WHEN day = ? THEN n END), 0) AS today, COALESCE(SUM(n), 0) AS total FROM ai WHERE user = ?',
      today, u.id,
    )!;
    return {
      user: { email: u.email, nick: u.nick, age: u.age, parentEmail: u.parent_email, parentOk: !!u.parent_ok, board: !!u.board, lang: u.lang, active: active(u) },
      classes,
      ai,
    };
  }

  /** Throws 'wait' when the account asked too often: the parent's address is any address the child typed. */
  private async consentMail(u: User) {
    const now = Date.now();
    const day = new Date(now).toISOString().slice(0, 10);
    const prev = this.one<{ sent: number; day: string; n: number }>('SELECT sent, day, n FROM consent_mail WHERE user = ?', u.id);
    const n = prev?.day === day ? prev.n + 1 : 1;
    if ((prev && now - prev.sent < CONSENT_GAP) || n > CONSENT_PER_DAY) throw new Error('wait');
    this.sql.exec(
      `INSERT INTO consent_mail (user, sent, day, n) VALUES (?, ?, ?, ?)
       ON CONFLICT(user) DO UPDATE SET sent = excluded.sent, day = excluded.day, n = excluded.n`,
      u.id, now, day, n,
    );
    const token = random(24);
    this.sql.exec('UPDATE users SET consent = ? WHERE id = ?', await sha(token), u.id);
    const site = this.env.SITE_URL || 'https://niflaot.app';
    const m = MAIL.consent[lang(u.lang)](u.nick!, `${site}/?lang=${u.lang}#/consent/${token}`);
    await sendMail(this.env, u.parent_email!, { subject: m.subject, text: m.text.replace('{site}', site) });
  }

  /**
   * One more of `kind` today from this IP (the worker sends its hash in `X-IP`), at most `max`; false — over the limit.
   * A school or a family share an IP, so the limits are generous: they only stop one script from taking everyone's quota.
   */
  private ipDay(req: Request, kind: string, max: number): boolean {
    const ip = req.headers.get('X-IP');
    if (!ip) return true;
    const day = new Date().toISOString().slice(0, 10);
    const n = this.one<{ n: number }>('SELECT n FROM ip_day WHERE kind = ? AND day = ? AND ip = ?', kind, day, ip)?.n ?? 0;
    if (n >= max) return false;
    this.sql.exec('INSERT INTO ip_day (kind, day, ip, n) VALUES (?, ?, ?, 1) ON CONFLICT(kind, day, ip) DO UPDATE SET n = n + 1', kind, day, ip);
    return true;
  }

  /** One more email with a code today, from everyone together and from this IP; false — over the limit. */
  private mailBudget(req: Request): boolean {
    const day = new Date().toISOString().slice(0, 10);
    const limit = Number(this.env.MAIL_DAILY_LIMIT) || MAIL_DAILY;
    const n = this.one<{ n: number }>('SELECT n FROM mail_day WHERE day = ?', day)?.n ?? 0;
    if (n >= limit || !this.ipDay(req, 'mail', MAIL_PER_IP)) return false;
    this.sql.exec('INSERT INTO mail_day (day, n) VALUES (?, 1) ON CONFLICT(day) DO UPDATE SET n = n + 1', day);
    return true;
  }

  /** a question to /chat (from the worker): counted for the day of everyone together, refused above the limit */
  private async chatQuota(req: Request) {
    const day = new Date().toISOString().slice(0, 10);
    const limit = Number(req.headers.get('X-Limit')) || 1000;
    const n = this.one<{ n: number }>('SELECT n FROM chat_day WHERE day = ?', day)?.n ?? 0;
    if (n >= limit) return json({ ok: false });
    // one IP may not take the day's questions of everyone
    if (!this.ipDay(req, 'chat', CHAT_PER_IP)) return json({ ok: false });
    this.sql.exec('INSERT INTO chat_day (day, n) VALUES (?, 1) ON CONFLICT(day) DO UPDATE SET n = n + 1', day);
    if (req.headers.get('Authorization')) await this.aiUse(req);
    return json({ ok: true });
  }

  private async newsletterCode(body: Record<string, any>, req: Request) {
    const email = String(body.email ?? '').trim().toLowerCase();
    const frequency = body.frequency;
    if (!validEmail(email)) return fail('email');
    if (frequency !== 'daily' && frequency !== 'weekly') return fail('frequency');
    const now = Date.now();
    const prev = this.one<{ sent: number; sent_hour: number }>('SELECT sent, sent_hour FROM newsletter_codes WHERE email = ?', email);
    if (prev && now - prev.sent < 60_000) return fail('wait', 429);
    const sentHour = prev && now - prev.sent < 3600_000 ? prev.sent_hour + 1 : 1;
    if (sentHour > 5) return fail('wait', 429);
    let value: number;
    do {
      value = crypto.getRandomValues(new Uint32Array(1))[0];
    } while (value >= 4_294_000_000);
    const code = String(value % 1_000_000).padStart(6, '0');
    const locale = lang(body.lang);
    this.sql.exec(
      `INSERT INTO newsletter_codes (email, hash, expires, tries, sent, sent_hour, frequency, lang) VALUES (?, ?, ?, 0, ?, ?, ?, ?)
       ON CONFLICT(email) DO UPDATE SET hash = excluded.hash, expires = excluded.expires, tries = 0,
       sent = excluded.sent, sent_hour = excluded.sent_hour, frequency = excluded.frequency, lang = excluded.lang`,
      email, await sha(`${email}:${code}:newsletter`), now + CODE_TTL, now, sentHour, frequency, locale,
    );
    if (!this.mailBudget(req)) return fail('wait', 429);
    try {
      await sendMail(this.env, email, MAIL.newsletterCode[locale](code));
    } catch (e) {
      console.error(e);
      return fail('mail', 503);
    }
    return json({ ok: true });
  }

  private async confirmNewsletter(body: Record<string, any>) {
    const email = String(body.email ?? '').trim().toLowerCase();
    const code = String(body.code ?? '').replace(/\D/g, '');
    const row = this.one<{ hash: string; expires: number; tries: number; frequency: string; lang: string }>(
      'SELECT hash, expires, tries, frequency, lang FROM newsletter_codes WHERE email = ?', email,
    );
    if (!row || row.expires < Date.now() || row.tries >= CODE_TRIES) return fail('expired', 401);
    if (row.hash !== (await sha(`${email}:${code}:newsletter`))) {
      this.sql.exec('UPDATE newsletter_codes SET tries = tries + 1 WHERE email = ?', email);
      return fail('code', 401);
    }
    const now = Date.now();
    this.sql.exec(
      `INSERT INTO newsletter_subscribers (email, frequency, lang, active, created, updated) VALUES (?, ?, ?, 1, ?, ?)
       ON CONFLICT(email) DO UPDATE SET frequency = excluded.frequency, lang = excluded.lang, active = 1, updated = excluded.updated`,
      email, row.frequency, row.lang, now, now,
    );
    this.sql.exec('DELETE FROM newsletter_codes WHERE email = ?', email);
    return json({ ok: true });
  }

  private async deliverNewsletter(req: Request, body: Record<string, any>) {
    const secret = this.env.NEWSLETTER_SECRET;
    if (!secret || (await sha(req.headers.get('Authorization') ?? '')) !== (await sha(`Bearer ${secret}`))) return fail('auth', 401);
    const { frequency, issue, lang: locale, subject, text, attachments } = body;
    if ((frequency !== 'daily' && frequency !== 'weekly') || !/^\d{4}-\d{2}-\d{2}$/.test(String(issue)) ||
        !LANGS.includes(locale) || typeof subject !== 'string' || subject.length < 1 || subject.length > 200 ||
        typeof text !== 'string' || text.length > 20_000 || !Array.isArray(attachments) || attachments.length > 3 ||
        attachments.some((a) => !a || typeof a.filename !== 'string' || !/^[\w.-]{1,100}\.pdf$/i.test(a.filename) ||
          typeof a.content !== 'string' || a.content.length > 10 * 1024 * 1024 || !/^[A-Za-z0-9+/]+={0,2}$/.test(a.content)))
      return fail('data');
    if (!this.env.RESEND_API_KEY) return fail('mail', 503);

    const recipients = this.sql.exec<{ email: string }>(
      `SELECT s.email FROM newsletter_subscribers s
       WHERE s.active = 1 AND s.frequency = ? AND s.lang = ?
       AND NOT EXISTS (SELECT 1 FROM newsletter_deliveries d WHERE d.email = s.email AND d.frequency = ? AND d.issue = ?)`,
      frequency, locale, frequency, issue,
    ).toArray();
    let sent = 0;
    for (const { email } of recipients) {
      const token = random(24);
      this.sql.exec('INSERT INTO newsletter_unsub_tokens (hash, email, created) VALUES (?, ?, ?)', await sha(token), email, Date.now());
      const site = this.env.SITE_URL || 'https://niflaot.app';
      const unsubscribe = `${site}/?lang=${locale}#/newsletter/unsubscribe?token=${encodeURIComponent(token)}`;
      const unsubscribeApi = `${this.env.ASSISTANT_URL || 'https://niflaot-assistant.niflaot.workers.dev'}/account/newsletter/unsubscribe?token=${encodeURIComponent(token)}`;
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${this.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: this.env.MAIL_FROM || 'Niflaot <onboarding@resend.dev>',
          to: [email],
          subject,
          text: `${text}\n\n${unsubscribe}`,
          attachments: attachments.map((a: { filename: string; content: string }) => ({ filename: a.filename, content: a.content })),
          headers: { 'List-Unsubscribe': `<${unsubscribeApi}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' },
        }),
      });
      if (!response.ok) throw new Error(`resend ${response.status}: ${await response.text().catch(() => '')}`);
      this.sql.exec('INSERT INTO newsletter_deliveries (email, frequency, issue, sent) VALUES (?, ?, ?, ?)', email, frequency, issue, Date.now());
      sent++;
    }
    return json({ ok: true, sent });
  }

  /** the AI teacher was asked a question by this session's account (from /chat) */
  private async aiUse(req: Request) {
    const u = await this.user(req);
    if (!u) return json({ ok: false });
    this.sql.exec(
      'INSERT INTO ai (user, day, n) VALUES (?, ?, 1) ON CONFLICT(user, day) DO UPDATE SET n = n + 1',
      u.id, new Date().toISOString().slice(0, 10),
    );
    return json({ ok: true });
  }

  /** every night: pending children's accounts older than 30 days, expired codes and sessions go */
  async alarm() {
    const now = Date.now();
    for (const u of this.sql.exec<{ id: string }>("SELECT id FROM users WHERE age = 'child' AND parent_ok = 0 AND created < ?", now - 30 * 864e5).toArray())
      this.deleteUser(u.id);
    // never finished the profile in a week
    for (const u of this.sql.exec<{ id: string }>('SELECT id FROM users WHERE nick IS NULL AND created < ?', now - 7 * 864e5).toArray()) this.deleteUser(u.id);
    this.sql.exec('DELETE FROM codes WHERE expires < ?', now - 864e5);
    this.sql.exec('DELETE FROM newsletter_codes WHERE expires < ?', now - 864e5);
    this.sql.exec('DELETE FROM sessions WHERE expires < ?', now);
    this.sql.exec('DELETE FROM chat_day WHERE day < ?', new Date(now - 90 * 864e5).toISOString().slice(0, 10));
    this.sql.exec('DELETE FROM mail_day WHERE day < ?', new Date(now - 90 * 864e5).toISOString().slice(0, 10));
    this.sql.exec('DELETE FROM ip_day WHERE day < ?', new Date(now - 2 * 864e5).toISOString().slice(0, 10));
    this.sql.exec('DELETE FROM mashal_day WHERE day < ?', new Date(now - 90 * 864e5).toISOString().slice(0, 10));
    this.sql.exec('DELETE FROM newsletter_unsub_tokens WHERE created < ?', now - 365 * 864e5);
    this.sql.exec('DELETE FROM newsletter_deliveries WHERE sent < ?', now - 2 * 365 * 864e5);
    this.sql.exec('DELETE FROM dreidel_tickets WHERE expires < ?', now);
    // reviews the bot could not read (Claude was unavailable) — once more
    for (const r of this.sql
      .exec<{ id: string }>(
        `SELECT r.id FROM reviews r LEFT JOIN review_bot b ON b.id = r.id
         WHERE r.status = 'new' AND r.at < ? AND (b.id IS NULL OR (b.by = 'list' AND b.v = 'human')) LIMIT 20`,
        now - 10 * 60_000,
      )
      .toArray())
      await this.moderate(r.id);
    await this.ctx.storage.setAlarm(now + 864e5);
  }

  /** the round of the common box that is being filled now */
  private round(): { n: number; coins: number } {
    const r = this.one<{ n: number; coins: number }>('SELECT n, coins FROM pushka_rounds WHERE closed IS NULL ORDER BY n DESC LIMIT 1');
    if (r) return r;
    const n = (this.one<{ n: number }>('SELECT COALESCE(MAX(n), 0) AS n FROM pushka_rounds')?.n ?? 0) + 1;
    this.sql.exec('INSERT INTO pushka_rounds (n, coins) VALUES (?, 0)', n);
    return { n, coins: 0 };
  }
  private votes(round: number): Record<string, number> {
    return Object.fromEntries(
      this.sql.exec<{ cause: string; n: number }>('SELECT cause, SUM(amount) AS n FROM pushka_gifts WHERE round = ? GROUP BY cause', round).toArray().map((r) => [r.cause, r.n]),
    );
  }
  /** the box as everyone sees it: only numbers, no names */
  private pushka(user?: string): PushkaState {
    const r = this.round();
    const closed = this.sql.exec<{ n: number; closed: number; cause: string }>('SELECT n, closed, cause FROM pushka_rounds WHERE closed IS NOT NULL ORDER BY n DESC LIMIT 20').toArray();
    const mine = user ? this.one<{ n: number }>('SELECT COALESCE(SUM(amount), 0) AS n FROM pushka_gifts WHERE user = ? AND round = ?', user, r.n)!.n : undefined;
    return { round: r.n, coins: r.coins, target: PUSHKA_TARGET, votes: this.votes(r.n), closed: closed.map((c) => ({ n: c.n, at: c.closed, cause: c.cause })), ...(mine === undefined ? {} : { mine }) };
  }

  private deleteUser(id: string) {
    for (const c of this.sql.exec<{ id: string }>('SELECT id FROM classes WHERE teacher = ?', id).toArray()) {
      this.sql.exec('DELETE FROM members WHERE class = ?', c.id);
      this.sql.exec('DELETE FROM classes WHERE id = ?', c.id);
    }
    this.sql.exec('DELETE FROM review_bot WHERE id IN (SELECT id FROM reviews WHERE user = ?)', id);
    for (const t of ['members', 'progress', 'sessions', 'ai', 'consent_mail', 'wallets', 'wallet_ledger', 'wallet_reservations', 'dreidel_tickets', 'game_scores', 'reviews']) this.sql.exec(`DELETE FROM ${t} WHERE user = ?`, id);
    // the coins given stay in the common box, without the account
    this.sql.exec("UPDATE pushka_gifts SET user = '' WHERE user = ?", id);
    this.sql.exec('DELETE FROM users WHERE id = ?', id);
  }

  /** a session for the account of this email (made on the first sign-in) */
  private async signIn(email: string, l: unknown) {
    let u = this.one<User>('SELECT * FROM users WHERE email = ?', email);
    if (!u) {
      const id = random(12);
      this.sql.exec('INSERT INTO users (id, email, lang, created, last) VALUES (?, ?, ?, ?, ?)', id, email, lang(l), Date.now(), Date.now());
      u = this.one<User>('SELECT * FROM users WHERE id = ?', id)!;
    }
    const token = random(32);
    this.sql.exec('INSERT INTO sessions (hash, user, expires) VALUES (?, ?, ?)', await sha(token), u.id, Date.now() + SESSION_TTL);
    return json({ token, ...this.me(u) });
  }

  /**
   * «Наше сообщество»: minutes of engaged use, one counter per UTC day — no device, no account, no page. The IP comes as a hash
   * and only caps what one address adds in a day (`MINUTES_PER_IP`); those rows go a few days later.
   * Returns how many minutes were counted.
   */
  addMinutes(day: string, ipHash: string, m: number): number {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !Number.isInteger(m) || m < 1) return 0;
    const used = this.one<{ m: number }>('SELECT m FROM active_ip WHERE day = ? AND ip = ?', day, ipHash)?.m ?? 0;
    const add = Math.min(m, MINUTES_PER_IP - used);
    if (add <= 0) return 0;
    this.sql.exec('INSERT INTO active_ip (day, ip, m) VALUES (?, ?, ?) ON CONFLICT(day, ip) DO UPDATE SET m = m + excluded.m', day, ipHash, add);
    this.sql.exec('INSERT INTO active_minutes (day, m) VALUES (?, ?) ON CONFLICT(day) DO UPDATE SET m = m + excluded.m', day, add);
    this.sql.exec('DELETE FROM active_ip WHERE day < ?', new Date(Date.parse(day) - 3 * 864e5).toISOString().slice(0, 10));
    return add;
  }

  /**
   * «Профессиональная притча» (mashal.ts): a parable composed for a profession on a day's card — kept for everyone who asks for
   * the same one. No reader, no account, no IP: the key (maamar, day, language, the card's stamp, the word of the profession),
   * the word as typed, and the parable (or «not a profession»).
   */
  mashalGet(key: string): { ok: true; text: string } | { ok: false } | null {
    const r = this.one<{ ok: number; text: string }>('SELECT ok, text FROM mashal WHERE key = ?', key);
    if (!r) return null;
    return r.ok ? { ok: true, text: r.text } : { ok: false };
  }

  /** the column `pairs` is kept empty: the game joins its pairs on the chapter's own parable (24.12.2026) */
  mashalPut(key: string, profession: string, value: { ok: true; text: string } | { ok: false }): void {
    if (typeof key !== 'string' || key.length > 160) return;
    this.sql.exec(
      `INSERT INTO mashal (key, ok, text, pairs, profession, at) VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(key) DO UPDATE SET ok = excluded.ok, text = excluded.text, pairs = excluded.pairs, profession = excluded.profession, at = excluded.at`,
      key, value.ok ? 1 : 0, value.ok ? value.text.slice(0, 1000) : '', '[]', profession.slice(0, 40), Date.now(),
    );
    // the table can't grow without end: the oldest go first
    const n = this.one<{ n: number }>('SELECT COUNT(*) AS n FROM mashal')?.n ?? 0;
    if (n > MASHAL_KEEP) this.sql.exec('DELETE FROM mashal WHERE key IN (SELECT key FROM mashal ORDER BY at LIMIT ?)', n - MASHAL_KEEP + 500);
  }

  /** one more composed parable today — from everyone together (`limit`) and from this IP (`perIp`); false — over a limit */
  mashalBudget(day: string, ipHash: string, limit: number, perIp: number): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
    const n = this.one<{ n: number }>('SELECT n FROM mashal_day WHERE day = ?', day)?.n ?? 0;
    if (n >= limit) return false;
    const mine = this.one<{ n: number }>("SELECT n FROM ip_day WHERE kind = 'mashal' AND day = ? AND ip = ?", day, ipHash)?.n ?? 0;
    if (mine >= perIp) return false;
    this.sql.exec("INSERT INTO ip_day (kind, day, ip, n) VALUES ('mashal', ?, ?, 1) ON CONFLICT(kind, day, ip) DO UPDATE SET n = n + 1", day, ipHash);
    this.sql.exec('INSERT INTO mashal_day (day, n) VALUES (?, 1) ON CONFLICT(day) DO UPDATE SET n = n + 1', day);
    return true;
  }

  /** minutes counted: on `today`, from `weekStart` to today, and all days */
  minutesTotals(today: string, weekStart: string): { today: number; week: number; all: number } {
    const sum = (where: string, ...args: string[]) => this.one<{ n: number | null }>(`SELECT SUM(m) AS n FROM active_minutes ${where}`, ...args)?.n ?? 0;
    return { today: sum('WHERE day = ?', today), week: sum('WHERE day >= ? AND day <= ?', weekStart, today), all: sum('') };
  }

  async fetch(req: Request): Promise<Response> {
    if (!(await this.ctx.storage.getAlarm())) await this.ctx.storage.setAlarm(Date.now() + 864e5);
    const url = new URL(req.url);
    const path = url.pathname;
    const allowed = methodsFor(path);
    if (!allowed) return fail('not found', 404);
    if (!allowed.includes(req.method))
      return new Response(JSON.stringify({ error: 'method' }), {
        status: 405,
        headers: { 'Content-Type': 'application/json', Allow: allowed.join(', ') },
      });
    const body = req.method === 'POST' || req.method === 'PUT' ? ((await req.json().catch(() => null)) as Record<string, any> | null) : null;
    if ((req.method === 'POST' || req.method === 'PUT') && !body) return fail('bad json');

    if (path.startsWith('/internal/dreidel/')) {
      if (!this.env.DREIDEL_INTERNAL_SECRET || req.headers.get('X-Dreidel-Internal') !== this.env.DREIDEL_INTERNAL_SECRET)
        return fail('auth', 401);
      if (path === '/internal/dreidel/consume') {
        const { ticket, room } = body!;
        if (typeof ticket !== 'string' || ticket.length > 100 || typeof room !== 'string' || !/^[A-Z0-9]{5}$/.test(room)) return fail('ticket');
        const hash = await sha(ticket);
        const row = this.one<{ user: string; expires: number; used: number }>(
          'SELECT user, expires, used FROM dreidel_tickets WHERE hash = ? AND room = ?', hash, room,
        );
        if (!row || row.used || row.expires < Date.now()) return fail('ticket', 401);
        const u = this.one<User>('SELECT * FROM users WHERE id = ?', row.user);
        if (!u || !active(u)) return fail('account', 403);
        this.sql.exec('UPDATE dreidel_tickets SET used = 1 WHERE hash = ? AND used = 0', hash);
        return json({ ok: true, userId: u.id, name: u.nick });
      }
      if (path === '/internal/dreidel/reward') {
        // The game is played with virtual coins; the winnings of a player with an account become Pelecoin (capped).
        const { userId, room, amount } = body!;
        if (typeof userId !== 'string' || typeof room !== 'string' || !/^[A-Z0-9]{5}:\d{10,16}$/.test(room)) return fail('reward');
        if (!Number.isInteger(amount) || amount < 0 || amount > DREIDEL_REWARD_MAX) return fail('amount');
        const u = this.one<User>('SELECT * FROM users WHERE id = ?', userId);
        if (!u || !active(u)) return json({ ok: true, gained: 0, account: false });
        const ledgerId = `dreidel:${u.id}:${room}`;
        if (this.one<{ n: number }>('SELECT 1 AS n FROM wallet_ledger WHERE id = ?', ledgerId)) return json({ ok: true, gained: 0, duplicate: true });
        if (amount === 0) return json({ ok: true, gained: 0 });
        const dayStart = Date.parse(new Date().toISOString().slice(0, 10) + 'T00:00:00Z');
        const games = this.one<{ n: number }>("SELECT COUNT(*) AS n FROM wallet_ledger WHERE user = ? AND kind = 'dreidel' AND at >= ?", u.id, dayStart)?.n ?? 0;
        if (games >= DREIDEL_REWARD_GAMES) return json({ ok: true, gained: 0, capped: true });
        // a player who never opened Pelecoin has no server wallet yet: create it (with the old balance from the progress)
        const w = this.initializeWallet(u);
        if (!w) return fail('wallet', 503);
        const next = w.balance + amount;
        this.ctx.storage.transactionSync(() => {
          this.sql.exec('UPDATE wallets SET balance = ? WHERE user = ?', next, u.id);
          this.sql.exec('INSERT INTO wallet_ledger (id, user, kind, amount, balance_after, ref, at) VALUES (?, ?, ?, ?, ?, ?, ?)',
            ledgerId, u.id, 'dreidel', amount, next, `dreidel:${room}`, Date.now());
        });
        return json({ ok: true, gained: amount, balance: next });
      }
      if (path === '/internal/dreidel/reserve' || path === '/internal/dreidel/settle') {
        const { userId, room, payout } = body!;
        if (typeof userId !== 'string' || typeof room !== 'string' || !/^[A-Z0-9]{5}:\d{10,16}$/.test(room)) return fail('reservation');
        const u = this.one<User>('SELECT * FROM users WHERE id = ?', userId);
        if (!u || !active(u)) return fail('account', 403);
        const ref = `dreidel:${room}`;
        if (path.endsWith('/reserve')) {
          const w = this.wallet(u);
          if (!w) return fail('wallet', 503);
          const old = this.one<{ amount: number; status: string }>('SELECT amount, status FROM wallet_reservations WHERE user = ? AND ref = ?', u.id, ref);
          if (old) return old.status === 'active' ? json({ ok: true, duplicate: true }) : fail('settled', 409);
          if (w.balance < 10) return fail('balance', 409);
          const next = w.balance - 10;
          this.ctx.storage.transactionSync(() => {
            this.sql.exec('UPDATE wallets SET balance = ? WHERE user = ? AND balance >= 10', next, u.id);
            this.sql.exec('INSERT INTO wallet_reservations (user, ref, amount, status, at) VALUES (?, ?, 10, ?, ?)', u.id, ref, 'active', Date.now());
            this.sql.exec('INSERT INTO wallet_ledger (id, user, kind, amount, balance_after, ref, at) VALUES (?, ?, ?, ?, ?, ?, ?)',
              `reserve:${u.id}:${ref}`, u.id, 'reserve', -10, next, ref, Date.now());
          });
          return json({ ok: true, balance: next });
        }
        const reservation = this.one<{ amount: number; status: string }>('SELECT amount, status FROM wallet_reservations WHERE user = ? AND ref = ?', u.id, ref);
        if (!reservation) return json({ ok: true, notReserved: true });
        if (reservation.status !== 'active') return json({ ok: true, duplicate: true });
        if (!Number.isInteger(payout) || payout < 0 || payout > 300) return fail('payout');
        const w = this.wallet(u);
        if (!w) return fail('wallet', 503);
        const next = w.balance + payout;
        this.ctx.storage.transactionSync(() => {
          this.sql.exec("UPDATE wallet_reservations SET status = 'settled' WHERE user = ? AND ref = ? AND status = 'active'", u.id, ref);
          this.sql.exec('UPDATE wallets SET balance = ? WHERE user = ?', next, u.id);
          this.sql.exec('INSERT OR IGNORE INTO wallet_ledger (id, user, kind, amount, balance_after, ref, at) VALUES (?, ?, ?, ?, ?, ?, ?)',
            `settle:${u.id}:${ref}`, u.id, 'settle', payout, next, ref, Date.now());
        });
        return json({ ok: true, balance: next, payout });
      }
      return fail('not found', 404);
    }

    // `home` — сервер хранит записи «Моего еврейского дома» и сам бережёт серию, когда страница шлёт только их (public/home/index.html)
    if (path === '/config') return json({ mail: !!this.env.RESEND_API_KEY || this.env.DEV_CODES === '1', google: this.env.GOOGLE_CLIENT_ID || null, home: true });
    if (path === '/chat-quota') return this.chatQuota(req);
    if (path === '/newsletter/code') return this.newsletterCode(body!, req);
    if (path === '/newsletter/confirm') return this.confirmNewsletter(body!);
    if (path === '/newsletter/deliver') return this.deliverNewsletter(req, body!);
    if (path === '/newsletter/unsubscribe') {
      const token = String(body!.token ?? '');
      if (!token || token.length > 64) return fail('token');
      const row = this.one<{ email: string }>('SELECT email FROM newsletter_unsub_tokens WHERE hash = ?', await sha(token));
      if (!row) return fail('token', 404);
      this.sql.exec('DELETE FROM newsletter_subscribers WHERE email = ?', row.email);
      this.sql.exec('DELETE FROM newsletter_unsub_tokens WHERE email = ?', row.email);
      this.sql.exec('DELETE FROM newsletter_deliveries WHERE email = ?', row.email);
      return json({ ok: true });
    }

    /* ── login ── */
    if (path === '/code') {
      const email = String(body!.email ?? '').trim().toLowerCase();
      if (!validEmail(email)) return fail('email');
      const now = Date.now();
      const prev = this.one<{ sent: number; sent_hour: number }>('SELECT sent, sent_hour FROM codes WHERE email = ?', email);
      if (prev && now - prev.sent < 60_000) return fail('wait', 429);
      const hourCount = prev && now - prev.sent < 3600_000 ? prev.sent_hour + 1 : 1;
      if (hourCount > 5) return fail('wait', 429);
      const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000).padStart(6, '0');
      this.sql.exec(
        `INSERT INTO codes (email, hash, expires, tries, sent, sent_hour) VALUES (?, ?, ?, 0, ?, ?)
         ON CONFLICT(email) DO UPDATE SET hash = excluded.hash, expires = excluded.expires, tries = 0, sent = excluded.sent, sent_hour = excluded.sent_hour`,
        email, await sha(`${email}:${code}`), now + CODE_TTL, now, hourCount,
      );
      if (!this.mailBudget(req)) return fail('wait', 429);
      try {
        await sendMail(this.env, email, MAIL.code[lang(body!.lang)](code));
      } catch (e) {
        console.error(e);
        return fail('mail', 503);
      }
      return json({ ok: true });
    }
    if (path === '/login') {
      const email = String(body!.email ?? '').trim().toLowerCase();
      const code = String(body!.code ?? '').replace(/\D/g, '');
      const c = this.one<{ hash: string; expires: number; tries: number }>('SELECT hash, expires, tries FROM codes WHERE email = ?', email);
      if (!c || c.expires < Date.now() || c.tries >= CODE_TRIES) return fail('expired', 401);
      if (c.hash !== (await sha(`${email}:${code}`))) {
        this.sql.exec('UPDATE codes SET tries = tries + 1 WHERE email = ?', email);
        return fail('code', 401);
      }
      this.sql.exec('DELETE FROM codes WHERE email = ?', email);
      return this.signIn(email, body!.lang);
    }
    if (path === '/google') {
      const clientId = this.env.GOOGLE_CLIENT_ID;
      if (!clientId) return fail('google', 404);
      let r: Awaited<ReturnType<typeof verifyGoogleToken>>;
      try {
        r = await verifyGoogleToken(String(body!.idToken ?? ''), { clientId, nonce: String(body!.nonce ?? '') });
      } catch (e) {
        console.error(e);
        return fail('failed', 503);
      }
      if (!r.ok) return fail('google', 401);
      if (!validEmail(r.email)) return fail('email');
      return this.signIn(r.email, body!.lang);
    }
    if (path === '/consent') {
      const token = String(body!.token ?? '');
      if (!token || token.length > 64) return fail('token');
      const u = this.one<User>('SELECT * FROM users WHERE consent = ?', await sha(token));
      if (!u) return fail('token', 404);
      this.sql.exec('UPDATE users SET parent_ok = 1, consent = NULL WHERE id = ?', u.id);
      return json({ ok: true, nick: u.nick });
    }
    // the public leaderboard (владелец, 13.12.2026): everyone who agreed to be shown and the first players (src/core/leaderBots.ts);
    // the admin (the same GitHub token as /stats) sees the bots marked
    if (path === '/leaders' && !url.searchParams.get('class')) {
      // a signed-in account also gets its own place (`#/account`); otherwise the admin's GitHub token — the bots marked
      const me = req.headers.has('Authorization') ? await this.user(req) : null;
      if (!me && req.headers.has('Authorization') && (await this.admin(req))) return json(this.leaders(null, true));
      // the same for a minute: every open page asks, the table is a scan of all accounts
      if (!this.board || this.board.t < Date.now() - 60_000) this.board = { t: Date.now(), v: this.leaders(null), rows: this.boardRows(null) };
      return json(me && active(me) ? { ...this.board.v, mine: this.placeFor(me, this.board.rows) } : this.board.v);
    }
    if (path === '/stats') {
      if (!(await this.admin(req))) return fail('admin', 403);
      return json({ ...this.stats(), learners: await learnersCount(this.env) });
    }

    // the common tzedakah box: anyone sees it; a signed-in player also sees their own part of the round
    if (path === '/pushka' && req.method === 'GET') return json(this.pushka((await this.user(req))?.id));

    // «Отзывы»: the approved ones — for everyone (the same for a minute), with the account's own one; `?all=1` with the
    // admin's GitHub token — all of them, the new ones first (`#/admin/reviews`)
    if (path === '/reviews' && req.method === 'GET') {
      if (url.searchParams.get('all') === '1') {
        if (!(await this.admin(req))) return fail('admin', 403);
        return json(this.reviewList(true));
      }
      if (!this.reviewCache || this.reviewCache.t < Date.now() - 60_000) this.reviewCache = { t: Date.now(), v: this.reviewList(false) };
      const me = req.headers.has('Authorization') ? await this.user(req) : null;
      const mine = me ? this.reviewRows('r.user = ?', [me.id])[0] ?? null : undefined;
      return json({ ...this.reviewCache.v, ...(mine !== undefined && { mine }) });
    }
    if (path === '/reviews/moderate') {
      if (!(await this.admin(req))) return fail('admin', 403);
      const id = String(body!.id ?? '');
      const r = this.one<{ user: string }>('SELECT user FROM reviews WHERE id = ?', id);
      if (!r) return fail('review', 404);
      const action = body!.action;
      if (action === 'ok' || action === 'hidden') this.sql.exec('UPDATE reviews SET status = ? WHERE id = ?', action, id);
      else if (action === 'delete') {
        this.sql.exec('DELETE FROM reviews WHERE id = ?', id);
        this.sql.exec('DELETE FROM review_bot WHERE id = ?', id);
      } else if (action === 'recheck') await this.moderate(id, true);
      else if (action === 'reply') {
        const reply = cleanReview(body!.reply, REPLY_MAX);
        this.sql.exec('UPDATE reviews SET reply = ?, reply_at = ? WHERE id = ?', reply || null, reply ? Date.now() : null, id);
      } else return fail('action');
      this.reviewCache = null;
      return json(this.reviewList(true));
    }

    /* ── signed in ── */
    const u = await this.user(req);
    if (!u) return fail('auth', 401);

    if (path === '/wallet/init') {
      if (!active(u)) return fail('pending', 403);
      const w = this.initializeWallet(u);
      return w ? json({ ok: true, balance: w.balance, initialized: w.initialized }) : fail('wallet', 503);
    }

    if (path === '/dreidel-ticket') {
      if (!active(u)) return fail('pending', 403);
      if (!this.env.DREIDEL_INTERNAL_SECRET) return fail('escrow', 503);
      const room = body!.room;
      if (typeof room !== 'string' || !/^[A-Z0-9]{5}$/.test(room)) return fail('room');
      const ticket = random(24);
      this.sql.exec('INSERT INTO dreidel_tickets (hash, user, room, expires, used) VALUES (?, ?, ?, ?, 0)',
        await sha(ticket), u.id, room, Date.now() + 60_000);
      return json({ ticket, name: u.nick });
    }

    if (path === '/wallet' && req.method === 'GET') {
      if (!active(u)) return fail('pending', 403);
      const w = this.wallet(u);
      if (!w) return fail('wallet', 409);
      const ledger = this.sql.exec<{ kind: string; amount: number; ref: string | null; at: number }>(
        'SELECT kind, amount, ref, at FROM wallet_ledger WHERE user = ? ORDER BY at, id', u.id,
      ).toArray();
      return json({ balance: w.balance, initialized: w.initialized, ledger });
    }

    if (path === '/wallet/earn') {
      if (!active(u)) return fail('pending', 403);
      const { id, kind } = body!;
      if (typeof id !== 'string' || !/^[A-Za-z0-9:_-]{1,100}$/.test(id) || !['read', 'answer', 'chest'].includes(kind)) return fail('reward');
      const w = this.wallet(u);
      if (!w) return fail('wallet', 409);
      const ledgerId = `earn:${u.id}:${kind}:${id}`;
      const prior = this.one<{ balance_after: number }>('SELECT balance_after FROM wallet_ledger WHERE id = ?', ledgerId);
      if (prior) return json({ ok: true, gained: 0, balance: w.balance, duplicate: true });
      const day = new Date().toISOString().slice(0, 10);
      const baseAmount = kind === 'read' ? 1 : kind === 'answer' ? 3 : 10;
      const dayStart = Date.parse(day + 'T00:00:00Z');
      const earned = this.one<{ n: number }>(
        "SELECT COALESCE(SUM(amount), 0) AS n FROM wallet_ledger WHERE user = ? AND (kind = 'opening' OR kind = 'legacy:earned' OR kind LIKE 'earn:%')", u.id,
      )?.n ?? 0;
      const given = this.one<{ n: number }>(
        "SELECT COALESCE(SUM(-amount), 0) AS n FROM wallet_ledger WHERE user = ? AND kind = 'give'", u.id,
      )?.n ?? 0;
      const earnedToday = this.one<{ n: number }>(
        "SELECT COUNT(*) AS n FROM wallet_ledger WHERE user = ? AND kind IN ('earn:read', 'earn:answer') AND at >= ?", u.id, dayStart,
      )?.n ?? 0;
      const doubled = kind !== 'chest' && earnedToday === 0 && earned > 0 && given >= Math.ceil(earned / 10);
      const amount = baseAmount * (doubled ? 2 : 1);
      if (kind === 'chest') {
        const last = this.one<{ at: number }>("SELECT at FROM wallet_ledger WHERE user = ? AND kind = 'earn:chest' ORDER BY at DESC LIMIT 1", u.id)?.at ?? 0;
        if (last && Date.now() - last < 7 * 864e5) return fail('cap', 429);
      } else {
        const n = this.one<{ n: number }>('SELECT COUNT(*) AS n FROM wallet_ledger WHERE user = ? AND kind = ? AND at >= ?', u.id, `earn:${kind}`, Date.parse(day + 'T00:00:00Z'))?.n ?? 0;
        if (n >= (kind === 'read' ? 5 : 20)) return fail('cap', 429);
      }
      let next = 0;
      this.ctx.storage.transactionSync(() => {
        this.sql.exec('UPDATE wallets SET balance = balance + ? WHERE user = ?', amount, u.id);
        next = this.one<{ balance: number }>('SELECT balance FROM wallets WHERE user = ?', u.id)!.balance;
        this.sql.exec('INSERT INTO wallet_ledger (id, user, kind, amount, balance_after, ref, at) VALUES (?, ?, ?, ?, ?, ?, ?)',
          ledgerId, u.id, `earn:${kind}`, amount, next, id, Date.now());
      });
      return json({ ok: true, gained: amount, balance: next });
    }

    // «Игровой баланс» (src/core/gameScore.ts): the points of the games add up in the account; a game (`ref`) counts once
    // «Перевести в Pelecoin» (`/games/convert {coins, id}`): the points go (a row `convert` below zero), the coins come (`earn:game`)
    if (path === '/games/score' || path === '/games/convert') {
      if (!active(u)) return fail('pending', 403);
      const dayStart = Date.parse(new Date().toISOString().slice(0, 10) + 'T00:00:00Z');
      const converted = () => this.one<{ n: number }>("SELECT COALESCE(SUM(amount), 0) AS n FROM wallet_ledger WHERE user = ? AND kind = 'earn:game' AND at >= ?", u.id, dayStart)?.n ?? 0;
      const sum = () => {
        const rows = this.sql.exec<{ game: string; n: number }>('SELECT game, COALESCE(SUM(points), 0) AS n FROM game_scores WHERE user = ? GROUP BY game', u.id).toArray();
        const games = Object.fromEntries(SCORE_GAMES.map((g) => [g, rows.find((r) => r.game === g)?.n ?? 0]));
        const total = rows.reduce((a, r) => a + r.n, 0);
        return { total, games, can: convertible(total, converted()), left: Math.max(0, CONVERT_DAY - converted()) };
      };
      if (req.method === 'GET') return json(sum());
      if (path === '/games/convert') {
        const { coins, id } = body!;
        if (!Number.isInteger(coins) || coins < 1 || coins > CONVERT_DAY || !validConvertId(id)) return fail('convert');
        const w = this.wallet(u);
        if (!w) return fail('wallet', 409);
        const ledgerId = `earn:${u.id}:game:${id}`;
        if (this.one('SELECT id FROM wallet_ledger WHERE id = ?', ledgerId)) return json({ ok: true, coins: 0, duplicate: true, ...sum() });
        if (coins > CONVERT_DAY - converted()) return fail('cap', 429);
        if (coins > sum().can) return fail('points', 409);
        this.ctx.storage.transactionSync(() => {
          this.sql.exec('INSERT INTO game_scores (id, user, game, points, at) VALUES (?, ?, ?, ?, ?)', `${u.id}:convert:${id}`, u.id, 'convert', -coins * POINTS_PER_COIN, Date.now());
          this.sql.exec('UPDATE wallets SET balance = balance + ? WHERE user = ?', coins, u.id);
          const next = this.one<{ balance: number }>('SELECT balance FROM wallets WHERE user = ?', u.id)!.balance;
          this.sql.exec('INSERT INTO wallet_ledger (id, user, kind, amount, balance_after, ref, at) VALUES (?, ?, ?, ?, ?, ?, ?)',
            ledgerId, u.id, 'earn:game', coins, next, id, Date.now());
        });
        return json({ ok: true, coins, ...sum() });
      }
      const { game, ref, points } = body!;
      if (!validScoreGame(game) || !validScoreRef(ref) || !validScore(game, points)) return fail('score');
      const id = `${u.id}:${game}:${ref}`;
      if (this.one('SELECT id FROM game_scores WHERE id = ?', id)) return json({ ok: true, gained: 0, duplicate: true, ...sum() });
      const today = this.one<{ n: number }>('SELECT COUNT(*) AS n FROM game_scores WHERE user = ? AND points > 0 AND at >= ?', u.id, dayStart)?.n ?? 0;
      if (today >= SCORE_DAY) return fail('cap', 429);
      this.sql.exec('INSERT INTO game_scores (id, user, game, points, at) VALUES (?, ?, ?, ?, ?)', id, u.id, game, points, Date.now());
      return json({ ok: true, gained: points, ...sum() });
    }

    if (path === '/wallet/buy') {
      if (!active(u)) return fail('pending', 403);
      const { item } = body!;
      const costs: Record<string, number> = { alef: 15, chai: 18, pushka: 25 };
      if (typeof item !== 'string' || !(item in costs)) return fail('item');
      const w = this.wallet(u);
      if (!w) return fail('wallet', 409);
      const ledgerId = `buy:${u.id}:${item}`;
      if (this.one('SELECT id FROM wallet_ledger WHERE user = ? AND kind = \'buy\' AND ref = ?', u.id, item)) return fail('owned', 409);
      if (w.balance < costs[item]) return fail('balance', 409);
      let next = 0;
      this.ctx.storage.transactionSync(() => {
        this.sql.exec('UPDATE wallets SET balance = balance - ? WHERE user = ? AND balance >= ?', costs[item], u.id, costs[item]);
        next = this.one<{ balance: number }>('SELECT balance FROM wallets WHERE user = ?', u.id)!.balance;
        this.sql.exec('INSERT INTO wallet_ledger (id, user, kind, amount, balance_after, ref, at) VALUES (?, ?, ?, ?, ?, ?, ?)',
          ledgerId, u.id, 'buy', -costs[item], next, item, Date.now());
      });
      return json({ ok: true, balance: next });
    }



    if (path === '/pushka') {
      // a gift of game coins: taken once by its id; not more than GIFT_DAY coins a day from an account
      const { id, amount, cause } = body!;
      if (typeof id !== 'string' || !/^[a-z0-9]{6,24}$/.test(id) || !Number.isInteger(amount) || amount < 1 || amount > GIFT_MAX || !isCause(cause)) return fail('gift');
      const key = `${u.id}:${id}`;
      if (!this.one('SELECT id FROM pushka_gifts WHERE id = ?', key)) {
        // a young account, or an account that gave its share of this round, does not give (the box is real money)
        if (Date.now() - u.created < GIFT_AGE_DAYS * 864e5) return fail('young', 409);
        const current = this.round();
        const mine = this.one<{ n: number }>('SELECT COALESCE(SUM(amount), 0) AS n FROM pushka_gifts WHERE user = ? AND round = ?', u.id, current.n)!.n;
        if (mine + amount > GIFT_ROUND) return fail('round', 409);
        const day = new Date().toISOString().slice(0, 10);
        const today = this.one<{ n: number }>('SELECT COALESCE(SUM(amount), 0) AS n FROM pushka_gifts WHERE user = ? AND day = ?', u.id, day)!.n;
        if (today + amount > GIFT_DAY) return fail('day', 429);
        const wallet = this.wallet(u);
        if (!wallet) return fail('wallet', 409);
        const priorDebit = this.one<{ amount: number }>('SELECT amount FROM wallet_ledger WHERE id = ?', `gift:${key}`);
        if (priorDebit && priorDebit.amount !== -amount) return fail('gift', 409);
        if (!priorDebit && wallet.balance < amount) return fail('balance', 409);
        this.ctx.storage.transactionSync(() => {
          if (!priorDebit) {
            this.sql.exec('UPDATE wallets SET balance = balance - ? WHERE user = ? AND balance >= ?', amount, u.id, amount);
            const nextBalance = this.one<{ balance: number }>('SELECT balance FROM wallets WHERE user = ?', u.id)!.balance;
            this.sql.exec('INSERT INTO wallet_ledger (id, user, kind, amount, balance_after, ref, at) VALUES (?, ?, ?, ?, ?, ?, ?)',
              `gift:${key}`, u.id, 'give', -amount, nextBalance, id, Date.now());
          }
          let round = this.round();
          this.sql.exec('INSERT INTO pushka_gifts (id, user, round, amount, cause, day, at) VALUES (?, ?, ?, ?, ?, ?, ?)', key, u.id, round.n, amount, cause, day, Date.now());
          const next = pushkaAdd(round.coins, amount);
          for (let i = 0; i < next.filled; i++) {
            this.sql.exec('UPDATE pushka_rounds SET coins = ?, closed = ?, cause = ? WHERE n = ?', PUSHKA_TARGET, Date.now(), winningCause(this.votes(round.n)), round.n);
            this.sql.exec('INSERT INTO pushka_rounds (n, coins) VALUES (?, 0)', round.n + 1);
            round = { n: round.n + 1, coins: 0 };
          }
          this.sql.exec('UPDATE pushka_rounds SET coins = ? WHERE n = ?', next.coins, round.n);
        });
      }
      return json({ ok: true, pushka: this.pushka(u.id) });
    }

    if (path === '/me') return json(this.me(u));
    if (path === '/profile') {
      const nick = String(body!.nick ?? '').trim().replace(/\s+/g, ' ');
      if (!validNick(nick)) return fail('nick');
      const taken = this.one('SELECT 1 FROM users WHERE nick_lc = ? AND id != ?', nick.toLowerCase(), u.id);
      if (taken || isBotNick(nick)) return fail('nick-taken', 409);
      // the age group is chosen once: a child can't turn into an adult to skip the parent
      const age = u.age ?? (body!.age === 'adult' ? 'adult' : body!.age === 'child' ? 'child' : null);
      if (!age) return fail('age');
      let parent = u.parent_email;
      if (age === 'child' && !u.parent_ok) {
        const p = String(body!.parentEmail ?? '').trim().toLowerCase();
        if (!validEmail(p) || p === u.email) return fail('parent');
        parent = p;
      }
      this.sql.exec(
        'UPDATE users SET nick = ?, nick_lc = ?, age = ?, parent_email = ?, board = ?, lang = ? WHERE id = ?',
        nick, nick.toLowerCase(), age, parent, body!.board === false ? 0 : 1, lang(body!.lang), u.id,
      );
      const nu = this.one<User>('SELECT * FROM users WHERE id = ?', u.id)!;
      if (age === 'child' && !nu.parent_ok && (parent !== u.parent_email || !u.nick)) {
        try {
          await this.consentMail(nu);
        } catch (e) {
          console.error(e);
          return json({ ...this.me(nu), mail: false });
        }
      }
      return json(this.me(nu));
    }
    if (path === '/consent/resend') {
      if (u.age !== 'child' || u.parent_ok || !u.parent_email) return fail('no');
      try {
        await this.consentMail(u);
      } catch (e) {
        if ((e as Error).message === 'wait') return fail('wait', 429);
        console.error(e);
        return fail('mail', 503);
      }
      return json({ ok: true });
    }
    if (path === '/logout') {
      const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer /, '');
      this.sql.exec('DELETE FROM sessions WHERE hash = ?', await sha(token));
      return json({ ok: true });
    }
    if (path === '/delete') {
      this.deleteUser(u.id);
      return json({ ok: true });
    }

    /* ── progress: only for an active account (an adult, or a child with the parent's consent) ── */
    if (path === '/progress' && req.method === 'GET') {
      if (!active(u)) return json({ data: {}, updated: 0 });
      const p = this.one<{ data: string; updated: number }>('SELECT data, updated FROM progress WHERE user = ?', u.id);
      return json({ data: p ? JSON.parse(p.data) : {}, updated: p?.updated ?? 0 });
    }
    if (path === '/progress' && req.method === 'PUT') {
      if (!active(u)) return fail('pending', 403);
      const data = body!.data;
      if (!data || typeof data !== 'object' || Array.isArray(data)) return fail('data');
      const clean: Record<string, string> = {};
      for (const [k, v] of Object.entries(data))
        if (typeof v === 'string' && /^niflaot:(lesson:[a-z0-9-]{1,60}|daily|tanakh-quiz|hemshech|nigun|hemshech-done|tanakh-done|turim-done|rambam-done|tanya-done|maamar-done|mashal-done|sofer-done|psukim-done|stories-done|stories-quiz|words|halacha-words|notes|torah-words|torah-read|lashon|zip|patches|pics|study-days|coins|library|chochma|chochma-games|push-want|home|mode|courses|hebrew|lang|math-level)$/.test(k)) clean[k] = v;
      // merged with what the account already has: a second device that hasn't seen the first one's progress
      // must not overwrite it (each device sends its whole copy)
      const stored = this.one<{ data: string; summary: string }>('SELECT data, summary FROM progress WHERE user = ?', u.id);
      const merged = mergeSnapshots(clean, stored ? (JSON.parse(stored.data) as Snapshot) : {});
      const raw = JSON.stringify(merged);
      if (raw.length > MAX_PROGRESS) return fail('too large', 413);
      // the summary is counted here from the merged copy; only the streak comes from the device
      // «Мой еврейский дом» шлёт только свои записи, без серии: серия остаётся прежней
      let streak = body!.summary?.streak;
      if (streak === undefined && stored) {
        try {
          streak = JSON.parse(stored.summary).streak;
        } catch {}
      }
      const s = summarize(merged, clamp(streak, 1e4));
      const lessons: Record<string, number> = {};
      for (const [k, v] of Object.entries(s.lessons)) lessons[k] = clamp(v, 100);
      const summary = { points: clamp(s.points, 1e6), solved: clamp(s.solved, 1e4), days: clamp(s.days, 1e4), streak: s.streak, lessons };
      this.sql.exec(
        `INSERT INTO progress (user, data, summary, updated) VALUES (?, ?, ?, ?)
         ON CONFLICT(user) DO UPDATE SET data = excluded.data, summary = excluded.summary, updated = excluded.updated`,
        u.id, raw, JSON.stringify(summary), Date.now(),
      );
      return json({ ok: true });
    }

    /* ── «Отзывы»: one per account, 14+ only, shown after the admin approved it ── */
    if (path === '/reviews' && req.method === 'POST') {
      if (!active(u)) return fail('pending', 403);
      if (u.age !== 'adult') return fail('adult', 403);
      if (!validStars(body!.stars)) return fail('stars');
      const text = cleanReview(body!.text);
      if (text.length < REVIEW_MIN || text.length > REVIEW_MAX) return fail('text');
      if (hasLink(text)) return fail('link');
      const old = this.one<{ id: string; at: number }>('SELECT id, at FROM reviews WHERE user = ?', u.id);
      if (old && Date.now() - old.at < 60_000) return fail('wait', 429);
      // an edited review is checked again: the bot reads it now, and what it isn't sure of waits for the admin
      const id = old?.id ?? random(9);
      this.sql.exec(
        `INSERT INTO reviews (id, user, stars, text, lang, at, status) VALUES (?, ?, ?, ?, ?, ?, 'new')
         ON CONFLICT(user) DO UPDATE SET stars = excluded.stars, text = excluded.text, lang = excluded.lang, at = excluded.at, status = 'new'`,
        id, u.id, body!.stars, text, String(body!.lang ?? u.lang).slice(0, 5), Date.now(),
      );
      this.sql.exec('DELETE FROM review_bot WHERE id = ?', id);
      this.reviewCache = null;
      await this.moderate(id);
      return json({ mine: this.reviewRows('r.user = ?', [u.id])[0] ?? null });
    }
    if (path === '/reviews/delete') {
      this.sql.exec('DELETE FROM review_bot WHERE id IN (SELECT id FROM reviews WHERE user = ?)', u.id);
      this.sql.exec('DELETE FROM reviews WHERE user = ?', u.id);
      this.reviewCache = null;
      return json({ ok: true });
    }

    /* ── leaderboards and classes ── */
    if (path === '/leaders') {
      const cls = url.searchParams.get('class')!;
      const ok = this.one('SELECT 1 FROM classes WHERE id = ? AND teacher = ? UNION SELECT 1 FROM members WHERE class = ? AND user = ?', cls, u.id, cls, u.id);
      if (!ok) return fail('class', 404);
      return json(this.leaders(cls));
    }
    if (!active(u)) return fail('pending', 403);
    if (path === '/class' && req.method === 'POST') {
      if (u.age !== 'adult') return fail('adult', 403);
      const name = String(body!.name ?? '').trim().slice(0, 60);
      if (name.length < 2) return fail('name');
      if ((this.one<{ n: number }>('SELECT COUNT(*) AS n FROM classes WHERE teacher = ?', u.id)?.n ?? 0) >= 20) return fail('too many', 409);
      let code = '';
      do code = [...crypto.getRandomValues(new Uint8Array(6))].map((b) => CODE_ALPHABET[b % CODE_ALPHABET.length]).join('');
      while (this.one('SELECT 1 FROM classes WHERE code = ?', code));
      const id = random(9);
      this.sql.exec('INSERT INTO classes (id, code, name, teacher, created) VALUES (?, ?, ?, ?, ?)', id, code, name, u.id, Date.now());
      return json(this.me(u));
    }
    if (path === '/class/join') {
      const code = String(body!.code ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
      const c = this.one<{ id: string; teacher: string }>('SELECT id, teacher FROM classes WHERE code = ?', code);
      if (!c) return fail('class', 404);
      if (c.teacher !== u.id) this.sql.exec('INSERT OR IGNORE INTO members (class, user, joined) VALUES (?, ?, ?)', c.id, u.id, Date.now());
      return json(this.me(u));
    }
    if (path === '/class/leave') {
      const id = String(body!.id ?? '');
      const c = this.one<{ teacher: string }>('SELECT teacher FROM classes WHERE id = ?', id);
      if (c?.teacher === u.id) {
        this.sql.exec('DELETE FROM members WHERE class = ?', id);
        this.sql.exec('DELETE FROM classes WHERE id = ?', id);
      } else this.sql.exec('DELETE FROM members WHERE class = ? AND user = ?', id, u.id);
      return json(this.me(u));
    }
    if (path === '/class/remove') {
      const c = this.one('SELECT 1 FROM classes WHERE id = ? AND teacher = ?', String(body!.id ?? ''), u.id);
      if (!c) return fail('class', 404);
      const m = this.one<{ id: string }>('SELECT id FROM users WHERE nick_lc = ?', String(body!.nick ?? '').toLowerCase());
      if (m) this.sql.exec('DELETE FROM members WHERE class = ? AND user = ?', String(body!.id), m.id);
      return json({ ok: true });
    }
    if (path.startsWith('/class/')) {
      const id = path.slice(7);
      const c = this.one<{ id: string; name: string; code: string }>('SELECT id, name, code FROM classes WHERE id = ? AND teacher = ?', id, u.id);
      if (!c) return fail('class', 404);
      const members = this.sql
        .exec<{ nick: string; summary: string | null; updated: number | null; joined: number }>(
          `SELECT u.nick, p.summary, p.updated, m.joined FROM members m JOIN users u ON u.id = m.user
           LEFT JOIN progress p ON p.user = m.user WHERE m.class = ? ORDER BY u.nick_lc`,
          id,
        )
        .toArray()
        .map((m) => ({ nick: m.nick, ...(m.summary ? JSON.parse(m.summary) : { points: 0, solved: 0, days: 0, streak: 0, lessons: {} }), updated: m.updated, joined: m.joined }));
      return json({ class: c, members });
    }
    return fail('not found', 404);
  }

  /**
   * The admin (`#/admin/users`): the same GitHub token the text editor signs in with — its owner may push to the
   * site's repository. Checked at GitHub; a token that passed is remembered (as a hash) for 10 minutes.
   */
  private admins = new Map<string, number>();
  private board: { t: number; v: ReturnType<Accounts['leaders']>; rows: BoardRow[] } | null = null;
  private reviewCache: { t: number; v: ReviewList } | null = null;

  private reviewRows(where: string, args: unknown[], limit = REVIEWS_SHOWN, bot = false): Review[] {
    return this.sql
      .exec<{ id: string; nick: string; stars: number; text: string; lang: string; at: number; reply: string | null; status: string;
        bv: string | null; bwhy: string | null; bby: string | null; bat: number | null }>(
        `SELECT r.id, u.nick, r.stars, r.text, r.lang, r.at, r.reply, r.status, b.v AS bv, b.why AS bwhy, b.by AS bby, b.at AS bat
         FROM reviews r JOIN users u ON u.id = r.user LEFT JOIN review_bot b ON b.id = r.id
         WHERE u.nick IS NOT NULL AND ${where} ORDER BY CASE r.status WHEN 'new' THEN 0 ELSE 1 END, r.at DESC LIMIT ?`,
        ...args, limit,
      )
      .toArray()
      .map(({ bv, bwhy, bby, bat, ...r }) => ({
        ...r,
        status: r.status as Review['status'],
        ...(bot && { bot: bv ? ({ v: bv, why: bwhy ?? '', by: bby, at: bat ?? 0 } as BotVerdict) : null }),
      }));
  }

  /**
   * The bot-moderator reads one review: «publish» — shown at once, «reject» — hidden, «human» — waits for the admin.
   * The review may change while Claude reads it: then the verdict is not for this text and is dropped. `force` — the admin
   * asked again: the verdict also moves a review that was already approved or hidden.
   */
  private async moderate(id: string, force = false) {
    const r = this.one<{ stars: number; text: string; lang: string; at: number; status: string }>('SELECT stars, text, lang, at, status FROM reviews WHERE id = ?', id);
    if (!r) return;
    const verdict = await moderateReview(this.env.ANTHROPIC_API_KEY, r.stars, r.text, r.lang);
    const now = this.one<{ at: number; status: string }>('SELECT at, status FROM reviews WHERE id = ?', id);
    if (!now || now.at !== r.at) return;
    this.sql.exec(
      'INSERT INTO review_bot (id, v, why, by, at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET v = excluded.v, why = excluded.why, by = excluded.by, at = excluded.at',
      id, verdict.v, verdict.why, verdict.by, verdict.at,
    );
    if (now.status === 'new' || force) {
      const status = verdict.v === 'publish' ? 'ok' : verdict.v === 'reject' ? 'hidden' : 'new';
      this.sql.exec('UPDATE reviews SET status = ? WHERE id = ?', status, id);
    }
    this.reviewCache = null;
  }

  /** approved reviews and their stars; `all` — every review with its status (the admin) */
  private reviewList(all: boolean): ReviewList {
    const stars = this.sql.exec<{ stars: number }>("SELECT stars FROM reviews WHERE status = 'ok'").toArray().map((r) => r.stars);
    const reviews = all ? this.reviewRows('1 = 1', [], 500, true) : this.reviewRows("r.status = 'ok'", []).map(({ status: _s, ...r }) => r);
    return { reviews, ...summarizeStars(stars) };
  }

  private async admin(req: Request): Promise<boolean> {
    const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer /, '');
    if (!token || token.length > 300) return false;
    const h = await sha(token);
    if ((this.admins.get(h) ?? 0) > Date.now()) return true;
    const gh = (p: string) =>
      fetch(`https://api.github.com${p}`, {
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'User-Agent': 'niflaot-assistant' },
      }).then((r) => (r.ok ? (r.json() as Promise<any>) : null), () => null);
    const repo = await gh(`/repos/${ADMIN_REPO}`);
    let ok = !!(repo?.permissions?.push || repo?.permissions?.admin);
    // a fine-grained token may not report permissions: then — the owner of the repository
    if (!ok && repo) ok = String((await gh('/user'))?.login ?? '').toLowerCase() === ADMIN_REPO.split('/')[0].toLowerCase();
    if (ok) this.admins.set(h, Date.now() + 10 * 60_000);
    return ok;
  }

  /** «Пользователи» in the admin: how many accounts, how many came lately — numbers only, no emails or nicknames */
  private stats() {
    const now = Date.now();
    const n = (q: string, ...b: unknown[]) => this.one<{ n: number }>(q, ...b)?.n ?? 0;
    const since = (days: number) => now - days * 864e5;
    const periods = [1, 7, 30] as const;
    const day = (ms: number) => new Date(ms).toISOString().slice(0, 10);
    const daily: Record<string, { joined: number; active: number }> = {};
    for (let i = 29; i >= 0; i--) daily[day(now - i * 864e5)] = { joined: 0, active: 0 };
    for (const r of this.sql.exec<{ created: number; last: number }>('SELECT created, last FROM users WHERE nick IS NOT NULL AND (created >= ? OR last >= ?)', since(30), since(30)).toArray()) {
      if (daily[day(r.created)]) daily[day(r.created)].joined++;
      if (daily[day(r.last)]) daily[day(r.last)].active++;
    }
    return {
      total: n('SELECT COUNT(*) AS n FROM users WHERE nick IS NOT NULL'),
      unfinished: n('SELECT COUNT(*) AS n FROM users WHERE nick IS NULL'),
      adults: n("SELECT COUNT(*) AS n FROM users WHERE nick IS NOT NULL AND age = 'adult'"),
      children: n("SELECT COUNT(*) AS n FROM users WHERE nick IS NOT NULL AND age = 'child' AND parent_ok = 1"),
      pending: n("SELECT COUNT(*) AS n FROM users WHERE nick IS NOT NULL AND age = 'child' AND parent_ok = 0"),
      withProgress: n('SELECT COUNT(*) AS n FROM progress'),
      active: Object.fromEntries(periods.map((d) => [d, n('SELECT COUNT(*) AS n FROM users WHERE nick IS NOT NULL AND last >= ?', since(d))])),
      joined: Object.fromEntries(periods.map((d) => [d, n('SELECT COUNT(*) AS n FROM users WHERE nick IS NOT NULL AND created >= ?', since(d))])),
      langs: Object.fromEntries(
        this.sql.exec<{ lang: string; n: number }>('SELECT lang, COUNT(*) AS n FROM users WHERE nick IS NOT NULL GROUP BY lang').toArray().map((r) => [r.lang, r.n]),
      ),
      daily,
    };
  }

  /** everyone in a table (or a class's members): active accounts that agreed to be shown; the public one — with the bots */
  private boardRows(cls: string | null): BoardRow[] {
    const where = cls ? `JOIN members m ON m.user = u.id AND m.class = ?` : '';
    const rows: BoardRow[] = this.sql
      .exec<{ id: string; nick: string; summary: string }>(
        `SELECT u.id, u.nick, p.summary FROM users u JOIN progress p ON p.user = u.id ${where}
         WHERE u.nick IS NOT NULL AND (u.age = 'adult' OR u.parent_ok = 1) ${cls ? '' : 'AND u.board = 1'}`,
        ...(cls ? [cls] : []),
      )
      .toArray()
      .map((r) => ({ id: r.id, nick: r.nick, bot: false, ...JSON.parse(r.summary) }));
    if (!cls) rows.push(...botRows(new Date().toISOString().slice(0, 10)).map((b) => ({ id: '', ...b, bot: true })));
    return rows;
  }

  /** top 20 by points and by «Гематрия дня» streak and days */
  private leaders(cls: string | null, admin = false) {
    const rows = this.boardRows(cls);
    const top = (k: BoardKey) =>
      rows
        .filter((r) => r[k] > 0)
        .sort((a, b) => b[k] - a[k] || a.nick.localeCompare(b.nick))
        .slice(0, 20)
        .map((r) => (admin && r.bot ? { nick: r.nick, v: r[k], bot: true } : { nick: r.nick, v: r[k] }));
    return { points: top('points'), streak: top('streak'), days: top('days') };
  }

  /** the account's own place in each table — also when its nickname is hidden from it (then only the account sees it) */
  private placeFor(u: User, rows: BoardRow[]) {
    const p = this.one<{ summary: string }>('SELECT summary FROM progress WHERE user = ?', u.id);
    const own = p ? JSON.parse(p.summary) : {};
    const others = rows.filter((r) => r.id !== u.id);
    const k3 = ['points', 'streak', 'days'] as const;
    return Object.fromEntries(k3.map((k) => [k, placeOf(others.map((r) => r[k] ?? 0), Number(own[k]) || 0)])) as Record<BoardKey, ReturnType<typeof placeOf>>;
  }

}
