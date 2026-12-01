/**
 * The Jewish calendar of «Часы» — from the app «Пеле Шаон» (`JewishCal.kt`, synced 01.12.2026; owner of the app, 17.11.2026:
 * «эргономичный современный еврейский календарь»): a Hebrew month as a grid, the festivals, fasts, Rosh Chodesh, the weekly
 * portion, the Omer, the candles of Chanukah, the dates of Chabad, Shabbat Mevarchim with its molad. No drawing here.
 * Festivals and fasts — @hebcal/core (the diaspora or Israel by the city); modern Israeli days are not shown, as in the
 * calendars of Chabad. Names — src/core/calNames.ts.
 */
import { flags, HDate, HebrewCalendar, months, parshiot, Sedra } from '@hebcal/core';
import { addDays, dayKind, type Spot } from './clock';
import { HOLIDAY_NAMES, PARSHA_NAMES } from './calNames';
import { moladOf } from './moon';
import type { Minhag } from './clockSettings';

export type CalKind = 'holiday' | 'erev' | 'fast' | 'minor' | 'roshChodesh' | 'chabad' | 'parsha' | 'special' | 'omer' | 'chanukah';
export interface CalEvent {
  kind: CalKind;
  /** a key of HOLIDAY_NAMES, `parsha:<hebcal name>`, `chanukah`, `omer`, `mevarchim` */
  key: string;
  /** the day of the Omer, the candle of Chanukah; for Shabbat Mevarchim — the month blessed */
  n?: number;
  /** Shabbat Mevarchim: the year of the month blessed (for its name in a leap year) */
  year?: number;
}
export interface CalDay {
  iso: string;
  hd: HDate;
  events: CalEvent[];
  /** Shabbat, Yom Tov or Yom Kippur — no work */
  holy: boolean;
  /** candles are lit in the evening (the eve of a holy day; between two holy days — after nightfall) */
  candles: boolean;
}

const atNoon = (iso: string) => new Date(`${iso}T12:00:00`);
const weekday = (iso: string) => new Date(`${iso}T12:00:00Z`).getUTCDay();

/** The dates of Chabad (month, day, key): liberations, birthdays and yahrzeits of the Rebbeim. */
const CHABAD: [number, number, string][] = [
  [months.KISLEV, 10, 'chabad_10_kislev'],
  [months.KISLEV, 19, 'chabad_19_kislev'],
  [months.TEVET, 24, 'chabad_24_teves'],
  [months.SHVAT, 10, 'chabad_10_shevat'],
  [months.NISAN, 2, 'chabad_2_nissan'],
  [months.NISAN, 11, 'chabad_11_nissan'],
  [months.TAMUZ, 3, 'chabad_3_tammuz'],
  [months.TAMUZ, 12, 'chabad_12_tammuz'],
  [months.ELUL, 18, 'chabad_18_elul'],
  [months.CHESHVAN, 20, 'chabad_20_cheshvan'],
];

