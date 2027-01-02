/**
 * «Слово — картинка» (`#/pics`): the most frequent words of the Prophets and Writings that can be drawn — four pictures and a word
 * in Hebrew, tap the right picture (or the other way: a picture and four words). The pictures — public/lashon/pics/<Strong>.webp
 * (flat linocut style, 512×512; the prompt and the list — docs/PIC-WORDS.md; 98 of them are drawn by code — scripts/pic-words-draw.mjs); a word is in the game only if its
 * picture is in PIC_WORDS. The answers go into «Святой язык — уроки» and «Мои слова», as in «Слова Торы».
 */
import { root } from './tanakh';

/** words with a picture, by frequency (Strong numbers, as in src/tanakh/words.json) */
export const PIC_WORDS = [
  '1121', '4428', '1004', '776', '3117', '376', '6440', '5971', '3027', '5892',
  '1', '5869', '5650', '1870', '259', '3820', '8141', '802', '7218', '3548',
  '8147', '1419', '6963', '2022', '1323', '2719', '6310', '4325', '7307', '251',
  '8064', '8179', '7969', '3220', '784', '3701', '2091', '1241', '6629', '6025',
  '6086', '7704', '5288', '2568', '7272', '68', '5612', '3915',
  '702', '3627', '639', '5795', '4264', '6780', '8384', '5175', '738', '6083',
  '3123', '1709', '7134', '591', '1503', '3394', '3556', '1653', '5929', '6975',
  '4294', '875', '4196', '4609',
  // drawn by code — scripts/pic-words-draw.mjs
  '3899', '7651', '4057', '517', '241', '8337', '1242', '6235', '168', '3678',
  '5483', '2346', '2205', '5104', '3196', '8121', '7393', '899', '3671', '5178',
  '8083', '8081', '1817', '7892', '6529', '3754', '7198', '352', '269', '7782',
  '730', '6697', '1270', '7676', '4043', '3206', '6153', '2543', '7979', '4026',
  '8127', '3658', '5775', '1706',
  // the third set, 02.01.2027 — the same script (5216 «lamp» is drawn too, but the dictionary has it as the rare נִיר, not נֵר)
  '5982', '2256', '3293', '2595', '2671', '6051', '8328', '339', '212',
  '4306', '2474', '3611', '4631', '2132', '3563', '1581', '2406', '2689', '5404',
  '5521', '5850', '6833', '4039', '7416', '3532', '1300', '7950', '4417', '5275',
  '5699', '676', '697', '7799', '3976', '4682', '8596', '1677', '3537', '7064',
  '8574', '8558', '5601', '7776', '354', '6158', '2885', '3553', '827', '8598',
  '5909', '6137', '4050', '1000',
];

/**
 * Pictures that are easy to mix up are never shown together in one question: people, parts of the face,
 * the sky and the time of day, water and vessels, metals, the numbers (pomegranates), trees, walls and houses, hoofed animals…
 * A word may be in more than one group.
 */
export const PIC_GROUPS: string[][] = [
  // people
  ['1121', '1', '376', '3548', '251', '5288', '1323', '802', '6963', '517', '269', '3206', '2205', '5650', '5971', '4428'],
  ['7892', '3206', '1121', '1', '251', '5288', '6963', '269'],
  ['7892', '3658', '6963'],
  ['4428', '3678'],
  // the face
  ['6440', '7218', '5869', '6310', '639', '241'],
  ['6310', '8127'],
  // the sky and the time of day
  ['3117', '8064', '3915', '3394', '3556', '1653', '8121', '1242', '6153'],
  ['3117', '8121', '4057', '1242'],
  // water, vessels, drink
  ['4325', '3220', '591', '3627', '5104'],
  ['5104', '1870', '776'],
  ['3627', '3196', '8081', '5178', '1706', '4325', '5650', '875'],
  ['776', '7704'],
  // metals
  ['3701', '2091', '5178', '1270'],
  ['1270', '1503', '2719'],
  ['4043', '2091', '5178'],
  // numbers
  ['259', '8147', '7969', '702', '2568', '7651', '8337', '6235', '8083'],
  // plants
  ['6086', '8384', '1503', '730', '6529', '8081'],
  ['6780', '5929', '7704', '3754'],
  ['6025', '3754', '3196', '6529'],
  // stones, walls, houses
  ['2022', '6697', '68'],
  ['2346', '8179', '5892', '4026', '1004', '1817'],
  ['4264', '168'],
  ['4196', '4609', '3678'],
  // animals
  ['1241', '6629', '352', '5795', '5483', '2543', '7393', '1419', '5288'],
  ['352', '7782'],
  ['3123', '5775', '3671', '1242'],
  // bread, light, fire
  ['3899', '7676'],
  ['784', '4196', '7676'],
  ['7676', '7979'],
  ['4294', '5288', '2205'],
  // the third set: birds
  ['6833', '5775', '3123', '5404', '6158', '3671', '1242', '7064'],
  // eggs
  ['1000', '7064'],
  // animals
  ['3532', '6629', '352', '1241'],
  ['1581', '5483', '2543', '1241', '5795'],
  ['354', '352', '1241', '1677', '7776', '3611', '738'],
  // weather
  ['6051', '4306', '1653', '1300', '8064', '7950', '7307'],
  // weapons
  ['2595', '2671', '827', '7198', '2719', '4294', '3553', '4043'],
  // wheels
  ['212', '5699', '7393'],
  // round things
  ['8596', '4043', '212', '4682', '3899'],
  // bread and grain
  ['4682', '3899', '7676', '8574'],
  // fire and lamps
  ['5216', '784', '7676', '8574', '4196', '8081'],
  // vessels
  ['3537', '3196', '8081', '5178', '3627', '1706', '3563', '4325', '875'],
  // trees and plants
  ['2132', '730', '6086', '8384', '8081', '8558', '8328', '3293', '6529'],
  ['8558', '339', '3220'],
  ['7799', '6780', '5929', '2406', '6975'],
  // fruit
  ['8598', '7416', '6529', '6025'],
  // the pomegranates are the numbers
  ['7416', '259', '8147', '7969', '702', '2568', '7651', '8337', '6235', '8083'],
  // buildings
  ['5521', '168', '4264', '1004', '5982', '4026', '2474', '1817', '2346', '4631', '8179'],
  ['4631', '6697', '2022', '68', '875'],
  // treasure
  ['5850', '2885', '5601', '2091', '3701', '4428', '3678'],
  // scrolls and books
  ['4039', '5612'],
  // horns
  ['2689', '7782'],
  // the hand and the foot
  ['676', '3027', '7272', '5275'],
  // coins on the scales
  ['3976', '3701', '2091'],
];

