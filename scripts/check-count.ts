/**
 * «Посчитай, кто быстрей» (src/core/countDuel.ts): слова (src/core/countWords.json) — число каждого = сумма его букв, без
 * Имён, с переводом на ru / en / de; на каждом уровне хватает слов на игру; комната с друзьями и одному: попытки, очки,
 * ответ, «Дальше», конец, «Ещё раз».
 */
import { gematria } from '../src/core/gematria';
import {
  COUNT_WORDS, LEVELS, ROUNDS, TRIES, MAX_SEATS, answer, again, countView, join, levelOf, levelWords, newCountDuel, next, roundMs, start, tick, dealWords,
} from '../src/core/countDuel';

let errors = 0;
const ok = (c: unknown, m: string) => {
  if (!c) {
    errors++;
    console.error('✗ count:', m);
  }
};

for (const w of COUNT_WORDS) {
  ok(w.n === gematria(w.h) && w.n > 0, `${w.h}: ${w.n} ≠ ${gematria(w.h)}`);
  ok(w.d.replace(/[^א-ת ]/g, '') === w.h, `${w.h}: the screen shows other letters (${w.d})`);
  ok(!/יהוה|אלהים/.test(w.h), `${w.h}: a Name of G-d`);
  for (const l of ['ru', 'en', 'de'] as const) ok(w.g[l]?.trim(), `${w.h}: no ${l} translation`);
  ok(w.e.includes(String(w.n)), `${w.h}: the equality has no ${w.n}`);
}
ok(new Set(COUNT_WORDS.map((w) => w.h)).size === COUNT_WORDS.length, 'a word twice');
for (const lv of LEVELS) {
  ok(levelWords(lv).length >= ROUNDS * 2, `level ${lv}: only ${levelWords(lv).length} words`);
  for (let k = 0; k < 20; k++) {
    const ws = dealWords(lv);
    ok(ws.length === ROUNDS && new Set(ws).size === ROUNDS && ws.every((i) => levelOf(COUNT_WORDS[i].n) === lv), `level ${lv}: a game of other words`);
  }
}

// friends: two at the table, the first starts
{
  const t0 = 1_000_000;
  const d = newCountDuel('ABCDE', 2, t0);
  ok(join(d, 'p1', 'Мойше', t0) === 'ok' && join(d, 'p2', 'Рахель', t0) === 'ok', 'join');
  ok(!start(d, 'p2', t0), 'only the first starts');
  ok(start(d, 'p1', t0), 'start');
  const at = d.at;
  ok(!answer(d, 'p1', 1, at - 10), 'no answer before the word opens');
  const n = COUNT_WORDS[d.words[0]].n;
  ok(answer(d, 'p1', n + 1, at + 100) === 'miss', 'a wrong number');
  ok(answer(d, 'p1', n, at + 2000) === 'ok', 'the right number');
  ok(d.seats[0].score > 100 && d.seats[0].score < 200, `points: ${d.seats[0].score}`);
  ok(!answer(d, 'p1', n, at + 2100), 'once right — no more answers');
  for (let k = 0; k < TRIES; k++) answer(d, 'p2', n + 1 + k, at + 3000 + k);
  ok(d.phase === 'reveal', 'all done — the answer');
  const v = countView(d, at + 4000, 'p2');
  ok(v.me!.right === false && v.me!.misses === TRIES && v.me!.last === n + TRIES && v.others[0].right, 'the view at the answer');
  ok(next(d, 'p1', 0, at + 5000) && d.phase === 'reveal' && next(d, 'p2', 0, at + 5100) && d.phase === 'count' && d.round === 1, '«Next» from everyone');
  // the rest by time
  let now = d.deadline;
  for (let k = 0; k < 40 && d.phase !== 'final'; k++) {
    tick(d, now);
    now = d.deadline + 1;
  }
  ok(d.phase === 'final', 'the game ends by time');
  const f = countView(d, now, 'p1');
  ok(f.words?.length === ROUNDS && f.me!.log?.length === ROUNDS && f.me!.log![0] >= 0 && f.me!.log![1] === -1, 'final: the words and the log');
  ok(again(d, 'p1', now) && d.phase === 'final' && again(d, 'p2', now) && d.phase === 'count' && d.game === 2 && d.seats.every((s) => s.score === 0), '«Again» from everyone');
}
// up to MAX_SEATS, nobody after the start
{
  const d = newCountDuel('ABCDE', 1, 0);
  for (let k = 0; k < MAX_SEATS; k++) join(d, `f${k}`, `Друг ${k}`, 0);
  ok(join(d, 'x', 'Ещё', 0) === 'full', 'no ninth seat');
  start(d, 'f0', 0);
  ok(countView(d, d.at, 'f1').others.length === MAX_SEATS - 1, 'the view: all the friends');
}
// alone: starts at once, time per word
{
  const d = newCountDuel('LOCAL', 3, 0, Math.random, true);
  join(d, 'a', 'Я', 0);
  ok(d.phase === 'count' && d.deadline - d.at === roundMs(3), 'solo — starts at once');
}
if (errors) {
  console.error(`count: ${errors} error(s)`);
  process.exit(1);
}
console.log(`✓ Посчитай, кто быстрей: ${COUNT_WORDS.length} слов, комната с друзьями и одному`);
