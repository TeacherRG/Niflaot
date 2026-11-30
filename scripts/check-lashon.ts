/**
 * «Святой язык — уроки» (src/core/lashon.ts; часть npm run check): на всех языках, у детей (буквы и слова Торы) и у
 * взрослых (буквы и слова Танаха) каждый урок каждого юнита на каждом уровне собирается много раз, и у каждого задания:
 *  - «выбрать» — 4 разных варианта, верный ровно один, у слов — без похожих (`alike`: один перевод не содержит другой);
 *  - «пары» — 3–5 пар, переводы и иврит разные;
 *  - «собери» — плитки содержат ответ, из ответа получается слово / фраза / стих («Составьте стих»: короткий, 3–8 слов, с переводом, со словом урока); у слова — без Имён через ׳ и -;
 *  - «пропущенная буква» — 4 разных варианта, верный — та самая буква слова;
 *  - «корень» — 4 разных корня, верный — корень слова;
 * уроки с новым — по порядку, без слов из «Моих слов» / «Слов Торы» и уже встреченных; экзамен за юнит — без знакомства, слова всего юнита; юнит — буквы (2), глава Торы, уровень из 50 слов Танаха; урок с новым знакомит со всеми своими словами; урок — от 6 до 20 заданий; слияние прогресса (src/core/sync.ts) — больше из двух.
 */
import { LESSONS } from '../src/lessons';
import { torahWords } from '../src/core/torahWords';
import { abcUnits, alike, clusters, core, isRight, nearlyRight, finishLesson, isDone, isOpen, itemsOf, migrateUnitKeys, reviewsOf, withHearing, torahCoreUnits, CORE_UNIT, makeExam, makeLesson, newItems, nextPart, passExam, readCourse, EXAM_ITEMS, dueItems, weakItems, weakUnit, dayNo, SPACING, WARM, type CourseStore, torahVerses, verseOf, VERSE_MAX, VERSE_MAX_KIDS, VERSE_MIN, type Item, type Known, tanakhUnits, torahUnits, type Exercise, type Unit } from '../src/core/lashon';
import { exampleOf, type Dict, type Word } from '../src/core/words';
import { readWordUnits, ruleUnits, syllableUnits, syllables, vowelUnits, TRANSLIT_WORDS } from '../src/core/lashonRead';
import torahCore from '../src/lashon/torah-core.json';
import { readFileSync } from 'node:fs';
import { carriers, formUnits, type PVerse } from '../src/core/lashonForms';
import { mergeSnapshots } from '../src/core/sync';
import { isDivineName } from '../src/core/heSpeech';
import { SOURCES, translation } from '../src/sources';
import wordsJson from '../src/tanakh/words.json';
import trRu from '../src/tanakh/words/ru.json';
import trEn from '../src/tanakh/words/en.json';
import trDe from '../src/tanakh/words/de.json';

const errors = new Set<string>();
const err = (s: string) => errors.add(s);
const TRIES = 5;

