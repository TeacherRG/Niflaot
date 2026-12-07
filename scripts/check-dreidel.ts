/**
 * «Дрейдл» (src/core/dreidelRules.ts): the rules of a room — start, spins, the turn skips players without coins,
 * an empty pot is refilled, coins are never created or lost, every game ends.
 */
import { advanceTurn, DREIDEL_FACES, DREIDEL_ROUNDS, DREIDEL_START, finishGame, spinTurn, startGame, totalCoins, type DreidelRoomState } from '../src/core/dreidelRules';

const errors: string[] = [];
const err = (m: string) => errors.push(m);
const room = (n: number): DreidelRoomState => ({
  phase: 'lobby', players: Array.from({ length: n }, (_, i) => ({ pid: `p${i}`, name: `P${i}`, coins: DREIDEL_START })), turn: 0, pot: 0, spinId: 0,
});
const face = (f: string) => DREIDEL_FACES.indexOf(f as never);

// start: 9 coins each, the pot — one from everyone
{
  const r = room(3); startGame(r);
  if (r.pot !== 3 || r.players.some((p) => p.coins !== 9) || r.phase !== 'playing') err('start: 10 coins each, one into the pot');
  if (spinTurn(r, 'p1', 0, 0)) err('spin out of turn accepted');
  spinTurn(r, 'p0', face('ג'), 0);
  if (r.players[0].coins !== 11) err(`gimel: takes the whole pot, then antes again (${r.players[0].coins})`);
  if (r.pot !== 3 || r.last?.ante !== 'empty') err(`after gimel the pot is refilled by everyone (${r.pot})`);
  spinTurn(r, 'p1', face('ה'), 0);
  if (r.last?.delta !== 2) err('hei: half, rounded up');
  if (r.players[1].coins !== 9 || r.pot !== 4 || r.last?.ante !== 'empty') err('hei: one coin left in the pot — everyone antes');
  spinTurn(r, 'p2', face('ש'), 0);
  if (r.last?.delta !== -1) err('shin: one coin into the pot');
  if (r.turn !== 0) err('the turn goes round');
  if (r.last?.ante !== 'round' || r.pot !== 8 || r.players.map((p) => p.coins).join() !== '9,8,5') err(`a new round — everyone antes (${r.pot}; ${r.players.map((p) => p.coins)})`);
  spinTurn(r, 'p0', face('נ'), 0);
  if (r.last?.ante || r.pot !== 8) err('nun: nothing, no ante in the middle of a round');
}
// a player without coins is skipped
{
  const r = room(3); startGame(r);
  r.players[1].coins = 0;
  spinTurn(r, 'p0', face('נ'), 0);
  if (r.turn !== 2) err(`the turn skips a player without coins (turn ${r.turn})`);
}
// every game ends, coins are conserved, the winner holds all
let seed = 7;
const rnd = () => { // mulberry32
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return (t ^ (t >>> 14)) >>> 0;
};
for (let g = 0; g < 400; g++) {
  const n = 2 + (g % 7);
  const r = room(n); startGame(r);
  const total = totalCoins(r);
  let k = 0;
  while (r.phase === 'playing' && k < 100_000) {
    const p = r.players[r.turn];
    if (p.coins <= 0) { err(`game ${g}: a player without coins has the turn`); break; }
    if (!spinTurn(r, p.pid, rnd(), k)) { err(`game ${g}: the current player could not spin`); break; }
    if (totalCoins(r) !== total) { err(`game ${g}: coins ${totalCoins(r)} ≠ ${total}`); break; }
    if (r.pot < 0 || r.players.some((x) => x.coins < 0)) { err(`game ${g}: negative coins`); break; }
    k++;
  }
  if (r.phase !== 'final') err(`game ${g}: did not end in ${k} spins`);
  // at most DREIDEL_ROUNDS rounds: every round, each player spins at most once
  else if (k > r.players.length * DREIDEL_ROUNDS) err(`game ${g}: ${k} spins — longer than ${DREIDEL_ROUNDS} rounds`);
  else if (r.pot !== 0 || totalCoins(r) !== total) err(`game ${g}: the pot is not shared out at the end`);
  else if (r.ended !== 'rounds' && r.players.filter((p) => p.coins > 0).length !== 1) err(`game ${g}: ${r.players.filter((p) => p.coins > 0).length} players with coins at the end`);
}
// the host ends the game: the pot is shared out
{
  const r = room(3); startGame(r); r.pot = 7; r.players.forEach((p) => (p.coins = 1));
  finishGame(r);
  if (r.pot !== 0 || r.players.map((p) => p.coins).join() !== '4,3,3') err('end: the pot is shared out, the remainder one by one');
  void advanceTurn;
}

