/**
 * «Правда или ложь» — с друзьями (вдвоём и больше) (владелец, 15.12.2026: «изучение Торы подразумевает хевруту… экран делится на два,
 * и другой видит у себя, что делает первый»). Правила — чистые функции без API Cloudflare: ими живёт комната на сервере
 * (assistant/src/duel.ts, Durable Object DuelRoom), ими же — игра на одном телефоне (src/components/DuelPage.tsx), их
 * проверяет scripts/check-duel.ts.
 *
 * Утверждения не пишутся заново: это вопросы колод «Викторины вместе» (src/core/quizDecks.ts — уже проверенные
 * `npm run check`), к каждому — один вариант ответа: верный (правда) или неверный (ложь), поровну. Оба видят одно
 * утверждение, отвечают «Правда» / «Ложь»; верно — 100 очков и до 100 за скорость. Ответил второй или вышло время —
 * ответы обоих открываются, пояснение и «почему» — повод поговорить; дальше — когда оба нажали «Дальше» (или через
 * DISCUSS_MS). Сервер — единственный судья: что правда, игроки узнают после ответа.
 * Можно и одному (`solo`, владелец, 15.12.2026: «правда-ложь может быть и одиночной игрой»): те же правила с одним местом.
 */
import { pickQuestions, type QuizQuestion } from './quizGame';

export { CODE_CHARS, validCode, validPid, validDeckId, cleanName, validDeck, hostToday, opened } from './quizGame';
import { cleanName } from './quizGame';

export interface Statement {
  /** вопрос колоды */
  q: string;
  /** ответ, который утверждается */
  o: string;
  /** правда ли это */
  t: boolean;
  /** верный ответ (для «почему» после ответа) */
  right: string;
  /** пояснение колоды: глава, стих, книга */
  ex?: string;
  /** страница сайта, откуда вопрос (маршрут без `#/`) */
  at?: string;
  /** вопрос без своих вариантов ничего не значит («Что написано раньше?») — варианты, из которых выбирают */
  among?: string[];
  /** номер вопроса в колоде и номер утверждаемого варианта — по ним каждый экран показывает утверждение на своём языке
   * (колоды на ru/en/de одинаковы по порядку — scripts/check-quiz.ts) */
  k?: number;
  n?: number;
}

/** утверждений в одной игре */
export const DUEL_SIZE = 10;
export const QUESTION_MS = 20_000;
/** после ответа — время поговорить; потом следующее утверждение само */
export const DISCUSS_MS = 40_000;
/** отсчёт перед первым утверждением */
export const START_MS = 3_000;
export const ROOM_TTL = 3 * 3600_000;
/** реакции, которые можно послать хевруте */
export const REACTIONS = ['👏', '🤔', '😅', '🔥', '🙏', '💡'] as const;

/** Утверждения из вопросов колоды: половина — правда, половина — ложь (неверный вариант), порядок колоды. */
export function statementsOf(qs: QuizQuestion[], n = DUEL_SIZE, rnd = Math.random): Statement[] {
  // a question asked about many things in the deck («Who wrote it?» about a book named in it is unique; «Which was
  // written earlier?» is the same text every time) — the claim alone means nothing: show the options too
  const seen = new Map<string, number>();
  for (const q of qs) seen.set(q.q, (seen.get(q.q) ?? 0) + 1);
  const pick = pickQuestions(qs, n, rnd);
  const truth = pick.map((_, k) => k < Math.ceil(pick.length / 2));
  for (let k = truth.length - 1; k > 0; k--) {
    const j = Math.floor(rnd() * (k + 1));
    [truth[k], truth[j]] = [truth[j], truth[k]];
  }
  return pick.map((q, k) => {
    const wrong = q.o.map((_, i) => i).filter((i) => i !== q.a);
    const t = truth[k] || !wrong.length;
    const n = t ? q.a : wrong[Math.floor(rnd() * wrong.length)];
    const o = q.o[n];
    return { q: q.q, o, t, right: q.o[q.a], k: qs.indexOf(q), n, ...(q.ex ? { ex: q.ex } : {}), ...(q.at ? { at: q.at } : {}), ...((seen.get(q.q) ?? 0) > 1 ? { among: q.o } : {}) };
  });
}

export type Phase = 'lobby' | 'question' | 'reveal' | 'final';

