/**
 * «Святое чтение» (src/core/reading.ts): в public/reading/tehillim — все 150 глав, число слов совпадает с index.json,
 * читается кери (нет ктива в скобках), Имена — в полном написании, как на Sefaria (нет замен проекта ה׳, אלקים).
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { ALIYOT, SHNAYIM, aliyahOfDay, shnayimParsha, type ShnayimText } from '../src/core/shnayim';
import { PRAYERS } from '../src/core/siddur';
import { GLOSS, glossKey } from '../src/core/siddurGloss';
import { TR_LANGS, translitSiddurToken, translitToken, translitTokens } from '../src/core/tehillimTranslit';
import { hasLiving, type Living } from '../src/core/living';
import { PARSHA_COUNT, parshaInfo, parshaName, parshaSlug, parshaIndex, weekParshiot } from '../src/core/chumash';
import { CHAPTERS, chapterAudioTracks, weekdayOf, weekdayPortion, dailyPortion, hebrewDayForDate, shortHebrewMonth, stripTaamim, tokens } from '../src/core/reading';

const dir = new URL('../public/reading/tehillim/', import.meta.url);
const torahDir = new URL('../public/reading/torah/', import.meta.url);
const audioDir = new URL('../public/reading/Audio/', import.meta.url);
const index = JSON.parse(readFileSync(new URL('index.json', dir), 'utf8'));
const errors: string[] = [];
// Имена в тексте Танаха — как на Sefaria (יְהוָה, אֱלֹהִים, в Таргуме — יְיָ); замены проекта — ошибка
const SUBSTITUTED = /ה׳|(^|[^א-ת])[והבכלמש]*אלק(ים|יכם|יכן|ינו|יך|יו|יה|יהם|י)(?![א-ת])|צב-אות|אד-ני/;
if (index.words.length !== CHAPTERS) errors.push(`index.json: ${index.words.length} глав вместо ${CHAPTERS}`);
if (index.version?.license !== 'Public Domain') errors.push(`текст — не общественное достояние: ${index.version?.license}`);
for (let c = 1; c <= CHAPTERS; c++) {
  const file = `${c}.mp3`;
  if (!existsSync(new URL(file, audioDir))) errors.push(`нет аудио главы ${c}: ${file}`);
}
if (!existsSync(new URL('119.2.mp3', audioDir))) errors.push('нет аудио второй части главы 119: 119.2.mp3');
if (!existsSync(new URL('tora_53.mp3', audioDir))) errors.push('нет аудио «Песни Аазину»: tora_53.mp3');
if (hebrewDayForDate('2026-10-28') !== 17) errors.push('еврейский календарь: 28.10.2026 должен открывать порцию 17-го дня');
const day17 = dailyPortion(17).map((p) => p.chapter);
if (day17.join(',') !== '83,84,85,86,87') errors.push(`порция 17-го дня: ожидались главы 83–87, получены ${day17.join(',')}`);
const day18Tracks = chapterAudioTracks(dailyPortion(18), 'day-18').map((track) => track.src);
if (day18Tracks.join(',') !== 'reading/Audio/88.mp3,reading/Audio/89.mp3') {
  errors.push(`аудио 18-го дня: ожидались главы 88 и 89, получено ${day18Tracks.join(',')}`);
}
if (chapterAudioTracks(dailyPortion(10), 'day-10').map((track) => track.src).join(',') !== 'reading/Audio/55.mp3,reading/Audio/56.mp3,reading/Audio/57.mp3,reading/Audio/58.mp3,reading/Audio/59.mp3') {
  errors.push('аудио 10-го дня: ожидались главы 55–59');
}
// по дням недели: вс 1–29 … Шабат 120–150, вся книга ровно раз; глава 119 — двумя записями
const week = Array.from({ length: 7 }, (_, i) => weekdayPortion(i + 1));
const weekChapters = week.flat().filter((p) => p.fromVerse === undefined || p.fromVerse === 1).map((p) => p.chapter);
if (weekChapters.length !== CHAPTERS || weekChapters.some((c, i) => c !== i + 1)) errors.push('порции по дням недели: должны пройти главы 1–150 по одному разу');
if (week[0][0]?.chapter !== 1 || week[6][week[6].length - 1]?.chapter !== 150) errors.push('порции по дням недели: вс — с главы 1, Шабат — до 150');
const w119 = chapterAudioTracks(week[5], 'week-6').filter((x) => x.chapter === 119).map((x) => x.src);
if (w119.join(',') !== 'reading/Audio/119.mp3,reading/Audio/119.2.mp3') errors.push(`глава 119 в пятницу: ожидались две записи, получено ${w119.join(',')}`);
if (weekdayOf('2026-10-29') !== 5) errors.push('день недели: 29.10.2026 — четверг (5)');
const day19Tracks = chapterAudioTracks(dailyPortion(19), 'day-19').map((track) => track.src);
if (day19Tracks.join(',') !== 'reading/Audio/90.mp3,reading/Audio/91.mp3,reading/Audio/92.mp3,reading/Audio/93.mp3,reading/Audio/94.mp3,reading/Audio/95.mp3,reading/Audio/96.mp3') {
  errors.push(`аудио 19-го дня: ожидались главы 90–96, получено ${day19Tracks.join(',')}`);
}
if (dailyPortion(25)[0]?.chapter !== 119 || dailyPortion(25)[0]?.fromVerse !== 1 || dailyPortion(25)[0]?.toVerse !== 96) {
  errors.push('порция 25-го дня: ожидались Теилимы 119:1–96');
}
if (chapterAudioTracks(dailyPortion(25), 'day-25')[0]?.src !== 'reading/Audio/119.mp3') {
  errors.push('аудио 25-го дня должно использовать первую часть Теилима 119');
}
if (dailyPortion(26)[0]?.chapter !== 119 || dailyPortion(26)[0]?.fromVerse !== 97 || dailyPortion(26)[0]?.toVerse !== 176) {
  errors.push('порция 26-го дня: ожидались Теилимы 119:97–176');
}
if (chapterAudioTracks(dailyPortion(26), 'day-26')[0]?.src !== 'reading/Audio/119.2.mp3') {
  errors.push('аудио 26-го дня должно использовать вторую часть Теилима 119');
}
if (dailyPortion(29, true).map((p) => p.chapter).join(',') !== '140,141,142,143,144,145,146,147,148,149,150') {
  errors.push('в месяце из 29 дней порции 29-го и 30-го дней должны объединяться');
}
const coverage = Array.from({ length: 30 }, (_, i) => dailyPortion(i + 1))
  .flat()
  .reduce<Record<number, number>>((counts, p) => ((counts[p.chapter] = (counts[p.chapter] ?? 0) + 1), counts), {});
for (let c = 1; c <= CHAPTERS; c++) {
  const expected = c === 119 ? 2 : 1;
  if (coverage[c] !== expected) errors.push(`месячная таблица: глава ${c} распределена ${coverage[c] ?? 0} раз вместо ${expected}`);
}
if (!shortHebrewMonth('2027-01-08') || shortHebrewMonth('2027-01-09')) {
  errors.push('еврейский календарь: Тевет 5787 должен длиться 29 дней');
}
let total = 0;
for (let c = 1; c <= CHAPTERS; c++) {
  const v: string[] = JSON.parse(readFileSync(new URL(`${c}.json`, dir), 'utf8')).v;
  const n = v.flatMap(tokens).reduce((a, x) => a + x.w, 0);
  total += n;
  if (n !== index.words[c - 1]) errors.push(`глава ${c}: ${n} слов, в index.json — ${index.words[c - 1]}`);
  v.forEach((s, i) => {
    const plain = stripTaamim(s).replace(/[ְ-ׇ]/g, '');
    if (/[[\]()]/.test(s)) errors.push(`${c}:${i + 1}: скобки (ктив / кери)`);
    if (SUBSTITUTED.test(plain)) errors.push(`${c}:${i + 1}: Имя заменено — нужно полное написание, как на Sefaria`);
  });
}
const haazinu = JSON.parse(readFileSync(new URL('haazinu.json', torahDir), 'utf8')) as { chapter: number; source: string; v: string[] };
if (haazinu.chapter !== 32) errors.push(`Аазину: ожидалась глава 32, получено ${haazinu.chapter}`);
if (haazinu.v.length !== 52) errors.push(`Аазину: ожидалось 52 стиха, получено ${haazinu.v.length}`);
if (!/sefaria\.org\/Deuteronomy\.32/.test(haazinu.source ?? '')) errors.push('Аазину: неверная ссылка на источник');
haazinu.v.forEach((s, i) => {
  const plain = stripTaamim(s).replace(/[ְ-ׇ]/g, '');
  if (/[[\]()]/.test(s)) errors.push(`Аазину ${i + 1}: скобки (ктив / кери)`);
  if (SUBSTITUTED.test(plain)) errors.push(`Аазину ${i + 1}: Имя заменено — нужно полное написание, как на Sefaria`);
});
// «Шнаим микра»: у каждой главы — 7 отрывков стих за стихом, у стиха — Тора и Таргум, обе — общественное достояние, Имена
let shnVerses = 0;
for (const p of SHNAYIM) {
  const d = JSON.parse(readFileSync(new URL(`shnayim-${p}.json`, torahDir), 'utf8')) as ShnayimText;
  if (d.parsha !== p) errors.push(`шнаим ${p}: в файле глава ${d.parsha}`);
  if (d.aliyot.length !== ALIYOT) errors.push(`шнаим ${p}: ${d.aliyot.length} отрывков вместо ${ALIYOT}`);
  for (const lic of [d.torah.license, d.targum.license]) if (lic !== 'Public Domain') errors.push(`шнаим ${p}: лицензия ${lic}`);
  let last: [number, number] | null = null;
  d.aliyot.forEach((a, k) => {
    if (a.v[0]?.r !== a.from || a.v[a.v.length - 1]?.r !== a.to) errors.push(`шнаим ${p} ${k + 1}: стихи не совпадают с ${a.from}–${a.to}`);
    for (const v of a.v) {
      shnVerses++;
      const [c, n] = v.r.split(':').map(Number);
      if (last && !((c === last[0] && n === last[1] + 1) || (c === last[0] + 1 && n === 1))) errors.push(`шнаим ${p}: после ${last.join(':')} — ${v.r}`);
      last = [c, n];
      for (const s of [v.m, v.t]) {
        const plain = stripTaamim(s).replace(/[ְ-ׇ]/g, '');
        if (!plain.trim()) errors.push(`шнаим ${p} ${v.r}: пустой текст`);
        if (/[[\](){}<>]/.test(s)) errors.push(`шнаим ${p} ${v.r}: скобки или пометки издания`);
        if (SUBSTITUTED.test(plain)) errors.push(`шнаим ${p} ${v.r}: Имя заменено — нужно полное написание, как на Sefaria`);
      }
    }
  });
}
// транслит (tehillimTranslit.ts): у каждого слова Теґилим и «Аазину» на ru / en / de — непустой, без букв иврита,
// Имена — как их произносят, читая Теґилим (Адойной, Элоґим, Йо…): ни заменных форм (Адо-ной, Элоким, Ка), ни чтения יהוה по буквам;
// образцовые стихи — слово в слово
const LANGS = ['ru', 'en', 'de'] as const;
const BAD_NAME = /(^|[^a-zа-яёґіїє])(ado-no[ij]|адо-ной|elokim|элоким|keil|kejl|кейл|kah|ка(?=$)|sha-dai|scha-daj|ша-дай|yahweh|jahwe|ягве|yehovah?|jehowa|йеґова|єгова)([^a-zа-яёґіїє]|$)/i;
let trWords = 0;
const allVerses = [...Array.from({ length: CHAPTERS }, (_, k) => JSON.parse(readFileSync(new URL(`${k + 1}.json`, dir), 'utf8')).v as string[]).flat(), ...haazinu.v];
for (const verse of allVerses) {
  for (const x of tokens(verse)) {
    if (!x.w) continue;
    for (const lang of TR_LANGS) for (const pron of ['ash', 'sef'] as const) {
      trWords++;
      const r = translitToken(x.s, lang, pron);
      if (!r) errors.push(`транслит (${lang}): пусто у «${x.s}»`);
      else if (/[֐-׿]/.test(r)) errors.push(`транслит (${lang}): иврит в «${r}» (${x.s})`);
      else if (BAD_NAME.test(r)) errors.push(`транслит (${lang}): Имя не так, как произносят, в «${r}» (${x.s})`);
    }
  }
}
const SAMPLE: Record<string, [number, Record<(typeof LANGS)[number], string>, ('ash' | 'sef')?]> = {
  'Теґилим 23:1': [23, { ru: 'Мизмойр ледовид Адойной ройи лой эхсор', en: 'Mizmor ledovid Adonoi ro\'i lo echsor', de: 'Mismor ledowid Adonoj ro\'i lo echsor' }],
  'Теґилим 150:1': [150, { ru: 'Ґалелуйо ґалелу-Эйл бекодшой ґалелуґу биркиа узой', en: 'Haleluyo halelu-Eil bekodsho haleluhu birkia uzo', de: 'Halelujo halelu-Ejl bekodscho haleluhu birkia uso' }],
  'Теґилим 113:1': [113, { ru: 'Ґалелуйо ґалелу авдей Адойной ґалелу эс-шейм Адойной', en: 'Haleluyo halelu avdei Adonoi halelu es-sheim Adonoi', de: 'Halelujo halelu awdej Adonoj halelu es-schejm Adonoj' }],
  'Теґилим 23:1 (сефардское)': [23, { ru: 'Мизмор лэдавид Адонай рои ло эхсар', en: 'Mizmor ledavid Adonai ro\'i lo echsar', de: 'Mismor ledawid Adonai ro\'i lo echsar' }, 'sef'],
  'Теґилим 113:1 (сефардское)': [113, { ru: 'Ґалэлуя ґалэлу авдэй Адонай ґалэлу эт-шэм Адонай', en: 'Haleluyah halelu avdei Adonai halelu et-shem Adonai', de: 'Halelujah halelu awdej Adonai halelu et-schem Adonai' }, 'sef'],
};
for (const [name, [c, want, pron]] of Object.entries(SAMPLE)) {
  const first: string = JSON.parse(readFileSync(new URL(`${c}.json`, dir), 'utf8')).v[0];
  for (const lang of LANGS) {
    const got = translitTokens(tokens(first).map((x) => x.s), lang, pron).filter(Boolean).join(' ');
    if (got !== want[lang]) errors.push(`транслит ${name} (${lang}): «${got}», а нужно «${want[lang]}»`);
  }
}
if (aliyahOfDay('2026-10-29') !== 5 || aliyahOfDay('2026-10-25') !== 1 || aliyahOfDay('2026-10-31') !== 7) errors.push('шнаим: отрывок дня — вс 1-й … Шабат 7-й');
if (shnayimParsha('2026-10-29') !== 'vayera') errors.push('шнаим: 29.10.2026 — глава Вайера');

// разметка записей по паузам чтеца (scripts/reading-times.py): по времени на кусок со словами, по порядку
const timesDir = new URL('../public/reading/times/', import.meta.url);
let timed = 0;
const audioText = (name: string): string[] => {
  if (name === 'tora_53') return haazinu.v;
  const [ch, part] = name.split('.');
  const v: string[] = JSON.parse(readFileSync(new URL(`${Number(ch)}.json`, dir), 'utf8')).v;
  return Number(ch) === 119 ? (part === '2' ? v.slice(96) : v.slice(0, 96)) : v;
};
for (const name of [...Array.from({ length: CHAPTERS }, (_, i) => String(i + 1)), '119.2', 'tora_53']) {
  const file = new URL(`${name}.json`, timesDir);
  if (!existsSync(file)) {
    errors.push(`нет разметки записи ${name}: python3 scripts/reading-times.py ${name}`);
    continue;
  }
  const times: number[] = JSON.parse(readFileSync(file, 'utf8'));
  const words = audioText(name).flatMap((v) => tokens(v)).filter((x) => x.w).length;
  if (times.length !== words) errors.push(`разметка ${name}: ${times.length} времён, а кусков со словами ${words} — python3 scripts/reading-times.py ${name}`);
  else if (times.some((x, i) => !Number.isFinite(x) || x < 0 || (i > 0 && x < times[i - 1]))) errors.push(`разметка ${name}: времена не по порядку`);
  else timed++;
}

// «Мысль к стиху» — маячки Living the Mizmor (nafshi.org): глава и стих есть, слова — внутри стиха, текст — без HTML
const livingDir = new URL('../public/reading/living/', import.meta.url);
const livingIndex = JSON.parse(readFileSync(new URL('index.json', livingDir), 'utf8'));
// русский перевод проекта (на русском сайте в окне маячка — он): те же записи, что в источнике
const livingRu: Record<string, { title: string; items: { title?: string; quote?: string; text?: string }[] }> = JSON.parse(
  readFileSync(new URL('../src/nafshi/ru.json', import.meta.url), 'utf8'),
).chapters;
let beacons = 0;
if (!/nafshi\.org/.test(livingIndex.source) || !/non-commercial/i.test(livingIndex.terms)) errors.push('маячки Теґилим: в index.json нет источника и условий nafshi.org');
const day12Living = dailyPortion(12).map(({ chapter }) => hasLiving(chapter));
if (day12Living.join(',') !== 'true,true,false') errors.push('маячки Теґилим: 12-й день должен включать главы 66–67 и показывать отсутствие данных для 68-й');
if (dailyPortion(13).some(({ chapter }) => hasLiving(chapter))) errors.push('маячки Теґилим: у 13-го дня пока нет подготовленных глав');
if (dailyPortion(26).some(({ chapter }) => hasLiving(chapter))) errors.push('маячки Теґилим: у второй части главы 119 в 26-й день пока нет данных');
if (dailyPortion(27).some(({ chapter }) => !hasLiving(chapter))) errors.push('маячки Теґилим: главы 120–134 27-го дня должны иметь данные');
for (let c = 1; c <= CHAPTERS; c++) {
  const listed = (livingIndex.chapters as number[]).includes(c);
  if (listed !== hasLiving(c)) errors.push(`маячки Теґилим: глава ${c} — hasLiving() в src/core/living.ts не совпадает с данными`);
  if (!listed) continue;
  const l: Living = JSON.parse(readFileSync(new URL(`${c}.json`, livingDir), 'utf8'));
  const v: string[] = JSON.parse(readFileSync(new URL(`${c}.json`, dir), 'utf8')).v;
  if (l.c !== c || !l.items.length || !/^https:\/\/nafshi\.org\//.test(l.url)) errors.push(`маячки Теґилим ${c}: нет записей или ссылки на источник`);
  const ru = livingRu[c];
  // на сайте — тот же перевод (python3 scripts/fetch-nafshi.py ru)
  const pub = existsSync(new URL(`ru/${c}.json`, livingDir)) ? readFileSync(new URL(`ru/${c}.json`, livingDir), 'utf8') : '';
  if (!pub || JSON.stringify(JSON.parse(pub)) !== JSON.stringify(ru)) errors.push(`маячки Теґилим ${c}: public/reading/living/ru/${c}.json не совпадает с src/nafshi/ru.json — запустить fetch-nafshi.py ru`);
  if (!ru?.title || ru.items.length !== l.items.length) errors.push(`маячки Теґилим ${c}: русский перевод — другое число записей`);
  else
    l.items.forEach((it, i) => {
      for (const k of ['title', 'quote', 'text'] as const) {
        const r = ru.items[i][k];
        if (!!it[k] !== !!r) errors.push(`маячки Теґилим ${c}, запись ${i}: русский перевод — поле ${k} не как в источнике`);
        if (r && (/[<>A-Za-z]/.test(r) || /(^|[^А-Яа-яЁё])(Бог|Господ)(?!ат|ин)/.test(r))) errors.push(`маячки Теґилим ${c}, запись ${i}: русский перевод — латиница, HTML или Имя без дефиса: ${r.slice(0, 40)}`);
      }
    });
  for (const it of l.items) {
    beacons++;
    const at = `маячки Теґилим ${c}:${it.v}`;
    if (!v[it.v - 1]) errors.push(`${at} — нет такого стиха`);
    else if (it.r && !(it.r[0] >= 0 && it.r[0] <= it.r[1] && it.r[1] < tokens(v[it.v - 1]).length)) errors.push(`${at} — слова вне стиха`);
    if (!it.text && !it.quote) errors.push(`${at} — пустая запись`);
    if (!['lessons', 'tefillos', 'tehillos', 'other'].includes(it.kind)) errors.push(`${at} — вид ${it.kind}`);
    for (const s of [it.title, it.quote, it.text]) if (s && /[<>]/.test(s)) errors.push(`${at} — в тексте HTML: ${s.slice(0, 40)}`);
  }
}

// Сидур «Теилат Ашем» (Шахарит, Минха, Маарив, Биркат ґа-мазон): только слова молитвы (без указаний `<small>` и подписей
// без огласовок) и их транслит; молитвы — те же, что в `src/core/siddur.ts`
const SIDDUR_WORD = /[\u05D0-\u05EA][\u05D0-\u05EA\u05BE\u0591-\u05C7\u05F0-\u05F4'"]*/gu;
let siddurWords = 0;
const siddurSections: string[] = [];
for (const prayer of PRAYERS) {
  const siddur = JSON.parse(readFileSync(new URL(`../public/reading/siddur/${prayer}-he.json`, import.meta.url), 'utf8')) as {
    sections: { title: string; lines: string[] }[];
  };
  if (siddur.sections.length < (prayer === 'shacharit' ? 10 : prayer === 'chanukah' ? 1 : prayer === 'rabbeinu-tam' ? 2 : prayer === 'tefilat-haderech' || prayer === 'geula' ? 1 : prayer === 'kids' ? 4 : prayer === 'havdalah' ? 2 : prayer === 'kiddush-levana' ? 8 : 3)) errors.push(`${prayer}: ${siddur.sections.length} разделов`);
  siddurSections.push(`${prayer} ${siddur.sections.length}`);
  for (const sec of siddur.sections)
    for (const raw of sec.lines) {
      // пометки и условия вставок Амиды (`build-siddur.py`): ⟦ключ⟧, ⟦?усл⟧ … ⟦/⟧ — не текст молитвы
      const line = raw.replace(/⟦(?:\?!?[a-z0-9]+|\/|[a-z0-9-]+)⟧/g, ' ');
      if (/[⟦⟧]/.test(line)) errors.push(`${prayer}, ${sec.title}: неизвестная пометка: ${raw.slice(0, 40)}`);
      if (/[<>A-Za-z|]/.test(line)) errors.push(`${prayer}, ${sec.title}: теги, латиница или «|»: ${line.slice(0, 40)}`);
      for (const w of line.match(SIDDUR_WORD) ?? []) {
        siddurWords++;
        if (!/[\u05B0-\u05BC\u05C7]/.test(w) && !['י״ה', 'בו״ה'].includes(w)) errors.push(`${prayer}, ${sec.title}: слово без огласовок (пояснение?): ${w}`);
        // патах гнува: ח / ע на конце после цере, холама, хирика, шурука — с патахом (לַמְנַצֵּחַ, שׁוֹמֵעַ); владелец, 30.11.2026
        if (/[\u05B4\u05B5\u05B9\u05BB]\u05BC?\u05BD?[\u05D7\u05E2]$|[וי]\u05BC?\u05B9?\u05BD?[\u05D7\u05E2]$/.test(w.normalize('NFC').replace(/[\u0591-\u05AF]/g, '').replace(/׃$/, '')) && /[\u05B4\u05B5\u05B9\u05BB\u05BC]/.test(w.slice(-3)))
          errors.push(`${prayer}, ${sec.title}: нет патаха гнува: ${w}`);
        for (const lang of TR_LANGS)
          for (const pron of ['ash', 'sef'] as const) {
            const t = translitSiddurToken(w, lang, pron);
            if (!t || /[\u0590-\u05FF]/.test(t)) errors.push(`${prayer}: транслит ${lang}/${pron} слова ${w} — «${t}»`);
          }
      }
    }
}
const sidSample: [string, string][] = [['אֱלֺהִים', 'Элоґим'], ['וֵאלֺהֵי', 'вей-Элоґей'], ['לֵאלֺהֵֽינוּ', 'лей-Элоґейну'], ['שָׂדָי', 'содой'], ['שַׁדַּי', 'Шадай'], ['אֱלָהָנָא', 'Элоґоно'], ['בְּשָֹפָה', 'бесофо'], ['שִֹֽיחַ', 'сиах'], ['י״ה', 'Йуд-Кей'], ['בו״ה', 'бе-Вов-Кей'], ['לַייָ', 'ла-Адойной'], ['מֶֽלֶךְ', 'мелех'],
  // сидур Хабада: холам перед ש — точкой ש (משֶׁה), ו без точки, две шва в конце слова (владелец, 30.11.2026: «в Минхе нет транслита»)
  ['אֶל־משֶׁה', 'эл-мойше'], ['חשֶׁךְ', 'хойшех'], ['שְׁלשָׁה', 'шелойшо'], ['ישְׁבֵי', 'йойшевей'], ['חַטֹּאות', 'хатойс'], ['חַטָּאוֹת', 'хатоойс'], ['דְּרומִית', 'дероймис'], ['הַקּשְׁטְ', 'ґакойшт'], ['אִישׁ', 'иш']];