function checkEx(u: Unit, ex: Exercise, where: string) {
  const w = u.track === 'words';
  switch (ex.t) {
    case 'intro':
      if (!ex.item.he || !ex.item.tr) err(`${where}: знакомство без иврита или перевода (${ex.item.key})`);
      return;
    case 'recall':
      if (!ex.item.he || !ex.item.tr || !isRight(ex, 'yes') || isRight(ex, 'no')) err(`${where}: «вспомните сами» ${ex.item.key}`);
      if (u.track !== 'words' && u.track !== 'abc' && !ex.item.key.startsWith('pp:')) err(`${where}: «вспомните сами» в ${u.track}`);
      return;
    case 'pick': {
      const keys = ex.options.map((o) => o.key);
      const lbl = ex.options.map((o) => (ex.ask === 'tr' ? core(o.tr) : (ex.ask === 'he' || ex.ask === 'look' || ex.ask === 'hear') ? core(o.he) : ex.ask === 'value' ? String(o.value) : o.sound));
      if (ex.options.length !== 4 || new Set(keys).size !== 4 || new Set(lbl).size !== 4) err(`${where}: «выбрать» (${ex.ask}) ${ex.item.he} — не 4 разных варианта: ${lbl.join(' | ')}`);
      if (keys.filter((k) => k === ex.item.key).length !== 1 || !isRight(ex, ex.item.key)) err(`${where}: «выбрать» ${ex.item.he} — верный не один`);
      // reading: no two options read the same (or are called the same) — both would be right
      if (u.track === 'read' && new Set(ex.options.map((o) => core(o.tr))).size !== 4) err(`${where}: «выбрать» ${ex.item.he} — два варианта читаются одинаково: ${ex.options.map((o) => o.tr).join(' | ')}`);
      if (w)
        for (const o of ex.options) if (o.key !== ex.item.key && alike(o, ex.item)) err(`${where}: «выбрать» ${ex.item.he} — похожий вариант ${o.he} «${o.tr}»`);
      return;
    }
    case 'match': {
      if (ex.pairs.length < 3 || ex.pairs.length > 5) err(`${where}: «пары» — ${ex.pairs.length}`);
      if (new Set(ex.pairs.map((p) => core(p.tr))).size !== ex.pairs.length || new Set(ex.pairs.map((p) => p.he)).size !== ex.pairs.length)
        err(`${where}: «пары» — одинаковые: ${ex.pairs.map((p) => `${p.he}=${p.tr}`).join(', ')}`);
      return;
    }
    case 'build': {
      const bag = [...ex.tiles];
      for (const a of ex.answer) {
        const k = bag.indexOf(a);
        if (k < 0) err(`${where}: «собери» ${ex.item.he} — нет плитки ${a}`);
        else bag.splice(k, 1);
      }
      const made = ex.words ? ex.answer.join(' ') : ex.answer.join('');
      if (made !== ex.item.he) err(`${where}: «собери» ${ex.item.he} — из ответа выходит ${made}`);
      if (!ex.words && /[׳\-־]/.test(ex.item.he)) err(`${where}: «собери» — Имя по буквам: ${ex.item.he}`);
      if (!isRight(ex, ex.answer)) err(`${where}: «собери» ${ex.item.he} — ответ не засчитан`);
      if (nearlyRight(ex, ex.answer)) err(`${where}: «собери» ${ex.item.he} — точный ответ помечен «почти»`);
      return;
    }
    case 'gap': {
      const right = ex.parts[ex.at];
      if (ex.parts.join('') !== ex.item.he) err(`${where}: «пропуск» ${ex.item.he} — части не те`);
      if (ex.options.length !== 4 || new Set(ex.options).size !== 4 || ex.options.filter((o) => o === right).length !== 1) err(`${where}: «пропуск» ${ex.item.he} — варианты ${ex.options.join(' ')}`);
      if (ex.options.some((o) => clusters(o).length !== 1)) err(`${where}: «пропуск» ${ex.item.he} — вариант не одна буква`);
      return;
    }
    case 'find': {
      const v = ex.verse;
      if (!ex.right.length || ex.right.length >= v.words.length || ex.right.some((i) => i < 0 || i >= v.words.length)) err(`${where}: «найди в стихе» ${ex.item.he} — ответы ${ex.right.join(',')} в ${v.ref}`);
      if (!v.tr.trim() || /</.test(v.tr)) err(`${where}: «найди в стихе» ${v.ref} — нет перевода`);
      if (v.words.some((x) => /יהוה|ה׳|׳/.test(x.replace(/[\u0591-\u05C7]/g, '')))) err(`${where}: «найди в стихе» ${v.ref} — Имя на поле`);
      if (!isRight(ex, String(ex.right[0])) || isRight(ex, String(v.words.findIndex((_, i) => !ex.right.includes(i))))) err(`${where}: «найди в стихе» ${v.ref} — проверка ответа`);
      return;
    }
    case 'prefix': {
      const keys = ex.options.map((o) => o.key);
      if (ex.options.length < 3 || new Set(keys).size !== keys.length || new Set(ex.options.map((o) => o.tr)).size !== keys.length || keys.filter((k) => k === ex.item.key).length !== 1 || !isRight(ex, ex.item.key))
        err(`${where}: «приставка» ${ex.form.he} — варианты ${keys.join(' ')}`);
      // приставка: столько букв спереди, сколько в коде; окончание: спереди ничего, на конце — хоть одна буква
      // глагол: рассказ — ו и буква будущего (2), будущее — буква (1), прошедшее — спереди ничего, на конце — окончание
      const vb = ex.item.key.startsWith('vb:') ? ex.item.key[3] : '';
      const binyan = { 'vb:piel': 0, 'vb:hifil': 1, 'vb:nifal': 1, 'vb:hitpael': 2 }[ex.item.key];
      if (binyan != null ? ex.form.pre !== binyan : vb ? (vb === 'w' ? ex.form.pre !== 2 : vb === 'i' ? ex.form.pre !== 1 : ex.form.pre !== 0 || !ex.form.suf) : ex.item.key.startsWith('sf:') ? ex.form.pre !== 0 || !ex.form.suf : ex.form.pre !== ex.item.key.length - 3)
        err(`${where}: «приставка» ${ex.form.he} — длина приставки ${ex.form.pre}, окончания ${ex.form.suf ?? 0}`);
      return;
    }
    case 'base': {
      const ns = ex.options.map((o) => o.n);
      if (ex.options.length < 3 || new Set(ns).size !== ns.length || new Set(ex.options.map((o) => o.base)).size !== ns.length || ns.filter((n) => n === ex.form.n).length !== 1 || !isRight(ex, ex.form.n))
        err(`${where}: «без приставки» ${ex.form.he} — варианты ${ex.options.map((o) => o.base).join(' ')}`);
      return;
    }
    case 'root':
      if (ex.options.length !== 4 || new Set(ex.options).size !== 4 || !ex.options.includes(ex.item.root!)) err(`${where}: «корень» ${ex.item.he} — варианты ${ex.options.join(' ')}`);
      return;
  }
}

