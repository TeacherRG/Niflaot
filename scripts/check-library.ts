/**
 * «Еврейская библиотека» (src/core/library.ts, src/library/jewish.ts): данные книг и все уроки, экзамены и повторения.
 * Проверяет: 75 книг (40 на пяти полках и раздел «Библиотека Хабада» — 35 на пяти, 6–8 на полке), по 8 на полку общих и по 4 в детской программе; поля на ru/en/de; иврит — только буквами; один автор —
 * одна подпись; «о чём» не называет саму книгу; годы по порядку; у каждого вопроса верный ответ среди вариантов, варианты
 * разные; «раньше / позже» и «по порядку» — только книги, чьи периоды не пересекаются; спорные даты — без вопросов «когда»;
 * экзамен, повторение и слияние прогресса.
 */
import { JEWISH } from '../src/library/jewish';
import { bookFits, makeBookPuzzle } from '../src/core/bookGroups';
import { THEMES, quartetsOf } from '../src/core/libraryQuartets';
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
  INTRO_SIZE,
  askShelfOrder,
  blitzBooks,
  blitzQuestion,
  bookLearned,
  bookOfDay,
  examFollowUp,
  finishLesson,
  finishPlacement,
  introParts,
  lessonDone,
  levelOf,
  makePlacement,
  nOpts,
  nextLevel,
  placed,
  seedReviews,
  typedRight,
  type Ctx,
  type Lang,
  type Library,
  type Question,
} from '../src/core/library';

const errors: string[] = [];
const fail = (m: string) => errors.push(m);
const LANGS: Lang[] = ['ru', 'en', 'de', 'uk'];
const cyr = (l: Lang) => l === 'ru' || l === 'uk';
const lib: Library = JEWISH;

