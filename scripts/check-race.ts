/**
 * «Кто быстрее» (src/core/race.ts, `#/race`) and the snake for two (public/shoresh/js/snake2.js) — in `npm run check`:
 * - the tasks of 300 rounds: two different words of the dictionary, two different ladders of the same length, a verse that fits, the
 *   same ten words with four pictures each in an own order;
 * - the cursor of a player at a computer goes to the nearest button of that side;
 * - the room for friends (src/core/raceRoom.ts): the seats, the start, who won, the next game, the snakes for two;
 * - the snakes: a part is a point for the one who ate it, a wrong part and a crash — minus one (never below zero), the two sides are
 *   equal (a head-on crash hits both), three words at once: a snake collects its own, every missing part always lies on the board;
 * - the texts on all languages.
 */
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { LADDER_STEPS, MELT_MAX, MELT_MIN, PIC_N, RACE_VERSES, raceLadders, racePics, raceVerse, raceWords, mishleiVerses, turnVerse, turnWords, WORD_RANK } from '../src/core/race';
import { nearest } from '../src/core/raceKeys';
import { answers } from '../src/core/wordDay';
import { ladderWords, oneApart, shortest } from '../src/core/ladder';
import { rng, skeleton } from '../src/core/groups';
import { apart, PIC_WORDS } from '../src/core/picWords';
import { MAX_SEATS, SNAKE_MAX, WIN_POINTS, done, join, newRaceRoom, next, out, progress, raceView, ready, relayTo, snakeOver, start, tick, without, START_MS, WAIT_MS, type RaceRoom } from '../src/core/raceRoom';
import { SCORE_MAX } from '../src/core/gameScore';
import type { Word } from '../src/core/words';
import ru from '../src/i18n/locales/ru';
import en from '../src/i18n/locales/en';
import de from '../src/i18n/locales/de';
import he from '../src/i18n/locales/he';
import uk from '../src/i18n/locales/uk';

const errors: string[] = [];
const ok = (c: unknown, m: string) => void (c || errors.push(m));
const words: Word[] = JSON.parse(readFileSync('src/tanakh/words.json', 'utf8')).words;
const tr = JSON.parse(readFileSync('src/tanakh/words/ru.json', 'utf8'));
const forms = (n: number) => new Set<string>(JSON.parse(readFileSync(`public/tanakh/words/forms-${n}.json`, 'utf8')));
const rank = new Map(words.map((w, i) => [w.id, i + 1]));
const r = rng(5787);

// ——— the tasks ———
const list = answers(words, tr, forms(4));
const easy = list.filter((w) => rank.get(w.id)! <= WORD_RANK);
ok(easy.length >= 100, `only ${easy.length} words for the race`);
const f3 = forms(3);
const nodes = ladderWords(words, tr, f3);
const pics = PIC_WORDS.filter((id) => tr[id] && rank.has(id));
let seen: string[] = [];
for (let i = 0; i < 300; i++) {
  const [a, b] = raceWords(list, (id) => rank.get(id)!, r, seen);
  ok(a && b && a.id !== b.id && skeleton(a.he) !== skeleton(b.he), `words: ${a?.id} ${b?.id}`);
  ok(rank.get(a.id)! <= WORD_RANK && rank.get(b.id)! <= WORD_RANK, 'a rare word');
  ok(seen.length + 2 > easy.length || (!seen.includes(a.id) && !seen.includes(b.id)), 'a word comes again');
  seen = [...seen, a.id, b.id];
  const [p, q] = racePics(pics, r);
  const ids = (x: typeof p) => x.map((y) => y.id).sort().join();
  ok(p.length === PIC_N && ids(p) === ids(q), 'pics: not the same words');
  ok(p[0].id !== q[0].id, 'pics: the same start');
  for (const x of [...p, ...q]) {
    ok(x.options.length === 4 && new Set(x.options).size === 4 && x.options.includes(x.id), `pics: options of ${x.id}`);
    ok(x.options.every((a, k) => x.options.every((b, j) => k === j || apart(a, b))), `pics: alike beside ${x.id}`);
  }
  const v = raceVerse(undefined, r, ['shema:0']);
  ok(v.id !== 'shema:0' && v.words.length >= MELT_MIN && v.words.length <= MELT_MAX, `verse ${v.id}`);
}
for (let i = 0; i < 40; i++) {
  const two = raceLadders(nodes, words, f3, r);
  ok(two[0].from !== two[1].from && two[0].to !== two[1].to, 'the same ladder twice');
  for (const l of two) {
    ok(l.best === LADDER_STEPS && l.path.length === LADDER_STEPS + 1 && l.path.every((w, k) => !k || oneApart(l.path[k - 1], w)), `ladder ${l.path}`);
    ok(shortest(l.from, l.to, { has: (k) => f3.has(k) || nodes.has(k) })!.length === LADDER_STEPS + 1, `ladder ${l.path}: a shorter way`);
  }
}
ok(RACE_VERSES.length >= 10, `only ${RACE_VERSES.length} verses`);
ok(raceVerse(RACE_VERSES[3].id, r).id === RACE_VERSES[3].id, 'the chosen verse is not taken');

