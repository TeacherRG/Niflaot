/**
 * The games follow the player (src/core/gameAdapt.ts; part of `npm run check`): two lost days — an easier game, three easy
 * wins — a harder one, a day begun and left — lost; two boards left in a row — an easier level; the texts on every language.
 */
import { advise, dailyResults, target, boardBegun, boardDone, leftBoards, LEFT_FOR_EASIER } from '../src/core/gameAdapt';
import ru from '../src/i18n/locales/ru';
import en from '../src/i18n/locales/en';
import de from '../src/i18n/locales/de';
import he from '../src/i18n/locales/he';
import uk from '../src/i18n/locales/uk';

let bad = 0;
const ok = (c: unknown, m: string) => {
  if (!c) (bad++, console.error('✗ game adapt: ' + m));
};
const today = '2026-12-13';
const L = { win: false, easy: false }, W = { win: true, easy: false }, E = { win: true, easy: true };

ok(advise([W, L, L]) === 'easier', 'two lost in a row — easier');
ok(advise([L, W]) === null, 'a win after a loss — nothing');
ok(advise([E, E, E]) === 'harder', 'three easy wins — harder');
ok(advise([E, W, E]) === null, 'not all easy — nothing');
ok(advise([L]) === null && advise([]) === null, 'too few results — nothing');
ok(target('hard', 'easier') === 'normal' && target('normal', 'easier') === 'easy' && target('easy', 'easier') === null, 'easier steps');
ok(target('easy', 'harder') === 'normal' && target('hard', 'harder') === null, 'harder steps');

// «Слово дня»: attempts, 0 — lost; a begun day before today without a result — lost
const wd = dailyResults('word-day', { d: { '2026-12-10': 5, '2026-12-11': 0 }, cur: { d: '2026-12-12', g: ['אבגד'] } }, today);
ok(wd.length === 3 && wd[0].win && !wd[0].easy && !wd[1].win && !wd[2].win, 'word-day results and a left day');
ok(advise(wd) === 'easier', 'word-day: lost and left — easier');
ok(dailyResults('word-day', { d: {}, cur: { d: today, g: ['אבגד'] } }, today).length === 0, 'today in play is not a result');
ok(dailyResults('word-day', { d: {}, cur: { d: '2026-12-12', g: [] } }, today).length === 0, 'opened and not begun is not a result');
// «Четвёрки»: [mistakes, won]
const gr = dailyResults('groups', { d: { '2026-12-09': [0, 1], '2026-12-10': [0, 1], '2026-12-11': [0, 1] } }, today);
ok(advise(gr) === 'harder', 'groups: three perfect wins — harder');
// «Лестница»: [steps, hints], 0 — gave up
const ld = dailyResults('ladder', { d: { '2026-12-10': [0, 2], '2026-12-11': [4, 1] } }, today);
ok(!ld[0].win && ld[1].win && !ld[1].easy, 'ladder results');

// level games, on a stand-in localStorage
const mem = new Map<string, string>();
(globalThis as any).localStorage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => mem.set(k, v) };
ok(leftBoards('zip') === 0, 'nothing begun — nothing left');
boardBegun('zip');
ok(leftBoards('zip') === 1 && leftBoards('zip') === 1, 'one left board, counted once');
boardBegun('zip');
ok(leftBoards('zip') === LEFT_FOR_EASIER, 'two left boards — the offer');
boardDone('zip');
ok(leftBoards('zip') === 0, 'a solved board starts the count again');
ok(leftBoards('patches') === 0, 'each game its own count');

const keys = ['ad.easierH', 'ad.easierP', 'ad.harderH', 'ad.harderP', 'ad.tryEasier', 'ad.tryHarder', 'ad.levelDown', 'ad.no'];
for (const [l, m] of Object.entries({ ru, en, de, he, uk })) for (const k of keys) ok((m as any)[k], `${l}: ${k}`);

if (bad) process.exit(1);
console.log('✓ game adapt: easier after two lost days or two left boards, harder after three easy wins; texts on 5 languages');
