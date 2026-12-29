/**
 * Квест «Профессиональной притчи»: scripts/data/quest/NN.txt → public/maamarim/bati-5727/quest/NN.json.
 * «@ профессия | роль | опасность», у сцены: текст, «? вопрос», «+ верное || что вышло», «- неверное || что вышло» ×2, «* находка».
 * По-немецки — scripts/data/quest/de/NN.txt и карточки дней de/cards.json → …/quest/de/NN.json, …/mashal/de/NN.json; иврит, часть и
 * вид вопроса карточки берутся из русской: переводится только перевод. Сцены идут в том же порядке, что по-русски.
 * «# map …» — находка сцены i относится к паре map[i] карточки дня. `--check` — файлы сайта совпадают с исходником.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { FULL_NAME, PROFESSIONS, TORAH_WORD } from '../src/core/mashalRules';
import { styleErrors } from './style-rules';
import { parseQuestRun } from '../src/core/mashalQuest';

const SRC = 'scripts/data/quest';
const OUT = 'public/maamarim/bati-5727';
const check = process.argv.includes('--check');
const errs: string[] = [];
/** немецкий текст: стиль de.chabad.org, Имена, без русских и ивритских букв, кавычки „“ парами */
const prose = (s: string, bad: (m: string) => void) => {
  for (const e of styleErrors('de', s)) bad(e);
  const x = s.match(FULL_NAME) ?? s.match(/[\u0400-\u04ff\u0590-\u05ff«»]/);
  if (x) bad(`лишнее: «${x[0]}»`);
  if ((s.match(/„/g) ?? []).length !== (s.match(/“/g) ?? []).length) bad('кавычки „“ не парами');
};
/** слова о Торе в немецкой истории: она — только о работе, как и русская */
const TORAH_DE = /(?<![\p{L}])(tora|maamar\p{L}*|rebben?|rabbi\p{L}*|g-tt\p{L}*|ewigen?|schechina|mizw\p{L}*|gebet(e|es|s)?|kabbal\p{L}*|chassid\p{L}*|zimzum|moschiach|heilig\p{L}*|himml\p{L}*|gelobt|schöpfer|seelen?|tempel\p{L}*|mischkan|jud\p{L}*|jüdisch\p{L}*|israel\p{L}*)(?![\p{L}])/iu;
const LANGS = { ru: { dir: '', torah: TORAH_WORD, max: 420 }, de: { dir: 'de/', torah: TORAH_DE, max: 420 } } as const;
const put = (out: string, data: unknown, bad: (m: string) => void) => {
  const text = JSON.stringify(data, null, 1) + '\n';
  if (!check) writeFileSync(out, text);
  else if (!existsSync(out) || readFileSync(out, 'utf8') !== text) bad(`файл сайта ${out} устарел: npx tsx scripts/mashal-quest.ts`);
};
const count: Record<string, number> = {};
const maps: Record<string, string> = {};
for (const lang of ['ru', 'de'] as const) {
const L = LANGS[lang];
if (!check) mkdirSync(`${OUT}/quest/${L.dir}`, { recursive: true });
const files = readdirSync(`${SRC}/${L.dir}`).filter((f) => f.endsWith('.txt')).sort();
for (const f of files) {
  const nn = f.slice(0, 2);
  const card = JSON.parse(readFileSync(`${OUT}/mashal/${nn}.json`, 'utf8'));
  const bad = (m: string) => errs.push(`${lang} ${nn}: ${m}`);
  let map: number[] = [];
  const pro: Record<string, any> = {};
  let p: any = null;
  let s: any = null;
  for (const line of readFileSync(`${SRC}/${L.dir}${f}`, 'utf8').split('\n').map((x) => x.trim()).filter(Boolean)) {
    const rest = line.slice(2).trim();
    if (line.startsWith('# map')) map = line.slice(5).trim().split(/\s+/).map(Number);
    else if (line.startsWith('@ ')) {
      const [id, role, gauge] = rest.split('|').map((x) => x.trim());
      p = pro[id] = { role, gauge, scenes: [] };
      s = null;
    } else if (line.startsWith('? ')) s.q = rest;
    else if (line.startsWith('+ ') || line.startsWith('- ')) {
      const [x, a] = rest.split('||').map((y) => y.trim());
      if (!x || !a) bad(`нет последствия: ${line.slice(0, 50)}`);
      if (line.startsWith('+ ') !== (s.o.length === 0)) bad(`верный ответ — первый и один: ${line.slice(0, 50)}`);
      s.o.push({ x, a });
    } else if (line.startsWith('* ')) {
      s.clue = rest;
      s = null;
    } else p.scenes.push((s = { t: line, q: '', o: [], clue: '' }));
  }
  if ([...map].sort().join() !== card.pairs.map((_: unknown, k: number) => k).join()) bad('map не покрывает пары карточки');
  for (const id of PROFESSIONS) {
    const st = pro[id];
    if (!st) {
      bad(`нет профессии ${id}`);
      continue;
    }
    if (st.scenes.length !== map.length) bad(`${id}: сцен ${st.scenes.length}, пар ${map.length}`);
    if (new Set(st.scenes.map((x: any) => x.clue)).size !== map.length) bad(`${id}: находки повторяются`);
    st.scenes.forEach((x: any, i: number) => {
      if (x.o.length !== 3 || !x.q || !x.clue) bad(`${id}, сцена ${i + 1}: не хватает частей`);
      if (x.t.length > L.max) bad(`${id}, сцена ${i + 1}: длинно (${x.t.length})`);
    });
    const word = JSON.stringify(st).match(L.torah);
    if (word) bad(`${id}: слово о Торе «${word[0]}» — история только о работе`);
  }
  maps[nn] ??= map.join();
  if (maps[nn] !== map.join()) bad('порядок сцен не тот, что по-русски');
  put(`${OUT}/quest/${L.dir}${nn}.json`, { day: Number(nn), ...(nn === '02' ? { door: true } : {}), map, pro }, bad);
  if (lang === 'de') prose(JSON.stringify(pro), bad);
}
count[lang] = files.length;
}
if (count.de !== count.ru) errs.push(`de: дней ${count.de}, по-русски ${count.ru}`);

