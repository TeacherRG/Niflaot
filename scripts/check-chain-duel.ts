/**
 * «Цепочка вдвоём» (src/core/chainDuel.ts): плитки каждой части каждого списка, правила комнаты вдвоём и одному,
 * что видит каждый экран (цепочка — только на показе и в конце, чужие плитки — только в конце, звенья хевруты — только числом).
 * Запускается в `npm run check`.
 */
import { CHAIN_LISTS } from '../src/core/chainLists';
import {
  again,
  chainDuelView,
  DECOYS,
  dealTiles,
  join,
  localChainView,
  LIVES,
  MAX_SEATS,
  newChainDuel,
  next,
  pick,
  ready,
  recallMs,
  start,
  showMs,
  START_MS,
  tick,
  validLang,
  validList,
  type ChainDuel,
} from '../src/core/chainDuel';
import { encodeFamily } from '../src/core/chainFamily';

let errors = 0;
const fail = (m: string) => {
  errors++;
  console.error('✗ chain-duel:', m);
};
const ok = (c: unknown, m: string) => { if (!c) fail(m); };

let seed = 11;
const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
const bare = (w: string) => w.replace(/[^א-ת]/g, '');

// 1. tiles of every part: all links once, DECOYS strangers with other letters, the order maps back
let parts = 0;
for (const l of CHAIN_LISTS)
  l.parts.forEach((p, k) => {
    if (p.items.length < 3) return;
    parts++;
    for (const lang of ['ru', 'en', 'de'] as const)
      for (let r = 0; r < 4; r++) {
        const { links, tiles, order } = dealTiles(l.id, k, lang, rnd);
        const id = `${l.id}:${k}:${lang}`;
        ok(links.length === p.items.length, `${id}: links`);
        ok(tiles.length === links.length + DECOYS, `${id}: ${tiles.length} tiles`);
        ok(new Set(order.filter((o) => o >= 0)).size === links.length, `${id}: every link once`);
        order.forEach((o, j) => ok(o < 0 ? !links.some((x) => bare(x.he) === bare(tiles[j].he)) : tiles[j] === links[o], `${id}: tile ${j}`));
        ok(new Set(tiles.map((x) => bare(x.he))).size === tiles.length, `${id}: tiles with the same letters`);
        ok(tiles.every((x) => x.he && x.tr), `${id}: empty tile`);
      }
  });
ok(validList('tribes', 0) && !validList('tribes', 99) && !validList('nope', 0) && !validList('tribes', '0'), 'validList');
ok(validLang('de') && !validLang('uk'), 'validLang');

