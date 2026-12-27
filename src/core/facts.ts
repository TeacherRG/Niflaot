/**
 * «Знаете ли вы?» — a feed of every equality and letter hint of the lessons, without explanations:
 * a question («чему равно …?», «какое слово спрятано …?»), the answer on a tap and links to the lesson.
 * Everything is taken from the lesson data and checked here by code: an equation of a riddle is used only when
 * every part of it is a Hebrew word (its gematria) or a plain sum of numbers and all parts are equal;
 * letter hints come from the checked «Собери слово» steps and Memo pairs. A new lesson gets into the feed by itself.
 */
import { gematria, letters } from './gematria';
import { swapWord } from './gematriaMethods';
import { asPhrase, letterStepError, plainWord } from './letterPuzzle';
import { displayNames } from './names';
import type { Lesson, LessonText } from '../lessons/types';
import type { ParshaId } from '../lessons/parshiot';
import { PARSHIOT } from '../lessons/parshiot';
import { bookOfParshaId, bookTag, parshaAt, parshaRange, placeOfId, type TorahBook } from './torahPlace';

export type Take = 'first' | 'last' | 'all';

/** Where the fact is in the lesson (0-based): the riddle that explains it and / or the Memo pair. */
export interface Place {
  ri?: number;
  mi?: number;
}

export type Fact =
  | ({
      kind: 'eq';
      /** id for the page (anchor, React key) */
      id: string;
      lesson: Lesson;
      /** the Hebrew the question is about, e.g. 'פרצוף + גאוה' */
      q: string;
      /** the other parts of the equality in their order: Hebrew, numbers or sums of numbers */
      rest: string[];
      v: number;
      /** «с колелем»: the letters of `q` give v − 1, the word itself counts as one more (e.g. ויגש אליו יהודה = 396 + 1) */
      /** added to the letters «с колелем»: 1 — the word itself, more — the number of words («וירא אליו» + 2) */
      kolel?: number;
    } & Place)
  | ({
      kind: 'lt';
      id: string;
      lesson: Lesson;
      from: string;
      take: Take;
      word: string;
    } & Place);

