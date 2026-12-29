/**
 * «Маамар — глава в день» (src/maamarim, src/core/maamar.ts, scripts/fetch-maamar.py): every day of every maamar has its text;
 * the Hebrew is Hebrew, the project's introduction is there in ru / en / de with the same parts; the slides of a day (if any)
 * have their images, a title and a text, point inside the day's parts and leave no part without a slide.
 * A maamar with a translation (`tr` in src/maamarim; public/maamarim/<id>/tr/<lang>/<NN>.json): every day of Hebrew text has
 * one, part for part; plain text, the Names as the site writes them, no Hebrew but a combination of letters, a length that fits
 * its part; no translation file without a day.
 * `maamarAhead()` — which days have no slides yet (ahead.ts).
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { MAAMARIM, dayFile, maamarTr, type MaamarLang } from '../src/maamarim';
import { firstOpen, pickText, slidesDir, slidesFile } from '../src/core/maamar';
import { hasVowels } from '../src/core/names';
import type { Slide } from '../src/core/rambam';
import { styleErrors } from './style-rules';

type Section = { n: number; letter: string; title?: string; paras: string[] };
type Raw = { id: string; where: string; src: 'intro' | 'ryz' | 'rebbe'; sections?: Section[]; i18n?: Partial<Record<MaamarLang, Section[]>> };
const json = <T,>(p: string): T | null => (existsSync(p) ? (JSON.parse(readFileSync(p, 'utf8')) as T) : null);
const textOf = (id: string, n: number) => json<Raw>(`public/maamarim/${id}/text/${dayFile(n)}.json`);
const trOf = (id: string, lang: MaamarLang, n: number) => json<{ id?: string; lang?: string; sections?: { n: number; paras: string[] }[] }>(`public/maamarim/${id}/tr/${lang}/${dayFile(n)}.json`);
const words = (x: string[]) => x.join(' ').split(/\s+/).filter(Boolean).length;
const slidesOf = (id: string, n: number, lang: MaamarLang = 'ru') => json<{ slides: Slide[] }>(`public/${slidesFile(id, n, lang)}`)?.slides ?? null;

/** the Names as the site writes them in its own texts (Б-г, Г-сподь, G-d, L-rd, G-tt; Б-жественный) */
const NAMES: Record<MaamarLang, RegExp> = {
  ru: /(?:^|[^А-Яа-яЁё-])(?:(?:Бог(?:[аеуи]|ом)?|Господ(?:[ьаеуи]|ом|ень|ня))(?![а-яё])|Божеств|Божь|Божи)/,
  en: /\b(?:God|Lord|Divine\b)/,
  de: /\b(?:Gott(?:es)?|Göttlich)/i,
};

/** the days have no dates — all of them are open at once, so every one needs its slides */
export function maamarAhead(): { id: string; days: number; missing: string[] }[] {
  return MAAMARIM.map((m) => ({ id: m.id, days: m.days.length, missing: m.days.flatMap((_, k) => (slidesOf(m.id, k + 1) ? [] : [`день ${k + 1}`])) }));
}