/** hebcal's description → the key and kind of the app */
function holidayOf(desc: string): [string, CalKind] | null {
  if (desc === 'Erev Pesach') return ['erev_pesach', 'erev'];
  if (/^Pesach (I|II|VII|VIII)$/.test(desc)) return ['pesach', 'holiday'];
  if (/^Pesach .*CH''M/.test(desc)) return ['chol_hamoed_pesach', 'holiday'];
  if (desc === 'Pesach Sheni') return ['pesach_sheni', 'minor'];
  if (desc === 'Erev Shavuot') return ['erev_shavuos', 'erev'];
  if (/^Shavuot/.test(desc)) return ['shavuos', 'holiday'];
  if (desc === 'Tzom Tammuz') return ['tammuz_17', 'fast'];
  if (/^Tish'a B'Av/.test(desc)) return ['tisha_beav', 'fast'];
  if (desc === "Tu B'Av") return ['tu_beav', 'minor'];
  if (desc === 'Erev Rosh Hashana') return ['erev_rosh_hashana', 'erev'];
  if (/^Rosh Hashana (\d+|II)$/.test(desc)) return ['rosh_hashana', 'holiday'];
  if (desc === 'Tzom Gedaliah') return ['tzom_gedalya', 'fast'];
  if (desc === 'Erev Yom Kippur') return ['erev_yom_kippur', 'erev'];
  if (desc === 'Yom Kippur') return ['yom_kippur', 'holiday'];
  if (desc === 'Erev Sukkot') return ['erev_sukkot', 'erev'];
  if (/Hoshana Raba/.test(desc)) return ['hoshana_rabba', 'holiday'];
  if (/^Sukkot .*CH''M/.test(desc)) return ['chol_hamoed_sukkot', 'holiday'];
  if (/^Sukkot (I|II)$/.test(desc)) return ['sukkot', 'holiday'];
  if (desc === 'Shmini Atzeret') return ['shemini_atzeret', 'holiday'];
  if (desc === 'Simchat Torah') return ['simchat_torah', 'holiday'];
  if (desc === "Asara B'Tevet") return ['teves_10', 'fast'];
  if (desc === 'Tu BiShvat') return ['tu_bishvat', 'minor'];
  if (desc === "Ta'anit Esther") return ['taanit_esther', 'fast'];
  if (desc === 'Purim') return ['purim', 'holiday'];
  if (desc === 'Shushan Purim') return ['shushan_purim', 'holiday'];
  if (desc === 'Purim Katan') return ['purim_katan', 'minor'];
  if (desc === 'Shushan Purim Katan') return ['shushan_purim_katan', 'minor'];
  if (desc === 'Lag BaOmer') return ['lag_baomer', 'minor'];
  return null;
}
const SPECIAL: Record<string, string> = {
  'Shabbat Shekalim': 'special_SHKALIM',
  'Shabbat Zachor': 'special_ZACHOR',
  'Shabbat Parah': 'special_PARA',
  'Shabbat HaChodesh': 'special_HACHODESH',
  'Shabbat Shuva': 'special_SHUVA',
  'Shabbat Shirah': 'special_SHIRA',
  'Shabbat HaGadol': 'special_HAGADOL',
  'Shabbat Chazon': 'special_CHAZON',
  'Shabbat Nachamu': 'special_NACHAMU',
};

const holyKind = (iso: string, il: boolean) => {
  const k = dayKind(iso, il);
  return k === 'shabbat' || k === 'chag' || k === 'yomKippur';
};

export function calDay(iso: string, il: boolean, minhag: Minhag = 'chabad'): CalDay {
  const hd = new HDate(atNoon(iso));
  const events: CalEvent[] = [];
  const seen = new Set<string>();
  for (const e of HebrewCalendar.getHolidaysOnDate(hd, il) ?? []) {
    if (e.getFlags() & flags.MODERN_HOLIDAY) continue;
    const desc = e.getDesc();
    const h = holidayOf(desc);
    if (h && !seen.has(h[0])) seen.add(h[0]), events.push({ kind: h[1], key: h[0] });
    if (/^Rosh Chodesh/.test(desc) && !seen.has('rosh_chodesh')) seen.add('rosh_chodesh'), events.push({ kind: 'roshChodesh', key: 'rosh_chodesh' });
  }
  // Chanukah: 25 Kislev — the first day
  const chanukah = hd.abs() - new HDate(25, months.KISLEV, hd.getFullYear()).abs() + 1;
  if (chanukah >= 1 && chanukah <= 8) events.push({ kind: 'chanukah', key: 'chanukah', n: chanukah });
  // the Omer: from 16 Nisan, 49 days
  const omer = hd.abs() - new HDate(16, months.NISAN, hd.getFullYear()).abs() + 1;
  if (omer >= 1 && omer <= 49) events.push({ kind: 'omer', key: 'omer', n: omer });
  if (minhag === 'chabad') for (const [m, d, key] of CHABAD) if (hd.getMonth() === m && hd.getDate() === d) events.push({ kind: 'chabad', key });
  if (weekday(iso) === 6) {
    const r = new Sedra(hd.getFullYear(), il).lookup(hd);
    if (!r.chag) events.push({ kind: 'parsha', key: `parsha:${r.parsha.join('|')}` });
    for (const e of HebrewCalendar.getHolidaysOnDate(hd, il) ?? []) if (SPECIAL[e.getDesc()]) events.push({ kind: 'special', key: SPECIAL[e.getDesc()] });
    const mev = mevarchim(iso, il);
    if (mev) events.push({ kind: 'special', key: 'mevarchim', n: mev.month, year: mev.year });
  }
  return { iso, hd, events, holy: holyKind(iso, il), candles: holyKind(addDays(iso, 1), il) };
}

