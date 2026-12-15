/**
 * Проверка «Весёлого паровозика» (src/core/cheder.ts): стихи — слово в слово как в Ленинградском кодексе (без кантилляции,
 * Имя — ה׳), кусочки складываются в стих, фразы покрывают кусочки, голос не произносит Имя; буквы; интервальное повторение;
 * занятия на каждый день недели не пустые.
 */
import { readFileSync } from 'node:fs';
import {
  CH_LETTERS,
  CH_VERSES,
  chederTexts,
  chunkId,
  dayLesson,
  emptyStore,
  introduce,
  letterLesson,
  nextNew,
  phraseId,
  spokenOf,
  touch,
  verseId,
  verseLesson,
  verseSay,
  weekDone,
  dayKey,
  type ChStore,
} from '../src/core/cheder';

let bad = 0;
const fail = (m: string) => {
  bad++;
  console.error('✗', m);
};

const codex = (book: string, ref: string) =>
  (JSON.parse(readFileSync(`public/reading/torah/text/${book}.json`, 'utf8')) as Record<string, string>)[ref]
    .replace(/[֑-ֽ֯]/g, '')
    .replace(/׃$/, '')
    .replace(/יְהוָה/g, 'ה׳')
    .trim();
const SRC: Record<string, string> = { tora: codex('Deuteronomy', '33:4'), vayikra: codex('Leviticus', '1:1') };
// пирог и яйцо — из отрывков дня Пророков (Tanach with Nikkud): Имя אֲדֹנָי יְהוִה → אֲדֹ-נָי ה׳
const navi = (date: string, b: string, c: number, vs: number[]) => {
  const d = JSON.parse(readFileSync(`public/tanakh/${date}.json`, 'utf8')) as { neviim: { verses: { b: string; c: number; v: number; he: string }[] } };
  return vs
    .map((v) => d.neviim.verses.find((x) => x.b === b && x.c === c && x.v === v)!.he.replace(/׃$/, ''))
    .join(' ')
    .replace(/אֲדֹנָי יְהֹוִה|אֲדֹנָי יְהוִה/g, 'אֲדֹ-נָי ה׳');
};
SRC.cake = navi('2028-06-20', 'isaiah', 50, [4, 5]);
SRC.egg = navi('2029-01-04', 'ezekiel', 3, [3]);
if (CH_VERSES.filter((v) => v.listen).length !== 2) fail('two listening cards');

for (const v of CH_VERSES) {
  if (SRC[v.id] && SRC[v.id].normalize('NFD') !== v.full.normalize('NFD')) fail(`${v.id}: text ≠ codex\n  ${v.full}\n  ${SRC[v.id]}`);
  if (v.chunks.map((c) => c.he).join(' ') !== v.full) fail(`${v.id}: chunks do not make the verse`);
  let next = 0;
  for (const [a, b] of v.phrases) {
    if (a !== next || b < a) fail(`${v.id}: phrases not in a row`);
    next = b + 1;
  }
  if (next !== v.chunks.length) fail(`${v.id}: phrases do not cover the verse`);
  for (const c of v.chunks) for (const l of ['ru', 'en', 'de'] as const) if (!c.tr[l]) fail(`${v.id}: no ${l} for ${c.he}`);
}
if (CH_VERSES.filter((v) => v.main).length !== 2) fail('two main verses');
for (const t of chederTexts('he')) {
  const bare = t.replace(/[֑-ׇ]/g, '');
  // Имена голос говорит полностью, как в молитве (владелец, 14.12.2026: «это для обучения»), но не буквами и не заменами
  if (/ה׳|יהוה|א-ל|ש-די|השם|אדושם|קל שקי/.test(bare) || /[a-zA-Zа-яА-Я]/.test(t)) fail(`voice: a Name spelled, a substitute or not Hebrew: ${t}`);
}
for (const lang of ['ru', 'en', 'de'] as const) {
  const xs = chederTexts(lang);
  if (xs.length < 20) fail(`${lang}: the dove's prompts`);
  for (const t of xs) if (/[א-ת]/.test(t) || /\bGott\b|\bGod\b|Бог/.test(t)) fail(`${lang}: Hebrew or a Name in a prompt: ${t}`);
}
if (CH_VERSES.some((v) => v.chunks.some((c) => /ה׳|-/.test(c.he) && !c.say))) fail('a chunk with a Name has no `say`');
const said = (id: string) => verseSay(CH_VERSES.find((v) => v.id === id)!);
if (!said('vayikra').includes('אֲדֹנָי') || !said('bakasha').includes('וְאֵל שַׁדַּי') || !said('cake').startsWith('אֲדֹנָי אֱלֹהִים')) fail('the Names are said in full');
if (new Set(CH_LETTERS.map((l) => l.he)).size !== 27) fail('27 letters');
if (new Set(CH_LETTERS.map((l) => l.word)).size !== 27) fail('each letter — its own word');
// некошерных животных не берём (владелец, 14.12.2026)
const TREF = ['אריה', 'גמל', 'פיל', 'טוס', 'חזיר', 'ארנב', 'שפן', 'סוס', 'חמור', 'כלב', 'חתול', 'קוף', 'דוב', 'נשר', 'עורב', 'נחש', 'צב', 'צפרדע', 'זאב', 'שועל', 'נמר', 'עכבר', 'תנין', 'ינשוף', 'דולפין', 'לוויתן', 'פרפר', 'דבורה', 'נמלה'];
const TREF_EMOJI = /[🦁🐫🐪🐘🦚🐷🐖🐰🐇🐴🐎🐶🐕🐱🐈🐒🐵🐻🦅🐍🐢🐸🐺🦊🐯🐅🐭🐁🐊🦉🐬🐳🐋🦋🐝🐜🦓🦒🦛🦏🐙🦀🦞🦐]/u;
for (const l of CH_LETTERS) {
  const w = l.word.replace(/[֑-ׇ]/g, '');
  if (TREF.includes(w) || TREF_EMOJI.test(l.emoji)) fail(`${l.he}: ${l.word} ${l.emoji} — non-kosher animal`);
}
for (const l of CH_LETTERS) {
  const first = l.word.replace(/[֑-ׇ]/g, '');
  const want = { ך: 'ך', ם: 'ם', ן: 'ן', ף: 'ף', ץ: 'ץ' }[l.he];
  const w0 = [...l.word.normalize('NFC')].slice(0, 3).join('');
  if (want ? !first.endsWith(want) : first[0] !== l.he[0] || (l.he.length > 1 && !w0.includes(l.he[1]))) fail(`${l.he}: the word ${l.word} does not ${want ? 'end' : 'start'} with it`);
}

