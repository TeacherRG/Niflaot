/**
 * «Еврейская библиотека» (src/core/library.ts, src/library/jewish.ts): данные книг и все уроки, экзамены и повторения.
 * Проверяет: 75 книг (40 на пяти полках и раздел «Библиотека Хабада» — 35 на пяти, 6–8 на полке), по 8 на полку общих и по 4 в детской программе; поля на ru/en/de; иврит — только буквами; один автор —
 * одна подпись; «о чём» не называет саму книгу; годы по порядку; у каждого вопроса верный ответ среди вариантов, варианты
 * разные; «раньше / позже» и «по порядку» — только книги, чьи периоды не пересекаются; спорные даты — без вопросов «когда»;
 * экзамен, повторение и слияние прогресса.
 */
import { JEWISH } from '../src/library/jewish';
import { TREE, TREE_FOOT, TREE_TOP, treeNodes } from '../src/library/tree';
import { styleErrors } from './style-rules';
import {
  EXAM_PASS,
  REVIEW_DAYS,
  answerOf,
  book,
  byTime,
  comparable,
  emptyStore,
  factsOf,
  finishExam,
  jewishYear,
  lessonsOf,
  makeExam,
  makeLesson,
  makeReview,
  mergeLibrary,
  namesAuthor,
  progressOf,
  recordAnswer,
  shelfBooks,
  shelfOpen,
  whenLabel,
  centuryOf,
  type Ctx,
  type Lang,
  type Library,
  type Question,
} from '../src/core/library';

const errors: string[] = [];
const fail = (m: string) => errors.push(m);
const LANGS: Lang[] = ['ru', 'en', 'de'];
const lib: Library = JEWISH;