/** Candle lighting this evening: before sunset (the eve of a holy day; Friday before Shabbat, even on Yom Tov), or after nightfall (between two holy days). */
export function candleTransition(iso: string, il: boolean): 'none' | 'beforeSunset' | 'afterNightfall' {
  const d = calDay(iso, il);
  if (!d.candles) return 'none';
  return !d.holy || weekday(iso) === 5 ? 'beforeSunset' : 'afterNightfall';
}

export interface Mevarchim {
  /** the Shabbat of the blessing */
  shabbat: string;
  month: number;
  year: number;
  molad: ReturnType<typeof moladOf>;
  /** the day(s) of Rosh Chodesh */
  roshChodesh: string[];
}

/** Shabbat Mevarchim of this week (the coming Shabbat, 23–29 of a month, not before Tishrei) and the molad of the new month; else null. */
export function mevarchim(iso: string, il = false): Mevarchim | null {
  const sat = addDays(iso, (6 - weekday(iso) + 7) % 7);
  const h = new HDate(atNoon(sat));
  if (h.getDate() < 23 || h.getDate() > 29 || h.getMonth() === months.ELUL) return null;
  let first = sat;
  while (new HDate(atNoon(first)).getDate() !== 1) first = addDays(first, 1);
  const prev = addDays(first, -1);
  const rc = new HDate(atNoon(prev)).getDate() === 30 ? [prev, first] : [first];
  const next = new HDate(atNoon(first));
  void il;
  return { shabbat: sat, month: next.getMonth(), year: next.getFullYear(), molad: moladOf(next.getFullYear(), next.getMonth()), roshChodesh: rc };
}

/** The days of the Hebrew month the calendar day is in. */
export function monthOf(iso: string, il: boolean, minhag: Minhag = 'chabad'): CalDay[] {
  const hd = new HDate(atNoon(iso));
  const first = addDays(iso, -(hd.getDate() - 1));
  return Array.from({ length: hd.daysInMonth() }, (_, i) => calDay(addDays(first, i), il, minhag));
}
export function nextMonth(iso: string): string {
  const hd = new HDate(atNoon(iso));
  return addDays(iso, hd.daysInMonth() - hd.getDate() + 1);
}
export function prevMonth(iso: string): string {
  const hd = new HDate(atNoon(iso));
  const last = addDays(iso, -hd.getDate());
  return addDays(last, -(new HDate(atNoon(last)).getDate() - 1));
}

/** The coming festivals, fasts and dates of Chabad (a festival of several days — once, from its first day; one going on today — too). */
export function upcoming(from: string, il: boolean, minhag: Minhag = 'chabad', count = 8, days = 200): [string, CalEvent][] {
  const out: [string, CalEvent][] = [];
  const KINDS: CalKind[] = ['holiday', 'fast', 'chabad', 'chanukah', 'minor'];
  let prev = new Set(calDay(addDays(from, -1), il, minhag).events.map((e) => e.key));
  for (let n = 0; n < days && out.length < count; n++) {
    const iso = addDays(from, n);
    const d = calDay(iso, il, minhag);
    for (const e of d.events) {
      if (!KINDS.includes(e.kind)) continue;
      if (n > 0 && prev.has(e.key)) continue;
      if (out.some(([at, x]) => x.key === e.key && at > addDays(iso, -9))) continue;
      out.push([iso, e]);
    }
    prev = new Set(d.events.map((e) => e.key));
  }
  return out.slice(0, count);
}