function checkUnits(units: Unit[], who: string) {
  if (!units.length) err(`${who}: нет юнитов`);
  const ids = units.map((u) => u.id);
  if (new Set(ids).size !== ids.length) err(`${who}: id юнитов повторяются`);
  for (const u of units) {
    if (!u.items.length) err(`${who} ${u.id}: пустой юнит`);
    if (u.size < 1 || u.size > 6) err(`${who} ${u.id}: новых в уроке — ${u.size}`);
    for (let k = 0; k < TRIES; k++) {
      const exam = makeExam(u);
      const where = `${who} ${u.id} экзамен`;
      if (exam.length < 8 || exam.length > 20 || exam.some((x) => x.t === 'intro')) err(`${where}: заданий ${exam.length} или есть знакомство`);
      if (new Set(exam.flatMap((x) => ('item' in x ? [x.item.key] : []))).size < Math.min(EXAM_ITEMS, u.items.length) - 1) err(`${where}: спрошено мало слов`);
      for (const ex of exam) checkEx(u, ex, where);
    }
    // the lessons in order: each brings the next new items, until none are left; then the two reviews
    const parts: Item[][] = [];
    const met: CourseStore = { s: {}, r: {}, xp: {}, w: {}, x: {} };
    for (let p = nextPart(u, met, () => false); p.length; p = nextPart(u, met, () => false)) {
      if (p.length < 3 && u.items.length >= 3) err(`${who} ${u.id}: урок с новым — ${p.length}`);
      parts.push(p);
      for (const it of p) met.s[it.key] = 1;
    }
    const lessons: [Item[] | null, boolean][] = [...parts.map((p): [Item[], boolean] => [p, false]), [null, false], [null, true]];
    lessons.forEach(([part, hard], step) => {
      for (let k = 0; k < (u.track === 'abc' || !part ? TRIES : 2); k++) {
        const lesson = makeLesson(u, part, hard);
        const where = `${who} ${u.id} урок ${step + 1}`;
        if (lesson.length < 6 || lesson.length > 20) err(`${where}: заданий ${lesson.length}`);
        if (part && part.some((it) => !lesson.some((x) => x.t === 'intro' && x.item.key === it.key))) err(`${where}: не все новые слова представлены`);
        for (const ex of lesson) checkEx(u, ex, where);
      }
    });
    // «Повторим»: questions on the items of the other units before the lesson — valid, marked, first
    const others = units.filter((x) => x !== u).flatMap((x) => x.items);
    if (others.length >= WARM) {
      const warm = others.slice(0, WARM);
      const lesson = makeLesson({ ...u, pool: [...u.pool, ...others] }, parts[0] ?? null, false, warm);
      // a word of grammar without a verse (אֵת) has no warm-up question: it is left out
      const n = lesson.findIndex((x) => !('warm' in x && x.warm));
      const head = lesson.slice(0, n < 0 ? lesson.length : n);
      const keys = head.map((x) => (x as { item?: Item }).item?.key);
      const want = warm.filter((w) => keys.includes(w.key) || !w.fn).map((w) => w.key);
      if (head.some((x) => x.t !== 'pick' && x.t !== 'recall' && x.t !== 'find') || keys.join() !== want.join()) err(`${who} ${u.id}: «Повторим» — не в начале урока`);
      for (const ex of head) checkEx(u, ex, `${who} ${u.id} «Повторим»`);
    }
  }
  // «Трудные»: a lesson of the missed items of the track — valid
  const all = units.flatMap((x) => x.items);
  const hard = weakUnit(units[0].track, all.slice(0, 8), all);
  for (let k = 0; k < 3; k++) for (const ex of makeLesson(hard, null)) checkEx(hard, ex, `${who} «Трудные»`);
}