export interface Seat {
  pid: string;
  name: string;
  score: number;
  /** очки прошлых игр в этой комнате (владелец, 31.12.2026: «очки сохраняются») */
  room?: number;
  /** ответы: номер утверждения → [ответ «правда»?, очки, мс от показа] */
  ans: Record<number, [boolean, number, number]>;
  /** нажал «Дальше» на этом утверждении / «Ещё раз» в конце */
  ready?: number;
  again?: boolean;
  /** последняя реакция: [номер в REACTIONS, когда] */
  react?: [number, number];
}

export interface Duel {
  code: string;
  lang: string;
  deck: { id: string; title: string };
  /** все вопросы колоды — для новой игры («Ещё раз») */
  pool: QuizQuestion[];
  st: Statement[];
  phase: Phase;
  i: number;
  /** когда показано утверждение и когда закрывается */
  shown: number;
  deadline: number;
  seats: Seat[];
  created: number;
  /** какая это игра в комнате (с 1) */
  game: number;
  /** игра одному: начинается с одним игроком */
  solo?: boolean;
}

export function newDuel(code: string, lang: string, deck: { id: string; title: string; questions: QuizQuestion[] }, now: number, rnd = Math.random, solo = false): Duel {
  return { code, lang, deck: { id: deck.id, title: deck.title }, pool: deck.questions, st: statementsOf(deck.questions, DUEL_SIZE, rnd), phase: 'lobby', i: 0, shown: 0, deadline: 0, seats: [], created: now, game: 1, ...(solo ? { solo } : {}) };
}

/** сколько игроков нужно, чтобы начать; онлайн — до MAX_SEATS друзей (владелец, 16.12.2026: «игры не только на двоих») */
export const seatsNeeded = (d: Duel) => (d.solo ? 1 : 2);
export const MAX_SEATS = 8;

export const expired = (d: Duel, now: number) => now >= d.created + ROOM_TTL;
const seatOf = (d: Duel, pid: string) => d.seats.find((s) => s.pid === pid);

function ask(d: Duel, i: number, at: number) {
  d.phase = 'question';
  d.i = i;
  d.shown = at;
  d.deadline = at + QUESTION_MS;
  for (const s of d.seats) delete s.ready;
}

/** Вошёл игрок. Одному — игра начинается сразу; с друзьями — когда первый (кто создал комнату) нажмёт «Начать».
 * `same` — переподключение, сохранять нечего; `busy` — игра уже идёт. */
export function join(d: Duel, pid: string, name: unknown, now: number): 'ok' | 'same' | 'full' | 'busy' | 'name' {
  const n = cleanName(name);
  if (!n) return 'name';
  const s = seatOf(d, pid);
  if (s) {
    if (d.phase !== 'lobby' || s.name === n) return 'same';
    s.name = n;
    return 'ok';
  }
  if (d.solo ? d.seats.length >= 1 : d.seats.length >= MAX_SEATS) return 'full';
  if (d.phase !== 'lobby') return 'busy';
  d.seats.push({ pid, name: n, score: 0, ans: {} });
  if (d.solo) ask(d, 0, now + START_MS);
  return 'ok';
}

/** «Начать»: только первый за столом и когда друзей хотя бы двое — игра начинается через START_MS. */
export function start(d: Duel, pid: string, now: number): boolean {
  if (d.phase !== 'lobby' || d.seats[0]?.pid !== pid || d.seats.length < seatsNeeded(d)) return false;
  ask(d, 0, now + START_MS);
  return true;
}

/** Очки за верный ответ: 100 и до 100 за скорость. */
export const points = (d: Duel, at: number) => 100 + Math.round((100 * Math.max(0, d.deadline - at)) / QUESTION_MS);

/** Ответ — один раз, пока утверждение открыто (и уже показано). Ответили оба — открываются ответы. */
export function answer(d: Duel, pid: string, i: unknown, v: unknown, now: number): boolean {
  const s = seatOf(d, pid);
  if (!s || d.phase !== 'question' || i !== d.i || s.ans[d.i] || now < d.shown || now > d.deadline || typeof v !== 'boolean') return false;
  const pts = v === d.st[d.i].t ? points(d, now) : 0;
  s.ans[d.i] = [v, pts, now - d.shown];
  s.score += pts;
  if (d.seats.every((x) => x.ans[d.i])) reveal(d, now);
  return true;
}