type Lang = 'ru' | 'en' | 'de' | 'he' | 'uk';
const langOf = (ui: string): Lang => (ui === 'ru' || ui === 'de' || ui === 'he' || ui === 'uk' ? ui : 'en');

const MONTH_TITLES: Record<Lang, string[]> = {
  ru: ['Нисан', 'Ияр', 'Сиван', 'Тамуз', 'Ав', 'Элул', 'Тишрей', 'Хешван', 'Кислев', 'Тевет', 'Шват', 'Адар', 'Адар II'],
  en: ['Nisan', 'Iyar', 'Sivan', 'Tammuz', 'Av', 'Elul', 'Tishrei', 'Cheshvan', 'Kislev', 'Tevet', 'Shevat', 'Adar', 'Adar II'],
  de: ['Nissan', 'Ijar', 'Siwan', 'Tammus', 'Aw', 'Elul', 'Tischri', 'Cheschwan', 'Kislew', 'Tewet', 'Schwat', 'Adar', 'Adar II'],
  uk: ['Нісан', 'Іяр', 'Сіван', 'Тамуз', 'Ав', 'Елул', 'Тішрей', 'Хешван', 'Кіслев', 'Тевет', 'Шват', 'Адар', 'Адар II'],
  he: ['ניסן', 'אייר', 'סיון', 'תמוז', 'אב', 'אלול', 'תשרי', 'חשוון', 'כסלו', 'טבת', 'שבט', 'אדר', 'אדר ב׳'],
};

/** The name of a Hebrew month (nominative): in a leap year the 12th is Adar I. */
export function monthName(month: number, year: number, ui: string): string {
  const l = langOf(ui);
  if (month === months.ADAR_I && HDate.isLeapYear(year)) return l === 'he' ? 'אדר א׳' : l === 'ru' || l === 'uk' ? 'Адар I' : 'Adar I';
  return MONTH_TITLES[l][Math.min(12, Math.max(0, month - 1))];
}

/** The name of a portion (a double one — with a dash) from hebcal's names, joined by «|». */
export function parshaName(hebcal: string, ui: string): string {
  const l = langOf(ui);
  return hebcal
    .split('|')
    .map((n) => {
      const i = parshiot.indexOf(n);
      return i >= 0 ? PARSHA_NAMES[i][l] : n;
    })
    .join('–');
}

/** The name of an event of the day. */
export function eventName(e: CalEvent, ui: string, short = false): string {
  const l = langOf(ui);
  if (e.kind === 'parsha') return parshaName(e.key.slice(7), ui);
  if (e.kind === 'chanukah') {
    if (short) return { ru: 'Ханука', en: 'Chanukah', de: 'Chanukka', he: 'חנוכה', uk: 'Ханука' }[l];
    return { ru: `Ханука · ${e.n}-я свеча`, en: `Chanukah · candle ${e.n}`, de: `Chanukka · ${e.n}. Kerze`, he: `חנוכה · נר ${e.n}`, uk: `Ханука · ${e.n}-а свічка` }[l];
  }
  if (e.kind === 'omer') return { ru: `${e.n}-й день Омера`, en: `Day ${e.n} of the Omer`, de: `${e.n}. Tag des Omer`, he: `יום ${e.n} לעומר`, uk: `${e.n}-й день Омеру` }[l];
  const base = HOLIDAY_NAMES[e.key]?.[l] ?? e.key;
  return e.key === 'mevarchim' && e.n && e.year ? `${base} · ${monthName(e.n, e.year, ui)}` : base;
}

/**
 * The seventh planetary hour of the night of Shabbat (some, by the custom of Chabad, do not make Kiddush then — the
 * Shulchan Aruch of the Alter Rebbe 271:3): 18:00–19:00 of the local mean solar time of the city on Friday.
 */
export function seventhHour(friday: string, s: Pick<Spot, 'lon'>): { from: Date; to: Date } {
  const at = (h: number) => new Date(Math.round((Date.parse(`${friday}T${String(h).padStart(2, '0')}:00:00Z`) - s.lon * 240_000) / 60_000) * 60_000);
  return { from: at(18), to: at(19) };
}
