/**
 * «Святой язык — уроки» (`#/lashon`, LashonPage.tsx): курс иврита по шагам, как в Duolingo. Путь из юнитов: «Буквы» —
 * два юнита (א–כ; ל–ת и конечные), потом слова — детям юнит на главу Торы (слова её уроков, src/core/torahWords.ts),
 * взрослым — уровень из 50 слов Танаха по частоте, как в «Моих словах» (src/core/words.ts, только переведённые).
 * Уроки юнита: сначала с новым (по 5–6 букв / слов: знакомство → выбрать перевод, пары, два вопроса по прошлым урокам) —
 * только с теми, что ещё не встречались: ни в курсе, ни в «Моих словах» (взрослые: слово в колоде, `inDeck`), ни в «Словах
 * Торы» (дети: у слова есть запись игры) — `known` на странице; знакомые слова идут в повторения и экзамен.
 * потом два «Повторения» вперемешку: перевод, наоборот, пары, собери из букв, порядок слов фразы, пропущенная буква,
 * число / звучание буквы, у взрослых во втором — корень. Урок — 10–15 заданий; ошибку задание повторяется в конце (один раз).
 * За урок — 10 очков опыта, без ошибок — 15; цель дня — `GOAL` очков. Юнит открыт, если в предыдущем юните той же
 * части не осталось новых (первый юнит части — всегда) — или сдан его «Экзамен» (`makeExam`: весь юнит сразу,
 * не больше `EXAM_LIVES` ошибок; сдан — юнит пройден целиком).
 *
 * Как учит (методика): перед уроком — «Повторим» (`WARM` вопроса по прошлым урокам и юнитам: сначала трудные, потом давно
 * не встречавшиеся — не раньше чем через `SPACING` дня, `dueItems`); «Повторение» начинает с трудных и давних слов юнита;
 * ошибки запоминаются между уроками («Трудные», `w`) — у части пути кнопка «Трудные: N», урок только из них; в конце урока —
 * «Обратите внимание» со словами, где была ошибка.
 *
 * localStorage `niflaot:lashon` = { s: { <буква / слово>: день последнего верного ответа (1 — встречалось, до дат) },
 * r: { <юнит>: пройдено повторений }, xp: { <дата>: очки }, w: { <буква / слово>: ошибок недавно, 1–3 } } — синхронизируется
 * (src/core/sync.ts: всё из обоих, больше из двух).
 */
import { useEffect, useState } from 'react';
import { isDivineName } from './heSpeech';
import type { Locale } from '../i18n/config';
import type { TorahWord } from './torahWords';
import { headOf, notInTanakh, type Dict, type Example } from './words';
import type { Lesson } from '../lessons/types';
import { BOOKS } from './tanakhCycle';
import { VALUES } from './gematria';
import { ALEPH_BET, FINAL_FORMS, FINALS, LOOKALIKES, letterName, letterSound } from './letterNames';
import { markStudied } from './habit';
import { earn } from './coins';
import { localToday } from './tanakh';
import { syllables, TRANSLIT_WORDS, wordTranslit } from './lashonRead';
import { carriers, isPrep, type PForm, type PVerse } from './lashonForms';
import { LASHON_EVENT as EVENT, dayNo, readCourse, remember, writeCourse, type Answers, type CourseStore } from './lashonStore';

/** Одно, что учим: буква или слово (фраза). */
export interface Item {
  key: string;
  he: string;
  tr: string;
  translit?: string;
  img?: string;
  root?: string;
  /** у буквы: её число и звучание */
  value?: number;
  sound?: string;
  /** короткий стих с этим словом — для «Составьте стих»: взрослым — Пророков / Писаний, детям — Торы из уроков главы */
  verse?: Verse;
  /** «Чтение» (src/core/lashonRead.ts): перевод слова, которое учимся читать */
  mean?: string;
  /** огласовка: примечание и примеры — слоги с ней и как они читаются */
  note?: string;
  examples?: [string, string];
  /** словарный инфинитив построен по грамматике — такой формы в Танахе нет (значок перечёркнутой книги) */
  noTanakh?: boolean;
  /** «Формы» → «Приставки» (src/core/lashonForms.ts): настоящие формы с этой приставкой */
  forms?: PForm[];
  /**
   * a word of grammar, not of meaning: its translation is only a note in brackets — אֵת «(указывает на прямое дополнение)».
   * Not asked by its translation (nothing to choose among four): learnt in its verse — «Найди в стихе» (owner, 30.11.2026)
   */
  fn?: boolean;
}
export interface Verse {
  /** слова стиха на иврите (слова через макаф — одна плитка), без ׃ */
  words: string[];
  /** перевод стиха на языке сайта */
  tr: string;
  /** где — «Теґилим 2:5», «Берешит 1:3» (текстом: ссылка увела бы из урока) */
  ref: string;
  /** «Найди в стихе»: какое слово стиха — слово урока (в той форме, в какой стоит в стихе) */
  at?: number;
  /** the word of the lesson as the verse has it (without the word joined to it by maqaf) */
  form?: string;
  /** «Формы»: приставки каждого слова стиха ('' — нет) */
  codes?: string[];
  /** «Формы» → «Окончания»: окончания слов стиха ('' — нет) */
  sfx?: string[];
}
/** «Составьте стих» — только короткие стихи */
export const VERSE_MAX = 8;
/** детям — стихи Торы до 10 слов: коротких в уроках главы мало */
export const VERSE_MAX_KIDS = 10;
export const VERSE_MIN = 3;
/** a verse for a word (scripts/fetch-words.py, examples-<lang>.json): short enough and translated into the site's language */
export function verseOf(ex: Example | undefined, lang: string, max = VERSE_MAX): Verse | undefined {
  if (!ex || (ex.en && lang !== 'en')) return undefined;
  const split = (x: string) => x.replace(/[׃׀]/g, ' ').split(/\s+/).filter(Boolean);
  const words = split(ex.he.join(''));
  // the word of the lesson in the verse: the words before it (the last one joined to it by maqaf — the same tile)
  const before = split(ex.he[0]);
  const at = ex.he[0] && !/\s$/.test(ex.he[0]) ? before.length - 1 : before.length;
  const [slug, cv] = ex.ref.split(' ');
  const book = BOOKS.find((b) => b.slug === slug);
  const ref = `${book ? book.name[lang === 'en' || lang === 'de' ? lang : 'ru'] : slug} ${cv}`;
  return words.length >= VERSE_MIN && words.length <= max ? { words, tr: ex.tr, ref, at: Math.max(0, at), form: ex.he[1] } : undefined;
}
/** «Найди в стихе» — стих подлиннее, чем для «Составьте стих» */
export const VERSE_FIND_MAX = 14;

