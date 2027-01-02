/**
 * «Викторина вместе» (part of `npm run check`): the rules of a room (src/core/quizGame.ts) — joining, one answer,
 * points, the question closes when everyone answered, only the host moves the game, the right answer is not on the
 * screens before the reveal; and the decks of the site (src/core/quizDecks.ts) — every deck is one the server accepts,
 * the same questions and right answers in every language, the right answer not always in one place.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { PART_MAX, QUESTION_MS, deckPart, hostToday, nextQuiz, partCount, partRange, validPart, opened, answer, cleanName, hostCommand, join, newRoom, pickQuestions, tick, validDeck, view, type QuizDeck } from '../src/core/quizGame';
import { storyData } from './story-data';
import { ALONE, buildDecks, chapterDecks, deckProblems, QUIZ_LANGS, type DayQuiz } from '../src/core/quizDecks';
import { LESSON_GROUPS } from '../src/lessons';
import { allPassages } from '../src/core/hemshech';
import { gematria } from '../src/core/gematria';
import { styleErrors } from './style-rules';
import { UK_NO } from './uk-rules';
import ru from '../src/i18n/locales/ru';
import en from '../src/i18n/locales/en';
import de from '../src/i18n/locales/de';
import uk from '../src/i18n/locales/uk';

const errors: string[] = [];
const err = (s: string) => errors.push(s);

/* ───── the rules ───── */
const deck: QuizDeck = {
  id: 'test-deck',
  title: 'Test',
  questions: [
    { q: 'One?', o: ['a', 'b', 'c'], a: 1, ex: 'x' },
    { q: 'Two?', o: ['a', 'b'], a: 0 },
  ],
};
if (!validDeck(deck)) err('quiz: a good deck is refused');
if (validDeck({ ...deck, questions: [{ q: 'Q', o: ['a', 'a'], a: 0 }] })) err('quiz: same options accepted');
if (validDeck({ ...deck, questions: [{ q: 'Q', o: ['a', 'b'], a: 2 }] })) err('quiz: answer out of range accepted');
if (validDeck({ ...deck, id: '../x' })) err('quiz: a bad deck id accepted');
if (cleanName('  <b>Dov\u0000id</b>   the   great and wonderful ') !== 'bDovid/b the great a') err(`quiz: name cleaning «${cleanName('  <b>Dov\u0000id</b>   the   great and wonderful ')}»`);
if (cleanName('   ') !== null) err('quiz: an empty name accepted');

const t0 = 1_000_000;
const r = newRoom('ABCDE', 'key', 'ru', deck, t0);
if (join(r, 'p1aaaaaaaa', 'Dov') !== 'ok' || join(r, 'p2aaaaaaaa', 'Sara') !== 'ok') err('quiz: join');
if (hostCommand(r, 'next', t0)) err('quiz: «next» in the lobby');
if (!hostCommand(r, 'start', t0) || r.phase !== 'question') err('quiz: start');
const v = view(r, t0, 'p1aaaaaaaa');
if (v.reveal || JSON.stringify(v).includes('"a":1')) err('quiz: the right answer is on the screen before the reveal');
if (!answer(r, 'p1aaaaaaaa', 0, 1, t0)) err('quiz: a right answer refused');
if (answer(r, 'p1aaaaaaaa', 0, 2, t0 + 10)) err('quiz: a second answer accepted');
if (r.players.p1aaaaaaaa.score !== 200) err(`quiz: points for an instant answer ${r.players.p1aaaaaaaa.score}`);
if (answer(r, 'nobody0000', 0, 1, t0)) err('quiz: an answer from an unknown player');
if (!answer(r, 'p2aaaaaaaa', 0, 0, t0 + QUESTION_MS / 2) || r.phase !== 'reveal') err('quiz: everyone answered — the question must close');
if (r.players.p2aaaaaaaa.score !== 0) err('quiz: points for a wrong answer');
const rv = view(r, t0, 'p2aaaaaaaa');
if (rv.reveal?.a !== 1 || rv.reveal.counts.join() !== '1,1,0' || rv.me?.got !== 0 || rv.me.place !== 2) err(`quiz: reveal view ${JSON.stringify(rv)}`);
hostCommand(r, 'next', t0 + 20_000);
if (r.phase !== 'question' || r.i !== 1) err('quiz: next question');
answer(r, 'p1aaaaaaaa', 1, 0, t0 + 20_000 + QUESTION_MS / 2);
if (r.players.p1aaaaaaaa.score !== 350) err(`quiz: points at half time ${r.players.p1aaaaaaaa.score}`);
if (tick(r, t0 + 20_000 + QUESTION_MS - 1) || !tick(r, t0 + 20_000 + QUESTION_MS) || r.phase !== 'reveal') err('quiz: the time is up');
if (answer(r, 'p2aaaaaaaa', 1, 0, t0 + 20_000 + QUESTION_MS + 1)) err('quiz: an answer after the time');
hostCommand(r, 'next', t0 + 60_000);
if (r.phase !== 'final' || view(r, t0).top[0].name !== 'Dov') err('quiz: final');
if (join(r, 'p3aaaaaaaa', 'Late') !== 'started') err('quiz: joining a finished game');
const last = view(r, t0, 'p1aaaaaaaa');
if (last.log?.length !== 2 || last.log[0].pick !== 1 || last.log[1].a !== 0) err('quiz: the review of the answers at the end');
// the room goes on: other questions, the same players, the points of the room are added up
if (!nextQuiz(r, { ...deck, questions: deck.questions.slice(0, 1) }, 1) || r.phase !== 'lobby' || r.players.p1aaaaaaaa.score !== 0) err('quiz: the next game of the room');
if (view(r, t0, 'p1aaaaaaaa').me?.room !== 350 || view(r, t0, 'p1aaaaaaaa').log) err('quiz: the points of the room');
if (nextQuiz(r, deck, 1)) err('quiz: a new game before the end of this one');
hostCommand(r, 'start', t0);
if (view(r, t0, 'p1aaaaaaaa').reveal || r.players.p1aaaaaaaa.ans[0]) err('quiz: the answers of the last game are still there');

