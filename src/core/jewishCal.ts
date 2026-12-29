/**
 * Еврейский календарь «Часов» (`#/clock/calendar`, JewishCalendar.tsx) — как в приложении «Пеле Шаон» (`JewishCal.kt`; владелец,
 * 29.12.2026: «при нажатии на дату вверху экрана должен появиться календарь… там всё есть»): еврейский месяц, праздники, посты, Рош
 * Ходеш, глава недели, Омер, Ханука и даты Хабада. Израильские современные дни не показываются. Без отображения; проверка — check-clock.ts.
 */
import { flags, HDate, HebrewCalendar, months, parshiot, Sedra } from '@hebcal/core';
import { addDays } from './clock';
import { CHANUKAH, EVENT_NAMES, OMER, PARSHA_NAMES, monthTitle, type CalLang, type EventKey } from './jewishCalNames';

export type CalKind = 'holiday' | 'erev' | 'fast' | 'minor' | 'roshChodesh' | 'chabad' | 'parsha' | 'special' | 'omer' | 'chanukah';
/** `n` — день Омера, свеча Хануки, месяц, который благословляют; `p` — номера глав недели */
export interface CalEvent {
  kind: CalKind;
  key: EventKey | 'parsha' | 'omer' | 'chanukah';
  n?: number;
  leap?: boolean;
  p?: number[];
}
export interface CalDay {
  iso: string;
  day: number;
  /** нисан — 1 … адар II — 13 */
  month: number;
  year: number;
  leap: boolean;
  /** 0 — воскресенье … 6 — Шабат */
  wd: number;
  events: CalEvent[];
  /** Шабат, Йом Тов, Йом Кипур */
  holy: boolean;
}

const hd = (iso: string) => new HDate(new Date(`${iso}T12:00:00`));
const { NISAN, IYYAR, SIVAN, TAMUZ, AV, ELUL, TISHREI, CHESHVAN, KISLEV, TEVET, SHVAT, ADAR_I, ADAR_II } = months;

/** освобождения, дни рождения и йорцайты Ребе — общеизвестные даты Хабада */
const CHABAD: [number, number, EventKey][] = [
  [KISLEV, 10, 'chabad_10_kislev'],
  [KISLEV, 19, 'chabad_19_kislev'],
  [TEVET, 24, 'chabad_24_teves'],
  [SHVAT, 10, 'chabad_10_shevat'],
  [NISAN, 2, 'chabad_2_nissan'],
  [NISAN, 11, 'chabad_11_nissan'],
  [TAMUZ, 3, 'chabad_3_tammuz'],
  [TAMUZ, 12, 'chabad_12_tammuz'],
  [ELUL, 18, 'chabad_18_elul'],
  [CHESHVAN, 20, 'chabad_20_cheshvan'],
];
const SPECIAL: [RegExp, EventKey][] = [
  [/Shekalim/, 'special_SHKALIM'],
  [/Zachor/, 'special_ZACHOR'],
  [/Parah/, 'special_PARA'],
  [/HaChodesh/, 'special_HACHODESH'],
  [/Shuva/, 'special_SHUVA'],
  [/Shirah/, 'special_SHIRA'],
  [/HaGadol/, 'special_HAGADOL'],
  [/Chazon/, 'special_CHAZON'],
  [/Nachamu/, 'special_NACHAMU'],
];
/** Йом Тов — когда работать нельзя */
const CHAG = new Set<EventKey>(['pesach', 'shavuos', 'rosh_hashana', 'yom_kippur', 'sukkot', 'shemini_atzeret', 'simchat_torah']);

/** праздник, канун или пост дня; пост, выпавший на Шабат, — в воскресенье (Эстер — в четверг) */
function festival(m: number, d: number, wd: number, leap: boolean, il: boolean): [CalKind, EventKey] | null {
  const sun = wd === 0;
  const sat = wd === 6;
  const moved = (day: number) => (d === day && !sat) || (d === day + 1 && sun);
  const lastAdar = leap ? ADAR_II : ADAR_I;
  if (m === NISAN) {
    if (d === 14) return ['erev', 'erev_pesach'];
    if (d === 15 || d === 21 || (!il && (d === 16 || d === 22))) return ['holiday', 'pesach'];
    if (d > 15 && d < 21) return ['holiday', 'chol_hamoed_pesach'];
  }
  if (m === IYYAR && d === 14) return ['minor', 'pesach_sheni'];
  if (m === IYYAR && d === 18) return ['minor', 'lag_baomer'];
  if (m === SIVAN && d === 5) return ['erev', 'erev_shavuos'];
  if (m === SIVAN && (d === 6 || (!il && d === 7))) return ['holiday', 'shavuos'];
  if (m === TAMUZ && moved(17)) return ['fast', 'tammuz_17'];
  if (m === AV && moved(9)) return ['fast', 'tisha_beav'];
  if (m === AV && d === 15) return ['minor', 'tu_beav'];
  if (m === ELUL && d === 29) return ['erev', 'erev_rosh_hashana'];
  if (m === TISHREI) {
    if (d <= 2) return ['holiday', 'rosh_hashana'];
    if (moved(3)) return ['fast', 'tzom_gedalya'];
    if (d === 9) return ['erev', 'erev_yom_kippur'];
    if (d === 10) return ['holiday', 'yom_kippur'];
    if (d === 14) return ['erev', 'erev_sukkot'];
    if (d === 15 || (!il && d === 16)) return ['holiday', 'sukkot'];
    if (d > 15 && d < 21) return ['holiday', 'chol_hamoed_sukkot'];
    if (d === 21) return ['holiday', 'hoshana_rabba'];
    if (d === 22) return ['holiday', 'shemini_atzeret'];
    if (d === 23 && !il) return ['holiday', 'simchat_torah'];
  }
  if (m === TEVET && d === 10) return ['fast', 'teves_10'];
  if (m === SHVAT && d === 15) return ['minor', 'tu_bishvat'];
  if (m === lastAdar) {
    if ((d === 13 && !sat) || (d === 11 && wd === 4)) return ['fast', 'taanit_esther'];
    if (d === 14) return ['holiday', 'purim'];
    if (d === 15) return ['holiday', 'shushan_purim'];
  } else if (m === ADAR_I) {
    if (d === 14) return ['minor', 'purim_katan'];
    if (d === 15) return ['minor', 'shushan_purim_katan'];
  }
  return null;
}

