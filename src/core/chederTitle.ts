/**
 * «Паровозик» → титульный лист «Ликутей амарим» (Тания) — буквы и огласовки (владелец, 14.12.2026: прислал свою HTML-страницу «Интерактивный
 * титульный лист — Ликутей Амарим», «добавь эту страницу в приложение»). Ребёнок нажимает на любую букву листа — голубка называет её;
 * под крупными буквами заглавия — кружки огласовок: нажал — звучат название огласовки и слог.
 * Исправлено по сравнению с присланной страницей: в לִקּוּטֵי под ק — дагеш, а «у» даёт שׁוּרוּק (וּ), не кубуц; «מְאֹד» — как в стихе
 * (Дварим 30:14) и на титульном листе. Голос — записи иврита (src/core/chederSpeech.ts): тексты — в `titleTexts()`, их собирает
 * `chederTexts('he')`. Раввином не проверено.
 */
import type { L3 } from './cheder';

const T = (ru: string, en: string, de: string): L3 => ({ ru, en, de });

/** строки листа, как на титульном листе издания «Кеґот» (без огласовок) */
export const TITLE_LINES = {
  top: 'ספרי׳ — אוצר החסידים — ליובאוויטש',
  right: ['היכל', 'שלישי'],
  center: ['קובץ', 'שלשלת האור'],
  left: ['שער', 'ראשון'],
  sefer: 'ספר',
  chelek: 'חלק ראשון',
  hanikra: 'הנקרא בשם',
  beinonim: 'ספר של בינונים',
  para: [
    'מלוקט מפי ספרים ומפי סופרים קדושי עליון נ״ע מיוסד על פסוק כי קרוב אליך הדבר מאד בפיך ובלבבך לעשותו.',
    'לבאר היטב איך הוא קרוב מאד בדרך ארוכה וקצרה בעזה״י.',
  ],
};

/** у каждой буквы свой цвет (из присланной страницы) */
export const LETTER_COLOR: Record<string, string> = {
  'א': '#dc2626', 'ב': '#2563eb', 'ג': '#059669', 'ד': '#d97706', 'ה': '#7c3aed', 'ו': '#0891b2', 'ז': '#be185d', 'ח': '#b45309',
  'ט': '#15803d', 'י': '#4f46e5', 'כ': '#e11d48', 'ך': '#9f1239', 'ל': '#0284c7', 'מ': '#16a34a', 'ם': '#166534', 'נ': '#9333ea',
  'ן': '#6b21a8', 'ס': '#ea580c', 'ע': '#0d9488', 'פ': '#c026d3', 'ף': '#86198f', 'צ': '#1d4ed8', 'ץ': '#1e40af', 'ק': '#db2777',
  'ר': '#ca8a04', 'ש': '#b91c1c', 'ת': '#4338ca',
};
export const RAINBOW = ['#dc2626', '#ea580c', '#d97706', '#16a34a', '#0891b2', '#2563eb', '#7c3aed', '#db2777'];

export type NikudId = 'kamatz' | 'patach' | 'tzere' | 'segol' | 'shva' | 'cholam' | 'chirik' | 'kubutz' | 'shuruk' | 'chatafKamatz' | 'chatafPatach' | 'chatafSegol';
export interface Nikud {
  id: NikudId;
  /** название на иврите — его говорит голос */
  he: string;
  /** знак (на букве) */
  mark: string;
  name: L3;
  sound: L3;
  /** звук по-ашкеназски, если другой */
  soundA?: L3;
  color: string;
  /** одна из 6 основных — в ряду под листом */
  main: boolean;
}

