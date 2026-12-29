/**
 * Огласовки слов и стихов Торы в уроках (владелец, 22–24.12.2026: «все стихи Торы должны быть огласованы», «да» на
 * «огласовать слова и фразы на карточках уроков»): стих в условии загадки (`<p class="verse">`), карточки слов в
 * загадках, слова Торы пар Memo с их равенствами и «Карточки» Ребе.
 * Пишет `src/core/cardNikud.json` = {урок: {фраза как в уроке: она же с огласовками}}.
 *
 * Откуда огласовки: стих условия и слово карточки — из стихов своей загадки (`sources`), фраза пары Memo — из стиха, к
 * которому комментарий (`source`), фраза «Карточек» — из своего стиха (`source`); первоисточники уроков уже с огласовками
 * (`src/sources/sefaria.json`), стих, к которому комментарий, — из кодекса Торы (`public/reading/torah/text/`).
 * Стих условия ищется по кускам между «…», «.», «,» (в уроке он бывает сокращён) и может идти через два стиха подряд.
 * Слова комментатора в равенствах пары — как в ленте «Знаете ли вы?» (`src/core/factNikud.json`).
 * Чего в стихах нет, что читается двояко или написано не так, как читается (ктив), — вручную:
 * `src/core/cardNikudExtra.json` = {урок: {фраза: с огласовками}} — оно важнее найденного. Там же — слова мудрецов в
 * рамке стиха (мидраш, Талмуд, Зоґар): фраза, равная самой себе, значит «не стих Танаха — показывать как написано».
 * Буквы, пробелы и знаки — как в уроке, добавляются только огласовки; Имена — как в уроках (ה׳, אֱלֹקִים, אֲדֹ-נָי).
 *
 * `--check` (в `npm run check`) — файл свежий, у каждого стиха и карточки есть огласовки; `--list` — всё с местом в
 * Торе и переводом.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { LESSONS } from '../src/lessons';
import type { Lesson } from '../src/lessons/types';
import { PUBLISHED, entries, originalText, setText } from '../src/content';
import { sanitizeHtml } from '../src/core/sanitize';
import { hasVowels, lessonNames, readForm } from '../src/core/names';
import { bareHe, cardPhrases, pointOrder, standalone, verseBlocks, verseBlocksOf } from '../src/core/cardNikud';

// The file describes the source files. A text edit made on the site (`#/admin` → `src/content/overrides.json`) is taken
// off first: an edited verse of a condition must not stop the deploy — the site shows that verse as the admin typed it
// (`withVerses` leaves what the file doesn't know as written), and this script names it below.
const siteEdits = entries(PUBLISHED).filter(([k]) => k.startsWith('lesson:') && setText(k, null));

const OUT = 'src/core/cardNikud.json';
const EXTRA = 'src/core/cardNikudExtra.json';
const BOOKS = ['Genesis', 'Exodus', 'Leviticus', 'Numbers', 'Deuteronomy'];
const TANAKH = new Set(['Torah', 'Prophets', 'Writings']);

type Source = { kind: { en: string }; ref: string; he: string[] };
const SOURCES = JSON.parse(readFileSync('src/sources/sefaria.json', 'utf8')) as Record<string, Source>;
const FACTS = JSON.parse(readFileSync('src/core/factNikud.json', 'utf8')) as Record<string, string>;
const extra = JSON.parse(readFileSync(EXTRA, 'utf8')) as Record<string, Record<string, string>>;
const CODEX: Record<string, Record<string, string>> = {};
const codex = (book: string) => (CODEX[book] ??= JSON.parse(readFileSync(`public/reading/torah/text/${book}.json`, 'utf8')));

/** vowels stay; cantillation, meteg and the extraordinary dots go */
const noTaamim = (s: string) => s.replace(/[\u0591-\u05AF\u05BD\u05C4\u05C5]/g, '');
/** letters to compare by: the Names as the lessons type them (אלהים, אד-ני, א-ל ש-די) whatever the verse shows (אֱלֹקִים, אֲדֹנָי) */
const key = (w: string) => bareHe(w).replace(/-/g, '').replace(/אלק/g, 'אלה').replace(/^([והבכלמש]*)יהוה$/, '$1ה׳');
/** a Name the lesson writes with a hyphen keeps it: «אד-ני» → «אֲדֹ-נָי» (the hyphen after the same letter) */
function hyphenAs(typed: string, voc: string): string {
  if (!typed.includes('-')) return voc;
  const letters = bareHe(typed).split('-')[0].length;
  let seen = 0;
  const out = voc.replace(/-/g, '');
  for (let j = 0; j < out.length; j++) if (out[j] >= 'א' && out[j] <= 'ת' && ++seen > letters) return `${out.slice(0, j)}-${out.slice(j)}`;
  return out;
}

