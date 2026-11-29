/**
 * «Прочитай сам» (владелец, 28.11.2026: «три линии — слова, формы, текст»; линия «Текст»): стихи отрывков дня последних недель,
 * где каждое слово уже знакомо ученику («Мои слова» или встречено в курсе «Святой язык»). Ученик читает стих сам — нажатие на
 * слово показывает его разбор (приставки, слово, перевод, окончание), — потом выбирает смысл стиха из трёх переводов.
 * Разбор слов — public/tanakh/words/<дата>.json (Open Scriptures), текст и переводы — public/tanakh/<дата>.json.
 */
import { CYCLE, loadDay, localToday, type Tr } from './tanakh';
import { BOOKS, SECTIONS, type Section } from './tanakhCycle';
import { loadDayWords, MERGED } from './words';

export interface ReadWord {
  /** the word as it stands (vowel points, no cantillation) */
  he: string;
  /** OSHB prefix letters (b c d k l m s …) */
  pre: string;
  /** Strong number; 'n' — a proper name */
  n: string;
  /** ending (pronoun suffix code) */
  suf: string;
}
export interface ReadVerse {
  key: string;
  date: string;
  sec: Section;
  words: ReadWord[];
  tr: string;
  ref: string;
}

/** how many days back the verses are looked for, and how long a verse may be */
export const READ_DAYS = 30;
export const READ_MIN = 3;
export const READ_MAX = 12;
/** verses in one sitting */
export const READ_SESSION = 5;

const CANT = /[֑-ֽ֯׀׃-׆]/g;

/** the words of a verse as the day page splits them (HeVerse): at spaces and maqaf; the sof pasuk is not a word */
const tokens = (he: string) =>
  he
    .split(/[ ־]+/)
    .map((w) => w.replace(/׃$/, '').replace(CANT, '').replace('׀', '').trim())
    .filter(Boolean);

/**
 * The verses of the last `READ_DAYS` days of the cycle (up to today) whose every word is known (`known(strong)`); names are
 * allowed, a Name of the Al-mighty, a ketiv or an unparsed word — not. The translation in the site's language; a day not yet
 * translated — in English.
 */
export async function readableVerses(known: (id: string) => boolean, lang: Tr, today = localToday()): Promise<ReadVerse[]> {
  const dates = CYCLE.filter((d) => d.date <= today).slice(-READ_DAYS).map((d) => d.date);
  const out: ReadVerse[] = [];
  await Promise.all(
    dates.map(async (date) => {
      const [day, parse] = await Promise.all([loadDay(date), loadDayWords(date)]);
      if (!day || !parse) return;
      for (const sec of SECTIONS) {
        const v = parse[sec]?.v ?? {};
        for (const x of day[sec].verses) {
          const key = `${x.b} ${x.c}:${x.v}`;
          const codes = v[key];
          const he = tokens(x.he);
          if (!codes || codes.length !== he.length || he.length < READ_MIN || he.length > READ_MAX) continue;
          const words: ReadWord[] = [];
          let ok = true;
          for (let i = 0; i < he.length && ok; i++) {
            const c = codes[i];
            if (typeof c !== 'string' || c.startsWith('!')) ok = false;
            else {
              const [pre, num, suf = ''] = c.split('|');
              const n = MERGED[num] ?? num;
              if (n === 'H' || (n !== 'n' && !known(n))) ok = false;
              else words.push({ he: he[i], pre, n, suf });
            }
          }
          const tr = (lang !== 'en' && x[lang]) || x.en;
          if (!ok || !tr || words.every((w) => w.n === 'n')) continue;
          const book = BOOKS.find((b) => b.slug === x.b);
          out.push({ key, date, sec, words, tr: tr.replace(/<[^>]+>/g, ''), ref: `${book ? book.name[lang] : x.b} ${x.c}${lang === 'de' ? ',' : ':'}${x.v}` });
        }
      }
    }),
  );
  return out.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

/** three meanings for a verse: its own translation and two of other verses (shortest difference in length first) */
export function meaningOptions(v: ReadVerse, pool: string[]): string[] {
  const others = [...new Set(pool.filter((t) => t !== v.tr))].sort((a, b) => Math.abs(a.length - v.tr.length) - Math.abs(b.length - v.tr.length));
  const pick = others.slice(0, 6).sort(() => Math.random() - 0.5).slice(0, 2);
  return [v.tr, ...pick].sort(() => Math.random() - 0.5);
}
