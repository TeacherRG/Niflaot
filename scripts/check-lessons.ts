/**
 * Checks every lesson's data and texts:  npm run check
 *  - the coach of every numeric step ends exactly at the step's answer
 *  - every option value (v) equals the real gematria of the option, in the step's method of counting
 *    (src/core/gematriaMethods.ts, docs/GEMATRIA-RULES.md); a notarikon step has exactly one fitting option;
 *    the worked examples of every method come out exactly
 *  - every footnote mark points to one of the riddle's sources, every source has a mark (ru and en)
 *  - every lesson section has a footnote (except the sections listed in the riddle's `noSource`);
 *    a commentary lesson places the commentator's words (`quotes`) — every comment once, in a section citing it
 *  - every source exists in src/sources/sefaria.json; non-Torah sources have a Russian translation;
 *  - every verse of the Tanakh among the sources (Torah, Prophets, Writings) has its vowel points (owner, 22.12.2026:
 *    «все стихи Торы должны быть огласованы»; scripts/vocalize-sources.py); the Names in a lesson's verse — as in the
 *    lessons, the same that `lessonNames` (src/core/names.ts) makes of the Tanakh's own text
 *    every source has a German one (Sefaria's or the project's, src/sources/de.ts);
 *    the project's English (src/sources/en.ts) has as many segments as the original
 *  - every lesson has texts in every language of src/i18n/config.ts
 *  - «Собери смысл»: every riddle and the lesson have a puzzle of 3–6 distinct pieces, the same count in every language;
 *    a `commentary` lesson (separate remarks, e.g. Baal HaTurim) has none
 *  - word cards don't show the answer of a choice or «Собери слово» step
 *  - letter steps: the letters the rule takes make the answer; «Найди букву» points at a real letter
 *  - every step has an estimate: average time 5–600 s and difficulty 1–3
 *  - Memo: 12 pairs, a picture memo/NN.png for each, every gematria (a = b = v) and letter hint (ר״ת, ס״ת, אותיות)
 *    computed from the real words, a source in sefaria.json, distinct word cards; texts in every language,
 *    picture explanations (caption) ≤ 45 characters, a `note` for a number without equal words
 *  - «Карточки» of a «Нифлаот Ребе» lesson: 12 pairs, every verse once (one explanation per verse), the card words
 *    in the verse's Hebrew, the explanation card ≤ 70 characters, a poem of 4–6 lines, texts in every language
 *  - every text edit of src/content/overrides.json (made on the site, #/admin) names an existing text
 *  - «Знаете ли вы?» (#/facts): every Hebrew word of the feed has a translation in the lesson glossary of every language,
 *    and every fact links to its place in the lesson (a riddle or a Memo pair)
 *  - «Гематрия дня» (#/daily): enough words, each with its value, a translation in every language and a place to link to
 *  - the site asks the browser for no permissions: no camera, location, speech recognition (notifications — only
 *    src/core/push.ts, the microphone — only src/core/singing.ts, each after a tap)
 *    (src/ has none of these APIs; the city for Shabbat comes from the time zone)
 *  - texts rendered as HTML (lessons, UI, sources) carry no scripts, event handlers or javascript: links
 *  - English and German follow the house style of chabad.org / de.chabad.org (scripts/style-rules.ts,
 *    docs/TRANSLATION-GUIDE.md): G-d / G-tt, Shabbat / Schabbat, Moshiach / Moschiach, Avraham / Awraham…
 */
import { MAX_PART, narration } from '../src/core/narration';
import { LESSONS, cardsOnly, findLesson } from '../src/lessons';
import { SICHOT } from '../src/sichot';
import { dropouts, MAX_DROPOUTS } from '../src/core/speech';
import { PUBLISHED, entries, staleOverrides } from '../src/content';
import { sanitizeHtml } from '../src/core/sanitize';
import { gematria } from '../src/core/gematria';
import { METHOD_EXAMPLES, exampleValue, gematriaBy, isNotarikon } from '../src/core/gematriaMethods';
import { coachResult } from '../src/core/coach';
import { letterStepError, plainWord, tapStepError } from '../src/core/letterPuzzle';
import { SOURCES, parseQuote } from '../src/sources';
import { hasVowels, lessonNames, readForm } from '../src/core/names';
import { PROJECT_RU } from '../src/sources/ru';
import { PROJECT_DE } from '../src/sources/de';
import { PROJECT_EN } from '../src/sources/en';
import { LOCALES } from '../src/i18n/config';
import { displayNames } from '../src/core/names';
import { collectFacts, factHebrew, sidesOf } from '../src/core/facts';
import { fromStartParam, miniAppLink } from '../src/core/telegram';
import { dailyPool } from '../src/core/daily';
import { dailyEntries, hasDaily } from '../src/core/turimDaily';
import { entryFacts, gemThought } from '../src/core/turimGems';
import type { PuzzleText } from '../src/lessons/types';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import ruUi from '../src/i18n/locales/ru';
import enUi from '../src/i18n/locales/en';
import deUi from '../src/i18n/locales/de';
import { GLOSSARY } from '../src/i18n/glossary';
import { PARSHIOT } from '../src/lessons/parshiot';
import { styleErrors } from './style-rules';
import { MSG_LOCALES, adultsMessageFor, messageFor, parshaMessages } from '../src/core/dailyMessage';

const errors: string[] = [];
const err = (m: string) => errors.push(m);

