/**
 * «Рассказы Танаха» (public/stories, src/core/stories.ts): список и рассказы совпадают, у каждого — все части, места в
 * Танахе настоящие, Имена и написание проекта, нет следов разбора PDF.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { STORIES_START, STORIES_TOTAL, allStories, nextStory, stepDay, storyDay, storyDayIndex, storyOfVerses, storyOn, type StoriesIndex, type Story } from '../src/core/stories';
import books from '../src/tanakh/books.json';

const errors: string[] = [];
const json = <T,>(f: string): T => JSON.parse(readFileSync(new URL(`../public/stories/${f}`, import.meta.url), 'utf8'));
const x = json<StoriesIndex>('index.json');
const all = allStories(x);
const verses = new Map(books.books.map((b) => [b.slug, b]));
if ([...all].sort((a, b) => a.n - b.n).some((s, i) => s.n !== i + 1)) errors.push('index: the numbers are not 1…N, each once');
if (all.length !== STORIES_TOTAL) errors.push(`STORIES_TOTAL is ${STORIES_TOTAL}, the index has ${all.length}`);
const files = readdirSync(new URL('../public/stories/', import.meta.url)).filter((f) => /^\d+\.json$/.test(f));
if (files.length !== all.length) errors.push(`${files.length} files, ${all.length} stories in the index`);

/** что в тексте для детей быть не может: [что, почему] */
const NO: [RegExp, string][] = [
  [/(^|[^А-Яа-яёґ-])Бог(а|у|ом|е)?(?![а-яё])/, 'the Name: Б-г'],
  [/Господ([ьаи](?!н)|ом|у)(?![а-яё])/, 'the Name: Г-сподь'],
  [/Иегов|Яхве/, 'the Name'],
  [/(^|[^А-Яа-яё-])(Гсп|Бга|Бгу|Бгом)/, 'the Name lost its hyphen'],
  [/[Пп]сал(о?м|ты)/, 'not «псалом» — «глава Теґилим»'],
  [/[Mm]ychitas|MyChitas|наш[а-я]* Хитас/, 'MyChitas is another project'],
  [/Ветхий|скини[яюие]|сын[аоу]?м? Б-жь?[иея]|Пасх[аиуе]|Иерусалим(?!ск)|Моисе[йя]|Иисус/, 'not the Jewish wording'],
  [/Йеошуа|Авраам|Элияу|Йешаяу|Ирмеяу|Хизкияу|Йошияу|Йеуд|Теилим|Мелахим|Ярдэн|Кетувим/, 'the spelling of the project (ґ)'],
  [/[А-ЯЁ]{1,3} [А-ЯЁ]{1,3} [А-ЯЁ]{1,3} /, 'letters set apart — a trace of the PDF'],
  [/(^|\s)[ВАИКСОУ]\s[А-Яа-яё]*$/, 'a torn line'],
  [/ {2}|\s[,.!?;:]|<|>|undefined|НЕТ —|\[|##/, 'a slip of the text'],
];
for (const m of all) {
  const s = json<Story>(`${m.n}.json`);
  const at = `story ${m.n}`;
  if (s.n !== m.n || s.title !== m.t) errors.push(`${at}: the title differs from the index`);
  for (const k of ['title', 'intro', 'lesson', 'question', 'src'] as const) if (!s[k]?.trim()) errors.push(`${at}: no ${k}`);
  if (!s.question.includes('?')) errors.push(`${at}: the question asks nothing`);
  if (s.parts.length < 2 || s.parts.some((p) => !p.p.length)) errors.push(`${at}: parts without text`);
  if (s.parts.slice(1).some((p) => !p.h)) errors.push(`${at}: a part without a heading`);
  const paras = s.parts.flatMap((p) => p.p.map((q) => (typeof q === 'string' ? q : q.q)));
  for (const p of [s.intro, ...paras, ...s.lesson.split('\n'), s.question]) {
    if (!/^[«„(А-ЯЁҐ0-9—…]/.test(p)) errors.push(`${at}: starts in the middle: ${p.slice(0, 50)}`);
    if (!/[.!?…»“:)]$/.test(p)) errors.push(`${at}: breaks off: …${p.slice(-50)}`);
    if (p.split('«').length !== p.split('»').length) errors.push(`${at}: «» don't match: ${p.slice(0, 50)}`);
  }
  for (const p of [s.title, s.intro, ...s.parts.map((q) => q.h), ...paras, s.lesson, s.question, s.src])
    for (const [re, why] of NO) if (re.test(p)) errors.push(`${at}: ${why}: ${p.match(re)![0]} — ${p.slice(Math.max(0, p.search(re) - 25), p.search(re) + 35)}`);
  if (!m.r.length) errors.push(`${at}: no place in the Tanakh`);
  for (const [b, c1, v1, c2, v2] of m.r) {
    const v = verses.get(b)?.verses;
    if (!v || !v[c1 - 1] || !v[c2 - 1] || v1 < 1 || v1 > v[c1 - 1] || v2 > v[c2 - 1] || c2 < c1 || (c1 === c2 && v2 < v1)) errors.push(`${at}: no such place ${b} ${c1}:${v1}–${c2}:${v2}`);
  }
}
for (const b of x.books) for (const s of b.stories) if (s.r.some((r) => verses.get(r[0])?.section !== b.section) && s.n !== 71) errors.push(`story ${s.n}: a place of the other section`);
// the story of a passage, what to read next
const near = (b: string, c: number, v: number) => storyOfVerses(x, [{ b, c, v }])?.n;
if (near('joshua', 6, 10) !== 3 || near('judges', 7, 5) !== 14 || near('jonah', 2, 1) !== 84 || near('daniel', 2, 31) !== 115 || near('ezra', 8, 22) !== 117) errors.push('storyOfVerses finds another story');
if (nextStory(all, {})?.n !== 1 || nextStory(all, { 1: 5, 7: 9 })?.n !== 8 || nextStory(all, { 1: 5, 2: -9 })?.n !== 2 || nextStory(all, { [all[all.length - 1].n]: 5 })?.n !== 1) errors.push('nextStory');

// the story of the day: a story a study day, none skipped, over Shabbat and the holidays; after the last — the first again
if (storyDay('2026-12-28') !== STORIES_START || storyDayIndex(STORIES_START) !== 0) errors.push('the plan does not start on its first day');
if (storyDayIndex('2027-01-09') !== null || storyDay('2027-01-09') !== '2027-01-10' || stepDay('2027-01-08', 1) !== '2027-01-10' || stepDay(STORIES_START, -1) !== null) errors.push('the story of the day and Shabbat');
for (let d: string = STORIES_START, k = 0; k < all.length + 2; k++, d = stepDay(d, 1)!) if (storyOn(all, d) !== all[k % all.length]) errors.push(`the story of ${d} is not number ${k + 1}`);

if (errors.length) {
  console.error(errors.join('\n'));
  console.error(`✗ stories: ${errors.length}`);
  process.exit(1);
}
console.log(`✓ stories: ${all.length} retellings of the Prophets and the Writings`);
