/**
 * «Слушать» с подсветкой слова (src/core/listenFollow.ts) и чтение стихов на иврите (src/core/tanakhNarration.ts):
 * у каждой части каждого дня цикла сегменты покрывают её текст слово в слово; Имена в иврите — как при учёбе;
 * слова раскладываются по паузам записи.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { heSpoken, heWord, tanakhLang, tanakhNarration, type SpokenDay } from '../src/core/tanakhNarration';
import { pausesOf, wordAt, wordStarts } from '../src/core/listenFollow';
import { partHash, softEdges } from '../src/core/speech';
import { allPassages } from '../src/core/hemshech';
import { hemshechNarration } from '../src/core/hemshechNarration';
import { slideOfKey, slideUnits, slidesNarration } from '../src/core/slidesNarration';
import { readdirSync } from 'node:fs';
import { LABELS, aloud, partStart, storyNarration, storyTexts } from '../src/core/storyNarration';
import { STORIES_TOTAL, type Story } from '../src/core/stories';
import ruMessages from '../src/i18n/locales/ru';
import deMessages from '../src/i18n/locales/de';
import enMessages from '../src/i18n/locales/en';
import ukMessages from '../src/i18n/locales/uk';
import { aliyahItems, hebrewGroups, heReading, textHebrew, textTranslation } from '../src/core/readingNarration';
import { READING_TEXTS } from '../src/core/readingTexts';
import { PARSHA_COUNT, parshaInfo } from '../src/core/chumash';

let failed = 0;
const wordsOff: string[] = [];
const fail = (m: string) => {
  failed++;
  if (failed < 60) console.error('✗', m);
};

// 1. the Names in Hebrew, as said when learning
const SAMPLES: [string, string][] = [
  ['יְהוָה', 'הַשֵּׁם'],
  ['לַיהוָה', 'לַהַשֵּׁם'],
  ['וַיהוָה', 'וַהַשֵּׁם'],
  ['יֱהֹוִה', 'אֱלֹקִים'],
  ['אֱלֹהִים', 'אֱלֹקִים'],
  ['וֵאלֹהֵינוּ', 'וֵאלֹקֵינוּ'],
  ['אֱלוֹהַּ', 'אֱלוֹקַּ'],
  ['יָהּ', 'קָהּ'],
  ['הַלְלוּיָהּ', 'הַלְלוּקָהּ'],
  ['שַׁדַּי', 'שַׁקַּי'],
  ['אֲדֹנָי', 'אֲדוֹשֵׁם'],
  // not Names: «these», «my field», «my lord»
  ['אֵלֶּה', 'אֵלֶּה'],
  ['שָׂדַי', 'שָׂדַי'],
  ['אֲדֹנִי', 'אֲדֹנִי'],
  ['אֵלֶיהָ', 'אֵלֶיהָ'],
];
for (const [w, want] of SAMPLES) {
  const got = heWord(w, false).w;
  if (got !== want) fail(`heWord(${w}) = ${got}, want ${want}`);
}
if (heSpoken('יְהוָה צְבָאוֹת') !== 'הַשֵּׁם צְבָקוֹת') fail(`צבאות after the Name: ${heSpoken('יְהוָה צְבָאוֹת')}`);
if (heSpoken('שָׂרֵי צְבָאוֹת') !== 'שָׂרֵי צְבָאוֹת') fail('צבאות of an army is not a Name');

// 2. every part of every day: the segments cover the text word for word; the Hebrew has no Name left
const days = readdirSync('public/tanakh').filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f));
let parts = 0;
for (const f of days) {
  const day = JSON.parse(readFileSync(`public/tanakh/${f}`, 'utf8')) as SpokenDay;
  for (const section of ['neviim', 'ketuvim'] as const) {
    for (const lang of ['ru', 'en', 'de', 'he'] as const) {
      const l = lang === 'he' ? 'he' : tanakhLang(day, lang);
      if (l !== lang) continue;
      const n = await tanakhNarration(day, section, l);
      for (const p of n?.parts ?? []) {
        parts++;
        const words = p.text.split(/\s+/).filter(Boolean).length;
        const seg = (p.seg ?? []).reduce((a, s) => a + s.n, 0);
        if (words !== seg) fail(`${f} ${section} ${lang}: «${p.label}» — ${words} words, segments ${seg}`);
        if (lang === 'he')
          // split first: the maqaf (U+05BE) is in the range of the marks
          for (const w of p.text.split(/[\s־]+/).map((x) => x.replace(/[\u0591-\u05C7[\]().]/g, '')))
            if (/יהוה|^[ובכלמה]{0,2}אלהי|^[ובכלמה]{0,2}אלהים$/.test(w)) fail(`${f} ${section}: a Name is said as written — ${w}`);
      }
    }
  }
}
// «Ґемшех»: every passage in each language — the segments cover the text, a paragraph split between parts adds up whole
for (const { p } of allPassages())
  for (const lang of ['ru', 'en', 'de'] as const) {
    const n = await hemshechNarration(p.title[lang], p[lang], lang);
    const read = new Map<string, number>();
    for (const part of n.parts) {
      parts++;
      const words = part.text.split(/\s+/).filter(Boolean).length;
      const seg = (part.seg ?? []).reduce((a, x) => a + x.n, 0);
      if (words !== seg) fail(`hemshech ${p.id} ${lang}: ${words} words, segments ${seg}`);
      if (part.text.length > 1200) fail(`hemshech ${p.id} ${lang}: a part of ${part.text.length} characters`);
      for (const x of part.seg ?? []) if (x.k) {
        if ((x.o ?? 0) !== (read.get(x.k) ?? 0)) fail(`hemshech ${p.id} ${lang}: ${x.k} piece starts at ${x.o}`);
        read.set(x.k, (read.get(x.k) ?? 0) + x.n);
        if (x.t && read.get(x.k)! > x.t) fail(`hemshech ${p.id} ${lang}: ${x.k} longer than its paragraph`);
      }
    }
    if (read.size !== p[lang].length) fail(`hemshech ${p.id} ${lang}: ${read.size} of ${p[lang].length} paragraphs read`);
  }

// «Слушать слайды» Тании: every block of every slide is read once, in order; its box lies on the picture; one language, Names said in words
for (const id of readdirSync('public/tanya/slides')) {
  const { slides } = JSON.parse(readFileSync(`public/tanya/slides/${id}/slides.json`, 'utf8'));
  const units = slideUnits(slides);
  const n = await slidesNarration('Тания', slides);
  const said = new Map<string, number>();
  for (const p of n.parts) {
    parts++;
    const words = p.text.split(/\s+/).filter(Boolean).length;
    if (words !== (p.seg ?? []).reduce((a, x) => a + x.n, 0) || p.text.length > 1200) fail(`tanya slides ${id}: a part of ${words} words, ${p.text.length} characters`);
    if (/Б-г|Г-с|Б-ж|[\u0590-\u05FF]|[A-Za-z]{3}/.test(p.text)) fail(`tanya slides ${id}: not for a Russian voice: ${p.text.match(/.{0,20}(Б-г|Г-с|Б-ж|[\u0590-\u05FF]|[A-Za-z]{3}).{0,20}/)![0]}`);
    for (const x of p.seg ?? []) if (x.k) said.set(x.k, (said.get(x.k) ?? 0) + x.n);
  }
  if (said.size !== units.length || units.some(([k, t]) => said.get(k) !== t.split(/\s+/).filter(Boolean).length)) fail(`tanya slides ${id}: ${said.size} of ${units.length} blocks read`);
  for (const [k] of units) {
    const [sl, u] = slideOfKey(k)!;
    const b = slides[sl].say?.[u]?.b;
    if (slides[sl].say && (!b || b.some((x: number) => !(x >= 0 && x <= 1)) || b[0] + b[2] > 1.001 || b[1] + b[3] > 1.001)) fail(`tanya slides ${id}: block ${k} has no place on the picture`);
  }
}

// «Рассказы Танаха»: сегменты покрывают рассказ по порядку страницы, Имена сказаны словами
for (const [lang, m] of [['ru', ruMessages], ['de', deMessages], ['en', enMessages], ['uk', ukMessages]] as const)
  if (LABELS[lang][0] !== m['stories.lesson'] || LABELS[lang][1] !== m['stories.think']) fail(`LABELS ${lang}: not the page's headings`);
for (const lang of ['ru', 'de', 'en', 'uk'] as const)
  for (let k = 1; k <= STORIES_TOTAL; k++) {
    const s = JSON.parse(readFileSync(`public/stories/${lang === 'ru' ? '' : `${lang}/`}${k}.json`, 'utf8')) as Story;
    const texts = storyTexts(s, lang);
    if (texts[partStart(s, s.parts.length)] !== `${LABELS[lang][0]}.` || texts[partStart(s, 1)] !== (/[.!?…:]$/.test(s.parts[1].h) ? aloud(s.parts[1].h) : `${aloud(s.parts[1].h)}.`)) fail(`story ${k} ${lang}: the page and the voice are out of step`);
    const n = await storyNarration(s, lang);
    const said = new Map<string, number>();
    for (const p of n.parts) {
      parts++;
      const words = p.text.split(/\s+/).filter(Boolean).length;
      if (words !== (p.seg ?? []).reduce((a, x) => a + x.n, 0) || p.text.length > 1200) fail(`story ${k} ${lang}: a part of ${words} words, ${p.text.length} characters`);
      if (/Б-г|Г-с|G-tt|G-d|L-rd/.test(p.text)) fail(`story ${k} ${lang}: a Name is spelled, not said: ${p.text.match(/.{0,20}(Б-г|Г-с|G-tt|G-d|L-rd).{0,20}/)![0]}`);
      for (const x of p.seg ?? []) if (x.k) said.set(x.k, (said.get(x.k) ?? 0) + x.n);
    }
    if (said.size !== texts.length) fail(`story ${k} ${lang}: ${said.size} of ${texts.length} pieces read`);
    // the page counts words in its own elements: the same number as the voice says
    texts.forEach((x, i) => said.get(`st|${i}`) !== x.split(/\s+/).filter(Boolean).length && wordsOff.push(`${k} ${lang} ${i}`));
  }
if (wordsOff.length > 400) fail(`stories: ${wordsOff.length} pieces with another number of words than on the page`);
console.log(`  stories: ${wordsOff.length} pieces said with another number of words`);

// «Святое чтение» без записи чтеца: тексты «Основ веры», «Письмо Рамбана», все алиёт Хумаша — сегменты покрывают текст, Имени нет,
// сокращения сказаны словами, часть ≤ 1200
const nameLeft = (text: string) =>
  text
    .split(/[\s־]+/)
    .map((x) => x.replace(/[\u0591-\u05C7[\]().,:;]/g, ''))
    .find((w) => /יהוה|^[ובכלמה]{0,2}אלהי|^[ובכלמה]{0,2}אלהים$/.test(w));
const checkReading = (what: string, n: { parts: { text: string; seg?: { n: number }[] }[] } | null, he: boolean) => {
  if (!n?.parts.length) return fail(`${what}: nothing to read`);
  for (const p of n.parts) {
    parts++;
    const words = p.text.split(/\s+/).filter(Boolean).length;
    const seg = (p.seg ?? []).reduce((a, s) => a + s.n, 0);
    if (words !== seg) fail(`${what}: ${words} words, segments ${seg}`);
    if (p.text.length > 1200) fail(`${what}: a part of ${p.text.length} characters`);
    if (he) {
      const w = nameLeft(p.text);
      if (w) fail(`${what}: a Name is said as written — ${w}`);
      if (/[\u0591-\u05AF]/.test(p.text)) fail(`${what}: cantillation marks are sent to the voice`);
      if (/(^|\s)(ה|וגו)['׳]|ז״ל/.test(p.text)) fail(`${what}: an abbreviation is not said in words`);
    }
  }
};
for (const x of READING_TEXTS) {
  const data = JSON.parse(readFileSync(`public/reading/${x.file}.json`, 'utf8')) as { verses: string[]; translations?: Record<string, string[]> };
  checkReading(`reading ${x.id} he`, await textHebrew(x.id, data.verses), true);
  for (const lang of ['ru', 'en', 'de'] as const) if (data.translations?.[lang]) checkReading(`reading ${x.id} ${lang}`, await textTranslation(x.id, data.translations[lang], lang), false);
}
if (heReading("בָּרוּךְ ה' וגו'") !== 'בָּרוּךְ הַשֵּׁם וְגוֹמֵר') fail(`heReading: ${heReading("בָּרוּךְ ה' וגו'")}`);
if (heReading('בְּרֵאשִׁ֖ית בָּרָ֣א אֱלֹהִ֑ים') !== 'בְּרֵאשִׁית בָּרָא אֱלֹקִים') fail(`heReading Bereshit: ${heReading('בְּרֵאשִׁ֖ית בָּרָ֣א אֱלֹהִ֑ים')}`);
{
  const books = new Map<string, Record<string, string>>();
  for (let i = 0; i < PARSHA_COUNT; i++)
    for (const a of parshaInfo(i).aliyot) {
      if (!books.has(a.k)) books.set(a.k, JSON.parse(readFileSync(`public/reading/torah/text/${a.k}.json`, 'utf8')));
      const book = books.get(a.k)!;
      const keys = Object.keys(book);
      const from = keys.indexOf(a.b);
      const to = keys.indexOf(a.e);
      if (from < 0 || to < from) {
        fail(`chumash ${i} ${a.n}: ${a.b}–${a.e} not in the book`);
        continue;
      }
      checkReading(`chumash ${parshaInfo(i).en} ${a.n}`, await hebrewGroups([{ label: '', items: aliyahItems(a.k, keys.slice(from, to + 1).map((r) => [r, book[r]])) }]), true);
    }
}

// the address of a part is its text alone: the Russian recordings made before stay theirs
const d0 = JSON.parse(readFileSync(`public/tanakh/${days[0]}`, 'utf8')) as SpokenDay;
const n0 = await tanakhNarration(d0, 'neviim', 'en');
if (n0 && n0.parts[0].h !== (await partHash('en', n0.parts[0].text))) fail('the address of a part');

// 3. the words between the pauses: a second of silence in the middle — the word after it starts after it
const rate = 24000;
const pcm = new Int16Array(rate * 5);
for (let i = 0; i < pcm.length; i++) pcm[i] = i > rate * 2 && i < rate * 3 ? 0 : Math.round(8000 * Math.sin(i / 7));
const { d, pauses } = pausesOf(pcm, rate);
if (pauses.length !== 1 || Math.abs(pauses[0][0] - 2) > 0.05 || Math.abs(pauses[0][1] - 3) > 0.05) fail(`pauses ${JSON.stringify(pauses)}`);
// two words of one length: the first fills the speech before the pause, the second starts when the pause ends
const starts = wordStarts(['раз', 'два'], d, pauses);
if (starts[0] > 0.05 || Math.abs(starts[1] - 3) > 0.06) fail(`word starts ${starts.map((x) => x.toFixed(2))}`);
const part = { h: '', label: '', text: 'Глава один. Стих стих', seg: [{ n: 2 }, { k: 'x|t', n: 2 }] };
const at = wordAt(part, { starts: [0, 1, 2, 3] }, 2.5);
if (!at || at.k !== 'x|t' || at.j !== 0 || at.n !== 2) fail(`wordAt ${JSON.stringify(at)}`);
if (wordAt(part, { starts: [0, 1, 2, 3] }, 0.5) !== null) fail('a heading lights nothing');

// soft edges for playback (14.12.2026: «Хаф» of «Алеф-бет» starts at 13 473 in its first 6 ms — a click as the player starts)
{
  const rate = 24000, n = rate;
  const pcm = new Int16Array(n).map((_, i) => Math.round(13000 * Math.sin(i / 3)));
  const wav = new Uint8Array(44 + n * 2);
  const v = new DataView(wav.buffer);
  const put = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  put(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); put(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true);
  v.setUint16(22, 1, true); v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  put(36, 'data'); v.setUint32(40, n * 2, true);
  pcm.forEach((x, i) => v.setInt16(44 + 2 * i, x, true));
  const out = softEdges(wav);
  const w = new DataView(out.buffer);
  const len = w.getUint32(40, true) / 2;
  const at = (i: number) => w.getInt16(44 + 2 * i, true);
  const lead = rate * 0.05;
  if (len !== n + lead || w.getUint32(4, true) !== 36 + len * 2) fail(`softEdges: the header does not match the data (${len})`);
  if (at(0) !== 0 || at(lead - 1) !== 0) fail('softEdges: no silence before the sound');
  if (Math.abs(at(lead)) > 50 || Math.abs(at(len - 1)) > 50) fail('softEdges: the sound starts or ends on a jump');
  if (at(lead + rate / 2) !== pcm[rate / 2]) fail('softEdges: the middle of the sound is changed');
  if (softEdges(new Uint8Array([1, 2, 3])).length !== 3) fail('softEdges: not a WAV must stay as it is');
}

// every voice of the site asks for a recording with the version of the sound (`?c=${SOUND}`, src/core/speech.ts): without it the
// browser keeps the old file a year — «Алеф-бет» played the clicking files of November after the server had clean ones (14.12.2026)
{
  const walk = (d: string): string[] =>
    readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${d}/${e.name}`) : /\.tsx?$/.test(e.name) ? [`${d}/${e.name}`] : []));
  for (const f of walk('src'))
    for (const line of readFileSync(f, 'utf8').split('\n'))
      if (/fetch\(.*\/tts\/.*\.wav/.test(line) && !/\?c=\$\{SOUND\}/.test(line)) fail(`${f}: a recording asked for without ?c=\${SOUND} — the browser would keep an old file`);
}

if (failed) {
  console.error(`✗ «Слушать» с подсветкой: ${failed} problems`);
  process.exit(1);
}
console.log(`✓ «Слушать» с подсветкой: ${parts} parts of ${days.length} days (ru, en, de, he), the passages of «Ґемшех», the texts of «Святое чтение» and the Chumash — the segments cover the text; the Names in Hebrew; the words between the pauses`);
