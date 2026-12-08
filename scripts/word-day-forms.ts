/**
 * «Слово дня» (src/core/wordDay.ts): the words a guess may be — every 4-letter word of the Prophets and Writings, consonants
 * only (final letters as regular ones), from the day files public/tanakh/<date>.json → public/tanakh/words/forms-4.json
 * (and forms-3.json — «Лестница слов», src/core/ladder.ts).
 * Only read words (with vowel points: the keri, not the ketiv), never a Name of the Al-mighty.
 *   npx tsx scripts/word-day-forms.ts        — write the file
 * scripts/check-word-games.ts checks the file is the same as built here.
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { skeleton } from '../src/core/groups';
import { LENGTH } from '../src/core/wordDay';

export const formsFile = (len = LENGTH) => `public/tanakh/words/forms-${len}.json`;
export const FORMS_FILE = formsFile();
/** «Слово дня» — 4 letters, «Лестница слов» (src/core/ladder.ts) — 3 letters */
export const FORM_LENGTHS = [LENGTH, 3];
const NAME = /יהוה|אדני|אלוה|אלהי|יהוי|אלקי/;

export function buildForms(len = LENGTH): string[] {
  const out = new Set<string>();
  for (const f of readdirSync('public/tanakh').filter((x) => /^\d{4}-\d{2}-\d{2}\.json$/.test(x))) {
    const day = JSON.parse(readFileSync(`public/tanakh/${f}`, 'utf8'));
    for (const sec of ['neviim', 'ketuvim'])
      for (const v of day[sec]?.verses ?? [])
        for (const w of String(v.he).split(/[\s־\[\]]+/)) {
          if (!/[ְ-ּ]/.test(w)) continue;
          const k = skeleton(w);
          if (k.length === len && !NAME.test(k)) out.add(k);
        }
  }
  return [...out].sort();
}

if (process.argv[1]?.endsWith('word-day-forms.ts')) {
  for (const len of FORM_LENGTHS) {
    const forms = buildForms(len);
    writeFileSync(formsFile(len), JSON.stringify(forms) + '\n');
    console.log(`${formsFile(len)}: ${forms.length} words`);
  }
}
