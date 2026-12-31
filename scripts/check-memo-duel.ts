/**
 * «Memo с друзьями» (src/core/memoDuel.ts): поле из пар, ходы по очереди, пара — ещё ход, промах — ход дальше, время
 * хода, «Ещё раз» и «Продолжить» в той же комнате со счётом комнаты, закрытые карточки не видны. `npm run check`.
 */
import { LESSONS } from '../src/lessons';
import { MAX_SEATS, PAIR_POINTS, SHOW_MS, START_MS, TURN_MS, again, dealCards, flip, join, memoDuelView, newMemoDuel, next, start, tick, validSize, validSlug, validTotal, type MemoDuel } from '../src/core/memoDuel';
import { SCORE_MAX } from '../src/core/gameScore';

let errors = 0;
const ok = (c: unknown, m: string) => {
  if (!c) {
    errors++;
    console.error('✗ memo-duel:', m);
  }
};
let seed = 5;
const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);

// the deal: every pair twice
for (const [total, size] of [[12, 6], [12, 12], [5, 12]] as const) {
  const cards = dealCards(total, size, rnd);
  const n = Math.min(total, size);
  ok(cards.length === n * 2 && new Set(cards).size === n && [...new Set(cards)].every((p) => cards.filter((x) => x === p).length === 2 && p >= 0 && p < total), `deal ${total}/${size}`);
}
ok(validSlug('01-baal-haturim-bereshit') && !validSlug('../x') && !validSlug(5), 'validSlug');
ok(validTotal(12) && !validTotal(2) && !validTotal(99) && validSize(6) && !validSize(0), 'validTotal / validSize');
// every lesson with a Memo fits the room; the best score fits the game balance
for (const l of LESSONS) if (l.memo) ok(validSlug(l.slug) && validTotal(l.memo.items.length) && l.memo.items.length * PAIR_POINTS <= SCORE_MAX.memo, `lesson ${l.slug}`);