// украинский транслит (владелец, 30.11.2026): ה — «г», ג — «ґ», хирик — «і», «йі» — «ї»
const ukSample: [string, string, 'ash' | 'sef'][] = [['מִזְמוֹר לְדָוִד יְהוָה רֹעִי לֹא אֶחְסָר', 'Мізмойр ледовід Адойной рої лой ехсор', 'ash'],
  ['לָמָּה רָגְשׁוּ גוֹיִם', 'Ломо роґшу ґоїм', 'ash'], ['הַלְלוּיָהּ הַלְלוּ עַבְדֵי יְהוָה', 'Галелуя галелу авдей Адонай', 'sef']];
for (const [v, want, pron] of ukSample) {
  const got = translitTokens(v.split(' '), 'uk', pron).join(' ');
  if (got !== want) errors.push(`транслит uk/${pron}: «${got}», нужно «${want}»`);
}
if (translitSiddurToken('יְיָ', 'uk') !== 'Адойной') errors.push(`транслит uk: יְיָ — «${translitSiddurToken('יְיָ', 'uk')}»`);
// переводы сидура — по замечаниям раввина (01.12.2026): ни «Сатаны», ни «Psalm», ни «Спасителя»; Ціон, Єрушалаїм, Mosche
{
  const BAD: Record<string, RegExp> = { de: /\bSatan|\bPsalm|\bMose\b|\bMoses\b|\bGott(es)?\b|Messias|Heiland/, uk: /сатан|псалом|Спасител|Сіон|Єрусалим|Месі|Мойсе|(?<![\p{L}-])Бог|(?<![\p{L}-])Господ/u };
  for (const f of readdirSync('public/reading/siddur')) {
    const m = f.match(/-(de|uk)\.json$/);
    if (!m) continue;
    for (const [k, v] of Object.entries(JSON.parse(readFileSync(`public/reading/siddur/${f}`, 'utf8')) as Record<string, string>))
      if (BAD[m[1]].test(v)) errors.push(`Сидур ${f}: ${k} — «${v}»`);
  }
}
for (const [w, want] of sidSample) if (translitSiddurToken(w, 'ru') !== want) errors.push(`Шахарит: ${w} — «${translitSiddurToken(w, 'ru')}», нужно «${want}»`);
// правила транслита (владелец, 19.11.2026, по образцу сефардской Амиды): ה на конце не читается — и с мапиком, в обоих
// произношениях; сефардское ru — цере, сеголь, шва-на «э», цере с йудом «эй», ל на конце и перед י — «ль», «я / е / ю / и»
// в начале и после гласной; приставка перед Именем — «вэ-Элоґэй»
const sefSample: [string, string, 'ash' | 'sef'][] = [
  ['בְּתוֹכָהּ', 'бэтоха', 'sef'], ['לָהּ', 'ло', 'ash'], ['אֱלֹהֵינוּ', 'Элоґэйну', 'sef'], ['וֵאלֹהֵי', 'вэ-Элоґэй', 'sef'], ['וֵאלֹהֵי', 'вей-Элоґей', 'ash'],
  ['לֵאלֹהֵינוּ', 'лэ-Элоґэйну', 'sef'], ['הַגָּדוֹל', 'ґагадоль', 'sef'], ['עֶלְיוֹן', 'эльйон', 'sef'], ['יִשְׂרָאֵל', 'исраэль', 'sef'], ['יַעֲקֹב', 'яаков', 'sef'],
  ['יְשׁוּעָה', 'ешуа', 'sef'], ['חַיִּים', 'хаим', 'sef'], ['זָכְרֵנוּ', 'зохрэну', 'sef'], ['וְכָתְבֵנוּ', 'вэхотвэну', 'sef'], ['מֶֽלֶךְ', 'мэлэх', 'sef'],
  ['הַלְלוּיָהּ', 'ґалэлуя', 'sef'], ['רוּחַ', 'руах', 'sef'],
];
for (const [w, want, pron] of sefSample) if (translitSiddurToken(w, 'ru', pron) !== want) errors.push(`транслит ${pron}: ${w} — «${translitSiddurToken(w, 'ru', pron)}», нужно «${want}»`);

