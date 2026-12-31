/**
 * «Правда или ложь» (src/core/duel.ts): утверждения из колод «Викторины вместе», правила комнаты вдвоём и одному,
 * что видит каждый экран (правда — только после ответов). Запускается в `npm run check`.
 */
import { readdirSync, readFileSync } from 'node:fs';
import ru from '../src/i18n/locales/ru';
import en from '../src/i18n/locales/en';
import de from '../src/i18n/locales/de';
import uk from '../src/i18n/locales/uk';
import type { DayQuiz } from '../src/core/quizDecks';
import { storyData } from './story-data';
import { buildDecks } from '../src/core/quizDecks';
import { again, answer, canGoOn, nextDeck, DISCUSS_MS, duelView, join, localView, MAX_SEATS, newDuel, QUESTION_MS, ready, start, START_MS, statementsOf, tick, type Duel } from '../src/core/duel';
import { LESSON_GROUPS } from '../src/lessons';
import { validDeck, type QuizQuestion } from '../src/core/quizGame';

const LESSONS = LESSON_GROUPS.flatMap((g) => [...g.lessons, ...g.rebbe]);
let errors = 0;
const fail = (m: string) => {
  errors++;
  console.error('✗ duel:', m);
};
const ok = (c: unknown, m: string) => { if (!c) fail(m); };

let seed = 7;
const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);

// 1. statements from every real deck: half true, the claim is one of the options, a false claim is a wrong option
const dir = 'src/tanakh/quiz';
const tanakh = Object.fromEntries(readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => [f.slice(0, -5), JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as DayQuiz]));
const decks = buildDecks(tanakh, { ru, en, de, uk: { ...ru, ...uk } } as never, storyData());
let n = 0;
for (const lang of ['ru', 'en', 'de', 'uk'] as const)
  for (const d of decks.decks[lang]) {
    const v = validDeck(d);
    if (!v) { fail(`${lang}/${d.id}: not a valid deck`); continue; }
    // «ⓘ»: every question leads to its place on the site, and the page of a riddle exists
    for (const q of v.questions) {
      ok(q.at, `${lang}/${d.id}: «${q.q}» has no page (at)`);
      const m = /^([a-z0-9-]+)\/read\/(\d+)$/.exec(q.at ?? '');
      if (m) ok(LESSONS.find((l) => l.slug === m[1])?.riddles[Number(m[2]) - 1], `${lang}/${d.id}: no such riddle ${q.at}`);
    }
    for (let k = 0; k < 3; k++) {
      const st = statementsOf(v.questions, 10, rnd);
      const t = st.filter((s) => s.t).length;
      ok(st.length === Math.min(10, v.questions.length), `${lang}/${d.id}: ${st.length} statements`);
      ok(t === Math.ceil(st.length / 2) || v.questions.some((q) => q.o.length < 2), `${lang}/${d.id}: true ${t} of ${st.length}`);
      for (const s of st) {
        const same = v.questions.filter((x) => x.q === s.q);
        ok(same.length === 1 || (s.among && s.among.includes(s.o)), `${lang}/${d.id}: «${s.q}» is asked of many — no options shown`);
        const q = same.length === 1 ? same[0] : same.find((x) => JSON.stringify(x.o) === JSON.stringify(s.among))!;
        ok(q, `${lang}/${d.id}: claim not among options`);
        if (q) ok(s.t === (q.o[q.a] === s.o) && s.right === q.o[q.a], `${lang}/${d.id}: «${s.q}» — truth mixed up`);
      }
      n += st.length;
    }
  }
ok(n > 100, `only ${n} statements`);

