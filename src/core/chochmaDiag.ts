/**
 * «Хохма плиа» — входная диагностика знаний (владелец, 14.12.2026: «сложность — по знаниям и результатам, а не по возрасту»).
 * Пять блоков — А иврит и гематрия, Б календарь, В Танах, Г Теґилим («Ашрей»), Д чтение и понимание инструкций; в каждом три
 * уровня. Адаптивно: начинаем с уровня 1, по 2 вопроса на уровень; оба верно — уровень выше, оба неверно — блок кончается;
 * один из двух — третий вопрос (одна ошибка уровень не понижает). Итог блока — 0–3 (сколько уровней пройдено).
 * Знания хранятся отдельно от способностей (уровни шести заданий): `kp` в niflaot:chochma (src/core/chochmaStore.ts).
 * Вопросы — чистые функции зерна, как задания курса; подписи — на странице (src/components/ChochmaPage.tsx, `hp.dg.*`).
 */
import { CATEGORIES, RELATIONS, type Term } from '../chochma/analogies';
import { excluded } from '../chochma/review';
import { ALEPHBET, ASHREI_LINES, VALUE, heNum, isName, rng } from './chochma';

export type Block = 'heb' | 'cal' | 'tan' | 'teh' | 'read';
export const BLOCKS: Block[] = ['heb', 'cal', 'tan', 'teh', 'read'];
export const BLOCK_LETTER: Record<Block, string> = { heb: 'א', cal: 'ב', tan: 'ג', teh: 'ד', read: 'ה' };
export const DIAG_MAX = 3;

export type DOpt = { k: 'he'; s: string } | { k: 'n'; n: number } | { k: 'term'; x: Term } | { k: 'read'; w: string };
export type DKind = 'letterName' | 'letterValue' | 'heNum' | 'month' | 'symbol' | 'nextMonth' | 'group' | 'rel' | 'nextWord' | 'missing' | 'nextLine' | 'nth' | 'read' | 'has';
export interface DQ {
  block: Block;
  level: number;
  kind: DKind;
  /** то, по чему вопросы одного блока не повторяются */
  key: string;
  /** id для проверяющего: `diag:<блок>:<вид>` или пара / группа курса */
  cid: string;
  /** буква / слово / число буквами — крупно */
  show?: string;
  /** термин вопроса (праздник, месяц, человек) */
  x?: Term;
  /** связь (`rel`) или группа (`group`) */
  rel?: string;
  cat?: string;
  /** буквы для подписи вопроса: «найдите букву {a}», «есть {a}, нет {b}» */
  a?: string;
  b?: string;
  /** номер буквы справа («nth») */
  n?: number;
  /** строка «Ашрей»: слова, пропуск, откуда */
  line?: string[];
  blank?: number;
  ref?: string;
  opts: DOpt[];
  answer: number;
}

type R = () => number;
const int = (r: R, n: number) => Math.floor(r() * n);
const pick = <T,>(r: R, a: T[]): T => a[int(r, a.length)];
function shuffle<T>(r: R, a: T[]): T[] {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = int(r, i + 1);
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}
/** верный и неверные — в случайном порядке */
type Base = Omit<DQ, 'opts' | 'answer' | 'block' | 'level'>;
function make(r: R, q: Base, right: DOpt, wrong: DOpt[]): Base & Pick<DQ, 'opts' | 'answer'> {
  const opts = shuffle(r, [right, ...wrong]);
  return { ...q, opts, answer: opts.indexOf(right) };
}
const optKey = (o: DOpt) => (o.k === 'he' ? o.s : o.k === 'n' ? String(o.n) : o.k === 'term' ? o.x.id : o.w);