// сидур со звуком (scripts/siddur-audio.py → public/reading/siddur/audio.json): у каждой записи — файл, начало — настоящее слово текста,
// конец — после начала, записи молитвы — по порядку текста
{
  const audio = JSON.parse(readFileSync(new URL('../public/reading/siddur/audio.json', import.meta.url), 'utf8')) as {
    base: string; files: Record<string, string>; prayers: Record<string, { id: string; d: number; a: number[]; e: number[] | null; p: number[][] }[]>;
  };
  const W = /⟦[^⟧]*⟧|[\u05D0-\u05EA\uFB1D-\uFB4F][\u05D0-\u05EA\u05BE\uFB1D-\uFB4F\u0591-\u05C7\u05F0-\u05F4'"]*/gu;
  const at = (x: number[]) => x[0] * 1e7 + x[1] * 1e4 + x[2];
  for (const [prayer, recs] of Object.entries(audio.prayers)) {
    const t = JSON.parse(readFileSync(new URL(`../public/reading/siddur/${prayer}-he.json`, import.meta.url), 'utf8')) as { sections: { lines: string[] }[] };
    let prev = -1;
    for (const r of recs) {
      if (!audio.files[r.id]) errors.push(`audio.json ${prayer}: нет файла ${r.id}`);
      const words = (t.sections[r.a[0]]?.lines[r.a[1]]?.match(W) ?? []).filter((x) => !x.startsWith('⟦'));
      if (!words[r.a[2]]) errors.push(`audio.json ${prayer}: начало записи ${r.id} — не слово текста (${r.a})`);
      if (r.e && at(r.e) <= at(r.a)) errors.push(`audio.json ${prayer}: запись ${r.id} кончается раньше начала`);
      if (at(r.a) <= prev) errors.push(`audio.json ${prayer}: запись ${r.id} не по порядку`);
      prev = at(r.a);
      if (!(r.d > 0) || r.p.some(([a, b]) => !(b > a) || b > r.d + 0.1)) errors.push(`audio.json ${prayer}: запись ${r.id} — длина или паузы`);
    }
  }
}

// пословный перевод сидура (`src/core/siddurGloss.ts`, немецкий и украинский): у каждого слова разделов с переводом — значение, Имена — G-tt / Б-г
let glossed = 0;
for (const [prayer, files] of [...Object.entries(GLOSS.de), ...Object.entries(GLOSS.uk), ...Object.entries(GLOSS.ru), ...Object.entries(GLOSS.en)]) {
  const siddur = JSON.parse(readFileSync(new URL(`../public/reading/siddur/${prayer}-he.json`, import.meta.url), 'utf8')) as {
    sections: { key: string; lines: string[] }[];
  };
  for (const file of files ?? []) {
    const glossary = JSON.parse(readFileSync(new URL(`../public${file.url}`, import.meta.url), 'utf8')) as Record<string, string>;
    for (const [k, v] of Object.entries(glossary)) if (/\bGott\b|Götter|\bGod\b|\bLord\b|(^|[^А-Яа-яІіЇїЄєҐґЁё'-])(Бог|Господ)/.test(v)) errors.push(`${file.url}: ${k} — «${v}» (Имена — G-tt, Б-г, Г-сподь)`);
    const missing = new Set<string>();
    const used = new Set<string>();
    for (const sec of siddur.sections) {
      if (file.sections && !file.sections.includes(sec.key)) continue;
      for (const line of sec.lines) {
        const words = (line.replace(/⟦[^⟧]*⟧/g, ' ').match(/[\u05D0-\u05EA\uFB1D-\uFB4F][\u05D0-\u05EA\u05BE\uFB1D-\uFB4F\u0591-\u05C7\u05F0-\u05F4'"]*/gu) ?? []).map((w) => w.replace(/׃$/, ''));
        words.forEach((w, k) => {
          glossed++;
          const key = glossKey(glossary, words, k);
          if (key === undefined) missing.add(w);
          else used.add(key);
        });
      }
    }
    // ключ, который ни разу не срабатывает, — мёртвый (слова нет в разделах файла или его перекрывает ключ по соседнему слову)
    const unused = Object.keys(glossary).filter((k) => !used.has(k));
    if (unused.length) errors.push(`${file.url}: ключи не используются — ${unused.slice(0, 10).join(' · ')}${unused.length > 10 ? ` и ещё ${unused.length - 10}` : ''}`);
    if (missing.size) errors.push(`${file.url}: нет перевода — ${[...missing].slice(0, 10).join(' ')}${missing.size > 10 ? ` и ещё ${missing.size - 10}` : ''}`);
  }
}
// пословный немецкий перевод Теґилим (02.12.2026): у каждой главы, у каждого стиха — перевод каждого куска с буквами; Имена и стиль
let tehGlossed = 0;
const tehChunks = (v: string) => v.split(/\s+/).filter((x) => /[א-ת]/.test(x));
for (let c = 1; c <= CHAPTERS; c++) {
  const f = new URL(`../public/reading/tehillim/de/${c}.json`, import.meta.url);
  if (!existsSync(f)) {
    errors.push(`Теґилим ${c}: нет немецкого пословного перевода`);
    continue;
  }
  const g = JSON.parse(readFileSync(f, 'utf8')) as { c: number; v: string[][] };
  const vs = JSON.parse(readFileSync(new URL(`../public/reading/tehillim/${c}.json`, import.meta.url), 'utf8')).v as string[];
  if (g.c !== c || g.v.length !== vs.length) errors.push(`Теґилим ${c}: стихов в переводе ${g.v.length}, в тексте ${vs.length}`);
  vs.forEach((v, i) => {
    // הַלְלוּיָהּ — одним словом, как в Теґилим Хабада (владелец, 08.12.2026; halleluyah в fetch-reading.py)
    const M = '[\\u0591-\\u05C7]*';
    if (new RegExp(`(^|\\s)ה${M}ל${M}ל${M}ו${M}[\\s\\u05BE]+י${M}ה${M}(?![א-ת])`).test(v)) errors.push(`Теґилим ${c}:${i + 1}: «הללו יה» — пишется одним словом: הַלְלוּיָהּ`);
    const w = g.v[i] ?? [];
    const n = tehChunks(v).length;
    if (w.length !== n) errors.push(`Теґилим ${c}:${i + 1}: перевод — ${w.length} слов, в стихе ${n}`);
    if (n && !w.some(Boolean)) errors.push(`Теґилим ${c}:${i + 1}: пустой перевод`);
    for (const x of w) {
      tehGlossed++;
      if (/\bGott|Götter|\bPsalm|Satan|\bJahwe|\bJehova|\bHERR\b/.test(x)) errors.push(`Теґилим ${c}:${i + 1}: «${x}» — Имена и стиль: G-tt, der Ewige, Götzen, Lied, Ankläger`);
    }
  });
}

// «Письмо Рамбана» (#/reading/ramban): full translation of every paragraph in each site language.
const ramban = JSON.parse(readFileSync(new URL('../public/reading/ramban-letter.json', import.meta.url), 'utf8')) as { verses: string[]; translations: Record<string, string[]>; gloss: Record<string, string[][]> };
for (const lang of ['ru', 'en', 'de', 'uk']) {
  const tr = ramban.translations?.[lang] ?? [];
  if (tr.length !== ramban.verses.length) errors.push(`Письмо Рамбана: перевод ${lang} — ${tr.length} абзацев, в тексте ${ramban.verses.length}`);
  tr.forEach((x, i) => {
    if (!x?.trim()) errors.push(`Письмо Рамбана ${lang} ${i + 1}: пустой перевод`);
    if (/\bGott\b|\bGod\b|\bLord\b|\bБог|\bГосподь|Hölle|пекл|\bад\b/.test(x)) errors.push(`Письмо Рамбана ${lang} ${i + 1}: Имена и стиль — G-tt, G-d, L-rd, Б-г, Г-сподь, Gehinnom`);
  });
}

// с огласовками (владелец, 07.12.2026: «без огласовок, и транслит показывает ерунду»): у каждого слова — огласовки, кроме сокращений
ramban.verses.forEach((v, i) => {
  for (const w of v.split(/\s+/)) {
    if (!/[\u05D0-\u05EA]/.test(w) || /["'\u05F3\u05F4]/.test(w)) continue;
    if (!/[\u05B0-\u05BC\u05C1\u05C2\u05C7]/.test(w)) errors.push(`Письмо Рамбана ${i + 1}: слово без огласовок — ${w}`);
    for (const lang of TR_LANGS) {
      const tr = translitToken(w, lang);
      if (!tr || /[\u0590-\u05FF]/.test(tr)) errors.push(`Письмо Рамбана ${i + 1}: транслит ${lang} слова ${w} — «${tr}»`);
    }
  }
});
for (const [w, want] of [["ה'.", 'Ашем'], ['ז״ל:', 'зихройном ливрохо'], ["וגו'.", 'вегоймер']] as const)
  if (translitToken(w, 'ru') !== want) errors.push(`транслит ${w} — «${translitToken(w, 'ru')}», нужно «${want}»`);

// …and word by word, like Tehillim and the siddur (owner, 06.12.2026): one gloss per chunk with letters
let rambanGloss = 0;
for (const lang of ['ru', 'en', 'de', 'uk']) {
  ramban.verses.forEach((v, i) => {
    const n = tehChunks(v).length;
    const g = ramban.gloss?.[lang]?.[i] ?? [];
    if (g.length !== n) errors.push(`Письмо Рамбана ${lang} ${i + 1}: пословно — ${g.length} слов, в абзаце ${n}`);
    if (!g.some(Boolean)) errors.push(`Письмо Рамбана ${lang} ${i + 1}: пустой пословный перевод`);
    for (const x of g) {
      rambanGloss++;
      if (/\bGott\b|\bGod\b|\bLord\b|\bБог|Господ|Hölle|пекл|сатан|Satan/.test(x)) errors.push(`Письмо Рамбана ${lang} ${i + 1}: «${x}» — Имена и стиль`);
    }
  });
}

// 13 принципов, Шаар ґа-битахон, Десять заповедей (09.12.2026) — как «Письмо Рамбана»: огласовки, транслит, пословно на 4 языках
let textsGloss = 0;
{
  const { READING_TEXTS } = await import('../src/core/readingTexts');
  for (const x of READING_TEXTS) {
    if (x.id === 'ramban') continue;
    const d = JSON.parse(readFileSync(`public/reading/${x.file}.json`, 'utf8')) as { verses: string[]; gloss: Record<string, string[][]>; titleHe: string; source: string; sourceTitle: string };
    if (!d.verses?.length || !d.titleHe || (x.id !== 'dibrot' && (!d.source || !d.sourceTitle))) errors.push(`${x.id}: нет текста, названия или источника`);
    d.verses.forEach((v, i) => {
      for (const w of v.split(/\s+/)) {
        if (!/[\u05D0-\u05EA]/.test(w) || /["'\u05F3\u05F4]/.test(w)) continue;
        if (!/[\u05B0-\u05BC\u05C1\u05C2\u05C7]/.test(w)) errors.push(`${x.id} ${i + 1}: слово без огласовок — ${w}`);
        for (const lang of TR_LANGS) {
          const tr = translitToken(w, lang);
          if (!tr || /[\u0590-\u05FF]/.test(tr)) errors.push(`${x.id} ${i + 1}: транслит ${lang} слова ${w} — «${tr}»`);
        }
      }
      for (const lang of ['ru', 'en', 'de', 'uk']) {
        const g = d.gloss?.[lang]?.[i] ?? [];
        if (g.length !== tehChunks(v).length) errors.push(`${x.id} ${lang} ${i + 1}: пословно — ${g.length} слов, в абзаце ${tehChunks(v).length}`);
        if (!g.some(Boolean)) errors.push(`${x.id} ${lang} ${i + 1}: пустой пословный перевод`);
        for (const y of g) {
          textsGloss++;
          if (/\bGott\b|\bGod\b|\bLord\b|\bБог|Господ|Götter|сатан|Satan/.test(y)) errors.push(`${x.id} ${lang} ${i + 1}: «${y}» — Имена и стиль`);
        }
      }
    });
  }
}

// «Чтение Торы» (07.12.2026): у каждого чтения двух лет (Израиль и диаспора) — текст каждой алии из `public/reading/torah/text`
{
  const { readingsOn, versesOf, summary, TORAH_BOOKS } = await import('../src/core/torahReading');
  const book = Object.fromEntries(TORAH_BOOKS.map((k) => [k, JSON.parse(readFileSync(`public/reading/torah/text/${k}.json`, 'utf8')) as Record<string, string>]));
  let days = 0;
  const seen = new Set<string>();
  // слова с большой буквой (שְׁמַ֖<seg type="x-large">ע</seg> в Open Scriptures) пропадали при сборке (сверка с Sefaria, 08.12.2026)
  const bare = (s: string) => s.replace(/[\u0591-\u05C7]/g, '');
  for (const [b, r, w] of [['Deuteronomy', '6:4', 'שמע'], ['Deuteronomy', '6:4', 'אחד'], ['Leviticus', '11:42', 'גחון'], ['Numbers', '27:5', 'משפטן']])
    if (!(book[b]?.[r] ?? '').split(/[\s\u05BE]+/).some((x) => bare(x).startsWith(w))) errors.push(`Тора: ${b} ${r} — нет слова ${w}`);
  for (const il of [false, true])
    for (let d = new Date('2026-09-12T12:00:00'); d < new Date('2028-09-12T12:00:00'); d.setDate(d.getDate() + 1)) {
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      for (const r of readingsOn(iso, il)) {
        days++;
        seen.add(r.en.replace(/ Day \d.*| \(.*/, ''));
        if (r.aliyot.length < 3) errors.push(`Чтение Торы ${iso}: ${r.en} — алий ${r.aliyot.length}`);
        for (const a of r.aliyot) {
          const v = versesOf(book[a.k], a.b, a.e);
          if (!v.length || v.some((x) => !x.endsWith('׃'))) errors.push(`Чтение Торы ${iso}: ${a.k} ${a.b}–${a.e} — нет текста`);
        }
        if (!summary(r, 'ru')) errors.push(`Чтение Торы ${iso}: пустая сводка`);
      }
    }
  for (const need of ['Chanukah', 'Rosh Chodesh', 'Purim', "Asara B'Tevet", "Tish'a B'Av", 'Sukkot Chol ha-Moed', 'Pesach Chol ha-Moed'])
    if (![...seen].some((x) => x.startsWith(need))) errors.push(`Чтение Торы: нет чтения «${need}»`);
  if (book.Numbers['7:24'] !== "בַּיּוֹם֙ הַשְּׁלִישִׁ֔י נָשִׂ֖יא לִבְנֵ֣י זְבוּלֻ֑ן אֱלִיאָ֖ב בֶּן־חֵלֹֽן׃") errors.push('Чтение Торы: Бемидбар 7:24 не совпадает с образцом');
  console.log(`✓ Чтение Торы: ${days} чтений за два года`);
}

// «Хумаш — глава недели по дням»: 54 главы по 7 частей покрывают всю Тору подряд, без пропусков и повторов; глава недели есть на каждый день двух лет
{
  const order = ['Genesis', 'Exodus', 'Leviticus', 'Numbers', 'Deuteronomy'];
  const all: string[] = [];
  for (const k of order) for (const r of Object.keys(JSON.parse(readFileSync(`public/reading/torah/text/${k}.json`, 'utf8')))) all.push(`${k} ${r}`);
  const books: Record<string, string[]> = {};
  for (const k of order) books[k] = Object.keys(JSON.parse(readFileSync(`public/reading/torah/text/${k}.json`, 'utf8')));
  const seen: string[] = [];
  for (let i = 0; i < PARSHA_COUNT; i++) {
    const p = parshaInfo(i);
    if (p.aliyot.length !== 7) errors.push(`chumash: ${p.en} — ${p.aliyot.length} частей`);
    if (parshaIndex(parshaSlug(i)) !== i) errors.push(`chumash: адрес ${parshaSlug(i)}`);
    for (const l of ['ru', 'de'] as const) if (!parshaName(i, l)) errors.push(`chumash: нет названия ${l} у ${p.en}`);
    for (const a of p.aliyot) {
      const keys = books[a.k];
      const from = keys.indexOf(a.b);
      const to = keys.indexOf(a.e);
      if (from < 0 || to < from) errors.push(`chumash: ${p.en} ${a.n} — нет стихов ${a.b}–${a.e}`);
      else for (const r of keys.slice(from, to + 1)) seen.push(`${a.k} ${r}`);
    }
  }
  if (seen.join('|') !== all.join('|')) errors.push(`chumash: части глав не покрывают Тору подряд (${seen.length} из ${all.length} стихов)`);
  for (const il of [false, true]) {
    const d = new Date('2026-09-01T12:00:00');
    for (let n = 0; n < 730; n++, d.setDate(d.getDate() + 1)) {
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const w = weekParshiot(iso, il);
      if (!w.length || w.some((x) => x < 0 || x >= PARSHA_COUNT)) errors.push(`chumash: нет главы недели на ${iso}`);
    }
  }
  if (weekParshiot('2026-12-08', false).join() !== '9') errors.push('chumash: неделя 8.12.2026 — не Микец');
}

// разбор слов Хумаша для окошка над словом (scripts/fetch-words.py torah): у каждого стиха — по коду на слово (через пробел и макаф)
{
  let tot = 0;
  let hit = 0;
  for (const b of ['Genesis', 'Exodus', 'Leviticus', 'Numbers', 'Deuteronomy']) {
    const text = JSON.parse(readFileSync(`public/reading/torah/text/${b}.json`, 'utf8')) as Record<string, string>;
    const words = JSON.parse(readFileSync(`public/reading/torah/words/${b}.json`, 'utf8')) as Record<string, (string | 0)[]>;
    for (const [k, v] of Object.entries(text)) {
      const n = v.replace(/׃/g, '').split(/[ ־]+/).filter(Boolean).length;
      const row = words[k];
      if (!row || row.length !== n) errors.push(`chumash words: ${b} ${k} — ${row?.length ?? 0} кодов на ${n} слов`);
      else ((tot += n), (hit += row.filter(Boolean).length));
    }
  }
  if (tot && hit / tot < 0.99) errors.push(`chumash words: сопоставлено ${((hit / tot) * 100).toFixed(1)} % слов`);
  // слова только из Торы (их нет в словаре Пророков и Писаний) — свой перевод: dict-<язык>.json = {номер: [форма, перевод]}
  const known = JSON.parse(readFileSync('src/tanakh/words/ru.json', 'utf8')) as Record<string, string>;
  const need = new Set<string>();
  for (const b of ['Genesis', 'Exodus', 'Leviticus', 'Numbers', 'Deuteronomy'])
    for (const row of Object.values(JSON.parse(readFileSync(`public/reading/torah/words/${b}.json`, 'utf8')) as Record<string, (string | 0)[]>))
      for (const c of row) {
        const id = c ? c.split('|')[1] ?? '' : '';
        if (/^\d/.test(id) && !known[id]) need.add(id);
      }
  const bad: Record<string, RegExp> = {
    ru: /(^|[^А-Яа-яЁё-])(Бог[аеуом]?|Господ[ьаеиу]?)(?![А-Яа-яЁё])|сатан|псал[оm]|[a-z]/i,
    en: /\b(God|Lord|Satan|psalm)\b/,
    de: /\b(Gott|Götter|Satan|Psalm)\b/,
  };
  for (const l of ['ru', 'en', 'de'] as const) {
    const d = JSON.parse(readFileSync(`public/reading/torah/words/dict-${l}.json`, 'utf8')) as Record<string, [string, string]>;
    for (const id of need) {
      const e = d[id];
      if (!e || !/[א-ת]/.test(e[0]) || !e[1]?.trim()) errors.push(`chumash words: ${l} — нет перевода слова ${id}`);
      else if (bad[l].test(e[1])) errors.push(`chumash words: ${l} ${id} «${e[1]}» — Имена и стиль`);
    }
  }
}

// комментарии Хумаша (scripts/fetch-chumash-comm.py): каждая книга, ключи — стихи нашего текста, Имена в иврите — ה׳, אלקים
{
  const sets: [string, string[]][] = [
    ['rashi-he', ['Genesis', 'Exodus', 'Leviticus', 'Numbers', 'Deuteronomy']],
    ['rashi-en', ['Genesis', 'Exodus', 'Leviticus', 'Numbers', 'Deuteronomy']],
    ['rashi-de', ['Genesis']],
    ['turim-he', ['Genesis', 'Exodus', 'Leviticus', 'Numbers', 'Deuteronomy']],
  ];
  for (const [set, books] of sets)
    for (const b of books) {
      const f = `public/reading/torah/comm/${set}/${b}.json`;
      if (!existsSync(f)) {
        errors.push(`chumash: нет ${f}`);
        continue;
      }
      const text = JSON.parse(readFileSync(`public/reading/torah/text/${b}.json`, 'utf8')) as Record<string, string>;
      const comm = JSON.parse(readFileSync(f, 'utf8')) as Record<string, string[]>;
      if (Object.keys(comm).length < 200) errors.push(`chumash: ${f} — мало стихов (${Object.keys(comm).length})`);
      for (const [k, xs] of Object.entries(comm)) {
        if (!(k in text)) errors.push(`chumash: ${f} ${k} — нет такого стиха`);
        for (const x of xs) {
          if (/(^|[^א-ת])[ובכלמש]?(יהוה|אלהים)([^א-ת]|$)/.test(x.replace(/[\u0591-\u05C7]/g, ''))) errors.push(`chumash: ${f} ${k} — Имя не по правилам: ${x.slice(0, 60)}`);
          if (/<(?!\/?b>)/.test(x)) errors.push(`chumash: ${f} ${k} — лишний тег`);
          if (set.endsWith('-en') && /\bGod\b|\bLORD\b/.test(x)) errors.push(`chumash: ${f} ${k} — God / LORD`);
          if (set.endsWith('-de') && /\bGott/.test(x)) errors.push(`chumash: ${f} ${k} — Gott`);
        }
      }
    }
}

if (errors.length) {
  console.error(errors.slice(0, 20).join('\n'));
  process.exit(1);
}
console.log(`✓ Святое чтение: Теґилим — ${CHAPTERS} глав, ${total} слов, кери, Имена; Аазину — ${haazinu.v.length} стихов; шнаим микра — ${SHNAYIM.length} гл., ${shnVerses} стихов; транслит — ${trWords} слов; разметка по паузам — ${timed} записей; маячки «Мысль к стиху» — ${beacons}; сидур — ${siddurSections.join(', ')} разделов, ${siddurWords} слов, пословный перевод — ${glossed} слов; Теґилим по-немецки — ${tehGlossed} слов; письмо Рамбана пословно — ${rambanGloss} слов; 13 принципов, Шаар ґа-битахон, Десять заповедей — ${textsGloss} слов`);