const TR = { ru: trRu, en: trEn, de: trDe } as Record<string, Record<string, string>>;
const words = (wordsJson as unknown as { words: Word[]; total: number }).words;
for (const locale of ['ru', 'en', 'de'] as const) {
  checkUnits(abcUnits(locale), `буквы ${locale}`);
  // children: «Составьте стих» — the short Torah verses of the lessons' sources, each with a word of the unit in it
  const source = (id: string) => {
    const x = SOURCES[id];
    const tr = x && translation(x, id, locale).lines;
    return x && { torah: x.kind.en === 'Torah', ref: x.ref, title: x.title[locale] ?? x.title.en, he: x.he, tr: locale !== 'en' && tr === x.en ? [] : tr! };
  };
  const twu = torahUnits(torahWords(LESSONS, locale), torahVerses(LESSONS, source, locale));
  const kidsVerse = twu.flatMap((u) => u.items).filter((it) => it.verse);
  if (kidsVerse.length < 8) err(`слова Торы ${locale}: стихов для «Составьте стих» — ${kidsVerse.length}`);
  for (const it of kidsVerse) {
    const v = it.verse!;
    if (v.words.length < VERSE_MIN || v.words.length > VERSE_MAX_KIDS || !v.tr.trim() || /</.test(v.tr) || !/\d[:,]\d/.test(v.ref))
      err(`слова Торы ${locale}: стих ${v.ref} к ${it.he} — не тот`);
    if (!` ${v.words.join(' ')} `.includes(` ${it.he} `)) err(`слова Торы ${locale}: в стихе ${v.ref} нет слова ${it.he}`);
  }
  // Verse examples remain available on word introductions, but are no longer forced as a difficult exercise.
  checkUnits(twu, `слова Торы ${locale}`);
  const dict: Dict = { words, total: 0, rank: new Map(words.map((w, i) => [w.id, i + 1])), tr: TR[locale] };
  // «Составьте стих»: the example verses of the words (public/tanakh/words/examples-<lang>.json)
  const ex = JSON.parse(readFileSync(`public/tanakh/words/examples-${locale}.json`, 'utf8'));
  const tu = tanakhUnits(dict, (id) => verseOf(exampleOf(ex, id), locale));
  const withVerse = tu.flatMap((u) => u.items).filter((it) => it.verse);
  if (withVerse.length < 200) err(`слова Танаха ${locale}: стихов для «Составьте стих» — ${withVerse.length}`);
  for (const it of withVerse) {
    const v = it.verse!;
    if (v.words.length < VERSE_MIN || v.words.length > VERSE_MAX || !v.tr.trim() || v.words.some((w) => /[׃׀]/.test(w)))
      err(`слова Танаха ${locale}: стих ${v.ref} к ${it.he} — не тот`);
    const word = exampleOf(ex, it.key)!.he[1];
    if (!v.words.join(' ').includes(word)) err(`слова Танаха ${locale}: в стихе ${v.ref} нет слова ${word}`);
  }
  // «Формы → Приставки»: public/lashon/forms.json (scripts/lashon-forms.py) — юниты, у каждой приставки ≥ 2 настоящих формы, задания
  {
    const fu = formUnits(JSON.parse(readFileSync('public/lashon/forms.json', 'utf8')), locale);
    if (fu.length < 3) err(`формы ${locale}: юнитов ${fu.length}`);
    for (const it of fu.flatMap((u) => u.items))
      for (const f of it.forms ?? []) if (!f.tr || !f.base || /יהוה|ה׳/.test(f.he)) err(`формы ${locale}: ${f.he} — нет перевода основы или Имя`);
    checkUnits(fu, `формы ${locale}`);
    // «Глагол» (владелец, 30.11.2026): три юнита — рассказ, прошедшее, будущее; у формы — буквы приставки / окончания, глагол с переводом
    const vu = fu.filter((u) => u.id.startsWith('vb-'));
    if (vu.length !== 4 || vu.some((u) => u.stage !== 3 || u.items.length < 4)) err(`глагол ${locale}: юниты ${vu.map((u) => `${u.id}:${u.items.length}`).join(' ')}`);
    for (const it of vu.flatMap((u) => u.items)) {
      if ((it.forms?.length ?? 0) < 10) err(`глагол ${locale}: ${it.key} — форм ${it.forms?.length}`);
      for (const f of it.forms ?? []) {
        const n = (f.he.match(/[א-ת]/g) ?? []).length;
        if (!f.tr || !f.base || f.pre + (f.suf ?? 0) >= n || isDivineName(f.he)) err(`глагол ${locale}: ${f.he} (${it.key})`);
      }
      if (it.key.startsWith('vb:w') && !it.forms!.every((f) => f.he.startsWith('ו') && f.pre === 2)) err(`глагол ${locale}: ${it.key} — не вав-перевёртыш`);
    }
    // биньяны: у формы — буквы биньяна спереди (הִ, נִ, הִתְ), у פִּעֵל — точка в средней букве
    for (const it of vu[3]?.items ?? [])
      for (const f of it.forms ?? []) {
        const c = f.he.replace(/[\u0591-\u05C7]/g, '');
        const okB = it.key === 'vb:hifil' ? c.startsWith('ה') : it.key === 'vb:nifal' ? c.startsWith('נ') : it.key === 'vb:hitpael' ? c.startsWith('הת') : /^[א-ת][^א-ת]*[\u05B4\u05B5]/.test(f.he.normalize('NFD')); // פִּעֵל: под первой буквой хирик (у гортанной средней — и цере), не שְׁ / שָׁ каля
        if (!okB) err(`биньян ${locale}: ${f.he} — не ${it.key}`);
      }
    // «Предлоги с окончаниями»: семь предлогов, у каждой формы — перевод на языке сайта, все формы разные
    const pu = fu.filter((u) => u.id.startsWith('pp-'));
    const pis = pu.flatMap((u) => u.items);
    if (pu.length !== 7 || pu.some((u) => u.stage !== 4 || u.items.length < 6) || new Set(pis.map((x) => x.he)).size !== pis.length || pis.some((x) => !x.tr || !x.note))
      err(`предлоги ${locale}: ${pu.map((u) => `${u.id}:${u.items.length}`).join(' ')}`);
    for (const u of pu) if (new Set(u.items.map((x) => core(x.tr))).size !== u.items.length) err(`предлоги ${locale}: ${u.id} — два одинаковых перевода`);
    // «Окончания»: юниты sf-*, у формы — буквы окончания на конце (их меньше, чем букв слова), стихи с этим окончанием
    const su = fu.filter((u) => u.id.startsWith('sf-'));
    if (su.length < 2) err(`окончания ${locale}: юнитов ${su.length}`);
    for (const it of su.flatMap((u) => u.items)) {
      // ־כֶן в юниты не входит (две формы на весь корпус)
      for (const f of it.forms ?? []) {
        const n = (f.he.match(/[א-ת]/g) ?? []).length;
        if (!f.suf || f.suf >= n - 1 || f.pre) err(`окончания ${locale}: ${f.he} — окончание ${f.suf} из ${n} букв`);
      }
      if (!su[0].verses?.some((v) => carriers(v as PVerse, it).length)) err(`окончания ${locale}: нет стиха с ${it.he}`);
    }
  }
  // The difficult verse-building task is replaced by a visual word-recognition question.
  const sample = makeLesson(tu[0], null, true);
  const first = makeLesson(tu[0], tu[0].items.slice(0, 5));
  if (!sample.some((x) => x.t === 'pick' && x.ask === 'look') || !first.some((x) => x.t === 'pick' && x.ask === 'look'))
    err(`слова Танаха ${locale}: нет задания «Найди похожее слово» в повторении или первом уроке`);
  if (tu.reduce((a, u) => a + u.items.length, 0) !== Object.keys(TR[locale]).length) err(`слова Танаха ${locale}: не все переведённые слова в юнитах`);
  checkUnits(tu, `слова Танаха ${locale}`);
  // транслит: у первых TRANSLIT_WORDS слов Танаха — чтение (кроме Имён), латиницей / кириллицей, без иврита
  const tl = tanakhUnits(dict, undefined, locale).flatMap((u) => u.items);
  const withTr = tl.slice(0, TRANSLIT_WORDS).filter((x) => x.translit);
  if (withTr.length < TRANSLIT_WORDS - 10) err(`слова Танаха ${locale}: чтение у ${withTr.length} из ${TRANSLIT_WORDS}`);
  if (withTr.some((x) => /[\u0590-\u05FF]/.test(x.translit!))) err(`слова Танаха ${locale}: в чтении — иврит`);
  if (tl.slice(TRANSLIT_WORDS).some((x) => x.translit)) err(`слова Танаха ${locale}: чтение дальше ${TRANSLIT_WORDS}-го слова`);

  // «Чтение»: огласовки (2), слоги (5), слова по слогам (3) — у каждого элемента чтение / название
  const nk = vowelUnits(locale);
  const sy = syllableUnits(locale);
  const rw = readWordUnits(dict, locale);
  if (nk.length !== 2 || sy.length !== 5 || rw.length !== 3) err(`чтение ${locale}: юнитов ${nk.length} + ${sy.length} + ${rw.length}`);
  for (const it of [...nk, ...sy, ...rw].flatMap((u) => u.items)) if (!it.tr || /[\u0590-\u05FF]/.test(it.tr)) err(`чтение ${locale}: ${it.he} — нет чтения «${it.tr}»`);
  for (const it of nk.flatMap((u) => u.items)) if (!it.sound || !it.examples) err(`чтение ${locale}: огласовка ${it.he} — без звука или примеров`);
  for (const it of rw.flatMap((u) => u.items)) {
    if (!it.mean) err(`чтение ${locale}: слово ${it.he} — без перевода`);
    if (syllables(it.he).join('') !== it.he || syllables(it.he).length < 2) err(`чтение ${locale}: слово ${it.he} — слоги ${syllables(it.he).join(' | ')}`);
  }
  checkUnits([...nk, ...sy, ...rw], `чтение ${locale}`);
  // «Правила чтения» (владелец, 30.11.2026): пять правил, у слова — чтение, перевод и само правило
  const rl = ruleUnits(dict, locale);
  if (rl.length !== 5 || rl.some((u) => u.items.length < 6)) err(`правила чтения ${locale}: ${rl.map((u) => `${u.id}:${u.items.length}`).join(' ')}`);
  for (const it of rl.flatMap((u) => u.items)) if (!it.tr || !it.mean || !it.note || /[\u0590-\u05FF]/.test(it.tr)) err(`правила чтения ${locale}: ${it.he}`);
  if (rl[3] && !rl[3].items.every((x) => /[חע]\u05B7$/.test(x.he))) err(`правила чтения ${locale}: «вороватый» патах — ${rl[3].items.map((x) => x.he).join(' ')}`);
  checkUnits(rl, `правила чтения ${locale}`);
  // детям — «Основа»: частые слова Торы с переводом, без Имён, юниты по CORE_UNIT
  const cu = torahCoreUnits(dict, (torahCore as { ids: string[] }).ids, undefined, locale);
  if (cu.length !== Math.ceil(300 / CORE_UNIT) || cu.some((u) => u.stage !== 1)) err(`основа ${locale}: юнитов ${cu.length}`);
  if (cu.flatMap((u) => u.items).some((x) => isDivineName(x.he) || !x.tr)) err(`основа ${locale}: Имя или слово без перевода`);
  checkUnits(cu, `основа ${locale}`);
}

