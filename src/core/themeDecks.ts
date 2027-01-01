/**
 * Колоды-темы «Правды или лжи» и «Викторины вместе» (владелец, 15.12.2026: «выбор темы — книги, слова лёгкие, средние,
 * сложные, перевод… что у нас ещё есть?»). Ничего не пишется заново — всё из данных сайта, уже проверенных `npm run check`:
 * - **Слова Танаха** (`words-1` 1–300, `words-2` 301–1500, `words-3` 1501–конец): «Что значит слово?» и «Как на иврите?» —
 *   перевод проекта (src/tanakh/words/<язык>.json), неверные варианты — слова того же уровня и той же части речи;
 * - **Буквы** (`letters`): название и гематрия каждой буквы (src/core/letterNames.ts, src/core/gematria.ts);
 * - **Гематрии уроков** (`gematria`): равенства ленты «Знаете ли вы?» (src/core/facts.ts) — число слова; неверные — рядом;
 * - **Цари** (`kings`): царь Йеґуды или Израиля и сколько правил (src/tanakh/atlas/timeline.json).
 * Выбор и порядок — постоянные (от строки), одинаковые на всех языках; в колоде — не больше MAX_QUESTIONS.
 */
import WORDS from '../tanakh/words.json';
import TR_RU from '../tanakh/words/ru.json';
import TR_EN from '../tanakh/words/en.json';
import TR_DE from '../tanakh/words/de.json';
import TIMELINE from '../tanakh/atlas/timeline.json';
import { ALEPH_BET, letterName } from './letterNames';
import { gematria } from './gematria';
import { headOf, type Word } from './words';
import { PEOPLES } from './groups';
import { collectFacts, NUMS, sidesOf } from './facts';
import { shortGloss } from './glossShort';
import { displayNames } from './names';
import { MAX_QUESTIONS, type QuizQuestion } from './quizGame';
import { inLang, uk } from './deckUk';
import type { Lesson } from '../lessons';
import HAND from '../quiz/comments.json';

type Lang = 'ru' | 'en' | 'de' | 'uk';
type L3 = 'ru' | 'en' | 'de';
const TR: Record<L3, Record<string, string>> = { ru: TR_RU, en: TR_EN, de: TR_DE };

/** перевод слова: по-украински — с русского (deckUk.ts) */
const wordTr = (id: string, lang: Lang) => (lang === 'uk' ? uk(TR.ru[id]) : TR[lang][id]);

function seeded(seed: string) {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 2 ** 32;
}
function mixed<T>(xs: T[], seed: string): T[] {
  const r = seeded(seed);
  return xs.map((x) => [r(), x] as const).sort((a, b) => a[0] - b[0]).map(([, x]) => x);
}
/** вопрос с верным первым → варианты в постоянном перемешанном порядке */
function q(text: string, opts: string[], seed: string, ex?: string, at?: string): QuizQuestion {
  const order = mixed(opts.map((_, i) => i), seed);
  return { q: text, o: order.map((i) => opts[i]), a: order.indexOf(0), ...(ex ? { ex } : {}), ...(at ? { at } : {}) };
}
const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''));

/* ───── words of Tanakh ───── */

export const WORD_LEVELS = [
  { id: 'words-1', from: 0, to: 300 },
  { id: 'words-2', from: 300, to: 1500 },
  { id: 'words-3', from: 1500, to: Infinity },
] as const;

/** a translation fit for an option: not a note («(указывает…)»), short, in all three languages */
const usable = (id: string) => (['ru', 'en', 'de'] as L3[]).every((l) => { const t = TR[l][id]; return !!t && !t.startsWith('(') && t.length <= 70; });
/** the meaning words of a translation: no notes in brackets, no short or helper words */
const STOP = new Set(['быть', 'того', 'тоже', 'very', 'make', 'have', 'sein', 'eine', 'einen', 'sich', 'machen', 'haben']);
const meaningWords = (t: string) =>
  t.toLowerCase().replace(/\([^)]*\)/g, ' ').split(/[^\p{L}]+/u).map((x) => x.replace(/^to$/, '')).filter((x) => x.length >= 4 && !STOP.has(x));
/** two words share a stem: «гнев» / «гнева», «anger» / «angry», «Zorn» / «Zornes» */
const stem = (a: string, b: string) => {
  let n = 0;
  while (n < a.length && n < b.length && a[n] === b[n]) n++;
  return n >= 4 && n >= Math.min(a.length, b.length) - 2;
};
/**
 * two translations too close in meaning to stand side by side (owner, 16.12.2026: כעס «досада; гнев» beside חרון «ярость, жар
 * гнева» — «слишком похожие»): one contains the other, or they share a meaning word
 */
const alike = (a: string, b: string) => a.includes(b) || b.includes(a) || meaningWords(a).some((x) => meaningWords(b).some((y) => stem(x, y)));

