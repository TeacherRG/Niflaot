/**
 * «Святой язык — уроки» (`#/lashon`, LashonPage.tsx): курс иврита по шагам, как в Duolingo. Путь из юнитов: «Буквы» —
 * два юнита (א–כ; ל–ת и конечные), потом слова — детям юнит на главу Торы (слова её уроков, src/core/torahWords.ts),
 * взрослым — уровень из 50 слов Танаха по частоте, как в «Моих словах» (src/core/words.ts, только переведённые).
 * Уроки юнита: сначала с новым (по 5–6 букв / слов: знакомство → выбрать перевод, пары, два вопроса по прошлым урокам) —
 * только с теми, что ещё не встречались: ни в курсе, ни в «Моих словах» (взрослые: слово в колоде, `inDeck`), ни в «Словах
 * Торы» (дети: у слова есть запись игры) — `known` на странице; знакомые слова идут в повторения и экзамен.
 * потом два «Повторения» вперемешку: перевод, наоборот, пары, собери из букв, порядок слов фразы, пропущенная буква,
 * звучание буквы (без гематрии — владелец, 30.11.2026), у взрослых во втором — корень. Урок — 10–15 заданий; ошибку задание повторяется в конце (один раз).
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
import type { Locale } from '../i18n/config';
import type { TorahWord } from './torahWords';
import { headOf, notInTanakh, type Dict, type Example } from './words';
import type { Lesson } from '../lessons/types';
import { BOOKS } from './tanakhCycle';
import { VALUES } from './gematria';
import { WORD_GROUPS } from './wordGroups';
import { FAMILIES_PER_UNIT, ROOT_FAMILIES } from './rootFamilies';
import { ALEPH_BET, FINAL_FORMS, FINALS, LOOKALIKES, letterName, letterSound } from './letterNames';
import { markStudied } from './habit';
import { earn } from './coins';
import { localToday } from './tanakh';
import { letterSyllable, syllables, TRANSLIT_WORDS, wordTranslit } from './lashonRead';
import { carriers, type PForm, type PVerse } from './lashonForms';
import { LASHON_EVENT as EVENT, MASTERED, dayNo, readCourse, remember, writeCourse, type Answers, type CourseStore } from './lashonStore';
import { readForm } from './names';

/** Одно, что учим: буква или слово (фраза). */
export interface Item {
  key: string;
  he: string;
  /** что произносит голос, если не само `he` (слова Торы детей: без огласовок — записи прежние; src/core/heSpeech.ts) */
  say?: string;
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
  /** «Семья корня»: другие слова того же корня (иврит и перевод) и настоящие формы глагола — [форма, код VERBS] */
  family?: { he: string; tr: string }[];
  verbs?: [string, string][];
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
        // the verse has its vowel points (owner, 22.12.2026: «все стихи Торы должны быть огласованы»): the word that is read,
        // not the written one before it; words joined by a maqaf — one tile, but each is a word of the verse's length
        const words = readForm(he).replace(/[׃׀]/g, ' ').split(/\s+/).filter(Boolean);
        const tr = (s.tr[k] ?? '').replace(/<[^>]+>/g, '').trim();
        const count = words.join(' ').split(/[\s־]+/).length;
        if (count < VERSE_MIN || count > VERSE_MAX_KIDS || !tr) return;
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
  /**
   * уже показанное ученику (карточки этого урока и всё встреченное раньше): неверные варианты ответа — только отсюда
   * (замечание методиста, владелец, 30.11.2026: «незнакомые буквы и слова в вариантах — лишняя нагрузка»); нет — из всего юнита
   */
  seen?: Set<string>;
  /** «Повторение»: эти — первыми (трудные и давно не встречавшиеся, `dueItems`) */
  focus?: Item[];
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
const letterItem = (c: string, locale: Locale): Item => {
  const syl = letterSyllable(c, locale);
  return { key: c, he: c, tr: letterName(c, locale), value: VALUES[c], sound: letterSound(c, locale), ...(syl ? { examples: syl } : {}) };
};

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
  const items = words.map((w): Item & { parsha: string } => ({ key: w.key, he: w.he, say: w.say, tr: w.tr, translit: w.translit, img: w.img, parsha: w.parsha }));
  return [...new Set(items.map((w) => w.parsha))].map((p, i) => {
    const ws = items.filter((w) => w.parsha === p);
    // the word of the lesson and the verse are compared by letters (a single word of a card has the dot of its first
    // letter back, the verse may not); a word joined to another by a maqaf stands in their common tile (`form` — the
    // word itself, as the verse has it)
    const place = (it: Item, v: Verse) => {
      const want = it.he.split(' ').map(letters);
      const flat = v.words.flatMap((w, tile) => w.split('־').filter(Boolean).map((part) => ({ tile, part })));
      for (let k = 0; k + want.length <= flat.length; k++) if (want.every((w, n) => letters(flat[k + n].part) === w)) return flat.slice(k, k + want.length);
      return null;
    };
    for (const v of verses.get(p) ?? []) {
      const it = [...ws].sort((a, b) => letters(b.he).length - letters(a.he).length).find((x) => !x.verse && place(x, v));
      const at = it && place(it, v);
      // a phrase of several words has no tile of its own (`at` −1), as before
      if (it && at) it.verse = at.length === 1 ? { ...v, at: at[0].tile, form: at[0].part } : { ...v, at: -1 };
    }
    const all = verses.get(p) ?? [];
    return { id: `tw-${p}`, track: 'words', n: i + 1, parsha: p, items: ws, size: 6, pool: [...ws, ...items], verses: all };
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
  const items = ordered
    .filter((w) => dict.tr[w.id])
    .map((w, i): Item => {
      const he = headOf(w);
      return {
        key: w.id, he, tr: dict.tr[w.id], root: w.root, verse: verse(w.id),
        translit: locale && i < TRANSLIT_WORDS ? wordTranslit(he, locale) : undefined,
        ...(notInTanakh(w) ? { noTanakh: true } : {}),
      };
    });
  const aram = new Set(dict.words.filter((w) => w.aram).map((w) => w.id));
  const hebrew = items.filter((it) => !aram.has(it.key));
  const out: Unit[] = [];
  const push = (level: Item[], stage: number) =>
    out.push({ id: `t-${out.length + 1}`, track: 'words', n: out.length + 1, items: level, size: TANAKH_UNIT, stage, pool: [] });
  for (let g = 0; g * TANAKH_GROUP < hebrew.length; g++) {
    const at = g * TANAKH_GROUP;
    push(hebrew.slice(at, at + TANAKH_GROUP), at < TANAKH_COMMON ? 1 : at < TANAKH_RARER ? 2 : at < TANAKH_RARE ? 3 : at < TANAKH_VERY_RARE ? 4 : 5);
  }
  const arams = items.filter((it) => aram.has(it.key));
  for (let g = 0; g * TANAKH_GROUP < arams.length; g++) push(arams.slice(g * TANAKH_GROUP, (g + 1) * TANAKH_GROUP), TANAKH_ARAM_STAGE);
  // варианты ответов — из своего уровня и всех прошлых (+ следующий)
  // Hebrew levels draw only on Hebrew words, the Aramaic ones — on Aramaic (владелец, 16.12.2026: «не путать арамейский с ивритом»)
  out.forEach((u) => {
    const own = u.stage === TANAKH_ARAM_STAGE ? arams : hebrew;
    const g = Math.floor(own.indexOf(u.items[0]) / TANAKH_GROUP);
    u.pool = [...u.items, ...own.slice(0, (g + 2) * TANAKH_GROUP)];
  });
  return out;
}

/**
 * «Слова по темам» (владелец, 01.12.2026: «смысловые группы слов — семья, Храм, время…»): те же слова Танаха, собранные по
 * смыслу; ключи — номера слов, поэтому прогресс общий с уровнями по частоте. Каждая тема — свой юнит (`stage` 100+: открыт сразу).
 */
export { WORD_GROUPS };
/** the topic units: the words of a topic in the order above; the wrong options — the topic and the other topics */
export function groupUnits(dict: Dict, verse: (id: string) => Verse | undefined = () => undefined, locale?: Locale): Unit[] {
  const byId = new Map(dict.words.map((w, i) => [w.id, { w, i }]));
  const all: Item[] = [];
  const units = WORD_GROUPS.map((g, k): Unit => {
    const items = g.ids
      .map((id) => byId.get(id))
      .filter((x): x is NonNullable<typeof x> => !!x && !!dict.tr[x.w.id])
      .map(({ w, i }): Item => {
        const he = headOf(w);
        return {
          key: w.id, he, tr: dict.tr[w.id], root: w.root, verse: verse(w.id),
          translit: locale && i < TRANSLIT_WORDS ? wordTranslit(he, locale) : undefined,
          ...(notInTanakh(w) ? { noTanakh: true } : {}),
        };
      });
    all.push(...items);
    return { id: `gr-${g.id}`, track: 'words', n: k + 1, items, size: 5, stage: 100 + k, pool: [] };
  });
  units.forEach((u) => (u.pool = [...u.items, ...all.filter((x) => !u.items.includes(x))]));
  return units.filter((u) => u.items.length >= 6);
}

/** the key of a «Семья корня» word in the course store: `rf:<номер>` — the stage teaches the family even when the word is known */
export const RF = 'rf:';
/** the number of the word in «Мои слова» */
export const deckId = (key: string) => (key.startsWith(RF) ? key.slice(RF.length) : key);
/** the last stage of the adults' words — «Семья корня» */
export const ROOT_STAGE = 200;
/** the codes of the real verb forms shown on the card of a verb (forms.json `vforms`) */
const FAMILY_VERBS = ['w3m', 'i3m'] as const;

/**
 * «Семья корня» (src/core/rootFamilies.ts): a unit — 3 families of the most frequent roots; a word — with the root (for
 * «Соберите слово» the root's letters light up), the other words of its family, and a verb — its real forms in Tanakh.
 */
export function rootUnits(
  dict: Dict,
  verse: (id: string) => Verse | undefined = () => undefined,
  vforms: Record<string, [string, string, ...unknown[]][]> = {},
): Unit[] {
  const byId = new Map(dict.words.map((w) => [w.id, w]));
  const fams = ROOT_FAMILIES.map((f) => ({
    root: f.root,
    words: f.ids.map((id) => byId.get(id)).filter((w): w is NonNullable<typeof w> => !!w && !!dict.tr[w.id]),
  })).filter((f) => f.words.length >= 2);
  const all: Item[] = [];
  const units: Unit[] = [];
  for (let g = 0; g < fams.length; ) {
    // a short tail goes to the last unit: no unit of one family
    const end = fams.length - (g + FAMILIES_PER_UNIT) < FAMILIES_PER_UNIT ? fams.length : g + FAMILIES_PER_UNIT;
    const items = fams.slice(g, (g = end)).flatMap((f) =>
      f.words.map((w): Item => {
        const verbs: [string, string][] = FAMILY_VERBS.flatMap((code) => (vforms[code] ?? []).filter((x) => x[1] === w.id).map((x): [string, string] => [x[0], code]));
        // the verb's headword — «он …» of the past (כָּתַב): the root is seen in it even when the infinitive hides it (לָלֶכֶת)
        if (w.pos?.startsWith('v') && w.he !== headOf(w)) verbs.unshift([w.he, 'past']);
        return {
          key: RF + w.id, he: headOf(w), tr: dict.tr[w.id], root: f.root, verse: verse(w.id),
          family: f.words.filter((x) => x !== w).map((x) => ({ he: headOf(x), tr: dict.tr[x.id] })),
          ...(verbs.length ? { verbs } : {}),
          ...(notInTanakh(w) ? { noTanakh: true } : {}),
        };
      }),
    );
    all.push(...items);
    units.push({ id: `rf-${units.length + 1}`, track: 'words', n: units.length + 1, items, size: 5, stage: ROOT_STAGE, pool: [] });
  }
  units.forEach((u) => (u.pool = [...u.items, ...all.filter((x) => !u.items.includes(x))]));
  return units;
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

/** `hear` — letters: the name is said aloud, pick the letter (no voice on the device — the name is shown) */
export type PartRole = 'root' | 'other' | 'pre' | 'base' | 'suf';
export type Ask = 'tr' | 'he' | 'value' | 'sound' | 'look' | 'hear';
export type Exercise =
  /** a new word or letter: just look (and «Дальше») */
  | { t: 'intro'; item: Item }
  /** pick one of four: `ask` — what the options are (tr — the translation / name, he — the Hebrew, value, sound) */
  | { t: 'pick'; item: Item; ask: Ask; options: Item[]; warm?: boolean }
  /** tap the pairs: Hebrew ↔ translation (letters: ↔ the name; `by: 'sound'` — ↔ the sound); a tap on the Hebrew says it */
  | { t: 'match'; pairs: Item[]; by?: 'sound' }
  /** put the letters (or the words of a phrase / of a verse — `verse`; the syllables of a word — `syl`) in order; `tiles` — shuffled, with one or two extra */
  | {
      t: 'build'; item: Item; words: boolean; answer: string[]; tiles: string[]; verse?: Verse; word?: Item; syl?: boolean;
      /**
       * «Собери слово» — как устроено слово (владелец, 16.12.2026): у частей `answer` — их роль: буквы корня (`root`, слово с
       * корнем словаря), приставка и слово после неё (`pre` / `base`, ступень «Приставки»), основа и окончание (`base` / `suf`, «Окончания»)
       */
      roles?: PartRole[]; root?: string; form?: PForm;
    }
  /** one letter of the word hidden — pick it */
  | { t: 'gap'; item: Item; at: number; parts: string[]; options: string[] }
  /** adults: the root of the word */
  | { t: 'root'; item: Item; options: string[] }
  /** «Семья корня»: tap all the words of the root `root` among the words of other roots; `right` — their keys */
  | { t: 'family'; item: Item; root: string; options: Item[]; right: string[] }
  /**
   * «Найди в стихе»: tap the word of the lesson in a real verse, in the form it stands there (owner, 28.11.2026: the card shows
   * לָבוֹא, the verse — יָבֹאוּ); «Формы» — a word with this prefix. `right` — the words that count.
   */
  | { t: 'find'; item: Item; verse: Verse; right: number[]; prefix?: boolean }
  /** «Формы»: a real form with a prefix — what the prefix means; `answer` — the right option, if not the item (a preposition: what the form means) */
  | { t: 'prefix'; item: Item; form: PForm; options: Item[]; answer?: string }
  /** «Формы»: a real form with a prefix — which word is it without the prefix */
  | { t: 'base'; item: Item; form: PForm; options: PForm[] };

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
  const lbl = label(item, ask);
  const others: Item[] = [];
  // for a letter — the letters that look alike first: the exercise teaches the difference
  const near = unit.track === 'abc' ? (LOOKALIKES.find((g) => g.includes(item.key)) ?? []).map((c) => unit.pool.find((x) => x.key === c)).filter((x): x is Item => !!x) : [];
  const candidates = ask === 'look'
    ? shuffle(unit.pool).filter((w) => w.key !== item.key && label(w, ask) !== lbl).sort((a, b) => visualSimilarity(item.he, b.he) - visualSimilarity(item.he, a.he))
    : [...shuffle(near), ...shuffle(unit.items), ...shuffle(unit.pool)];
  const known = unit.seen;
  for (const w of known ? candidates.filter((c) => known.has(c.key)) : candidates) {
    if (others.length === 3) break;
    if (w.key === item.key || label(w, ask) === lbl || others.some((o) => o.key === w.key || label(o, ask) === label(w, ask))) continue;
    if (unit.track === 'words' && (alike(w, item) || others.some((o) => alike(o, w)))) continue;
    // reading: two options read the same (תָ and טָ — «та») would both be right
    if (unit.track === 'read' && (core(w.tr) === core(item.tr) || others.some((o) => core(o.tr) === core(w.tr)))) continue;
    others.push(w);
  }
  // from the shown only: two options at least (the first cards of the first lesson); else — four, as always
  return others.length === 3 || (known && others.length >= 1) ? { t: 'pick', item, ask, options: shuffle([item, ...others]) } : null;
}

function match(unit: Unit, by?: 'sound', max = 5): Exercise | null {
  const pairs: Item[] = [];
  // two pairs with the same right side (ט and ת — both «т») could not be told apart
  const side = (x: Item) => core((by === 'sound' ? x.sound : x.tr) ?? '');
  for (const w of shuffle(unit.items)) {
    if (pairs.length === max) break;
    if (by === 'sound' && !w.sound) continue;
    if (!pairs.some((p) => (unit.track === 'words' ? alike(p, w) : side(p) === side(w)))) pairs.push(w);
  }
  return pairs.length >= 3 ? { t: 'match', pairs, ...(by ? { by } : {}) } : null;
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
  const roles = unit.track === 'words' && item.root ? rootRoles(answer, item.root) : undefined;
  return { t: 'build', item, words: false, answer, tiles: shuffle([...answer, ...extra]), ...(roles ? { roles, root: item.root } : {}) };
}

/** a final letter as the plain one (ך → כ): a root is written with the plain letters */
const plain = (c: string) => ({ ך: 'כ', ם: 'מ', ן: 'נ', ף: 'פ', ץ: 'צ' })[c] ?? c;
/**
 * Which letters of the word are its root (the dictionary's root, BDB — its letters stand in the word in order): matched from the
 * end, so that a ל of the infinitive (לִשְׁלֹחַ) is not taken for the root's; no match — no roles (the word is built as before).
 */
export function rootRoles(parts: string[], root: string): PartRole[] | undefined {
  const r = [...root.replace(/[^א-ת]/g, '')].map(plain);
  if (r.length < 2) return undefined;
  const roles: PartRole[] = parts.map(() => 'other');
  let k = r.length - 1;
  for (let i = parts.length - 1; i >= 0 && k >= 0; i--) if (plain(parts[i][0]) === r[k]) (roles[i] = 'root'), k--;
  return k < 0 ? roles : undefined;
}

/**
 * «Собери слово» на ступенях «Приставки» и «Окончания» (владелец, 16.12.2026): настоящая форма Пророков и Писаний из её частей —
 * приставка (у пары — каждая буква отдельно) и слово целиком, или основа и окончание; лишние плитки — приставки / окончания той же
 * ступени. Одна тема — одно задание: глаголы, предлоги и биньяны так не собираются.
 */
export function buildForm(item: Item, unit: Unit, form = formOf(item)): Exercise | null {
  const kind = item.key.slice(0, 2);
  if (!form || (kind !== 'pf' && kind !== 'sf') || !tileable(form.he)) return null;
  const cs = clusters(form.he);
  const split = (f: PForm) => {
    const c = clusters(f.he);
    if (kind === 'pf') return f.pre > 0 && f.pre < c.length ? { parts: [...c.slice(0, f.pre), c.slice(f.pre).join('')], roles: [...c.slice(0, f.pre).map((): PartRole => 'pre'), 'base' as PartRole] } : null;
    const n = f.suf ?? 0;
    return n > 0 && n < c.length ? { parts: [c.slice(0, -n).join(''), c.slice(-n).join('')], roles: ['base', 'suf'] as PartRole[] } : null;
  };
  const me = split(form);
  if (!me || cs.length < 2) return null;
  // the wrong tiles: the prefixes / endings of the other items of the step, as their real forms have them
  const mine = new Set(me.parts.map(letters));
  const extra: string[] = [];
  for (const it of shuffle(unit.pool)) {
    if (extra.length >= 2) break;
    if (it.key === item.key || it.key.slice(0, 2) !== kind) continue;
    const f = it.forms?.length ? shuffle(it.forms)[0] : undefined;
    const o = f && split(f);
    if (!o) continue;
    const piece = kind === 'pf' ? o.parts[0] : o.parts[1];
    if (!mine.has(letters(piece)) && !extra.some((x) => letters(x) === letters(piece))) extra.push(piece);
  }
  if (!extra.length) return null;
  return { t: 'build', item, words: false, answer: me.parts, tiles: shuffle([...me.parts, ...extra]), roles: me.roles, form };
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

/**
 * «Предлоги с окончаниями»: what this form means — «ему», «к нему», «его»… The other options: the same preposition with another
 * ending and other prepositions with the same one (לוֹ — «мне», «тебе», «в нём», «к нему»).
 */
function prepEx(item: Item, form: PForm, unit: Unit): Exercise | null {
  const opt = (f: PForm): Item => ({ key: `g:${f.he}`, he: f.he, tr: f.gl ?? f.tr });
  const known = unit.seen;
  const cands = [
    ...shuffle((item.forms ?? []).filter((f) => f.p !== form.p)).slice(0, 2),
    ...shuffle(unit.pool.filter((x) => x.key !== item.key && (!known || known.has(x.key))).flatMap((x) => (x.forms ?? []).filter((f) => f.p === form.p))),
    ...shuffle(item.forms ?? []),
  ];
  const others: Item[] = [];
  for (const f of cands) {
    const o = opt(f);
    if (others.length < 3 && f.he !== form.he && core(o.tr) !== core(form.gl ?? '') && !others.some((x) => core(x.tr) === core(o.tr))) others.push(o);
  }
  return others.length === 3 ? { t: 'prefix', item, form, options: shuffle([opt(form), ...others]), answer: `g:${form.he}` } : null;
}

/** «Формы»: what the prefix of this form means — four prefixes of the step */
function prefixEx(item: Item, unit: Unit): Exercise | null {
  const form = formOf(item);
  if (!form) return null;
  if (form.gl) return prepEx(item, form, unit);
  const known = unit.seen;
  // варианты — той же ступени (в «Трудных формах» пул смешанный: приставки, предлоги, биньяны…)
  const kind = item.key.split(':')[0];
  const others = shuffle(unit.pool.filter((x) => x.key !== item.key && x.key.split(':')[0] === kind && core(x.tr) !== core(item.tr) && (!known || known.has(x.key)))).slice(0, 3);
  return others.length === 3 || (known && others.length >= 1) ? { t: 'prefix', item, form, options: shuffle([item, ...others]) } : null;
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
  const out: (Exercise | null)[] = [];
  if (level <= 1) {
    const seen = unit.seen && new Set(unit.seen);
    unit.items.forEach((it, i) => {
      const u = seen ? { ...unit, seen: new Set(seen.add(it.key)) } : unit;
      out.push({ t: 'intro', item: it }, prefixEx(it, u) ?? pick(it, u, 'tr'), (i % 2 ? buildForm(it, u) : null) ?? baseEx(it, u));
    });
    out.push(match(unit));
    // a unit of six (…תֶּם joined the past) — one verse, else the lesson is longer than 20
    for (const it of shuffle(unit.items).slice(0, unit.items.length > 5 ? 1 : 2)) out.push(findPrefix(it, unit));
    return out.filter((x): x is Exercise => !!x);
  }
  const kinds: ((it: Item) => Exercise | null)[] = [(it) => prefixEx(it, unit), (it) => buildForm(it, unit) ?? baseEx(it, unit), (it) => findPrefix(it, unit), (it) => pick(it, unit, 'he')];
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
export function makeLesson(unit: Unit, part: Item[] | null, hard = false, warm: Item[] = [], met?: Known): Exercise[] {
  // `met` — what the learner has met: the wrong options come only from it and from this lesson's cards
  const u = met ? { ...unit, seen: new Set([...unit.pool, ...unit.items, ...warm].filter((x) => met(x.key)).map((x) => x.key)) } : unit;
  return [...warmUp(u, warm), ...lessonBody(u, part, hard)];
}
function lessonBody(unit: Unit, part: Item[] | null, hard: boolean): Exercise[] {
  const ex = lessonCore(unit, part, hard);
  // «Семья корня»: at the end — gather all the words of a root met so far (the lesson's and the earlier ones of the unit)
  if (unit.id.startsWith('rf-')) {
    const upTo = part?.length ? unit.items.slice(0, unit.items.indexOf(part.at(-1)!) + 1) : unit.items;
    const roots = [...new Set((part?.length ? part : shuffle(unit.items)).map((x) => x.root!))].slice(0, part?.length ? 2 : 1);
    for (const r of roots) {
      const f = familyEx(r, upTo.filter((x) => x.root === r), unit);
      // a lesson stays within 20 exercises, with «Повторим» before it
      if (f && ex.length + WARM < 20) ex.push(f);
    }
  }
  return ex;
}
/**
 * «Соберите все слова с корнем …» (владелец, 16.12.2026: «интерактивный конструктор — собери все слова с этим корнем»): the
 * words of the root met so far and words of other roots, the closest first — ones that share a letter of the root.
 */
export function familyEx(root: string, members: Item[], unit: Unit): Exercise | null {
  if (members.length < 2) return null;
  const rl = new Set([...root].map(plain));
  const shares = (x: Item) => clusters(x.he).filter((c) => rl.has(plain(c[0]))).length;
  const others = shuffle(unit.pool.filter((x) => x.root && x.root !== root && !members.some((m) => alike(m, x))))
    .sort((a, b) => shares(b) - shares(a))
    .filter((x, i, xs) => xs.findIndex((y) => core(y.he) === core(x.he)) === i)
    .slice(0, Math.max(3, 6 - members.length));
  if (others.length < 2) return null;
  return { t: 'family', item: members[0], root, options: shuffle([...members, ...others]), right: members.map((x) => x.key) };
}
function lessonCore(unit: Unit, part: Item[] | null, hard: boolean): Exercise[] {
  if (part?.length) {
    const ex = drill({ ...unit, items: part }, 1);
    // one verse with a new word — unless the lesson is already long (a short remainder joined it)
    // the earlier lessons of the unit only (the parts go in the unit's order) — never a letter / word still to come
    const before = shuffle(unit.items.slice(0, Math.max(0, unit.items.indexOf(part[0])))).slice(0, 2);
    const shown = unit.seen && { ...unit, seen: new Set([...unit.seen, ...part.map((x) => x.key), ...before.map((x) => x.key)]) };
    before.forEach((it, i) => {
      const x = ex.length < 20 ? pick(it, shown || unit, i ? 'he' : 'tr') : null;
      if (x) ex.splice(ex.length - 1, 0, x);
    });
    return ex;
  }
  // the review: the weakest and the longest not seen of the unit first (`focus`), then the rest
  const items = (unit.focus?.length ? [...unit.focus, ...shuffle(unit.items.filter((x) => !unit.focus!.includes(x)))] : shuffle(unit.items)).slice(0, 6);
  return drill({ ...unit, items, ...(unit.seen ? { seen: new Set([...unit.seen, ...unit.items.map((x) => x.key)]) } : {}) }, hard ? 3 : 2);
}

/**
 * «Повторим»: before the lesson — questions on letters / words of the earlier lessons and units (spaced and mixed
 * retrieval): the ones missed before and the ones not seen the longest (`dueItems`); the translation, then the Hebrew.
 */
function warmUp(unit: Unit, warm: Item[]): Exercise[] {
  const pool = [...unit.pool, ...warm.filter((w) => !unit.pool.some((p) => p.key === w.key))];
  return warm
    .map((it, k) => pick(it, { ...unit, items: [], pool }, k % 2 && unit.track === 'words' ? 'he' : 'tr'))
    .filter((x): x is Exercise & { t: 'pick' } => !!x)
    .map((x) => ({ ...x, warm: true }));
}

/** «Экзамен» за юнит: сразу весь юнит, чтобы открыть следующий — до `EXAM_ITEMS` его букв / слов вперемешку, трудные задания и пары. */
export const EXAM_ITEMS = 14;
/** ошибок можно сделать не больше (пары не считаются) */
export const EXAM_LIVES = 3;
export const XP_EXAM = 20;
export function makeExam(unit: Unit): Exercise[] {
  const items = shuffle(unit.items).slice(0, EXAM_ITEMS);
  return drill({ ...unit, items }, 3);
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
    // the cards shown so far join the options' pool one by one
    const seen = unit.seen && new Set(unit.seen);
    const base = unit;
    items.forEach((it, i) => {
      if (seen) (seen.add(it.key), (unit = { ...base, seen: new Set(seen) }));
      // syllables: two letters a lesson (10 cards) — a question after every second card, else the lesson is too long
      out.push({ t: 'intro', item: it }, kind === 'sy' && i % 2 === 0 ? null : pick(it, unit, 'tr'));
      // the card shows the dictionary form, the verse — the word as it stands there: find it (owner, 28.11.2026)
      if (!abc) out.push(find(it));
      if (kind === 'rw' && i % 2) out.push(build(it, unit));
      // the pairs — of the cards already shown, not of the ones still to come
      if (i === 2) out.push(match({ ...unit, items: items.slice(0, i + 1) }));
      // One gentle word-recognition question replaces the former verse-order puzzle.
      if (!abc && i === items.length - 1) out.push(pick(it, unit, 'look'));
    });
    if (unit.track === 'abc') {
      // the letters (owner, 15.12.2026: «нет упражнений — найти пары, при нажатии на букву звучит название»): hear a name —
      // find the letter; then all the lesson's letters in pairs — by the name, and by the sound
      const last = items[items.length - 1];
      out.push(pick(shuffle(items.slice(0, -1))[0] ?? last, unit, 'hear'), match(unit, undefined, 6), pick(last, unit, 'he'), match(unit, 'sound', 6));
    } else out.push(abc ? pick(items[items.length - 1], unit, 'he') : match(unit));
    return out.filter((x): x is Exercise => !!x);
  }
  const hard = level >= 3;
  const kinds: ((it: Item) => Exercise | null)[] =
    kind === 'nk'
      ? [(it) => pick(it, unit, 'tr'), (it) => pick(it, unit, 'he'), (it) => pick(it, unit, 'sound')]
      : kind === 'sy'
        ? [(it) => pick(it, unit, 'tr'), (it) => pick(it, unit, 'he')]
        : kind === 'rw'
          ? [(it) => pick(it, unit, 'tr'), (it) => build(it, unit), (it) => pick(it, unit, 'he')]
          : abc
    ? [(it) => pick(it, unit, 'tr'), (it) => pick(it, unit, 'hear'), (it) => pick(it, unit, 'he'), (it) => pick(it, unit, 'sound')]
    : [
        (it) => pick(it, unit, 'tr'),
        (it) => pick(it, unit, 'he'),
        (it) => build(it, unit),
        (it) => (hard ? gap(it) ?? root(it, unit) : pick(it, unit, 'tr')),
        (it) => pick(it, unit, 'look'),
        (it) => (hard ? root(it, unit) ?? pick(it, unit, 'he') : pick(it, unit, 'he')),
        (it) => find(it, true) ?? pick(it, unit, 'tr'),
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
  // the letters: one more pairs game — the letter and its sound
  const ms = unit.track === 'abc' ? match(unit, 'sound') : null;
  if (ms) ex.push(ms);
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
    case 'family':
      return Array.isArray(answer) && answer.length === ex.right.length && ex.right.every((k) => answer.includes(k));
    case 'find':
      return typeof answer === 'string' && ex.right.includes(Number(answer));
    case 'prefix':
      return answer === (ex.answer ?? ex.item.key);
    case 'base':
      return answer === ex.form.n;
  }
}

// ——— the store ———

export { LASHON_KEY, readCourse, type CourseStore } from './lashonStore';

export { dayNo, WEAK_MAX, MASTERED, STRONG_MAX } from './lashonStore';
/** warm-up questions before a lesson */
export const WARM = 2;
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
/**
 * The interval of a review by the strength (right answers in a row, `CourseStore.k`): new to it — `SPACING` days, then 4, 8,
 * 16, 32 — a well known word comes back seldom, a missed one at once (владелец, 15.12.2026).
 */
export const GAPS = [SPACING, SPACING, 4, 8, 16, 32];
export const gapOf = (s: CourseStore, key: string) => GAPS[Math.min(GAPS.length - 1, Number(s.k?.[key]) || 0)];
/** a right answer slower than this (ms) does not make the item stronger: a choice — 8 s, gathering a word or a verse — 25 s */
export const SLOW_PICK = 8000;
export const SLOW_BUILD = 25000;

export function dueItems(items: Item[], s: CourseStore, n: number, except: Item[] = [], today = dayNo()): Item[] {
  const skip = new Set(except.map((x) => x.key));
  const seen = new Set<string>();
  return items
    .filter((it) => s.s[it.key] && !skip.has(it.key) && !seen.has(it.key) && (seen.add(it.key), true))
    .map((it) => ({ it, w: Number(s.w[it.key]) || 0, late: today - (Number(s.s[it.key]) || 0) - gapOf(s, it.key) }))
    .filter((x) => x.w > 0 || x.late >= 0)
    .sort((a, b) => b.w - a.w || b.late - a.late)
    .slice(0, n)
    .map((x) => x.it);
}
/**
 * The status of a letter / word (владелец, 15.12.2026): «новое» — not met; «нужна практика» — missed lately; «освоено» —
 * right `MASTERED` times in a row, not slowly; «на повторении» — twice and more; else «изучается».
 */
export type Status = 'new' | 'learning' | 'review' | 'mastered' | 'practice';
export const STATUSES: Exclude<Status, 'new'>[] = ['learning', 'review', 'mastered', 'practice'];
export function statusOf(s: CourseStore, key: string): Status {
  if (!s.s[key]) return 'new';
  if ((Number(s.w[key]) || 0) > 0) return 'practice';
  const k = Number(s.k?.[key]) || 0;
  return k >= MASTERED ? 'mastered' : k >= 2 ? 'review' : 'learning';
}
/** the statuses of items (each key once) */
export function statusCount(items: Item[], s: CourseStore): Record<Status, number> {
  const out: Record<Status, number> = { new: 0, learning: 0, review: 0, mastered: 0, practice: 0 };
  for (const key of new Set(items.map((x) => x.key))) out[statusOf(s, key)]++;
  return out;
}
/** «Трудные»: the items missed lately, the most missed first */
export const weakItems = (items: Item[], s: CourseStore) =>
  items.filter((it, i) => (Number(s.w[it.key]) || 0) > 0 && items.findIndex((x) => x.key === it.key) === i).sort((a, b) => (Number(s.w[b.key]) || 0) - (Number(s.w[a.key]) || 0));
/** a lesson of the hard items of a track (`pool` — all its items, for the wrong options) */
export const weakUnit = (track: Track, items: Item[], pool: Item[]): Unit => ({ id: `${WEAK_ID}-${track}`, track, n: 0, items: items.slice(0, WEAK_LESSON), size: WEAK_LESSON, pool });
/** the items of a unit not met yet — neither in the course nor outside it */
export const newItems = (u: Unit, s: CourseStore, known: Known) => u.items.filter((it) => !s.s[it.key] && !known(it.key));
export const reviewsOf = (s: CourseStore, u: Unit) => Math.min(REVIEWS, Number(s.r[u.id]) || 0);
/** progress of a unit, 0–1: the items met (most of it) and the reviews */
export const progressOf = (u: Unit, s: CourseStore, known: Known) =>
  (0.8 * (u.items.length - newItems(u, s, known).length)) / u.items.length + (0.2 * reviewsOf(s, u)) / REVIEWS;
export const isDone = (u: Unit, s: CourseStore, known: Known) => !newItems(u, s, known).length && reviewsOf(s, u) >= REVIEWS;
export const xpToday = (s: CourseStore) => Number(s.xp[localToday()]) || 0;
export const xpTotal = (s: CourseStore) => Object.values(s.xp).reduce((a, n) => a + (Number(n) || 0), 0);

/** the first answers of a lesson: item key → right (a «Найдите пары» and a verse without a word of the lesson — not counted) */
export type { Answers } from './lashonStore';

/** A lesson finished: its new items are met (or the unit has one more review), the answers remembered, today — the points. */
export function finishLesson(unit: Unit, part: Item[] | null, xp: number, answers: Answers = {}, slow: Record<string, boolean> = {}) {
  const s = readCourse();
  if (part?.length) for (const it of part) s.s[it.key] = Math.max(Number(s.s[it.key]) || 0, 1);
  else if (!unit.id.startsWith(WEAK_ID)) s.r[unit.id] = Math.min(REVIEWS, reviewsOf(s, unit) + 1);
  remember(s, answers, dayNo(), slow);
  save(s, xp);
  // a lesson with new letters / words — once
  if (part?.length) earn('answer', `ln:${unit.id}:${part[0].key}`);
}

/** «Экзамен» сдан: все буквы / слова юнита — встречались, повторения — пройдены (следующий юнит открыт), сегодня — очки. */
export function passExam(unit: Unit, answers: Answers = {}, slow: Record<string, boolean> = {}) {
  const s = readCourse();
  for (const it of unit.items) s.s[it.key] = Math.max(Number(s.s[it.key]) || 0, 1);
  s.r[unit.id] = REVIEWS;
  remember(s, answers, dayNo(), slow);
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
  return !prev || prev.track !== units[i].track || prev.stage !== units[i].stage || !newItems(prev, s, known).length;
}

/** the unit to go on with: the first open one of the track not finished */
export const nextUnit = (units: Unit[], s: CourseStore, known: Known) => units.find((u, i) => isOpen(units, i, s, known) && !isDone(u, s, known));