// слоги: шва в начале — к следующему слогу, в конце слога — молчит; холам и шурук на ו — огласовка буквы перед ним
for (const [w, want] of [
  ['בְּרֵאשִׁית', 'בְּרֵא|שִׁית'],
  ['מִדְבָּר', 'מִדְ|בָּר'],
  ['שָׁלוֹם', 'שָׁ|לוֹם'],
  ['מֶלֶךְ', 'מֶ|לֶךְ'],
  ['דְּבָרִים', 'דְּבָ|רִים'],
  ['יִשְׂרָאֵל', 'יִשְׂ|רָ|אֵל'],
] as const)
  if (syllables(w).join('|') !== want) err(`слоги ${w}: ${syllables(w).join('|')}, ожидалось ${want}`);

// «Вспомните сами» (владелец, 30.11.2026: выбор из четырёх — узнавание): в повторениях слов — не меньше четверти заданий
{
  const tu0 = tanakhUnits({ words, total: 0, rank: new Map(), tr: trRu as Record<string, string> })[0];
  for (const hard of [false, true]) {
    const l = makeLesson(tu0, null, hard);
    const n = l.filter((x) => x.t === 'recall').length;
    if (n < l.length / 4) err(`«вспомните сами»: в повторении ${n} из ${l.length}`);
  }
  if (!makeExam(tu0).some((x) => x.t === 'recall')) err('«вспомните сами»: нет в экзамене');
}