// 1b. the friend's site in another language: every screen shows the statement in its own language, the truth kept
let local = 0;
for (const d of decks.decks.ru) {
  const v = validDeck(d)!;
  const room = newDuel('ABCDE', 'ru', v, 0, rnd);
  for (const lang of ['en', 'de', 'uk'] as const) {
    const other = validDeck(decks.decks[lang].find((x) => x.id === d.id))!;
    room.st.forEach((s, i) => {
      room.i = i;
      room.phase = 'reveal';
      const view = localView(duelView(room, 0), other);
      const q = other.questions[s.k!];
      ok(view.st?.q === q.q && view.st.o === q.o[s.n!] && view.reveal?.right === q.o[q.a], `${lang}/${d.id}: statement not in ${lang}`);
      ok((view.st!.o === view.reveal!.right) === s.t, `${lang}/${d.id}: truth lost in ${lang}`);
      local++;
    });
  }
}
ok(local > 100, `only ${local} statements shown in another language`);

// 2. the room for two
const qs: QuizQuestion[] = Array.from({ length: 20 }, (_, k) => ({ q: `Q${k}`, o: ['A', 'B', 'C'], a: k % 3 }));
const deck = { id: 'test-deck', title: 'T', questions: qs };
let now = 1_000_000;
const d: Duel = newDuel('ABCDE', 'ru', deck, now, rnd);
ok(join(d, 'p1', 'Рувен', now) === 'ok' && d.phase === 'lobby', 'one player is not enough');
ok(join(d, 'p1', 'Рувен', now) === 'same', 'a reconnect is "same"');
ok(!start(d, 'p1', now), 'one player can start');
ok(join(d, 'p2', 'Шимон', now) === 'ok' && d.phase === 'lobby', 'the second player is in the lobby — the first starts');
ok(!start(d, 'p2', now), 'not the first at the table starts');
ok(start(d, 'p1', now) && d.phase === 'question' && d.shown === now + START_MS, '«Start» — the game after the countdown');
ok(join(d, 'p3', 'Леви', now) === 'busy', 'a player gets in after the start');
ok(!answer(d, 'p1', 0, true, now), 'an answer before the statement is shown');
now += START_MS + 1000;
const v1 = duelView(d, now, 'p1');
ok(v1.st && !v1.reveal && JSON.stringify(v1).indexOf('"t":') < 0 && !JSON.stringify(v1).includes('right'), 'the truth leaks before the answers');
const truth = d.st[0].t;
ok(answer(d, 'p1', 0, truth, now), 'p1 answers');
ok(!answer(d, 'p1', 0, !truth, now), 'p1 answers twice');
const v2 = duelView(d, now, 'p2');
ok(v2.them?.done && v2.them.pick === undefined && v2.them.got === undefined, "p2 sees that p1 answered, not what");
ok(d.seats[0].score === 100 + Math.round((100 * (QUESTION_MS - 1000)) / QUESTION_MS), `score ${d.seats[0].score}`);
ok(answer(d, 'p2', 0, !truth, now + 500) && d.phase === 'reveal', 'both answered — reveal');
const v3 = duelView(d, now, 'p2');
ok(v3.reveal?.t === truth && v3.them?.pick === truth && v3.me?.got === 0, 'after the answers both picks are shown');
ok(ready(d, 'p1', 0, now) && d.phase === 'reveal', 'one "next" is not enough');
ok(ready(d, 'p2', 0, now) && d.phase === 'question' && d.i === 1, 'both "next" — the next statement');
now = d.deadline + 1;
ok(tick(d, now) && d.phase === 'reveal', 'time is up — reveal');
now += DISCUSS_MS + 1;
ok(tick(d, now) && d.phase === 'question' && d.i === 2, 'discussion time is up — the next statement');
while (d.phase !== 'final') { now = d.deadline + 1; tick(d, now); }
ok(d.i === d.st.length - 1, 'the game ends after the last statement');
const fv = duelView(d, now, 'p1');
ok(fv.log?.length === 10 && fv.log[0].me === truth && fv.log[0].them === !truth, 'the final log');
ok(again(d, 'p1', now) && d.phase === 'final', 'one "again" is not enough');
const won = d.seats[0].score;
ok(!canGoOn(d, 'p2') && canGoOn(d, 'p1'), 'only the host can go on after a game');
ok(again(d, 'p2', now) && d.phase === 'question' && d.game === 2 && d.seats.every((s) => s.score === 0), 'both "again" — a new game');
ok(won > 0 && duelView(d, now, 'p2').them?.room === won, 'the room score is kept after "again"');
{
  // «Продолжить»: the host picks another deck after a game — the same room, back to the lobby, the room score goes on
  const pool = d.pool;
  const other = { id: 'other-deck', title: 'Other', questions: pool.slice(0, 6) };
  ok(!canGoOn(d, 'p1') && !nextDeck(d, 'p1', other), 'no "continue" in the middle of a game');
  while (d.phase !== 'final') { now = d.deadline + 1; tick(d, now); }
  ok(!nextDeck(d, 'p2', other), 'a guest cannot pick the next deck');
  ok(!nextDeck(d, 'p1', { ...other, questions: pool.slice(0, 3) }), 'a deck under 4 questions is refused');
  ok(nextDeck(d, 'p1', other) && d.phase === 'lobby' && d.deck.id === 'other-deck' && d.game === 3 && d.seats.length === 2 && d.seats.every((s) => s.score === 0 && !Object.keys(s.ans).length), 'the host picks another deck — the same room, the lobby');
  ok(duelView(d, now, 'p1').me?.room === won && duelView(d, now, 'p1').title === 'Other', 'the room score goes on to the next deck');
  ok(join(d, 'p3', 'Levi', now) === 'ok' && !start(d, 'p2', now) && start(d, 'p1', now) && d.phase === 'question', 'a friend comes in, the host starts');
}