const t0 = 1_000_000;
const where = (d: MemoDuel, p: number) => d.cards.map((x, k) => (x === p ? k : -1)).filter((k) => k >= 0);
const pid = (d: MemoDuel) => d.seats[d.turn].pid;
{
  const d = newMemoDuel('ABCDE', 'x-lesson', 12, 6, t0, rnd);
  ok(join(d, 'p1', 'Reuven', t0) === 'ok' && join(d, 'p2', 'Shimon', t0) === 'ok' && join(d, 'p3', 'Levi', t0) === 'ok' && d.phase === 'lobby', 'three at the table');
  ok(!start(d, 'p2', t0) && start(d, 'p1', t0) && d.phase === 'play' && d.turn === 0, 'the first starts, the first plays');
  ok(join(d, 'p9', 'Late', t0) === 'busy', 'nobody gets in after the start');
  ok(flip(d, 'p1', 0, t0) === false, 'no flip during the countdown');
  let now = t0 + START_MS;
  const v0 = memoDuelView(d, now, 'p2');
  ok(v0.cards.every((p) => p === -1) && v0.me === 1 && v0.turn === 0 && !v0.host, 'closed cards are not in the view');
  ok(flip(d, 'p2', 0, now) === false, 'not your turn');
  const pairs = [...new Set(d.cards)];
  const [a1, a2] = where(d, pairs[0]);
  ok(flip(d, 'p1', a1, (now += 100)) === 'ok' && memoDuelView(d, now, 'p2').cards[a1] === pairs[0], 'an open card is seen by all');
  ok(flip(d, 'p1', a1, now) === false && flip(d, 'p1', 99, now) === false, 'the same card and a card out of range are refused');
  ok(flip(d, 'p1', a2, (now += 100)) === 'pair' && d.turn === 0 && d.seats[0].score === PAIR_POINTS && d.open.length === 0, 'a pair — the points and one more turn');
  const [b1] = where(d, pairs[1]);
  const [c1] = where(d, pairs[2]);
  ok(flip(d, 'p1', b1, (now += 100)) === 'ok' && flip(d, 'p1', c1, (now += 100)) === 'miss' && d.hide === now + SHOW_MS && d.turn === 0, 'a miss — both stay open for a while');
  ok(flip(d, 'p2', b1, now + 10) === false && !tick(d, now + 10), 'nothing while the miss is shown');
  ok(tick(d, (now += SHOW_MS)) && d.turn === 1 && d.open.length === 0 && d.hide === undefined, 'then they close and the turn passes');
  ok(memoDuelView(d, now, 'p1').cards[b1] === -1 && memoDuelView(d, now, 'p1').cards[a1] === pairs[0], 'closed again; a found pair stays open');
  ok(!tick(d, now + TURN_MS - 1) && tick(d, now + TURN_MS) && d.turn === 2, 'no move in time — the turn passes');
  now += TURN_MS;
  // a flip after the miss time without a tick: the turn passes first
  ok(flip(d, 'p3', b1, (now += 100)) === 'ok' && flip(d, 'p3', c1, (now += 100)) === 'miss', 'p3 misses');
  ok(flip(d, 'p1', b1, now + SHOW_MS + 5) === 'ok' && d.turn === 0, 'a late flip passes the turn itself');
  now += SHOW_MS + 5;
  ok(flip(d, 'p1', where(d, pairs[1])[1], (now += 100)) === 'pair', 'p1 takes the second pair');
  // the rest — by whoever's turn it is
  for (const p of pairs.slice(2)) {
    const [x, y] = where(d, p);
    ok(flip(d, pid(d), x, (now += 100)) === 'ok' && flip(d, pid(d), y, (now += 100)) === 'pair', `pair ${p}`);
  }
  ok(d.phase === 'final' && d.seats[0].score === 6 * PAIR_POINTS && d.seats[0].got.length === 6, 'all pairs — the final');
  ok(memoDuelView(d, now).cards.every((p) => p >= 0), 'final: the whole board');
  ok(again(d, 'p1', now) && again(d, 'p2', now) && d.phase === 'final' && again(d, 'p3', now) && d.phase === 'play' && d.game === 2 && d.turn === 1, '«again» from everyone — a new game, the next one begins');
  ok(d.seats[0].score === 0 && memoDuelView(d, now, 'p1').seats[0].room === 6 * PAIR_POINTS && d.cards.length === 12, 'the room score is kept');
  ok(!next(d, 'p1', 'y-lesson', 10, 10), 'no «continue» in the middle of a game');
  now += START_MS;
  for (const p of [...new Set(d.cards)]) {
    const [x, y] = where(d, p);
    flip(d, pid(d), x, (now += 100));
    flip(d, pid(d), y, (now += 100));
  }
  ok(d.phase === 'final', 'game 2 — final');
  ok(!next(d, 'p2', 'y-lesson', 10, 10) && !next(d, 'p1', '../y', 10, 10) && !next(d, 'p1', 'y-lesson', 99, 10), 'a guest and a wrong Memo are refused');
  ok(next(d, 'p1', 'y-lesson', 10, 10) && d.phase === 'lobby' && d.slug === 'y-lesson' && d.cards.length === 20 && d.game === 3 && d.code === 'ABCDE' && d.seats.length === 3, 'the host picks another Memo — the same room, the lobby');
  ok(memoDuelView(d, now, 'p1').seats.reduce((a, s) => a + s.room, 0) === 12 * PAIR_POINTS && d.seats.every((s) => !s.score && !s.got.length), 'the room score goes on');
  ok(join(d, 'p4', 'Yehuda', now) === 'ok' && start(d, 'p1', now) && d.phase === 'play' && d.turn === 2, 'a friend comes in, the host starts');
}
{
  const d = newMemoDuel('ABCDE', 'x-lesson', 12, 6, t0, rnd);
  for (let k = 0; k < MAX_SEATS; k++) ok(join(d, `p${k}`, `N${k}`, t0) === 'ok', `seat ${k}`);
  ok(join(d, 'px', 'X', t0) === 'full', 'the table is full');
  const one = newMemoDuel('ABCDE', 'x-lesson', 12, 6, t0, rnd);
  join(one, 'p1', 'A', t0);
  ok(!start(one, 'p1', t0), 'one player cannot start');
}

if (errors) {
  console.error(`memo-duel: ${errors} error(s)`);
  process.exit(1);
}
console.log('✓ memo-duel: the deal, turns, pairs and misses, the turn clock, the room score, «again» and «continue»');