function check(): string[] {
  const errors: string[] = [];
  for (const m of MAAMARIM) {
    const at = (n: number) => `maamar ${m.id} day ${n}`;
    m.days.forEach((day, k) => {
      const n = k + 1;
      const raw = textOf(m.id, n);
      if (!raw) return void errors.push(`${at(n)}: no text (public/maamarim/${m.id}/text/${dayFile(n)}.json)`);
      if (raw.src !== day.kind) errors.push(`${at(n)}: the text is «${raw.src}», the plan says «${day.kind}»`);
      if (!raw.where) errors.push(`${at(n)}: no «where»`);
      const sets: [string, Section[]][] = raw.sections ? [['he', raw.sections]] : (['ru', 'en', 'de'] as const).map((l) => [l, raw.i18n?.[l] ?? []]);
      const first = sets[0][1];
      for (const [lang, secs] of sets) {
        if (!secs.length) errors.push(`${at(n)}: no text in «${lang}»`);
        if (secs.length !== first.length || secs.some((s, i) => s.paras.length !== first[i]?.paras.length)) errors.push(`${at(n)} ${lang}: not the same parts and paragraphs as «${sets[0][0]}»`);
        secs.forEach((s, i) => {
          if (s.n !== i + 1 || !s.letter || !s.paras.length || s.paras.some((p) => !p.trim())) errors.push(`${at(n)} ${lang} part ${i + 1}: number, letter or empty paragraph`);
          const text = s.paras.join(' ');
          if (lang === 'he') {
            if (/[a-zA-Zа-яА-Я<>]/.test(text)) errors.push(`${at(n)} part ${s.letter}: not Hebrew letters in the Hebrew text`);
            if (/יהוה|אלהים|אלהיך/.test(text.replace(/[\u0591-\u05C7]/g, ''))) errors.push(`${at(n)} part ${s.letter}: a Name in full spelling`);
            if (/\s[.,:;)\]]|[(\[]\s|(?:^| )ש /.test(text)) errors.push(`${at(n)} part ${s.letter}: a stray space (a footnote mark of the booklet)`);
          } else {
            if (NAMES[lang as MaamarLang].test(`${s.title ?? ''} ${text}`)) errors.push(`${at(n)} ${lang} part ${i + 1}: a Name in full (Б-г, Г-сподь, G-d, G-tt)`);
            // a verse of Tanakh quoted in Hebrew — with vowels (CLAUDE.md, 22.12.2026)
            for (const he of text.match(/[\u0590-\u05FF][\u0590-\u05FF\s־]*[\u0590-\u05FF]/g) ?? []) if (!hasVowels(he)) errors.push(`${at(n)} ${lang}: Hebrew without vowels — «${he}»`);
          }
        });
      }
      for (const lang of ['ru', 'en', 'de'] as const) if (!pickText(raw as never, lang)?.sections.length) errors.push(`${at(n)}: pickText gives nothing for «${lang}»`);
      // the translation of a day of Hebrew text: the same parts, plain text, the site's spelling of the Names
      for (const lang of m.tr ?? []) {
        const tr = trOf(m.id, lang, n);
        const where = `${at(n)} translation «${lang}»`;
        if (!raw.sections) {
          if (tr) errors.push(`${where}: a translation of a day that is not Hebrew text`);
          continue;
        }
        if (!tr?.sections) {
          errors.push(`${where}: no file public/maamarim/${m.id}/tr/${lang}/${dayFile(n)}.json`);
          continue;
        }
        if (tr.lang !== lang) errors.push(`${where}: the file says «${tr.lang}»`);
        if (tr.sections.length !== raw.sections.length) errors.push(`${where}: ${tr.sections.length} parts, the text has ${raw.sections.length}`);
        tr.sections.forEach((x, i) => {
          const he = raw.sections![i];
          const part = `${where} part ${he?.letter ?? i + 1}`;
          if (!he || x.n !== he.n) return void errors.push(`${part}: its number ${x.n} is not the text's`);
          if (!Array.isArray(x.paras) || !x.paras.length || x.paras.some((p) => typeof p !== 'string' || !p.trim() || p !== p.trim())) return void errors.push(`${part}: an empty paragraph or spaces around one`);
          const text = x.paras.join(' ');
          if (/[<>]|&[a-z#]/i.test(text)) errors.push(`${part}: markup — the translation is plain text`);
          if (NAMES[lang].test(text)) errors.push(`${part}: a Name in full (Б-г, Г-сподь, Б-жественный)`);
          if (/[\u0300-\u036f]/.test(text)) errors.push(`${part}: a stress mark`);
          if (/ {2}|\s[.,;:!?»)]|[«(]\s/.test(text)) errors.push(`${part}: a stray space`);
          // Hebrew inside the translation — only a combination of letters the text speaks of (שקר → קרש), never a phrase left untranslated
          for (const w of text.match(/[\u0590-\u05FF]+(?:[\s־][\u0590-\u05FF]+)*/g) ?? []) if (w.length > 4) errors.push(`${part}: Hebrew left in the translation — «${w}»`);
          const ratio = words(x.paras) / words(he.paras);
          if (ratio < 0.5 || ratio > 3) errors.push(`${part}: ${words(x.paras)} words for ${words(he.paras)} words of text — not this part's translation?`);
        });
      }
      for (const lang of ['ru', ...(m.slides ?? [])] as MaamarLang[]) {
        const slides = slidesOf(m.id, n, lang);
        const on = `${at(n)}${lang === 'ru' ? '' : ` «${lang}»`}`;
        if (!slides) {
          if (lang !== 'ru') errors.push(`${on}: no slides public/${slidesFile(m.id, n, lang)} (src/maamarim/pages/${lang}/${m.id}-${dayFile(n)}.json → tanya-make-pages.ts maamar:${m.id}-${dayFile(n)}:${lang})`);
          continue;
        }
        const dir = `rambam-slides/${slidesDir(m.id, n, lang)}`;
        const covered = new Set<number>();
        slides.forEach((x, i) => {
          const where = `${on} slide ${i + 1}`;
          if (!x.title || !x.text) errors.push(`${where}: no title / text (the alt of the image, the AI teacher)`);
          if (NAMES[lang].test(`${x.title} ${x.text}`)) errors.push(`${where}: a Name in full in the title or text`);
          if (!existsSync(`${dir}/${x.img}`)) errors.push(`${where}: no image ${dir}/${x.img}`);
          if (!x.hl) return;
          if (!(x.hl[0] >= 1 && x.hl[1] >= x.hl[0] && x.hl[1] <= first.length)) errors.push(`${where}: parts ${x.hl.join('–')} outside the day`);
          for (let p = x.hl[0]; p <= x.hl[1]; p++) covered.add(p);
        });
        const missed = first.map((_, i) => i + 1).filter((p) => !covered.has(p));
        if (missed.length) errors.push(`${on}: no slide for parts ${missed.join(', ')}`);
        // the pages drawn by the project in another language: the same Names and the rules of that language's style
        const page = lang === 'ru' ? null : json<{ pages: { blocks: unknown[]; quote?: unknown }[] }>(`src/maamarim/pages/${lang}/${m.id}-${dayFile(n)}.json`);
        if (!page) continue;
        const all = JSON.stringify(page);
        if (page.pages.length !== slides.length) errors.push(`${on}: ${page.pages.length} pages in the source, ${slides.length} slides — draw them again`);
        if (NAMES[lang].test(all)) errors.push(`${on}: a Name in full on the pages`);
        if (/[А-Яа-яЁё\u0590-\u05FF]/.test(all)) errors.push(`${on}: Russian or Hebrew letters on the pages`);
        for (const bad of styleErrors(lang as 'en' | 'de', all)) errors.push(`${on}: style — ${bad}`);
      }
    });
    // no translation file without a day, no language the maamar doesn't name; who reads it: the content language only
    const trDir = `public/maamarim/${m.id}/tr`;
    for (const lang of existsSync(trDir) ? readdirSync(trDir) : []) {
      if (!(m.tr ?? []).includes(lang as MaamarLang)) errors.push(`maamar ${m.id}: translation folder «${lang}» the maamar doesn't name (tr in src/maamarim)`);
      for (const f of readdirSync(`${trDir}/${lang}`)) {
        const n = Number(f.replace('.json', ''));
        if (!/^\d\d\.json$/.test(f) || !(n >= 1 && n <= m.days.length)) errors.push(`maamar ${m.id}: translation file ${lang}/${f} without a day`);
      }
    }
    for (const l of ['ru', 'uk', 'en', 'de', 'he'])
      if (!!maamarTr(m, l) !== (m.tr ?? []).includes(l === 'uk' ? 'ru' : l === 'he' ? 'en' : (l as MaamarLang))) errors.push(`maamar ${m.id}: maamarTr for the interface «${l}»`);
  }
  // where the reader goes on: the first day without a mark, in any order of reading; all read — day 1
  const go = (read: number[]) => firstOpen([1, 2, 3], (n) => read.includes(n));
  if (go([]) !== 1 || go([1]) !== 2 || go([1, 3]) !== 2 || go([2]) !== 1 || go([1, 2, 3]) !== 1 || firstOpen([], () => false) !== 1) errors.push('firstOpen: the day to go on with');
  if (MAAMARIM.find((m) => m.id === 'bati-5727')?.days.length !== 13) errors.push('bati-5727: 13 days');
  return errors;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const errors = check();
  if (errors.length) {
    console.error(errors.join('\n'));
    process.exit(1);
  }
  const days = MAAMARIM.reduce((a, m) => a + m.days.length, 0);
  const withSlides = MAAMARIM.reduce((a, m) => a + m.days.filter((_, k) => slidesOf(m.id, k + 1)).length, 0);
  const translated = MAAMARIM.reduce((a, m) => a + (m.tr ?? []).reduce((b, l) => b + m.days.filter((_, k) => trOf(m.id, l, k + 1)).length, 0), 0);
  console.log(`maamar: OK (${MAAMARIM.length} maamar, ${days} days, slides for ${withSlides}, translated days: ${translated})`);
}