/** a primary source of a lesson (src/sources/sefaria.json), as the page hands it: Torah or not, verses, translation lines */
export interface TorahSource {
  torah: boolean;
  /** «Genesis 2:21-22» */
  ref: string;
  /** «Берешит 2:21–22» */
  title: string;
  he: string[];
  tr: string[];
}
/**
 * Children: the short verses of the Torah quoted in a portion's lessons (the riddles' sources, the Rebbe's cards) — one
 * verse per line of the source, 3–10 words, with the translation in the site's language (`de` — «2,21»).
 */
export function torahVerses(lessons: Lesson[], source: (id: string) => TorahSource | undefined, lang: string): Map<string, Verse[]> {
  const out = new Map<string, Verse[]>();
  for (const l of lessons) {
    const ids = [...l.riddles.flatMap((r) => r.sources ?? []), ...(l.cards?.items.map((c) => c.source) ?? [])];
    for (const id of ids) {
      const s = source(id);
      const at = s?.ref.match(/(\d+):(\d+)/);
      if (!s?.torah || !at) continue;
      const book = s.title.replace(/\s[\d:,.–-]+$/, '');
      s.he.forEach((he, k) => {
        const words = he.replace(/[׃׀]/g, ' ').split(/\s+/).filter(Boolean);
        const tr = (s.tr[k] ?? '').replace(/<[^>]+>/g, '').trim();
        if (words.length < VERSE_MIN || words.length > VERSE_MAX_KIDS || !tr) return;
        const ref = `${book} ${at[1]}${lang === 'de' ? ',' : ':'}${Number(at[2]) + k}`;
        const list = out.get(l.parsha) ?? [];
        if (!list.some((v) => v.ref === ref)) list.push({ words, tr, ref });
        out.set(l.parsha, list);
      });
    }
  }
  return out;
}
/** abc — буквы, read — огласовки, слоги, чтение слов (src/core/lashonRead.ts), words — слова */
export type Track = 'abc' | 'read' | 'forms' | 'words';
export interface Unit {
  id: string;
  track: Track;
  /** номер юнита в своей части, с 1 (у детских слов — и глава Торы) */
  n: number;
  parsha?: string;
  items: Item[];
  /** сколько новых букв / слов в уроке */
  size: number;
  /** откуда брать неверные варианты (сначала — из юнита) */
  pool: Item[];
  /** дети: все короткие стихи Торы главы — и те, где нет слова колоды (для «Составьте стих» без подсказки) */
  verses?: Verse[];
  /** «Повторение»: эти — первыми (трудные и давно не встречавшиеся, `dueItems`) */
  focus?: Item[];
  /**
   * the key of the unit's progress (reviews, exam) when its number may shift: a level of Tanakh words — `tk:<its middle word>`.
   * A word merged or added in the dictionary moves the levels by a word or two, never the middle one out of its level
   * (the reviews of `t-N` were counted for another set of words after such a change)
   */
  rk?: string;
  /** взрослые: часть пути — 1 частые слова (1–1000), 2 более редкие (1001–1500), 3 редкие (1501–2000), 4 очень редкие (2001–2500), 5 самые редкие из частых (2501–3000); первый юнит части открыт сразу */
  stage?: number;
}

/** после уроков с новым — два урока «Повторение» (вперемешку, второй труднее) */
export const REVIEWS = 2;
/** знакомо ли слово вне курса («Мои слова», «Слова Торы») */
export type Known = (key: string) => boolean;
export const GOAL = 20;
export const XP = 10;
export const XP_PERFECT = 15;