function checkPuzzle(where: string, all: [string, PuzzleText | undefined][], commentary: boolean) {
  // a commentary lesson (separate remarks, e.g. Baal HaTurim) has nothing to chain: no puzzles at all
  if (commentary) {
    for (const [lang, p] of all) if (p) err(`${where} [${lang}]: a commentary lesson has no «Собери смысл» puzzle`);
    return;
  }
  const counts = new Set<number>();
  for (const [lang, p] of all) {
    if (!p) { err(`${where} [${lang}]: no puzzle («Собери смысл»)`); continue; }
    const n = p.pieces.length;
    counts.add(n);
    if (n < 3 || n > 6) err(`${where} [${lang}]: puzzle has ${n} pieces, 3–6 expected`);
    if (new Set(p.pieces).size !== n) err(`${where} [${lang}]: puzzle pieces repeat`);
    if (!p.q.trim() || !p.meaning.trim()) err(`${where} [${lang}]: puzzle needs the ordering principle (q) and the meaning`);
  }
  if (counts.size > 1) err(`${where}: puzzles have a different number of pieces in different languages`);
}

for (const lesson of LESSONS) {
  if (!Number.isInteger(lesson.age) || lesson.age < 5 || lesson.age > 18)
    err(`${lesson.slug}: age needs the recommended minimum age, 5–18 (shown as «N+», open upward)`);
  for (const [lang, tx] of Object.entries(lesson.texts)) {
    if (tx && !tx.audience?.trim()) err(`${lesson.slug} [${lang}]: audience — who the lesson suits and why`);
  }
  lesson.riddles.forEach((r, ri) => {
    const where = (i?: number) => `${lesson.slug} · riddle ${ri + 1}${i === undefined ? '' : ` · step ${i + 1}`}`;
    r.steps.forEach((s, i) => {
      if (!(s.est.sec >= 5 && s.est.sec <= 600) || ![1, 2, 3].includes(s.est.level))
        err(`${where(i)}: est needs sec 5–600 and level 1–3 (average time and difficulty of the step)`);
      if (s.t === 'num') {
        if (!s.coach) {
          if (!s.count) err(`${where(i)}: numeric step without coach (or mark a counting task with count: true)`);
        }
        else {
          try {
            const res = coachResult(s.coach);
            if (res !== s.a) err(`${where(i)}: coach ends at ${res}, answer is ${s.a}`);
          } catch (e) {
            err(`${where(i)}: ${(e as Error).message}`);
          }
        }
      } else if (s.t === 'lt') {
        const e = letterStepError(s.from, s.take, s.a);
        if (e) err(`${where(i)}: ${e}`);
      } else if (s.t === 'tap') {
        const e = tapStepError(s.word, s.a, s.written);
        if (e) err(`${where(i)}: ${e}`);
      } else {
        s.opts.forEach((o) => {
          if (o.v !== undefined && /[א-ת]/.test(o.h) && !/[+:×−]/.test(o.h)) {
            const g = gematriaBy(s.method ?? 'standard', o.h);
            if (g !== o.v) err(`${where(i)}: option ${o.h} has v=${o.v}, gematria${s.method ? ` (${s.method})` : ''} is ${g}`);
          }
        });
        if (s.notarikon) {
          const fit = s.opts.map((o, k) => (isNotarikon(s.notarikon!, o.h) ? k : -1)).filter((k) => k >= 0);
          if (fit.length !== 1 || fit[0] !== s.c)
            err(`${where(i)}: notarikon ${s.notarikon} — exactly the right option must begin with its letters (now: ${fit.map((k) => s.opts[k].h).join(', ') || 'none'})`);
        }
      }
    });
    for (const id of r.sources ?? []) {
      const src = SOURCES[id];
      if (!src) err(`${where()}: source ${id} missing in sefaria.json — run scripts/fetch-sources.py`);
      else if (!src.ru && !PROJECT_RU[id]) err(`${where()}: source ${id} has no Russian translation (src/sources/ru.ts)`);
      else if (!src.ru && PROJECT_RU[id].length !== src.he.length)
        err(`${where()}: ${id} — ${PROJECT_RU[id].length} Russian segments for ${src.he.length} original ones`);
      if (src && !src.de && !PROJECT_DE[id]) err(`${where()}: source ${id} has no German translation (src/sources/de.ts)`);
      else if (src && src.de && src.de.length !== src.he.length) err(`${where()}: ${id} — ${src.de.length} German segments for ${src.he.length} original ones`);
      else if (src && !src.de && PROJECT_DE[id].length !== src.he.length)
        err(`${where()}: ${id} — ${PROJECT_DE[id].length} German segments for ${src.he.length} original ones`);
      if (src && PROJECT_EN[id] && PROJECT_EN[id].length !== src.he.length)
        err(`${where()}: ${id} — ${PROJECT_EN[id].length} English segments for ${src.he.length} original ones`);
    }
    r.steps.forEach((s, i) => {
      if (s.t === 'ch' && r.words.includes(s.opts[s.c].h)) err(`${where(i)}: the answer ${s.opts[s.c].h} is shown on a word card`);
      if (s.t === 'lt' && r.words.some((w) => plainWord(w) === plainWord(s.a))) err(`${where(i)}: the answer ${s.a} is shown on a word card`);
    });
    checkPuzzle(where(), Object.entries(lesson.texts).map(([l, tx]) => [l, tx!.riddles[ri].puzzle]), lesson.kind === 'commentary');
    // every lesson section rests on a source: a footnote in every language, unless it is marked as citing none
    for (const [lang, text] of Object.entries(lesson.texts))
      text!.riddles[ri].lessons.forEach((sec, k) => {
        const has = /<sup data-src="[^"]+"><\/sup>/.test(sec.b);
        if (!has && !r.noSource?.includes(k)) err(`${where()} [${lang}]: section «${sec.h}» has no footnote — add its source (or list it in noSource)`);
        if (has && r.noSource?.includes(k)) err(`${where()} [${lang}]: section «${sec.h}» is in noSource but has a footnote`);
      });
    // «Читать» of a commentary lesson: the commentator's words, every comment quoted once, in a section that cites it
    if (lesson.kind === 'commentary') {
      const commentary = (r.sources ?? []).filter((id) => SOURCES[id]?.kind.en === 'Commentary');
      const n = Object.values(lesson.texts)[0]!.riddles[ri].lessons.length;
      if (!r.quotes) err(`${where()}: quotes — the commentator's words for every lesson section («Читать»)`);
      else {
        if (r.quotes.length !== n) err(`${where()}: quotes has ${r.quotes.length} entries for ${n} lesson sections`);
        const done = new Map<string, number>();
        r.quotes.forEach((qs, k) =>
          qs.forEach((q) => {
            const { id, segs } = parseQuote(q);
            const src = SOURCES[id];
            if (!commentary.includes(id)) return err(`${where()}: quote ${q} — not a commentary source of the riddle`);
            for (const i of segs ?? src.he.map((_, j) => j)) {
              if (i < 0 || i >= src.he.length) err(`${where()}: quote ${q} — ${id} has ${src.he.length} comments`);
              const key = `${id}:${i}`;
              done.set(key, (done.get(key) ?? 0) + 1);
            }
            for (const [lang, text] of Object.entries(lesson.texts))
              if (!text!.riddles[ri].lessons[k]?.b.includes(`data-src="${id}"`))
                err(`${where()} [${lang}]: section ${k + 1} quotes ${id} but has no footnote to it`);
          }),
        );
        for (const id of commentary)
          SOURCES[id]?.he.forEach((_, i) => {
            const c = done.get(`${id}:${i}`) ?? 0;
            if (c !== 1) err(`${where()}: comment ${i + 1} of ${id} is quoted ${c} times in «Читать», once expected`);
          });
      }
    }
    for (const [lang, text] of Object.entries(lesson.texts)) {
      const rt = text!.riddles[ri];
      // the solution text (reveal) is shown only in «Нифлаот Ребе»; elsewhere a footnote there would be invisible
      const html = [rt.cond, ...(lesson.kind === 'sicha' ? [rt.reveal.p] : []), ...rt.lessons.map((l) => l.b)].join('\n');
      const marks = new Set([...html.matchAll(/<sup data-src="([^"]+)"><\/sup>/g)].map((m) => m[1]));
      for (const id of marks) if (!(r.sources ?? []).includes(id)) err(`${where()} [${lang}]: footnote ${id} is not in the riddle's sources`);
      for (const id of r.sources ?? []) if (!marks.has(id)) err(`${where()} [${lang}]: source ${id} has no footnote in the text`);
    }
  });
}