// ——— А: иврит и гематрия ———
/** буквы, которые легко спутать: неверные — из них */
const LOOK: string[][] = [[...'בכפ'], [...'דרך'], [...'החת'], [...'וזןי'], [...'גנ'], [...'טמס'], [...'עצ'], [...'שע']];
const FINALS: Record<string, string> = { ך: 'כ', ם: 'מ', ן: 'נ', ף: 'פ', ץ: 'צ' };
const valueOf = (l: string) => VALUE[FINALS[l] ?? l];
function heb(level: number, r: R): Base & Pick<DQ, 'opts' | 'answer'> {
  if (level === 1) {
    const l = pick(r, ALEPHBET);
    const look = LOOK.find((g) => g.includes(l))?.filter((x) => x !== l && !FINALS[x]) ?? [];
    const rest = shuffle(r, ALEPHBET.filter((x) => x !== l && !look.includes(x)));
    const wrong = [...look, ...rest].slice(0, 3);
    return make(r, { kind: 'letterName', key: l, cid: 'diag:heb:letterName', a: l }, { k: 'he', s: l }, wrong.map((s) => ({ k: 'he', s })));
  }
  if (level === 2) {
    // буква и конечные формы: ם = 40, как מ
    const l = pick(r, [...ALEPHBET, ...Object.keys(FINALS)]);
    const v = valueOf(l);
    const near = shuffle(r, ALEPHBET.map((x) => VALUE[x]).filter((n) => n !== v && Math.abs(Math.log10(n) - Math.log10(v)) < 1.1)).slice(0, 3);
    return make(r, { kind: 'letterValue', key: l, cid: 'diag:heb:letterValue', show: l }, { k: 'n', n: v }, near.map((n) => ({ k: 'n', n })));
  }
  // число буквами: 15 — ט״ו, 16 — ט״ז (не יה, יו); неверные — те же буквы в другом порядке и соседние числа
  const n = r() < 0.4 ? pick(r, [15, 16, 115, 215, 316]) : 11 + int(r, 488);
  const wrong = new Set<number>();
  const tens = Math.floor((n % 100) / 10) * 10;
  for (const w of [n + 1, n - 1, n + 10, n - 10, (n % 10) * 10 + tens / 10 + Math.floor(n / 100) * 100, n + 100, n - 100, n + 9])
    if (w > 0 && w !== n && w < 1000 && wrong.size < 3) wrong.add(w);
  return make(r, { kind: 'heNum', key: String(n), cid: 'diag:heb:heNum', show: heNum(n) }, { k: 'n', n }, [...wrong].map((w) => ({ k: 'n', n: w })));
}

// ——— Б: календарь ———
const T = (id: string, he: string, ru: string, en: string, de: string): Term => ({ id, he, ru, en, de });
/** двенадцать месяцев от Нисана (Адар II — нет: в обычном году его нет) */
export const MONTHS: Term[] = [
  T('nisan', 'נִיסָן', 'Нисан', 'Nissan', 'Nissan'),
  T('iyar', 'אִיָּר', 'Ияр', 'Iyar', 'Ijar'),
  T('sivan', 'סִיוָן', 'Сиван', 'Sivan', 'Siwan'),
  T('tammuz', 'תַּמּוּז', 'Тамуз', 'Tammuz', 'Tammus'),
  T('av', 'אָב', 'Ав', 'Av', 'Aw'),
  T('elul', 'אֱלוּל', 'Элуль', 'Elul', 'Elul'),
  T('tishrei', 'תִּשְׁרֵי', 'Тишрей', 'Tishrei', 'Tischri'),
  T('cheshvan', 'חֶשְׁוָן', 'Хешван', 'Cheshvan', 'Cheschwan'),
  T('kislev', 'כִּסְלֵו', 'Кислев', 'Kislev', 'Kislew'),
  T('tevet', 'טֵבֵת', 'Тевет', 'Tevet', 'Tewet'),
  T('shvat', 'שְׁבָט', 'Шват', 'Shvat', 'Schwat'),
  T('adar', 'אֲדָר', 'Адар', 'Adar', 'Adar'),
];
const relOf = (id: string) => RELATIONS.find((x) => x.id === id)!;
const livePairs = (id: string) => relOf(id).pairs.filter(([x]) => !excluded(`rel:${id}:${x.id}`));
/** «к X — что?» по паре связи; неверные — правые стороны других пар */
function relQ(r: R, rel: string, kind: DKind): Base & Pick<DQ, 'opts' | 'answer'> {
  const pairs = livePairs(rel);
  const [x, y] = pick(r, pairs);
  const wrong = shuffle(r, pairs.map((p) => p[1]).filter((z) => z.id !== y.id && z.id !== x.id && !pairs.some((p) => p[0].id === x.id && p[1].id === z.id))).slice(0, 3);
  return make(r, { kind, key: `${rel}:${x.id}`, cid: `rel:${rel}:${x.id}`, x, rel }, { k: 'term', x: y }, wrong.map((z) => ({ k: 'term', x: z })));
}
function cal(level: number, r: R): Base & Pick<DQ, 'opts' | 'answer'> {
  if (level === 1) return relQ(r, 'month', 'month');
  if (level === 2) return relQ(r, 'symbol', 'symbol');
  const i = int(r, MONTHS.length - 1);
  const x = MONTHS[i];
  const y = MONTHS[i + 1];
  // неверные: месяц перед ним, через один и ещё один — чтобы порядок, а не угадывание
  const wrong = shuffle(r, [MONTHS[(i + 11) % 12], MONTHS[(i + 2) % 12], MONTHS[(i + 3) % 12], MONTHS[(i + 6) % 12]].filter((z) => z.id !== y.id && z.id !== x.id)).slice(0, 3);
  return make(r, { kind: 'nextMonth', key: x.id, cid: 'diag:cal:nextMonth', x }, { k: 'term', x: y }, wrong.map((z) => ({ k: 'term', x: z })));
}