// ── данные ──
// 57 книг на пяти полках (8–14 на полке) и раздел «Библиотека Хабада» — 35 трудов на пяти полках (6–8 на полке)
if (lib.books.length !== 92) fail(`books: ${lib.books.length}, not 92`);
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
      if (!cyr(l) && /[а-яёіїєґ]/i.test(v)) fail(`${b.id}.${f}.${l}: Cyrillic`);
      if (l === 'uk' && /[ыэъё]/i.test(v)) fail(`${b.id}.${f}.uk: Russian letters «${v}»`);
      if (cyr(l) && /[a-z]{3}/i.test(v.replace(/\b[IVXLC]+\b/g, ''))) fail(`${b.id}.${f}.${l}: Latin «${v}»`);
      if (!cyr(l)) for (const e of styleErrors(l as 'en' | 'de', v)) fail(`${b.id}.${f}.${l}: ${e}`);
      // Имена: как в проекте
      if (/\bGod\b|\bGott\b|\bБог\b|\bГосподь\b|Бог[аиуо]?\b|Госпо[дн]/.test(v)) fail(`${b.id}.${f}.${l}: the Name written out`);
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
    const author = b.a[l].replace(/^(the|der|die|das|рав|rabbi|раби|рабі) /i, '').toLowerCase();
    if (author.length > 3 && b.t[l].toLowerCase().includes(author) && !namesAuthor(b)) fail(`${b.id}.t.${l}: the title names its author «${b.a[l]}»`);
  }
}
for (let s = 0; s < lib.shelves.length; s++) {
  const n = shelfBooks(lib, s).length;
  if (s < 5 ? n < 8 || n > 14 : n < 6 || n > 8) fail(`shelf ${s}: ${n} books`);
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
      if (q.opts.length !== nOpts(c) && q.t !== 'when' && q.t !== 'byYear') fail(`${where}: ${q.t} — ${q.opts.length} options, not ${nOpts(c)}`);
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
    case 'type':
      if (namesAuthor(book(lib, q.b))) fail(`${where}: type — the title names the author`);
      if (!typedRight(book(lib, q.b).a[c.lang], book(lib, q.b))) fail(`${where}: type — its own author is not accepted`);
      return;
    case 'order':
      if (q.ids.length < 3) fail(`${where}: order — ${q.ids.length}`);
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
  for (const lang of LANGS)
    for (const level of [1, 2, 3] as const) {
      const c: Ctx = { lib, kids, lang, level };
      const tag = `${lang}${kids ? '/kids' : ''}/L${level}`;
      for (let s = 0; s < lib.shelves.length; s++) {
        const lessons = lessonsOf(lib, s, kids);
        for (let attempt = 0; attempt < 6; attempt++) {
          lessons.forEach((ref, idx) => {
            const qs = makeLesson(c, s, ref, attempt);
            if (qs.length < 4) fail(`${tag} shelf ${s} ${ref.k}${ref.part}: ${qs.length} steps`);
            // урок — не больше 16 шагов, знакомство — не больше INTRO_SIZE новых книг
            if (qs.length > 16) fail(`${tag} shelf ${s} ${ref.k}${ref.part}: ${qs.length} steps — too long`);
            if (qs.filter((q) => q.t === 'card').length > INTRO_SIZE) fail(`${tag} shelf ${s} ${ref.k}${ref.part}: more than ${INTRO_SIZE} new books`);
            if (ref.k === 'who' && level === 3 && !kids && !qs.some((q) => q.t === 'type') && attempt === 0) fail(`${tag} shelf ${s}: no «type the author» on the hard level`);
            if (level < 3 && qs.some((q) => q.t === 'type')) fail(`${tag} shelf ${s}: «type» below the hard level`);
            qs.forEach((q, n) => checkQ(c, q, `${tag} shelf ${s} lesson ${idx} #${n}`));
            asked += qs.length;
          });
          const exam = makeExam(c, s, attempt);
          if (exam.length < (kids ? 8 : 10)) fail(`${tag} shelf ${s} exam: ${exam.length} questions`);
          exam.forEach((q, n) => {
            checkQ(c, q, `${tag} shelf ${s} exam #${n}`);
            const f = examFollowUp(c, q, attempt);
            if (f) {
              checkQ(c, f, `${tag} shelf ${s} exam follow-up #${n}`);
              if (factsOf(f)[0][0] !== factsOf(q)[0][0] || factsOf(f)[0][1] === factsOf(q)[0][1]) fail(`${tag} shelf ${s}: follow-up not on another fact of the same book`);
            }
          });
          // every book of the shelf is asked about in the exam
          const covered = new Set(exam.flatMap((q) => factsOf(q).map(([b]) => b)));
          for (const b of shelfBooks(lib, s, kids)) if (!covered.has(b.id)) fail(`${tag} shelf ${s} exam: nothing on ${b.id}`);
          asked += exam.length;
        }
        // every book of the shelf has a card in the lessons; parts of the introduction cover the shelf once
        const cards = lessons.flatMap((ref) => makeLesson(c, s, ref)).filter((q) => q.t === 'card').map((q) => (q as { b: string }).b);
        for (const b of shelfBooks(lib, s, kids)) if (cards.filter((x) => x === b.id).length !== 1) fail(`${tag} shelf ${s}: ${cards.filter((x) => x === b.id).length} cards for ${b.id}`);
        const so = askShelfOrder(c, s);
        if (so) checkQ(c, so, `${tag} shelf ${s} whole-shelf order`);
      }
      const pl = makePlacement(c);
      if (pl.length < lib.shelves.length * (kids ? 2 : 3)) fail(`${tag}: placement — ${pl.length} questions`);
      pl.forEach((q, n) => checkQ(c, q, `${tag} placement #${n}`));
      for (let n = 0; n < 40; n++) checkQ(c, blitzQuestion(c, blitzBooks(lib, emptyStore(), kids), n, 7), `${tag} blitz #${n}`);
    }
// части знакомства: поровну, не больше INTRO_SIZE
for (let n = 1; n <= 20; n++) {
  const parts = introParts(n);
  if (parts.at(-1)![1] !== n || parts.some(([a, b]) => b - a > INTRO_SIZE || b - a < 1)) fail(`introParts(${n}): ${JSON.stringify(parts)}`);
}
// «Книга дня»: одна на день, верный ответ среди вариантов
for (let d = 0; d < 60; d++)
  for (const kids of [false, true]) {
    const { b, opts } = bookOfDay(lib, kids, 20000 + d);
    if (!opts.includes(b.id) || new Set(opts).size !== opts.length || opts.length !== (kids ? 4 : 6)) fail(`book of the day ${d}: ${opts}`);
    if (kids && !b.kid) fail(`book of the day ${d}: not a children's book`);
  }
// «Четвёрки: книги»: 730 дней, у взрослых и детей — 16 разных книг, каждая подходит ровно к одной из четырёх групп
for (const kids of [false, true])
  for (let n = 1; n <= 730; n++) {
    const pz = makeBookPuzzle(lib, kids, n);
    const ids = pz.groups.flatMap((g) => g.ids);
    if (pz.groups.length !== 4 || new Set(ids).size !== 16 || pz.order.length !== 16) fail(`book groups ${n}: ${JSON.stringify(pz.groups)}`);
    for (const id of ids) {
      const b = book(lib, id);
      if (kids && !b.kid) fail(`book groups ${n}: ${id} not for children`);
      if (pz.groups.filter((g) => bookFits(g, b)).length !== 1) fail(`book groups ${n}: ${id} fits ${pz.groups.filter((g) => bookFits(g, b)).length} groups`);
    }
    if (new Set(pz.groups.map((g) => g.kind)).size < 3) fail(`book groups ${n}: fewer than 3 kinds`);
  }
// «Четвёрки» на бумаге: по 4 книги, каждая книга — один раз; «главные книги» — детская программа каждой полки; темы — книги курса
for (const kind of ['main', 'themes'] as const) {
  const qs = quartetsOf(lib, kind);
  const ids = qs.flatMap((q) => q.books.map((b) => b.id));
  if (new Set(ids).size !== ids.length || qs.some((q) => q.books.length !== 4)) fail(`quartets ${kind}: a book twice or not four`);
  if (kind === 'main' && (qs.length !== lib.shelves.length || ids.some((id) => !book(lib, id).kid) || qs.some((q) => q.books.some((b) => b.shelf !== q.shelf)))) fail('quartets: the main deck — the children\'s books of every shelf');
  if (kind === 'themes' && qs.length < 16) fail(`quartets: ${qs.length} themes`);
  if (qs.some((q, k) => q.n !== k + 1 || !q.name.ru || !q.name.en || !q.name.de)) fail('quartets: numbers or names');
}
for (const th of THEMES) for (const id of th.ids) if (!lib.books.some((b) => b.id === id)) fail(`quartets: no book ${id}`);
// вписать автора: имя на любом языке, без «рабби» и с «г» вместо «ґ»; чужое имя — нет
const rambam = book(lib, 'mishneh-torah');
for (const ok of ['Рамбам', 'рамбам', 'Rambam', 'Моше бен Маймон', 'рабби Моше бен Маймон']) if (!typedRight(ok, rambam)) fail(`type: «${ok}» not accepted for ${rambam.id}`);
for (const no of ['Раши', 'Моше бен Нахман', '', 'рабби']) if (typedRight(no, rambam)) fail(`type: «${no}» accepted for ${rambam.id}`);
const sa = book(lib, 'shulchan-aruch');
if (!typedRight('Йосеф Каро', sa) || !typedRight('каро', sa)) fail('type: «Каро»');
const kuz = book(lib, 'kuzari');
if (!typedRight('Йегуда га-Леви', kuz)) fail('type: «г» for «ґ»');

// ── прогресс: повторяется и выученное ──
const c: Ctx = { lib, kids: false, lang: 'ru' };
let st = emptyStore();
const q0 = makeLesson(c, 0, { k: 'who', part: 0 })[0];
const key = `${factsOf(q0)[0][0]}:${factsOf(q0)[0][1]}`;
st = recordAnswer(st, q0, true, 100, false, 1);
if (JSON.stringify(st.r[key]) !== JSON.stringify([2, 100 + REVIEW_DAYS[1], 1])) fail(`right the first time — review in 3 days: ${JSON.stringify(st.r[key])}`);
st = recordAnswer(st, q0, false, 103, true, 2);
if (JSON.stringify(st.r[key]) !== JSON.stringify([1, 104, 2])) fail(`a mistake — box 1 tomorrow: ${JSON.stringify(st.r[key])}`);
if (makeReview(c, st, 103).length) fail('review before its day');
if (makeReview(c, st, 104).length !== 1) fail('review on its day');
st = recordAnswer(st, q0, true, 104, true, 3);
if (st.r[key][0] !== 2) fail('review right — box 2');
for (let d = 0, day = 200; d < 8; d++, day += 130) st = recordAnswer(st, q0, true, day, true, 10 + d);
if (!st.r[key] || st.r[key][0] !== REVIEW_DAYS.length || st.r[key][1] - st.r[key][2]! === 0) fail(`learned stays in the review: ${JSON.stringify(st.r[key])}`);
// забытый факт — книга не изучена, пока не отвечено снова
const fb = book(lib, factsOf(q0)[0][0]);
let full = { ...emptyStore(), b: { [fb.id]: 7 } };
if (!bookLearned(full, fb)) fail('all facts right — learned');
full = recordAnswer(full, q0, false, 50, true);
if (bookLearned(full, fb)) fail('a forgotten fact — the book is not learned');
// выученное раньше — встаёт в повторение
const old = seedReviews({ ...emptyStore(), b: { [fb.id]: 7 } }, lib, 500);
const seeded = Object.keys(old.r).filter((k) => k.startsWith(fb.id + ':'));
if (!seeded.length || seeded.some((k) => old.r[k][1] <= 500 || old.r[k][1] > 522)) fail(`seed reviews: ${JSON.stringify(old.r)}`);
if (seedReviews(old, lib, 500) !== old) fail('seed reviews twice');
// экзамен засчитывает только то, о чём спросил
if (shelfOpen(st, lib, 1, false)) fail('shelf 2 open before the exam of shelf 1');
st = finishExam(st, lib, 0, false, Math.round(EXAM_PASS * 100) - 1, 300);
if (shelfOpen(st, lib, 1, false)) fail('shelf 2 open after a failed exam');
st = finishExam(st, lib, 0, false, 90, 301);
if (!shelfOpen(st, lib, 1, false)) fail('shelf 2 closed after a passed exam');
if (progressOf(lib, st, false).learned > 1) fail(`a passed exam does not mark every book: ${progressOf(lib, st, false).learned}`);
if (progressOf(lib, st, true).passed !== 0) fail('the children have their own exams');
for (let s = 1; s < lib.shelves.length; s++) st = finishExam(st, lib, s, false, 92, 302 + s);
const p = progressOf(lib, st, false);
if (!p.finished || p.doneDay !== 302 + lib.shelves.length - 1) fail(`the course finished: ${JSON.stringify(p)}`);
// старая разметка уроков: «Знакомство 1» (первая половина полки) — первые части знакомства
const legacy = { ...emptyStore(), l: { 'jewish:0': 1 | 4 } };
const refs0 = lessonsOf(lib, 0, false);
const firstHalf = Math.ceil(shelfBooks(lib, 0).length / 2);
refs0.forEach((ref, idx) => {
  const [a, b] = introParts(shelfBooks(lib, 0).length)[ref.part];
  const want = ref.k === 'who' || (ref.k === 'intro' && b <= firstHalf);
  if (ref.k !== 'intro' && ref.k !== 'who' && lessonDone(legacy, lib, 0, false, idx)) fail(`legacy lesson ${ref.k} done`);
  if ((ref.k === 'intro' || ref.k === 'who') && lessonDone(legacy, lib, 0, false, idx) !== want) fail(`legacy lesson ${ref.k}${ref.part} (${a}–${b})`);
});
if (!lessonDone(finishLesson(emptyStore(), lib, 0, false, 2), lib, 0, false, 2)) fail('finishLesson');
// уровень: от 90 % — выше, меньше 60 % — ниже, коротко — не меняется
if (levelOf(nextLevel(emptyStore(), 10, 9)) !== 3 || levelOf(nextLevel(emptyStore(), 10, 5)) !== 1 || levelOf(nextLevel(emptyStore(), 4, 0)) !== 2) fail('level');
// входной тест: полка со всеми верными ответами — «знаете», следующая открыта; уровень — по проценту
const pst = finishPlacement(emptyStore(), lib, false, [[0, true], [0, true], [1, true], [1, false], [2, false]], 700, 5);
if (!placed(pst, lib, 0, false) || placed(pst, lib, 1, false) || !shelfOpen(pst, lib, 1, false) || shelfOpen(pst, lib, 2, false) || levelOf(pst) !== 2) fail(`placement: ${JSON.stringify(pst)}`);
// полка «знаете» — только подряд с первой: удачные ответы на дальней полке её не открывают
const pst2 = finishPlacement(emptyStore(), lib, false, [[0, false], [5, true], [5, true], [5, true]], 700, 5);
if (lib.shelves.some((_, i) => placed(pst2, lib, i, false))) fail('placement: a far shelf placed after a mistake on the first');
// слияние: всё отвеченное из обеих, лучший экзамен, первая сдача — раньше
const a = finishExam(emptyStore(), lib, 2, false, 70, 10);
const b = finishExam(finishExam(emptyStore(), lib, 2, false, 95, 20), lib, 3, false, 82, 30);
const m = mergeLibrary(a, b);
if (JSON.stringify(m.x['jewish:2']) !== JSON.stringify([95, 20]) || !m.x['jewish:3']) fail(`merge exams: ${JSON.stringify(m.x)}`);
// повторение: позднее отвеченное важнее (раньше меньшая коробка затирала успехи другого устройства); без времени — меньшая коробка
const m2 = mergeLibrary({ ...emptyStore(), r: { 'tanya:a': [3, 50, 900] } }, { ...emptyStore(), r: { 'tanya:a': [1, 40, 800] }, b: { tanya: 4 } });
if (JSON.stringify(m2.r['tanya:a']) !== JSON.stringify([3, 50, 900]) || m2.b.tanya !== 4) fail(`merge review: ${JSON.stringify(m2)}`);
const m3 = mergeLibrary({ ...emptyStore(), r: { 'tanya:a': [3, 50] } }, { ...emptyStore(), r: { 'tanya:a': [1, 40] } });
if (JSON.stringify(m3.r['tanya:a']) !== JSON.stringify([1, 40])) fail(`merge old review: ${JSON.stringify(m3)}`);
const m4 = mergeLibrary({ ...emptyStore(), lv: [3, 10], bd: { 'jewish:1': 2 }, bz: 7, L: { 'jewish:0': 1 } }, { ...emptyStore(), lv: [1, 20], bd: { 'jewish:1': 4 }, bz: 9, L: { 'jewish:0': 256 }, p: { 'jewish:3': 5 } });
if (levelOf(m4) !== 1 || m4.bd!['jewish:1'] !== 2 || m4.bz !== 9 || m4.L!['jewish:0'] !== 257 || !m4.p!['jewish:3']) fail(`merge new fields: ${JSON.stringify(m4)}`);

// «Цепь передачи Торы»: каждый id — книга курса, у каждого узла — иврит и названия на ru/en/de
for (const n of treeNodes()) {
  if (n.id && !lib.books.some((b) => b.id === n.id)) fail(`tree: no book ${n.id}`);
  for (const l of LANGS) if (!n.t[l] || (n.sub && !n.sub[l])) fail(`tree: ${n.he} ${l}`);
  if (!/[\u05D0-\u05EA]/.test(n.he)) fail(`tree: ${n.he} not Hebrew`);
}
for (const f of [TREE_TOP, ...TREE_FOOT]) for (const l of LANGS) if (!f.t[l] || !f.ref[l]) fail(`tree: quote ${l}`);
if (TREE.length < 10) fail('tree: tiers');

if (errors.length) {
  console.error(`✗ library: ${errors.length} problems\n  ${[...new Set(errors)].slice(0, 40).join('\n  ')}`);
  process.exit(1);
}
console.log(`✓ library: ${lib.books.length} books on ${lib.shelves.length} shelves, ${asked} questions in lessons and exams (ru/en/de/uk, adults and children), review and merge`);