// the ways of counting (docs/GEMATRIA-RULES.md): every worked example comes out exactly
for (const e of METHOD_EXAMPLES) {
  const v = exampleValue(e);
  if (v !== e.v) err(`gematria methods: ${e.method} of ${e.word} is ${v}, not ${e.v}`);
  if (e.eq && gematria(e.eq) !== e.v) err(`gematria methods: ${e.eq} is ${gematria(e.eq)}, not ${e.v}`);
}

for (const lesson of LESSONS)
  for (const l of Object.keys(LOCALES)) if (!(l in lesson.texts)) err(`${lesson.slug}: no texts in ${l} (src/lessons/<lesson>/i18n/${l}.ts)`);

// a player who doesn't know the letters sees how every word card is read (src/core/hebrewLevel.ts)
for (const lesson of LESSONS.filter((l) => l.kind !== 'sicha'))
  for (const w of new Set(lesson.riddles.flatMap((r) => r.words)))
    for (const [lang, tx] of Object.entries(lesson.texts))
      if (!tx?.translit?.[w]?.trim()) err(`${lesson.slug} [${lang}]: word card «${w}» has no transliteration (translit)`);

for (const lesson of LESSONS)
  // a cards-only lesson (no investigation yet) has no path to assemble
  checkPuzzle(`${lesson.slug} · final`, Object.entries(lesson.texts).map(([l, tx]) => [l, tx!.puzzle]), lesson.kind === 'commentary' || cardsOnly(lesson));

// Illustrations (art/hero.webp, art/riddle-N.webp): every picture belongs to the lesson and has its alt text in every language
for (const lesson of LESSONS) {
  const dir = readdirSync('src/lessons').find((d) => d.endsWith(`-${lesson.slug}`));
  const artDir = `src/lessons/${dir}/art`;
  if (!existsSync(artDir)) continue;
  for (const f of readdirSync(artDir)) {
    const m = /^(?:hero|riddle-(\d+))\.webp$/.exec(f);
    if (!m) {
      err(`${lesson.slug} · art/${f}: only hero.webp and riddle-N.webp`);
      continue;
    }
    const ri = m[1] ? Number(m[1]) - 1 : -1;
    if (ri >= lesson.riddles.length) err(`${lesson.slug} · art/${f}: the lesson has no riddle ${ri + 1}`);
    for (const [lang, tx] of Object.entries(lesson.texts)) {
      const alt = ri < 0 ? tx?.hero.art : tx?.riddles[ri]?.art;
      if (!alt?.trim()) err(`${lesson.slug} · art/${f} [${lang}]: no alt text (${ri < 0 ? 'hero.art' : `riddles[${ri}].art`})`);
    }
  }
}

