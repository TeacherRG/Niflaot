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
  /** known to the learner (a name — known) */
  k: boolean;
}
export interface ReadVerse {
  key: string;
  date: string;
  sec: Section;
  words: ReadWord[];
  tr: string;
  ref: string;
  /** the share of the known words (names not counted), 0–1 */
  share: number;
}

/** how many days back the verses are looked for, and how long a verse may be */
export const READ_DAYS = 30;
export const READ_MIN = 3;
export const READ_MAX = 12;
/** verses in one sitting */
export const READ_SESSION = 5;
/**
 * The levels of «Читать Танах» (владелец, 15.12.2026: «отрывки по уровню с подсветкой знакомых слов»): every word known,
 * at least 80 %, at least 60 % — the unknown ones are marked and a tap gives their parse.
 */
export const READ_LEVELS = [1, 0.8, 0.6] as const;
/** the level to start with: the hardest one that has a whole sitting, else the easiest that has any */
export function levelFor(verses: ReadVerse[]): number {
  for (const l of READ_LEVELS) if (verses.filter((v) => v.share >= l).length >= READ_SESSION) return l;
  return [...READ_LEVELS].reverse().find((l) => verses.some((v) => v.share >= l)) ?? READ_LEVELS[0];
}

const CANT = /[֑-ֽ֯׀׃-׆]/g;

/** the words of a verse as the day page splits them (HeVerse): at spaces and maqaf; the sof pasuk is not a word */
const tokens = (he: string) =>
  he
    .split(/[ ־]+/)
    .map((w) => w.replace(/׃$/, '').replace(CANT, '').replace('׀', '').trim())
    .filter(Boolean);

/**
 * The verses of the last `READ_DAYS` days of the cycle (up to today) where at least `min` of the words are known
 * (`known(strong)`); names are allowed, a Name of the Al-mighty, a ketiv or an unparsed word — not. The translation in the site's language; a day not yet
 * translated — in English.
 */
export async function readableVerses(known: (id: string) => boolean, lang: Tr, today = localToday(), min = 1): Promise<ReadVerse[]> {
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
              if (n === 'H' || n === '0' || !n) ok = false;
              else words.push({ he: he[i], pre, n, suf, k: n === 'n' || known(n) });
            }
          }
          const tr = (lang !== 'en' && x[lang]) || x.en;
          const real = words.filter((w) => w.n !== 'n');
          const share = real.length ? real.filter((w) => w.k).length / real.length : 0;
          if (!ok || !tr || !real.length || share < min) continue;
          const book = BOOKS.find((b) => b.slug === x.b);
          out.push({ key, date, sec, words, tr: tr.replace(/<[^>]+>/g, ''), ref: `${book ? book.name[lang] : x.b} ${x.c}${lang === 'de' ? ',' : ':'}${x.v}`, share });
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
