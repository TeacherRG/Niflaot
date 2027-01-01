/**
 * «Рассказы Танаха» (public/stories, src/core/stories.ts): список и рассказы совпадают, у каждого — все части, места в
 * Танахе настоящие, Имена и написание проекта, нет следов разбора PDF.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { STORIES_START, STORIES_TOTAL, TORAH_FIRST, TORAH_TOTAL, allStories, nextStory, stepDay, storyDay, storyDayIndex, storyOfVerses, storyOn, torahExact, torahOn, torahStories, type StoriesIndex, type Story } from '../src/core/stories';
import { styleErrors } from './style-rules';
import { UK_NO } from './uk-rules';
import { lessonLabel, storyLessons, storyPlace, storyPsalms } from '../src/core/storyLessons';
import { TORAH_CHAPTERS } from '../src/core/torahBooks';
import { deckOfStory } from '../src/core/storyQuiz';
import cycleJson from '../src/tanakh/cycle.json';
import books from '../src/tanakh/books.json';
import { PARSHIOT } from '../src/lessons/parshiot';
import { TORAH_BOOKS } from '../src/core/academy';
import { HDate, getSedra, parshiot as HEBCAL_PARSHIOT } from '@hebcal/core';

const errors: string[] = [];
const json = <T,>(f: string): T => JSON.parse(readFileSync(new URL(`../public/stories/${f}`, import.meta.url), 'utf8'));
const x = json<StoriesIndex>('index.json');
const all = allStories(x);
const torah = torahStories(x);
/** оба ряда: Пророки и Писания, Тора */
const every = [...all, ...torah];
/** `check-stories.ts ru 129-131` — только эти русские рассказы (как `de`, `en` ниже) */
const ruOnly = process.argv[2] === 'ru' ? new Set(process.argv[3].split(',').flatMap((r) => { const [a, b = a] = r.split('-').map(Number); return Array.from({ length: b - a + 1 }, (_, i) => a + i); })) : null;
const verses = new Map<string, { section: string; verses: number[] }>([...books.books.map((b) => [b.slug, b] as const), ...TORAH_CHAPTERS.map((b) => [b.slug, { ...b, section: 'torah' }] as const)]);
if ([...all].sort((a, b) => a.n - b.n).some((s, i) => s.n !== i + 1)) errors.push('index: the numbers are not 1…N, each once');
if (all.length !== STORIES_TOTAL) errors.push(`STORIES_TOTAL is ${STORIES_TOTAL}, the index has ${all.length}`);
const files = readdirSync(new URL('../public/stories/', import.meta.url)).filter((f) => /^\d+\.json$/.test(f));
if (torah.length !== TORAH_TOTAL || [...torah].sort((a, b) => a.n - b.n).some((s, i) => s.n !== TORAH_FIRST + i)) errors.push(`the stories of the Torah: ${torah.length} in the index, TORAH_TOTAL is ${TORAH_TOTAL}`);
if (files.length !== every.length) errors.push(`${files.length} files, ${every.length} stories in the index`);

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
for (const m of every) {
  if (['de', 'en', 'uk'].includes(process.argv[2])) break; // only a translation is asked for
  if (ruOnly && !ruOnly.has(m.n)) continue;
  const s = json<Story>(`${m.n}.json`);
  const at = `story ${m.n}`;
  if (s.n !== m.n || (!ruOnly && s.title !== m.t)) errors.push(`${at}: the title differs from the index`);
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
if (ruOnly) {
  const mine = errors.filter((e) => /^story \d+:/.test(e));
  console.log(mine.join('\n') || `✓ stories ${process.argv[3]}`);
  process.exit(mine.length ? 1 : 0);
}
for (const b of x.books) for (const s of b.stories) if (s.r.some((r) => verses.get(r[0])?.section !== b.section) && s.n !== 71) errors.push(`story ${s.n}: a place of the other section`);
// the story of a passage, what to read next
const near = (b: string, c: number, v: number) => storyOfVerses(x, [{ b, c, v }])?.n;
if (near('joshua', 6, 10) !== 3 || near('judges', 7, 5) !== 14 || near('jonah', 2, 1) !== 84 || near('daniel', 2, 31) !== 115 || near('ezra', 8, 22) !== 117) errors.push('storyOfVerses finds another story');
if (nextStory(all, {})?.n !== 1 || nextStory(all, { 1: 5, 7: 9 })?.n !== 8 || nextStory(all, { 1: 5, 2: -9 })?.n !== 2 || nextStory(all, { [all[all.length - 1].n]: 5 })?.n !== 1) errors.push('nextStory');

// the pictures: one to each story, plain SVG — no text, scripts or links out — and what is drawn, for a blind reader
const alts = json<Record<string, Record<'ru' | 'en' | 'de' | 'uk', string>>>('art/alt.json');
for (const m of every) {
  let svg = '';
  try {
    svg = readFileSync(new URL(`../public/stories/art/${m.n}.svg`, import.meta.url), 'utf8');
  } catch {
    errors.push(`story ${m.n}: no picture`);
    continue;
  }
  if (!/viewBox="0 0 800 450"/.test(svg) || !svg.trimEnd().endsWith('</svg>')) errors.push(`story ${m.n}: the picture is not a whole 800×450 SVG`);
  if (/<(text|image|script|style|filter|foreignObject|animate)|\son\w+=|href="(?!#)/.test(svg)) errors.push(`story ${m.n}: text, script or a link in the picture`);
  for (const l of ['ru', 'en', 'de', 'uk'] as const) if (!alts[m.n]?.[l]?.trim() || alts[m.n][l].length > 110) errors.push(`story ${m.n}: the picture has no short description (${l})`);
}

// the Tanakh lessons of a story: the ready days about its place — and none of the neighbours'
const days = (cycleJson.days as [string, number, number, number, number][]).map(([date, a, b, c, d]) => ({ date, neviim: [a, b] as [number, number], ketuvim: [c, d] as [number, number] }));
const lessonsOf = (n: number, ready: (d: string) => boolean = () => true) => storyLessons(all.find((m) => m.n === n)!, days, ready);
for (const m of all) if (!lessonsOf(m.n).length) errors.push(`story ${m.n}: no day of the cycle is its lesson`);
if (lessonsOf(3).map((l) => l.date).join() !== '2026-10-21,2026-10-22,2026-10-23' || lessonLabel(lessonsOf(3)[1], 'ru') !== 'Йеґошуа 6:7–16') errors.push(`the lessons of story 3: ${lessonsOf(3).map((l) => lessonLabel(l, 'ru'))}`);
if (lessonsOf(12)[0].date !== '2026-12-30' || lessonsOf(2).some((l) => l.date === '2026-10-21') || lessonsOf(3, () => false).length) errors.push('storyLessons: the edges of a story, the days not ready');
const placed = (n: number, l: 'ru' | 'de') => storyPlace(all.find((m) => m.n === n)!, l).replace(/\u2060/g, '').replace(/\u00a0/g, ' ');
if (placed(3, 'ru') !== 'Йеґошуа 5:13 – 6:27' || placed(3, 'de') !== 'Jehoschua 5,13 – 6,27' || placed(1, 'ru') !== 'Йеґошуа 1:1 – 3:5' || placed(10, 'ru') !== 'Йеґошуа 23–24') errors.push(`storyPlace: ${placed(3, 'ru')} / ${placed(1, 'ru')} / ${placed(10, 'ru')}`);
if (!storyPsalms(all.find((m) => m.n === 90)!).includes(23) || storyPsalms(all[0]).length) errors.push('storyPsalms');

// the story of the day: a story a study day, none skipped, over Shabbat and the holidays; after the last — the first again
if (storyDay('2026-12-28') !== STORIES_START || storyDayIndex(STORIES_START) !== 0) errors.push('the plan does not start on its first day');
if (storyDayIndex('2027-01-09') !== null || storyDay('2027-01-09') !== '2027-01-10' || stepDay('2027-01-08', 1) !== '2027-01-10' || stepDay(STORIES_START, -1) !== null) errors.push('the story of the day and Shabbat');
for (let d: string = STORIES_START, k = 0; k < all.length + 2; k++, d = stepDay(d, 1)!) if (storyOn(all, d) !== all[k % all.length]) errors.push(`the story of ${d} is not number ${k + 1}`);

// the story of the Torah for today: six a portion, Sunday to Friday; on Shabbat — Friday's; verse counts as in the text of the Torah
for (const b of TORAH_CHAPTERS) {
  const text = JSON.parse(readFileSync(new URL(`../public/reading/torah/text/${b.slug[0].toUpperCase()}${b.slug.slice(1)}.json`, import.meta.url), 'utf8')) as Record<string, unknown>;
  if (Object.keys(text).length !== b.verses.reduce((a, v) => a + v, 0) || b.verses.some((v, i) => !text[`${i + 1}:${v}`])) errors.push(`TORAH_CHAPTERS: ${b.slug}`);
}
for (const b of x.books.filter((q) => q.section === 'torah')) {
  const id = PARSHIOT[b.parsha as keyof typeof PARSHIOT];
  // главы ещё нет в parshiot.ts, пока у неё нет урока, — рассказы готовятся раньше
  if (id && (id.name.ru !== b.title || !b.sat?.includes(id.shabbat))) errors.push(`${b.title}: the portion or its Shabbat is not as in src/lessons/parshiot.ts`);
  const k = TORAH_BOOKS.flatMap((q) => [...q.parshiot] as string[]).indexOf(b.parsha ?? '');
  if (k < 0 || !b.sat?.length) errors.push(`${b.title}: no such portion or no Shabbat`);
  for (const sat of b.sat ?? []) {
    const [y, m, d] = sat.split('-').map(Number);
    const day = new HDate(new Date(y, m - 1, d));
    if (day.getDay() !== 6 || !getSedra(day.getFullYear(), false).lookup(day).parsha.includes(HEBCAL_PARSHIOT[k])) errors.push(`${b.title}: is not read on ${sat}`);
  }
}
for (const m of torah) for (const adults of [true, false]) if (!deckOfStory(x, m.n, adults)) errors.push(`story ${m.n}: in no deck (STORY_SETS)`);
if (torahExact(x, '2027-01-03')?.n !== 502 || torahExact(x, '2027-01-08')?.n !== 507 || torahOn(x, '2027-01-09')?.n !== 507 || torahExact(x, '2027-01-10')?.n !== 508 || torahExact(x, '2027-01-15')?.n !== 513 || torahOn(x, '2026-12-29')?.n !== 501 || torahOn(x, '2026-12-20')?.n !== 525 || torahOn(x, '2026-10-02')) errors.push('the Torah story of the day');

/** Переводы (public/stories/de, en, uk): то же число частей и абзацев, что в русском, стиль de.chabad.org и chabad.org; `check-stories.ts de 1-14` — только эти. */
type Tr = 'de' | 'en' | 'uk';
const oneLang = (['de', 'en', 'uk'] as const).find((l) => l === process.argv[2]);
const only = oneLang ? (process.argv[3] ?? '1-999').split(',').flatMap((r) => { const [a, b = a] = r.split('-').map(Number); return every.filter((m) => m.n >= a && m.n <= b).map((m) => m.n); }) : null;
if (only) errors.length = 0;
const COMMON: [RegExp, string][] = [
  [/[А-Яа-яёґҐ]/, 'a Russian letter'],
  [/ {2}|\s[,.!?;:](?!\.)|<|>|undefined|##/, 'a slip of the text'],
];
const NO_TR: Record<Tr, [RegExp, string][]> = {
  // ה — «г», ג — «ґ», как на всём украинском сайте (scripts/uk-rules.ts)
  uk: UK_NO,
  de: [
    ...COMMON,
    [/\bHerr(n|en)? (der Heerscharen|G-tt|dein G-tt)|der HERR/, 'the Name: der Ewige'],
    [/Jesaja|Jeremia\b|Hesekiel|Ezechiel|Josua|Samuel|Salomo|Elija\b|Elias?\b|Elisa\b|Nebukadnezar|Jerusalem|Könige [12I]|Sprüche|Prediger|Klagelieder|Hiskia|Joschija\b|Zedekia|Pascha|Satan|Prophetin Debora|Gideon|Simson|Jonatan |Goliath/, 'the Hebrew form of the name (docs/TRANSLATION-GUIDE.md)'],
    [/Stiftshütte|Bundeslade|Sühneopfer|\bJünger(n|s)?\b|Kirche|Heiland|Christ|Sohn G-ttes/, 'not the Jewish wording'],
    [/[«»"]/, 'the quotes: „…“ and ‚…‘'],
  ],
  // the names — as in the passages of the day on the English site (JPS, chabad.org): Joshua, Samuel, Elijah; of the Torah — Moshe, Avraham
  en: [
    ...COMMON,
    [/\bLORD\b|\bGod\b|\bLord\b/, 'the Name: the L-rd, G-d'],
    [/(?<!Rabbi )Yehoshua|(?<!Rabbi )Shmuel|Shlomo|Eliyahu|Yeshayahu|Yirmiyahu|Yechezkel|Yerushalayim|\bShaul\b|\bGaza\b|\bJesse\b|Mordecai|Phinehas|\bEsau\b|\bNoah\b|\bJoseph\b|\bSimeon\b|Balaam|\bKorah\b/, 'the spelling of the English site (Joshua, Samuel, Yishai, Mordechai, Azzah)'],
    [/\b[Pp]salm|\bProverbs\b|Lamentations|Ecclesiastes|Passover|Hanukkah/, 'Tehillim, Mishlei, Eichah, Kohelet, Pesach, Chanukah'],
    [/Tabernacle|\bSatan\b|Holy Spirit|Holy Ghost|\bdisciple|\bchurch|Christ|Son of G-d|\bsinners?\b|[Ss]acrific|\b[Tt]he priests?\b(?! of)/, 'not the Jewish wording'],
    [/[«»„"']/, 'the quotes: “…”, ‘…’, ’'],
  ],
};
const QUOTES: Record<Tr, [string, string]> = { de: ['„', '“'], en: ['“', '”'], uk: ['«', '»'] };
for (const lang of oneLang ? [oneLang] : (['de', 'en', 'uk'] as const)) {
  const trIndex = only ? null : json<StoriesIndex>(`${lang}/index.json`);
  const titles = new Map(trIndex ? [...allStories(trIndex), ...torahStories(trIndex)].map((m) => [m.n, m]) : []);
  if (trIndex && JSON.stringify([...allStories(trIndex), ...torahStories(trIndex)].map(({ n, m, r }) => [n, m, r])) !== JSON.stringify(every.map(({ n, m, r }) => [n, m, r]))) errors.push(`${lang}/index.json: not the same stories as index.json (python3 scripts/stories-tr.py)`);
  for (const n of only ?? every.map((m) => m.n)) {
    const at = `${lang} ${n}`;
    const ru = json<Story>(`${n}.json`);
    let tr: Story;
    try {
      tr = json<Story>(`${lang}/${n}.json`);
    } catch (e) {
      errors.push(`${at}: ${(e as Error).message.slice(0, 90)}`);
      continue;
    }
    if (tr.n !== n || (trIndex && titles.get(n)?.t !== tr.title)) errors.push(`${at}: the number or the title differs from the index`);
    const shape = (s: Story) => JSON.stringify([s.lesson.split('\n').length, s.parts.map((p) => [!!p.h, p.p.map((q) => typeof q === 'string')])]);
    if (shape(tr) !== shape(ru)) errors.push(`${at}: not the same parts and paragraphs as the Russian story`);
    const flat = (s: Story) => [s.title, s.intro, ...s.parts.flatMap((p) => [p.h, ...p.p.map((q) => (typeof q === 'string' ? q : q.q))]), s.lesson, s.question];
    const [a, b] = [flat(ru), flat(tr)];
    b.forEach((p, i) => {
      if (a[i] && (!p || (a[i].length > 80 && (p.length < a[i].length * 0.75 || p.length > a[i].length * 1.75)))) errors.push(`${at}: too short or too long: ${p.slice(0, 60)}`);
      if (p.split(QUOTES[lang][0]).length !== p.split(QUOTES[lang][1]).length) errors.push(`${at}: ${QUOTES[lang].join('')} don't match: ${p.slice(0, 60)}`);
      for (const [re, why] of NO_TR[lang]) if (re.test(p)) errors.push(`${at}: ${why}: ${p.match(re)![0]} — ${p.slice(Math.max(0, p.search(re) - 25), p.search(re) + 35)}`);
      if (lang !== 'uk') for (const e of styleErrors(lang, p)) errors.push(`${at}: ${e}: ${p.slice(0, 50)}`);
    });
    if (!only && !tr.src) errors.push(`${at}: no src`);
  }
}

if (errors.length) {
  console.error(errors.join('\n'));
  console.error(`✗ stories: ${errors.length}`);
  process.exit(1);
}
console.log(`✓ stories: ${all.length} retellings of the Prophets and the Writings, ${torah.length} of the Torah`);