// house rules: the start coins, the rounds; ש and פ play alike
{
  const { cleanSettings, shownFace, DREIDEL_DEFAULTS } = await import('../src/core/dreidelRules');
  const r = room(3); r.start = 20; r.rounds = 3; startGame(r);
  if (r.players.some((p) => p.coins !== 19) || r.pot !== 3) err('start coins: 20 each, one into the pot');
  let k = 0;
  while (r.phase === 'playing' && k < 1000) { spinTurn(r, r.players[r.turn].pid, face('נ'), 0); k++; }
  if (r.ended !== 'rounds' || k !== 9) err(`3 rounds of 3 players — 9 spins (${k}, ${r.ended})`);
  const c = cleanSettings({ start: 7, rounds: 99, pe: 'yes' });
  if (c.start !== DREIDEL_DEFAULTS.start || c.rounds !== DREIDEL_DEFAULTS.rounds || c.pe !== false) err('cleanSettings lets a wrong value in');
  if (JSON.stringify(cleanSettings({ start: 15, rounds: 10, pe: true })) !== '{"start":15,"rounds":10,"pe":true}') err('cleanSettings drops a right value');
  if (shownFace('ש', true) !== 'פ' || shownFace('ש', false) !== 'ש' || shownFace('ג', true) !== 'ג') err('פ is shown only for ש on the dreidel of Israel');
  const { dreidelReward } = await import('../src/core/dreidelRules');
  if (dreidelReward(25, 20) !== 5 || dreidelReward(12, 15) !== 0) err('the reward counts the coins above the room\'s start');
}
// Hanukkah 5787: the first night — the evening of 4 December 2026, the eighth — of 11 December (Vienna)
{
  const { chanukahAt, nightOf } = await import('../src/core/chanukah');
  const V = (iso: string) => chanukahAt(new Date(iso), 'Europe/Vienna', 48.21, 16.37);
  const same = (a: unknown, b: unknown, what: string) => JSON.stringify(a) !== JSON.stringify(b) && err(`Hanukkah: ${what} — ${JSON.stringify(a)}, want ${JSON.stringify(b)}`);
  same(nightOf('2026-12-05'), 1, '25 Kislev 5787 is night 1');
  same(V('2026-12-01T10:00:00Z'), { kind: 'until', days: 3 }, '1 December');
  same(V('2026-12-04T10:00:00Z'), { kind: 'tonight', n: 1 }, '4 December, morning');
  same(V('2026-12-04T17:00:00Z'), { kind: 'now', n: 1 }, '4 December, evening');
  same(V('2026-12-05T10:00:00Z'), { kind: 'tonight', n: 2 }, '5 December, morning');
  same(V('2026-12-11T17:00:00Z'), { kind: 'now', n: 8 }, '11 December, evening');
  same(V('2026-12-12T10:00:00Z'), { kind: 'day8' }, '12 December, morning');
  same(V('2026-12-12T17:00:00Z'), null, '12 December, evening');
  same(chanukahAt(new Date('2026-12-04T16:00:00Z'), 'Asia/Jerusalem', 31.78, 35.22), { kind: 'now', n: 1 }, 'Jerusalem, 18:00');
  {
    // the countdown: from 1 December — to the sunset of 4 December in Vienna (≈ 16:00 local); in the evening — none
    const { chanukahEveningAt } = await import('../src/core/chanukah');
    const at = chanukahEveningAt(new Date('2026-12-01T10:00:00Z'), 'Europe/Vienna', 48.21, 16.37);
    const local = at && new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Vienna', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(at);
    if (!at || !/^4, (15:5\d|16:0\d)$/.test(local!)) err('Hanukkah countdown: the first evening is ' + local);
    if (chanukahEveningAt(new Date('2026-12-04T17:00:00Z'), 'Europe/Vienna', 48.21, 16.37) !== null) err('Hanukkah countdown: none in the evening');
  }
}