// ── данные ──
// 50 книг на пяти полках (8–12 на полке) и раздел «Библиотека Хабада» — 35 трудов на пяти полках (6–8 на полке)
if (lib.books.length !== 85) fail(`books: ${lib.books.length}, not 85`);
if (lib.shelves.length !== 10) fail(`shelves: ${lib.shelves.length}`);
if (lib.shelves.findIndex((s) => s.section) !== 5) fail('the Chabad section starts on shelf 6');
const ids = new Set<string>();
const authors = new Map<string, string>();
for (const b of lib.books) {
  if (ids.has(b.id)) fail(`${b.id}: twice`);
  ids.add(b.id);
  if (!/^[א-ת׳״״׳ —,]+$/.test(b.he)) fail(`${b.id}: he «${b.he}» — only letters`);
  if (!/^[א-ת׳״״׳ —,]+$/.test(b.ah)) fail(`${b.id}: ah «${b.ah}» — only letters`);
  for (const f of ['t', 'mean', 'a', 'af', 'dn', 'pl', 's', 'm', 'f'] as const)
    for (const l of LANGS) {
      const v = b[f][l];
      if (!v || !v.trim()) fail(`${b.id}.${f}.${l}: empty`);
      if (/[.]$/.test(v) && f !== 'dn' && f !== 'af') fail(`${b.id}.${f}.${l}: no period at the end («${v.slice(-20)}»)`);
      if (l !== 'ru' && /[а-яё]/i.test(v)) fail(`${b.id}.${f}.${l}: Cyrillic`);
      if (l === 'ru' && /[a-z]{3}/i.test(v.replace(/\b[IVXLC]+\b/g, ''))) fail(`${b.id}.${f}.${l}: Latin «${v}»`);
      if (l !== 'ru') for (const e of styleErrors(l, v)) fail(`${b.id}.${f}.${l}: ${e}`);
      // Имена: как в проекте
      if (/\bGod\b|\bGott\b|\bБог\b|\bГосподь\b/.test(v)) fail(`${b.id}.${f}.${l}: the Name written out`);
    }
  const prev = authors.get(b.ak);
  if (prev !== undefined && prev !== b.a.ru) fail(`${b.id}: author key ${b.ak} — «${b.a.ru}» ≠ «${prev}»`);
  authors.set(b.ak, b.a.ru);
  if (b.d.from > b.d.to) fail(`${b.id}: years ${b.d.from} > ${b.d.to}`);
  // «о чём» не должно называть саму книгу: это вопрос «Какая это книга?»
  for (const l of LANGS) {
    const title = b.t[l].replace(/^(The|Der|Die|Das) /, '').toLowerCase();
    if (title.length > 3 && b.s[l].toLowerCase().includes(title)) fail(`${b.id}.s.${l}: names the book itself`);
    // название не называет автора: иначе вопрос «Какую книгу написал …?» отвечен в самом варианте
    const author = b.a[l].replace(/^(the|der|die|das|рав|rabbi|раби) /i, '').toLowerCase();
    if (author.length > 3 && b.t[l].toLowerCase().includes(author) && !namesAuthor(b)) fail(`${b.id}.t.${l}: the title names its author «${b.a[l]}»`);
  }
}
for (let s = 0; s < lib.shelves.length; s++) {
  const n = shelfBooks(lib, s).length;
  if (s < 5 ? n < 8 || n > 12 : n < 6 || n > 8) fail(`shelf ${s}: ${n} books`);
  if (s >= 5 && shelfBooks(lib, s).some((b) => !b.id.startsWith('c-'))) fail(`shelf ${s}: a Chabad shelf with a book of the general library`);
  if (shelfBooks(lib, s, true).length !== 4) fail(`shelf ${s}: ${shelfBooks(lib, s, true).length} children's books, not 4`);
}
// еврейский год: 188 → 3948, −1313 → 2448 (как в «Цепочке» и хронологии)
if (jewishYear(188) !== 3948 || jewishYear(-1313) !== 2448 || jewishYear(475) !== 4235) fail('jewishYear');
if (whenLabel(book(lib, 'kitzur'), 'ru') !== '1864') fail(`whenLabel kitzur: ${whenLabel(book(lib, 'kitzur'), 'ru')}`);
if (whenLabel(book(lib, 'tosafot'), 'ru') !== 'XII–XIII века') fail(`whenLabel tosafot: ${whenLabel(book(lib, 'tosafot'), 'ru')}`);
if (whenLabel(book(lib, 'torah'), 'ru') !== '1313–1273 до н. э.') fail(`whenLabel torah: ${whenLabel(book(lib, 'torah'), 'ru')}`);
if (whenLabel(book(lib, 'rashi'), 'en', true) !== '11th–12th centuries') fail(`whenLabel rashi kids: ${whenLabel(book(lib, 'rashi'), 'en', true)}`);
if (comparable(book(lib, 'zohar'), book(lib, 'tanya'))) fail('a disputed date is comparable');
if (comparable(book(lib, 'mishnah-berurah'), book(lib, 'aruch-hashulchan'))) fail('overlapping periods are comparable');

