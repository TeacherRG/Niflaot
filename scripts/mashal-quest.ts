/**
 * Квест «Профессиональной притчи»: scripts/data/quest/NN.txt → public/maamarim/bati-5727/quest/NN.json.
 * «@ профессия | роль | опасность», у сцены: текст, «? вопрос», «+ верное || что вышло», «- неверное || что вышло» ×2, «* находка».
 * «# map …» — находка сцены i относится к паре map[i] карточки дня. `--check` — файлы сайта совпадают с исходником.
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { PROFESSIONS, TORAH_WORD } from '../src/core/mashalRules';
import { parseQuestRun } from '../src/core/mashalQuest';

const SRC = 'scripts/data/quest';
const OUT = 'public/maamarim/bati-5727';
const check = process.argv.includes('--check');
const errs: string[] = [];
const files = readdirSync(SRC).filter((f) => f.endsWith('.txt')).sort();
for (const f of files) {
  const nn = f.slice(0, 2);
  const card = JSON.parse(readFileSync(`${OUT}/mashal/${nn}.json`, 'utf8'));
  const bad = (m: string) => errs.push(`${nn}: ${m}`);
  let map: number[] = [];
  const pro: Record<string, any> = {};
  let p: any = null;
  let s: any = null;
  for (const line of readFileSync(`${SRC}/${f}`, 'utf8').split('\n').map((x) => x.trim()).filter(Boolean)) {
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
      if (x.t.length > 420) bad(`${id}, сцена ${i + 1}: длинно (${x.t.length})`);
    });
    const word = JSON.stringify(st).match(TORAH_WORD);
    if (word) bad(`${id}: слово о Торе «${word[0]}» — история только о работе`);
  }
  const text = JSON.stringify({ day: Number(nn), ...(nn === '02' ? { door: true } : {}), map, pro }, null, 1) + '\n';
  const out = `${OUT}/quest/${nn}.json`;
  if (!check) writeFileSync(out, text);
  else if (!existsSync(out) || readFileSync(out, 'utf8') !== text) bad('файл сайта устарел: npx tsx scripts/mashal-quest.ts');
}
// «Продолжить»: чужой день, прежняя игра и испорченная запись не открываются
const run = { k: 'm:1', q: 1, pro: 'dev', stage: 'scene', at: 9, ok: true, missed: 1, joined: 0, lim: false };
if (parseQuestRun(JSON.stringify(run), 'm:1', 3)?.at !== 2) errs.push('начатая игра не читается');
for (const [raw, k] of [[JSON.stringify(run), 'm:2'], ['{"k":"m:1","step":3,"far":4}', 'm:1'], ['{broken', 'm:1'], [JSON.stringify({ ...run, pro: 'x' }), 'm:1']]) if (parseQuestRun(raw, k, 3)) errs.push(`лишняя запись принята: ${raw}`);
if (errs.length) {
  console.error('mashal-quest:\n' + errs.join('\n'));
  process.exit(1);
}
console.log(`mashal-quest: OK (дней ${files.length})`);