// A hosted room: the order by lot keeps every player; after a spin nobody spins until the host's «Продолжать»; a whole game this way.
{
  const { continueTurn, shufflePlayers } = await import('../src/core/dreidelRules');
  const r = room(5);
  let seed = 7;
  shufflePlayers(r, (n) => (seed = (seed * 48271) % 2147483647) % n);
  if (new Set(r.players.map((p) => p.pid)).size !== 5) err('shuffle lost a player');
  r.hosted = true; startGame(r, 0);
  if (r.waiting) err('a new game waits for the host');
  const first = r.players[r.turn].pid;
  if (!spinTurn(r, first, face('נ'), 1)) err('first spin refused');
  if (!r.waiting) err('a hosted room does not wait after a spin');
  if (spinTurn(r, r.players[r.turn].pid, face('נ'), 2)) err('a spin accepted while waiting for the host');
  if (!continueTurn(r, 3) || r.waiting || r.turnAt !== 3) err('«Продолжать» did not pass the turn on');
  if (continueTurn(r, 4)) err('«Продолжать» accepted twice');
  let k = 0;
  while (r.phase === 'playing' && k < 5000) { if (!r.waiting) spinTurn(r, r.players[r.turn].pid, k % 4, k); else continueTurn(r, k); k++; }
  if (r.phase !== 'final' || r.waiting) err('a hosted game did not end cleanly');
  const off = room(2); startGame(off); spinTurn(off, 'p0', face('נ'), 0);
  if (off.waiting) err('a game on this device waits for a host');
}

if (errors.length) {
  for (const e of errors) console.error('✗ ' + e);
  process.exit(1);
}
console.log('✓ Дрейдл: правила комнаты — старт, свои правила (монеты, круги, פ), ночи Хануки, грани, очередь без игроков без монет, банк, монеты не теряются, каждая игра кончается');

// Pelecoin for the winnings: only coins above the start, at most DREIDEL_REWARD_MAX a game.
{
  const { dreidelReward, DREIDEL_REWARD_MAX } = await import('../src/core/dreidelRules');
  const cases: [number, number][] = [[0, 0], [10, 0], [11, 1], [17, 7], [40, DREIDEL_REWARD_MAX]];
  for (const [coins, want] of cases) if (dreidelReward(coins) !== want) throw new Error(`dreidelReward(${coins}) = ${dreidelReward(coins)}, want ${want}`);
}

// The letter: the server draws 32 random bits (crypto.getRandomValues) and takes r % 4. 2^32 is divisible by 4, so every letter
// gets exactly a quarter of all values — no bias; check it on a sample and that each letter maps from a quarter of the residues.
{
  if (2 ** 32 % DREIDEL_FACES.length !== 0) throw new Error('r % faces is biased');
  const n = 200_000, count = [0, 0, 0, 0], buf = new Uint32Array(1);
  for (let i = 0; i < n; i++) { crypto.getRandomValues(buf); count[buf[0] % 4]++; }
  for (const c of count) if (Math.abs(c / n - 0.25) > 0.01) throw new Error(`a letter falls ${(100 * c / n).toFixed(1)} % of the time`);
}
