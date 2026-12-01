/**
 * «Грамматический разбор» Пророков и Писаний (src/core/morph.ts, public/tanakh/morph/<дата>.json; часть npm run check):
 *  - файл разбора есть у каждого дня цикла, у каждого стиха — столько же слов, сколько в тексте дня;
 *  - каждое разобранное слово получает часть речи, окончание-местоимение расшифровано;
 *  - образцы — как учат (замечания преподавателя, 01.12.2026): вав переводящий, предлог с окончанием, ל перед инфинитивом,
 *    בַּ = בְּ + הַ, окончание у глагола — «кого», у имени — «чей», у 1-го лица рода нет.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { analyze } from '../src/core/morph';

const errors: string[] = [];
const err = (s: string) => errors.length < 40 && errors.push(s);
const days = readdirSync('public/tanakh').filter((f) => /^\d{4}-\d\d-\d\d\.json$/.test(f));
let words = 0;
for (const f of days) {
  const day = JSON.parse(readFileSync(`public/tanakh/${f}`, 'utf8'));
  let morph: Record<string, Record<string, (string | 0)[]>>;
  try {
    morph = JSON.parse(readFileSync(`public/tanakh/morph/${f}`, 'utf8'));
  } catch {
    err(`разбор: нет public/tanakh/morph/${f} (python3 scripts/tanakh-morph.py)`);
    continue;
  }
  for (const s of ['neviim', 'ketuvim'])
    for (const v of day[s]?.verses ?? []) {
      const key = `${v.b} ${v.c}:${v.v}`;
      const n = v.he.replace(/׃/g, '').split(/[ ־]+/).filter(Boolean).length;
      const row = morph[s]?.[key];
      if (!row || row.length !== n) err(`разбор ${f} ${key}: слов ${row?.length ?? 0}, в тексте ${n}`);
      for (const m of row ?? []) {
        if (typeof m !== 'string') continue;
        words++;
        const a = analyze(m, 'ru');
        if (!a?.pos) err(`разбор ${key}: ${m} — нет части речи`);
        else if (/\/Sp/.test(m) && !a.suffix) err(`разбор ${key}: ${m} — окончание не расшифровано`);
      }
    }
}
const show = (m: string) => {
  const a = analyze(m, 'ru')!;
  return [...a.prefixes.map((p) => p.t), a.pos, ...a.details, a.suffix?.t ?? ''].join(' · ').replace(/[⁨⁩]/g, '');
};
for (const [m, want] of [
  ['HC/Vqw3ms|ו/יאמר', 'вав переводящий'],
  ['HC/Vqq3ms|ו/תאר', 'повторяющееся'],
  ['HR/Sp1cs|ל/י', 'предлог · «мне, меня»'],
  ['HR/Vqc|ל/שמע', '«чтобы…»'],
  ['HRd/Ncmsa|ב/ערב', 'בַּ = בְּ + הַ'],
  ['HVpp2ms/Sp1cs|דלית/ני', '«меня»'],
  ['HNcmsc/Sp3ms|קדש/ו', '«его»'],
  ['HVoi1cs/Sp2ms|ארוממ/ך', '1-е лицо · ед. ч.'],
  ['HPp3fs|היא', 'личное местоимение'],
  // замечания филолога (01.12.2026)
  ['HVqj2ms|תסור', 'запрет'],
  ['HVph1cs|אדברה', 'дай-ка я'],
  ['HTm/Sp2ms|יש/ך', '«есть»'],
  ['HTm|כן', '«так»'],
  ['HTo/Sp3ms|את/ו', '«его»'],
  ['HVpc/Sp2ms|גדל/ך', '«тебя»'],
  ['HTd/Vqp3cp|ה/הלכוא', '«который»'],
  ['HC/Vqv2ms/Sd|ו/לכ/ה', 'добавочное'],
] as const)
  if (!show(m).includes(want)) err(`разбор: ${m} — «${show(m)}», ждали «${want}»`);
if (analyze('HPp3fs|היא', 'ru')?.pronoun !== 'она') err('разбор: היא — не «она»');
if (show('HNcfpc/Sp3ms|תצאתי/ו').includes('смихут')) err('разбор: имя с окончанием-местоимением — не «смихут»');
if (analyze('HTd/Pp3ms|ה/הוא', 'ru')?.pronoun !== 'тот') err('разбор: הַהוּא — не «тот»');
if (show('HTa|רק').includes('утверждения')) err('разбор: רַק — не «частица утверждения»');
if (analyze('HR/Sp1cs|ל/י', 'ru')?.prep?.he !== 'ל') err('разбор: לִי — нет основы ל');

if (errors.length) {
  console.error(`Грамматический разбор: ${errors.length} ошибок`);
  for (const e of errors) console.error(' - ' + e);
  process.exit(1);
}
console.log(`✓ Грамматический разбор: ${days.length} дней, ${words} слов, у каждого — часть речи; образцы — как учат`);