// Memo: every number and letter hint is computed, every pair has its picture
for (const lesson of LESSONS) {
  const m = lesson.memo;
  if (!m) continue;
  const where = (k: number) => `${lesson.slug} · memo ${k + 1}`;
  if (m.items.length !== 12) err(`${lesson.slug} · memo: ${m.items.length} pairs, 12 expected`);
  const dir = readdirSync('src/lessons').find((d) => d.endsWith(`-${lesson.slug}`));
  m.items.forEach((it, k) => {
    const pic = `src/lessons/${dir}/memo/${String(k + 1).padStart(2, '0')}.png`;
    if (!existsSync(pic)) err(`${where(k)}: no picture ${pic}`);
    for (const g of it.gematria ?? []) {
      if (gematria(g.a) !== g.v) err(`${where(k)}: ${g.a} = ${gematria(g.a)}, not ${g.v}`);
      if (g.b && gematria(g.b) !== g.v) err(`${where(k)}: ${g.b} = ${gematria(g.b)}, not ${g.v}`);
    }
    for (const l of it.letters ?? []) {
      const e = letterStepError(l.from, l.take, l.word);
      if (e) err(`${where(k)}: ${l.kind} ${l.from} → ${l.word}: ${e}`);
    }
    if (!SOURCES[it.source]) err(`${where(k)}: source ${it.source} is not in sefaria.json`);
    if (![it.verse, it.quote].every((x) => x.trim())) err(`${where(k)}: empty Hebrew words or quote`);
    for (const [lang, tx] of Object.entries(lesson.texts)) {
      const mt = tx?.memo?.items[k];
      if (!mt) continue;
      if (![mt.title, mt.caption, mt.verse, mt.quote, mt.explain, mt.moral].every((x) => x.trim())) err(`${where(k)} [${lang}]: empty text`);
      if (mt.caption.length > 45) err(`${where(k)} [${lang}]: the picture explanation (caption) is longer than 45 characters`);
      if (it.gematria?.some((g) => !g.b) && !mt.note?.trim()) err(`${where(k)} [${lang}]: a number without equal words needs \`note\` — what it stands for`);
    }
  });
  for (const [lang, tx] of Object.entries(lesson.texts)) {
    if (!tx?.memo) err(`${lesson.slug} · memo [${lang}]: no texts (memo in i18n/${lang}.ts)`);
    else if (tx.memo.items.length !== m.items.length) err(`${lesson.slug} · memo [${lang}]: ${tx.memo.items.length} texts for ${m.items.length} pairs`);
  }
  if (new Set(m.items.map((it) => it.verse)).size !== m.items.length) err(`${lesson.slug} · memo: two word cards are the same`);
}

