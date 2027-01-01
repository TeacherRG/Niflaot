/**
 * «От Моше до Моше» (src/library/moshe): 52 звена — те же и в том же порядке, что в игре «Цепочка»; тексты на ru/en/de/uk (Имена, стиль,
 * вопрос «О ком речь?» не называет мудреца); учитель стоит в цепочке раньше ученика; все уроки, экзамены, повторения и блиц: верный ответ
 * среди вариантов, и ни один другой вариант не верен (второй учитель — `also`); порядок — по цепочке. Слова `lm.*` есть на пяти языках.
 */
import { MOSHE } from '../src/library/moshe';
import { CHAIN_LISTS } from '../src/core/chainLists';
import { LM_KEYS } from '../src/core/lmKeys';
import { styleErrors } from './style-rules';
import { UK_NO } from './uk-rules';
import {
  LANGS,
  answerOf,
  askShelfOrder,
  blitzBest,
  blitzQuestion,
  book,
  bookOfDay,
  centuryOf,
  comparable,
  emptyStore,
  lessonsOf,
  makeExam,
  makeLesson,
  makePlacement,
  mergeLibrary,
  nOpts,
  normStore,
  setBlitz,
  shelfBooks,
  typedRight,
  whenLabel,
  type Ctx,
  type LibBook,
  type Question,
} from '../src/core/library';
import ru from '../src/i18n/locales/ru';
import uk from '../src/i18n/locales/uk';
import en from '../src/i18n/locales/en';
import de from '../src/i18n/locales/de';
import he from '../src/i18n/locales/he';

const errors = new Set<string>();
const fail = (m: string) => errors.add(m);
const lib = MOSHE;
const B = lib.books;

