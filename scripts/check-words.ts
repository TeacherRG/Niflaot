/**
 * «Слова отрывка» (часть npm run check; данные — python3 scripts/fetch-words.py build):
 *  - src/tanakh/words.json: номера слов разные, по убыванию частоты, `cov` растёт; основная форма — иврит с огласовками,
 *    Имена — как во всём проекте (אֱלֹקִים, אֵ-ל, אֲדֹ-נָי; без יהוה); корень — только буквы;
 *  - переводы src/tanakh/words/<ru|en|de>.json: одни и те же слова на всех языках, сплошным началом списка
 *    (не меньше 500), не пустые, Имена — Б-г, Г-сподь / G-d, L-rd / G-tt (английский и немецкий — scripts/style-rules.ts);
 *  - public/tanakh/words/<дата>.json — у каждого дня цикла, оба раздела; слова — из словаря, их не больше, чем слов отрывка;
 *  - public/tanakh/words/examples-<язык>.json — у каждого переведённого слова стих-пример: тот самый стих дня цикла
 *    (иврит слово в слово, как на странице отрывка), выделено одно слово, перевод — проекта или английский JPS (с пометкой).
 */
import { existsSync, readFileSync } from 'node:fs';
import cycleJson from '../src/tanakh/cycle.json';
import { styleErrors } from './style-rules';
import { LESSONS } from '../src/lessons';
import { makeRound, torahWords, torahWordsCertificates } from '../src/core/torahWords';
import { readHebrew } from '../src/core/translit';
import { DAILY_KNOWN, dueWords, MERGED, todaysReview, WORDS_ALL, wordsCertificates, type WordStore } from '../src/core/words';
import { apart, makePicRound, PIC_KNOWN, PIC_WORDS } from '../src/core/picWords';

type Lang = 'ru' | 'en' | 'de';
const errors: string[] = [];
const err = (s: string) => errors.push(s);

// повторение на сегодня: все «учу» и не больше DAILY_KNOWN «знаю» (сначала — ждущие дольше)
{
  const st: WordStore = {};
  const due: string[] = [];
  for (let i = 0; i < 300; i++) (st[`k${i}`] = [0, 3 + (i % 3), 100 + i]), due.push(`k${i}`);
  for (let i = 0; i < 37; i++) (st[`l${i}`] = [0, 1 + (i % 2), 500]), due.push(`l${i}`);
  const r = todaysReview(st, due, 600, 0);
  if (r.ids.length !== 37 + DAILY_KNOWN || r.ids.filter((id) => id[0] === 'l').length !== 37 || r.ids.at(-1) !== `k${DAILY_KNOWN - 1}`)
    err(`words: today's review — all learning words and ${DAILY_KNOWN} known (${r.ids.length})`);
  if (r.more.length !== 300 - DAILY_KNOWN) err('words: the rest of the known words wait');
  if (todaysReview(st, due, 600, DAILY_KNOWN).ids.length !== 37) err('words: the daily known portion is done — only learning words');
}
const read = (path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));