// «Карточки» of a «Нифлаот Ребе» lesson: 12 verses, each once, each in its Sefaria verse; texts in every language
for (const lesson of LESSONS) {
  const c = lesson.cards;
  if (!c) continue;
  const where = (k: number) => `${lesson.slug} · cards ${k + 1}`;
  if (c.items.length !== 12) err(`${lesson.slug} · cards: ${c.items.length} pairs, 12 expected`);
  // the verse has vowel points and a maqaf between words, the card has neither: letters only, a maqaf is a space
  const plain = (x: string) => x.replace(/\u05BE/g, ' ').replace(/[\u0591-\u05C7]/g, '').replace(/[^א-ת׳ ]+/g, ' ').replace(/\s+/g, ' ').trim();
  c.items.forEach((it, k) => {
    const src = SOURCES[it.source];
    if (!src) err(`${where(k)}: source ${it.source} is not in sefaria.json`);
    else if (!plain(src.he.join(' ')).includes(plain(displayNames(it.verse)))) err(`${where(k)}: «${it.verse}» is not in ${src.ref}`);
    // Likkutei Sichot: volume (and the talk or pages, when known); Torat Menachem: year and volume with pages — or the date
    const lsOk = !!it.ls && it.ls.vol > 0;
    const tmOk = !!it.tm && it.tm.year > 5700 && ((!!it.tm.vol && !!it.tm.pages?.trim()) || /^[א-ת׳"״ ]+$/.test(it.tm.day ?? ''));
    if (lsOk === tmOk) err(`${where(k)}: where the talk is — Likkutei Sichos (volume and talk or pages) or Torat Menachem, one of them`);
    for (const [lang, tx] of Object.entries(lesson.texts)) {
      const ct = tx?.cards?.items[k];
      if (!ct) continue;
      if (![ct.title, ct.verse, ct.card, ct.explain, ct.horaah].every((x) => x.trim())) err(`${where(k)} [${lang}]: empty text`);
      if (!(ct.poem?.length >= 4 && ct.poem.length <= 6) || ct.poem.some((x) => !x.trim() || /[<>]/.test(x)))
        err(`${where(k)} [${lang}]: the poem («Запомнить в стихах») needs 4–6 non-empty plain lines`);
      if (ct.card.length > 70) err(`${where(k)} [${lang}]: the explanation card is longer than 70 characters (${ct.card.length})`);
    }
  });
  // one explanation per verse: every verse (or, in a long verse, every phrase of it) once
  if (new Set(c.items.map((it) => `${it.source}|${it.verse}`)).size !== c.items.length) err(`${lesson.slug} · cards: a verse has two explanations — keep one`);
  for (const [lang, tx] of Object.entries(lesson.texts)) {
    if (!tx?.cards) err(`${lesson.slug} · cards [${lang}]: no texts (cards in i18n/${lang}.ts)`);
    else if (tx.cards.items.length !== c.items.length) err(`${lesson.slug} · cards [${lang}]: ${tx.cards.items.length} texts for ${c.items.length} pairs`);
  }
}

// «на каждый день» (src/core/turimDaily.ts): 12 items — two a day, Sunday to Friday; a Torah verse and the commentator's words,
// translated into every language; the texts in every language; every «слово = число» in them is computed
for (const lesson of LESSONS) {
  const d = lesson.daily;
  if (!d) continue;
  const where = (k: number) => `${lesson.slug} · daily ${k + 1}`;
  if (d.length !== 12) err(`${lesson.slug} · daily: ${d.length} items, 12 expected (two a day, Sunday to Friday)`);
  if (new Date(`${PARSHIOT[lesson.parsha].shabbat}T12:00:00Z`).getUTCDay() !== 6) err(`${lesson.slug} · daily: the portion's Shabbat is not a Saturday`);
  d.forEach((it, k) => {
    const v = SOURCES[it.verse];
    if (!v) err(`${where(k)}: verse ${it.verse} is not in sefaria.json`);
    else if (v.kind.en !== 'Torah') err(`${where(k)}: ${it.verse} is not a Torah verse`);
    // a talk of the Rebbe: Rashi's words only where the talk is about them
    if (!it.quotes.length && lesson.kind !== 'sicha') err(`${where(k)}: no commentary`);
    for (const q of it.quotes) {
      const { id, segs } = parseQuote(q);
      const src = SOURCES[id];
      if (!src) { err(`${where(k)}: ${id} is not in sefaria.json`); continue; }
      if (src.kind.en !== 'Commentary') err(`${where(k)}: ${id} is not a commentary`);
      if (segs?.some((i) => i >= src.he.length)) err(`${where(k)}: ${q} — ${id} has ${src.he.length} comments`);
      if (!src.ru && !PROJECT_RU[id]) err(`${where(k)}: ${id} has no Russian translation (src/sources/ru.ts)`);
      if (!src.de && !PROJECT_DE[id]) err(`${where(k)}: ${id} has no German translation (src/sources/de.ts)`);
      if (!src.en.some((x) => x.trim()) && !PROJECT_EN[id]) err(`${where(k)}: ${id} has no English translation (src/sources/en.ts)`);
    }
  });
  for (const [lang, tx] of Object.entries(lesson.texts)) {
    const items = tx?.daily?.items;
    if (!tx?.daily?.intro?.trim() || !items) { err(`${lesson.slug} · daily [${lang}]: no texts (daily in i18n/${lang}.ts)`); continue; }
    if (items.length !== d.length) err(`${lesson.slug} · daily [${lang}]: ${items.length} texts for ${d.length} items`);
    items.forEach((x, k) => {
      if (!x.h.trim() || !x.b.trim()) err(`${where(k)} [${lang}]: empty text`);
      // «<span class="he">W</span> = 5 + 6 = 11 = <span class="he">V</span>»: every word equals the result
      for (const m of x.b.matchAll(/<span class="he">([^<]+)<\/span> = ((?:\d+ [+−] )*\d+)((?: = \d+)?)((?: = <span class="he">[^<]+<\/span>)*)/g)) {
        const terms = m[2].split(' ');
        let sum = Number(terms[0]);
        for (let i = 1; i < terms.length; i += 2) sum += (terms[i] === '+' ? 1 : -1) * Number(terms[i + 1]);
        const res = m[3] ? Number(m[3].slice(3)) : sum;
        if (sum !== res) err(`${where(k)} [${lang}]: ${m[2]} is ${sum}, not ${res}`);
        const words = [m[1], ...[...m[4].matchAll(/<span class="he">([^<]+)<\/span>/g)].map((w) => w[1])];
        for (const w of words) if (gematria(w) !== res) err(`${where(k)} [${lang}]: ${w} = ${gematria(w)}, not ${res}`);
      }
    });
  }
}

// every lesson read day by day: 12 comments, each with its Torah verse in sefaria.json, in the order of the verses
for (const lesson of LESSONS) {
  const es = dailyEntries(lesson);
  if (lesson.kind === 'commentary' && lesson.memo && !hasDaily(lesson)) err(`${lesson.slug} · day by day: ${es.length} comments, 12 expected`);
  es.forEach((e, k) => {
    if (!SOURCES[e.verse]) err(`${lesson.slug} · day by day ${k + 1}: verse ${e.verse} is not in sefaria.json — run scripts/fetch-sources.py`);
    else if (!SOURCES[e.verse].ref.endsWith(` ${e.ref}`) && !SOURCES[e.verse].ref.includes(` ${e.ref}-`)) err(`${lesson.slug} · day by day ${k + 1}: ${e.verse} is ${SOURCES[e.verse].ref}, not ${e.ref}`);
  });
}

// «Беседы Ребе по дням» and «Карточки» — one set of talks (owner, 16.11.2026): a Rebbe lesson read day by day has cards
// of the same talks — the same number, in the same order, each pair on the verse of its day
for (const lesson of LESSONS) {
  if (lesson.series !== 'rebbe' || !lesson.daily) continue;
  const c = lesson.cards?.items;
  if (!c) { err(`${lesson.slug}: talks day by day without «Карточки» — make the cards from the same talks (cards.ts)`); continue; }
  if (c.length !== lesson.daily.length) err(`${lesson.slug}: ${lesson.daily.length} talks day by day, ${c.length} cards — the same talks expected`);
  lesson.daily.forEach((d, k) => {
    if (c[k] && c[k].source !== d.verse) err(`${lesson.slug} · card ${k + 1}: verse ${c[k].source}, but the talk of the day is on ${d.verse}`);
  });
}

// a «Нифлаот Ребе» talk has no gematria calculator and no word cards to count
for (const lesson of LESSONS) {
  if (lesson.series === 'rebbe' && lesson.kind !== 'sicha') err(`${lesson.slug}: a «Нифлаот Ребе» lesson is kind: 'sicha'`);
  if (lesson.kind === 'sicha' && lesson.riddles.some((r) => r.words.length)) err(`${lesson.slug}: a talk of the Rebbe has no gematria word cards`);
}

// HTML strings go to dangerouslySetInnerHTML: allow inline markup only
const UNSAFE = /<\s*(script|iframe|object|embed|style|form|link|meta|base)\b|\son[a-z]+\s*=|(href|src)\s*=\s*["']?\s*(javascript|data|vbscript):/i;
function checkHtml(where: string, v: unknown): void {
  if (typeof v === 'string') {
    if (UNSAFE.test(v)) err(`${where}: unsafe HTML (script, event handler or javascript: link)`);
  } else if (Array.isArray(v)) v.forEach((x, i) => checkHtml(`${where}[${i}]`, x));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) checkHtml(`${where}.${k}`, x);
}
for (const lesson of LESSONS) checkHtml(lesson.slug, lesson.texts);
for (const lesson of LESSONS) checkHtml(`${lesson.slug}.memo`, lesson.memo);
for (const lesson of LESSONS) checkHtml(`${lesson.slug}.cards`, lesson.cards);
checkHtml('ui.ru', ruUi);
checkHtml('ui.en', enUi);
checkHtml('ui.de', deUi);

// an edit made on the site (`#/admin`, overrides.json) goes through the allowlist sanitizer (src/core/sanitize.ts):
// it must keep every text of the source files as it is (else editing a text would break its markup),
// and the published edits must have nothing it would take out
function checkSanitizer(where: string, v: unknown): void {
  if (typeof v === 'string') {
    if (sanitizeHtml(v) !== v) err(`${where}: markup the editor's sanitizer would drop — add the tag/attribute to src/core/sanitize.ts or change the text`);
  } else if (Array.isArray(v)) v.forEach((x, i) => checkSanitizer(`${where}[${i}]`, x));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) checkSanitizer(`${where}.${k}`, x);
}
for (const lesson of LESSONS) checkSanitizer(lesson.slug, lesson.texts);
checkSanitizer('ui', { ru: ruUi, en: enUi, de: deUi });
for (const [k, v] of entries(PUBLISHED)) if (sanitizeHtml(v) !== v) err(`src/content/overrides.json: ${k} — unsafe or unknown markup (it is dropped on the site)`);
checkHtml('sources', SOURCES);

// the verses of the Tanakh — always with vowel points: a line is a verse, every word of it has a point (the Name written
// ה׳ has none; a written word — ктив — stands without them before the read one in brackets: «שילה [שִׁילוֹ]»)
{
  const verseOf = new Map<string, string>(); // 'Genesis 1:4' → the verse as the Tanakh has it (`torah-*`, «по дням»)
  for (const [id, src] of Object.entries(SOURCES)) {
    if (!['Torah', 'Prophets', 'Writings'].includes(src.kind.en)) continue;
    const at = /^(.+ \d+):(\d+)(?:-(\d+))?$/.exec(src.ref);
    src.he.forEach((he, i) => {
      const words = he.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean);
      const bare = words.filter((w, k) => /[א-ת]/.test(w.replace('ה׳', '')) && !hasVowels(w) && !(words[k + 1] ?? '').startsWith('['));
      if (bare.length) err(`sources: ${id} (${src.ref}), строка ${i + 1} — стих без огласовок: ${bare.slice(0, 4).join(' ')}… — python3 scripts/vocalize-sources.py`);
      if (id.startsWith('torah-') && at && src.he.length === Number(at[3] ?? at[2]) - Number(at[2]) + 1) verseOf.set(`${at[1]}:${Number(at[2]) + i}`, he);
    });
  }
  // the same verse in a lesson's source and as the Tanakh has it: the lesson's Names are what `lessonNames` makes
  for (const [id, src] of Object.entries(SOURCES)) {
    const at = id.startsWith('torah-') ? null : /^(.+ \d+):(\d+)(?:-(\d+))?$/.exec(src.ref);
    if (!at || src.kind.en !== 'Torah' || src.he.length !== Number(at[3] ?? at[2]) - Number(at[2]) + 1) continue;
    src.he.forEach((he, i) => {
      const same = verseOf.get(`${at[1]}:${Number(at[2]) + i}`);
      if (same && lessonNames(readForm(same)) !== readForm(he)) err(`sources: ${id}, строка ${i + 1} — стих не тот же, что в ${at[1]}:${Number(at[2]) + i} «по дням» (Имена — как в уроках): ${he}`);
    });
  }
}
checkHtml('sources.ru', PROJECT_RU);
checkHtml('sources.de', PROJECT_DE);
checkHtml('sources.en', PROJECT_EN);

