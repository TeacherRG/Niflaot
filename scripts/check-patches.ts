/**
 * «Лоскуты гематрии» (src/core/patches.ts; часть npm run check):
 *  - подсказки четырёх видов: буква и форма, только буква, только форма, ничего (на старших уровнях есть все);
 *  - на каждом уровне поля (по 60 зёрен) — решение одно (решатель перебирает и фигуры скрытых букв любого размера); скрытое решение закрывает все клетки ровно раз,
 *    у каждой буквы свой прямоугольник её гематрии и формы, внутри — ни одной другой буквы; размеры — по правилам уровня;
 *  - «Подсказка» ведёт к решению — и мимо чужой фигуры игрока; «Отменить» — на странице; буквы-числа — как пишут (ט״ו, ט״ז), их сумма = число;
 *  - уровень: без подсказок и ≤ 1 ошибки — выше, 5 ошибок или 2 подсказки — ниже, иначе тот же; границы 1…MAX_LEVEL.
 */
import { EASY, HARD, MAX_LEVEL, levelIn, type Mode, area, check, overlaps, sameRect, countSolutions, hintRect, inside, letterOf, lettersOf, makeBoard, nextLevel, recordWin, shapeOf, solved, type Rect } from '../src/core/patches';

const errors: string[] = [];
const err = (m: string) => errors.push(m);

const kinds = new Set<string>();
for (const [mode, LV] of [['easy', EASY], ['hard', HARD]] as [Mode, typeof EASY][])
for (let level = 1; level <= LV.length; level++) {
  const L = LV[level - 1];
  let hiddenLetters = 0;
  for (let seed = 0; seed < 60; seed++) {
    const at = `${mode} уровень ${level}, поле ${seed}`;
    const b = makeBoard(level, seed, mode);
    for (const k of b.clues) {
      if (!k.letter) hiddenLetters++;
      if (mode === 'easy' && level >= 5) kinds.add(`${k.letter}-${k.shape !== 'any'}`);
    }
    if (b.n !== L.n) err(`${at}: размер ${b.n}`);
    if (b.clues.length !== b.solution.length) err(`${at}: букв ${b.clues.length}, прямоугольников ${b.solution.length}`);
    const cover = new Array(b.n * b.n).fill(0);
    b.solution.forEach((x, i) => {
      const k = b.clues[i];
      for (let r = x.r; r < x.r + x.h; r++) for (let c = x.c; c < x.c + x.w; c++) cover[r * b.n + c]++;
      if (!inside(x, k.cell, b.n)) err(`${at}: буква ${i} вне своего прямоугольника`);
      if (area(x) !== k.value) err(`${at}: ${letterOf(k.value)} ≠ ${area(x)} клеток`);
      if (k.shape !== 'any' && k.shape !== shapeOf(x)) err(`${at}: форма буквы ${i}`);
      if (area(x) > L.max || area(x) < L.min) err(`${at}: прямоугольник из ${area(x)} клеток`);
      // the easy way — not above י (10), the hard — from י״א (11) up to ק (100)
      if (mode === 'easy' ? area(x) > 10 : area(x) < 11 || area(x) > 100) err(`${at}: ${letterOf(area(x))} — не для режима ${mode}`);
      if (check(b, x)) err(`${at}: решение не проходит проверку`);
    });
    if (!cover.every((v) => v === 1)) err(`${at}: решение закрывает не все клетки ровно раз`);
    if (!solved(b, b.solution)) err(`${at}: solved() не принимает решение`);
    if (countSolutions(b, 3) !== 1) err(`${at}: решений не одно`);
    // the hints, one by one, solve the board
    let rects: Rect[] = [];
    for (let guard = 0; guard < 100 && !solved(b, rects); guard++) {
      const h = hintRect(b, rects);
      if (!h) break;
      rects = [...rects, h];
    }
    if (!solved(b, rects)) err(`${at}: подсказки не доводят до решения`);
    if (JSON.stringify(makeBoard(level, seed, mode)) !== JSON.stringify(b)) err(`${at}: «Заново» даёт другое поле`);
    // a wrong shape of the player: the hint shows the place it stands on
    const sol0 = b.solution[0];
    const wrongs = [sol0.w > 1 ? { ...sol0, w: sol0.w - 1 } : sol0.h > 1 ? { ...sol0, h: sol0.h - 1 } : null].filter((x): x is Rect => !!x);
    for (const w of wrongs) {
      const h = hintRect(b, [w]);
      if (!h || !overlaps(h, w) || sameRect(h, w)) err(`${at}: подсказка не показывает место чужой фигуры`);
    }
  }
  if (level <= (mode === 'easy' ? 3 : 2) && hiddenLetters) err(`${mode} уровень ${level}: скрытые буквы (${hiddenLetters}) — на первых уровнях все буквы видны`);
  if (level === LV.length && !hiddenLetters) err(`${mode} уровень ${level}: нет скрытых букв`);
}
for (const k of ['true-true', 'true-false', 'false-true', 'false-false']) if (!kinds.has(k)) err(`нет подсказки вида ${k} (буква-форма)`);

for (let v = 1; v <= 100; v++) {
  if (lettersOf(v).reduce((s, [, x]) => s + x, 0) !== v) err(`${v}: буквы ${letterOf(v)} не дают число`);
}
if (letterOf(15) !== 'ט״ו' || letterOf(16) !== 'ט״ז' || letterOf(12) !== 'י״ב' || letterOf(5) !== 'ה' || letterOf(100) !== 'ק' || letterOf(56) !== 'נ״ו') err('буквы-числа пишутся не так');

if (nextLevel(3, 0, 0) !== 4 || nextLevel(3, 1, 0) !== 4) err('чисто решено — уровень не растёт');
if (nextLevel(3, 3, 0) !== 3 || nextLevel(3, 0, 1) !== 3) err('с ошибками / подсказкой — уровень должен остаться');
if (nextLevel(3, 5, 0) !== 2 || nextLevel(3, 0, 2) !== 2) err('много ошибок / подсказок — уровень не снижается');
if (nextLevel(1, 9, 9) !== 1 || nextLevel(MAX_LEVEL, 0, 0) !== MAX_LEVEL) err('уровень вышел за границы');
const s = recordWin({ l: 2, g: 4, b: {} }, 2, 50, 0, 0);
if (s.l !== 3 || s.g !== 5 || s.b[2] !== 50) err('recordWin');
const sh = recordWin({ l: 2, g: 4, b: {}, m: 'hard', h: 1 }, 1, 70, 0, 0, undefined, 'hard');
if (sh.l !== 2 || sh.h !== 2 || sh.b.h1 !== 70 || levelIn(sh, 'hard') !== 2 || levelIn(sh, 'easy') !== 2) err('recordWin: сложный режим');
if (nextLevel(HARD.length, 0, 0, 'hard') !== HARD.length) err('сложный режим: уровень вышел за границы');

if (errors.length) {
  console.error(`✗ Лоскуты гематрии: ${errors.length} ошибок\n` + errors.slice(0, 30).join('\n'));
  process.exit(1);
}
console.log(`✓ Лоскуты гематрии: лёгкий ${EASY.length} + сложный ${HARD.length} уровней × 60 полей — у каждого одно решение, подсказки ведут к нему`);