// буквы, у которых в начале слова есть точка, — с точкой и в карточке (владелец, 15.12.2026: «вейс, а не бейс»)
for (const l of CH_LETTERS) {
  const dot = [...l.word].slice(1, 4).find((c) => c === '\u05BC' || c === '\u05C1');
  if (dot && l.word[0] === l.he[0] && 'בכפתש'.includes(l.word[0]) && !l.he.includes(dot)) fail(`${l.he}: the word ${l.word} begins with ${l.word[0]}${dot} — show the letter so`);
}

// повторение: вспомнил — дальше, забыл — шаг назад (не с начала)
let s: ChStore = emptyStore();
const id = chunkId(CH_VERSES[0], 0);
s = introduce(s, id, 100);
if (s.m[id][0] !== 1 || s.m[id][1] !== 101) fail('introduce: box 1, tomorrow');
s = touch(s, id, true, 101);
if (s.m[id][0] !== 2 || s.m[id][1] !== 104) fail('box 2 → 3 days');
s = touch(s, id, true, 104);
if (s.m[id][0] !== 3 || s.m[id][1] !== 111) fail('box 3 → a week');
s = touch(s, id, true, 104);
if (s.m[id][0] !== 3) fail('one step a day');
s = touch(s, id, false, 111);
if (s.m[id][0] !== 2 || s.m[id][1] !== 112) fail('forgot → one box down, tomorrow');

// путь стиха: все кусочки, все фразы, весь стих
for (let vi = 0; vi < CH_VERSES.length; vi++) {
  const v = CH_VERSES[vi];
  if (v.listen) {
    if (nextNew(emptyStore(), vi) || verseLesson(emptyStore(), vi, 1)[0]?.k !== 'listen' || !v.note) fail(`${v.id}: a listening card`);
    continue;
  }
  let x = emptyStore();
  const seq: string[] = [];
  for (let k = 0; k < 40; k++) {
    const st = nextNew(x, vi);
    if (!st) break;
    const key = st.k === 'chunk' ? chunkId(v, st.i) : st.k === 'phrase' ? phraseId(v, st.i) : verseId(v);
    seq.push(key);
    x = introduce(x, key, 1);
  }
  if (seq.length !== v.chunks.length + v.phrases.length + 1) fail(`${v.id}: path ${seq.length}`);
  if (seq[seq.length - 1] !== verseId(v)) fail(`${v.id}: the whole verse last`);
  for (let d = 0; d < 7; d++) if (!dayLesson(x, 5, d).length) fail(`day ${d}: empty lesson`);
  if (!verseLesson(x, vi, 30).length) fail(`${v.id}: empty verse lesson`);
}
if (letterLesson(emptyStore(), 1).length !== 2) fail('first letter lesson: intro + game');
for (let d = 0; d < 7; d++) if (!dayLesson(emptyStore(), 1, d).length) fail(`day ${d}: empty first lesson`);

// неделя: 5 дней занятий вс–пт
let w = emptyStore();
const sun = Date.UTC(2025, 11, 7) / 86400000; // воскресенье
if (new Date(sun * 86400000).getUTCDay() !== 0) fail('sunday');
for (let d = 0; d < 5; d++) w = { ...w, d: { ...w.d, [dayKey(sun + d)]: 1 } };
if (!weekDone(w, sun + 4)) fail('week of 5 days');
if (weekDone({ ...w, d: { [dayKey(sun)]: 1 } }, sun + 4)) fail('one day is no week');
void spokenOf;

// ашкеназское чтение для голоса
{
  const { ashkenazi } = await import('../src/core/cheder');
  const want: [string, string][] = [
    ['אָלֶף', 'אַלֶף'],
    ['תָו', 'סוֹף'],
    ['מֹשֶׁה', 'מֹישֶׁה'],
    ['תּוֹרָה', 'תּוֹירוֹה'],
    ['אֱמוּנָתִי', 'אֱמוּנוֹסִי'],
    ['לְךָ', 'לְכוֹ'],
    ['צִוָּה', 'צִווֹה'],
    ['מֵם', 'מֵים'],
    ['קְהִלַּת', 'קְהִלַּס'],
    ['כַּף סוֹפִית', 'כּוֹף סוֹפִיס'],
  ];
  for (const [a, b] of want) if (ashkenazi(a) !== b) fail(`ashkenazi(${a}) = ${ashkenazi(a)}, want ${b}`);
  if (!chederTexts('he').includes(ashkenazi(verseSay(CH_VERSES[0])))) fail('ashkenazi texts are not in the voice file');
}

if (bad) {
  console.error(`check-cheder: ${bad} problem(s)`);
  process.exit(1);
}
console.log(`check-cheder: ok — ${CH_LETTERS.length} letters, ${CH_VERSES.length} texts, ${chederTexts('he').length} Hebrew + ${chederTexts('ru').length} prompts`);