// English and German: the words and spellings of chabad.org / de.chabad.org (docs/TRANSLATION-GUIDE.md)
function checkStyle(lang: 'en' | 'de', where: string, v: unknown): void {
  if (typeof v === 'string') for (const e of styleErrors(lang, v)) err(`${where}: ${e}`);
  else if (Array.isArray(v)) v.forEach((x, i) => checkStyle(lang, `${where}[${i}]`, x));
  else if (v && typeof v === 'function') checkStyle(lang, where, String(v));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) checkStyle(lang, `${where}.${k}`, x);
}
for (const lang of ['en', 'de'] as const) {
  for (const lesson of LESSONS) checkStyle(lang, `${lesson.slug} (${lang})`, lesson.texts[lang]);
  checkStyle(lang, `ui.${lang}`, lang === 'en' ? enUi : deUi);
  checkStyle(lang, `glossary.${lang}`, GLOSSARY[lang]);
  // src/core/partners.ts imports the logo images, so its texts are read from the file
  const partners = readFileSync('src/core/partners.ts', 'utf8').matchAll(new RegExp(`^\\s*${lang}: (.+)$`, 'gm'));
  checkStyle(lang, `src/core/partners.ts (${lang})`, [...partners].map((m) => m[1]));
  checkStyle(lang, `parshiot (${lang})`, Object.values(PARSHIOT).map((p) => (p.name as Record<string, string>)[lang]));
  checkStyle(lang, `sources.${lang}`, lang === 'en' ? PROJECT_EN : PROJECT_DE);
}

// text edits made on the site must still name a text of the source files
for (const k of staleOverrides) err(`src/content/overrides.json: ${k} — no such text (the source changed); remove the edit`);