export function wordQuestions(level: (typeof WORD_LEVELS)[number], lang: Lang, ui: Record<string, unknown>): QuizQuestion[] {
  const all = (WORDS as unknown as { words: Word[] }).words;
  const pool = all.slice(level.from, level.to).filter((w) => usable(w.id) && !PEOPLES.has(w.id) && (level.id === 'words-3' || !w.aram));
  const chosen = mixed(pool, level.id).slice(0, MAX_QUESTIONS);
  const out: QuizQuestion[] = [];
  chosen.forEach((w, k) => {
    // three others of the same part of speech, their translations unlike the word's and each other's in every language
    const others: Word[] = [];
    for (const x of mixed(pool, `${level.id}:${w.id}`)) {
      if (others.length === 3) break;
      if (x.id === w.id || x.pos !== w.pos || headOf(x) === headOf(w)) continue;
      // one root — one family of meanings (כַּעַס / כָּעַס), never side by side
      if (x.root && [w, ...others].some((y) => y.root === x.root)) continue;
      if ((['ru', 'en', 'de'] as L3[]).some((l) => [w, ...others].some((y) => alike(TR[l][y.id], TR[l][x.id])))) continue;
      others.push(x);
    }
    if (others.length < 3) return;
    const set = [w, ...others];
    // easy words — always «what does it mean?»; then every other one the other way round
    const back = level.id !== 'words-1' && k % 2 === 1;
    out.push(
      back
        ? q(fill(String(ui['duel.q.wordHe']), { t: wordTr(w.id, lang) }), set.map(headOf), `${level.id}:${w.id}`, undefined, `words/${w.id}`)
        : q(fill(String(ui['duel.q.word']), { w: headOf(w) }), set.map((x) => wordTr(x.id, lang)), `${level.id}:${w.id}`, undefined, `words/${w.id}`),
    );
  });
  return out;
}

/* ───── letters ───── */

export function letterQuestions(lang: Lang, ui: Record<string, unknown>): QuizQuestion[] {
  const out: QuizQuestion[] = [];
  const near = (k: number) => mixed(ALEPH_BET.filter((_, j) => j !== k), `l:${k}`).slice(0, 3);
  ALEPH_BET.forEach((c, k) => {
    const others = near(k);
    out.push(q(fill(String(ui['duel.q.letterName']), { c }), [c, ...others].map((x) => (lang === 'uk' ? uk(letterName(x, 'ru')) : letterName(x, lang))), `ln:${c}`, undefined, 'letters'));
    out.push(q(fill(String(ui['duel.q.letterValue']), { c }), [c, ...others].map((x) => String(gematria(x))), `lv:${c}`, undefined, 'letters'));
  });
  return out;
}

/* ───── the comments of one lesson of the Baal HaTurim ───── */

/**
 * Вопросы по комментариям урока (владелец, 31.12.2026: «почему только 4–9 вопросов? у нас как минимум 12 комментариев»):
 * каждое равенство и каждый буквенный намёк урока — те же, что в ленте «Знаете ли вы?» (проверены кодом) — вопросом
 * «гематрия слов X — такая же, как у слов…» / «первые буквы слов X — это слово…»; неверные — слова других комментариев урока.
 */
