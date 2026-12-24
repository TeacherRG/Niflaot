/**
 * «Маамар — глава в день» (src/maamarim, src/core/maamar.ts, scripts/fetch-maamar.py): every day of every maamar has its text;
 * the Hebrew is Hebrew, the project's introduction is there in ru / en / de with the same parts; the slides of a day (if any)
 * have their images, a title and a text, point inside the day's parts and leave no part without a slide; the plan of days.
 * `maamarAhead(today)` — which days from today on have no slides yet (ahead.ts).
 */
import { existsSync, readFileSync } from 'node:fs';
import { MAAMARIM, dayFile, type MaamarLang } from '../src/maamarim';
import { dateOfDay, dayOn, pickText, slidesDir } from '../src/core/maamar';
import { hasVowels } from '../src/core/names';
import type { Slide } from '../src/core/rambam';

type Section = { n: number; letter: string; title?: string; paras: string[] };
type Raw = { id: string; where: string; src: 'intro' | 'ryz' | 'rebbe'; sections?: Section[]; i18n?: Partial<Record<MaamarLang, Section[]>> };
const json = <T,>(p: string): T | null => (existsSync(p) ? (JSON.parse(readFileSync(p, 'utf8')) as T) : null);
const textOf = (id: string, n: number) => json<Raw>(`public/maamarim/${id}/text/${dayFile(n)}.json`);
const slidesOf = (id: string, n: number) => json<{ slides: Slide[] }>(`public/maamarim/${id}/slides/${dayFile(n)}/slides.json`)?.slides ?? null;

/** the Names as the site writes them in its own texts (Б-г, Г-сподь, G-d, L-rd, G-tt; Б-жественный) */
const NAMES: Record<MaamarLang, RegExp> = {
  ru: /(?:^|[^А-Яа-яЁё-])(?:(?:Бог(?:[аеуи]|ом)?|Господ(?:[ьаеуи]|ом|ень|ня))(?![а-яё])|Божеств|Божь|Божи)/,
  en: /\b(?:God|Lord|Divine\b)/,
  de: /\b(?:Gott(?:es)?|Göttlich)/i,
};

export function maamarAhead(today: string): { id: string; last: string; missing: string[] }[] {
  return MAAMARIM.map((m) => {
    const missing: string[] = [];
    m.days.forEach((_, k) => {
      const d = dateOfDay(m, k + 1);
      if (d >= today && !slidesOf(m.id, k + 1)) missing.push(`${d} (день ${k + 1})`);
    });
    return { id: m.id, last: dateOfDay(m, m.days.length), missing };
  });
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
      const slides = slidesOf(m.id, n);
      if (!slides) return;
      const covered = new Set<number>();
      slides.forEach((x, i) => {
        const where = `${at(n)} slide ${i + 1}`;
        if (!x.title || !x.text) errors.push(`${where}: no title / text (the alt of the image, the AI teacher)`);
        if (NAMES.ru.test(`${x.title} ${x.text}`)) errors.push(`${where}: a Name in full in the title or text`);
        if (!existsSync(`rambam-slides/${slidesDir(m.id, n)}/${x.img}`)) errors.push(`${where}: no image rambam-slides/${slidesDir(m.id, n)}/${x.img}`);
        if (!x.hl) return;
        if (!(x.hl[0] >= 1 && x.hl[1] >= x.hl[0] && x.hl[1] <= first.length)) errors.push(`${where}: parts ${x.hl.join('–')} outside the day`);
        for (let p = x.hl[0]; p <= x.hl[1]; p++) covered.add(p);
      });
      const missed = first.map((_, i) => i + 1).filter((p) => !covered.has(p));
      if (missed.length) errors.push(`${at(n)}: no slide for parts ${missed.join(', ')}`);
    });
    // the plan: day 1 on the start, a day of rest shows the next study day, before the start — day 1
    if (dateOfDay(m, 1) !== m.start) errors.push(`maamar ${m.id}: the start ${m.start} is not a study day`);
    if (dayOn(m, '2000-01-01') !== 1 || dayOn(m, dateOfDay(m, m.days.length)) !== m.days.length || dayOn(m, '2100-01-01') !== m.days.length) errors.push(`maamar ${m.id}: dayOn at the edges`);
  }
  // «Бати ле-гани» 5727: 13 study days, 24 Tevet – 9 Shevat 5787 (the eve of Yud Shevat); Shabbat shows the next day
  const b = MAAMARIM.find((m) => m.id === 'bati-5727');
  if (b && (b.days.length !== 13 || dateOfDay(b, 13) !== '2027-01-17' || dateOfDay(b, 7) !== '2027-01-10' || dayOn(b, '2027-01-09') !== 7))
    errors.push('bati-5727: 13 days, the last one on 2027-01-17, Shabbat 2027-01-09 → day 7');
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
  console.log(`maamar: OK (${MAAMARIM.length} maamar, ${days} days, slides for ${withSlides})`);
}