// ── данные ──
const chain = CHAIN_LISTS.find((l) => l.id === 'moshe')!;
const items = chain.parts.flatMap((p, i) => p.items.map((x) => ({ x, i })));
if (B.length !== items.length) fail(`${B.length} sages, ${items.length} links in the game`);
B.forEach((b, i) => {
  if (b.seq !== i + 1) fail(`${b.id}: seq ${b.seq}`);
  if (items[i] && (items[i].x[0] !== b.he || items[i].i !== b.shelf)) fail(`${b.id}: link ${i + 1} of the game is «${items[i].x[0]}», part ${items[i].i + 1}`);
  const teacher = B.find((x) => x.id === b.ak);
  if (teacher && teacher.seq! >= b.seq!) fail(`${b.id}: the teacher ${teacher.id} is later in the chain`);
  if (teacher && b.also?.includes(teacher.id)) fail(`${b.id}: the teacher is in «also» too`);
  for (const a of b.also ?? []) if (!B.some((x) => x.id === a || x.ak === a)) fail(`${b.id}: also ${a} — nobody`);
  if (b.d.from > b.d.to) fail(`${b.id}: years`);
  for (const l of LANGS) {
    for (const f of ['t', 'a', 'af', 'dn', 'pl', 's', 'f', 'bio'] as const) {
      const v = b[f]![l];
      const at = `${b.id}.${f}.${l}`;
      if (!v?.trim()) fail(`${at}: empty`);
      else {
        if ((f === 'bio' || f === 'af' || f === 'f') && !/[.!?»“”")]$/.test(v)) fail(`${at}: no end mark`);
        if ((f === 's' || f === 't' || f === 'dn') && /\.$/.test(v)) fail(`${at}: a period at the end`);
        const uv = v.replace(/\b[IVX]+\b/g, '—');
        if (l === 'uk') for (const [re, why] of UK_NO) if (re.test(uv)) fail(`${at}: ${why} «${uv.match(re)![0]}»`);
        if ((l === 'ru' || l === 'uk') && /[a-z]{2}/i.test(v.replace(/\b[IVXLC]+\b/g, ''))) fail(`${at}: Latin «${v}»`);
        if (l === 'en' || l === 'de') {
          if (/[а-яёіїєґ]/i.test(v)) fail(`${at}: Cyrillic`);
          for (const e of styleErrors(l, v)) fail(`${at}: ${e}`);
        }
        if (/\bGod\b|\bGott\b|\bLord\b|(^|[^а-яё-])Бог([аиуо]|$|[^а-яё])|Госпо[дн]/.test(v)) fail(`${at}: the Name written out`);
      }
    }
    // «О ком речь?» — ответ не в самом вопросе
    const words = b.t[l].toLowerCase().split(/[^\p{L}ʼ’-]+/u).filter((w) => w.length > 3 && !/^(пророк|царь|цар|рабби|рабі|рабан|рабейну|rabbi|rabban|rabbeinu|rabbenu|prophet|king|könig|kohen|коген|коэн|гаон|ґаон|gaon|geonim|yeshivot|сын|sohn|erste|zweite|first|second|первый|второй|elder|ältere|from|with|scribe|schreiber)$/.test(w));
    for (const w of words) if (b.s[l].toLowerCase().split(/[^\p{L}ʼ’-]+/u).includes(w)) fail(`${b.id}.s.${l}: names him («${w}»)`);
  }
});
lib.shelves.forEach((_, i) => {
  const k = shelfBooks(lib, i, true).length;
  if (k < 4) fail(`part ${i + 1}: ${k} sages for children`);
});

// ── слова интерфейса ──
for (const [name, m] of Object.entries({ ru, uk, en, de, he }) as [string, Record<string, unknown>][]) for (const k of LM_KEYS) if (typeof m[`lm.${k}`] !== 'string') fail(`${name}: no lm.${k}`);
for (const k of LM_KEYS) {
  const vars = (s: unknown) => [...String(s).matchAll(/\{\w+\}/g)].map((x) => x[0]).sort().join();
  const base = (ru as Record<string, unknown>)[`lib.${k}`];
  if (base === undefined) fail(`lib.${k}: no such key`);
  for (const [name, m] of Object.entries({ uk, en, de, he }) as [string, Record<string, unknown>][]) if (vars(m[`lm.${k}`]) !== vars((ru as Record<string, unknown>)[`lm.${k}`])) fail(`${name}: lm.${k} — other variables`);
}

// ── вопросы ──
/** учителя мудреца — все верные */
const teachers = (b: LibBook) => new Set([b.ak, ...(b.also ?? [])]);
function checkQ(c: Ctx, q: Question, at: string) {
  const g = (id: string) => book(lib, id);
  if (q.t === 'author' || q.t === 'work' || q.t === 'about' || q.t === 'when' || q.t === 'byYear') {
    const b = g(q.b);
    if (!q.opts.includes(q.b)) fail(`${at}: the answer is not among the options`);
    if (q.opts.length < 2 || (q.t !== 'when' && q.t !== 'byYear' && q.opts.length !== nOpts(c))) fail(`${at}: ${q.t} ${q.b} — ${q.opts.length} options`);
    const label = (x: LibBook) => (q.t === 'author' ? x.a[c.lang] : q.t === 'when' ? whenLabel(x, c.lang, c.kids) : x.t[c.lang]);
    if (new Set(q.opts.map((o) => label(g(o)))).size !== q.opts.length) fail(`${at}: ${q.t} — the same option twice`);
    for (const o of q.opts.filter((x) => x !== q.b).map(g)) {
      if (q.t === 'author' && (teachers(b).has(o.ak) || o.noA || o.ak === b.id)) fail(`${at}: author ${b.id} — «${o.a.ru}» is right too, or himself`);
      if (q.t === 'work' && (teachers(o).has(b.ak) || o.id === b.ak)) fail(`${at}: work, teacher ${b.ak} — ${o.id} learned from him too, or is he`);
      if ((q.t === 'when' || q.t === 'byYear') && !comparable(o, b)) fail(`${at}: ${q.t} — ${o.id} overlaps ${b.id}`);
      if (c.kids && (q.t === 'when' || q.t === 'byYear') && centuryOf(o.d.to) >= centuryOf(b.d.from) && centuryOf(b.d.to) >= centuryOf(o.d.from)) fail(`${at}: the same century`);
    }
    if ((q.t === 'author' || q.t === 'work') && b.noA) fail(`${at}: ${q.t} about ${b.id}`);
    if ((q.t === 'when' || q.t === 'byYear') && b.d.k === 'disputed') fail(`${at}: «when» about ${b.id}`);
  } else if (q.t === 'type') {
    const b = g(q.b);
    if (b.noA || !typedRight(b.a[c.lang], b)) fail(`${at}: type ${b.id}`);
    if (typedRight('царь', b) || typedRight('пророк', b) || typedRight('Тора', b)) fail(`${at}: type ${b.id} — accepts a word that is not a name`);
  } else if (q.t === 'pairs') {
    for (const x of q.ids.map(g)) for (const y of q.ids.map(g)) if (x !== y && (teachers(x).has(y.ak) || x.noA)) fail(`${at}: pairs ${x.id} / ${y.id}`);
  } else if (q.t === 'fix') {
    const b = g(q.b);
    const f = g(q.from);
    if (q.wrong === 'a' && (teachers(b).has(f.ak) || f.noA)) fail(`${at}: fix ${b.id} — «${f.a.ru}» is no mistake`);
    if (q.wrong === 'd' && !comparable(b, f)) fail(`${at}: fix ${b.id} — dates overlap`);
    if (q.wrong === 's' && b === f) fail(`${at}: fix ${b.id}`);
  } else if (q.t === 'earlier') {
    if (g(answerOf(q, lib)).seq !== Math.min(...q.pair.map((x) => g(x).seq!))) fail(`${at}: earlier`);
  } else if (q.t === 'order') {
    const seq = answerOf(q, lib).split(',').map((x) => g(x).seq!);
    if (seq.length < 3 || seq.some((n, i) => i > 0 && n <= seq[i - 1])) fail(`${at}: order ${seq}`);
  }
}
let asked = 0;
const run = (c: Ctx, qs: (Question | null)[], at: string) => qs.forEach((q) => q && (asked++, checkQ(c, q, at)));
for (const kids of [false, true])
  for (const lang of LANGS)
    for (const level of [1, 2, 3] as const) {
      const c: Ctx = { lib, kids, lang, level };
      const tag = `${lang}${kids ? '/kids' : ''}/L${level}`;
      for (let n = 0; n < 8; n++) {
        lib.shelves.forEach((_, s) => {
          for (const ref of lessonsOf(lib, s, kids)) {
            const qs = makeLesson(c, s, ref, n);
            if (qs.length < 4 || qs.length > 16) fail(`${tag} part ${s + 1} ${ref.k}: ${qs.length} steps`);
            run(c, qs, `${tag} part ${s + 1} ${ref.k}`);
          }
          run(c, makeExam(c, s, n), `${tag} part ${s + 1} exam`);
          run(c, [askShelfOrder(c, s)], `${tag} part ${s + 1} order`);
        });
        run(c, makePlacement(c, n), `${tag} placement`);
        run(c, Array.from({ length: 40 }, (_, k) => blitzQuestion(c, kids ? B.filter((b) => b.kid) : B, k, n)), `${tag} blitz`);
      }
    }
for (let d = 20000; d < 20200; d++) {
  const x = bookOfDay(lib, false, d);
  if (!x.opts.includes(x.b.id)) fail('sage of the day');
}
// рекорд блица — свой у каждого курса и сливается
const m = mergeLibrary(setBlitz(emptyStore(), lib, 7), { ...setBlitz(emptyStore(), lib, 4), bz: 9 });
if (blitzBest(normStore(JSON.parse(JSON.stringify(m))), lib) !== 7 || m.bz !== 9) fail('blitz record');

if (errors.size) {
  console.error([...errors].slice(0, 80).join('\n'));
  console.error(`check-moshe: ${errors.size} errors`);
  process.exit(1);
}
console.log(`check-moshe: ${B.length} sages, ${asked} questions — ok`);