export const NIKUDOT: Nikud[] = [
  { id: 'kamatz', he: 'קָמַץ', mark: 'ָ', name: T('камац', 'kamatz', 'Kamaz'), sound: T('а', 'a', 'a'), soundA: T('о', 'o', 'o'), color: '#dc2626', main: true },
  { id: 'patach', he: 'פַּתַח', mark: 'ַ', name: T('патах', 'patach', 'Patach'), sound: T('а', 'a', 'a'), color: '#ea580c', main: true },
  { id: 'tzere', he: 'צֵירֵי', mark: 'ֵ', name: T('цере', 'tzere', 'Zere'), sound: T('э', 'e', 'e'), soundA: T('эй', 'ei', 'ej'), color: '#2563eb', main: true },
  { id: 'segol', he: 'סֶגּוֹל', mark: 'ֶ', name: T('сеголь', 'segol', 'Segol'), sound: T('э', 'e', 'e'), color: '#0891b2', main: true },
  { id: 'shva', he: 'שְׁוָא', mark: 'ְ', name: T('шва', 'shva', 'Schwa'), sound: T('коротко «э» или ничего', 'a short «e» or nothing', 'kurzes «e» oder nichts'), color: '#475569', main: false },
  { id: 'cholam', he: 'חוֹלָם', mark: 'ֹ', name: T('холам', 'cholam', 'Cholam'), sound: T('о', 'o', 'o'), soundA: T('ой', 'oi', 'oj'), color: '#7c3aed', main: true },
  { id: 'chirik', he: 'חִירִיק', mark: 'ִ', name: T('хирик', 'chirik', 'Chirik'), sound: T('и', 'i', 'i'), color: '#16a34a', main: true },
  { id: 'kubutz', he: 'קֻבּוּץ', mark: 'ֻ', name: T('кубуц', 'kubutz', 'Kubuz'), sound: T('у', 'u', 'u'), color: '#9333ea', main: false },
  { id: 'shuruk', he: 'שׁוּרוּק', mark: 'וּ', name: T('шурук (мелупам)', 'shuruk (melupam)', 'Schuruk (Melupam)'), sound: T('у', 'u', 'u'), color: '#a21caf', main: false },
  { id: 'chatafKamatz', he: 'חֲטַף קָמַץ', mark: 'ֳ', name: T('хатаф-камац', 'chataf kamatz', 'Chataf-Kamaz'), sound: T('о (коротко)', 'o (short)', 'o (kurz)'), color: '#be123c', main: false },
  { id: 'chatafPatach', he: 'חֲטַף פַּתַח', mark: 'ֲ', name: T('хатаф-патах', 'chataf patach', 'Chataf-Patach'), sound: T('а (коротко)', 'a (short)', 'a (kurz)'), color: '#d97706', main: false },
  { id: 'chatafSegol', he: 'חֲטַף סֶגּוֹל', mark: 'ֱ', name: T('хатаф-сеголь', 'chataf segol', 'Chataf-Segol'), sound: T('э (коротко)', 'e (short)', 'e (kurz)'), color: '#0e7490', main: false },
];
/** пример огласовки в таблице — на алеф; шурук — וּ; у шва слога нет (говорится только название) */
export const nikudExample = (n: Nikud) => (n.id === 'shuruk' ? 'וּ' : 'א' + n.mark);

/**
 * Таблица Алеф-Бет — как на присланной странице (владелец, 14.12.2026: «здесь алфавит в таблице»): ряды справа налево,
 * конечные — рядом со своей буквой, פּ / פ, שׁ / שׂ, תּ / ת — отдельно. Название — его говорит голос; `name`, `sound` — на языке сайта.
 */