// ── вопросы ──
function checkQ(c: Ctx, q: Question, where: string) {
  // ответ не в самом вопросе: в «Какую книгу написал X?» ни одно название не называет X
  if (q.t === 'author' || q.t === 'work' || q.t === 'pairs')
    for (const id of q.t === 'pairs' ? q.ids : q.t === 'work' ? [q.b, ...q.opts] : [q.b]) if (namesAuthor(book(c.lib, id))) fail(`${where}: ${id} — its title names its author`);
  const label = (id: string) => {
    const b = book(lib, id);
    return q.t === 'author' || q.t === 'work' ? b.ak : q.t === 'when' ? whenLabel(b, c.lang, c.kids) : b.id;
  };
  switch (q.t) {
    case 'card':
      return;
    case 'author':
    case 'work':
    case 'when':
    case 'byYear':
    case 'about': {
      if (!q.opts.includes(q.b)) fail(`${where}: the answer is not among the options`);
      const labels = q.opts.map(label);
      if (new Set(labels).size !== labels.length) fail(`${where}: ${q.t} — same options ${labels.join(' | ')}`);
      if (q.opts.length !== (c.kids ? 3 : 4) && q.t !== 'when' && q.t !== 'byYear') fail(`${where}: ${q.t} — ${q.opts.length} options`);
      if (q.opts.length < 2) fail(`${where}: ${q.t} — one option`);
      if ((q.t === 'when' || q.t === 'byYear') && book(lib, q.b).d.k === 'disputed') fail(`${where}: «when» about a disputed date`);
      if (q.t === 'when' || q.t === 'byYear')
        for (const o of q.opts)
          if (o !== q.b && !comparable(book(lib, o), book(lib, q.b))) fail(`${where}: ${q.t} — ${o} overlaps ${q.b}`);
      if (c.kids && (q.t === 'when' || q.t === 'byYear'))
        for (const o of q.opts) if (o !== q.b && centuryOf(book(lib, o).d.to) >= centuryOf(book(lib, q.b).d.from) && centuryOf(book(lib, q.b).d.to) >= centuryOf(book(lib, o).d.from)) fail(`${where}: kids ${q.t} — same century ${o} / ${q.b}`);
      return;
    }
    case 'earlier': {
      const [a, b] = q.pair.map((id) => book(lib, id));
      if (!comparable(a, b)) fail(`${where}: earlier — ${a.id} and ${b.id} overlap`);
      if (answerOf(q, lib) !== byTime(lib, q.pair)[0]) fail(`${where}: earlier — wrong answer`);
      return;
    }
    case 'order':
      if (q.ids.length < 4) fail(`${where}: order — ${q.ids.length}`);
      for (const a of q.ids) for (const b of q.ids) if (a !== b && !comparable(book(lib, a), book(lib, b))) fail(`${where}: order — ${a} / ${b} overlap`);
      return;
    case 'pairs': {
      const aks = q.ids.map((id) => book(lib, id).ak);
      if (new Set(aks).size !== aks.length) fail(`${where}: pairs — the same author twice`);
      return;
    }
    case 'fix': {
      const b = book(lib, q.b);
      const f = book(lib, q.from);
      if (q.wrong === 'a' && f.ak === b.ak) fail(`${where}: fix — same author`);
      if (q.wrong === 'd' && whenLabel(f, c.lang) === whenLabel(b, c.lang)) fail(`${where}: fix — same date`);
      if (q.wrong === 'd' && b.d.k === 'disputed') fail(`${where}: fix — disputed date`);
      if (q.wrong === 's' && f.id === b.id) fail(`${where}: fix — same book`);
    }
  }
}

let asked = 0;
for (const kids of [false, true])
  for (const lang of LANGS) {
    const c: Ctx = { lib, kids, lang };
    for (let s = 0; s < lib.shelves.length; s++) {
      for (let attempt = 0; attempt < 12; attempt++) {
        lessonsOf(kids).forEach((k, idx) => {
          const qs = makeLesson(c, s, k, attempt);
          if (qs.length < 4) fail(`${lang}${kids ? '/kids' : ''} shelf ${s} ${k}: ${qs.length} steps`);
          qs.forEach((q, n) => checkQ(c, q, `${lang}${kids ? '/kids' : ''} shelf ${s} lesson ${idx} #${n}`));
          asked += qs.length;
        });
        const exam = makeExam(c, s, attempt);
        if (exam.length < (kids ? 8 : 10)) fail(`${lang}${kids ? '/kids' : ''} shelf ${s} exam: ${exam.length} questions`);
        exam.forEach((q, n) => checkQ(c, q, `${lang}${kids ? '/kids' : ''} shelf ${s} exam #${n}`));
        // every book of the shelf is asked about in the exam
        const covered = new Set(exam.flatMap((q) => factsOf(q).map(([b]) => b)));
        for (const b of shelfBooks(lib, s, kids)) if (!covered.has(b.id)) fail(`${lang}${kids ? '/kids' : ''} shelf ${s} exam: nothing on ${b.id}`);
        asked += exam.length;
      }
      // every book of the shelf has a card in the lessons
      const cards = new Set(lessonsOf(kids).flatMap((k) => makeLesson(c, s, k)).filter((q) => q.t === 'card').map((q) => (q as { b: string }).b));
      for (const b of shelfBooks(lib, s, kids)) if (!cards.has(b.id)) fail(`${lang}${kids ? '/kids' : ''} shelf ${s}: no card for ${b.id}`);
    }
  }

