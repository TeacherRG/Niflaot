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
import { abcUnits, statusOf, statusCount, gapOf, MASTERED, STRONG_MAX, alike, clusters, core, isRight, nearlyRight, finishLesson, isDone, isOpen, makeExam, makeLesson, newItems, nextPart, passExam, readCourse, EXAM_ITEMS, dueItems, weakItems, weakUnit, dayNo, SPACING, WARM, type CourseStore, torahVerses, verseOf, VERSE_MAX, VERSE_MAX_KIDS, VERSE_MIN, type Item, type Known, tanakhUnits, torahUnits, groupUnits, WORD_GROUPS, rootUnits, rootRoles, deckId, ROOT_STAGE, type Exercise, type Unit } from '../src/core/lashon';
import { exampleOf, type Dict, type Word } from '../src/core/words';
import { readWordUnits, syllableUnits, syllables, vowelUnits, TRANSLIT_WORDS } from '../src/core/lashonRead';
import { readFileSync } from 'node:fs';
import { ROOT_FAMILIES } from '../src/core/rootFamilies';
import { carriers, formUnits, type PVerse } from '../src/core/lashonForms';
import { mergeSnapshots } from '../src/core/sync';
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
      // the letters: all the lesson's letters (6) at the end of a lesson; by the name or by the sound
      if (ex.pairs.length < 3 || ex.pairs.length > (u.track === 'abc' ? 6 : 5)) err(`${where}: «пары» — ${ex.pairs.length}`);
      if (new Set(ex.pairs.map((p) => core((ex.by === 'sound' ? p.sound : p.tr) ?? ''))).size !== ex.pairs.length || new Set(ex.pairs.map((p) => p.he)).size !== ex.pairs.length)
        err(`${where}: «пары» — одинаковые: ${ex.pairs.map((p) => `${p.he}=${p.tr}`).join(', ')}`);
      return;
    }
    case 'family': {
      const keys = ex.options.map((o) => o.key);
      if (new Set(ex.options.map((o) => o.he)).size !== keys.length) err(`${where}: «семья» ${ex.root} — одинаковые слова`);
      if (ex.right.length < 2 || ex.right.some((k) => !keys.includes(k))) err(`${where}: «семья» ${ex.root} — верных ${ex.right.length}`);
      for (const o of ex.options) if ((o.root === ex.root) !== ex.right.includes(o.key)) err(`${where}: «семья» ${ex.root} — ${o.he} (${o.root}) не на своём месте`);
      if (keys.length - ex.right.length < 2) err(`${where}: «семья» ${ex.root} — мало чужих слов`);
      break;
    }
    case 'build': {
      const bag = [...ex.tiles];
      for (const a of ex.answer) {
        const k = bag.indexOf(a);
        if (k < 0) err(`${where}: «собери» ${ex.item.he} — нет плитки ${a}`);
        else bag.splice(k, 1);
      }
      const made = ex.words ? ex.answer.join(' ') : ex.answer.join('');
      if (made !== (ex.form?.he ?? ex.item.he)) err(`${where}: «собери» ${ex.form?.he ?? ex.item.he} — из ответа выходит ${made}`);
      if (ex.roles && ex.roles.length !== ex.answer.length) err(`${where}: «собери» ${ex.item.he} — частей ${ex.answer.length}, ролей ${ex.roles.length}`);
      if (!ex.words && /[׳\-־]/.test(ex.form?.he ?? ex.item.he)) err(`${where}: «собери» — Имя по буквам: ${ex.form?.he ?? ex.item.he}`);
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
      const right = ex.answer ?? ex.item.key;
      if (ex.options.length < 3 || new Set(keys).size !== keys.length || new Set(ex.options.map((o) => o.tr)).size !== keys.length || keys.filter((k) => k === right).length !== 1 || !isRight(ex, right))
        err(`${where}: «приставка» ${ex.form.he} — варианты ${keys.join(' ')}`);
      // приставка: столько букв спереди, сколько в коде; окончание (и предлог с окончанием): спереди ничего, на конце — хоть одна буква;
      // биньян: признак спереди — נ, ה (1), הת (2), у каль и пиэля — ничего; повеление — спереди ничего
      const kind = ex.item.key.slice(0, 2);
      const bad =
        kind === 'vb' ? !ex.form.pre && !ex.form.suf
        : kind === 'sf' || kind === 'pp' ? ex.form.pre !== 0 || !ex.form.suf
        : kind === 'bn' ? ex.form.pre !== ({ q: 0, p: 0, N: 1, h: 1, H: 1 } as Record<string, number>)[ex.item.key.slice(3)] && !(ex.item.key === 'bn:t' && [1, 2].includes(ex.form.pre)) && !(ex.item.key === 'bn:P' && [0, 1].includes(ex.form.pre))
        : kind === 'bf' ? ex.form.pre < 1 || ex.form.pre > 3
        : kind === 'im' ? ex.form.pre !== (['im:al', 'im:lo'].includes(ex.item.key) ? 2 : 0)
        : ex.form.pre !== ex.item.key.length - 3;
      if (bad) err(`${where}: «приставка» ${ex.form.he} — длина приставки ${ex.form.pre}, окончания ${ex.form.suf ?? 0}`);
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
    if (u.size < 1 || u.size > (u.id.startsWith('sy-') ? 10 : 6)) err(`${who} ${u.id}: новых в уроке — ${u.size}`);
    for (let k = 0; k < TRIES; k++) {
      const exam = makeExam(u);
      const where = `${who} ${u.id} экзамен`;
      if (exam.length < 8 || exam.length > 20 || exam.some((x) => x.t === 'intro')) err(`${where}: заданий ${exam.length} или есть знакомство`);
      if (new Set(exam.flatMap((x) => ('item' in x ? [x.item.key] : []))).size < Math.min(EXAM_ITEMS, u.items.length) - 1) err(`${where}: спрошено мало слов`);
      for (const ex of exam) checkEx(u, ex, where);
    }
    // the lessons in order: each brings the next new items, until none are left; then the two reviews
    const parts: Item[][] = [];
    const met: CourseStore = { s: {}, r: {}, xp: {}, w: {} };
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
      const head = lesson.slice(0, WARM);
      if (head.some((x) => x.t !== 'pick' || !x.warm) || warm.some((w, k) => head[k]?.t !== 'pick' || (head[k] as { item: Item }).item.key !== w.key)) err(`${who} ${u.id}: «Повторим» — не в начале урока`);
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
// LASHON_LANG=ru — только один язык: три языка можно проверить параллельно (без переменной — все, как в `npm run check`)
for (const locale of (['ru', 'en', 'de'] as const).filter((l) => !process.env.LASHON_LANG || l === process.env.LASHON_LANG)) {
  checkUnits(abcUnits(locale), `буквы ${locale}`);
  // children: «Составьте стих» — the short Torah verses of the lessons' sources, each with a word of the unit in it
  const source = (id: string) => {
    const x = SOURCES[id];
    const tr = x && translation(x, id, locale).lines;
    return x && { torah: x.kind.en === 'Torah', ref: x.ref, title: x.title[locale] ?? x.title.en, he: x.he, tr: locale !== 'en' && tr === x.en ? [] : tr! };
  };
  const twu = torahUnits(torahWords(LESSONS, locale), torahVerses(LESSONS, source, locale));
  // the words of the lessons' cards have their vowels (src/core/cardNikud.ts); the key — progress, the lesson's glossary — has none
  for (const it of twu.flatMap((u) => u.items))
    if ((!/[\u05B0-\u05BC\u05C1\u05C2\u05C7]/.test(it.he) && !/^[והבכלמש]?ה׳$/.test(it.he)) || /[\u0591-\u05C7]/.test(it.key)) err(`слова Торы ${locale}: «${it.key}» — на карточке должны быть огласовки, в ключе — нет`);
  const kidsVerse = twu.flatMap((u) => u.items).filter((it) => it.verse);
  if (kidsVerse.length < 8) err(`слова Торы ${locale}: стихов для «Составьте стих» — ${kidsVerse.length}`);
  for (const it of kidsVerse) {
    const v = it.verse!;
    if (v.words.length < VERSE_MIN || v.words.length > VERSE_MAX_KIDS || !v.tr.trim() || /</.test(v.tr) || !/\d[:,]\d/.test(v.ref))
      err(`слова Торы ${locale}: стих ${v.ref} к ${it.he} — не тот`);
    // the verse and the word of the lesson are compared by letters (the word of a card stands alone: the dot of its first
    // letter is back — src/core/cardNikud.ts), words joined by a maqaf apart
    const plain = (w: string) => w.replace(/[\u0591-\u05C7]/g, '');
    const plainVerse = v.words.flatMap((w) => w.split('־')).map(plain).join(' ');
    if (!` ${plainVerse} `.includes(` ${plain(it.he)} `)) err(`слова Торы ${locale}: в стихе ${v.ref} нет слова ${it.he}`);
    if (v.words.some((w) => !/[\u05B0-\u05BC\u05C1\u05C2\u05C7]/.test(w) && w !== 'ה׳') || /[[\]]/.test(v.words.join(' '))) err(`слова Торы ${locale}: стих ${v.ref} без огласовок — ${v.words.join(' ')}`);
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
    // приставка, сросшаяся со словом (כַּמָּה «сколько», לָמָּה «почему»), — не ответ «Найдите слово с приставкой» (NOT_PREFIX в lashon-forms.py)
    for (const v of JSON.parse(readFileSync('public/lashon/forms.json', 'utf8')).verses as [string, string, string[]][])
      v[1].split(' ').forEach((w, i) => {
        if (v[2][i] && /^(כמה|למה|לכן|ככה|כמו|כמעט)$/.test(w.replace(/[\u0591-\u05C7]/g, ''))) err(`формы: ${v[0]} — ${w} помечено как слово с приставкой`);
      });
    // «Приставки» (владелец, 03.12.2026: שֶׁבִּן при בֵּן — «ошибка в огласовке»): слово после приставки — как на его карточке, те же
    // буквы и огласовки (не смихут בֶּן־, не пауза נָפֶשׁ, не редкая форма בִּן); точку в первой букве ставит и снимает приставка;
    // с артиклем — הָאָרֶץ, הָעָם, הָהָר. Приставки — как у отдельного слова: у буквы одна гласная (не וִּ), ש — только שֶׁ, ב / כ в начале — с точкой
    const pfx = fu.filter((u) => u.id.startsWith('pf-')).flatMap((u) => u.items);
    if (!pfx.some((x) => x.key === 'pf:s')) err(`приставки ${locale}: нет приставки ש`);
    const DOT = '\u05BC';
    const shape = (cs: string[]) => cs.map((c, i) => c[0] + [...c.slice(1)].filter((m) => i > 0 || m !== DOT).sort().join('')).join(' ');
    const points = (c: string) => (c.match(/[\u05B0-\u05BB]/g) ?? []).length;
    const WITH_ARTICLE: Record<string, string> = { אֶרֶץ: 'אָרֶץ', עַם: 'עָם', הַר: 'הָר' };
    for (const it of pfx)
      for (const f of it.forms ?? []) {
        const cs = clusters(f.he);
        const front = cs.slice(0, f.pre);
        const stem = shape(cs.slice(f.pre));
        const article = it.key.endsWith('d') || /^[בלכ][^א-ת]*[\u05B6-\u05B8]/.test(front[front.length - 1] ?? '');
        const whole = stem === shape(clusters(f.base)) || (article && !!WITH_ARTICLE[f.base] && stem === shape(clusters(WITH_ARTICLE[f.base])));
        const alone =
          front.length > 0 &&
          front.every((c) => points(c) + (c[0] === 'ו' && c.includes(DOT) ? 1 : 0) === 1 && (c[0] !== 'ש' || c.includes('\u05B6'))) &&
          (front[0][0] === 'ו' || front[0].includes(DOT) === 'בכ'.includes(front[0][0]));
        if (cs.join('') !== f.he || !whole) err(`приставки ${locale}: ${f.he} — слово после приставки огласовано не как на карточке (${f.base})`);
        else if (!alone) err(`приставки ${locale}: ${f.he} — приставка огласована не как у отдельного слова`);
      }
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
    // Одно задание — одна тема (владелец, 03.12.2026: в «Найдите слово с приставкой ל» верным было לִי — «после ламеда должно быть
    // целое слово, לִי — местоимение; задание не должно пересекаться с другими грамматическими темами»). В «Найдите в стихе» верное
    // слово — только своей темы. Сверяется с пометками разбора Open Scriptures в стихе — независимо от «?» скрипта:
    // с приставкой — не предлог с окончанием (`pp`) и после приставки не меньше двух букв; с окончанием — не глагол и не предлог
    const fverses = (fu[0]?.verses ?? []) as PVerse[];
    const lettersOf = (w: string) => (w.match(/[א-ת]/g) ?? []).length;
    const PREP_OF: Record<string, string> = { l: 'l', b: 'b', k: 'k', m: 'min' };
    // Имя Всевышнего — по буквам и огласовке, не по номеру Стронга (скрипт смотрит и номер, и вид слова): אלהים и его формы, אלוה,
    // יהוה, צבאות, אֲדֹנָי (נ с камацем; אֲדֹנִי «господин мой» — нет), אֵל (א с цере; אֶל «к», אַל «не» — нет; и «אֵל» отдельной
    // плиткой из בֵּית־אֵל), אֵלִי «Б-г мой» (אֵלַי «ко мне» — нет), יָהּ, שַׁדַּי (שָׂדַי «моё поле» — нет)
    const holyName = (w: string) => {
      const s = w.normalize('NFD');
      const L = s.replace(/[^א-ת]/g, '');
      return (
        /^[ובלכמהש]*(אלהים|אלהי[א-ת]{0,3}|אלוה|יהוה)$/.test(L) ||
        L === 'צבאות' ||
        (/^[ובלכמהש]*אדני$/.test(L) && /נ[^א-ת]*\u05B8/.test(s)) ||
        (/^[ובלכמהש]*אל$/.test(L) && /א[^א-ת]*\u05B5[^א-ת]*ל[^א-ת]*$/.test(s)) ||
        (/^[ובלכמהש]*אלי$/.test(L) && /א[^א-ת]*\u05B5[^א-ת]*ל[^א-ת]*\u05B4[^א-ת]*י[^א-ת]*$/.test(s)) ||
        (L === 'יה' && s.includes('\u05B8')) ||
        (/^[ובלכמהש]*שדי$/.test(L) && s.includes('\u05C1') && /ד[^א-ת]*\u05BC/.test(s))
      );
    };
    for (const v of fverses) {
      if (v.codes.some((c) => !/^([cdblmks]\??)*$/.test(c)) || (v.sfx ?? []).some((c) => !/^([123][cmf][sp]\??)?$/.test(c)))
        err(`формы ${locale}: стих ${v.ref} — разметка приставок или окончаний не по образцу`);
      for (const it of pfx) {
        const code = it.key.slice(3);
        for (const i of carriers(v, it)) {
          const pre = v.codes[i].split('?').join('');
          const at = code.length > 1 ? code.length : pre.indexOf(code) + 1;
          const prep = (v.mk?.pp?.[i] ?? '').split('-')[0];
          if (lettersOf(v.words[i]) - at < 2 || (at === pre.length && !!prep && prep === PREP_OF[pre[pre.length - 1]]))
            err(`приставки ${locale}: в стихе ${v.ref} «${v.words[i]}» — после приставки ${it.he} нет целого слова (предлог с окончанием — другая тема)`);
        }
      }
      for (const it of su.flatMap((u) => u.items))
        for (const i of carriers(v, it))
          if (v.mk?.pp?.[i] || v.mk?.bn?.[i] || v.vb?.[i])
            err(`окончания ${locale}: в стихе ${v.ref} «${v.words[i]}» — окончание ${it.he} не у существительного (глагол или предлог — другая тема)`);
      // стих с Именем Всевышнего — не поле задания (владелец, 03.12.2026; как в линии слов): плитку с Именем нельзя ни выбрать
      // верным ответом (אֲדֹנָי — не «мои господа»), ни получить за неё «неверно»
      for (const w of v.words) if (holyName(w)) err(`формы ${locale}: в стихе ${v.ref} — Имя «${w}»: стих с Именем в задания не идёт`);
    }
    for (const [w, is] of [['אֵל', true], ['אֵלִי', true], ['אֲדֹנָי', true], ['וֵאלֹהֵינוּ', true], ['אֶל', false], ['אַל', false], ['אֵלַי', false], ['אֲדֹנִי', false], ['הָאֵלֶּה', false]] as const)
      if (holyName(w) !== is) err(`формы ${locale}: ${w} — Имя распознано неверно`);
    // примеры «Окончаний» — тоже только «мой, твой, его» существительного: תַּחְתֶּיךָ «под тобой» — предлог с окончанием, שְׁנֵיהֶם
    // «они оба» — число (в словаре оба — «существительные»); и пример не бывает словом, которое в стихах курса — двойник
    const NOT_NOUN: Record<string, string> = { '8478': 'предлог תַּחַת', '8147': 'число שְׁנַיִם', '3605': 'כֹּל' };
    const doubles = new Set(fverses.flatMap((v) => v.words.filter((_, i) => (v.sfx?.[i] ?? '').endsWith('?')).map((w) => w.normalize('NFD'))));
    for (const f of su.flatMap((u) => u.items).flatMap((it) => it.forms ?? [])) {
      if (NOT_NOUN[f.n]) err(`окончания ${locale}: пример ${f.he} — ${NOT_NOUN[f.n]}, окончание у него не «мой, твой, его» (другая тема)`);
      if (doubles.has(f.he.normalize('NFD'))) err(`окончания ${locale}: пример ${f.he} в стихах курса помечен двойником`);
    }
    // стихи для задания остались: у ו ה ב ל מ כ (у ש коротких стихов нет) и у каждого окончания (проверено выше)
    for (const it of pfx.filter((x) => x.key.length === 4 && 'cdblmk'.includes(x.key[3])))
      if (!fverses.some((v) => carriers(v, it).length)) err(`приставки ${locale}: нет стиха с ${it.he}`);
    // образец — Теґилим 31:5 «…טָמְנוּ לִי כִּי אַתָּה מָעוּזִּי»: לִי — не слово с приставкой ל и не «мой»; «мой» — только מָעוּזִּי
    const sample = fverses.find((v) => v.words.join(' ').normalize('NFD') === 'תּוֹצִיאֵנִי מֵרֶשֶׁת זוּ טָמְנוּ לִי כִּי אַתָּה מָעוּזִּי'.normalize('NFD'));
    const item = (key: string) => fu.flatMap((u) => u.items).find((x) => x.key === key);
    if (!sample) err(`формы ${locale}: образца Теґилим 31:5 нет среди стихов курса — взять другой стих с לִי`);
    else {
      if (carriers(sample, item('pf:l')!).length || carriers(sample, item('sf:1cs')!).length)
        err(`формы ${locale}: Теґилим 31:5 — стих с двойниками (לִי, תּוֹצִיאֵנִי) берётся в задание на ל или на ־י`);
      if (carriers(sample, item('pf:m')!).join() !== '1') err(`формы ${locale}: Теґилим 31:5 — с приставкой מ должно быть только второе слово, מֵרֶשֶׁת`);
    }
    // «Глагол в тексте»: 4 юнита (будущее, вав переводящий, прошедшее, וְ + прошедшее); у формы — буквы лица спереди / на конце, как в подписи;
    // основа — глагол с инфинитивом; у каждой формы есть стих
    const vu = fu.filter((u) => u.id.startsWith('vb-'));
    if (vu.length !== 4) err(`глагол ${locale}: юнитов ${vu.length}`);
    const fin = (x: string) => x.replace(/[^א-ת]/g, '').replace(/ך/g, 'כ').replace(/ם/g, 'מ').replace(/ן/g, 'נ').replace(/ף/g, 'פ').replace(/ץ/g, 'צ');
    for (const it of vu.flatMap((u) => u.items)) {
      const [front, back = ''] = it.he.split('…').map(fin);
      for (const f of it.forms ?? []) {
        const L = fin(f.he);
        if (!L.startsWith(front) || !L.endsWith(back) || f.pre !== front.length || (f.suf ?? 0) !== back.length) err(`глагол ${locale}: ${f.he} — не по форме ${it.he} (${f.pre}/${f.suf})`);
        if (!f.base.startsWith('ל')) err(`глагол ${locale}: ${f.he} — основа ${f.base} не инфинитив`);
      }
      if (!vu[0].verses?.some((v) => carriers(v as PVerse, it).length)) err(`глагол ${locale}: нет стиха с ${it.he}`);
    }
    if (!vu.some((u) => u.items.some((x) => x.key === 'vb:p2p'))) err(`глагол ${locale}: нет формы …תֶּם`);
    // וְ + прошедшее: вав без патаха с точкой (не וַיּ), у «и он …» — без буквы лица спереди
    for (const it of vu.flatMap((u) => u.items).filter((x) => x.key.startsWith('vb:q')))
      for (const f of it.forms ?? []) if (/^ו\u05B7[יתאנ]\u05BC/.test(f.he) || /^ו\u05B8א/.test(f.he)) err(`глагол ${locale}: ${f.he} — это вав будущего, не וְ + прошедшее`);
    if (!vu.some((u) => u.items.some((x) => x.key === 'vb:q2m'))) err(`глагол ${locale}: нет формы וְ…תָּ`);
    // «Предлоги с окончаниями»: 3 юнита; у формы — значение по лицу, окончание на конце; вопрос «что значит» — 4 разных ответа
    const pu = fu.filter((u) => u.id.startsWith('pp-'));
    if (pu.length !== 3) err(`предлоги ${locale}: юнитов ${pu.length}`);
    for (const it of pu.flatMap((u) => u.items)) {
      if ((it.forms?.length ?? 0) < 6) err(`предлоги ${locale}: у ${it.he} форм ${it.forms?.length}`);
      for (const f of it.forms ?? []) if (!f.gl || !f.p || !f.suf || /[\u0590-\u05FF]/.test(f.gl)) err(`предлоги ${locale}: ${f.he} — ${f.gl} (${f.p}, ${f.suf})`);
      if (!pu[0].verses?.some((v) => carriers(v as PVerse, it).length)) err(`предлоги ${locale}: нет стиха с ${it.he}`);
    }
    const lu = pu.find((u) => u.items.some((x) => x.key === 'pp:l'));
    const lo = lu?.items.find((x) => x.key === 'pp:l')?.forms?.find((f) => f.he === 'לוֹ');
    if (!lo || lo.gl !== { ru: 'ему', en: 'to him', de: 'ihm' }[locale]) err(`предлоги ${locale}: לוֹ — ${lo?.gl}`);
    for (let k = 0; k < 20; k++)
      for (const x of makeLesson(pu[k % pu.length], null, true))
        if (x.t === 'prefix' && (!x.answer || new Set(x.options.map((o) => core(o.tr))).size !== 4 || !x.options.some((o) => o.key === x.answer)))
          err(`предлоги ${locale}: вопрос к ${x.form.he} — ${x.options.map((o) => o.tr).join(' / ')}`);
    // «Биньяны»: q N p h t, у формы — признак спереди (נ, ה, הת) по биньяну, основа — инфинитив; стих, где образец виден
    const bu = fu.filter((u) => u.id.startsWith('bn-'));
    const bitems = bu.flatMap((u) => u.items);
    if (bitems.map((x) => x.key).join() !== 'bn:q,bn:N,bn:p,bn:h,bn:t,bn:P,bn:H') err(`биньяны ${locale}: ${bitems.map((x) => x.key)}`);
    for (const it of bitems) {
      const front = { 'bn:q': '', 'bn:N': 'נ', 'bn:p': '', 'bn:h': 'ה', 'bn:t': 'ה', 'bn:P': '', 'bn:H': '' }[it.key]!;
      for (const f of it.forms ?? []) {
        if (!fin(f.he).startsWith(front) || (it.key === 'bn:q' && /^[נהת]/.test(fin(f.he)))) err(`биньяны ${locale}: ${f.he} — не ${it.he}`);
        // пуаль — кубуц (и в причастии מְ), ґуфаль — הֻ / הָ / מֻ
        if (it.key === 'bn:P' && !f.he.includes('\u05BB')) err(`биньяны ${locale}: ${f.he} — пуаль без кубуца`);
        if (it.key === 'bn:H' && !/^[המ][\u05BB\u05B8]/.test(f.he)) err(`биньяны ${locale}: ${f.he} — не ґуфаль`);
        if (it.key === 'bn:p' && !(f.he.match(/[א-ת][^א-ת]*/g) ?? [])[1]?.includes('\u05BC'))
          err(`биньяны ${locale}: ${f.he} — нет точки во второй букве`);
        if (!f.base.startsWith('ל')) err(`биньяны ${locale}: ${f.he} — основа ${f.base} не инфинитив`);
      }
      if (!['bn:P', 'bn:H'].includes(it.key) && !bu[0].verses?.some((v) => carriers(v as PVerse, it).length)) err(`биньяны ${locale}: нет стиха с ${it.he}`);
    }
    // привязка значения к биньяну заголовка: צִוָּה — «повелеть», не «делать» у עִשּׂוּ
    if (bitems.find((x) => x.key === 'bn:p')?.forms?.some((f) => f.he === 'עִשּׂוּ')) err(`биньяны ${locale}: עִשּׂוּ с переводом «делать»`);
    // биньяны в будущем: буква лица (с וַ) спереди, признак — по биньяну; стих найдётся хотя бы у трёх
    const fu2 = fu.filter((u) => u.id.startsWith('bf-'));
    const fitems = fu2.flatMap((u) => u.items);
    if (fitems.map((x) => x.key).join() !== 'bf:N,bf:p,bf:h,bf:t') err(`будущее ${locale}: ${fitems.map((x) => x.key)}`);
    for (const it of fitems)
      for (const f of it.forms ?? []) {
        const L = fin(f.he).replace(/^ו/, '');
        if (!L.startsWith('י') || !f.base.startsWith('ל') || f.pre < 1 || f.pre > 3) err(`будущее ${locale}: ${f.he} — не ${it.he} (${f.pre})`);
        if (it.key === 'bf:t' && !/^י.?ת/.test(L)) err(`будущее ${locale}: ${f.he} — нет ת`);
      }
    if (fitems.filter((it) => fu2[0]?.verses?.some((v) => carriers(v as PVerse, it).length)).length < 3) err(`будущее ${locale}: мало стихов`);
    // «Повелительное»: ־ִי, ־וּ, ־ָה на конце; без буквы лица спереди
    const iu = fu.filter((u) => u.id.startsWith('im-'));
    for (const it of iu.flatMap((u) => u.items)) {
      for (const f of it.forms ?? []) {
        const L = fin(f.he);
        const ok = { 'im:v2m': !/[וי]$/.test(L), 'im:v2f': L.endsWith('י'), 'im:v2p': L.endsWith('ו'), 'im:vah': f.he.endsWith('\u05B8ה'), 'im:al': L.startsWith('אלת') && f.pre === 2, 'im:lo': L.startsWith('לאת') && f.pre === 2 }[it.key];
        if (!ok || !f.base.startsWith('ל')) err(`повеление ${locale}: ${f.he} — не ${it.he}`);
      }
    }
    // стих есть не у всех: повеление женщине (שִׁמְעִי) в переведённых днях пока не встречается — тогда без «Найди в стихе»
    const withVerse = iu.flatMap((u) => u.items).filter((it) => iu[0].verses?.some((v) => carriers(v as PVerse, it).length));
    if (withVerse.length < 3) err(`повеление ${locale}: стихи — только у ${withVerse.map((x) => x.he)}`);
    if (iu.flatMap((u) => u.items).length !== 6) err(`повеление ${locale}: форм ${iu.flatMap((u) => u.items).length}`);
  }
  // The difficult verse-building task is replaced by a visual word-recognition question.
  const sample = makeLesson(tu[0], null, true);
  const first = makeLesson(tu[0], tu[0].items.slice(0, 5));
  if (!sample.some((x) => x.t === 'pick' && x.ask === 'look') || !first.some((x) => x.t === 'pick' && x.ask === 'look'))
    err(`слова Танаха ${locale}: нет задания «Найди похожее слово» в повторении или первом уроке`);
  if (tu.reduce((a, u) => a + u.items.length, 0) !== Object.keys(TR[locale]).length) err(`слова Танаха ${locale}: не все переведённые слова в юнитах`);
  checkUnits(tu, `слова Танаха ${locale}`);
  // «Слова по темам»: 8 тем, у каждой ≥ 12 слов словаря, без повторов в теме; задания
  const gu = groupUnits(dict, undefined, locale);
  if (gu.length !== WORD_GROUPS.length) err(`темы ${locale}: ${gu.length} из ${WORD_GROUPS.length}`);
  for (const u of gu) if (u.items.length < 12 || new Set(u.items.map((x) => x.key)).size !== u.items.length) err(`темы ${locale}: ${u.id} — ${u.items.length} слов`);
  checkUnits(gu, `темы ${locale}`);
  // «Семья корня»: каждое слово семьи — в словаре, с этим корнем, переведено, без Имён; буквы корня видны в слове; задания
  {
    const byId = new Map(words.map((w) => [w.id, w]));
    const seen = new Set<string>();
    for (const f of ROOT_FAMILIES) {
      if (f.ids.length < 2) err(`семья корня: ${f.root} — меньше двух слов`);
      for (const id of f.ids) {
        const w = byId.get(id);
        if (!w) err(`семья корня ${f.root}: нет слова ${id}`);
        else if (w.root !== f.root || w.aram) err(`семья корня ${f.root}: у ${w.he} (${id}) корень ${w.root}${w.aram ? ', арамейское' : ''}`);
        if (!TR[locale][id]) err(`семья корня ${f.root} ${locale}: нет перевода ${id}`);
        if (seen.has(id)) err(`семья корня: ${id} — дважды`);
        seen.add(id);
      }
    }
    const vforms = JSON.parse(readFileSync('public/lashon/forms.json', 'utf8')).vforms;
    const ru = rootUnits(dict, (id) => verseOf(exampleOf(ex, id), locale), vforms);
    if (!ru.length || ru.some((u) => u.stage !== ROOT_STAGE)) err(`семья корня ${locale}: юнитов ${ru.length}`);
    for (const it of ru.flatMap((u) => u.items)) {
      if (/[׳-]/.test(it.he) || ![it.he, ...(it.verbs ?? []).filter((v) => v[1] === 'past').map((v) => v[0])].some((h) => rootRoles(clusters(h), it.root!))) err(`семья корня ${locale}: в ${it.he} не видно корня ${it.root}`);
      if (!it.family?.length || it.family.some((x) => x.he === it.he)) err(`семья корня ${locale}: у ${it.he} нет семьи`);
      if (deckId(it.key) === it.key) err(`семья корня ${locale}: ключ ${it.key} без rf:`);
    }
    if (!ru.flatMap((u) => u.items).some((x) => x.verbs?.length)) err(`семья корня ${locale}: нет форм глагола`);
    const built = ru.flatMap((u) => makeLesson(u, null, true)).filter((x): x is Extract<Exercise, { t: 'build' }> => x.t === 'build' && !!x.roles);
    if (!built.length) err(`семья корня ${locale}: нет «Соберите слово» с корнем`);
    if (!ru.some((u) => makeLesson(u, u.items.slice(0, 5)).some((x) => x.t === 'family'))) err(`семья корня ${locale}: нет «Соберите все слова с корнем»`);
    checkUnits(ru, `семья корня ${locale}`);
  }
  // транслит: у первых TRANSLIT_WORDS слов Танаха — чтение (кроме Имён), латиницей / кириллицей, без иврита
  const tl = tanakhUnits(dict, undefined, locale).flatMap((u) => u.items);
  const withTr = tl.slice(0, TRANSLIT_WORDS).filter((x) => x.translit);
  if (withTr.length < TRANSLIT_WORDS - 10) err(`слова Танаха ${locale}: чтение у ${withTr.length} из ${TRANSLIT_WORDS}`);
  if (withTr.some((x) => /[\u0590-\u05FF]/.test(x.translit!))) err(`слова Танаха ${locale}: в чтении — иврит`);
  if (tl.slice(TRANSLIT_WORDS).some((x) => x.translit)) err(`слова Танаха ${locale}: чтение дальше ${TRANSLIT_WORDS}-го слова`);

  // «Чтение»: огласовки (2), слоги (4), слова по слогам (4 — после каждого юнита слогов) — у каждого элемента чтение / название
  const nk = vowelUnits(locale);
  const sy = syllableUnits(locale);
  const rw = readWordUnits(dict, locale);
  if (nk.length !== 2 || sy.length !== 4 || rw.length !== 4) err(`чтение ${locale}: юнитов ${nk.length} + ${sy.length} + ${rw.length}`);
  for (const it of [...nk, ...sy, ...rw].flatMap((u) => u.items)) if (!it.tr || /[\u0590-\u05FF]/.test(it.tr)) err(`чтение ${locale}: ${it.he} — нет чтения «${it.tr}»`);
  for (const it of nk.flatMap((u) => u.items)) if (!it.sound || !it.examples) err(`чтение ${locale}: огласовка ${it.he} — без звука или примеров`);
  for (const it of rw.flatMap((u) => u.items)) {
    if (!it.mean) err(`чтение ${locale}: слово ${it.he} — без перевода`);
    if (syllables(it.he).join('') !== it.he || syllables(it.he).length < 2) err(`чтение ${locale}: слово ${it.he} — слоги ${syllables(it.he).join(' | ')}`);
  }
  checkUnits([...nk, ...sy, ...rw], `чтение ${locale}`);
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
  passExam(units[0]);
  if (!isOpen(units, 1, readCourse(), none) || !isDone(units[0], readCourse(), none)) err('экзамен: после сдачи следующий юнит не открыт');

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
      // варианты ответов и пары — тоже не вперемешку (владелец, 16.12.2026: «не путать арамейский с ивритом»)
      if (u.pool.some((x) => aram.has(x.key) !== (u.stage === 6))) err(`уроки: ${u.id} — в вариантах ответа ${u.stage === 6 ? 'ивритское' : 'арамейское'} слово`);
    });
  }
  const first = nextPart(tu[0], readCourse(), none);
  finishLesson(tu[0], first, 10);
  const second = nextPart(tu[0], readCourse(), none);
  if (first.length !== 5 || second.length !== 5 || second.some((x) => first.includes(x))) err('уроки: второй урок повторяет слова первого');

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
if (m['niflaot:lashon'] !== JSON.stringify({ s: { 'א': 1, 'ב': 20752, '559': 1 }, r: { 'abc-1': 2, 't-1': 1, 't-2': 2 }, xp: { '2026-10-25': 20, '2026-10-24': 15 }, w: { 'ב': 1 }, k: {} })) err(`слияние «Святой язык»: ${m['niflaot:lashon']}`);

