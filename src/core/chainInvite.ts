/**
 * «А сейчас вы можете поиграть» (владелец, 28.12.2026: «в те уроки, в которых есть персонажи игр Цепочка, Цари и Истории, вставить
 * „А сейчас вы можете поиграть“ и переход на наши игры»): какие цепочки — об этом месте Танаха или недельной главе. Показывают
 * рассказы, отрывок дня Невиим / Ктувим и уроки главы (ChainInvite.tsx, грузится отдельно). Проверка — scripts/check-chain.ts.
 */
export type ChainRef = [list: string, part: number];
type Rule = [book: string, from: number, to: number, ...ChainRef];

/** главы, где говорится о звеньях цепочки: сыновья Яакова — колена, цари двух царств, вехи истории */
export const PLACES: Rule[] = [
  ['joshua', 1, 12, 'history', 1],
  ['joshua', 13, 22, 'tribes', 1],
  ['joshua', 24, 24, 'history', 1],
  ['judges', 1, 1, 'tribes', 1],
  ['judges', 5, 5, 'tribes', 1],
  ['judges', 18, 21, 'tribes', 1],
  ['i-samuel', 1, 31, 'history', 2],
  ['ii-samuel', 1, 24, 'history', 2],
  ['i-kings', 1, 11, 'history', 2],
  ['i-kings', 12, 16, 'kings-israel', 1],
  ['i-kings', 12, 15, 'kings-judah', 1],
  ['i-kings', 17, 22, 'kings-israel', 1],
  ['i-kings', 17, 19, 'history', 2],
  ['i-kings', 22, 22, 'kings-judah', 1],
  ['ii-kings', 1, 2, 'history', 2],
  ['ii-kings', 1, 1, 'kings-israel', 1],
  ['ii-kings', 3, 3, 'kings-israel', 1],
  ['ii-kings', 8, 10, 'kings-israel', 1],
  ['ii-kings', 8, 9, 'kings-judah', 1],
  ['ii-kings', 11, 12, 'kings-judah', 1],
  ['ii-kings', 13, 15, 'kings-israel', 2],
  ['ii-kings', 14, 15, 'kings-judah', 1],
  ['ii-kings', 15, 16, 'kings-judah', 2],
  ['ii-kings', 17, 17, 'kings-israel', 2],
  ['ii-kings', 18, 25, 'kings-judah', 2],
  ['ii-kings', 25, 25, 'history', 3],
  ['isaiah', 1, 66, 'history', 2],
  ['isaiah', 7, 8, 'kings-judah', 2],
  ['isaiah', 36, 39, 'kings-judah', 2],
  ['jeremiah', 1, 52, 'history', 2],
  ['jeremiah', 21, 28, 'kings-judah', 2],
  ['jeremiah', 32, 39, 'kings-judah', 2],
  ['jeremiah', 52, 52, 'history', 3],
  ['ezekiel', 1, 47, 'history', 3],
  ['ezekiel', 48, 48, 'tribes', 1],
  ['hosea', 1, 1, 'kings-israel', 2],
  ['amos', 1, 1, 'kings-israel', 2],
  ['amos', 7, 7, 'kings-israel', 2],
  ['haggai', 1, 2, 'history', 3],
  ['zechariah', 1, 8, 'history', 3],
  ['proverbs', 1, 1, 'history', 2],
  ['ruth', 4, 4, 'history', 2],
  ['song-of-songs', 1, 1, 'history', 2],
  ['ecclesiastes', 1, 2, 'history', 2],
  ['lamentations', 1, 5, 'history', 3],
  ['esther', 1, 10, 'history', 3],
  ['daniel', 1, 12, 'history', 3],
  ['ezra', 1, 10, 'history', 3],
  ['nehemiah', 1, 13, 'history', 3],
  ['i-chronicles', 1, 1, 'history', 1],
  ['i-chronicles', 2, 9, 'tribes', 1],
  ['i-chronicles', 10, 29, 'history', 2],
  ['ii-chronicles', 1, 9, 'history', 2],
  ['ii-chronicles', 10, 26, 'kings-judah', 1],
  ['ii-chronicles', 27, 36, 'kings-judah', 2],
  ['ii-chronicles', 36, 36, 'history', 3],
];
/** недельные главы */
export const PARSHA_CHAINS: Record<string, ChainRef[]> = {
  'lech-lecha': [['history', 1]],
  vayera: [['history', 1]],
  'chayei-sarah': [['history', 1]],
  toldot: [['history', 1]],
  vayetze: [['tribes', 1]],
  vayishlach: [['tribes', 1]],
  vayeshev: [['tribes', 1]],
  miketz: [['tribes', 1]],
  vayigash: [['tribes', 1], ['history', 1]],
  vayechi: [['tribes', 1]],
  shemot: [['tribes', 1], ['history', 1]],
  vaera: [['plagues', 1]],
  bo: [['plagues', 1], ['history', 1]],
  beshalach: [['history', 1]],
  yitro: [['history', 1]],
};

/** Цепочки места: не больше двух — те, о которых в нём больше глав. `r` — [книга, глава, …, глава]. */
export function chainsOf(refs: { b: string; from: number; to: number }[]): ChainRef[] {
  const n = new Map<string, number>();
  for (const { b, from, to } of refs)
    for (const [book, a, z, list, part] of PLACES) {
      const k = b === book ? Math.min(z, to) - Math.max(a, from) + 1 : 0;
      if (k > 0) n.set(`${list}/${part}`, (n.get(`${list}/${part}`) ?? 0) + k);
    }
  return [...n].sort((a, b) => b[1] - a[1]).slice(0, 2).map(([k]) => [k.split('/')[0], Number(k.split('/')[1])]);
}