// карточки дней по-немецки
const german = JSON.parse(readFileSync(`${SRC}/de/cards.json`, 'utf8')) as Record<string, any>;
if (!check) mkdirSync(`${OUT}/mashal/de`, { recursive: true });
for (const nn of Object.keys(maps).sort()) {
  const bad = (m: string) => errs.push(`карточка de ${nn}: ${m}`);
  const base = JSON.parse(readFileSync(`${OUT}/mashal/${nn}.json`, 'utf8'));
  const c = german[nn];
  if (!c) {
    bad('нет');
    continue;
  }
  if (['idea', 'tr', 'text', 'right', 'why', 'btr', 'life'].some((k) => typeof c[k] !== 'string' || !c[k].trim())) bad('пустое поле');
  if (c.pairs?.length !== base.pairs.length || c.pairs.some((p: string[]) => p.length !== 2 || !p[0] || !p[1])) bad('пары не те, что по-русски');
  if (c.wrong?.length !== 2 || new Set([c.right, ...c.wrong]).size !== 3) bad('ответы: один верный и два неверных');
  if (!c.tr.startsWith('„') || !c.btr.startsWith('„')) bad('перевод слов маамара — в „“');
  prose(JSON.stringify(c), bad);
  put(
    `${OUT}/mashal/de/${nn}.json`,
    {
      day: base.day,
      idea: c.idea,
      mashal: { he: base.mashal.he, tr: c.tr, text: c.text, part: base.mashal.part },
      pairs: c.pairs.map(([m, n]: string[]) => ({ m, n })),
      break: { kind: base.break.kind, right: c.right, wrong: c.wrong, why: c.why, he: base.break.he, tr: c.btr, part: base.break.part },
      life: c.life,
      pro: {},
    },
    bad,
  );
}
// «Продолжить»: чужой день, прежняя игра и испорченная запись не открываются
const run = { k: 'm:1', q: 1, pro: 'dev', stage: 'scene', at: 9, ok: true, missed: 1, joined: 0, lim: false };
if (parseQuestRun(JSON.stringify(run), 'm:1', 3)?.at !== 2) errs.push('начатая игра не читается');
for (const [raw, k] of [[JSON.stringify(run), 'm:2'], ['{"k":"m:1","step":3,"far":4}', 'm:1'], ['{broken', 'm:1'], [JSON.stringify({ ...run, pro: 'x' }), 'm:1']]) if (parseQuestRun(raw, k, 3)) errs.push(`лишняя запись принята: ${raw}`);
if (errs.length) {
  console.error('mashal-quest:\n' + errs.join('\n'));
  process.exit(1);
}
console.log(`mashal-quest: OK (дней ${count.ru}, по-немецки ${count.de})`);
