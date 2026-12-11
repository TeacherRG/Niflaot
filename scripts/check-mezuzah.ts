/**
 * «Установка мезузы» (`#/mezuzah`): тексты src/mezuzah/<ru|en|de>.ts одной формы (те же разделы, шаги, темы и
 * номера вопросов), 60 вопросов 1…60 по разу, шаги ведут на существующие разделы, HTML — только p, ul, ol, li, b, i,
 * span class="he"; Имена — Б-г, Г-сподь, G-d, L-rd, G-tt; английский и немецкий — по scripts/style-rules.ts.
 */
import ru from '../src/mezuzah/ru';
import en from '../src/mezuzah/en';
import de from '../src/mezuzah/de';
import type { MezuzahText } from '../src/mezuzah/types';
import { STYLE_RULES } from './style-rules';

const errs: string[] = [];
const err = (m: string) => errs.push(m);
const T: Record<'ru' | 'en' | 'de', MezuzahText> = { ru, en, de };

const strings = (x: unknown): string[] =>
  typeof x === 'string' ? [x] : Array.isArray(x) ? x.flatMap(strings) : x && typeof x === 'object' ? Object.values(x).flatMap(strings) : [];

const ids = ru.sections.map((s) => s.id);
for (const [l, t] of Object.entries(T) as [keyof typeof T, MezuzahText][]) {
  if (t.sections.map((s) => s.id).join() !== ids.join()) err(`${l}: разделы не те же, что в ru`);
  if (t.steps.length !== ru.steps.length) err(`${l}: шагов ${t.steps.length}, в ru ${ru.steps.length}`);
  t.steps.forEach(([, , to], i) => {
    if (to && to !== 'blessing' && !ids.includes(to)) err(`${l}: шаг ${i + 1} ведёт на несуществующий раздел ${to}`);
    if (to !== ru.steps[i][2]) err(`${l}: шаг ${i + 1} ведёт не туда, куда в ru`);
  });
  if (t.qa.length !== ru.qa.length) err(`${l}: тем вопросов ${t.qa.length}, в ru ${ru.qa.length}`);
  t.qa.forEach(([, items], k) => {
    const a = items.map((x) => x[0]).join();
    if (a !== ru.qa[k]?.[1].map((x) => x[0]).join()) err(`${l}: в теме ${k + 1} другие вопросы, чем в ru`);
  });
  if (t.cases.items.map((x) => x[0]).join() !== ru.cases.items.map((x) => x[0]).join()) err(`${l}: сложные случаи не те же, что в ru`);
  // плитки: каждый раздел, благословение, вопросы и сложные случаи — вопрос и короткий ответ
  const want = [...ids, 'blessing', 'online', 'qa', 'cases'].sort().join();
  if (Object.keys(t.ui.tiles).sort().join() !== want) err(`${l}: плитки — не ${want}`);
  for (const [id, [qq, a]] of Object.entries(t.ui.tiles)) if (a.length > 200 || !qq.trim()) err(`${l}: плитка ${id}: ответ длиннее 200 знаков или нет вопроса`);
  if (t.ui.stages.length !== 4) err(`${l}: этапов не 4`);
  if (t.ui.online.steps.length !== ru.ui.online.steps.length || t.ui.online.why.length !== ru.ui.online.why.length) err(`${l}: онлайн-проверка — не те же шаги, что в ru`);
  if (t.qa.length !== 8) err(`${l}: тем вопросов не 8 — поправьте QA_OF в MezuzahPage.tsx`);
  const nums = t.qa.flatMap(([, items]) => items.map((x) => x[0])).sort((a, b) => a - b);
  if (nums.length !== 60 || nums.some((n, i) => n !== i + 1)) err(`${l}: вопросы — не 1…60 по разу`);
  for (const s of strings(t)) {
    if (!s.trim()) err(`${l}: пустой текст`);
    for (const tag of s.match(/<[^>]+>/g) ?? [])
      if (!/^<\/?(p|ul|ol|li|b|i)>$|^<span class="he">$|^<\/span>$/.test(tag)) err(`${l}: недопустимый тег ${tag}`);
    if (l === 'ru' && /(^|[^\p{L}-])(Бог|Господ|Бож|божеств)/u.test(s)) err(`ru: Имена — Б-г, Г-сподь: ${s.slice(0, 80)}`);
    if (l !== 'ru') for (const r of STYLE_RULES[l]) if (r.re.test(s)) err(`${l}: ${r.re} → ${r.use}: ${s.slice(0, 80)}`);
    if (/[a-z]/i.test(s) && l === 'ru' && /\b(the|and|der|die)\b/.test(s)) err(`ru: латиница: ${s.slice(0, 80)}`);
  }
}

if (errs.length) {
  console.error(`Установка мезузы — ошибки (${errs.length}):\n` + errs.map((e) => '  ' + e).join('\n'));
  process.exit(1);
}
console.log(`Установка мезузы: ru/en/de — ${ids.length} разделов, ${ru.steps.length} шагов, 60 вопросов, ${ru.cases.items.length} сложных случаев ✓`);