const shuffle = <T,>(xs: T[]) => {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// ——— the letters ———

/** two units: א–כ and ל–ת with the final forms; a lesson — 5–6 new letters */
const ABC_UNITS = [[...'אבגדהוזחטיכ'], [...'למנסעפצקרשת', ...FINAL_FORMS]];
const letterItem = (c: string, locale: Locale): Item => ({ key: c, he: c, tr: letterName(c, locale), value: VALUES[c], sound: letterSound(c, locale) });

export function abcUnits(locale: Locale): Unit[] {
  const all = [...ALEPH_BET, ...FINAL_FORMS].map((c) => letterItem(c, locale));
  return ABC_UNITS.map((ls, i) => {
    const items = ls.map((c) => all.find((x) => x.key === c)!);
    return { id: `abc-${i + 1}`, track: 'abc', n: i + 1, items, size: 6, pool: all };
  });
}

// ——— the words ———

/**
 * children: a unit — the Torah words of one portion's lessons; a lesson — up to 6 new words. `verses` — the portion's short
 * verses (`torahVerses`): each goes to a word of the unit that stands in it (the longest first), for «Составьте стих».
 */
export function torahUnits(words: TorahWord[], verses: Map<string, Verse[]> = new Map()): Unit[] {
  const items = words.map((w): Item & { parsha: string } => ({ key: w.key, he: w.he, tr: w.tr, translit: w.translit, img: w.img, parsha: w.parsha }));
  return [...new Set(items.map((w) => w.parsha))].map((p, i) => {
    const ws = items.filter((w) => w.parsha === p);
    const inVerse = (it: Item, v: Verse) => ` ${v.words.join(' ')} `.includes(` ${it.he} `);
    for (const v of verses.get(p) ?? []) {
      const it = [...ws].sort((a, b) => b.he.length - a.he.length).find((x) => !x.verse && inVerse(x, v));
      if (it) it.verse = { ...v, at: v.words.indexOf(it.he) };
    }
    const all = verses.get(p) ?? [];
    return { id: `tw-${p}`, track: 'words', n: i + 1, parsha: p, items: ws, size: 6, stage: 2, pool: [...ws, ...items], verses: all };
  });
}

export const TANAKH_UNIT = 5;
export const TANAKH_GROUP = 50;
/** the common words of Tanakh — the first part of the path; the rarer ones (1001–1500) are the second, the rare ones
 *  (1501–2000) the third, the very rare ones (2001–2500) the fourth, the rarest of the frequent ones (2501–3000) the
 *  fifth, each open from the start */
export const TANAKH_COMMON = 1000;
export const TANAKH_RARER = 1500;
export const TANAKH_RARE = 2000;
export const TANAKH_VERY_RARE = 2500;
/** последняя часть пути взрослых — арамейские слова Даниэля и Эзры */
export const TANAKH_ARAM_STAGE = 6;
/** the path is long: its units are shown in blocks of 10, a block folded unless the unit to go on with is in it */
export const UNIT_BLOCK = 10;
/**
 * adults: a unit («уровень») — 50 translated words of Tanakh by frequency, as in «Мои слова»; a lesson — 5 new words.
 * `verse` — the word's example verse (src/core/words.ts, `exampleOf`) for «Составьте стих».
 */
export function tanakhUnits(dict: Dict, verse: (id: string) => Verse | undefined = () => undefined, locale?: Locale): Unit[] {
  // the first `TRANSLIT_WORDS` words — with how they are read (shown in the lesson unless the player reads Hebrew)
  // арамейские слова (Даниэль, Эзра) — не в первых уровнях, а последней частью пути (владелец, 26.11.2026)
  const ordered = [...dict.words.filter((w) => !w.aram), ...dict.words.filter((w) => w.aram)];
  const pos = new Map(ordered.map((w) => [w.id, w.pos]));
  const items = ordered
    .filter((w) => dict.tr[w.id])
    .map((w, i): Item => {
      const he = headOf(w);
      return {
        key: w.id, he, tr: dict.tr[w.id], root: w.root, verse: verse(w.id),
        translit: locale && i < TRANSLIT_WORDS ? wordTranslit(he, locale) : undefined,
        ...(notInTanakh(w) ? { noTanakh: true } : {}),
        ...(isFn(dict.tr[w.id]) ? { fn: true } : {}),
      };
    });
  const aram = new Set(dict.words.filter((w) => w.aram).map((w) => w.id));
  const hebrew = items.filter((it) => !aram.has(it.key));
  const out: Unit[] = [];
  const push = (level: Item[], stage: number) =>
    out.push({ id: `t-${out.length + 1}`, rk: `tk:${level[Math.floor(level.length / 2)].key}`, track: 'words', n: out.length + 1, items: level, size: TANAKH_UNIT, stage, pool: [] });
  for (let g = 0; g * TANAKH_GROUP < hebrew.length; g++) {
    const at = g * TANAKH_GROUP;
    push(interleave(hebrew.slice(at, at + TANAKH_GROUP), pos), at < TANAKH_COMMON ? 1 : at < TANAKH_RARER ? 2 : at < TANAKH_RARE ? 3 : at < TANAKH_VERY_RARE ? 4 : 5);
  }
  const arams = items.filter((it) => aram.has(it.key));
  for (let g = 0; g * TANAKH_GROUP < arams.length; g++) push(arams.slice(g * TANAKH_GROUP, (g + 1) * TANAKH_GROUP), TANAKH_ARAM_STAGE);
  // варианты ответов — из своего уровня и всех прошлых (+ следующий)
  out.forEach((u, g) => (u.pool = [...u.items, ...items.slice(0, (g + 2) * TANAKH_GROUP)]));
  return out;
}

/** a translation that is only a grammatical note: «(указывает на прямое дополнение)» */
const isFn = (tr: string) => /^\(.*\)$/.test(tr.trim());

/**
 * The order of a level's words: the parts of speech in turn (a noun, a verb, a word of grammar…), each by frequency. The words
 * of one lesson (5 in a row) are then not five little words alike — לֹא and אַל, אֶל and עַל learnt side by side get in each other's
 * way (interference of similar items); a word, the same level — only the order inside it changes.
 */
function interleave(level: Item[], pos: Map<string, string>): Item[] {
  const kind = (it: Item) => {
    const p = pos.get(it.key) ?? '';
    return /^n/.test(p) ? 'n' : /^v/.test(p) ? 'v' : /^a/.test(p) ? 'a' : 'g';
  };
  const groups = new Map<string, Item[]>();
  for (const it of level) groups.set(kind(it), [...(groups.get(kind(it)) ?? []), it]);
  const lists = [...groups.values()];
  const out: Item[] = [];
  for (let k = 0; out.length < level.length; k++) for (const l of lists) if (l[k]) out.push(l[k]);
  return out;
}

/** children: «Основа: слова Торы» — a unit of `CORE_UNIT` words, a lesson of 6 */
export const CORE_UNIT = 30;
/**
 * children — the most frequent words of the five books of the Torah (src/lashon/torah-core.json, scripts/lashon-torah-core.py),
 * before the words of the portions (owner, 30.11.2026: the words of the lessons were chosen for the gematria, not to learn the
 * language; a child gets the core of the Torah first, the portion's words — a unit of the week). `stage` 1; the portions — 2.
 */
export function torahCoreUnits(dict: Dict, ids: string[], verse: (id: string) => Verse | undefined = () => undefined, locale?: Locale): Unit[] {
  const byId = new Map(dict.words.map((w) => [w.id, w]));
  const pos = new Map(dict.words.map((w) => [w.id, w.pos]));
  const items = ids
    .map((id) => byId.get(id))
    .filter((w): w is NonNullable<typeof w> => !!w && !!dict.tr[w.id])
    .map((w): Item => {
      const he = headOf(w);
      return { key: w.id, he, tr: dict.tr[w.id], verse: verse(w.id), translit: locale ? wordTranslit(he, locale) : undefined, ...(isFn(dict.tr[w.id]) ? { fn: true } : {}) };
    });
  const out: Unit[] = [];
  for (let g = 0; g * CORE_UNIT < items.length; g++) {
    const level = interleave(items.slice(g * CORE_UNIT, (g + 1) * CORE_UNIT), pos);
    out.push({ id: `tc-${g + 1}`, rk: `tk:${level[Math.floor(level.length / 2)].key}`, track: 'words', n: g + 1, items: level, size: 6, stage: 1, pool: [] });
  }
  out.forEach((u, g) => (u.pool = [...u.items, ...items.slice(0, (g + 2) * CORE_UNIT)]));
  return out;
}

// ——— the exercises ———

/** a translation or a word to compare: no quotes, brackets, punctuation, vowel points or case */
export const core = (x: string) =>
  x
    .toLowerCase()
    .replace(/[\u0591-\u05C7\u05F3\u05F4]/g, '')
    .replace(/[«»„“”"'’()\[\].,;:!?—–-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
/** the meanings of a translation: «сказать, говорить» → [сказать, говорить] */
const meanings = (tr: string) =>
  [core(tr), ...tr.split(/[,;/]|\(|\)/).map(core)].filter((m) => m.length >= 3 || m === core(tr));
/**
 * Two answers too alike to stand side by side: one translation holds a meaning of the other («сказать, говорить» and
 * «говорить, сказать»; «свет» and «"свет" (Б-г увидел свет)»), or the Hebrew is the same without the vowels (אֵל / אֶל).
 */
export function alike(a: { tr: string; he: string }, b: { tr: string; he: string }) {
  const [p, q] = [core(a.he), core(b.he)];
  if (p.includes(q) || q.includes(p)) return true;
  const [x, y] = [meanings(a.tr), meanings(b.tr)];
  return x.some((m) => y.some((n) => m.includes(n) || n.includes(m)));
}

export type Ask = 'tr' | 'he' | 'value' | 'sound' | 'look' | 'hear';
export type Exercise =
  /** a new word or letter: just look (and «Дальше») */
  | { t: 'intro'; item: Item }
  /** pick one of four: `ask` — what the options are (tr — the translation / name, he — the Hebrew, value, sound) */
  | { t: 'pick'; item: Item; ask: Ask; options: Item[]; warm?: boolean }
  /** tap the pairs: Hebrew ↔ translation */
  | { t: 'match'; pairs: Item[] }
  /** put the letters (or the words of a phrase / of a verse — `verse`; the syllables of a word — `syl`) in order; `tiles` — shuffled, with one or two extra */
  | { t: 'build'; item: Item; words: boolean; answer: string[]; tiles: string[]; verse?: Verse; word?: Item; syl?: boolean }
  /** one letter of the word hidden — pick it */
  | { t: 'gap'; item: Item; at: number; parts: string[]; options: string[] }
  /** adults: the root of the word */
  | { t: 'root'; item: Item; options: string[] }
  /**
   * «Найди в стихе»: tap the word of the lesson in a real verse, in the form it stands there (owner, 28.11.2026: the card shows
   * לָבוֹא, the verse — יָבֹאוּ); «Формы» — a word with this prefix. `right` — the words that count.
   */
  | { t: 'find'; item: Item; verse: Verse; right: number[]; prefix?: boolean; warm?: boolean }
  /** «Формы»: a real form with a prefix — what the prefix means */
  | { t: 'prefix'; item: Item; form: PForm; options: Item[] }
  /** «Формы»: a real form with a prefix — which word is it without the prefix */
  | { t: 'base'; item: Item; form: PForm; options: PForm[] }
  /**
   * «Вспомните сами»: the Hebrew alone, no options — recall the meaning, show it, say honestly «Помню» / «Не помню» (owner,
   * 30.11.2026: choosing one of four is recognition, guessed one time in four; a word is known when it is recalled)
   */
  | { t: 'recall'; item: Item; warm?: boolean };

/** the letters of a word with their vowel points: «בְּרֵאשִׁית» → בְּ רֵ א שִׁ י ת */
export const clusters = (he: string) => he.match(/[\u05D0-\u05EA][\u0591-\u05C7]*/g) ?? [];
/** a word whose letters can be tiles: one word, only letters and points (no Names with ׳ or -, no maqaf) */
const tileable = (he: string) => /^[\u05D0-\u05EA\u0591-\u05BD\u05BF-\u05C7]+$/.test(he) && clusters(he).length >= 2 && clusters(he).length <= 8;
const phrase = (he: string) => he.split(' ').filter(Boolean);

const label = (x: Item, ask: Ask) => (ask === 'tr' ? core(x.tr) : ask === 'he' || ask === 'look' || ask === 'hear' ? core(x.he) : ask === 'value' ? String(x.value) : core(x.sound ?? ''));

/** Similar-looking Hebrew words: rank by shared letter pairs, then shared letters. */
function visualSimilarity(a: string, b: string): number {
  const letters = (x: string) => [...core(x).replace(/[^א-ת]/g, '')];
  const x = letters(a), y = letters(b);
  const pairs = (xs: string[]) => new Set(xs.slice(0, -1).map((c, i) => c + xs[i + 1]));
  const xp = pairs(x), yp = pairs(y);
  const commonPairs = [...xp].filter((p) => yp.has(p)).length;
  const commonLetters = [...new Set(x)].filter((c) => y.includes(c)).length;
  return commonPairs * 3 + commonLetters;
}

function pick(item: Item, unit: Unit, ask: Ask): Exercise | null {
  // a word of grammar: its «translation» is a note — not a question of meaning, nor an option of one
  if (item.fn && (ask === 'tr' || ask === 'he')) return null;
  const lbl = label(item, ask);
  const others: Item[] = [];
  // for a letter — the letters that look alike first: the exercise teaches the difference
  const near = unit.track === 'abc' ? (LOOKALIKES.find((g) => g.includes(item.key)) ?? []).map((c) => unit.pool.find((x) => x.key === c)).filter((x): x is Item => !!x) : [];
  const candidates = ask === 'look'
    ? shuffle(unit.pool).filter((w) => w.key !== item.key && label(w, ask) !== lbl).sort((a, b) => visualSimilarity(item.he, b.he) - visualSimilarity(item.he, a.he))
    : [...shuffle(near), ...shuffle(unit.items), ...shuffle(unit.pool)];
  for (const w of candidates) {
    if (others.length === 3) break;
    if (w.key === item.key || w.fn || label(w, ask) === lbl || others.some((o) => o.key === w.key || label(o, ask) === label(w, ask))) continue;
    if (unit.track === 'words' && (alike(w, item) || others.some((o) => alike(o, w)))) continue;
    // reading: two options read the same (תָ and טָ — «та») would both be right
    if (unit.track === 'read' && (core(w.tr) === core(item.tr) || others.some((o) => core(o.tr) === core(w.tr)))) continue;
    others.push(w);
  }
  return others.length === 3 ? { t: 'pick', item, ask, options: shuffle([item, ...others]) } : null;
}

function match(unit: Unit): Exercise | null {
  const pairs: Item[] = [];
  for (const w of shuffle(unit.items)) {
    if (pairs.length === 5) break;
    if (w.fn) continue;
    if (!pairs.some((p) => (unit.track === 'words' ? alike(p, w) : core(p.tr) === core(w.tr)))) pairs.push(w);
  }
  return pairs.length >= 3 ? { t: 'match', pairs } : null;
}

function build(item: Item, unit: Unit): Exercise | null {
  if (unit.track === 'read') {
    // «Соберите слово из слогов»: the syllables of the word and two of the other words
    const answer = syllables(item.he);
    if (answer.length < 2) return null;
    const extra = [...new Set(shuffle(unit.pool.flatMap((w) => syllables(w.he))).filter((x) => !answer.includes(x)))].slice(0, 2);
    return { t: 'build', item, words: false, answer, tiles: shuffle([...answer, ...extra]), syl: true };
  }
  const words = phrase(item.he);
  if (words.length >= 2 && words.length <= 6) {
    const extra = shuffle(unit.pool.flatMap((w) => phrase(w.he)).filter((x) => !words.includes(x))).slice(0, words.length > 3 ? 1 : 2);
    return { t: 'build', item, words: true, answer: words, tiles: shuffle([...words, ...new Set(extra)]) };
  }
  if (!tileable(item.he)) return null;
  const answer = clusters(item.he);
  const bases = new Set(answer.map((c) => c[0]));
  const extra = [...new Set(shuffle(unit.pool.flatMap((w) => clusters(w.he))).filter((c) => !bases.has(c[0])))].slice(0, 2);
  return { t: 'build', item, words: false, answer, tiles: shuffle([...answer, ...extra]) };
}

/** a letter that looks like `c` (or any other), keeping c's vowel points */
function gap(item: Item): Exercise | null {
  if (!tileable(item.he)) return null;
  const parts = clusters(item.he);
  const at = Math.floor(Math.random() * parts.length);
  const c = parts[at][0];
  const marks = parts[at].slice(1);
  const pool = FINALS[c] ? FINAL_FORMS : ALEPH_BET;
  const near = (LOOKALIKES.find((g) => g.includes(c)) ?? []).filter((x) => x !== c && pool.includes(x));
  const others = [...new Set([...shuffle(near), ...shuffle(pool.filter((x) => x !== c))])].slice(0, 3);
  return { t: 'gap', item, at, parts, options: shuffle([parts[at], ...others.map((x) => x + marks)]) };
}

function root(item: Item, unit: Unit): Exercise | null {
  if (!item.root) return null;
  const roots = shuffle([...new Set(unit.pool.map((w) => w.root).filter((r): r is string => !!r && r !== item.root))]).slice(0, 3);
  return roots.length === 3 ? { t: 'root', item, options: shuffle([item.root, ...roots]) } : null;
}

/** a Hebrew word without its vowel points and cantillation, for comparing forms */
const letters = (x: string) => x.replace(/[\u0591-\u05C7]/g, '');

/** a Name of the Al-mighty (full or as the project writes it): a verse with one is not a game board */
const isName = (w: string) => /יהוה|יהו?ה|ה׳|[׳]|^[ובלכמה]*א-?ל(ה|ק)(ים|י|ינו|יך|יכם|יהם)?$|צב-?אות/.test(letters(w));

/** «Найди в стихе»: the word of the lesson in its example verse — only where it stands in another form than the card shows */
function find(item: Item, always = false): Exercise | null {
  const v = item.verse;
  if (!v || v.at == null || v.at < 0 || v.words.length < 3 || v.words.length > VERSE_FIND_MAX || v.words.some(isName)) return null;
  if (!always && letters(item.he) === letters(v.form ?? v.words[v.at])) return null;
  const tile = letters(v.words[v.at]);
  const right = v.words.map((w, i) => (letters(w) === tile ? i : -1)).filter((i) => i >= 0);
  return { t: 'find', item, verse: v, right };
}

/** «Формы»: a verse with a word that carries this prefix — tap it */
function findPrefix(item: Item, unit: Unit): Exercise | null {
  const vs = shuffle((unit.verses ?? []).filter((v) => carriers(v as PVerse, item).length));
  const v = vs[0] as PVerse | undefined;
  if (!v?.codes) return null;
  // the other forms of the unit must not be the only answer: a verse where the right words are not all the words
  const right = carriers(v, item);
  return right.length < v.words.length ? { t: 'find', item, verse: v, right, prefix: true } : null;
}

const formOf = (item: Item) => (item.forms?.length ? shuffle(item.forms)[0] : undefined);

/** «Формы»: what the prefix of this form means — four prefixes of the step */
function prefixEx(item: Item, unit: Unit): Exercise | null {
  const form = formOf(item);
  if (!form) return null;
  const others = shuffle(unit.pool.filter((x) => x.key !== item.key && core(x.tr) !== core(item.tr))).slice(0, 3);
  return others.length === 3 ? { t: 'prefix', item, form, options: shuffle([item, ...others]) } : null;
}

/** «Формы»: which word is this form without its prefix — four bases (other words, or the same base with another prefix taken off) */
function baseEx(item: Item, unit: Unit): Exercise | null {
  const form = formOf(item);
  if (!form) return null;
  const bases = new Map<string, PForm>();
  for (const it of shuffle(unit.pool)) for (const f of shuffle(it.forms ?? [])) if (f.n !== form.n && !bases.has(f.n)) bases.set(f.n, f);
  const others = [...bases.values()].filter((f) => !alike({ tr: f.tr, he: f.base }, { tr: form.tr, he: form.base })).slice(0, 3);
  return others.length === 3 ? { t: 'base', item, form, options: shuffle([form, ...others]) } : null;
}

/** «Формы»: the lesson — each prefix shown, its meaning in a real form, the word without it, a verse; then the pairs */
function formsDrill(unit: Unit, level: number): Exercise[] {
  // «Предлоги с окончаниями»: whole little words — what it means, which it is, recalled, the pairs
  if (unit.items.some(isPrep)) return prepDrill(unit, level);
  const out: (Exercise | null)[] = [];
  if (level <= 1) {
    unit.items.forEach((it) => out.push({ t: 'intro', item: it }, prefixEx(it, unit) ?? pick(it, unit, 'tr'), baseEx(it, unit)));
    out.push(match(unit));
    for (const it of shuffle(unit.items).slice(0, 2)) out.push(findPrefix(it, unit));
    return out.filter((x): x is Exercise => !!x);
  }
  const kinds: ((it: Item) => Exercise | null)[] = [(it) => prefixEx(it, unit), (it) => baseEx(it, unit), (it) => findPrefix(it, unit), (it) => pick(it, unit, 'he')];
  let k = level >= 3 ? 1 : 0;
  for (const it of shuffle(unit.items)) out.push(kinds[k++ % kinds.length](it) ?? pick(it, unit, 'tr'));
  // a unit of three prefixes (מ כ ש) — round again until the lesson is long enough
  for (let round = 0; round < 3 && out.length < 10; round++)
    for (const it of shuffle(unit.items)) {
      if (out.length >= 10) break;
      out.push(kinds[k++ % kinds.length](it) ?? pick(it, unit, 'tr'));
    }
  const ex = out.filter((x): x is Exercise => !!x);
  const m = match(unit);
  if (m) ex.splice(Math.floor(ex.length / 2), 0, m);
  return ex;
}

/** «Вспомните сами» — for words and letters (a letter: its name) */
function recall(item: Item, unit: Unit): Exercise | null {
  // a word of grammar — found in its verse instead
  if (item.fn) return find(item, true);
  return unit.track === 'words' || unit.track === 'abc' || isPrep(item) ? { t: 'recall', item } : null;
}

function prepDrill(unit: Unit, level: number): Exercise[] {
  const out: (Exercise | null)[] = [];
  if (level <= 1) {
    unit.items.forEach((it, i) => {
      out.push({ t: 'intro', item: it }, pick(it, unit, 'tr'));
      if (i === 2) out.push(match(unit));
    });
    out.push(match(unit));
    return out.filter((x): x is Exercise => !!x);
  }
  const kinds: ((it: Item) => Exercise | null)[] = [(it) => recall(it, unit), (it) => pick(it, unit, 'he'), (it) => pick(it, unit, 'tr'), (it) => recall(it, unit)];
  let k = level >= 3 ? 1 : 0;
  for (const it of shuffle(unit.items)) out.push(kinds[k++ % kinds.length](it));
  for (const it of shuffle(unit.items)) {
    if (out.length >= 10) break;
    out.push(kinds[k++ % kinds.length](it));
  }
  const ex = out.filter((x): x is Exercise => !!x);
  const m = match(unit);
  if (m) ex.splice(Math.floor(ex.length / 2), 0, m);
  return ex;
}

/** the next lesson of a unit: the new items (`size`, in the order of the unit) or none — then a review */
export function nextPart(unit: Unit, s: CourseStore, known: Known): Item[] {
  const left = newItems(unit, s, known);
  // no lesson of one or two: a short remainder joins this one
  return left.slice(0, left.length <= unit.size + 2 ? left.length : unit.size);
}

/**
 * A lesson of a unit. With `part` — the new items: each one introduced and asked, the pairs, and two questions on the
 * items met before. Without — «Повторение»: 6 items of the whole unit mixed with every kind of exercise (`hard` — the
 * second one, and a finished unit played again).
 */
export function makeLesson(unit: Unit, part: Item[] | null, hard = false, warm: Item[] = []): Exercise[] {
  return [...warmUp(unit, warm), ...lessonBody(unit, part, hard)];
}
function lessonBody(unit: Unit, part: Item[] | null, hard: boolean): Exercise[] {
  if (part?.length) {
    const ex = drill({ ...unit, items: part }, 1);
    // one verse with a new word — unless the lesson is already long (a short remainder joined it)
    const before = shuffle(unit.items.filter((it) => !part.includes(it))).slice(0, 2);
    before.forEach((it, i) => {
      const x = ex.length < 20 ? pick(it, unit, i ? 'he' : 'tr') : null;
      if (x) ex.splice(ex.length - 1, 0, x);
    });
    return ex;
  }
  // the review: the weakest and the longest not seen of the unit first (`focus`), then the rest
  const items = (unit.focus?.length ? [...unit.focus, ...shuffle(unit.items.filter((x) => !unit.focus!.includes(x)))] : shuffle(unit.items)).slice(0, 6);
  return drill({ ...unit, items }, hard ? 3 : 2);
}

/**
 * «Повторим»: before the lesson — questions on letters / words of the earlier lessons and units (spaced and mixed
 * retrieval): the ones missed before and the ones not seen the longest (`dueItems`); the translation, then the Hebrew.
 */
function warmUp(unit: Unit, warm: Item[]): Exercise[] {
  const pool = [...unit.pool, ...warm.filter((w) => !unit.pool.some((p) => p.key === w.key))];
  // words met before: recalled without options every other time — the old words are the ones to be retrieved, not recognised
  // a word of grammar (אֵת) — found in its verse
  return warm
    .map((it, k) => (it.fn ? find(it, true) : k % 2 && unit.track === 'words' ? recall(it, unit) : pick(it, { ...unit, items: [], pool }, 'tr')))
    .filter((x): x is Exercise & { t: 'pick' | 'recall' | 'find' } => !!x)
    .map((x) => ({ ...x, warm: true }));
}

/**
 * «Что прозвучало?» — where the device has a Hebrew voice (src/core/heSpeech.ts): the words, every «find it among similar-looking
 * words» but one turns into hearing it among them (the same options: similar letters are similar sounds too). A Name — never.
 */
export function withHearing(exs: Exercise[], unit: Unit): Exercise[] {
  if (unit.track !== 'words') return exs;
  let k = 0;
  return exs.map((e) => (e.t === 'pick' && e.ask === 'look' && !e.options.some((o) => isDivineName(o.he)) && k++ % 2 === 0 ? { ...e, ask: 'hear' as const } : e));
}

/** «Экзамен» за юнит: сразу весь юнит, чтобы открыть следующий — до `EXAM_ITEMS` его букв / слов вперемешку, трудные задания и пары. */
export const EXAM_ITEMS = 14;
/** ошибок можно сделать не больше (пары не считаются) */
export const EXAM_LIVES = 3;
export const XP_EXAM = 20;
export function makeExam(unit: Unit, fresh: Item[] = []): Exercise[] {
  // the words not met yet first: the exam is there to skip what the player already knows
  const isNew = new Set(fresh.map((x) => x.key));
  const items = [...shuffle(unit.items.filter((x) => isNew.has(x.key))), ...shuffle(unit.items.filter((x) => !isNew.has(x.key)))].slice(0, EXAM_ITEMS);
  return drill({ ...unit, items }, 3);
}
/** the letters / words an exercise asks about (the exam counts only these) */
export function itemsOf(exs: Exercise[]): Item[] {
  const out = new Map<string, Item>();
  for (const e of exs) {
    if (e.t === 'match') e.pairs.forEach((x) => out.set(x.key, x));
    else if (e.t === 'build' && e.verse) { if (e.word) out.set(e.word.key, e.word); }
    else if (e.t !== 'intro') out.set(e.item.key, e.item);
  }
  return [...out.values()];
}

/** the exercises over `unit.items`: level 1 — introduce and ask each, the pairs; 2 and 3 — every kind mixed (3 — harder) */
function drill(unit: Unit, level: number): Exercise[] {
  if (unit.track === 'forms') return formsDrill(unit, level);
  const items = unit.items;
  const out: (Exercise | null)[] = [];
  const abc = unit.track === 'abc' || unit.track === 'read';
  // reading: the vowel points (nk), the syllables (sy), the words read by syllables (rw)
  const kind = unit.track === 'read' ? unit.items[0]?.key.slice(0, 2) : '';
  if (level <= 1) {
    items.forEach((it, i) => {
      out.push({ t: 'intro', item: it }, it.fn ? find(it, true) : pick(it, unit, 'tr'));
      // the card shows the dictionary form, the verse — the word as it stands there: find it (owner, 28.11.2026)
      if (!abc) out.push(find(it));
      if ((kind === 'rw' || kind === 'rl') && i % 2) out.push(build(it, unit));
      if (i === 2) out.push(match(unit));
      // One gentle word-recognition question replaces the former verse-order puzzle.
      if (!abc && i === items.length - 1) out.push(pick(it, unit, 'look'));
    });
    out.push(abc ? pick(items[items.length - 1], unit, 'he') : match(unit));
    return out.filter((x): x is Exercise => !!x);
  }
  const hard = level >= 3;
  const kinds: ((it: Item) => Exercise | null)[] =
    kind === 'nk'
      ? [(it) => pick(it, unit, 'tr'), (it) => pick(it, unit, 'he'), (it) => pick(it, unit, 'sound')]
      : kind === 'sy'
        ? [(it) => pick(it, unit, 'tr'), (it) => pick(it, unit, 'he')]
        : kind === 'rw' || kind === 'rl'
          ? [(it) => pick(it, unit, 'tr'), (it) => build(it, unit), (it) => pick(it, unit, 'he')]
          : abc
    ? [(it) => pick(it, unit, 'tr'), (it) => pick(it, unit, 'he'), (it) => recall(it, unit), (it) => pick(it, unit, 'value'), (it) => pick(it, unit, 'sound')]
    : [
        // in the reviews and the exam a third of the questions — recalled without options (production, not recognition)
        (it) => recall(it, unit),
        (it) => pick(it, unit, 'he'),
        (it) => build(it, unit),
        (it) => recall(it, unit),
        (it) => (hard ? gap(it) ?? root(it, unit) : pick(it, unit, 'tr')),
        (it) => find(it, true) ?? pick(it, unit, 'look'),
        (it) => recall(it, unit),
        (it) => (hard ? root(it, unit) ?? pick(it, unit, 'he') : pick(it, unit, 'tr')),
        (it) => pick(it, unit, 'look'),
      ];
  let k = hard ? 1 : 0;
  for (const it of shuffle(items)) out.push(kinds[k++ % kinds.length](it) ?? pick(it, unit, 'tr'));
  // up to 12: the items again with another kind of exercise; the pairs in the middle and at the end
  for (const it of shuffle(items)) {
    if (out.length >= (abc ? 10 : 11)) break;
    out.push(kinds[k++ % kinds.length](it) ?? pick(it, unit, hard ? 'he' : 'tr'));
  }
  const ex = out.filter((x): x is Exercise => !!x);
  const m = match(unit);
  if (m) ex.splice(Math.floor(ex.length / 2), 0, m);
  return ex;
}

/** the longest run of words in the same order (not necessarily side by side) */
function lcs(a: string[], b: string[]): number {
  let row = new Array(b.length + 1).fill(0);
  for (const x of a) {
    const next = [0];
    for (let j = 0; j < b.length; j++) next.push(x === b[j] ? row[j] + 1 : Math.max(row[j + 1], next[j]));
    row = next;
  }
  return row[b.length];
}
/** «Составьте стих»: the order of the words is hard to get exactly — all the words of the verse and none else, and at least
 * half of them in the right order (`lcs`), also count (the right verse is then shown) */
export const VERSE_ORDER = 0.5;
export function nearlyRight(ex: Exercise, answer: string[] | string): boolean {
  if (ex.t !== 'build' || !ex.verse || !Array.isArray(answer) || answer.length !== ex.answer.length) return false;
  if (answer.join(' ') === ex.answer.join(' ')) return false;
  if ([...answer].sort().join(' ') !== [...ex.answer].sort().join(' ')) return false;
  return lcs(answer, ex.answer) >= ex.answer.length * VERSE_ORDER;
}

/** the answer of an exercise is right (a verse — also `nearlyRight`) */
export function isRight(ex: Exercise, answer: string[] | string): boolean {
  switch (ex.t) {
    case 'intro':
    case 'match':
      return true;
    case 'pick':
      return answer === ex.item.key;
    case 'build':
      // a phrase: the same words; a word: the same letters (a letter twice — either tile)
      return (Array.isArray(answer) && answer.join(' ') === ex.answer.join(' ')) || nearlyRight(ex, answer);
    case 'gap':
      return answer === ex.parts[ex.at];
    case 'root':
      return answer === ex.item.root;
    case 'find':
      return typeof answer === 'string' && ex.right.includes(Number(answer));
    case 'prefix':
      return answer === ex.item.key;
    case 'base':
      return answer === ex.form.n;
    case 'recall':
      return answer === 'yes';
  }
}

// ——— the store ———

export { LASHON_KEY, readCourse, type CourseStore } from './lashonStore';

export { dayNo, WEAK_MAX } from './lashonStore';
/** warm-up questions before a lesson: at least, and at most when that many are due */
export const WARM = 2;
export const WARM_MAX = 5;
/** a word answered right at once though last met at least this many days ago — «remembered for long»: `KEPT_XP` points each */
export const KEPT_DAYS = 7;
export const KEPT_XP = 2;
export const KEPT_MAX = 5;
/** a word answered right comes back in a warm-up not earlier than after this many days (spacing) */
export const SPACING = 2;
/** the «Трудные» lesson: not more than this many items */
export const WEAK_LESSON = 8;
/** the «Трудные» lessons — not a unit: no reviews counted */
export const WEAK_ID = 'weak';

/**
 * The items to bring back (spaced, mixed retrieval): met in the course, not in `except`; the missed ones first (more
 * misses — sooner), then those answered right longest ago (at least `SPACING` days); `n` of them.
 */
export function dueItems(items: Item[], s: CourseStore, n: number, except: Item[] = [], today = dayNo()): Item[] {
  const skip = new Set(except.map((x) => x.key));
  const seen = new Set<string>();
  return items
    .filter((it) => s.s[it.key] && !skip.has(it.key) && !seen.has(it.key) && (seen.add(it.key), true))
    .map((it) => ({ it, w: Number(s.w[it.key]) || 0, age: today - (Number(s.s[it.key]) || 0) }))
    .filter((x) => x.w > 0 || x.age >= SPACING)
    .sort((a, b) => b.w - a.w || b.age - a.age)
    .slice(0, n)
    .map((x) => x.it);
}
/** «Трудные»: the items missed lately, the most missed first */
export const weakItems = (items: Item[], s: CourseStore) =>
  items.filter((it, i) => (Number(s.w[it.key]) || 0) > 0 && items.findIndex((x) => x.key === it.key) === i).sort((a, b) => (Number(s.w[b.key]) || 0) - (Number(s.w[a.key]) || 0));
/** a lesson of the hard items of a track (`pool` — all its items, for the wrong options) */
export const weakUnit = (track: Track, items: Item[], pool: Item[]): Unit => ({ id: `${WEAK_ID}-${track}`, track, n: 0, items: items.slice(0, WEAK_LESSON), size: WEAK_LESSON, pool });
/** the items of a unit not met yet — neither in the course nor outside it */
export const newItems = (u: Unit, s: CourseStore, known: Known) => u.items.filter((it) => !s.s[it.key] && !known(it.key));
/** the unit's own entry of a progress map (reviews `r`, exam `x`): by `rk` — any `tk:` key whose word is in the unit */
function unitValue(map: Record<string, number>, u: Unit): number {
  if (!u.rk) return Number(map[u.id]) || 0;
  const keys = new Set(u.items.map((x) => `tk:${x.key}`));
  return Object.entries(map).reduce((m, [k, v]) => (keys.has(k) ? Math.max(m, Number(v) || 0) : m), 0);
}
const rkOf = (u: Unit) => u.rk ?? u.id;
export const reviewsOf = (s: CourseStore, u: Unit) => Math.min(REVIEWS, unitValue(s.r, u));
export const examPassed = (s: CourseStore, u: Unit) => unitValue(s.x ?? {}, u) > 0;
/**
 * The old keys of the levels (`t-12`) → their `rk`, once: the reviews done stay with the level shown now under that number.
 * Returns true when the store changed.
 */
export function migrateUnitKeys(units: Unit[], s: CourseStore): boolean {
  let changed = false;
  for (const map of [s.r, s.x ?? {}])
    for (const k of Object.keys(map)) {
      const u = /^t-\d+$/.test(k) && units.find((x) => x.id === k && x.rk);
      if (!u) continue;
      map[u.rk!] = Math.max(Number(map[u.rk!]) || 0, Number(map[k]) || 0);
      delete map[k];
      changed = true;
    }
  return changed;
}
/** progress of a unit, 0–1: the items met (most of it) and the reviews */
export const progressOf = (u: Unit, s: CourseStore, known: Known) =>
  (0.8 * (u.items.length - newItems(u, s, known).length)) / u.items.length + (0.2 * reviewsOf(s, u)) / REVIEWS;
export const isDone = (u: Unit, s: CourseStore, known: Known) => !newItems(u, s, known).length && reviewsOf(s, u) >= REVIEWS;
export const xpToday = (s: CourseStore) => Number(s.xp[localToday()]) || 0;
export const xpTotal = (s: CourseStore) => Object.values(s.xp).reduce((a, n) => a + (Number(n) || 0), 0);

/** the first answers of a lesson: item key → right (a «Найдите пары» and a verse without a word of the lesson — not counted) */
export type { Answers } from './lashonStore';

/** A lesson finished: its new items are met (or the unit has one more review), the answers remembered, today — the points. */
/**
 * A lesson finished. A new letter / word is «met» only when it was answered right at least once in the lesson (`right` — also
 * on the second try at the end): one shown and missed every time stays new and is introduced again (owner, 30.11.2026: the
 * next level opened after a lesson finished with every answer wrong).
 */
export function finishLesson(unit: Unit, part: Item[] | null, xp: number, answers: Answers = {}, right: Set<string> = new Set(Object.keys(answers).filter((k) => answers[k]))) {
  const s = readCourse();
  const before = new Set(Object.keys(s.s));
  if (part?.length) for (const it of part) if (right.has(it.key)) s.s[it.key] = Math.max(Number(s.s[it.key]) || 0, 1);
  if (!part?.length && !unit.id.startsWith(WEAK_ID)) s.r[rkOf(unit)] = Math.min(REVIEWS, reviewsOf(s, unit) + 1);
  remember(s, answers);
  for (const it of part ?? []) if (!right.has(it.key) && !before.has(it.key)) delete s.s[it.key];
  save(s, xp);
  // a lesson with new letters / words — once
  if (part?.length) earn('answer', `ln:${unit.id}:${part[0].key}`);
}

/**
 * «Экзамен» сдан: следующий юнит открыт, повторения юнита — пройдены; «встречены» — только буквы / слова, на которые в экзамене
 * ответили верно (owner, 30.11.2026: экзамен из 14 слов засчитывал все 50 — непроверенные остаются новыми и придут в уроках).
 */
export function passExam(unit: Unit, answers: Answers = {}) {
  const s = readCourse();
  const before = new Set(Object.keys(s.s));
  s.r[rkOf(unit)] = REVIEWS;
  (s.x ??= {})[rkOf(unit)] = 1;
  remember(s, answers);
  for (const [k, ok] of Object.entries(answers)) if (!ok && !before.has(k)) delete s.s[k];
  save(s, XP_EXAM);
  earn('answer', `lx:${unit.id}`);
}

function save(s: CourseStore, xp: number) {
  const d = localToday();
  s.xp[d] = (Number(s.xp[d]) || 0) + xp;
  writeCourse(s);
  markStudied();
}

export function useCourse(): CourseStore {
  const [s, set] = useState(readCourse);
  useEffect(() => {
    const on = () => set(readCourse());
    window.addEventListener(EVENT, on);
    window.addEventListener('storage', on);
    return () => {
      window.removeEventListener(EVENT, on);
      window.removeEventListener('storage', on);
    };
  }, []);
  return s;
}

/** a unit is open when it's the first of its track (or of its stage) or the one before it (same track) has no new items left */
export function isOpen(units: Unit[], i: number, s: CourseStore, known: Known) {
  const prev = units[i - 1];
  return !prev || prev.track !== units[i].track || prev.stage !== units[i].stage || !newItems(prev, s, known).length || examPassed(s, prev);
}

/** the unit to go on with: the first open one of the track not finished */
export const nextUnit = (units: Unit[], s: CourseStore, known: Known) => units.find((u, i) => isOpen(units, i, s, known) && !isDone(u, s, known));