// повторение с интервалами и «Трудные»: ошибка запоминается, верный ответ её снимает; отвеченное сегодня — не раньше чем через SPACING дня
{
  const mem = new Map<string, string>();
  Object.assign(globalThis, {
    localStorage: { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => mem.set(k, v), removeItem: (k: string) => mem.delete(k) },
    window: { dispatchEvent: () => true },
  });
  const u = abcUnits('ru')[0];
  const [a, b, c] = u.items;
  finishLesson(u, u.items.slice(0, 6), 10, { [a.key]: false, [b.key]: true });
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

// сила и статусы (владелец, 15.12.2026): верно и быстро — сила +1 и интервал длиннее; верно, но медленно — сила та же; ошибка — 0;
// «освоено» — MASTERED верных подряд; статусы и интервалы — по силе
{
  const { remember } = await import('../src/core/lashonStore');
  const st: CourseStore = { s: {}, r: {}, xp: {}, w: {}, k: {} };
  const d0 = dayNo();
  remember(st, { x: true }, d0);
  if (statusOf(st, 'x') !== 'learning' || statusOf(st, 'y') !== 'new') err(`статусы: после первого ответа ${statusOf(st, 'x')}`);
  remember(st, { x: true }, d0, { x: true });
  if (st.k.x !== 1) err(`скорость: медленный верный ответ изменил силу: ${st.k.x}`);
  for (let k = 0; k < MASTERED; k++) remember(st, { x: true }, d0);
  if (statusOf(st, 'x') !== 'mastered' || st.k.x !== STRONG_MAX) err(`статусы: после ${MASTERED + 1} верных — ${statusOf(st, 'x')}, сила ${st.k.x}`);
  const it = { key: 'x' } as Item;
  if (dueItems([it], st, 1, [], d0 + 10).length || !dueItems([it], st, 1, [], d0 + gapOf(st, 'x')).length) err('интервалы: освоенное слово вернулось раньше срока или не вернулось');
  remember(st, { x: false }, d0);
  if (statusOf(st, 'x') !== 'practice' || st.k.x) err(`статусы: ошибка не сбросила силу: ${statusOf(st, 'x')}`);
  if (!dueItems([it], st, 1, [], d0).length) err('интервалы: ошибка не вернула слово сразу');
  const c = statusCount([it, it, { key: 'z' } as Item], st);
  if (c.practice !== 1 || c.new !== 1) err(`статусы: подсчёт ${JSON.stringify(c)}`);
  const merged = JSON.parse(mergeSnapshots({ 'niflaot:lashon': JSON.stringify({ s: {}, r: {}, xp: {}, w: {}, k: { a: 3 } }) }, { 'niflaot:lashon': JSON.stringify({ s: {}, r: {}, xp: {}, w: {}, k: { a: 1, b: 2 } }) })['niflaot:lashon']);
  if (merged.k.a !== 3 || merged.k.b !== 2) err(`слияние силы: ${JSON.stringify(merged.k)}`);
}

// «Читать Танах» по уровню: уровень — самый трудный, где есть целое занятие, иначе самый лёгкий, где хоть что-то есть
{
  const { levelFor, READ_LEVELS, READ_SESSION } = await import('../src/core/readYourself');
  const v = (share: number) => ({ share }) as never;
  if (levelFor(Array.from({ length: READ_SESSION }, () => v(1))) !== 1) err('«Читать Танах»: все стихи знакомы — уровень не 100 %');
  if (levelFor([v(1), ...Array.from({ length: READ_SESSION }, () => v(0.85))]) !== 0.8) err('«Читать Танах»: уровень 80 % не выбран');
  if (levelFor([v(0.7)]) !== READ_LEVELS.at(-1)) err('«Читать Танах»: один стих 70 % — не самый лёгкий уровень');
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