function reveal(d: Duel, now: number) {
  if (d.phase !== 'question') return;
  d.phase = 'reveal';
  d.deadline = now + DISCUSS_MS;
}

function next(d: Duel, now: number) {
  if (d.i + 1 < d.st.length) ask(d, d.i + 1, now);
  else {
    d.phase = 'final';
    d.deadline = 0;
    for (const s of d.seats) delete s.again;
  }
}

/** «Дальше» после ответа: нажали оба — следующее утверждение. */
export function ready(d: Duel, pid: string, i: unknown, now: number): boolean {
  const s = seatOf(d, pid);
  if (!s || d.phase !== 'reveal' || i !== d.i || s.ready === d.i) return false;
  s.ready = d.i;
  if (d.seats.every((x) => x.ready === d.i)) next(d, now);
  return true;
}

/** Новая игра в той же комнате: очки сыгранной — в счёт комнаты (`room`). */
function fresh(d: Duel, rnd: () => number) {
  d.st = statementsOf(d.pool, DUEL_SIZE, rnd);
  d.game++;
  for (const x of d.seats) {
    x.room = (x.room ?? 0) + x.score;
    x.score = 0;
    x.ans = {};
    delete x.again;
    delete x.ready;
  }
}

/** можно ли сейчас «Продолжить»: только первый за столом, после игры, не одному */
export const canGoOn = (d: Duel, pid: string) => !d.solo && d.phase === 'final' && d.seats[0]?.pid === pid;

/** «Продолжить» (владелец, 31.12.2026): первый за столом после игры выбирает другую тему — та же комната и ссылка,
 * счёт комнаты копится; комната возвращается к столу, начинает снова первый. Колоду берёт и проверяет сервер. */
export function nextDeck(d: Duel, pid: string, deck: { id: string; title: string; questions: QuizQuestion[] }, rnd = Math.random): boolean {
  if (!canGoOn(d, pid) || deck.questions.length < 4) return false;
  d.deck = { id: deck.id, title: deck.title };
  d.pool = deck.questions;
  fresh(d, rnd);
  d.phase = 'lobby';
  d.i = 0;
  d.shown = 0;
  d.deadline = 0;
  return true;
}

/** «Ещё раз» в конце: нажали все — новые утверждения той же колоды; счёт комнаты копится. */
export function again(d: Duel, pid: string, now: number, rnd = Math.random): boolean {
  const s = seatOf(d, pid);
  if (!s || d.phase !== 'final' || s.again) return false;
  s.again = true;
  if (d.seats.length >= seatsNeeded(d) && d.seats.every((x) => x.again)) {
    fresh(d, rnd);
    ask(d, 0, now + START_MS);
  }
  return true;
}

/** Реакция хевруте (не сохраняется в хранилище — только на экранах). */
export function react(d: Duel, pid: string, e: unknown, now: number): boolean {
  const s = seatOf(d, pid);
  if (!s || !Number.isInteger(e) || (e as number) < 0 || (e as number) >= REACTIONS.length) return false;
  s.react = [e as number, now];
  return true;
}

/** Время вышло (alarm сервера, таймер на одном телефоне). */
export function tick(d: Duel, now: number): boolean {
  if (d.phase === 'question' && now >= d.deadline) return reveal(d, now), true;
  if (d.phase === 'reveal' && now >= d.deadline) return next(d, now), true;
  return false;
}

/** Следующий момент, когда комнате нужно что-то сделать само. */
export const nextAt = (d: Duel) => (d.phase === 'question' || d.phase === 'reveal' ? Math.min(d.deadline, d.created + ROOM_TTL) : d.created + ROOM_TTL);

/* ───── what a screen sees ───── */

export interface SeatView {
  name: string;
  score: number;
  /** счёт в комнате: прошлые игры и эта */
  room: number;
  /** ответил на это утверждение и за сколько мс */
  done: boolean;
  ms?: number;
  /** ответ и очки — только после того, как ответы открыты */
  pick?: boolean;
  got?: number;
  ready: boolean;
  again: boolean;
  react?: [number, number];
}