// ——— В: Танах ———
const catOf = (id: string) => CATEGORIES.find((c) => c.id === id)!;
function tan(level: number, r: R): Base & Pick<DQ, 'opts' | 'answer'> {
  if (level === 1) {
    // кто из них — праотец / праматерь; неверные — из сыновей Яакова и царей (не из пророков: Авраґам назван пророком)
    const g = pick(r, ['avot', 'imahot']);
    const right = pick(r, catOf(g).terms);
    const others = shuffle(r, [...catOf(g === 'avot' ? 'imahot' : 'kings').terms, ...catOf('sons').terms, ...catOf('kings').terms]);
    const wrong = [...new Map(others.map((z) => [z.id, z])).values()].filter((z) => !catOf(g).terms.some((y) => y.id === z.id)).slice(0, 3);
    return make(r, { kind: 'group', key: `${g}:${right.id}`, cid: `cat:${g}`, cat: g }, { k: 'term', x: right }, wrong.map((z) => ({ k: 'term', x: z })));
  }
  if (level === 2) return relQ(r, pick(r, ['son', 'wife']), 'rel');
  return relQ(r, pick(r, ['student', 'place']), 'rel');
}

// ——— Г: Теґилим («Ашрей») ———
const bare = (w: string) => w.replace(/[^א-ת]/g, '');
/**
 * Имя Всевышнего в тексте вопроса — как пишут в уроках: Четырёхбуквенное — ה׳ (с приставкой: וַה׳), Элоким — с ק, Йа — קָהּ;
 * вариантом ответа Имя не бывает
 */
export function nameSafe(w: string): string {
  if (!isName(w)) return w;
  if (bare(w).includes('יהוה')) return w.slice(0, w.search(/י(?=[^א-ת]*ה[^א-ת]*ו[^א-ת]*ה)/)) + 'ה׳';
  if (/א[^א-ת]*ל[^א-ת]*(ו[^א-ת]*)?ה/.test(w)) return w.replace(/(א[^א-ת]*ל[^א-ת]*(?:ו[^א-ת]*)?)ה/, '$1ק');
  return w.replace(/(.)יָהּ$/, '$1־קָהּ').replace(/^יָהּ$/, 'קָהּ');
}
/** слова строк, которые могут быть вариантами: без Имени */
const allWords = ASHREI_LINES.flatMap((l) => l.w).filter((w) => !isName(w));
function wordsLike(r: R, right: string, n: number): string[] {
  const out: string[] = [];
  for (const w of shuffle(r, allWords)) if (out.length < n && bare(w) !== bare(right) && !out.some((o) => bare(o) === bare(w))) out.push(w);
  return out;
}
function teh(level: number, r: R): Base & Pick<DQ, 'opts' | 'answer'> {
  if (level === 3) {
    // какая строка идёт после этой: начала строк (3 слова)
    const i = int(r, ASHREI_LINES.length - 1);
    const open = (k: number) => ASHREI_LINES[k].w.slice(0, 3).map(nameSafe).join(' ');
    const others = shuffle(r, ASHREI_LINES.map((_, k) => k).filter((k) => k !== i && k !== i + 1)).slice(0, 3);
    return make(
      r,
      { kind: 'nextLine', key: `line:${i}`, cid: 'diag:teh:nextLine', line: ASHREI_LINES[i].w.map(nameSafe), ref: ASHREI_LINES[i].r },
      { k: 'he', s: open(i + 1) },
      others.map((k) => ({ k: 'he', s: open(k) })),
    );
  }
  // уровень 1 — какое слово дальше (видны слова перед ним); 2 — какое слово пропущено (видна вся строка)
  for (;;) {
    const li = int(r, ASHREI_LINES.length);
    const line = ASHREI_LINES[li];
    const pos = level === 1 ? 2 + int(r, Math.max(1, line.w.length - 2)) : 1 + int(r, Math.max(1, line.w.length - 2));
    const w = line.w[pos];
    if (!w || isName(w)) continue;
    const shown = (level === 1 ? line.w.slice(0, pos) : line.w).map(nameSafe);
    return make(
      r,
      { kind: level === 1 ? 'nextWord' : 'missing', key: `${li}:${pos}`, cid: `diag:teh:${level === 1 ? 'nextWord' : 'missing'}`, line: shown, blank: level === 1 ? undefined : pos, ref: line.r },
      { k: 'he', s: w },
      wordsLike(r, w, 3).map((s) => ({ k: 'he', s })),
    );
  }
}