export interface TableLetter {
  g: string;
  he: string;
  name: L3;
  sound: L3;
  /** по-ашкеназски, если иначе: название и звук */
  nameA?: L3;
  soundA?: L3;
  color: string;
}
const TL = (g: string, he: string, name: L3, sound: L3, nameA?: L3, soundA?: L3): TableLetter => ({ g, he, name, sound, nameA, soundA, color: LETTER_COLOR[g[0]] });
/** название и звук буквы / огласовки в выбранном произношении */
export const shownName = (x: TableLetter, a: boolean) => (a && x.nameA) || x.name;
export const shownSound = (x: { sound: L3; soundA?: L3 }, a: boolean) => (a && x.soundA) || x.sound;
export const ABC_TABLE: TableLetter[][] = [
  [
    TL('א', 'אָלֶף', T('алеф', 'alef', 'Alef'), T('немая', 'silent', 'stumm')),
    TL('ב', 'בֵּית', T('бет / вет', 'bet / vet', 'Bet / Wet'), T('б / в', 'b / v', 'b / w'), T('бейс / вейс', 'beis / veis', 'Bejs / Wejs')),
    TL('ג', 'גִּימֶל', T('гимель', 'gimel', 'Gimel'), T('г', 'g', 'g')),
    TL('ד', 'דָּלֶת', T('далет', 'dalet', 'Dalet'), T('д', 'd', 'd'), T('далед', 'daled', 'Daled')),
    TL('ה', 'הֵא', T('ґе', 'hei', 'He'), T('ґ', 'h', 'h'), T('ґей', 'hei', 'Hej')),
    TL('ו', 'וָו', T('вав', 'vav', 'Waw'), T('в', 'v', 'w'), T('вов', 'vov', 'Wow')),
  ],
  [
    TL('ז', 'זַיִן', T('заин', 'zayin', 'Sajin'), T('з', 'z', 's')),
    TL('ח', 'חֵית', T('хет', 'chet', 'Chet'), T('х', 'ch', 'ch'), T('хес', 'ches', 'Ches')),
    TL('ט', 'טֵית', T('тет', 'tet', 'Tet'), T('т', 't', 't'), T('тес', 'tes', 'Tes')),
    TL('י', 'יוּד', T('йуд', 'yud', 'Jud'), T('й', 'y', 'j')),
    TL('כ', 'כַּף', T('каф / хаф', 'kaf / chaf', 'Kaf / Chaf'), T('к / х', 'k / ch', 'k / ch'), T('коф / хоф', 'kof / chof', 'Kof / Chof')),
    TL('ך', 'כַף סוֹפִית', T('хаф конечная', 'final chaf', 'End-Chaf'), T('х', 'ch', 'ch'), T('хоф конечная', 'final chof', 'End-Chof')),
  ],
  [
    TL('ל', 'לָמֶד', T('ламед', 'lamed', 'Lamed'), T('л', 'l', 'l')),
    TL('מ', 'מֵם', T('мем', 'mem', 'Mem'), T('м', 'm', 'm')),
    TL('ם', 'מֵם סוֹפִית', T('мем конечная', 'final mem', 'End-Mem'), T('м', 'm', 'm')),
    TL('נ', 'נוּן', T('нун', 'nun', 'Nun'), T('н', 'n', 'n')),
    TL('ן', 'נוּן סוֹפִית', T('нун конечная', 'final nun', 'End-Nun'), T('н', 'n', 'n')),
    TL('ס', 'סָמֶךְ', T('самех', 'samech', 'Samech'), T('с', 's', 's')),
    TL('ע', 'עַיִן', T('аин', 'ayin', 'Ajin'), T('немая', 'silent', 'stumm')),
  ],
  [
    TL('פּ', 'פֵּא', T('пе', 'pei', 'Pe'), T('п', 'p', 'p'), T('пей', 'pei', 'Pej')),
    TL('פ', 'פֵא', T('фе', 'fei', 'Fe'), T('ф', 'f', 'f'), T('фей', 'fei', 'Fej')),
    TL('ף', 'פֵא סוֹפִית', T('фе конечная', 'final fei', 'End-Fe'), T('ф', 'f', 'f'), T('фей конечная', 'final fei', 'End-Fej')),
    TL('צ', 'צָדִי', T('цади', 'tzadi', 'Zadi'), T('ц', 'tz', 'z'), T('цадик', 'tzadik', 'Zadik')),
    TL('ץ', 'צָדִי סוֹפִית', T('цади конечная', 'final tzadi', 'End-Zadi'), T('ц', 'tz', 'z'), T('цадик конечная', 'final tzadik', 'End-Zadik')),
    TL('ק', 'קוּף', T('куф', 'kuf', 'Kuf'), T('к', 'k', 'k')),
    TL('ר', 'רֵישׁ', T('реш', 'reish', 'Resch'), T('р', 'r', 'r'), T('рейш', 'reish', 'Rejsch')),
  ],
  [
    TL('שׁ', 'שִׁין', T('шин', 'shin', 'Schin'), T('ш', 'sh', 'sch')),
    TL('שׂ', 'שִׂין', T('син', 'sin', 'Sin'), T('с', 's', 's')),
    TL('תּ', 'תָּו', T('тав', 'tav', 'Taw'), T('т', 't', 't'), T('тоф', 'tof', 'Tof')),
    TL('ת', 'תָו', T('тав', 'tav', 'Taw'), T('т', 't', 't'), T('соф', 'sof', 'Sof'), T('с', 's', 's')),
  ],
];
/** огласовки таблицы: два ряда по шесть, справа налево */
export const NIKUD_TABLE: NikudId[][] = [
  ['kamatz', 'patach', 'tzere', 'segol', 'shva', 'cholam'],
  ['chirik', 'kubutz', 'shuruk', 'chatafKamatz', 'chatafPatach', 'chatafSegol'],
];
export const nikudOf = (id: NikudId) => NIKUDOT.find((n) => n.id === id)!;

/** заглавие לִקּוּטֵי אֲמָרִים: буква (как написана) и огласовка под ней */
export const TITLE_WORDS: { c: string; show: string; nk: NikudId | null }[][] = [
  [
    { c: 'ל', show: 'ל', nk: 'chirik' },
    { c: 'ק', show: 'קּ', nk: null },
    { c: 'ו', show: 'ו', nk: 'shuruk' },
    { c: 'ט', show: 'ט', nk: 'tzere' },
    { c: 'י', show: 'י', nk: null },
  ],
  [
    { c: 'א', show: 'א', nk: 'chatafPatach' },
    { c: 'מ', show: 'מ', nk: 'kamatz' },
    { c: 'ר', show: 'ר', nk: 'chirik' },
    { c: 'י', show: 'י', nk: null },
    { c: 'ם', show: 'ם', nk: null },
  ],
];


const FINAL_OF: Record<string, string> = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
/** буква, с которой показывают огласовку: конечная — обычной, ש — с точкой шин, бгд-кпт — с дагешем */
export function demoLetter(c: string): string {
  const b = FINAL_OF[c] ?? c;
  if (b === 'ש') return 'שׁ';
  if ('בכפ'.includes(b)) return b + 'ּ';
  return b;
}
/** слог: буква + огласовка (шурук — буква + וּ) */
export const syllable = (c: string, n: Nikud) => demoLetter(c) + n.mark;

const BASE = [...'אבגדהוזחטיכלמנסעפצקרשת'];
/** всё, что говорит голос на этой странице: названия огласовок и слоги */
export function titleTexts(): string[] {
  const out = new Set<string>();
  for (const n of NIKUDOT) {
    out.add(n.he);
    if (n.id !== 'shva') out.add(nikudExample(n));
    if (!n.main) continue;
    for (const c of BASE) if (!(n.id === 'cholam' && c === 'ו')) out.add(syllable(c, n));
  }
  for (const r of ABC_TABLE) for (const l of r) out.add(l.he);
  return [...out];
}