// parts: never more than PART_MAX questions, every question once, nearly equal
for (let n = 1; n <= 80; n++) {
  let next = 0;
  const sizes: number[] = [];
  for (let p = 1; p <= partCount(n); p++) {
    const [a, b] = partRange(n, p);
    if (a !== next) err(`quiz: parts of ${n}: a gap before part ${p}`);
    sizes.push(b - a);
    next = b;
  }
  if (next !== n || Math.max(...sizes) > PART_MAX || Math.max(...sizes) - Math.min(...sizes) > 1) err(`quiz: parts of ${n}: ${sizes}`);
}
if (validPart(40, 3) || validPart(40, 0) || !validPart(41, 3)) err('quiz: a part that is not there');
const p2 = deckPart({ ...deck, questions: Array.from({ length: 41 }, (_, k) => ({ q: `${k}`, o: ['a', 'b'], a: 0 })) }, 2);
if (p2.questions[0].k !== partRange(41, 2)[0] || !p2.title.endsWith('2/3')) err('quiz: a part of a deck');

if (pickQuestions(deck.questions, 6).length !== 2 || pickQuestions([...Array(30).keys()].map((k) => ({ q: `${k}`, o: ['a', 'b'], a: 0 })), 12).length !== 12)
  err('quiz: picking questions');

const dated = [{ q: 'a', o: ['1', '2'], a: 0, d: '2026-10-20' }, { q: 'b', o: ['1', '2'], a: 0 }];
const at = Date.parse('2026-10-19T12:00:00Z');
if (opened(dated, hostToday('2026-10-19', at)).length !== 1 || opened(dated, hostToday('2026-10-20', at)).length !== 2)
  err('quiz: questions of a day that has not begun are taken');
if (hostToday('2026-10-25', at) !== '2026-10-19' || hostToday('x', at) !== '2026-10-19') err('quiz: an unlikely date of the host is taken');

/* ───── the decks of the site ───── */
const dir = 'src/tanakh/quiz';
const tanakh = Object.fromEntries(readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => [f.slice(0, -5), JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as DayQuiz]));
const { index, decks } = buildDecks(tanakh, { ru, en, de, uk: { ...ru, ...uk } }, storyData());
for (const p of deckProblems(decks)) err(`quiz deck ${p}: the server would refuse it`);
for (const info of index) {
  const per = QUIZ_LANGS.map((l) => decks[l].find((d) => d.id === info.id)!);
  if (per.some((d) => !d || d.questions.length !== info.n)) err(`quiz deck ${info.id}: not the same questions in every language`);
  else if (per.some((d) => d.questions.some((q, k) => q.a !== per[0].questions[k].a || q.o.length !== per[0].questions[k].o.length)))
    err(`quiz deck ${info.id}: the right answers differ between languages`);
  if (info.from && (info.open?.length !== partCount(info.n) || info.open.some((d, k) => d < (info.open![k - 1] ?? info.from!)))) err(`quiz deck ${info.id}: the days its parts open`);
  const at = new Set(per[0]?.questions.map((q) => q.a));
  if (info.n >= 6 && at.size < 2) err(`quiz deck ${info.id}: the right answer is always in one place`);
  if (/<|&\w+;/.test(JSON.stringify(per))) err(`quiz deck ${info.id}: HTML left in the text`);
}
// the Prophets and the Writings go by chapters: every question of the days once, a deck is one game, no dates
const chapters = chapterDecks(tanakh);
const asked = chapters.flatMap((c) => c.items.map((i) => `${i.d}:${i.sec}:${i.k}`));
if (new Set(asked).size !== asked.length || asked.length !== Object.values(tanakh).reduce((n, d) => n + d.neviim.length + d.ketuvim.length, 0)) err('quiz: the questions of the passages by chapters');
for (const c of chapters) {
  const info = index.find((d) => d.id === c.id);
  if (!info || info.from || info.n > PART_MAX || info.book?.slug !== c.book.slug) err(`quiz deck ${c.id}: a chapter of Tanakh`);
}
if (index.some((d) => d.kind === 'tanakh' && !chapters.some((c) => c.id === d.id))) err('quiz: a deck of Tanakh that is not a chapter');
if (!index.some((d) => d.kind === 'torah')) err('quiz: no Torah deck');
// a portion of the Torah is asked by levels: stories, Baal HaTurim, the Rebbe's talk — each from its own lessons only
for (const d of index.filter((x) => x.kind === 'torah')) if (!d.parsha || !d.level) err(`quiz deck ${d.id}: no portion or level`);
for (const g of LESSON_GROUPS)
  for (const [level, lessons] of [['turim', g.lessons], ['rebbe', g.rebbe]] as const) {
    const d = decks.ru.find((x) => x.id === `torah-${g.id}-${level}`);
    if (!lessons.length !== !d) err(`quiz: ${g.id} — level ${level}`);
    for (const q of d?.questions ?? []) if (!q.at?.startsWith('facts/') && !lessons.some((l) => q.at!.startsWith(`${l.slug}/`))) err(`quiz deck ${d!.id}: «${q.q}» is from another lesson`);
  }