// «Что прозвучало?» (голос браузера): только слова, Имени в вариантах нет
{
  const tu0 = tanakhUnits({ words, total: 0, rank: new Map(), tr: trRu as Record<string, string> })[0];
  const l = withHearing(makeLesson(tu0, null, false), tu0);
  for (const e of l) if (e.t === 'pick' && e.ask === 'hear' && e.options.some((o) => isDivineName(o.he))) err('«что прозвучало»: Имя среди вариантов');
  if (withHearing(makeLesson(abcUnits('ru')[0], null), abcUnits('ru')[0]).some((e) => e.t === 'pick' && e.ask === 'hear')) err('«что прозвучало»: в буквах');
  // Имена — по буквам и, где те же буквы — не Имя, по огласовке (אֲדֹנָי / אֲדֹנִי, שַׁדַּי / שָׂדַי, אֱלוֹהַּ / אֵלֶּה)
  for (const w of ['יְהֹוָה', 'אֱלֹהִים', 'אֱלֹקִים', 'וֵאלֹהִים', 'אֱלוֹהַּ', 'אֵ-ל', 'שַׁ-דַּי', 'ה׳', 'אֲדֹנָי', 'שַׁדַּי', 'יָהּ'])
    if (!isDivineName(w)) err(`heSpeech: Имя ${w} не узнано`);
  for (const w of ['אֵלֶּה', 'וְאֵלֶּה', 'אֱמֶת', 'אֲדֹנִי', 'שָׂדַי', 'אֶל', 'אֵל', 'הָיָה'])
    if (isDivineName(w)) err(`heSpeech: ${w} — не Имя`);
}