// «Знаете ли вы?»: the feed shows no explanations, so every Hebrew word in it carries its translation
const facts = collectFacts(LESSONS);
// «Сиха недели» links to its lesson by the slug (rebbe-shemot), not by the folder (28-rebbe-shemot)
for (const s of SICHOT) if (s.lesson && !findLesson(s.lesson)) err(`sicha ${s.id}: no lesson «${s.lesson}» — the slug, without the folder's number`);
if (!facts.length) err('facts: the feed «Знаете ли вы?» is empty');
if (new Set(facts.map((f) => f.id)).size !== facts.length) err('facts: two facts have the same id (links #/facts/<id>)');
// the Mini App button under «Загадка недели» (scripts/telegram-post.ts): the fact's route fits Telegram's startapp
for (const f of facts)
  for (const loc of Object.keys(LOCALES)) {
    try {
      const p = new URL(miniAppLink('bot/app', `facts/${f.id}`, loc)).searchParams.get('startapp');
      if (fromStartParam(p)?.route !== `facts/${f.id}`) err(`facts: ${f.id} — the Telegram start parameter does not lead back to the fact`);
    } catch (e) {
      err(`facts: ${f.id} — ${(e as Error).message}`);
    }
  }
// every side of an equality card counts to the number it shows («с колелем» — one more)
for (const f of facts)
  if (f.kind === 'eq')
    for (const x of sidesOf(f)) if (x.sum + x.kolel !== f.v) err(`${f.lesson.slug}: facts — «${x.he}» = ${x.sum}${x.kolel ? ` + ${x.kolel}` : ''}, the card says ${f.v}`);
for (const f of facts) if (f.ri === undefined && f.mi === undefined) err(`${f.lesson.slug}: facts — «${f.kind === 'eq' ? f.q : f.from}» has no place in the lesson to link to`);
for (const f of facts)
  for (const loc of Object.keys(LOCALES) as (keyof typeof LOCALES)[]) {
    const g = f.lesson.texts[loc]?.glossary ?? {};
    for (const h of factHebrew(f)) if (!g[h]) err(`${f.lesson.slug}: facts — «${h}» has no translation in glossary (${loc})`);
  }

const daily = dailyPool(LESSONS);
if (daily.length < 30) err(`daily: only ${daily.length} words for «Гематрия дня» — a month at least`);
for (const w of daily) {
  if (gematria(w.he) !== w.v) err(`daily: «${w.he}» = ${gematria(w.he)}, not ${w.v}`);
  if (w.ri === undefined && w.mi === undefined) err(`daily: «${w.he}» has no place in its lesson to link to`);
  for (const loc of Object.keys(LOCALES) as (keyof typeof LOCALES)[])
    if (!w.lesson.texts[loc]?.glossary[w.he]) err(`daily: «${w.he}» has no translation in glossary (${loc})`);
}

// «Сообщение дня» (src/core/dailyMessage.ts): every portion with lessons has a message for each of the six days of its
// week, none repeats in a week, every language has a text and a link to a page of the site
for (const p of new Set(LESSONS.map((l) => l.parsha))) {
  const pool = parshaMessages(p);
  if (pool.length < 6) err(`daily message: portion ${p} has ${pool.length} messages, a week needs 6`);
  if (new Set(pool.map((m) => m.id)).size !== pool.length) err(`daily message: portion ${p} has repeated messages`);
  for (const m of pool)
    for (const loc of MSG_LOCALES) {
      const x = m.text[loc];
      if (!x.title || !x.body || !x.route) err(`daily message ${m.id}: empty text (${loc})`);
      if (/[<>]/.test(x.body)) err(`daily message ${m.id}: markup in the text (${loc})`);
    }
}
{
  const today = new Date().toISOString().slice(0, 10);
  const week = new Map<string, Set<string>>();
  for (let i = 0; i < 120; i++) {
    const date = new Date(Date.parse(`${today}T00:00:00Z`) + i * 864e5);
    const m = messageFor(date.toISOString().slice(0, 10));
    if (date.getUTCDay() === 6) {
      if (m) err(`daily message on Shabbat ${date.toISOString().slice(0, 10)}`);
      continue;
    }
    if (!m) {
      err(`no daily message for ${date.toISOString().slice(0, 10)}`);
      continue;
    }
    const sunday = new Date(date.getTime() - date.getUTCDay() * 864e5).toISOString().slice(0, 10);
    const seen = week.get(sunday) ?? new Set<string>();
    if (seen.has(m.id)) err(`daily message «${m.id}» repeats in the week of ${sunday}`);
    seen.add(m.id);
    week.set(sunday, seen);
  }
}

// the adults' message: every weekday of the cycle — the passage of the day (or «repeat yesterday's»), all languages
{
  const today = new Date().toISOString().slice(0, 10);
  for (let i = 0; i < 120; i++) {
    const date = new Date(Date.parse(`${today}T00:00:00Z`) + i * 864e5).toISOString().slice(0, 10);
    const m = adultsMessageFor(date, () => 7);
    if (new Date(`${date}T00:00:00Z`).getUTCDay() === 6) {
      if (m) err(`adults' daily message on Shabbat ${date}`);
      continue;
    }
    if (!m) {
      if (date >= '2026-10-11' && date <= '2029-09-30') err(`no adults' daily message for ${date}`);
      continue;
    }
    for (const loc of MSG_LOCALES) {
      const x = m.text[loc];
      if (!x.title || !x.body || !x.route || /[{}<>]/.test(x.body)) err(`adults' daily message ${m.id}: bad text (${loc}): ${x.body}`);
    }
  }
}