// 2. two players: look → put back → final
const t0 = 1_000_000;
const play = (d: ChainDuel, pid: string, wrongFirst = 0) => {
  let now = d.at + 1000;
  for (let w = 0; w < wrongFirst; w++) {
    const s = d.seats.find((x) => x.pid === pid)!;
    const bad = d.order.findIndex((o, j) => o !== s.got.length && !s.got.includes(j));
    ok(pick(d, pid, bad, (now += 100)) === 'miss', 'a wrong tile is a miss');
  }
  for (let k = 0; k < d.links.length; k++) {
    if (d.phase !== 'recall') break;
    const s = d.seats.find((x) => x.pid === pid)!;
    if (s.end !== undefined) break;
    ok(pick(d, pid, d.order.indexOf(k), (now += 500)) === 'ok', `link ${k}`);
  }
};
{
  const d = newChainDuel('ABCDE', 'ru', 'tribes', 0, t0, rnd);
  ok(join(d, 'p1', 'Reuven', t0) === 'ok' && d.phase === 'lobby', 'first seat — lobby');
  ok(join(d, 'p2', 'Shimon', t0) === 'ok' && d.phase === 'lobby', 'second seat — still the lobby');
  ok(!start(d, 'p2', t0) && start(d, 'p1', t0) && d.phase === 'show', 'the first starts — show');
  ok(join(d, 'p3', 'Levi', t0) === 'busy', 'nobody gets in after the start');
  ok(join(d, 'p1', 'Reuven', t0) === 'same', 'rejoin is the same');
  ok(!ready(d, 'p1', t0), 'no «ready» before the chain is shown');
  const at = t0 + START_MS;
  ok(chainDuelView(d, at, 'p1').links?.length === d.links.length, 'the chain is shown');
  ok(!chainDuelView(d, at, 'p1').tiles, 'no tiles while looking');
  ok(ready(d, 'p1', at + 100) && d.phase === 'show', 'one ready — still looking');
  ok(ready(d, 'p2', at + 200) && d.phase === 'recall', 'both ready — recall');
  const v = chainDuelView(d, at + 300, 'p1');
  ok(!v.links && v.tiles?.length === d.tiles.length && !v.decoy, 'recall: tiles without the chain and without the decoys');
  ok(pick(d, 'p1', 99, at + 400) === false, 'a tile out of range is refused');
  play(d, 'p1', 1);
  const v1 = chainDuelView(d, at + 50_000, 'p2');
  ok(v1.them?.n === d.links.length && v1.them.misses === 1 && v1.them.done, 'the friend sees the count and the mistakes');
  ok(!('got' in (v1.them as object)), 'the friend never sees which tiles');
  ok(d.phase === 'recall', 'one done — still recall');
  // p2 breaks the chain: LIVES mistakes
  play(d, 'p2', LIVES);
  ok(d.phase === 'final', 'both done — final');
  const p1 = d.seats[0];
  const p2 = d.seats[1];
  ok(p1.score > d.links.length * 100 - 30, `the whole chain: links, speed bonus, minus a mistake (${p1.score})`);
  ok(p2.got.length === 0 && p2.score === 0, 'a broken chain from the start — 0, not below');
  const fv = chainDuelView(d, at + 60_000, 'p1');
  ok(fv.links && fv.decoy?.filter(Boolean).length === DECOYS, 'final: the chain and the decoys');
  ok(again(d, 'p1', at + 61_000) && d.phase === 'final', 'one «again» — waits');
  const won = p1.score;
  ok(again(d, 'p2', at + 62_000) && d.phase === 'show' && d.game === 2 && d.seats.every((s) => !s.got.length && !s.score), 'both «again» — a new game');
  // the room goes on: the points of the played game stay in the room score
  ok(won > 0 && chainDuelView(d, at + 62_000, 'p2').them?.room === won && chainDuelView(d, at + 62_000, 'p1').me?.room === won, 'the room score is kept after «again»');
  // «Продолжить»: only the host, only after a game — another chain in the same room, back to the lobby
  ok(!next(d, 'p1', 'tribes', 0), 'no «continue» in the middle of a game');
  const at2 = d.at;
  ok(ready(d, 'p1', at2 + 100) && ready(d, 'p2', at2 + 200) && d.phase === 'recall', 'game 2 — recall');
  play(d, 'p1');
  play(d, 'p2');
  ok(d.phase === 'final', 'game 2 — final');
  const sum = won + d.seats[0].score;
  const other = CHAIN_LISTS.find((l) => l.id !== 'tribes' && l.parts[0].items.length >= 3)!;
  ok(!next(d, 'p2', other.id, 0), 'a guest cannot pick the next chain');
  ok(!next(d, 'p1', 'nope', 0) && !next(d, 'p1', other.id, 99), 'no such chain — refused');
  ok(next(d, 'p1', other.id, 0) && d.phase === 'lobby' && d.list === other.id && d.game === 3 && d.code === 'ABCDE' && d.seats.length === 2, 'the host picks another chain — the same room, the lobby');
  ok(d.links.length === other.parts[0].items.length && d.seats.every((s) => !s.score && !s.got.length && !s.miss.length && s.end === undefined), 'the new chain is dealt, the game starts clean');
  ok(chainDuelView(d, at2, 'p1').me?.room === sum, 'the room score goes on to the next chain');
  ok(join(d, 'p3', 'Levi', at2) === 'ok' && d.seats.length === 3, 'between the games a friend can come in by the same link');
  ok(!start(d, 'p2', at2) && start(d, 'p1', at2) && d.phase === 'show', 'the host starts the next chain');
}
{
  const d = newChainDuel('LOCAL', 'ru', 'tribes', 0, t0, rnd, true);
  join(d, 'a', 'One', t0);
  while (d.phase !== 'final') tick(d, d.deadline + 1);
  ok(!next(d, 'a', 'tribes', 0), 'alone — no «continue»');
}

