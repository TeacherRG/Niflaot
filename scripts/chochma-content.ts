/**
 * «Хохма плиа»: реестр вопросов для проверяющего (раввина) — docs/CHOCHMA-CONTENT.md.
 * `npx tsx scripts/chochma-content.ts` — пишет файл; `--check` — только сверяет, что он не устарел (в check-chochma.ts).
 * Карточка вопроса: ID, вид, вопрос, ответ, категория, источник (ссылка), уровень, статус проверки, комментарий проверяющего.
 * Решение проверяющего — в src/chochma/review.ts (REVIEW), сам файл реестра руками не правится.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { CATEGORIES, RELATIONS } from '../src/chochma/analogies';
import { CAT_SRC, DOUBT, PAIR_SRC, REVIEW, srcLabel, statusOf, type ReviewStatus } from '../src/chochma/sources';

const ST: Record<ReviewStatus, string> = { none: 'Не проверено', pending: 'На проверке', approved: 'Одобрено', fix: 'Требует исправления', excluded: 'Исключено' };
const refs = (r: string[] = []) => r.map((x) => `[${srcLabel(x, 'ru').label}](${srcLabel(x, 'ru').href.startsWith('#') ? 'https://niflaot.app/' + srcLabel(x, 'ru').href : srcLabel(x, 'ru').href})`).join('; ') || '—';
const row = (cells: (string | number)[]) => `| ${cells.map((c) => String(c).replace(/\|/g, '\\|')).join(' | ')} |`;
const note = (id: string) => [REVIEW[id]?.note, DOUBT[id.replace(/^rel:/, '')] ?? DOUBT[id]].filter(Boolean).join(' · ');

const out: string[] = [
  '# «Хохма плиа» — реестр вопросов для проверки',
  '',
  'Собирает `npx tsx scripts/chochma-content.ts` из src/chochma/analogies.ts, src/chochma/sources.ts и src/core/chochmaDiag.ts — руками не править.',
  'Решение проверяющего (статус и комментарий) — в `REVIEW`, src/chochma/review.ts: «Исключено» в задания не идёт.',
  'Статусы: Не проверено · На проверке · Одобрено · Требует исправления · Исключено.',
  '',
  '## «Аналогии» — пары связей',
  '',
  'Вопрос: «A относится к B, как C — к ?». Пара встречается и вопросом («C → ?»), и образцом («A → B»); с уровня 7 — и в обратную сторону.',
  '',
  row(['ID', 'Связь', 'Пара (вопрос → ответ)', 'Иврит', 'С уровня', 'Источник', 'Статус', 'Комментарий']),
  row(['---', '---', '---', '---', '---', '---', '---', '---']),
];
for (const r of RELATIONS)
  for (const [a, b] of r.pairs) {
    const id = `rel:${r.id}:${a.id}`;
    out.push(row([id, r.t.ru, `${a.ru} → ${b.ru}`, `${a.he} ← ${b.he}`, r.from, refs(PAIR_SRC[`${r.id}:${a.id}`]), ST[statusOf(id)], note(id)]));
  }
out.push('', '## «Найди лишнее» — группы', '', 'Вопрос: «Что здесь лишнее?» — три из группы и одно из другой.', '');
out.push(row(['ID', 'Группа', 'Состав', 'С уровня', 'Не ставится вместе с', 'Источник', 'Статус', 'Комментарий']));
out.push(row(['---', '---', '---', '---', '---', '---', '---', '---']));
for (const c of CATEGORIES) {
  const id = `cat:${c.id}`;
  out.push(row([id, c.t.ru, c.terms.map((x) => `${x.ru} (${x.he})`).join(', '), c.from, (c.avoid ?? []).join(', ') || '—', refs(CAT_SRC[c.id]), ST[statusOf(id)], note(id)]));
}
out.push('', '## Входная диагностика — виды вопросов', '', 'Вопросы собираются из тех же пар и групп (их ID — выше) и из готовых данных: букв, строк «Ашрей» (Теґилим 84:5, 144:15, 145, 115:18), простых слов.', '');
out.push(row(['ID', 'Блок', 'Уровень', 'Вопрос', 'Откуда ответ', 'Статус', 'Комментарий']));
out.push(row(['---', '---', '---', '---', '---', '---', '---']));
const DIAG: [string, string, number, string, string][] = [
  ['diag:heb:letterName', 'А · иврит', 1, 'Найдите букву «бет» (неверные — похожие буквы)', 'алфавит'],
  ['diag:heb:letterValue', 'А · иврит', 2, 'Чему равна буква (и конечные: ם = 40)?', 'гематрия; Авот 3:18'],
  ['diag:heb:heNum', 'А · иврит', 3, 'Какое это число: ט״ו, קכ״ג…?', 'запись чисел буквами (15 — ט״ו, 16 — ט״ז)'],
  ['rel:month:*', 'Б · календарь', 1, 'В каком месяце Песах?', 'пары связи «особый день → месяц»'],
  ['rel:symbol:*', 'Б · календарь', 2, 'Что связано с праздником Суккот?', 'пары связи «праздник → заповедь»'],
  ['diag:cal:nextMonth', 'Б · календарь', 3, 'Какой месяц идёт после Тевета? (12 месяцев от Нисана)', 'порядок месяцев; Шмот 12:2'],
  ['cat:avot, cat:imahot', 'В · Танах', 1, 'Кто из них — праматерь?', 'группы; неверные — сыновья Яакова и цари'],
  ['rel:son:*, rel:wife:*', 'В · Танах', 2, 'Отец → сын, муж → жена', 'пары связей'],
  ['rel:student:*, rel:place:*', 'В · Танах', 3, 'Учитель → ученик, место → событие', 'пары связей'],
  ['diag:teh:nextWord', 'Г · «Ашрей»', 1, 'Какое слово дальше? (Имя Всевышнего вариантом не бывает)', 'текст Теґилим «Святого чтения»'],
  ['diag:teh:missing', 'Г · «Ашрей»', 2, 'Какое слово пропущено?', 'то же'],
  ['diag:teh:nextLine', 'Г · «Ашрей»', 3, 'С каких слов начинается следующая строка?', 'то же'],
  ['diag:read:nth', 'Д · чтение', 1, 'Какая буква в слове вторая справа?', 'слово без огласовок'],
  ['diag:read:read', 'Д · чтение', 2, 'Как читается слово с огласовками?', 'чтение по огласовкам (как окошко над словом)'],
  ['diag:read:has', 'Д · чтение', 3, 'В каком слове есть буква א, но нет буквы ש?', 'понимание инструкции'],
];
for (const [id, b, lv, q, src] of DIAG) out.push(row([id, b, lv, q, src, ST[statusOf(id)], note(id)]));
out.push('', 'Раввином пока не проверено.', '');
const text = out.join('\n');
const FILE = 'docs/CHOCHMA-CONTENT.md';
if (process.argv.includes('--check')) {
  let old = '';
  try {
    old = readFileSync(FILE, 'utf8');
  } catch {}
  if (old !== text) {
    console.error(`✗ ${FILE} устарел — npx tsx scripts/chochma-content.ts`);
    process.exit(1);
  }
} else {
  writeFileSync(FILE, text);
  console.log(`✓ ${FILE}`);
}