// no browser permission prompts: the site must work for anyone without asking for the camera, location…
// Two exceptions, each in its own module and only after a tap: the daily reminder — Notification.requestPermission()
// in src/core/push.ts («Включить напоминание»), and the microphone — getUserMedia() in src/core/singing.ts
// («Петь в микрофон» in the karaoke of a niggun; the sound stays on the device). The screen wake lock asks nothing
// (the browser grants it to a visible page) — only in src/core/keepAwake.ts, while a text plays by itself.
const PERMISSION_OK: Record<string, RegExp> = {
  'core/push.ts': /^requestPermission$/,
  'core/singing.ts': /^getUserMedia$/,
  'core/keepAwake.ts': /^wakeLock$/,
  // the compass of «Часы» (Jerusalem, the Moon): Android asks nothing; iPhone Safari — only after «Включить компас»
  'core/compass.ts': /^(DeviceOrientationEvent|requestPermission)$/,
};
const PERMISSION_APIS =
  /\b(getUserMedia|getDisplayMedia|enumerateDevices|geolocation|getCurrentPosition|watchPosition|SpeechRecognition|requestPermission|requestMIDIAccess|DeviceOrientationEvent|DeviceMotionEvent|wakeLock|bluetooth|navigator\.usb|navigator\.serial|navigator\.hid)\b/;
for (const f of readdirSync('src', { recursive: true }) as string[]) {
  if (!/\.(ts|tsx)$/.test(f)) continue;
  const allowed = PERMISSION_OK[f.replace(/\\/g, '/')];
  readFileSync(`src/${f}`, 'utf8')
    .split('\n')
    .forEach((line, i) => {
      // comments may name the API (e.g. «no geolocation prompt»)
      const code = line.replace(/\/\/.*$/, '').replace(/^\s*\*.*$/, '').replace(/\/\*.*?\*\//g, '');
      const m = code.match(PERMISSION_APIS);
      if (m && !allowed?.test(m[1])) err(`src/${f}:${i + 1}: «${m[1]}» asks the browser for a permission — the site asks for none`);
    });
}

// «Слушать» (src/core/narration.ts): every lesson in every language has a text to read aloud, in parts the worker
// accepts (assistant/src/tts.ts, ≤ 4000), plain text — no tags, no Names written with a dash (they'd be read letter by letter)
for (const l of LESSONS)
  for (const lang of ['ru', 'en', 'de'] as const) {
    if (!l.texts[lang]) continue;
    const n = narration(l, lang, { chapter: (k, total) => `${k}/${total}`, reflection: 'r', practice: 'p' }, (t) => t);
    if (!n?.parts.length) err(`${l.slug} (${lang}): no text to listen to`);
    for (const p of n?.parts ?? []) {
      if (p.text.length > MAX_PART) err(`${l.slug} (${lang}): a part to listen to is longer than ${MAX_PART}: «${p.text.slice(0, 60)}…»`);
      const bad = p.text.match(/<[^>]+>|&[a-z]+;|[א-ת]-[א-ת]|[A-ZБГ]-[a-zа-я]+|ה׳/);
      if (bad) err(`${l.slug} (${lang}): the text to listen to has «${bad[0]}» — say it in words (spoken() in src/core/narration.ts)`);
    }
  }

// dropouts of Gemini TTS (src/core/speech.ts): a voice with pauses of quiet noise is clean, holes of exact zero — broken;
// the silence before and after the voice and the 0.8 s pause of the podcast are not holes
{
  const rate = 24000;
  const voice = (sec: number, holes: number[]) => {
    const pcm = new Int16Array(Math.round(sec * rate));
    for (let i = 0; i < pcm.length; i++) pcm[i] = Math.round(Math.sin(i / 7) * 3000 * (Math.floor(i / rate) % 3 === 2 ? 0.003 : 1));
    for (const at of holes) pcm.fill(0, Math.round(at * rate), Math.round((at + 0.1) * rate));
    pcm.fill(0, 0, rate / 2);
    pcm.fill(0, pcm.length - rate / 2);
    return pcm;
  };
  if (dropouts(voice(20, []), rate) !== 0) err('dropouts(): a clean voice has holes');
  if (dropouts(voice(20, [3.2, 4.4, 6.1, 7.7, 9.3, 10.1, 12.6]), rate) !== 7) err('dropouts(): 7 holes are not counted');
  const gap = voice(20, []);
  gap.fill(0, 9 * rate, 9.8 * rate);
  if (dropouts(gap, rate) !== 0) err('dropouts(): a long pause is taken for a hole');
  if (MAX_DROPOUTS < 2) err('MAX_DROPOUTS: a clean recording has up to 2 holes');
}

// маячки гематрий в «Бааль ґа-Турим по дням» (src/core/turimGems.ts): у каждой гематрии дня — мысль на всех языках
let gemCount = 0;
for (const l of LESSONS.filter(hasDaily)) {
  const he = (e: ReturnType<typeof dailyEntries>[number]) => [SOURCES[e.verse]?.he.join(' ') ?? '', ...(e.quotes ?? []).flatMap((q) => SOURCES[parseQuote(q).id]?.he ?? [])];
  for (const f of entryFacts(l, dailyEntries(l), he).flat()) {
    gemCount++;
    for (const loc of Object.keys(LOCALES) as (keyof typeof LOCALES)[]) if (!gemThought(f, l.texts[loc])) err(`${l.slug}: у гематрии ${f.q} = ${f.v} нет мысли (${loc}) — «Чему это учит?» пары Memo или вывод загадки`);
  }
}

if (errors.length) {
  console.error(errors.map((e) => '✗ ' + e).join('\n'));
  process.exit(1);
}
console.log(`✓ ${LESSONS.length} lessons checked: coaches, option values, footnotes, sources, puzzles, memo, ${facts.length} facts, ${daily.length} daily words, ${gemCount} gematria beacons with a thought, safe HTML, no permission prompts, daily messages, texts to listen to, en/de style`);