// 3. time runs out: look → recall by itself; recall → final, unfinished seats end
{
  const d = newChainDuel('ABCDF', 'en', 'months', 0, t0, rnd);
  join(d, 'a', 'A', t0);
  join(d, 'b', 'B', t0);
  start(d, 'a', t0);
  ok(tick(d, d.at + showMs(d.links.length)) && d.phase === 'recall', 'looking ends by time');
  pick(d, 'a', d.order.indexOf(0), d.at + 100);
  ok(tick(d, d.at + recallMs(d.links.length)) && d.phase === 'final', 'recall ends by time');
  ok(d.seats[0].score === 100 && d.seats[1].score === 0, 'scores when time ran out');
  ok(pick(d, 'a', d.order.indexOf(1), d.at + recallMs(d.links.length) + 10) === false, 'no pick after the end');
}

// 3b. with friends: up to MAX_SEATS, the game ends when everyone is done
{
  const d = newChainDuel('ABCDG', 'ru', 'tribes', 0, t0, rnd);
  for (let k = 0; k < MAX_SEATS; k++) ok(join(d, `f${k}`, `F${k}`, t0) === 'ok', `friend ${k} gets in`);
  ok(join(d, 'f9', 'X', t0) === 'full', 'more than MAX_SEATS');
  ok(start(d, 'f0', t0) && d.phase === 'show', 'start with friends');
  for (let k = 0; k < MAX_SEATS; k++) ready(d, `f${k}`, d.at);
  ok(d.phase === 'recall', 'everyone remembered — recall');
  const v = chainDuelView(d, d.at, 'f1');
  ok(v.others.length === MAX_SEATS - 1 && !v.host && chainDuelView(d, d.at, 'f0').host, 'the view: all friends, the host');
  for (let k = 0; k < MAX_SEATS; k++) for (let i = 0; i < d.links.length; i++) pick(d, `f${k}`, d.order.indexOf(i), d.at + 1000);
  ok(d.phase === 'final', 'everyone done — final');
}

// 3c. a friend in another language sees the captions in theirs, the Hebrew the same
{
  const d = newChainDuel('ABCDH', 'ru', 'tribes', 0, t0, rnd);
  join(d, 'a', 'A', t0); join(d, 'b', 'B', t0); start(d, 'a', t0);
  const ru = chainDuelView(d, d.at, 'b');
  const de = localChainView(ru, 'de');
  const want = dealTiles('tribes', 0, 'de', rnd).links;
  ok(de.links!.every((x, k) => x.he === ru.links![k].he && x.tr === want.find((w) => w.he === x.he)?.tr), 'captions not in the friend\'s language');
}

// 4. alone: one seat starts the game
{
  const d = newChainDuel('LOCAL', 'de', 'plagues', 0, t0, rnd, true);
  ok(join(d, 'a', 'Solo', t0) === 'ok' && d.phase === 'show', 'solo starts with one');
  ready(d, 'a', d.at);
  play(d, 'a');
  ok(d.phase === 'final' && d.seats[0].got.length === d.links.length, 'solo — final after the whole chain');
}

// 5. «Моя семья»: only its own names, no strangers; the code is checked; «Ещё раз» deals the same names
{
  const fam = encodeFamily({ t: 'Коэн', n: ['Аврагам', 'Sarah', 'יצחק', 'Ривка'] });
  ok(validList('my', 0, fam) && !validList('my', 0, 'xx') && !validList('my', 1, fam) && !validList('my', 0), 'family: validList');
  const d = newChainDuel('LOCAL', 'ru', 'my', 0, t0, rnd, true, fam);
  ok(d.links.map((x) => x.he).join() === 'Аврагам,Sarah,יצחק,Ривка' && d.tiles.length === 4 && d.order.every((o) => o >= 0), 'family: links = names, no decoys');
  ok(chainDuelView(d, t0).fam === fam && localChainView(chainDuelView(d, t0), 'de').links === chainDuelView(d, t0).links, 'family: view keeps the code, no translation');
  join(d, 'a', 'Solo', t0);
  ready(d, 'a', d.at);
  play(d, 'a');
  ok(d.phase === 'final', 'family: playable');
  again(d, 'a', t0 + 1, rnd);
  ok(d.tiles.length === 4 && d.order.every((o) => o >= 0), 'family: again deals the same names');
}

if (errors) {
  console.error(`chain-duel: ${errors} error(s)`);
  process.exit(1);
}
console.log(`✓ chain-duel: ${parts} chains, tiles in 3 languages, the room for two and alone`);
