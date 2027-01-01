/**
 * «Четвёрки: колена» (`#/tribe-groups`; владелец, 01.01.2027: «возьми соответствия 12 колен, месяцев и т. д. в игру Четвёрки»):
 * третий вид игры «Четвёрки». Группа — одно колено: его месяц, знак, камень, буква, чувство. Соответствия — только из таблицы
 * каббалистического циферблата (src/core/kabbalahHours.ts), своих данных здесь нет, кроме украинских названий.
 * Головоломка в день, одна у всех (№ 1 — 01.01.2027): 4 колена из 12, у каждого — одни и те же 4 свойства. Три дня подряд — все 12 колен.
 * Колено и месяц есть всегда; детям — ещё знак и камень, взрослым — два из четырёх остальных, пара меняется каждый день.
 * У Эфраима и Менаше один камень (шоґам) — вместе в одной головоломке они не стоят, поэтому каждая плитка подходит ровно к одной группе.
 * `niflaot:tribe-groups` = {d: {<дата>: [ошибок, 1 | 0]}, cur: {d, g}} — только на устройстве. Проверка — scripts/check-word-games.ts.
 */
import { LEVEL_MISTAKES, MISTAKES, rng, shuffle, type GroupsStore } from './groups';
import { HOUR_SIGNS, hourNames, signNames, tr } from './kabbalahHours';

export const TRIBE_GROUPS_KEY = 'niflaot:tribe-groups';
export const TRIBE_GROUPS_START = '2027-01-01';
export const tribeMistakes = (kids: boolean) => (kids ? LEVEL_MISTAKES.easy : MISTAKES);

export const TRIBE_ATTRS = ['tribe', 'month', 'sign', 'stone', 'letter', 'sense'] as const;
export type TribeAttr = (typeof TRIBE_ATTRS)[number];
const KIDS: TribeAttr[] = ['tribe', 'month', 'sign', 'stone'];
const PAIRS: [TribeAttr, TribeAttr][] = [['sign', 'stone'], ['sign', 'letter'], ['stone', 'sense'], ['sign', 'sense'], ['stone', 'letter'], ['letter', 'sense']];

export interface TribeGroup {
  /** строка таблицы: 0 — Йеґуда и Нисан … 11 — Нафтали и Адар */
  row: number;
  ids: string[];
}
export interface TribePuzzle {
  n: number;
  attrs: TribeAttr[];
  groups: TribeGroup[];
  order: string[];
}

const EPHRAIM = HOUR_SIGNS.findIndex((h) => h.tribe === 'ephraim');
const MENASHE = HOUR_SIGNS.findIndex((h) => h.tribe === 'menashe');
const mod = (a: number, b: number) => ((a % b) + b) % b;

/** 12 колен по четыре на три дня; Эфраим и Менаше — в разные дни */
function rowsOf(n: number): number[] {
  const r = rng(Math.floor((n - 1) / 3) * 6151 + 29);
  for (;;) {
    const all = shuffle(r, HOUR_SIGNS.map((_, i) => i));
    if (Math.floor(all.indexOf(EPHRAIM) / 4) === Math.floor(all.indexOf(MENASHE) / 4)) continue;
    const k = mod(n - 1, 3) * 4;
    return all.slice(k, k + 4).sort((a, b) => a - b);
  }
}

export function makeTribePuzzle(n: number, kids: boolean): TribePuzzle {
  const attrs = kids ? KIDS : (['tribe', 'month', ...PAIRS[mod(n - 1, PAIRS.length)]] as TribeAttr[]);
  const groups = rowsOf(n).map((row) => ({ row, ids: attrs.map((a) => `${a}-${row}`) }));
  return { n, attrs, groups, order: shuffle(rng(n * 50021 + (kids ? 7 : 3)), groups.flatMap((g) => g.ids)) };
}

export function parseTile(id: string): { attr: TribeAttr; row: number } {
  const [attr, row] = id.split('-');
  return { attr: attr as TribeAttr, row: Number(row) };
}

const UK_STONES = ['Нофех (бірюза)', 'Сапір (сапфір)', 'Ягалом (алмаз)', 'Одем (рубін)', 'Пітда (топаз)', 'Ахлама (аметист)', 'Шогам (онікс)', 'Шогам (онікс)', 'Яшфе (яшма)', 'Лешем (бурштин)', 'Таршиш (аквамарин)', 'Шво (агат)'];
const UK_SENSES = ['Мовлення', 'Роздуми', 'Хода', 'Зір', 'Слух', 'Дія', 'Близькість', 'Нюх', 'Сон', 'Гнів', 'Смак (їжа)', 'Сміх'];

/** надпись на плитке на языке страницы и на иврите */
export function tileText(id: string, ui: string): { text: string; he: string } {
  const { attr, row } = parseTile(id);
  const h = HOUR_SIGNS[row];
  const names = hourNames(row + 1, ui);
  const both = (he: string, text: string) => ({ he, text: ui === 'he' ? he : text });
  if (attr === 'tribe') return both(h.tribeHe, names.tribe);
  if (attr === 'month') return both(h.monthHe, names.month);
  if (attr === 'letter') return { he: h.letter, text: h.letter };
  if (attr === 'stone') return both(h.stoneHe, ui === 'uk' ? UK_STONES[row] : tr(h.stone, ui));
  if (attr === 'sense') return both(h.senseHe, ui === 'uk' ? UK_SENSES[row] : tr(h.sense, ui));
  const s = signNames(row + 1, ui);
  return { he: s.he, text: `${h.sign} ${s.name}` };
}

export function loadTribeGroups(): GroupsStore {
  try {
    const s = JSON.parse(localStorage.getItem(TRIBE_GROUPS_KEY) || 'null');
    if (s && typeof s === 'object' && s.d && typeof s.d === 'object') return s;
  } catch {
    /* private mode */
  }
  return { d: {} };
}
export function saveTribeGroups(s: GroupsStore) {
  try {
    localStorage.setItem(TRIBE_GROUPS_KEY, JSON.stringify(s));
  } catch {
    /* private mode */
  }
}
