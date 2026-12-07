/**
 * «Чтение Торы» в сидуре (владелец, 07.12.2026: «раздел чтения Торы с автоматической вставкой необходимых отрывков — Тора на
 * Хануку, чтение Хануки и т. д.»): какой отрывок читают в этот день — по @hebcal/leyning (понедельник и четверг — начало главы
 * следующего Шабата, Рош ходеш, Ханука, посты — Шахарит и Минха, Пурим, Хол ґа-моэд, праздники); Израиль или диаспора — по
 * часовому поясу. Текст — `public/reading/torah/text/<книга>.json` (`scripts/fetch-torah.py`). Шабат — не показывается (сайт
 * отдыхает): в пятницу и в Шабат — ближайшее чтение после него. Раввином не проверено.
 */
import { gematriya, HDate } from '@hebcal/core';
import { getLeyningOnDate } from '@hebcal/leyning';
import { inIsrael, isoIn } from './clock';
import { currentPlace } from './places';

export const TORAH_BOOKS = ['Genesis', 'Exodus', 'Leviticus', 'Numbers', 'Deuteronomy'] as const;
export type TorahBook = (typeof TORAH_BOOKS)[number];
export type Aliyah = { n: string; k: TorahBook; b: string; e: string; p?: number };
export type TorahReading = {
  /** гражданская дата дня чтения */
  iso: string;
  he: string;
  en: string;
  /** чтение Минхи (пост) */
  mincha: boolean;
  aliyot: Aliyah[];
};

type Ley = {
  name: { en: string; he: string };
  type?: string;
  weekday?: Record<string, { k: string; b: string; e: string; p?: number }>;
  fullkriyah?: Record<string, { k: string; b: string; e: string; p?: number }>;
};

