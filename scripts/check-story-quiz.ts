/**
 * «Проверь себя» к «Рассказам Танаха» (public/stories/quiz/<n>.json, src/core/storyQuiz.ts): 5 ru/en/de/uk, верный вариант первый; из них же — колоды «Викторины вместе» и «Правды или лжи» (src/core/quizDecks.ts), поэтому
 * вопрос понятен сам по себе. `check-story-quiz.ts 1-13,120` — только эти рассказы.
 */
import { readFileSync } from 'node:fs';
import { STORIES_TOTAL, type Story } from '../src/core/stories';
import { styleErrors } from './style-rules';
import { UK_NO } from './uk-rules';

type T3 = Record<'ru' | 'en' | 'de' | 'uk', string>;
const json = <T,>(f: string): T => JSON.parse(readFileSync(new URL(`../public/stories/${f}`, import.meta.url), 'utf8'));
const errors: string[] = [];
const arg = process.argv[2];
const numbers = (arg ?? `1-${STORIES_TOTAL}`).split(',').flatMap((r) => { const [a, b = a] = r.split('-').map(Number); return Array.from({ length: b - a + 1 }, (_, i) => a + i); });
const NO: Record<keyof T3, [RegExp, string][]> = {
  ru: [
    [/(^|[^А-Яа-яёґҐ-])Бог(а|у|ом|е)?(?![а-яё])|Господ([ьаи](?!н)|ом|у)(?![а-яё])/, 'the Name: Б-г, Г-сподь'],
    [/[Пп]сал(о?м|ты)|Иерусалим|Моисе|Иисус|Ветхий|[Фф]илист|Голиаф/, 'the wording of the project'],
    [/Йеошуа|Авраам|Элияу|Йешаяу|Ирмеяу|Хизкияу|Йошияу|Йеуд|Теилим/, 'ґ'],
    [/в эт(ом|ой) (рассказе|истории|главе)|из этого|из перечисл|(^|\s)НЕ(\s|$)|[Вв]се (ответы|варианты)|[Нн]ичего из/, 'not clear by itself / not for «Правда или ложь»'],
    [/["„“”]|[A-Za-z]/, 'quotes «…», Russian letters'],
  ],
  uk: [...UK_NO, [/у цьому (оповіданні|розділі)|у цій (історії|главі)|(з|із) цього|з перелічен|(^|\s)НЕ(\s|$)|[Уу]сі (відповіді|варіанти)|[Нн]ічого з/, 'not clear by itself']],
  en: [
    [/\bLORD\b|\bpsalm|Passover|Jerusalem’s Bible|Tabernacle|\bSatan\b/i, 'the wording of the project'],
    [/(?<!Rabbi )Yehoshua|(?<!Rabbi )Shmuel|Shlomo|Eliyahu|Yeshayahu|Yirmiyahu|Yechezkel|\bGaza\b|\bJesse\b|Mordecai/, 'the spelling of the English site'],
    [/in this (story|chapter)|of these|of the following|\bNOT\b|[Aa]ll of the|[Nn]one of/, 'not clear by itself'],
    [/[«»„"'А-Яа-я]/, 'quotes “…”, ’'],
  ],
  de: [
    [/Jesaja|Jeremia\b|Hesekiel|Josua|Samuel|Salomo|Elija\b|Elisa\b|Nebukadnezar|Jerusalem|Gideon|Simson|Goliath|Satan/, 'the Hebrew form of the name'],
    [/in dieser (Geschichte)|in diesem Kapitel|davon|von diesen|\bNICHT\b|[Aa]lle Antworten|[Nn]ichts davon/, 'not clear by itself'],
    [/[«»"А-Яа-я]/, 'quotes „…“'],
  ],
};
let n = 0;
const asked = new Map<string, string>();
for (const k of numbers) {
  const at = `quiz ${k}`;
  let qs: { p: number; h?: number; q: T3; o: T3[]; e: T3 }[];
  try {
    qs = json(`quiz/${k}.json`);
  } catch (e) {
    errors.push(`${at}: ${(e as Error).message.slice(0, 90)}`);
    continue;
  }
  const parts = json<Story>(`${k}.json`).parts.length;
  if (qs.length !== 5) errors.push(`${at}: ${qs.length} questions, not 5`);
  if (qs.filter((q) => q.h).length !== 2) errors.push(`${at}: ${qs.filter((q) => q.h).length} harder questions, not 2`);
  if (qs.some((q, i) => i && q.p < qs[i - 1].p)) errors.push(`${at}: not in the order of the story`);
  for (const lang of ['ru', 'en', 'de', 'uk'] as const) if (qs.filter((q) => q.o.every((o, i) => !i || o[lang]?.length < q.o[0][lang]?.length)).length > 3) errors.push(`${at} ${lang}: the right option is the longest in more than 3 questions`);
  qs.forEach((q, i) => {
    n++;
    const w = `${at}.${i + 1}`;
    if (!(q.p >= 1 && q.p <= parts)) errors.push(`${w}: no part ${q.p}`);
    if (q.o?.length !== 4) errors.push(`${w}: ${q.o?.length} options`);
    for (const lang of ['ru', 'en', 'de', 'uk'] as const) {
      const all = [q.q?.[lang], ...(q.o ?? []).map((o) => o[lang]), q.e?.[lang]];
      if (all.some((x) => !x?.trim())) { errors.push(`${w} ${lang}: empty`); continue; }
      if (!/\?[»”“]?$/.test(q.q[lang])) errors.push(`${w} ${lang}: not a question: ${q.q[lang]}`);
      if (q.q[lang].length > 200 || q.o.some((o) => o[lang].length > 110) || q.e[lang].length > 195) errors.push(`${w} ${lang}: too long`);
      if (new Set(q.o.map((o) => o[lang].toLowerCase())).size !== q.o.length) errors.push(`${w} ${lang}: the same options`);
      if (!/[.!?…»”“)]$/.test(q.e[lang])) errors.push(`${w} ${lang}: the explanation breaks off`);
      if (q.o.some((o) => /\.$/.test(o[lang]))) errors.push(`${w} ${lang}: no full stop after an option`);
      const twice = asked.get(q.q[lang]);
      if (twice) errors.push(`${w} ${lang}: the same question as ${twice}`);
      asked.set(q.q[lang], w);
      for (const x of all) {
        for (const [re, why] of NO[lang]) if (re.test(x)) errors.push(`${w} ${lang}: ${why}: ${x.match(re)![0]} — ${x.slice(0, 90)}`);
        if (/ {2}|\s[,.!?;:](?!\.)|<|>|undefined/.test(x)) errors.push(`${w} ${lang}: a slip: ${x}`);
        if (lang === 'en' || lang === 'de') for (const e of styleErrors(lang, x)) errors.push(`${w} ${lang}: ${e}`);
      }
    }
  });
}
if (errors.length) {
  console.error(errors.join('\n'));
  console.error(`✗ story quiz: ${errors.length}`);
  process.exit(1);
}
console.log(`✓ «Проверь себя»: ${n} questions to ${numbers.length} stories, ru/en/de/uk`);