// Имена Всевышнего среди слов: номер Стронга → как писать (אֵל «к» и אַל «не» — не Имена, поэтому по номерам)
const NAMES: Record<string, string> = { '430': 'אֱלֹקִים', '433': 'אֱלוֹקַּ', '410': 'אֵ-ל', '136': 'אֲדֹ-נָי', '7706': 'שַׁ-דַּי' };
const dict = read('../src/tanakh/words.json') as {
  all: number;
  words: { id: string; he: string; n: number; root?: string; cov: number; pos: string; aram?: number; inf?: string; infTanakh?: 0; pl?: 1 }[];
};
const ids = dict.words.map((w) => w.id);
// «Раввин языка Танаха» — все слова Пророков и Писаний: порог = `all` из words.json
if (WORDS_ALL !== dict.all) err(`WORDS_ALL в src/core/words.ts = ${WORDS_ALL}, а слов в Пророках и Писаниях — ${dict.all} (all в words.json)`);
if (wordsCertificates({}).at(-1)?.id !== 'w-all') err('последний сертификат слов — не «w-all»');
// «Слова ґалахи» лежат в той же колоде с ключами `h:…` — в сертификаты и повторение «Моих слов» они не идут
{
  const mixed: WordStore = { '559': [1, 4, 0], 'h:שחיטה': [1, 5, 0], 'h:נבלה': [1, 1, 0] };
  const w100 = wordsCertificates(mixed)[0].progress;
  if (w100.got !== 1 || w100.done !== 1) err(`сертификаты слов Танаха считают «Слова ґалахи»: got ${w100.got}, done ${w100.done}`);
  if (dueWords(mixed, 1).join() !== '559') err(`повторение «Моих слов» берёт «Слова ґалахи»: ${dueWords(mixed, 1).join()}`);
}
if (new Set(ids).size !== ids.length) err('words.json: номера слов повторяются');
dict.words.forEach((w, i) => {
  const prev = dict.words[i - 1];
  if (prev && (w.n > prev.n || w.cov < prev.cov)) err(`words.json: ${w.id} — не по порядку частоты`);
  if (!/^[ְ-ׇא-ת׳-]+$/.test(w.he) || !/[ְ-ּ]/.test(w.he)) err(`words.json: ${w.id} «${w.he}» — не иврит с огласовками`);
  const plain = w.he.replace(/[֑-ׇ]/g, '');
  if (/יהוה|אלהים|אלוה(?!ק)/.test(plain) || (NAMES[w.id] && w.he !== NAMES[w.id])) err(`words.json: ${w.id} «${w.he}» — Имя не по правилам проекта`);
  if (w.root && !/^[א-ת]{2,4}$/.test(w.root)) err(`words.json: ${w.id} — корень «${w.root}»`);
});

// словарный инфинитив (scripts/hebrew_infinitive.py): у каждого глагола с переводом-глаголом — инфинитив с ל, иврит с огласовками;
// «нет в Танахе» (infTanakh: 0) — только у построенных по грамматике; у не-глаголов («свежий», «села») — его нет
{
  const ruTr = read('../src/tanakh/words/ru.json') as Record<string, string>;
  const isVerbTr = (t = '') => /(ть|ться|ти|тись|чь|чься)(?![А-Яа-яЁё])/.test(t.replace(/\([^)]*\)/g, ''));
  let verbs = 0;
  for (const w of dict.words) {
    const verb = w.pos.split(/\s+/)[0] === 'v' && isVerbTr(ruTr[w.id]);
    if (verb) verbs++;
    if (verb && !w.inf) err(`words.json: глагол ${w.id} «${w.he}» (${ruTr[w.id]}) — без инфинитива`);
    if (!verb && w.inf) err(`words.json: ${w.id} «${w.he}» (${ruTr[w.id]}) — инфинитив у слова, которое переведено не глаголом`);
    if (w.inf && !/^ל[\u0591-\u05C7]*[א-ת][\u0591-\u05C7א-ת]*$/.test(w.inf)) err(`words.json: ${w.id} — инфинитив «${w.inf}» не с ל или не иврит`);
    if (w.inf && !/[\u05B0-\u05BB]/.test(w.inf)) err(`words.json: ${w.id} — инфинитив «${w.inf}» без огласовок`);
    if (w.infTanakh !== undefined && (w.infTanakh !== 0 || !w.inf)) err(`words.json: ${w.id} — infTanakh только 0 и только с инфинитивом`);
  }
  for (const [id, f] of [['559', 'לֵאמֹר'], ['5414', 'לָתֵת'], ['1980', 'לָלֶכֶת'], ['1696', 'לְדַבֵּר'], ['6680', 'לְצַוֹּת'], ['539', 'לְהַאֲמִין'], ['1933', 'לִהְיוֹת']] as const) {
    const w = dict.words.find((x) => x.id === id);
    if (w?.inf?.normalize('NFC') !== f.normalize('NFC')) err(`words.json: инфинитив ${id} — «${w?.inf}», ожидалось «${f}»`);
  }
  if (verbs < 1300) err(`words.json: глаголов с инфинитивом — ${verbs}, меньше ожидаемого`);
  // существительные — в начальной форме, не в смихуте (владелец, 26.11.2026): גְּבַר слит с גֶּבֶר; кандидаты — `fetch-words.py nouns`
  if (dict.words.some((x) => x.id === '1399')) err('words.json: 1399 גְּבַר — должен быть слит с 1397 גֶּבֶר');
  for (const [id, f] of [['1397', 'גֶּבֶר'], ['6212', 'עֵשֶׂב'], ['7810', 'שֹׁחַד'], ['6532', 'פָּרֹכֶת'], ['2146', 'זִכָּרוֹן']] as const) {
    const w = dict.words.find((x) => x.id === id);
    if (w?.he.normalize('NFC') !== f.normalize('NFC')) err(`words.json: ${id} — «${w?.he}», ожидалась начальная форма «${f}»`);
  }
  // и в единственном числе (владелец, 28.11.2026): множественное — только у слов без единственного (`pl: 1`, PLURAL_HEAD
  // в fetch-words.py); перевод — тоже в единственном (проверка по морфологии — `python3 scripts/fetch-words.py plurals`)
  const plain = (s: string) => s.normalize('NFD').replace(/[\u0591-\u05AF\u05BD]/g, '').normalize('NFC');
  for (const w of dict.words) {
    const pos = w.pos.split(' ');
    if (pos.includes('v') || !pos.some((p) => p === 'n-m' || p === 'n-f' || p === 'n') || w.pl || w.id === '6921' || w.id === '7009') continue; // קָדִים «восток», קִים — не множественное
    if (/(\u05B4\u05D9\u05DD|\u05B7\u05D9\u05B4\u05DD|\u05B8\u05D9\u05B4\u05DD)$/.test(plain(w.he)) && w.n > 0)
      err(`words.json: ${w.id} ${w.he} — существительное во множественном числе (нужно единственное или pl: 1)`);
  }
  for (const [id, f, t] of [['8324', 'שׁוֹרֵר', 'враг, недруг'], ['1000', 'בֵּיצָה', 'яйцо'], ['1544', 'גִּלּוּל', 'идол'], ['1832', 'דִּמְעָה', 'слеза']] as const) {
    const w = dict.words.find((x) => x.id === id);
    if (w?.he.normalize('NFC') !== f.normalize('NFC')) err(`words.json: ${id} — «${w?.he}», ожидалось единственное число «${f}»`);
    if (ruTr[id] !== t) err(`words/ru.json: ${id} — «${ruTr[id]}», ожидалось «${t}» (единственное число)`);
  }
}