interface Verse {
  ref: string;
  /** the words with vowels, the Names as in the lessons */
  w: string[];
  /** the same words to compare by */
  k: string[];
}
const verse = (ref: string, text: string): Verse => {
  const w = lessonNames(readForm(noTaamim(text.replace(/<[^>]+>/g, ''))))
    .replace(/[׃׀]/g, ' ')
    .split(/[\s־]+/)
    .filter(Boolean);
  return { ref, w, k: w.map(key) };
};
const fromCodex = (book: string, c: number, v: number): Verse | undefined => {
  const t = codex(book)[`${c}:${v}`];
  return t ? verse(`${book} ${c}:${v}`, t) : undefined;
};
/** «Genesis 47:28», «Kitzur Ba'al HaTurim on Genesis 47:28:1», «Rashi on Genesis 49:27:1» → the verse of the Torah */
const placeOf = (ref: string) => {
  const m = new RegExp(`(?:^| on )(${BOOKS.join('|')}) (\\d+):(\\d+)`).exec(ref);
  return m ? { book: m[1], c: +m[2], v: +m[3] } : undefined;
};
/** The verses a source stands for: its own lines (a verse of the Tanakh) or the verse it comments on. */
function versesOf(id: string, around = 0): Verse[] {
  const s = SOURCES[id];
  if (!s) return [];
  const out: Verse[] = TANAKH.has(s.kind.en) ? s.he.map((h, i) => verse(`${s.ref}${s.he.length > 1 ? ` #${i + 1}` : ''}`, h)) : [];
  // verses in a row: a phrase may run from one into the next («…בשר ערלתו וישמעאל בנו…»)
  if (out.length > 1) out.push(verse(s.ref, s.he.join(' ')));
  const at = placeOf(s.ref);
  if (at && (!out.length || around))
    for (let d = out.length ? 1 : 0; d <= around; d++)
      for (const v of d ? [at.v - d, at.v + d] : [at.v]) {
        const x = fromCodex(at.book, at.c, v);
        if (x) out.push(x);
      }
  return out;
}

/** the words of a phrase to compare by, whatever joins them */
const keys = (p: string) => p.split(/[\s־]+/).filter(Boolean).map(key).join(' ');
/** the letters alone: a number in letters may get its sign (תריג → תרי״ג), nothing else changes */
const lettersOf = (p: string) => keys(p).replace(/[^א-ת ]/g, '');
/** the phrase as its words and what stands between them (a space or a maqaf) */
const split = (phrase: string) => phrase.split(/([\s־]+)/);
/** Every way the phrase is voweled in these verses: voweled phrase → where. */
function find(phrase: string, verses: Verse[]): Map<string, string> {
  const parts = split(phrase);
  const words = parts.filter((_, i) => i % 2 === 0).map(key);
  const hits = new Map<string, string>();
  for (const v of verses)
    for (let i = 0; i + words.length <= v.k.length; i++)
      if (words.every((w, j) => v.k[i + j] === w)) {
        const got = parts.map((p, j) => (j % 2 ? p : hyphenAs(p, v.w[i + j / 2]))).join('');
        if (!hits.has(got)) hits.set(got, v.ref);
      }
  return hits;
}

interface Row {
  slug: string;
  where: string;
  phrase: string;
  voc?: string;
  how: string;
  ref?: string;
  /** the translation the lesson gives, for the eye */
  tr?: string;
  /** must have vowels (a word card, the Torah words of a pair); a side of an equality may be a number in letters */
  must: boolean;
}
const rows: Row[] = [];
const errors: string[] = [];

/** a letter, a number in letters (י״ז, תריג as 613) — shown as written */
const asWritten = (p: string) => /^[א-ת]$/.test(p) || /[״"]/.test(p);
/** what a verse of a riddle's condition is cut by: «א… ב», «א. ב», «א, ב» — each piece is found by itself */
const PIECES = /(\s*[….,;:!?—–]+\s*)/;

for (const l of LESSONS) {
  const ru = l.texts.ru;
  const manual = extra[l.slug] ?? {};
  const lessonIds = [...new Set([...l.riddles.flatMap((r) => r.sources ?? []), ...(l.daily ?? []).map((d) => d.verse), ...(l.memo?.items ?? []).map((m) => m.source), ...(l.cards?.items ?? []).map((c) => c.source)])];
  const lessonVerses = lessonIds.flatMap((id) => versesOf(id));
  const add = (where: string, phrase: string, pools: [string, Verse[]][], must: boolean, tr?: string, facts = false) => {
    const row: Row = { slug: l.slug, where, phrase, how: '', must, tr };
    rows.push(row);
    if (manual[phrase]) return void Object.assign(row, { voc: manual[phrase], how: 'manual' });
    if (facts && FACTS[phrase]) return void Object.assign(row, { voc: lessonNames(FACTS[phrase]), how: 'facts' });
    for (const [how, pool] of pools) {
      const hits = find(phrase, pool);
      if (hits.size === 1) return void Object.assign(row, { voc: [...hits.keys()][0], ref: [...hits.values()][0], how });
      if (hits.size > 1) return void Object.assign(row, { how: `AMBIGUOUS in ${how}: ${[...hits].map(([h, r]) => `${h} (${r})`).join(' | ')}` });
    }
    if (FACTS[phrase]) return void Object.assign(row, { voc: lessonNames(FACTS[phrase]), how: 'facts' });
    row.how = asWritten(phrase) ? 'as written' : 'NOT FOUND';
  };

  // word cards of the riddles: neighbours that stand side by side in a verse are read together («את האור», «וירא אליו»)
  l.riddles.forEach((r, ri) => {
    const own = (r.sources ?? []).flatMap((id) => versesOf(id));
    const near = (r.sources ?? []).flatMap((id) => versesOf(id, 3));
    const pair = new Map<string, Map<string, string>>(); // word → its vowels as part of a pair of neighbours
    for (let i = 0; i + 1 < r.words.length; i++) {
      const hits = find(`${r.words[i]} ${r.words[i + 1]}`, own);
      if (hits.size !== 1) continue;
      const [a, b] = [...hits.keys()][0].split(' ');
      const ref = [...hits.values()][0];
      for (const [w, v] of [[r.words[i], a], [r.words[i + 1], b]] as const) pair.set(w, (pair.get(w) ?? new Map()).set(v, ref));
    }
    for (const w of r.words) {
      const where = `загадка ${ri + 1}, слово`;
      const p = pair.get(w);
      if (p?.size === 1 && !manual[w]) rows.push({ slug: l.slug, where, phrase: w, voc: [...p.keys()][0], ref: [...p.values()][0], how: 'own (с соседним словом)', must: true, tr: ru?.glossary[w] });
      else add(where, w, [['own', own], ['near', near], ['lesson', lessonVerses]], true, ru?.glossary[w]);
    }
  });

  // Memo: the Torah words of the pair, and the sides of its equalities and letter hints
  (l.memo?.items ?? []).forEach((m, i) => {
    const own = versesOf(m.source);
    const near = versesOf(m.source, 3);
    const pools: [string, Verse[]][] = [['own', own], ['near', near], ['lesson', lessonVerses]];
    add(`Memo ${i + 1}, слова Торы [${m.source}]`, m.verse, pools, true, ru?.memo?.items[i]?.verse);
    for (const g of m.gematria ?? []) {
      add(`Memo ${i + 1}, равенство`, g.a, pools, false);
      if (g.b) add(`Memo ${i + 1}, равенство — слова комментатора`, g.b, pools, false, undefined, true);
    }
    for (const t of m.letters ?? []) {
      add(`Memo ${i + 1}, буквы — из слов`, t.from, pools, false, undefined, t.kind === 'notarikon');
      add(`Memo ${i + 1}, буквы — слово`, t.word, pools, false, undefined, t.kind !== 'notarikon');
    }
  });

  // the verses in the riddles' conditions (<p class="verse">): the same Hebrew in every language of the lesson
  l.riddles.forEach((r, ri) => {
    const own = (r.sources ?? []).flatMap((id) => versesOf(id));
    const near = (r.sources ?? []).flatMap((id) => versesOf(id, 3));
    const pools: [string, Verse[]][] = [['own', own], ['near', near], ['lesson', lessonVerses]];
    for (const block of verseBlocks(l, ri)) {
      const where = `загадка ${ri + 1}, стих условия`;
      const row: Row = { slug: l.slug, where, phrase: block, how: '', must: true };
      rows.push(row);
      // not a verse of the Tanakh (the Sages' words in the frame of a verse): the file says so — shown as written
      if (manual[block] === block) row.how = 'as written';
      else if (manual[block]) Object.assign(row, { voc: manual[block], how: 'manual' });
      else {
        const refs = new Set<string>();
        const got = block.split(PIECES).map((piece, i) => {
          if (i % 2 || !piece.trim()) return piece;
          for (const [how, pool] of pools) {
            const hits = find(piece, pool);
            if (hits.size === 1) return refs.add(`${how} ${[...hits.values()][0]}`), [...hits.keys()][0];
            if (hits.size > 1) return void (row.how = `AMBIGUOUS in ${how}: ${[...hits].map(([h, x]) => `${h} (${x})`).join(' | ')}`);
          }
          return void (row.how ||= `NOT FOUND: «${piece}»`);
        });
        if (got.every((x) => x !== undefined)) Object.assign(row, { voc: got.join(''), how: [...refs][0].split(' ')[0], ref: [...refs].map((x) => x.replace(/^\S+ /, '')).join(', ') });
      }
    }
  });

  // «Карточки» Ребе: the words of the verse
  (l.cards?.items ?? []).forEach((c, i) => add(`Карточки ${i + 1}, слова Торы [${c.source}]`, c.verse, [['own', versesOf(c.source)]], true, ru?.cards?.items[i]?.verse));
}

// one lesson — one reading of a phrase; only vowels are added
const out: Record<string, Record<string, string>> = {};
for (const r of rows) {
  const at = `${r.slug} · ${r.where} · «${r.phrase}»`;
  if (!r.voc) {
    // a letter or a number in letters; the Sages' words in the frame of a verse, named in the manual file
    if (r.how !== 'as written') errors.push(`${at}: ${r.how}${r.where.includes('стих условия') ? ` — стих Танаха вписать в ${EXTRA} с огласовками, слова мудрецов — равными самим себе` : ''}`);
    continue;
  }
  r.voc = pointOrder(standalone(r.voc));
  if (lettersOf(r.voc) !== lettersOf(r.phrase)) errors.push(`${at}: буквы не те — «${r.voc}»`);
  for (const w of r.voc.split(/[\s־….,;:!?—–]+/).filter(Boolean)) if (!hasVowels(w) && !/^[והבכלמש]?ה׳$/.test(w) && !asWritten(w)) errors.push(`${at}: слово без огласовок — «${w}»`);
  const had = out[r.slug]?.[r.phrase];
  if (had && had !== r.voc) errors.push(`${at}: в уроке два чтения — «${had}» и «${r.voc}» (вписать нужное в ${EXTRA})`);
  (out[r.slug] ??= {})[r.phrase] = r.voc;
}
// everything the cards show is in the file
for (const l of LESSONS) for (const p of cardPhrases(l)) if (!out[l.slug]?.[p.he] && (p.must || !asWritten(p.he))) errors.push(`${l.slug}: нет огласовок — «${p.he}»`);
for (const [slug, m] of Object.entries(extra)) {
  const l = LESSONS.find((x: Lesson) => x.slug === slug);
  if (!l) errors.push(`${EXTRA}: нет урока «${slug}»`);
  else for (const p of Object.keys(m)) if (!rows.some((r) => r.slug === slug && r.phrase === p)) errors.push(`${EXTRA}: «${p}» урока ${slug} нет на карточках`);
}

if (process.argv.includes('--list')) {
  for (const r of rows) console.log([r.slug, r.where, r.phrase, r.voc ?? '—', r.how, r.ref ?? '', r.tr ?? ''].join('\t'));
}
if (errors.length) {
  console.error(`card-nikud: ${errors.length} — исправить или вписать в ${EXTRA}:\n  ${errors.join('\n  ')}`);
  process.exit(1);
}
const sorted = Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b)).map(([s, m]) => [s, Object.fromEntries(Object.entries(m).sort(([a], [b]) => a.localeCompare(b)))]));
const json = JSON.stringify(sorted, null, 1) + '\n';
if (process.argv.includes('--check')) {
  if (readFileSync(OUT, 'utf8') !== json) {
    console.error(`card-nikud: ${OUT} устарел — npx tsx scripts/card-nikud.ts`);
    process.exit(1);
  }
} else if (!process.argv.includes('--list')) writeFileSync(OUT, json);
const n = Object.values(out).reduce((a, m) => a + Object.keys(m).length, 0);
// a verse of a condition changed on the site: shown as typed there, until the edit is moved into the source file
for (const [k, v] of siteEdits) {
  const was = new Set(verseBlocksOf(originalText(k)));
  for (const block of verseBlocksOf(sanitizeHtml(v)))
    if (!was.has(block)) console.warn(`⚠ card-nikud: ${k} — стих условия изменён правкой на сайте («${block}»): показывается как набран; перенести правку в исходник урока и запустить npx tsx scripts/card-nikud.ts`);
}
console.log(`card-nikud: ${n} слов и фраз карточек с огласовками (${Object.keys(out).length} уроков)`);
