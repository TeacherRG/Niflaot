/**
 * «Профессиональная притча»: реестр карточек для проверки раввином — docs/MASHAL-CARDS.md.
 *
 *   npx tsx scripts/mashal-cards.ts          пишет файл заново
 *
 * Собирается из карточек дней (public/maamarim/<маамар>/mashal/<NN>.json): мысль главы, вступление аудиоквеста, притча маамара с цитатой, пары
 * «притча ↔ маамар», вопрос «где притча кончается» со словами главы, вывод проекта и истории готовых профессий.
 * Руками файл не править: меняется карточка — запустить скрипт (устаревший файл ловит check-mashal.ts).
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { MAAMARIM, dayFile } from '../src/maamarim';
import type { QuestDay } from '../src/core/mashalQuest';
import { PROFESSIONS, type MashalCard } from '../src/core/mashalRules';

export const DOC = 'docs/MASHAL-CARDS.md';
export const cardOf = (id: string, day: number): MashalCard | null => {
  const p = `public/maamarim/${id}/mashal/${dayFile(day)}.json`;
  return existsSync(p) ? (JSON.parse(readFileSync(p, 'utf8')) as MashalCard) : null;
};
const PRO_RU: Record<string, string> = { dev: 'Программист', doctor: 'Врач', teacher: 'Учитель', engineer: 'Инженер', business: 'Предприниматель', home: 'Дом и семья' };

export function buildDoc(): string {
  const out: string[] = [
    '# «Профессиональная притча» — карточки для проверки',
    '',
    'Собрано `npx tsx scripts/mashal-cards.ts` из `public/maamarim/<маамар>/mashal/<NN>.json`. **Руками не править.**',
    '',
    '**Статус всех карточек: раввином не проверено.** Притча маамара, пары, вопрос и вывод написаны проектом только по тексту',
    'главы. «Мысль дня» дней 4–13 — из файлов владельца (24.12.2026). Истории квеста (26.12.2026) написаны проектом на притчу',
    'самой главы: в них нет ни слова о Торе, а каждая находка истории — образ одной мысли главы (указано у находки).',
    'Проверяющему: главное — столбец «В маамаре» (точно ли это сказано в главе), вопрос «Где притча кончается?», «Вывод» и то,',
    'не говорят ли истории профессий о маамаре больше, чем в нём сказано. Замечания — владельцу; правка — в JSON карточки,',
    'потом снова этот скрипт.',
    '',
  ];
  for (const m of MAAMARIM) {
    out.push(`## ${m.title.ru}`, '');
    for (const day of m.mashal ?? []) {
      const c = cardOf(m.id, day);
      if (!c) continue;
      const meta = m.days[day - 1];
      out.push(`### День ${day} — ${meta.title.ru}`, '');
      out.push(`**Мысль главы.** ${c.idea}`, '');
      if (c.intro) out.push(`**Вступление аудиоквеста.** ${c.intro}`, '');
      out.push(`**Притча маамара** (часть ${c.mashal.part}). ${c.mashal.he}`, '', `${c.mashal.tr}`, '', c.mashal.text, '');
      out.push('| Притча | В маамаре |', '|---|---|', ...c.pairs.map((p) => `| ${p.m} | ${p.n} |`), '');
      out.push(`**${c.break.kind === 'limit' ? 'Где притча кончается?' : 'Что из этого сказано в главе?'}**`, '');
      out.push(`- верно: ${c.break.right}`, ...c.break.wrong.map((w) => `- неверно: ${w}`), '');
      out.push(`Почему: ${c.break.why}`, '', `Слова главы (часть ${c.break.part}): ${c.break.he}`, '', `Перевод: ${c.break.tr}`, '');
      out.push(`**Вывод проекта.** ${c.life}`, '');
      const q = JSON.parse(readFileSync(`public/maamarim/${m.id}/quest/${dayFile(day)}.json`, 'utf8')) as QuestDay;
      out.push('<details><summary>Квест: истории профессий</summary>', '');
      for (const id of PROFESSIONS) {
        const p = q.pro[id];
        out.push(`**${PRO_RU[id] ?? id}.** ${p.role}`, '');
        p.scenes.forEach((x, i) => {
          out.push(`${i + 1}. ${x.t} *${x.q}*`, ...x.o.map((o, k) => `   - ${k ? 'неверно' : 'верно'}: ${o.x} → ${o.a}`), `   - находка «${x.clue}» ↔ ${c.pairs[q.map[i]].n}`);
        });
        out.push('');
      }
      out.push('</details>', '');
    }
  }
  return out.join('\n');
}

if (process.argv[1]?.endsWith('mashal-cards.ts')) {
  writeFileSync(DOC, buildDoc());
  console.log(`${DOC}: written`);
}