const badName: Record<Lang, (s: string) => string[]> = {
  ru: (s) => (/(^|[^\p{L}-])(Бог|Господ|Бож|божеств)/u.test(s) ? ['Имена по-русски — Б-г, Г-сподь'] : []),
  en: (s) => [...(/\b(God|LORD|Lord)\b/.test(s) ? ['G-d / L-rd'] : []), ...styleErrors('en', s)],
  de: (s) => styleErrors('de', s),
};
const tr = {} as Record<Lang, Record<string, string>>;
for (const lang of ['ru', 'en', 'de'] as Lang[]) {
  tr[lang] = read(`../src/tanakh/words/${lang}.json`);
  const keys = Object.keys(tr[lang]);
  for (const id of keys) {
    if (!ids.includes(id)) err(`words/${lang}.json: слова ${id} нет в словаре`);
    const t = tr[lang][id];
    if (!t?.trim()) err(`words/${lang}.json: ${id} — пустой перевод`);
    for (const e of badName[lang](t ?? '')) err(`words/${lang}.json: ${id} «${t}» — ${e}`);
  }
  // переведено — начало списка без пропусков
  const n = keys.length;
  const holes = ids.slice(0, n).filter((id) => !(id in tr[lang]));
  if (holes.length) err(`words/${lang}.json: пропущены слова ${holes.slice(0, 10).join(', ')} (переводить по порядку частоты)`);
  if (n < 500) err(`words/${lang}.json: переведено ${n} слов, нужно не меньше 500`);
}
for (const id of Object.keys(tr.ru)) if (!(id in tr.en) || !(id in tr.de)) err(`слово ${id}: перевод не на всех языках`);
// без транслитерации в скобках — «чудо (мофет)» подсказывает ответ в «Святом языке» (решил владелец): одинаковая скобка
// в английском и немецком — это чтение слова, не пояснение (кроме пояснений, совпавших в обоих языках)
const sound = (x: string) =>
  x.toLowerCase().replace(/sch/g, 'sh').replace(/w/g, 'v').replace(/j/g, 'y').replace(/z/g, 'tz').replace(/ttz/g, 'tz')
    .replace(/[’'\s-]/g, '').replace(/(.)\1/g, '$1').replace(/h$/, '');
const parens = (x: string) => [...x.matchAll(/\(([^()]*)\)/g)].map((m) => m[1]);
for (const id of Object.keys(tr.ru)) {
  if (['894', '2374', '6240'].includes(id)) continue; // «Бавель (Вавилон)», «провидец (пророк)», «(в числах 11–19)»
  const [en, de] = [parens(tr.en[id] ?? ''), parens(tr.de[id] ?? '')];
  en.forEach((a, k) => {
    if (de[k] && !/^(piel|niphal)$/i.test(a) && sound(a) === sound(de[k])) err(`words: ${id} «${tr.ru[id]}» — чтение слова в скобках «(${a})» подсказывает ответ`);
  });
}

const known = new Set(ids);
// слитые номера (`MERGE`, `ARAM_MERGE` в scripts/fetch-words.py) — те же, что читает «Мои слова» (MERGED в src/core/words.ts):
// старые отметки арамейского номера засчитываются ивритскому слову
{
  const py = readFileSync(new URL('./fetch-words.py', import.meta.url), 'utf8');
  const pairs = (re: RegExp) => [...(py.match(re)?.[1] ?? '').matchAll(/'(\d+)': '(\d+)'/g)].map((m) => [m[1], m[2]]);
  const want = Object.fromEntries([...pairs(/^MERGE = (\{[^}]*\})/m), ...pairs(/^ARAM_MERGE = (\{[\s\S]*?\n\})/m)]);
  if (JSON.stringify(Object.entries(want).sort()) !== JSON.stringify(Object.entries(MERGED).sort()))
    err('MERGED в src/core/words.ts не совпадает с MERGE + ARAM_MERGE в scripts/fetch-words.py');
  for (const a of Object.keys(MERGED)) if (known.has(a)) err(`слитый номер ${a} остался в словаре`);
}
for (const [date] of cycleJson.days as [string, ...number[]][]) {
  const url = new URL(`../public/tanakh/words/${date}.json`, import.meta.url);
  if (!existsSync(url)) {
    err(`public/tanakh/words/${date}.json: нет (python3 scripts/fetch-words.py build)`);
    continue;
  }
  const day = JSON.parse(readFileSync(url, 'utf8'));
  for (const s of ['neviim', 'ketuvim']) {
    const sec = day[s];
    if (!sec || typeof sec.n !== 'number') {
      err(`words/${date}.json: нет раздела ${s}`);
      continue;
    }
    let sum = 0;
    for (const [id, c] of Object.entries(sec.w as Record<string, number>)) {
      if (!known.has(id)) err(`words/${date}.json: слова ${id} нет в словаре`);
      sum += c;
    }
    if (sum > sec.n) err(`words/${date}.json (${s}): слов словаря больше, чем слов отрывка`);
  }
}

// «Слова Торы» — the children's deck from the lessons (src/core/torahWords.ts): every word translated on every language,
// Names as on the site, and a game always has four different answers
let deck = 0;
for (const lang of ['ru', 'en', 'de'] as Lang[]) {
  const all = torahWords(LESSONS, lang);
  deck = all.length;
  for (const w of all) {
    if (!w.tr.trim()) err(`Слова Торы (${lang}): «${w.key}» (${w.lesson}) — нет перевода`);
    if (/אלהים|יהוה/.test(w.he.replace(/[\u0591-\u05C7]/g, ''))) err(`Слова Торы: «${w.he}» — Имя не по правилам проекта`);
  }
  for (let k = 0; k < 50; k++) for (const q of makeRound(all, all, {})) if (q.options.length < 4) err(`Слова Торы (${lang}): у «${q.word.key}» меньше четырёх вариантов ответа`);
}
// «Знаток слов главы»: earned only when every word of the portion has three stars
{
  const all = torahWords(LESSONS, 'ru');
  const p = all[0].parsha;
  const full = Object.fromEntries(all.filter((w) => w.parsha === p).map((w) => [w.key, [1, 3, 0] as [number, number, number]]));
  const c1 = torahWordsCertificates(all, full).find((c) => c.id === `tw-${p}`);
  const [first] = Object.keys(full);
  const c2 = torahWordsCertificates(all, { ...full, [first]: [2, 2, 0] }).find((c) => c.id === `tw-${p}`);
  if (!c1?.progress.earned || c2?.progress.earned) err('Слова Торы: сертификат главы — не по правилу «все слова на три звезды»');
}
// стихи-примеры «Моих слов»: тот же иврит, что на странице дня, перевод — проекта или JPS, Имена — по правилам
{
  const dayCache = new Map<string, { verses: { b: string; c: number; v: number; he: string; en: string }[] }[]>();
  const verse = (date: string, sec: 'neviim' | 'ketuvim', ref: string) => {
    if (!dayCache.has(date)) {
      const d = read(`../public/tanakh/${date}.json`);
      dayCache.set(date, [d.neviim, d.ketuvim]);
    }
    return dayCache.get(date)![sec === 'neviim' ? 0 : 1].verses.find((v) => `${v.b} ${v.c}:${v.v}` === ref);
  };
  for (const lang of ['ru', 'en', 'de'] as Lang[]) {
    const ex = read(`../public/tanakh/words/examples-${lang}.json`) as Record<string, [string, 'neviim' | 'ketuvim', string, [string, string, string], string, 1?]>;
    for (const id of Object.keys(tr[lang] ?? {})) {
      const x = ex[id];
      if (!x) {
        err(`examples-${lang}: у слова ${id} нет стиха-примера`);
        continue;
      }
      const [date, sec, ref, he, t, en] = x;
      const v = verse(date, sec, ref);
      if (!v) err(`examples-${lang}: ${id} — стиха ${ref} нет в отрывке ${date} (${sec})`);
      else if (he.join('').replace('׃', '') !== v.he.replace(/׃/g, '').trim()) err(`examples-${lang}: ${id} — иврит ${ref} не как на странице дня`);
      if (!/[א-ת]/.test(he[1]) || /[ \u05BE]/.test(he[1])) err(`examples-${lang}: ${id} — выделено не одно слово`);
      if (!t || /</.test(t)) err(`examples-${lang}: ${id} — перевод стиха пустой или с HTML`);
      if (v && (en === 1 || lang === 'en') && t !== v.en) err(`examples-${lang}: ${id} — английский перевод не JPS дня`);
      if (lang !== 'en' && en !== 1) for (const e of badName[lang](t)) err(`examples-${lang}: ${id} — ${e}`);
    }
  }
}
// the window over a Hebrew word (WordPop.tsx): every verse of every day parsed word for word, the codes well-formed,
// the headwords of the words outside the dictionary there; and the reading of words (src/core/translit.ts)
{
  const lexAll = JSON.parse(readFileSync('public/tanakh/words/lex.json', 'utf8')) as Record<string, string>;
  const known = new Set(ids);
  let words = 0;
  let matched = 0;
  for (const [date] of cycleJson.days as [string][]) {
    const day = JSON.parse(readFileSync(`public/tanakh/${date}.json`, 'utf8'));
    const w = JSON.parse(readFileSync(`public/tanakh/words/${date}.json`, 'utf8'));
    for (const sec of ['neviim', 'ketuvim'] as const)
      for (const v of day[sec].verses as { b: string; c: number; v: number; he: string }[]) {
        const row = w[sec].v?.[`${v.b} ${v.c}:${v.v}`] as (string | 0)[] | undefined;
        const n = v.he.split(/[ \u05BE]+/).filter((x) => x && x !== '׃').length;
        if (!row || row.length !== n) {
          err(`разбор слов ${date} ${v.b} ${v.c}:${v.v}: ${row?.length ?? 'нет'} вместо ${n} слов`);
          continue;
        }
        for (const c of row) {
          words++;
          if (!c) continue;
          matched++;
          const m = c.match(/^!?([a-z]*)(?:\|([0-9]*|n|H|=[א-ת]+)(?:\|([123][mfc][sp]))?)?$/);
          if (!m) err(`разбор слов ${date} ${v.b} ${v.c}:${v.v}: «${c}»`);
          else if (m[2] && /^\d/.test(m[2]) && !known.has(m[2]) && !lexAll[m[2]]) err(`разбор слов: у ${m[2]} нет заглавной формы (lex.json)`);
        }
      }
  }
  if (matched / words < 0.99) err(`разбор слов: сопоставлено ${((matched / words) * 100).toFixed(1)}% слов, нужно ≥ 99%`);
  const READ: [string, string, string, string][] = [
    ['וַיֹּאמֶר', 'вайомер', 'vayomer', 'wajomer'],
    ['יְהוֹשֻׁעַ', 'йеґошуа', 'yehoshua', 'jehoschua'],
    ['כָּל', 'коль', 'kol', 'kol'],
    ['מַלְכֵי', 'мальхей', 'malchei', 'malchej'],
    ['רוּחַ', 'руах', 'ruach', 'ruach'],
    ['עָלָיו', 'алав', 'alav', 'alaw'],
    ['ה׳', 'Ашем', 'Hashem', 'Haschem'],
    ['יְהוָה', 'Ашем', 'Hashem', 'Haschem'],
    ['וַיהוָה', 'ва-Ашем', 'va-Hashem', 'wa-Haschem'],
    ['אֱלֹהִים', 'элоким', 'elokim', 'elokim'],
  ];
  for (const [he, ...want] of READ)
    (['ru', 'en', 'de'] as const).forEach((l, i) => {
      if (readHebrew(he, l) !== want[i]) err(`чтение слова ${he} (${l}): «${readHebrew(he, l)}», а нужно «${want[i]}»`);
    });
}
// «Слово — картинка»: у каждого слова игры — картинка, перевод на трёх языках; в вопросе — 4 картинки, которые не путаются
{
  if (new Set(PIC_WORDS).size !== PIC_WORDS.length) err('«Слово — картинка»: слово дважды');
  for (const id of PIC_WORDS) {
    if (!existsSync(`public/lashon/pics/${id}.webp`)) err(`«Слово — картинка»: нет картинки public/lashon/pics/${id}.webp`);
    for (const l of ['ru', 'en', 'de'] as const) if (!tr[l][id]) err(`«Слово — картинка»: у ${id} нет перевода (${l})`);
  }
  let seed = 1;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  for (let k = 0; k < 200; k++)
    for (const q of makePicRound(PIC_WORDS, {}, 10, rnd)) {
      if (q.options.length !== 4 || !q.options.includes(q.id)) err(`«Слово — картинка»: вопрос ${q.id} — не 4 варианта`);
      for (const a of q.options) for (const b of q.options) if (a < b && !apart(a, b)) err(`«Слово — картинка»: ${a} и ${b} в одном вопросе`);
    }
  // a player who answers everything right gets known words in a few games and, in the end, all of them
  const sc: Record<string, number> = {};
  const after = (games: number) => {
    for (let g = 0; g < games; g++) for (const q of makePicRound(PIC_WORDS, sc, 10, rnd)) sc[q.id] = (sc[q.id] ?? 0) + 1;
    return PIC_WORDS.filter((id) => sc[id] >= PIC_KNOWN).length;
  };
  if (after(4) < 6) err('«Слово — картинка»: за 4 игры без ошибок выучено меньше 6 слов');
  if (after(Math.ceil((PIC_WORDS.length * PIC_KNOWN) / 10) + 2) !== PIC_WORDS.length) err('«Слово — картинка»: выучиваются не все слова');
}
if (errors.length) {
  console.error(`✗ Слова отрывка: ${errors.length} ошибок\n  ${errors.slice(0, 40).join('\n  ')}`);
  process.exit(1);
}
const learn = Object.keys(tr.ru).length;
console.log(`✓ Слова отрывка: словарь ${ids.length} слов, переведено ${learn} (${dict.words[learn - 1].cov}% текста) на ru/en/de, файлы всех ${cycleJson.days.length} дней; «Слова Торы» для детей — ${deck} слов из уроков; «Слово — картинка» — ${PIC_WORDS.length} слов`);