// ——— Д: чтение и понимание инструкций ———
/** простые слова с огласовками (без Имени) */
export const READ_WORDS = [
  'שָׁלוֹם', 'תּוֹרָה', 'בְּרָכָה', 'מֶלֶךְ', 'אֶרֶץ', 'שָׁמַיִם', 'סֵפֶר', 'לֶחֶם', 'מַיִם', 'בַּיִת', 'אוֹר', 'עִיר', 'דָּבָר', 'חַיִּים', 'שַׁבָּת', 'יֶלֶד',
  'כֶּלֶב', 'הַר', 'גַּן', 'לֵב', 'עֵץ', 'פֶּרַח', 'מִצְוָה', 'צְדָקָה', 'אָדָם', 'נָהָר', 'כּוֹכָב', 'שֻׁלְחָן', 'מְנוֹרָה', 'יְרוּשָׁלַיִם', 'גָּדוֹל', 'קָטָן',
];
/** буквы слова справа налево, конечные — как обычные */
export const lettersOf = (w: string) => [...bare(w)].map((l) => FINALS[l] ?? l);
function read(level: number, r: R): Base & Pick<DQ, 'opts' | 'answer'> {
  if (level === 1) {
    for (;;) {
      const w = pick(r, READ_WORDS);
      const ls = lettersOf(w);
      if (ls.length < 4) continue;
      const n = 2 + int(r, 2);
      const right = ls[n - 1];
      const wrong = [...new Set([...ls.filter((l) => l !== right), ...shuffle(r, ALEPHBET)])].filter((l) => l !== right).slice(0, 3);
      return make(r, { kind: 'nth', key: `${w}:${n}`, cid: 'diag:read:nth', show: bare(w), n }, { k: 'he', s: right }, wrong.map((s) => ({ k: 'he', s })));
    }
  }
  if (level === 2) {
    // как читается слово (огласовки): неверные — чтение похожих по длине слов
    const w = pick(r, READ_WORDS);
    const len = lettersOf(w).length;
    // ближайшие по длине (длинному слову — просто самые длинные из остальных)
    const wrong = shuffle(r, READ_WORDS.filter((x) => x !== w))
      .sort((x, y) => Math.abs(lettersOf(x).length - len) - Math.abs(lettersOf(y).length - len))
      .slice(0, 3);
    return make(r, { kind: 'read', key: w, cid: 'diag:read:read', show: w }, { k: 'read', w }, wrong.map((x) => ({ k: 'read', w: x })));
  }
  // «в каком слове есть буква a, но нет буквы b?» — неверные: с b или без a
  for (;;) {
    const w = pick(r, READ_WORDS);
    const ls = lettersOf(w);
    const a = pick(r, ls);
    const b = pick(r, ALEPHBET.filter((l) => !ls.includes(l)));
    const ok = (x: string) => lettersOf(x).includes(a) && !lettersOf(x).includes(b);
    const bad = READ_WORDS.filter((x) => !ok(x));
    // хотя бы один неверный — с обеими буквами или с b: иначе ответ узнаётся по одной a
    const tricky = shuffle(r, bad.filter((x) => lettersOf(x).includes(b) || lettersOf(x).includes(a)));
    if (tricky.length < 1 || bad.length < 3) continue;
    const wrong = [...new Set([tricky[0], ...shuffle(r, bad)])].slice(0, 3);
    return make(r, { kind: 'has', key: `${w}:${a}:${b}`, cid: 'diag:read:has', a, b }, { k: 'he', s: bare(w) }, wrong.map((x) => ({ k: 'he', s: bare(x) })));
  }
}

const GEN: Record<Block, (level: number, r: R) => Base & Pick<DQ, 'opts' | 'answer'>> = { heb, cal, tan, teh, read };
/** вопрос блока на уровне; `seen` — ключи уже заданных в этом блоке (не повторять) */
export function makeDQ(block: Block, level: number, seed: number, seen: string[] = []): DQ {
  let q = GEN[block](level, rng(seed * 2654435761 + level * 97 + BLOCKS.indexOf(block)));
  for (let k = 1; k < 40 && seen.includes(q.key); k++) q = GEN[block](level, rng(seed * 2654435761 + level * 97 + BLOCKS.indexOf(block) + k * 7919));
  return { block, level, ...q };
}
export const optId = optKey;

/** ответ диагностики: уровень вопроса и верно ли */
export type DAns = [number, boolean];
/** что дальше: вопрос какого уровня — или итог блока 0–3 */
export function diagStep(ans: DAns[]): { level: number } | { result: number } {
  for (let L = 1; L <= DIAG_MAX; L++) {
    const at = ans.filter((a) => a[0] === L);
    const right = at.filter((a) => a[1]).length;
    if (at.length < 2) return { level: L };
    // один из двух — третий вопрос: одна ошибка уровень не понижает
    if (at.length === 2 && right === 1) return { level: L };
    if (right < 2) return { result: L - 1 };
  }
  return { result: DIAG_MAX };
}
/** больше вопросов в блоке не бывает: 3 уровня × 3 */
export const DIAG_MAX_Q = DIAG_MAX * 3;