// ── прогресс ──
const c: Ctx = { lib, kids: false, lang: 'ru' };
let st = emptyStore();
const q0 = makeLesson(c, 0, 'who')[0];
st = recordAnswer(st, q0, false, 100);
const key = `${factsOf(q0)[0][0]}:${factsOf(q0)[0][1]}`;
if (JSON.stringify(st.r[key]) !== JSON.stringify([1, 101])) fail(`a mistake — box 1 tomorrow: ${JSON.stringify(st.r[key])}`);
if (makeReview(c, st, 100).length) fail('review before its day');
if (makeReview(c, st, 101).length !== 1) fail('review on its day');
st = recordAnswer(st, q0, true, 101, true);
if (JSON.stringify(st.r[key]) !== JSON.stringify([2, 101 + REVIEW_DAYS[1]])) fail(`review right — box 2: ${JSON.stringify(st.r[key])}`);
st = recordAnswer(st, q0, false, 104, true);
if (st.r[key][0] !== 1) fail('review wrong — one box back');
for (let d = 0, day = 200; d < 5; d++, day += 70) st = recordAnswer(st, q0, true, day, true);
if (st.r[key]) fail('after five reviews — out of the review');
if (shelfOpen(st, lib, 1, false)) fail('shelf 2 open before the exam of shelf 1');
st = finishExam(st, lib, 0, false, Math.round(EXAM_PASS * 100) - 1, 300);
if (shelfOpen(st, lib, 1, false)) fail('shelf 2 open after a failed exam');
st = finishExam(st, lib, 0, false, 90, 301);
if (!shelfOpen(st, lib, 1, false)) fail('shelf 2 closed after a passed exam');
if (progressOf(lib, st, false).learned !== 12) fail(`a passed exam — 12 books learned: ${progressOf(lib, st, false).learned}`);
if (progressOf(lib, st, true).passed !== 0) fail('the children have their own exams');
for (let s = 1; s < lib.shelves.length; s++) st = finishExam(st, lib, s, false, 85, 302 + s);
const p = progressOf(lib, st, false);
if (!p.finished || p.learned !== 85 || p.doneDay !== 302 + lib.shelves.length - 1) fail(`the course finished: ${JSON.stringify(p)}`);
// слияние: всё отвеченное из обеих, лучший экзамен, первая сдача — раньше
const a = finishExam(emptyStore(), lib, 2, false, 70, 10);
const b = finishExam(finishExam(emptyStore(), lib, 2, false, 95, 20), lib, 3, false, 82, 30);
const m = mergeLibrary(a, b);
if (JSON.stringify(m.x['jewish:2']) !== JSON.stringify([95, 20]) || !m.x['jewish:3']) fail(`merge exams: ${JSON.stringify(m.x)}`);
const m2 = mergeLibrary({ ...emptyStore(), r: { 'tanya:a': [3, 50] } }, { ...emptyStore(), r: { 'tanya:a': [1, 40] }, b: { tanya: 4 } });
if (JSON.stringify(m2.r['tanya:a']) !== JSON.stringify([1, 40]) || m2.b.tanya !== 4) fail(`merge review: ${JSON.stringify(m2)}`);

// «Цепь передачи Торы»: каждый id — книга курса, у каждого узла — иврит и названия на ru/en/de
for (const n of treeNodes()) {
  if (n.id && !lib.books.some((b) => b.id === n.id)) fail(`tree: no book ${n.id}`);
  for (const l of ['ru', 'en', 'de'] as const) if (!n.t[l] || (n.sub && !n.sub[l])) fail(`tree: ${n.he} ${l}`);
  if (!/[\u05D0-\u05EA]/.test(n.he)) fail(`tree: ${n.he} not Hebrew`);
}
for (const f of [TREE_TOP, ...TREE_FOOT]) for (const l of ['ru', 'en', 'de'] as const) if (!f.t[l] || !f.ref[l]) fail(`tree: quote ${l}`);
if (TREE.length < 10) fail('tree: tiers');

if (errors.length) {
  console.error(`✗ library: ${errors.length} problems\n  ${[...new Set(errors)].slice(0, 40).join('\n  ')}`);
  process.exit(1);
}
console.log(`✓ library: ${lib.books.length} books on ${lib.shelves.length} shelves, ${asked} questions in lessons and exams (ru/en/de, adults and children), review and merge`);