/* ───── a question of a game stands alone (src/quiz/alone.json) ───── */
const lessonOf = new Map(LESSON_GROUPS.flatMap((g) => [...g.lessons, ...g.rebbe]).map((l) => [l.slug, l]));
const passages = new Map(allPassages().map(({ p }) => [p.id, p.questions.length]));
for (const [group, items] of Object.entries(ALONE))
  for (const [key, x] of Object.entries(items)) {
    const where = `alone.json ${group} ${key}`;
    const [a, b] = key.split('.');
    const step = lessonOf.get(group)?.riddles[+a]?.steps[+b];
    const day = tanakh[group]?.[key[0] === 'n' ? 'neviim' : 'ketuvim']?.[+key.slice(1)];
    if (!(group === 'hs' ? +b < (passages.get(a) ?? 0) : step?.t === 'ch' || day)) err(`${where}: no such question`);
    const texts = x.q ?? x.lead;
    if (!texts || (x.q && x.lead) || Object.keys(x).length !== 1) { err(`${where}: «lead» or «q»`); continue; }
    for (const l of QUIZ_LANGS) {
      const s = texts[l];
      if (!s || /\?[»”“]?$/.test(s) === !!x.lead) { err(`${where} ${l}: ${s ? 'the question mark' : 'no text'}`); continue; }
      const bad = l === 'uk' ? UK_NO.filter(([re]) => re.test(s)).map(([, w]) => w) : l === 'ru' ? (/Бог|Господ|псал|[A-Za-z]/i.test(s) ? ['the Name / style'] : []) : styleErrors(l, s);
      for (const w of bad) err(`${where} ${l}: ${w} — «${s}»`);
      // «Гематрия: וארא (…) = 208.» — the sum of the letters
      const g = /^(?:Гематрия|Gematria|Гематрія): ([\u05d0-\u05ea ]+?) \(.*?\) = (\d+)/.exec(s);
      if (g && gematria(g[1]) !== +g[2]) err(`${where} ${l}: ${g[1]} = ${gematria(g[1])}, not ${g[2]}`);
      if ((s.match(/\d+/g) ?? []).join() !== (texts.ru.match(/\d+/g) ?? []).join()) err(`${where} ${l}: numbers differ from the Russian`);
    }
  }
// «этому числу», «та же гематрия», «этот стих» — the number / the place must be in the question itself
for (const d of decks.ru)
  if (d.id.startsWith('torah-'))
    for (const q of d.questions)
      if (/(равн|это) \S*\s?числ|этому числу|то же число|т(а|ой|у) же гематри/i.test(q.q) && !/\d/.test(q.q)) err(`quiz deck ${d.id}: «${q.q}» — the number is not in the question: add «lead» to src/quiz/alone.json`);

const storyPortion = (id: string) => index.find((d) => d.id === id)?.level === 'stories';
// «Рассказы Торы»: a game takes ten statements — a portion's deck has at least ten questions, the children's too
for (const d of decks.ru) if (storyPortion(d.id) && d.questions.length < 10) err(`quiz deck ${d.id}: ${d.questions.length} questions — add to src/quiz/stories-extra.json`);
for (const d of decks.uk) if (storyPortion(d.id)) for (const q of d.questions) for (const [re, w] of UK_NO) if ([q.q, ...q.o].some((x) => re.test(x))) err(`quiz deck ${d.id} uk: ${w} — «${q.q}»`);

if (errors.length) {
  console.error(errors.map((e) => '✗ ' + e).join('\n'));
  process.exit(1);
}
console.log(`✓ Викторина вместе: правила комнаты, ${index.length} колод (${index.map((d) => d.n).reduce((a, b) => a + b, 0)} вопросов) — на ru/en/de/uk, сервер их примет`);