export function commentQuestions(lesson: Lesson, lang: Lang, ui: Record<string, unknown>): QuizQuestion[] {
  const tx = (l: L3) => lesson.texts[l] ?? lesson.texts.ru!;
  const title = lang === 'uk' ? uk(String(tx('ru').title).replace(/<[^>]+>/g, '')) : String(tx(lang).title).replace(/<[^>]+>/g, '');
  /** «слово» (перевод) — перевод из словаря урока, если он короткий */
  const show = (he: string) => {
    const g = he.split(' + ').map((w) => (lang === 'uk' ? tx('ru') : tx(lang)).glossary[w]).map((x) => (x ? shortGloss(x) : ''));
    const t = g.every(Boolean) ? g.join(' + ') : '';
    const tr = t && t.length <= 60 ? (lang === 'uk' ? uk(t) : t) : '';
    return `«${displayNames(he)}»${tr ? ` (${tr})` : ''}`;
  };
  const clean = (he: string) => displayNames(he) === he;
  const facts = collectFacts([lesson]);
  const eqs = facts.flatMap((f) => {
    if (f.kind !== 'eq' || f.kolel || !clean(f.q) || sidesOf(f).some((x) => x.atbash)) return [];
    const side = f.rest.find((p) => !NUMS.test(p) && clean(p));
    return side ? [{ f, side }] : [];
  });
  const lts = facts.flatMap((f) => (f.kind === 'lt' && clean(f.word) && clean(f.from) ? [f] : []));
  const out: QuizQuestion[] = [];
  for (const { f, side } of eqs) {
    const wrong = mixed(eqs.filter((x) => x.f.v !== f.v && gematria(x.side.replace(/ \+ /g, '')) !== f.v && x.side !== side).map((x) => x.side), `c:${f.id}`)
      .filter((x, i, a) => a.indexOf(x) === i).slice(0, 3);
    if (wrong.length < 2) continue;
    out.push(q(fill(String(ui['lq.q.gemSame']), { w: show(f.q) }), [side, ...wrong].map(show), `c:${f.id}`, title, `facts/${f.id}`));
  }
  for (const f of lts) {
    const wrong = mixed([...lts.filter((x) => x.word !== f.word).map((x) => x.word), ...eqs.map((x) => x.side).filter((x) => !x.includes(' '))], `c:${f.id}`)
      .filter((x, i, a) => x !== f.word && a.indexOf(x) === i).slice(0, 3);
    if (wrong.length < 2) continue;
    out.push(q(fill(String(ui[`lq.q.hidden.${f.take}`]), { w: show(f.from) }), [f.word, ...wrong].map(show), `c:${f.id}`, title, `facts/${f.id}`));
  }
  // комментарии без гематрии (счёт слов, нотарикон, буква) — вопросы написаны руками: src/quiz/comments.json, верный вариант — первый
  for (const h of (HAND as Record<string, { n: number; q: Record<Lang, string>; o: Record<Lang, string>[] }[]>)[lesson.slug] ?? [])
    out.push(q(h.q[lang], h.o.map((o) => o[lang]), `h:${lesson.slug}:${h.n}`, title, `${lesson.slug}/memo/${h.n}`));
  return out;
}

/* ───── gematria of the lessons ───── */

export function gematriaQuestions(lessons: Lesson[], lang: Lang, ui: Record<string, unknown>): QuizQuestion[] {
  const seen = new Set<string>();
  const out: QuizQuestion[] = [];
  for (const f of collectFacts(lessons)) {
    // a Name written otherwise on the screen (ה׳, אלקים) has another number — such equalities are not asked
    if (f.kind !== 'eq' || f.kolel || seen.has(f.q) || gematria(f.q) !== f.v || f.v < 20 || displayNames(f.q) !== f.q) continue;
    // letters after atbash (טתדא) are not a word of the Torah — alone in a game they say nothing
    if (sidesOf(f)[0]?.atbash) continue;
    seen.add(f.q);
    const wrong = mixed([f.v - 10, f.v + 10, f.v - 1, f.v + 1, f.v + 100, f.v - 100].filter((x) => x > 0), `g:${f.q}`).slice(0, 3);
    const title = (l: L3) => String((f.lesson.texts[l] ?? f.lesson.texts.ru!).title).replace(/<[^>]+>/g, '');
    out.push(q(fill(String(ui['duel.q.gem']), { w: displayNames(f.q) }), [f.v, ...wrong].map(String), `g:${f.q}`, lang === 'uk' ? uk(title('ru')) : title(lang), `facts/${f.id}`));
  }
  return mixed(out, 'gematria').slice(0, MAX_QUESTIONS);
}

/* ───── kings ───── */

type King = { lane: string; he: string; t: Record<L3, string>; r: Record<L3, string> };

export function kingQuestions(lang: Lang, ui: Record<string, unknown>): QuizQuestion[] {
  const kings = (TIMELINE as unknown as { kings: King[] }).kings;
  const lanes: Record<string, string> = { judah: String(ui['duel.k.judah']), israel: String(ui['duel.k.israel']), united: String(ui['duel.k.united']) };
  const out: QuizQuestion[] = [];
  // two kings of one name (Йеґорам, Йоаш — one in each kingdom): «which kingdom?» would have two answers
  const twice = (k: King) => kings.filter((x) => x.t.ru === k.t.ru).length > 1;
  for (const k of kings) {
    if (!lanes[k.lane] || twice(k)) continue;
    const name = `${inLang(k.t, lang)} (${k.he})`;
    const others = Object.keys(lanes).filter((l) => l !== k.lane);
    out.push(q(fill(String(ui['duel.q.kingOf']), { k: name }), [k.lane, ...others].map((l) => lanes[l]), `kl:${k.he}`, undefined, 'atlas/timeline'));
    const years = mixed([...new Set(kings.map((x) => inLang(x.r, lang)))].filter((r) => r !== inLang(k.r, lang)), `ky:${k.he}`).slice(0, 3);
    if (years.length === 3) out.push(q(fill(String(ui['duel.q.kingYears']), { k: name }), [inLang(k.r, lang), ...years], `ky:${k.he}`, undefined, 'atlas/timeline'));
  }
  return mixed(out, 'kings').slice(0, MAX_QUESTIONS);
}