const sedras = new Map<string, Sedra>();
const known = new Map<string, CalDay>();
export function calDay(iso: string, il: boolean): CalDay {
  const id = `${il}${iso}`;
  const got = known.get(id);
  if (got) return got;
  const h = hd(iso);
  const [day, month, year, leap, wd] = [h.getDate(), h.getMonth(), h.getFullYear(), h.isLeapYear(), h.getDay()];
  const events: CalEvent[] = [];
  const f = festival(month, day, wd, leap, il);
  if (f) events.push({ kind: f[0], key: f[1] });
  const candle = h.abs() - new HDate(25, KISLEV, month === TEVET || month === KISLEV ? year : year - 1).abs() + 1;
  if (candle >= 1 && candle <= 8) events.push({ kind: 'chanukah', key: 'chanukah', n: candle });
  if (day === 30 || (day === 1 && month !== TISHREI)) events.push({ kind: 'roshChodesh', key: 'rosh_chodesh' });
  const omer = h.abs() - new HDate(15, NISAN, year).abs();
  if (omer >= 1 && omer <= 49) events.push({ kind: 'omer', key: 'omer', n: omer });
  for (const [m, d, key] of CHABAD) if (m === month && d === day) events.push({ kind: 'chabad', key });
  if (wd === 6) {
    let s = sedras.get(`${il}${year}`);
    if (!s) sedras.set(`${il}${year}`, (s = new Sedra(year, il)));
    const r = s.lookup(h);
    if (!r.chag) events.push({ kind: 'parsha', key: 'parsha', p: r.parsha.map((name) => parshiot.indexOf(name)) });
    for (const e of HebrewCalendar.getHolidaysOnDate(h, il) ?? [])
      if (e.getFlags() & flags.SPECIAL_SHABBAT) {
        const k = SPECIAL.find(([re]) => re.test(e.getDesc()));
        if (k) events.push({ kind: 'special', key: k[1] });
      }
    if (day >= 23 && day <= 29 && month !== ELUL) {
      const next = new HDate(h.abs() + h.daysInMonth() - day + 1);
      events.push({ kind: 'special', key: 'mevarchim', n: next.getMonth(), leap: next.isLeapYear() });
    }
  }
  const out: CalDay = { iso, day, month, year, leap, wd, events, holy: wd === 6 || (!!f && CHAG.has(f[1])) };
  known.set(id, out);
  return out;
}

/** Все дни еврейского месяца, в котором стоит `iso`. */
export function monthOf(iso: string, il: boolean): CalDay[] {
  const h = hd(iso);
  const first = addDays(iso, 1 - h.getDate());
  return Array.from({ length: h.daysInMonth() }, (_, k) => calDay(addDays(first, k), il));
}

/** Свечи этим вечером: до заката; или, между двумя святыми днями, — после выхода звёзд; или нет. Йом Тов в пятницу — до заката. */
export function candlesOf(iso: string, il: boolean): 'before' | 'after' | null {
  const d = calDay(iso, il);
  if (!calDay(addDays(iso, 1), il).holy) return null;
  return !d.holy || d.wd === 5 ? 'before' : 'after';
}

/** Ближайшие праздники, посты и даты Хабада; многодневный праздник — одной строкой. */
export function upcoming(from: string, il: boolean, count = 8): [string, CalEvent][] {
  const out: [string, CalEvent][] = [];
  let prev = new Set<string>();
  for (let n = 0; n < 200 && out.length < count; n++) {
    const iso = addDays(from, n);
    const d = calDay(iso, il);
    for (const e of d.events) {
      if (!['holiday', 'fast', 'chabad', 'chanukah', 'minor'].includes(e.kind) || (n && prev.has(e.key))) continue;
      if (out.some(([at, x]) => x.key === e.key && at > addDays(iso, -9))) continue;
      out.push([iso, e]);
    }
    prev = new Set(d.events.map((e) => e.key));
  }
  return out.slice(0, count);
}

const at = (names: readonly string[], lang: CalLang) => names[(['ru', 'en', 'de', 'uk', 'he'] as const).indexOf(lang)];
/** `short` — «Ханука» без номера свечи (список ближайших дат) */
export function eventName(e: CalEvent, lang: CalLang, short = false): string {
  if (e.key === 'parsha') return e.p!.map((i) => at(PARSHA_NAMES[i], lang)).join('–');
  if (e.key === 'omer') return OMER[lang](e.n!);
  if (e.key === 'chanukah') return short ? CHANUKAH[lang](1).split(' · ')[0] : CHANUKAH[lang](e.n!);
  const name = at(EVENT_NAMES[e.key], lang);
  return e.key === 'mevarchim' ? `${name} · ${monthTitle(e.n!, !!e.leap, lang)}` : name;
}