// «Экзамен» сдан: юнит пройден целиком — следующий открыт (localStorage и события — заглушки)
{
  const mem = new Map<string, string>();
  Object.assign(globalThis, {
    localStorage: { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => mem.set(k, v), removeItem: (k: string) => mem.delete(k) },
    window: { dispatchEvent: () => true },
  });
  const none: Known = () => false;
  const units = abcUnits('ru');
  if (isOpen(units, 1, readCourse(), none)) err('экзамен: второй юнит букв открыт до экзамена');
  // засчитываются только буквы, на которые в экзамене ответили верно; остальные — новые (владелец, 30.11.2026)
  const [e1, e2] = units[0].items;
  passExam(units[0], { [e1.key]: true, [e2.key]: false });
  {
    const s = readCourse();
    if (!isOpen(units, 1, s, none)) err('экзамен: после сдачи следующий юнит не открыт');
    if (!s.s[e1.key] || s.s[e2.key] || newItems(units[0], s, none).length !== units[0].items.length - 1) err(`экзамен: встреченными стали не только верно отвеченные ${JSON.stringify(s.s)}`);
    if (isDone(units[0], s, none)) err('экзамен: юнит с непройденными буквами — «пройден»');
    if (itemsOf(makeExam(units[0])).length > EXAM_ITEMS + 6) err('экзамен: спрашивает больше, чем EXAM_ITEMS');
  }

  // уроки по порядку: после урока его слова встречались, следующий урок — со следующими
  const tu = tanakhUnits({ words, total: 0, rank: new Map(), tr: trRu as Record<string, string> });
  // арамейские слова (Даниэль, Эзра) — только последней частью пути (владелец, 26.11.2026)
  {
    const aram = new Set((words as { id: string; aram?: number }[]).filter((w) => w.aram).map((w) => w.id));
    const firstAram = tu.findIndex((u) => u.items.some((x) => aram.has(x.key)));
    if (firstAram < 0) err('уроки: нет арамейских слов');
    tu.forEach((u, i) => {
      const a = u.items.filter((x) => aram.has(x.key)).length;
      if (i < firstAram && a) err(`уроки: арамейское слово в ${u.id}`);
      if (i >= firstAram && (a !== u.items.length || u.stage !== 6)) err(`уроки: ${u.id} — в арамейской части не только арамейские слова`);
    });
  }
  const first = nextPart(tu[0], readCourse(), none);
  // слово, на которое в уроке ни разу не ответили верно, остаётся новым — придёт снова
  finishLesson(tu[0], first, 10, {}, new Set(first.slice(1).map((x) => x.key)));
  const again = nextPart(tu[0], readCourse(), none);
  if (again[0] !== first[0]) err('уроки: слово без верного ответа засчитано как встреченное');
  finishLesson(tu[0], again, 10, {}, new Set(again.map((x) => x.key)));
  const second = nextPart(tu[0], readCourse(), none);
  if (first.length !== 5 || second.length !== 5 || second.some((x) => first.includes(x))) err('уроки: второй урок повторяет слова первого');
  // прогресс уровня — по его среднему слову, не по номеру: номер сдвинулся — повторения остаются с теми же словами
  {
    const s = readCourse();
    s.r['t-3'] = 2;
    migrateUnitKeys(tu, s);
    if (s.r['t-3'] || reviewsOf(s, tu[2]) !== 2 || !tu[2].rk) err(`уровни: старый ключ t-3 не перенесён ${JSON.stringify(s.r)}`);
    const shifted = tanakhUnits({ words: words.slice(1), total: 0, rank: new Map(), tr: trRu as Record<string, string> });
    if (reviewsOf(s, shifted[2]) !== 2) err('уровни: словарь сдвинулся на слово — повторения уровня потерялись');
  }

  // слова из «Моих слов» — не новые: уровень, где знакомы все слова, сразу открывает следующий
  const deck = new Set(tu[0].items.map((x) => x.key));
  const known: Known = (k) => deck.has(k);
  if (newItems(tu[0], readCourse(), known).length || !isOpen(tu, 1, readCourse(), known)) err('уроки: знакомые слова из «Моих слов» не учтены');
  if (makeLesson(tu[0], nextPart(tu[0], readCourse(), known)).some((x) => x.t === 'intro')) err('уроки: знакомые слова снова «Новое слово»');
  const half = new Set(tu[1].items.slice(0, 10).map((x) => x.key));
  const p = nextPart(tu[1], readCourse(), (k) => half.has(k));
  if (p.some((x) => half.has(x.key)) || p[0] !== tu[1].items[10]) err('уроки: урок с новым начинается не с первого незнакомого слова');
}

// sync: every item met (the later day), the more reviews, points and misses of the two
const m = mergeSnapshots(
  { 'niflaot:lashon': JSON.stringify({ s: { 'א': 1, 'ב': 20750 }, r: { 'abc-1': 2, 't-1': 1 }, xp: { '2026-10-25': 20 }, w: { 'ב': 1 } }) },
  { 'niflaot:lashon': JSON.stringify({ s: { '559': 1, 'ב': 20752 }, r: { 'abc-1': 1, 't-2': 2 }, xp: { '2026-10-25': 10, '2026-10-24': 15 } }) },
);
if (m['niflaot:lashon'] !== JSON.stringify({ s: { 'א': 1, 'ב': 20752, '559': 1 }, r: { 'abc-1': 2, 't-1': 1, 't-2': 2 }, xp: { '2026-10-25': 20, '2026-10-24': 15 }, w: { 'ב': 1 }, x: {} })) err(`слияние «Святой язык»: ${m['niflaot:lashon']}`);

// повторение с интервалами и «Трудные»: ошибка запоминается, верный ответ её снимает; отвеченное сегодня — не раньше чем через SPACING дня
{
  const mem = new Map<string, string>();
  Object.assign(globalThis, {
    localStorage: { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => mem.set(k, v), removeItem: (k: string) => mem.delete(k) },
    window: { dispatchEvent: () => true },
  });
  const u = abcUnits('ru')[0];
  const [a, b, c] = u.items;
  finishLesson(u, u.items.slice(0, 6), 10, { [a.key]: false, [b.key]: true }, new Set(u.items.slice(0, 6).map((x) => x.key)));
  let s = readCourse();
  if (s.w[a.key] !== 1 || s.w[b.key] || s.s[b.key] !== dayNo() || s.s[c.key] !== 1) err(`интервалы: после урока ${JSON.stringify(s)}`);
  if (weakItems(u.items, s)[0]?.key !== a.key) err('«Трудные»: ошибка не попала в трудные');
  const due = dueItems(u.items, s, 3);
  if (due[0]?.key !== a.key || due.some((x) => x.key === b.key) || !due.some((x) => x.key === c.key)) err(`интервалы: к повторению ${due.map((x) => x.key).join(' ')}`);
  if (!dueItems([b], s, 1, [], dayNo() + SPACING).length) err(`интервалы: через ${SPACING} дня слово не вернулось`);
  finishLesson(weakUnit('abc', [a], u.items), null, 10, { [a.key]: true });
  s = readCourse();
  if (s.w[a.key] || s.r[u.id] || Object.keys(s.r).length) err(`«Трудные»: верный ответ не снял ошибку или урок засчитан как повторение юнита: ${JSON.stringify(s)}`);
}