const atNoon = (iso: string) => new Date(`${iso}T12:00:00`);
const addDays = (iso: string, n: number) => {
  const d = atNoon(iso);
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const ORDER = ['1', '2', '3', '4', '5', '6', '7', 'M'];

function entries(iso: string, il: boolean): Ley[] {
  const got = getLeyningOnDate(new HDate(atNoon(iso)), il, true) as unknown as Ley[] | Ley | undefined;
  const list = Array.isArray(got) ? got : got ? [got] : [];
  return list.filter((x) => x.type !== 'shabbat' && (x.weekday || x.fullkriyah));
}

function toReading(iso: string, x: Ley): TorahReading | null {
  const map = x.fullkriyah ?? x.weekday ?? {};
  const aliyot: Aliyah[] = [];
  for (const n of ORDER) {
    const a = map[n];
    if (!a || !(TORAH_BOOKS as readonly string[]).includes(a.k)) continue;
    aliyot.push({ n, k: a.k as TorahBook, b: a.b, e: a.e, p: a.p });
  }
  return aliyot.length ? { iso, he: x.name.he, en: x.name.en, mincha: /\(Mincha\)/.test(x.name.en), aliyot } : null;
}

/** чтения дня `iso` (Шахарит, потом Минха); Шабат — пусто */
export function readingsOn(iso: string, il: boolean): TorahReading[] {
  if (atNoon(iso).getDay() === 6) return [];
  return entries(iso, il)
    .map((x) => toReading(iso, x))
    .filter((x): x is TorahReading => !!x);
}

/** чтение для читателя сейчас: сегодня (после полудня — Минхи, если она есть), иначе ближайшее в следующие 10 дней */
export function currentReading(now = new Date()): { reading: TorahReading; today: boolean; minchaToo: boolean } | null {
  const { zone } = currentPlace();
  const il = inIsrael(zone);
  const today = isoIn(now, zone);
  const hour = Number(new Intl.DateTimeFormat('en-GB', { timeZone: zone, hour: '2-digit', hourCycle: 'h23' }).format(now));
  for (let d = 0; d <= 10; d++) {
    const iso = addDays(today, d);
    const list = readingsOn(iso, il);
    if (!list.length) continue;
    const morning = list.find((r) => !r.mincha) ?? list[0];
    const mincha = list.find((r) => r.mincha);
    const pick = d === 0 && hour >= 12 && mincha ? mincha : morning;
    return { reading: pick, today: d === 0, minchaToo: !!mincha && pick !== mincha };
  }
  return null;
}

const books = new Map<TorahBook, Promise<Record<string, string>>>();
export function loadBook(k: TorahBook): Promise<Record<string, string>> {
  let got = books.get(k);
  if (!got) {
    got = fetch(`/reading/torah/text/${k}.json`).then((r) => {
      if (!r.ok) throw new Error(`Torah ${k}: ${r.status}`);
      return r.json() as Promise<Record<string, string>>;
    });
    got.catch(() => books.delete(k));
    books.set(k, got);
  }
  return got;
}

/** стихи от `b` до `e` («глава:стих»), по порядку книги */
export function versesOf(book: Record<string, string>, b: string, e: string): string[] {
  const keys = Object.keys(book);
  const from = keys.indexOf(b);
  const to = keys.indexOf(e);
  if (from < 0 || to < from) return [];
  return keys.slice(from, to + 1).map((k) => book[k]);
}

export const BOOK_NAME: Record<TorahBook, { he: string; ru: string; en: string; de: string }> = {
  Genesis: { he: 'בְּרֵאשִׁית', ru: 'Берешит', en: 'Bereishit', de: 'Bereschit' },
  Exodus: { he: 'שְׁמוֹת', ru: 'Шмот', en: 'Shemot', de: 'Schemot' },
  Leviticus: { he: 'וַיִּקְרָא', ru: 'Ваикра', en: 'Vayikra', de: 'Wajikra' },
  Numbers: { he: 'בְּמִדְבַּר', ru: 'Бемидбар', en: 'Bamidbar', de: 'Bamidbar' },
  Deuteronomy: { he: 'דְּבָרִים', ru: 'Дварим', en: 'Devarim', de: 'Dewarim' },
};
/** «7:24–26», «28:1–15», «32:11–34:10» */
export function span(b: string, e: string): string {
  const [cb, vb] = b.split(':');
  const [ce, ve] = e.split(':');
  return b === e ? b : cb === ce ? `${cb}:${vb}–${ve}` : `${b}–${ce}:${ve}`;
}
export const ALIYAH_HE: Record<string, string> = { 1: 'כֹּהֵן', 2: 'לֵוִי', 3: 'שְׁלִישִׁי', 4: 'רְבִיעִי', 5: 'חֲמִישִׁי', 6: 'שִׁשִּׁי', 7: 'שְׁבִיעִי', M: 'מַפְטִיר' };

/** то же буквами иврита: «ז, כד–כו» */
export function spanHe(b: string, e: string): string {
  const g = (x: string) => gematriya(Number(x)).replace(/[״׳]/g, '');
  const [cb, vb] = b.split(':');
  const [ce, ve] = e.split(':');
  return cb === ce ? `${g(cb)}, ${g(vb)}${b === e ? '' : `–${g(ve)}`}` : `${g(cb)}, ${g(vb)} – ${g(ce)}, ${g(ve)}`;
}

/** что читают целиком: «Бемидбар 28:1–15, 7:42–47» */
export function summary(r: TorahReading, lang: 'ru' | 'en' | 'de'): string {
  const parts: { k: TorahBook; b: string; e: string }[] = [];
  const num = (x: string) => x.split(':').map(Number) as [number, number];
  const le = (x: string, y: string) => { const [a1, b1] = num(x); const [a2, b2] = num(y); return a1 < a2 || (a1 === a2 && b1 <= b2); };
  for (const a of r.aliyot) {
    // повтор уже прочитанного (Хол ґа-моэд Суккот: четвёртый читает снова) — не новый отрывок
    if (parts.some((p) => p.k === a.k && le(p.b, a.b) && le(a.e, p.e))) continue;
    const last = parts[parts.length - 1];
    const [lc, lv] = last ? num(last.e) : [0, 0];
    const [bc, bv] = num(a.b);
    if (last && last.k === a.k && ((bc === lc && bv === lv + 1) || (bc === lc + 1 && bv === 1))) last.e = a.e;
    else parts.push({ k: a.k, b: a.b, e: a.e });
  }
  return parts.map((p, i) => `${i === 0 || parts[i - 1].k !== p.k ? `${BOOK_NAME[p.k][lang]} ` : ''}${span(p.b, p.e)}`).join(', ');
}