// 2b. with friends: up to MAX_SEATS, everyone answers — reveal, everyone «next» — on
const f: Duel = newDuel('FGHJK', 'ru', deck, now, rnd);
for (let k = 0; k < MAX_SEATS; k++) ok(join(f, `f${k}`, `Друг ${k}`, now) === 'ok', `friend ${k} gets in`);
ok(join(f, 'f9', 'Лишний', now) === 'full', 'more than MAX_SEATS at the table');
ok(start(f, 'f0', now), 'the first starts with friends');
now += START_MS;
for (let k = 0; k < MAX_SEATS - 1; k++) answer(f, `f${k}`, 0, true, now);
ok(f.phase === 'question', 'not everyone answered — still open');
const fv1 = duelView(f, now, 'f0');
ok(fv1.others.length === MAX_SEATS - 1 && fv1.host && !duelView(f, now, 'f3').host, 'the view: all friends, the host');
answer(f, `f${MAX_SEATS - 1}`, 0, false, now);
ok(f.phase === 'reveal', 'everyone answered — reveal');
for (let k = 0; k < MAX_SEATS; k++) ready(f, `f${k}`, 0, now);
ok(f.phase === 'question' && f.i === 1, 'everyone «next» — the next statement');
while (f.phase !== 'final') { now = f.deadline + 1; tick(f, now); }
const flog = duelView(f, now, 'f2').log!;
ok(flog[0].oth.length === MAX_SEATS - 1 && flog[0].oth[0] === true && flog[0].me === true, 'the log has every friend');

// 3. alone
const s = newDuel('LOCAL', '', deck, now, rnd, true);
ok(join(s, 'a', 'Я', now) === 'ok' && s.phase === 'question', 'alone: starts with one player');
ok(join(s, 'b', 'Он', now) === 'full', 'alone: a second player gets in');
now += START_MS;
ok(answer(s, 'a', 0, s.st[0].t, now) && s.phase === 'reveal', 'alone: one answer opens it');
ok(ready(s, 'a', 0, now) && s.i === 1, 'alone: one "next" is enough');

if (errors) process.exit(1);
console.log(`✓ duel: ${n} statements from the quiz decks, the room for two and alone`);