const HEB = /^[א-ת״׳"' ]+$/;
/** A part made only of numbers, e.g. «456 + 15». */
export const NUMS = /^\d+( \+ \d+)*$/;

/** Value of one part of an equation: Hebrew words (optionally added with +) or a sum of numbers; null — not plain. */
function partValue(p: string): { v: number; heb: boolean } | null {
  if (NUMS.test(p)) return { v: p.split(' + ').reduce((a, n) => a + Number(n), 0), heb: false };
  const terms = p.split(' + ');
  if (terms.every((x) => HEB.test(x) && letters(x).length)) return { v: terms.reduce((a, x) => a + gematria(x), 0), heb: true };
  return null;
}

/**
 * The answer as the feed shows it — no calculations: the value first, then the words equal to it
 * («האדם ? = 50 = אדמה»); sums of numbers («456 + 15») are dropped.
 */
export function answerParts(rest: string[], v: number): string[] {
  const heb = rest.filter((p) => !NUMS.test(p));
  return [String(v), ...heb];
}

/** A riddle equation as a fact, or null when it is not a plain checked equality of gematria. `plus1` — the equation
 * counts «с колелем»: a part «396 + 1» (the Hebrew of 396 is in another equation of the same riddle). */
export function parseEquation(e: string): { q: string; rest: string[]; v: number; plus1?: number; add?: number } | null {
  const parts = e.split(' = ').map((p) => p.trim());
  if (parts.length < 2) return null;
  const vals = parts.map(partValue);
  if (vals.some((x) => !x)) return null;
  const v = vals[0]!.v;
  if (vals.some((x) => x!.v !== v)) return null;
  const qi = vals.findIndex((x) => x!.heb);
  if (qi < 0) return null;
  // «264 + 2 = 266»: with the number of words (Vayera 18:1); more than the words of the phrase is no kolel
  const k = parts.map((p) => /^(\d+) \+ ([1-4])$/.exec(p)).find(Boolean);
  return { q: parts[qi], rest: answerParts([...parts.slice(0, qi), ...parts.slice(qi + 1)], v), v, ...(k ? { plus1: Number(k[1]), add: Number(k[2]) } : {}) };
}

/** The Hebrew side of a fact as it is counted: «ויגש אליו יהודה + 1» when it goes «с колелем». */
export const factQ = (f: Extract<Fact, { kind: 'eq' }>) => (f.kolel ? `${f.q} + ${f.kolel}` : f.q);

/** One side of an equality on the card: the Hebrew, the sum of its letters, «+ 1» and whether these are words of the Torah. */
export interface Side {
  he: string;
  sum: number;
  /** «+ N» added to the sum of letters (0 — none) */
  kolel: number;
  torah: boolean;
  /** the side is this word in atbash (בגץ — שרה): the card shows the word, its translation and «атбаш» */
  atbash?: string;
}

/** The Torah words a lesson works on: the word cards of the Memo pairs and the words of the riddles. */
const torahOf = (l: Lesson) => [
  ...(l.memo?.items.map((it) => it.verse) ?? []),
  ...l.riddles.map((r) => r.words.join(' ')),
  // the verses quoted in the lesson's riddles and sections (את כל היקום אשר עשיתי — Берешит 7:4)
  ...Object.values(l.texts.ru?.riddles ?? []).flatMap((r) =>
    [r.cond, ...r.lessons.map((x) => x.b)].flatMap((h) => [
      ...[...h.matchAll(/<p class="verse"[^>]*>([^<]*)<\/p>/g)].map((m) => m[1]),
      // a verse quoted in a section, with its Torah source right after: «<span class="he">…</span>».<sup data-src="gen-7-4">
      ...[...h.matchAll(/<span class="he">([^<]*)<\/span>[^<]{0,4}<sup data-src="(?:gen|ex|lev|num|deut|torah)-/g)].map((m) => m[1]),
      // a verse of the chapter by its place: «(<span class="he">וארבה אותך</span>, 17:2)»
      ...[...h.matchAll(/<span class="he">([^<]*)<\/span>,? \(?\d+:\d+/g)].map((m) => m[1]),
    ]),
  ),
];

/** The sides of an equality, the Torah words first: what the card compares. */
export function sidesOf(f: Extract<Fact, { kind: 'eq' }>): Side[] {
  const torah = torahOf(f.lesson);
  const he = [f.q, ...f.rest.filter((p) => !NUMS.test(p))];
  // the words the lesson counts in atbash (coach of a riddle step: { word: 'שרה', method: 'atbash' })
  const atbash = f.lesson.riddles.flatMap((r) => r.steps.flatMap((s) => (s.t === 'num' ? (s.coach ?? []) : [])))
    .flatMap((c) => ('word' in c && c.method === 'atbash' ? [c.word] : []));
  const sides = he.map((h, i): Side => {
    const from = atbash.find((w) => plainWord(swapWord('atbash', w)) === plainWord(h));
    return {
      he: h,
      sum: h.split(' + ').reduce((a, w) => a + gematria(w), 0),
      kolel: i === 0 ? (f.kolel ?? 0) : 0,
      // an atbash side stands for its word: «В Торе» when that word is in the verse
      torah: !h.includes(' + ') && torah.some((t) => inVerse(from ?? h, t)),
      ...(from ? { atbash: from } : {}),
    };
  });
  // one side is the Torah's words, the other — what the commentator equates them with, even when it also stands in the
  // verse (במקלי = יעקב: «with my staff» is the verse's word, Yaakov is the commentator's reading)
  const first = sides.findIndex((x) => x.torah);
  sides.forEach((x, i) => (x.torah = i === first));
  return [...sides.filter((x) => x.torah), ...sides.filter((x) => !x.torah)];
}

const key = (s: string) => plainWord(s.replace(/ \+ /g, ' '));

/** A short id that stays the same while the fact does (links `#/facts/<id>` from shared cards keep working). */
const stableId = (slug: string, s: string) => {
  let h = 5381;
  for (const c of s) h = ((h * 33) ^ c.codePointAt(0)!) >>> 0;
  return `${slug}-${h.toString(36)}`;
};

/** Hebrew parts of an equality fact (each term of a sum separately) — every one needs a gloss on the page. */
export const hebrewParts = (f: Extract<Fact, { kind: 'eq' }>) =>
  [f.q, ...f.rest].filter((p) => !NUMS.test(p)).flatMap((p) => p.split(' + '));

/** The words of `he` stand in `verse` as whole words (ויהיו in «ויהיו חיי שרה»). */
function inVerse(he: string, verse: string) {
  // the verse may have the word with a ו in front (ולנכדי, וארבה)
  const w = verse.split(/[\s־]+/).map(plainWord).map((x) => x.replace(/^ו(?=.{3})/, '')).join(' ');
  const h = he.split(/[\s־+]+/).filter(Boolean).map(plainWord);
  return [h, [h[0].replace(/^ו(?=.{3})/, ''), ...h.slice(1)]].some((x) => ` ${w} `.includes(` ${x.join(' ')} `) || ` ${verse.split(/[\s־]+/).map(plainWord).join(' ')} `.includes(` ${x.join(' ')} `));
}

/** The portions the site has lessons on (ids of src/lessons/parshiot.ts). */
const KNOWN = Object.keys(PARSHIOT) as ParshaId[];
/** The book of the Torah a lesson is on (by its portion); Genesis — for a lesson of no portion of the list. */
export const lessonBook = (l: Lesson): TorahBook => bookOfParshaId(l.parsha) ?? 'Genesis';

/**
 * Where in the Torah the card's words are (owner, 17.12.2026: «в ленте гематрии подписать каждую гематрию — какая глава в скобочках:
 * (Ноах 6:9)»): the verse of its Memo pair; else of its riddle — the verse quoted in the lesson with these words, else the first
 * verse the riddle's commentary is on. No verse of the lesson's book — undefined. `text` — the whole book of the lesson
 * (`lessonBook`; public/reading/torah/text/<book>.json), «chapter:verse» → the verse.
 */
export function factVerse(f: Fact, text?: Readonly<Record<string, string>>): { parsha: ParshaId; c: number; v: number } | undefined {
  const guess = guessVerse(f);
  if (!text) return guess;
  const torah = f.kind === 'eq' ? sidesOf(f).find((x) => x.torah) : undefined;
  const words = f.kind === 'eq' ? (torah && (torah.atbash ?? torah.he)) : f.from;
  if (!words) return guess;
  const want = verseWords(words);
  if (f.mi !== undefined) {
    // a Memo pair: the verse its comment is on — unless the words are not there (the comment «נקרה = שנה» is printed at 5:3,
    // where the Torah writes נקרא; the word itself stands in 3:18): then, as for a riddle, the nearest verse with them
    const at = guess && text[`${guess.c}:${guess.v}`];
    if (!at) return guess;
    // there — also with a letter in front: «לעפרן» of 23:16 is the pair's עפרן, «לאב המון» of 17:4 — its אב המון
    const have = verseWords(at);
    const there = (w: string) => have.some((x) => x === w || (x.endsWith(w) && x.length - w.length <= 2 && [...x.slice(0, -w.length)].every((c) => 'ושהבלכמ'.includes(c))));
    if (want.every(there)) return guess;
  }
  // the verse of the portion that has these words, the nearest to the guess (the riddle's quotes may be on a verse nearby)
  const parsha = guess?.parsha ?? f.lesson.parsha;
  const range = parshaRange(parsha);
  if (!range || range.book !== lessonBook(f.lesson)) return guess;
  const [c0, v0] = range.from;
  const end = range.end;
  const near = guess ? guess.c * 1000 + guess.v : c0 * 1000 + v0;
  let best: { parsha: ParshaId; c: number; v: number } | undefined;
  for (const [cv, verse] of Object.entries(text)) {
    const [c, v] = cv.split(':').map(Number);
    if (c < c0 || (c === c0 && v < v0) || (end && (c > end[0] || (c === end[0] && v >= end[1])))) continue;
    const have = new Set(verseWords(verse));
    if (!want.every((w) => have.has(w))) continue;
    if (!best || Math.abs(c * 1000 + v - near) < Math.abs(best.c * 1000 + best.v - near)) best = { parsha, c, v };
  }
  return best ?? guess;
}

/** Words of a verse for the search: no vowels and cantillation, no ו in front, אלקים — as written in the Torah. */
const verseWords = (s: string) =>
  s
    .replace(/[\u0591-\u05BD\u05BF-\u05C7]/g, '')
    .split(/[\s־׃]+/)
    .filter(Boolean)
    .map((w) => plainWord(w).replace(/^ו(?=..)/, '').replace(/^אלק/, 'אלה'));

function guessVerse(f: Fact): { parsha: ParshaId; c: number; v: number } | undefined {
  const l = f.lesson;
  const book = lessonBook(l);
  // a verse of the lesson's own book: the commentary on it («bht-6-11-2», «bht-ex-1-10-1») or the verse itself («gen-6-9», «ex-3-20»)
  const at = (id?: string) => {
    const m = id ? placeOfId(id) : undefined;
    if (!m || m.book !== book || (m.kind !== 'bht' && m.kind !== 'verse')) return undefined;
    const parsha = parshaAt(book, m.c, m.v, KNOWN);
    return parsha && { parsha, c: m.c, v: m.v };
  };
  if (f.mi !== undefined) {
    const got = at(l.memo?.items[f.mi]?.source);
    if (got) return got;
  }
  if (f.ri === undefined) return undefined;
  const r = l.riddles[f.ri];
  const words = f.kind === 'eq' ? (sidesOf(f)[0]?.atbash ?? sidesOf(f)[0]?.he ?? f.q) : f.from;
  // the lesson quotes the verse with its place: «<span class="he">…</span>».<sup data-src="gen-7-4"> or «(<span class="he">…</span>, 17:2)»
  const text = l.texts.ru ?? Object.values(l.texts)[0];
  const rt = text?.riddles[f.ri];
  if (rt)
    for (const h of [rt.cond, rt.reveal.p, ...rt.lessons.map((x) => x.b)]) {
      for (const m of h.matchAll(/<span class="he">([^<]*)<\/span>[^<]{0,4}<sup data-src="((?:gen|ex|lev|num|deut)-[^"]+)"/g))
        if (inVerse(words, m[1]) || inVerse(m[1], words)) {
          const got = at(m[2]);
          if (got) return got;
        }
      for (const m of h.matchAll(/<span class="he">([^<]*)<\/span>,? \(?(\d+):(\d+)/g))
        if (inVerse(words, m[1]) || inVerse(m[1], words)) {
          const got = at(`${bookTag(book)}-${m[2]}-${m[3]}`);
          if (got) return got;
        }
    }
  for (const id of [...(r.quotes?.flat() ?? []), ...(r.sources ?? [])]) {
    const got = at(id);
    if (got) return got;
  }
  return undefined;
}

/** The Memo pair about exactly these words (its Torah words or its gematria), or with the same letter hint. */
function memoOf(l: Lesson, f: Fact): number | undefined {
  const he = f.kind === 'eq' ? f.q : f.from;
  const k = l.memo?.items.findIndex(
    (it) =>
      f.kind === 'eq'
        ? // a pair about a letter hint of these words is another comment — not the meaning of their gematria
          (key(it.verse) === key(he) && !it.letters?.length) || it.gematria?.some((g) => key(g.a) === key(he))
        : it.letters?.some((x) => key(x.from) === key(he)),
  );
  return k === undefined || k < 0 ? undefined : k;
}

/** The riddle whose equations or «Собери слово» steps contain the fact's words, if any. */
function riddleOf(l: Lesson, f: Fact): number | undefined {
  const want = key(f.kind === 'eq' ? f.q.split(' + ')[0] : f.from);
  const ri = l.riddles.findIndex(
    (r) =>
      r.equations.some((e) => e.split(/\s*(?:=|→|\+|×|:|\(|\))\s*/).some((p) => p && key(p) === want)) ||
      r.steps.some((s) => s.t === 'lt' && key(s.from) === want),
  );
  if (ri >= 0) return ri;
  // else the riddle whose lesson text quotes these words
  const he = f.kind === 'eq' ? f.q : f.from;
  const text = l.texts.ru ?? Object.values(l.texts)[0];
  const k = text?.riddles.findIndex((rt) =>
    [rt.cond, rt.reveal.p, ...rt.lessons.map((x) => x.b)].some((h) => h.includes(he) || h.includes(displayNames(he))),
  );
  return k === undefined || k < 0 ? undefined : k;
}

/** All facts of the lessons with gematria (not «Нифлаот Ребе»), newest lesson first, without repeats. */
export function collectFacts(lessons: Lesson[]): Fact[] {
  const out: Fact[] = [];
  const seen = new Set<string>(); // Hebrew parts already shown in an equality
  // a word whose number alone was shown («לכן = 100», Ваэра): it does not hide an equality of another lesson («לכן = מדה במדה», Ваеце)
  const alone = new Map<string, Lesson>();
  const seenLt = new Set<string>();
  for (const l of [...lessons].reverse()) {
    if (l.kind === 'sicha') continue;
    const addEq = (q: string, rest: string[], v: number, at: Place) => {
      const heb = [q, ...rest].filter((p) => !NUMS.test(p)).map(key);
      // «י = 10», «ה = 5»: the value of one letter is no finding — only gematria of words (owner, 08.12.2026)
      if (heb.every((h) => letters(h).length === 1)) return;
      if (seen.has(key(q)) || heb.every((h) => seen.has(h))) return;
      const shown = alone.get(key(q));
      if (shown && (heb.length === 1 || shown === l)) return;
      if (heb.length === 1) alone.set(key(q), l);
      else heb.forEach((h) => seen.add(h));
      out.push({ kind: 'eq', id: stableId(l.slug, `eq:${key(q)}`), lesson: l, q, rest, v, ...at });
    };
    const addLt = (from: string, take: Take, word: string, at: Place) => {
      const k = `${key(from)}>${key(word)}`;
      if (seenLt.has(k) || letterStepError(from, take, word)) return;
      // «the same letters» is already told by the equality of the two words
      if (take === 'all' && seen.has(key(from)) && seen.has(key(word))) return;
      seenLt.add(k);
      out.push({ kind: 'lt', id: stableId(l.slug, `lt:${key(from)}>${key(word)}`), lesson: l, from, take, word: asPhrase(word), ...at });
    };
    // Memo pairs first: they carry the commentary's own equalities
    const first = out.length;
    l.memo?.items.forEach((it, mi) => {
      // a number alone is a teaser only for the Torah words of the pair (not e.g. «תריג = 613»)
      for (const g of it.gematria ?? [])
        if (gematria(g.a) === g.v && (!g.b || gematria(g.b) === g.v) && (g.b || inVerse(g.a, it.verse))) addEq(g.a, answerParts(g.b ? [g.b] : [], g.v), g.v, { mi });
      for (const x of it.letters ?? []) addLt(x.from, x.take, x.word, { mi });
    });
    l.riddles.forEach((r, ri) => {
      const plus1: [string, number, number][] = [];
      for (const e of r.equations) {
        const f = parseEquation(e);
        if (f) addEq(f.q, f.rest, f.v, { ri });
        if (f?.plus1) plus1.push([f.q, f.plus1, f.add ?? 1]);
      }
      // «396 + 1 = 397 = זהו להלחם עם יוסף»: the words of 396 (another equation of the riddle) and these are one fact — the
      // two sides of what the commentary says, «с колелем» (a card with one side only was unclear; owner, 08.12.2026)
      for (const [q, base, add] of plus1) {
        const b = out.findIndex((x, i) => i >= first && x.kind === 'eq' && x.ri === ri && x.q === q);
        const a = out.findIndex((x, i) => i >= first && x.kind === 'eq' && x.ri === ri && x.v === base && !x.kolel);
        if (a < 0 || b < 0) continue;
        const fa = out[a] as Extract<Fact, { kind: 'eq' }>;
        const fb = out[b] as Extract<Fact, { kind: 'eq' }>;
        fa.kolel = add;
        fa.v = fb.v;
        fa.rest = [String(fb.v), ...fa.rest.filter((p) => !NUMS.test(p)), fb.q, ...fb.rest.filter((p) => !NUMS.test(p))];
        out.splice(b, 1);
      }
      // a letter hint is a card «В Торе …»: not a step on words that are not the Torah's («שנים מקרא ואחד תרגום» of the Talmud)
      for (const s of r.steps) if (s.t === 'lt' && !s.notTorah) addLt(s.from, s.take, s.a, { ri });
    });
    // two equalities of one riddle with the same value are one fact: «פרצוף + גאוה = 471 = זנב + תאוה»
    for (let i = first; i < out.length; i++) {
      const a = out[i];
      if (a.kind !== 'eq' || a.ri === undefined) continue;
      for (let j = i + 1; j < out.length; j++) {
        const b = out[j];
        if (b.kind === 'eq' && b.ri === a.ri && b.v === a.v) {
          a.rest.push(b.q, ...b.rest.filter((p) => !NUMS.test(p)));
          out.splice(j--, 1);
        }
      }
    }
        // a Memo pair is also explained in a riddle of the lesson: link there too
    for (const f of out.slice(first)) if (f.ri === undefined) f.ri = riddleOf(l, f);
    // a riddle fact whose words are those of a Memo pair: the pair tells what it means
    for (const f of out.slice(first)) if (f.mi === undefined) f.mi = memoOf(l, f);
  }
  return out;
}

/** The Hebrew strings of a fact that need a translation on the page. */
export const factHebrew = (f: Fact) => (f.kind === 'eq' ? hebrewParts(f) : [f.from, f.word]);

/** What a fact means, in the language of `text`: the Memo pair's explanation and lesson, else the riddle's conclusion
 * and the «Пояснение» of the lesson section about these words. */
export interface Meaning {
  title?: string;
  /** what the number / the hidden word tells (plain text, Hebrew is auto-styled) */
  text?: string;
  /** «Чему это учит?» / «Пояснение» */
  moral?: string;
  /** the label of `moral` when it is not «Чему это учит?» (the section's own «Пояснение.») */
  moralLabel?: string;
}

const strip = (h: string) => h.replace(/<sup[^>]*><\/sup>/g, '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

/** The part after the first «: » (or «; ») that stands outside quotes («… = «это — в честь обрезания: Он открылся ему»» has none). */
function afterColon(s: string): string | undefined {
  for (let i = s.search(/[:;] /); i >= 0; i = s.slice(i + 1).search(/[:;] /) < 0 ? -1 : i + 1 + s.slice(i + 1).search(/[:;] /)) {
    const pre = s.slice(0, i);
    const n = (c: string) => pre.split(c).length - 1;
    if (n('«') === n('»') && (n('„') + n('“') + n('”')) % 2 === 0 && n('"') % 2 === 0) return s.slice(i + 2).trim();
  }
  return undefined;
}

const cap = (s?: string) => s && s[0].toLocaleUpperCase() + s.slice(1);

const byLesson = new WeakMap<Lesson, Fact[]>();
function factsOf(l: Lesson): Fact[] {
  let v = byLesson.get(l);
  if (!v) byLesson.set(l, (v = collectFacts([l])));
  return v;
}

export function factMeaning(f: Fact, text: LessonText): Meaning {
  const memo = f.mi !== undefined ? text.memo?.items[f.mi] : undefined;
  if (memo) return { title: memo.title, text: memo.explain, moral: memo.moral };
  if (f.ri === undefined) return {};
  const r = text.riddles[f.ri];
  if (!r) return {};
  const wordsOf = (x: Fact) => (x.kind === 'eq' ? [x.q, ...x.rest] : [x.from, x.word]).filter((p) => !NUMS.test(p)).flatMap((p) => p.split(/[\s+]+/)).filter(Boolean).map(plainWord);
  const he = f.kind === 'eq' ? f.q : f.from;
  const words = he.split(/[\s+]+/).filter(Boolean).map(plainWord);
  const norm = (s: string) => ` ${strip(s).split(/[\s,.:;—–«»„“”()\-]+/).map(plainWord).join(' ')} `;
  const has = (s: string) => {
    const w = norm(s);
    return words.every((x) => w.includes(` ${x} `));
  };
  // the other comments of this lesson: a riddle often gathers several (איש תם → שם and תם = 440 in one section);
  // the riddle's title and a section «Пояснение» that also works another one out would mix two comments in one card
  const mine = new Set(wordsOf(f));
  const others = factsOf(f.lesson).filter((x) => x.id !== f.id && wordsOf(x).some((w) => !mine.has(w)));
  const foreign = (s: string) => {
    const w = norm(s);
    return others.some((x) => wordsOf(x).filter((y) => !mine.has(y)).every((y) => w.includes(` ${y} `)));
  };
  // the riddle's title is about all its comments: only when no other comment of the lesson is worked out in it
  const shared = others.some((x) => x.ri === f.ri && x.mi === undefined) || r.lessons.some((l) => foreign(l.b));
  // the riddle's takeaway about these words: «ויהיו = 37 = 127 − 90: главные годы Сары — с рождения Ицхака»
  let best: string | undefined;
  let score = 0;
  for (const tk of r.takeaways ?? []) {
    const said = afterColon(tk);
    // «Первые буквы … — נאה; משם = 380 = משלי»: after «;» stands another comment, not what these words mean
    // the hidden word of a letter hint is named in its takeaway, the source words may be cut: «С ד из חסד — דמים: …»
    const about = has(tk) || (f.kind === 'lt' && ` ${norm(tk)} `.includes(` ${plainWord(f.word)} `));
    if (!said || !about || (said.includes('=') && !has(said))) continue;
    // «היקום … = 1452 = …; богатство без благодарности…»: after an equation, «;» opens another comment
    if (tk[tk.length - said.length - 2] === ';' && /=\s*\d/.test(tk.slice(0, tk.length - said.length))) continue;
    const sc = 1 + (f.kind === 'eq' && tk.includes(String(f.v)) ? 1 : 0) + (f.kind === 'lt' && plainWord(tk).includes(plainWord(f.word)) ? 1 : 0);
    if (sc > score) [best, score] = [said, sc];
  }
  // the project's «Пояснение» in the lesson section that works these words out; next to a takeaway — only the one
  // right after the paragraph with these words (a section may explain another calculation too: שיץ = 400, then 122)
  const EXPL = /<p class="expl">\s*(?:<b>([^<]*)<\/b>)?([\s\S]*?)<\/p>/;
  let m: RegExpMatchArray | null = null;
  for (const x of r.lessons) {
    if (!has(x.b)) continue;
    const ps: string[] = x.b.match(/<p[\s>][\s\S]*?<\/p>/g) ?? [];
    // the section explains another comment too — its «Пояснение» may be about that one
    if (ps.some((p) => !EXPL.test(p) && foreign(p))) continue;
    // the «Пояснение» after the paragraph with these words, not an earlier one about another comment of the section
    const at = ps.findIndex((p) => has(p));
    const k = ps.findIndex((p, j) => EXPL.test(p) && j >= at && (!best || (j > 0 && has(ps[j - 1]))));
    if (k >= 0) {
      m = ps[k].match(EXPL);
      break;
    }
  }
  const expl = m ? strip(m[2]) : undefined;
  const label = m?.[1]?.trim();
  const title = shared ? undefined : r.title;
  if (!best) return { title, text: expl };
  return { title, text: cap(best), moral: expl, moralLabel: expl ? label : undefined };
}

/**
 * The meaning without its opening sentences that only repeat the calculation («Слово ויתנכר = 686, и … = 686.»,
 * «Последние буквы слов … — ש, ו, ה — складываются в שוה») — the card shows it above in two lines, Hebrew = Hebrew and
 * translation = translation, and Hebrew inside a Russian sentence was unclear (owner, 08.12.2026). Only from the start,
 * only sentences that begin like a calculation, and not when the next sentence leans on them («Переставьте — …»).
 */
export function withoutCalc(s?: string): string | undefined {
  if (!s) return s;
  const parts = s.split(/(?<=[.!?])\s+/);
  const calc = (x: string) =>
    /^(?:Слово|Возьмите|Первые|Последние|The word|The words|Take|The first|The last|Das Wort|Die Wörter|Nimm|Die ersten|Die letzten|Die Endbuchstaben|Die Anfangsbuchstaben|[\u05D0-\u05EA])/.test(x) &&
    (/=\s*\d/.test(x) || /[\u05D0-\u05EA][\u0591-\u05C7]*\s*,\s*[\u05D0-\u05EA][\u0591-\u05C7]*\s*[,—:.]/.test(x));
  let i = 0;
  while (i < parts.length && calc(parts[i])) i++;
  if (!i || i === parts.length) return s;
  if (/^(?:Переставьте|Переставим|А |И |То есть|Это |Rearrange|Swap|And |That |This |So |Stell|Vertausch|Und |Also )/.test(parts[i])) return s;
  // «Слово דודאים = 65, и כאדם = 65: корень мандрагоры похож на фигурку человека.» — what stands after «:» is the meaning
  const told = parts
    .slice(0, i)
    .map((x) => /:\s+(.+)$/.exec(x)?.[1])
    .filter((x): x is string => !!x && !/=\s*\d/.test(x) && !/[\u05D0-\u05EA]/.test(x))
    .map((x) => x[0].toLocaleUpperCase() + x.slice(1));
  return [...told, ...parts.slice(i)].join(' ');
}

/**
 * What the number of a one-sided card means («תם = 440» alone said nothing — owner, 08.12.2026): from the riddle's
 * takeaway about these words, from the number on, without Hebrew — «440 = 480 − 40: столько лет прошло от входа в Землю
 * Израиля до постройки Храма…». Undefined when the card has two sides or no such takeaway.
 */
export function numberMeaning(f: Fact, text: LessonText): string | undefined {
  if (f.kind !== 'eq' || sidesOf(f).length > 1 || f.ri === undefined) return undefined;
  const r = text.riddles[f.ri];
  const words = f.q.split(/[\s+]+/).filter(Boolean).map(plainWord);
  const num = new RegExp(`(?<![\\d])${f.v}(?![\\d])`);
  for (const tk of r?.takeaways ?? []) {
    const plain = ` ${strip(tk).split(/[\s,.:;—–«»„“”()\-]+/).map(plainWord).join(' ')} `;
    if (!words.every((w) => plain.includes(` ${w} `))) continue;
    const at = tk.search(num);
    if (at < 0) continue;
    let rest = strip(tk.slice(at));
    if (/[\u05D0-\u05EA]/.test(rest) || rest.startsWith(`${f.v})`)) {
      const said = afterColon(tk);
      if (!said || /[\u05D0-\u05EA]/.test(said)) continue;
      rest = `${f.v}: ${said}`;
    }
    return rest;
  }
  return undefined;
}
