/**
 * «12 псуким» (`#/psukim`): у каждого из 12 — src/psukim/content/NN.json на ru/en/de по типу src/psukim/types.ts;
 * куски `words` складываются ровно в текст `PSUKIM[n].he`; у детей и у взрослых — все части; у каждого источника — место (ref);
 * HTML — только p, b, i, span class="he"; Имена — Б-г, Г-сподь, G-d, G-tt; Имя не написано полностью; en/de — по scripts/style-rules.ts.
 */
import { readFileSync, existsSync } from 'node:fs';
import { PSUKIM } from '../src/psukim/index';
import type { PasukContent, PasukText } from '../src/psukim/types';
import { STYLE_RULES } from './style-rules';

const errs: string[] = [];
const err = (m: string) => errs.push(m);
const strings = (x: unknown): string[] =>
  typeof x === 'string' ? [x] : Array.isArray(x) ? x.flatMap(strings) : x && typeof x === 'object' ? Object.values(x).flatMap(strings) : [];
const NAME = /יהוה|יְהֹוָה|יְהוָה|אֱלֹהִים|אֱלֹהֵינוּ|אלהים|אלהינו|אֱלֹהֶיךָ|אלהיך/;

let sources = 0;
for (const p of PSUKIM) {
  const file = `src/psukim/content/${String(p.n).padStart(2, '0')}.json`;
  if (!existsSync(file)) {
    err(`${p.n}: нет ${file}`);
    continue;
  }
  const c = JSON.parse(readFileSync(file, 'utf8')) as PasukContent;
  if (NAME.test(p.he)) err(`${p.n}: Имя в тексте написано полностью`);
  for (const l of ['ru', 'en', 'de'] as const) {
    const t = c[l] as PasukText | undefined;
    const at = `${p.n} ${l}`;
    if (!t) {
      err(`${at}: нет языка`);
      continue;
    }
    for (const f of ['name', 'title', 'ref', 'value', 'translit', 'translation'] as const) if (!t[f]?.trim()) err(`${at}: пусто ${f}`);
    const joined = t.words.map((w) => w.he).join(' ');
    if (joined !== p.he) err(`${at}: слова не складываются в текст:\n    ${joined}\n    ${p.he}`);
    if (l !== 'ru' && t.words.map((w) => w.he).join('|') !== c.ru.words.map((w) => w.he).join('|')) err(`${at}: куски слов не те же, что в ru`);
    t.words.forEach((w, i) => (!w.tr?.trim() || !w.t?.trim()) && err(`${at}: слово ${i + 1} без чтения или значения`));
    const k = t.kids;
    if (!k?.idea || !k.mission || k.images.length < 1 || k.stories.length < 1 || k.activities.length < 2 || k.questions.length < 2) err(`${at}: у детей не все части`);
    const a = t.adults;
    if (!a?.context || !a.meaning || !a.rebbe || !a.practice || a.sources.length < 2) err(`${at}: у взрослых не все части`);
    a?.sources.forEach((s, i) => (!s.who?.trim() || !s.ref?.trim() || !s.text?.trim()) && err(`${at}: источник ${i + 1} без автора, места или текста`));
    if (l === 'ru') sources += a?.sources.length ?? 0;
    for (const s of strings(t)) {
      if (!s.trim()) err(`${at}: пустой текст`);
      for (const tag of s.match(/<[^>]+>/g) ?? []) if (!/^<\/?(p|b|i|br)>$|^<p class="expl">$|^<span class="he">$|^<\/span>$/.test(tag)) err(`${at}: недопустимый тег ${tag}`);
      if (NAME.test(s)) err(`${at}: Имя полностью: ${s.slice(0, 80)}`);
      if (l === 'ru' && /(^|[^\p{L}-])(Бог|Господ(?!ин)|Бож|божеств)/u.test(s)) err(`ru ${p.n}: Имена — Б-г, Г-сподь: ${s.slice(0, 80)}`);
      if (l !== 'ru') for (const r of STYLE_RULES[l]) if (r.re.test(s)) err(`${at}: ${r.re} → ${r.use}: ${s.slice(0, 80)}`);
    }
  }
}

if (errs.length) {
  console.error(`12 псуким — ошибки (${errs.length}):\n` + errs.map((e) => '  ' + e).join('\n'));
  process.exit(1);
}
console.log(`12 псуким: 12 × ru/en/de, слова складываются в текст, источников (ru): ${sources} ✓`);