// ——— nothing comes back soon (owner, 31.12.2026: «Шма Исраэль буквально через один») ———
const verses = [...RACE_VERSES, ...mishleiVerses(JSON.parse(readFileSync('public/reading/mishlei/race.json', 'utf8')))];
ok(verses.length >= 80 && new Set(verses.map((v) => v.words.join())).size === verses.length, `verses: ${verses.length}`);
for (let mix = 1; mix <= 20; mix++) {
  ok(new Set(verses.map((_, k) => turnVerse(verses, { mix, k }).id)).size === verses.length, 'room: a verse twice');
  const w = Array.from({ length: Math.floor(easy.length / MAX_SEATS) }, (_, k) => turnWords(list, (id) => rank.get(id)!, { mix, k }, MAX_SEATS)).flat();
  ok(new Set(w.map((x) => x.id)).size === w.length, 'room: a word twice');
}
{
  const past: string[] = [];
  for (let i = 0; i < 300; i++) {
    const { id } = raceVerse(undefined, r, past, verses);
    ok(!past.slice(-50).includes(id), `device: ${id} comes back too soon`);
    past.push(id);
  }
}

// ——— the tasks of a full table from one seed: everybody builds the same, everybody has an own one ———
for (let seed = 1; seed <= 12; seed++) {
  const make = () => {
    const q = rng(seed * 7919);
    return JSON.stringify([raceWords(list, (id) => rank.get(id)!, q, [], MAX_SEATS).map((w) => w.id), raceLadders(nodes, words, f3, q, MAX_SEATS).map((l) => l.path), racePics(pics, q, MAX_SEATS)]);
  };
  const a = make();
  ok(a === make(), 'a seed gives two different tables');
  const [w, l] = JSON.parse(a);
  ok(new Set(w).size === MAX_SEATS && new Set(l.map((p: string[]) => p[0])).size === MAX_SEATS, 'two players with one task');
}

// ——— the room: each on their own screen ———
{
  /** everybody presses «Я готов(а)» */
  const all = (x: RaceRoom, now: number) => x.seats.forEach((s) => ready(x, s.pid, now));
  const d = newRaceRoom('ABCDE', 'word', 0);
  ok(join(d, 'p1', 'Рут') === 'ok' && !start(d, 'p1', 0) && join(d, 'p2', 'Ноах') === 'ok' && join(d, 'p1', 'Рут') === 'same' && join(d, 'p3', '') === 'name', 'room: joining');
  ok(!start(d, 'p2', 0) && start(d, 'p1', 0) && d.phase === 'ready' && join(d, 'p9', 'Дан') === 'busy', 'room: only the first starts');
  ok(!done(d, 'p1', 9e3) && !progress(d, 'p1', 40, 9e3) && !ready(d, 'p1', 9e3) && !without(d, 'p1', WAIT_MS), 'room: the first plays before the second is ready');
  ok(ready(d, 'p2', 9e3) && (d.phase as string) === 'play' && d.at === 9e3 + START_MS, 'room: the countdown when all are ready');
  const at = d.at;
  ok(!progress(d, 'p1', 40, at - 1) && progress(d, 'p1', 40, at) && !progress(d, 'p1', 30, at) && !progress(d, 'p1', 100, at) && !progress(d, 'x', 50, at), 'room: the way only forward, after the start');
  ok(!done(d, 'p2', at + 100) && done(d, 'p2', at + 9000) && d.phase === 'final' && !done(d, 'p1', at + 9001), 'room: the first to finish ends the race, once');
  ok(d.seats[1].score === WIN_POINTS && d.seats[0].score === 40, 'room: points');
  ok(!next(d, 'p2', 'melt', 1e5) && !next(d, 'p1', 'x', 1e5) && next(d, 'p1', 'snake', 1e5) && (d.phase as string) === 'ready' && ready(d, 'p2', 1e5) && (d.phase as string) === 'play' && d.n === 2 && raceView(d, 0, 'p2').seats[1].room === WIN_POINTS, 'room: the first picks the next game, the score stays');
  ok(relayTo(d, 'p1') === 'p2' && relayTo(d, 'p2') === 'p1' && relayTo(d, 'x') === null && !done(d, 'p1', 1e6) && !snakeOver(d, 'p2', [1, 2], 1e6) && !snakeOver(d, 'p1', [1, 99], 1e6), 'room: the snakes');
  ok(snakeOver(d, 'p1', [3, 7], 1e6) && d.seats[1].score === 70 && relayTo(d, 'p1') === null, 'room: the snakes are over');
  ok(SNAKE_MAX * 10 <= SCORE_MAX.race && WIN_POINTS <= SCORE_MAX.race, 'room: the score fits the balance');
  next(d, 'p1', 'word', 0);
  all(d, 0);
  ok(raceView(d, 0).k === 1, 'room: the second time of a game');
  ok(out(d, 'p1', d.at) && d.phase === 'play' && !done(d, 'p1', d.at + 9e3) && out(d, 'p2', d.at) && d.phase === 'final', 'room: all out of tries — a draw');
  next(d, 'p1', 'pics', 0);
  all(d, 0);
  ok(!tick(d, d.at + 1e3) && tick(d, d.at + 1e9) && d.phase === 'final', 'room: a race nobody finishes ends by itself');
  const s = newRaceRoom('ABCDF', 'snake', 0);
  join(s, 'a', 'А');
  join(s, 'b', 'Б');
  ok(join(s, 'c', 'В') === 'full', 'room: the snake is for two');
  const f = newRaceRoom('ABCDG', 'melt', 0);
  for (let i = 0; i < MAX_SEATS; i++) ok(join(f, `q${i}`, `И${i}`) === 'ok', 'room: eight');
  ok(join(f, 'q9', 'Л') === 'full', 'room: a ninth');
  start(f, 'q0', 0);
  for (const q of ['q1', 'q2', 'q3']) ready(f, q, 0);
  ok(!without(f, 'q0', WAIT_MS - 1) && !without(f, 'q1', WAIT_MS) && without(f, 'q0', WAIT_MS) && f.phase === 'play' && !done(f, 'q5', f.at + 5000), 'room: without those who do not answer');
  done(f, 'q3', f.at + 5000);
  ok(!next(f, 'q0', 'snake', 0) && next(f, 'q0', 'melt', 0), 'room: eight cannot go to the snake');
  const o = newRaceRoom('ABCDH', 'word', 0);
  join(o, 'a', 'А');
  join(o, 'b', 'Б', false);
  ok(start(o, 'a', 0) && o.phase === 'play', 'room: an old page has no button — not waited for');
}