export const picSrc = (id: string) => `${root()}lashon/pics/${id}.webp`;

/** may `a` and `b` stand side by side in one question: no group has them both */
export const apart = (a: string, b: string) => a !== b && !PIC_GROUPS.some((g) => g.includes(a) && g.includes(b));

export interface PicQuestion {
  id: string;
  /** four Strong numbers, the right one among them */
  options: string[];
  /** a picture and four words (otherwise — a word and four pictures) */
  reverse: boolean;
}

const shuffle = <T>(a: T[], rnd: () => number) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

/** right answers: id → count; synced with the account (src/core/sync.ts, `mergePics`) */
export const PICS_KEY = 'niflaot:pics';
export type PicScore = Record<string, number>;
export function readPicScore(): PicScore {
  try {
    const raw = JSON.parse(localStorage.getItem(PICS_KEY) ?? '{}');
    return raw && typeof raw === 'object' ? raw : {};
  } catch {
    return {};
  }
}
export function notePic(id: string, right: boolean) {
  const s = readPicScore();
  s[id] = Math.max(0, (s[id] ?? 0) + (right ? 1 : -1));
  try {
    localStorage.setItem(PICS_KEY, JSON.stringify(s));
  } catch {}
}
/** a word is «known» after this many right answers */
export const PIC_KNOWN = 3;

/** a word known in «Мои слова» is known here too */
export const withKnown = (score: PicScore, known: (id: string) => boolean): PicScore =>
  Object.fromEntries(PIC_WORDS.map((id) => [id, known(id) ? Math.max(PIC_KNOWN, score[id] ?? 0) : (score[id] ?? 0)]));
/** of `n` words of a round — so many already begun (1–2 right answers): they come back until they are known */
export const PIC_BACK = 6;

/**
 * A round: `n` words — first up to `PIC_BACK` begun ones, the nearest to «знаю» first, then new ones, then the other begun and the known
 * (owner, 01.01.2027: the least known always went first, and of 72 words none was «known» for a dozen games); every question has three other pictures that
 * cannot be mixed up with it and with one another; from the second half — sometimes the other way (a picture → the word).
 */
export function makePicRound(ids: string[], score: PicScore, n = 10, rnd: () => number = Math.random): PicQuestion[] {
  const all = shuffle(ids, rnd).sort((a, b) => (score[a] ?? 0) - (score[b] ?? 0));
  const begun = all.filter((id) => (score[id] ?? 0) > 0 && (score[id] ?? 0) < PIC_KNOWN).reverse();
  const back = begun.slice(0, PIC_BACK);
  const order = [...back, ...all.filter((id) => !(score[id] ?? 0)), ...begun.slice(PIC_BACK), ...all.filter((id) => (score[id] ?? 0) >= PIC_KNOWN)];
  const pick = order.slice(0, Math.min(n, ids.length));
  return shuffle(pick, rnd).map((id, i) => {
    const options = [id];
    for (const o of shuffle(ids, rnd)) {
      if (options.length === 4) break;
      if (options.every((x) => apart(x, o))) options.push(o);
    }
    return { id, options: shuffle(options, rnd), reverse: i >= pick.length / 2 && rnd() < 0.5 };
  });
}

/**
 * The shrinking time bar of a question (owner, 10.11.2026: «временная уменьшающаяся шкала — чтобы было интереснее»).
 * The base: 9 s to find a picture for the word, 11 s to find the word for a picture (four Hebrew words to read); when the
 * words are shown with how they are read (`spelled`, «Не знаю букв») — 3 s more. A run of right answers speeds it up:
 * −0.5 s for every 2 in a row, but never below 60 % of the base — fast, yet still fair for a child.
 */
export const PIC_TIME = { pic: 9000, word: 11000, spelled: 3000, perTwo: 500, floor: 0.6 };
export function picTime(reverse: boolean, combo: number, spelled = false): number {
  const base = (reverse ? PIC_TIME.word : PIC_TIME.pic) + (spelled ? PIC_TIME.spelled : 0);
  return Math.round(Math.max(base * PIC_TIME.floor, base - PIC_TIME.perTwo * Math.floor(combo / 2)));
}
/** points of an answer: a wrong one or time out — 0; a right one — 10 and up to 10 more for speed (the share of the bar left) */
export function picPoints(right: boolean, leftShare: number): number {
  return right ? 10 + Math.round(10 * Math.min(1, Math.max(0, leftShare))) : 0;
}
/** the best round on this device (points) */
export const PICS_BEST_KEY = 'niflaot:pics-best';
export function readPicBest(): number {
  try {
    return Number(localStorage.getItem(PICS_BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}
export function notePicBest(points: number): boolean {
  if (points <= readPicBest()) return false;
  try {
    localStorage.setItem(PICS_BEST_KEY, String(points));
  } catch {}
  return true;
}