// связь «Святой язык — уроки» ↔ «Мои слова» (владелец, 02.11.2026): ответы курса — повторение слов колоды (пора — вспомнил / забыл;
// не пора — только ошибка), повторение карточки — ответ курса (вспомнил — встречено сегодня, забыл — в «Трудных»)
{
  const mem = new Map<string, string>();
  Object.assign(globalThis, {
    localStorage: { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => mem.set(k, v), removeItem: (k: string) => mem.delete(k) },
    window: { dispatchEvent: () => true },
  });
  const { markLearn, markKnown, readWordStore, review, reviewFromCourse } = await import('../src/core/words');
  markLearn('1961'); // «учу» — повторить сегодня
  markKnown('559'); // «знаю» — проверка через неделю
  const n = reviewFromCourse({ '1961': true, '559': true, '3068': true });
  let w = readWordStore();
  if (n !== 1 || w['1961'][1] !== 2 || w['559'][1] !== 3 || w['3068']) err(`курс → «Мои слова»: верные ответы ${JSON.stringify(w)}`);
  if (readCourse().s['1961']) err('курс → «Мои слова»: повторение из курса записано в курс второй раз');
  reviewFromCourse({ '559': false });
  w = readWordStore();
  if (w['559'][1] !== 3 || w['559'][2] !== dayNo()) err(`курс → «Мои слова»: ошибка в слове «знаю» — оно остаётся «знаю» и проверяется сегодня ${JSON.stringify(w)}`);
  reviewFromCourse({ '1961': false });
  w = readWordStore();
  if (w['1961'][1] !== 1) err(`курс → «Мои слова»: ошибка в слове «учу» не вернула его в коробку 1 ${JSON.stringify(w)}`);
  markLearn('1961');
  review('1961', true);
  let c = readCourse();
  if (c.s['1961'] !== dayNo() || c.w['1961']) err(`«Мои слова» → курс: «помню» не записано ${JSON.stringify(c)}`);
  review('1961', false);
  c = readCourse();
  if (c.w['1961'] !== 1) err(`«Мои слова» → курс: «не помню» не попало в «Трудные» ${JSON.stringify(c)}`);
}

// «Составьте стих»: все слова стиха и не меньше половины — по порядку — засчитано (Теґилим 3:9 со скриншота владельца)
{
  const answer = ['לַה׳', 'הַיְשׁוּעָה', 'עַל־עַמְּךָ', 'בִרְכָתֶךָ', 'סֶּלָה'];
  const ex = { t: 'build', item: { key: 'v', he: answer.join(' '), tr: '' }, words: true, answer, tiles: [...answer, 'מִפְּנֵי'], verse: { ref: 'x', words: answer, tr: '' } } as unknown as Exercise;
  const cases: [string[], boolean][] = [
    [['הַיְשׁוּעָה', 'לַה׳', 'בִרְכָתֶךָ', 'עַל־עַמְּךָ', 'סֶּלָה'], true], // 3 из 5 по порядку
    [['סֶּלָה', 'בִרְכָתֶךָ', 'עַל־עַמְּךָ', 'הַיְשׁוּעָה', 'לַה׳'], false], // наоборот
    [['הַיְשׁוּעָה', 'לַה׳', 'בִרְכָתֶךָ', 'עַל־עַמְּךָ'], false], // не все слова
    [['הַיְשׁוּעָה', 'לַה׳', 'בִרְכָתֶךָ', 'עַל־עַמְּךָ', 'מִפְּנֵי'], false], // лишнее вместо нужного
  ];
  for (const [a, want] of cases) if (isRight(ex, a) !== want || nearlyRight(ex, a) !== want) err(`стих «почти»: ${a.join(' ')} — ожидалось ${want}`);
  const word = { ...ex, verse: undefined } as Exercise;
  if (isRight(word, cases[0][0])) err('«почти» засчитано не у стиха');
}

if (errors.size) {
  console.error(`Святой язык — уроки: ${errors.size} ошибок`);
  for (const e of [...errors].slice(0, 60)) console.error(' -', e);
  process.exit(1);
}
console.log('✓ «Святой язык — уроки»: юниты, задания и слияние прогресса');

