/**
 * «Профессиональная притча»: реестр карточек для проверки раввином — docs/MASHAL-CARDS.md.
 *
 *   npx tsx scripts/mashal-cards.ts          пишет файл заново
 *
 * Собирается из карточек дней (public/maamarim/<маамар>/mashal/<NN>.json): мысль главы, притча маамара с цитатой, пары
 * «притча ↔ маамар», вопрос «где притча кончается» со словами главы, вывод проекта и образы готовых профессий.
 * Руками файл не править: меняется карточка — запустить скрипт (устаревший файл ловит check-mashal.ts).
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { MAAMARIM, dayFile } from '../src/maamarim';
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
    '**Статус всех карточек: раввином не проверено.** Карточки написаны проектом только по тексту главы; притчи профессий —',
    'образы проекта, а не слова маамара. Проверяющему: главное — столбец «В маамаре» (точно ли это сказано в главе),',
    'вопрос «Где притча кончается?» и «Вывод». Замечания — владельцу; правка — в JSON карточки, потом снова этот скрипт.',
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
      out.push(`**Притча маамара** (часть ${c.mashal.part}). ${c.mashal.he}`, '', `${c.mashal.tr}`, '', c.mashal.text, '');
      out.push('| Притча | В маамаре |', '|---|---|', ...c.pairs.map((p) => `| ${p.m} | ${p.n} |`), '');
      out.push(`**${c.break.kind === 'limit' ? 'Где притча кончается?' : 'Что из этого сказано в главе?'}**`, '');
      out.push(`- верно: ${c.break.right}`, ...c.break.wrong.map((w) => `- неверно: ${w}`), '');
      out.push(`Почему: ${c.break.why}`, '', `Слова главы (часть ${c.break.part}): ${c.break.he}`, '', `Перевод: ${c.break.tr}`, '');
      out.push(`**Вывод проекта.** ${c.life}`, '');
      out.push('<details><summary>Притчи профессий</summary>', '');
      for (const id of PROFESSIONS) {
        const p = c.pro[id];
        if (!p) continue;
        out.push(`**${PRO_RU[id] ?? id}.** ${p.text}`, '', ...p.pairs.map((s, k) => `${k + 1}. ${s} → ${c.pairs[k].n}`), '');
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