export interface DuelView {
  phase: Phase;
  code: string;
  title: string;
  /** колода — чтобы экран взял её на своём языке */
  deck?: string;
  lang: string;
  i: number;
  n: number;
  game: number;
  st?: { q: string; o: string; among?: string[]; k?: number; n?: number; shown: number; deadline: number };
  /** после ответов: правда ли, верный ответ, пояснение */
  reveal?: { t: boolean; right: string; ex?: string; at?: string; deadline: number };
  me?: SeatView;
  /** первый из друзей (вдвоём — другой); все друзья по порядку — `others` */
  them?: SeatView;
  others: SeatView[];
  /** я — первый за столом: «Начать» */
  host: boolean;
  /** в конце — все утверждения, мой ответ, ответ первого друга и ответы всех друзей (по порядку `others`) */
  log?: { q: string; o: string; t: boolean; right: string; ex?: string; at?: string; k?: number; n?: number; me?: boolean; them?: boolean; oth: (boolean | undefined)[] }[];
  now: number;
}

function seatView(d: Duel, s: Seat, open: boolean): SeatView {
  const a = s.ans[d.i];
  const v: SeatView = { name: s.name, score: s.score, room: (s.room ?? 0) + s.score, done: !!a && d.phase !== 'final', ready: s.ready === d.i, again: !!s.again };
  if (a && d.phase !== 'final') {
    v.ms = a[2];
    if (open) {
      v.pick = a[0];
      v.got = a[1];
    }
  }
  if (s.react) v.react = s.react;
  return v;
}

/** Вид для игрока `pid` (на одном телефоне — для каждого из двух). */
export function duelView(d: Duel, now: number, pid?: string): DuelView {
  const mine = pid ? seatOf(d, pid) : undefined;
  const others = d.seats.filter((s) => s.pid !== pid);
  const other = others[0];
  const open = d.phase === 'reveal';
  const v: DuelView = { phase: d.phase, code: d.code, title: d.deck.title, deck: d.deck.id, lang: d.lang, i: d.i, n: d.st.length, game: d.game, now, others: others.map((s) => seatView(d, s, open)), host: !!mine && d.seats[0] === mine };
  if (mine) v.me = seatView(d, mine, open);
  if (other) v.them = v.others[0];
  const st = d.st[d.i];
  if ((d.phase === 'question' || open) && st) v.st = { q: st.q, o: st.o, ...(st.among ? { among: st.among } : {}), ...(st.k !== undefined ? { k: st.k, n: st.n } : {}), shown: d.shown, deadline: d.deadline };
  if (open && st) v.reveal = { t: st.t, right: st.right, ...(st.ex ? { ex: st.ex } : {}), ...(st.at ? { at: st.at } : {}), deadline: d.deadline };
  if (d.phase === 'final')
    v.log = d.st.map((x, k) => ({ q: x.q, o: x.o, t: x.t, right: x.right, ...(x.ex ? { ex: x.ex } : {}), ...(x.at ? { at: x.at } : {}), ...(x.k !== undefined ? { k: x.k, n: x.n } : {}), me: mine?.ans[k]?.[0], them: other?.ans[k]?.[0], oth: others.map((s) => s.ans[k]?.[0]) }));
  return v;
}

/** Тот же вид — на языке этого экрана: тексты утверждения, ответа и пояснения берутся из колоды на его языке
 * (у хевруты сайт может быть на другом языке; владелец, 16.12.2026). Нет номеров или колода не та — как прислано. */
export function localView(v: DuelView, deck: { title: string; questions: QuizQuestion[] } | null): DuelView {
  if (!deck) return v;
  const qs = deck.questions;
  const at = (k?: number, n?: number) => (k !== undefined && n !== undefined && qs[k] && qs[k].o[n] !== undefined ? qs[k] : null);
  const out: DuelView = { ...v, title: deck.title };
  const sq = v.st && at(v.st.k, v.st.n);
  if (v.st && sq) {
    out.st = { ...v.st, q: sq.q, o: sq.o[v.st.n!], ...(v.st.among ? { among: sq.o } : {}) };
    if (v.reveal) out.reveal = { ...v.reveal, right: sq.o[sq.a], ex: sq.ex, at: sq.at };
  }
  if (v.log)
    out.log = v.log.map((x) => {
      const q = at(x.k, x.n);
      return q ? { ...x, q: q.q, o: q.o[x.n!], right: q.o[q.a], ex: q.ex, at: q.at } : x;
    });
  return out;
}