// ——— the cursor ———
const at = [{ x: 0, y: 0 }, { x: 50, y: 0 }, { x: 100, y: 0 }, { x: 45, y: 40 }];
ok(nearest(at[0], at, [1, 0]) === 1 && nearest(at[1], at, [1, 0]) === 2 && nearest(at[1], at, [0, 1]) === 3 && nearest(at[0], at, [-1, 0]) === -1, 'cursor');

// ——— the snakes ———
type Seg = { x: number; y: number };
type Snake = { body: Seg[]; dir: Seg; next: Seg; score: number; wait: number; eaten: unknown[] };
type Part = { text: string; type: string; got?: boolean };
type Task = { by?: number; done?: number; old?: boolean; pieces: Part[] };
type Board = { cols: number; rows: number; snakes: Snake[]; words: Task[]; food: (Part & { x: number; y: number })[] };
const S = runInNewContext(`${readFileSync('public/shoresh/js/snake2.js', 'utf8').replace(/^window\.addEventListener/m, '(() => {})')};({ snake2New, snake2Fill, snake2Step, snake2Turn, WORDS_2, SLOTS_2, MAX_2 })`) as {
  snake2New(c: number, r: number): Board;
  snake2Fill(g: Board, d: object[], rnd: () => number): void;
  snake2Step(g: Board): { k: number; t: string; slot?: number }[];
  snake2Turn(g: Board, k: number, x: number, y: number): void;
  WORDS_2: number;
  SLOTS_2: number;
  MAX_2: number;
};
ok(S.SLOTS_2 === 3 && S.MAX_2 === SNAKE_MAX, 'snake: three words at once; the most points the room takes');
// the words share parts on purpose: ה and מ stand in two of them
const TASKS: [string, string][][] = [
  [['מ', 'prefix'], ['כתב', 'root'], ['ים', 'suffix']], [['ו', 'infix'], ['למד', 'root']], [['י', 'infix'], ['שמר', 'root'], ['ה', 'suffix']],
  [['מ', 'prefix'], ['שפט', 'root'], ['ה', 'suffix']], [['ו', 'infix'], ['ו', 'infix'], ['פתח', 'root']],
];
const task = (n: number): Task => ({ pieces: TASKS[n % TASKS.length].map(([text, type]) => ({ text, type })) });
const decoys = [{ text: 'ה', type: 'suffix' }, { text: 'ו', type: 'infix' }, { text: 'ות', type: 'suffix' }, { text: 'ת', type: 'prefix' }];
{
  // the first part makes a free word the snake's own; then a part of another word is a wrong one
  const g = S.snake2New(12, 12);
  g.words = [task(0), task(1), task(2)];
  const [a, b] = g.snakes;
  g.food = [{ x: a.body[0].x - 1, y: a.body[0].y, text: 'מ', type: 'prefix' }, { x: b.body[0].x + 1, y: b.body[0].y, text: 'ה', type: 'prefix' }, { x: a.body[0].x - 2, y: a.body[0].y, text: 'למד', type: 'root' }];
  S.snake2Step(g);
  ok(a.score === 1 && g.words[0].by === 0 && g.words[0].pieces[0].got && a.body.length === 3, 'snake: a part is a point, a longer body and an own word');
  ok(b.score === 0 && g.food.length === 1 && g.words.every((w) => w.by !== 1), 'snake: a wrong part — not below zero, gone from the board');
  S.snake2Step(g);
  ok((a.score as number) === 0 && g.words[1].by === undefined && !g.words[1].pieces[1].got, 'snake: a part of another word is not its own');
  S.snake2Fill(g, decoys, r);
  ok(g.food.some((f) => f.text === 'למד'), 'snake: a lost part is not back on the board');
  // no turning on the spot
  S.snake2Turn(g, 0, 1, 0);
  ok(a.next.x === -1, 'snake: turned back on the spot');
  // head-on into one cell: both lose
  a.body = [{ x: 6, y: 5 }, { x: 7, y: 5 }];
  a.dir = a.next = { x: -1, y: 0 };
  b.body = [{ x: 4, y: 5 }, { x: 3, y: 5 }];
  b.dir = b.next = { x: 1, y: 0 };
  a.score = b.score = 2;
  const ev = S.snake2Step(g);
  ok(ev.length === 2 && ev.every((e) => e.t === 'crash') && a.score === 1 && b.score === 1 && a.wait > 0 && b.wait > 0, 'snake: a head-on crash is not equal');
}
const total = [0, 0];
for (let game = 0; game < 60; game++) {
  const g = S.snake2New(11, 11 + (game % 5));
  let given = 0;
  let collected = 0;
  g.words = Array.from({ length: S.SLOTS_2 }, () => task(given++));
  S.snake2Fill(g, decoys, r);
  let steps = 0;
  while (collected < S.WORDS_2 && steps++ < 40000) {
    const at = new Set(g.food.map((f) => `${f.x},${f.y}`));
    ok(at.size === g.food.length, 'snake: two things in one cell');
    const left = [...g.food];
    for (const p of g.words.flatMap((w) => w.pieces.filter((x) => !x.got))) {
      const i = left.findIndex((f) => f.text === p.text && f.type === p.type);
      ok(i >= 0, 'snake: a part nobody can find');
      left.splice(i, 1);
    }
    for (const k of [0, 1]) if (r() < 0.3) S.snake2Turn(g, k, ...([[1, 0], [-1, 0], [0, 1], [0, -1]][Math.floor(r() * 4)] as [number, number]));
    const ev = S.snake2Step(g);
    for (const e of ev) {
      if (e.t === 'eat') total[e.k]++;
      if (e.t === 'word') collected++;
      if (e.t === 'new') g.words[e.slot!] = task(given++);
    }
    for (const k of [0, 1]) ok(g.words.filter((w) => w.by === k && !w.done).length <= 1, 'snake: two words of one snake');
    ok(g.words.some((w) => w.by === undefined) || g.words.filter((w) => w.by !== undefined && !w.done).length === 2 || g.words.some((w) => w.done), 'snake: a player with nothing to collect');
    if (ev.length) S.snake2Fill(g, decoys, r);
    for (const s of g.snakes) {
      ok(s.score >= 0 && s.body.length >= 2 && s.body.every((c) => c.x >= 0 && c.y >= 0 && c.x < g.cols && c.y < g.rows), 'snake: broken');
    }
  }
  ok(collected >= S.WORDS_2, 'snake: the words are not collected');
}
ok(Math.min(...total) > 0.35 * (total[0] + total[1]), `snake: one side is better off — ${total}`);

// ——— the texts ———
const keys = Object.keys(ru).filter((k) => k.startsWith('race.'));
for (const [l, d] of Object.entries({ en, de, he, uk }) as [string, Record<string, string>][])
  for (const k of keys) {
    const vars = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join();
    ok(d[k] && vars(d[k]) === vars((ru as Record<string, string>)[k]), `${l}: ${k}`);
  }

if (errors.length) {
  console.error([...new Set(errors)].slice(0, 30).join('\n'));
  process.exit(1);
}
console.log(`✓ race: ${easy.length} words, ${verses.length} verses, ${pics.length} pictures; the snakes — parts ${total.join(' : ')}`);
