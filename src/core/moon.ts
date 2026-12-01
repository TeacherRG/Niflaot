/**
 * The Moon and Kiddush Levana — from the app «Пеле Шаон» (`KiddushLevana.kt`, synced 01.12.2026), and the way to Jerusalem.
 *
 * Where the Moon is: azimuth (0 — north, 90 — east), altitude (no refraction, with parallax) and the lit part of the disc,
 * by P. Schlyter's formulas with the main perturbations (checked there against `ephem`: within 0.2°, 0.25 %).
 *
 * When Kiddush Levana is said — by the community: Chabad and Sefardim — from 7 days after the molad, Litvish (Rema) — from 3;
 * until the middle between the molads (Ashkenazim) or 15 days (Sefardim); at night, after nightfall; not on the eve of Shabbat
 * and Yom Tov (the night after them, once they are out — yes); in Av — after the 9th, in Tishrei — after Yom Kippur; and only
 * when the Moon is at least 5° up. Not checked by a rabbi — the page says «ask the rabbi of the community».
 */
import { calculateMolad, getMoladAsDate, HDate, months } from '@hebcal/core';
import { addDays, dayKind, halfOf, isoIn, restAt, timesOf, type Spot } from './clock';

const rad = (x: number) => (x * Math.PI) / 180;
const deg = (x: number) => (x * 180) / Math.PI;
const sinD = (x: number) => Math.sin(rad(x));
const cosD = (x: number) => Math.cos(rad(x));
const norm = (x: number) => ((x % 360) + 360) % 360;

export interface MoonPosition {
  azimuth: number;
  altitude: number;
  illumination: number;
}

export function moonPosition(at: Date, latDeg: number, lonDeg: number): MoonPosition {
  const jd = at.getTime() / 86_400_000 + 2440587.5;
  const d = jd - 2451543.5;
  const n = 125.1228 - 0.0529538083 * d;
  const i = 5.1454;
  const w = 318.0634 + 0.1643573223 * d;
  const a = 60.2666;
  const e = 0.0549;
  const m = norm(115.3654 + 13.0649929509 * d);
  const ws = 282.9404 + 4.70935e-5 * d;
  const ms = norm(356.047 + 0.9856002585 * d);
  const es = 0.016709 - 1.151e-9 * d;

  let ea = m + deg(e * sinD(m) * (1 + e * cosD(m)));
  for (let k = 0; k < 5; k++) ea -= (ea - deg(e * sinD(ea)) - m) / (1 - e * cosD(ea));
  const xv = a * (cosD(ea) - e);
  const yv = a * Math.sqrt(1 - e * e) * sinD(ea);
  const v = deg(Math.atan2(yv, xv));
  let r = Math.hypot(xv, yv);
  const xh = r * (cosD(n) * cosD(v + w) - sinD(n) * sinD(v + w) * cosD(i));
  const yh = r * (sinD(n) * cosD(v + w) + cosD(n) * sinD(v + w) * cosD(i));
  const zh = r * sinD(v + w) * sinD(i);
  let lon = deg(Math.atan2(yh, xh));
  let lat = deg(Math.atan2(zh, Math.hypot(xh, yh)));

  const eSun = ms + deg(es * sinD(ms) * (1 + es * cosD(ms)));
  const ls = norm(deg(Math.atan2(Math.sqrt(1 - es * es) * sinD(eSun), cosD(eSun) - es)) + ws);

  const lm = n + w + m;
  const dd = lm - ls;
  const f = lm - n;
  lon +=
    -1.274 * sinD(m - 2 * dd) + 0.658 * sinD(2 * dd) - 0.186 * sinD(ms) - 0.059 * sinD(2 * m - 2 * dd) - 0.057 * sinD(m - 2 * dd + ms) +
    0.053 * sinD(m + 2 * dd) + 0.046 * sinD(2 * dd - ms) + 0.041 * sinD(m - ms) - 0.035 * sinD(dd) - 0.031 * sinD(m + ms) -
    0.015 * sinD(2 * f - 2 * dd) + 0.011 * sinD(m - 4 * dd);
  lat += -0.173 * sinD(f - 2 * dd) - 0.055 * sinD(m - f - 2 * dd) - 0.046 * sinD(m + f - 2 * dd) + 0.033 * sinD(f + 2 * dd) + 0.017 * sinD(2 * m + f);
  r += -0.58 * cosD(m - 2 * dd) - 0.46 * cosD(2 * dd);

  const ecl = 23.4393 - 3.563e-7 * d;
  const xe = cosD(lon) * cosD(lat);
  const ye = cosD(ecl) * sinD(lon) * cosD(lat) - sinD(ecl) * sinD(lat);
  const ze = sinD(ecl) * sinD(lon) * cosD(lat) + cosD(ecl) * sinD(lat);
  const ra = norm(deg(Math.atan2(ye, xe)));
  const dec = deg(Math.atan2(ze, Math.hypot(xe, ye)));

  const gmst = norm(280.46061837 + 360.98564736629 * (jd - 2451545.0));
  const ha = norm(gmst + lonDeg - ra);
  let alt = deg(Math.asin(sinD(latDeg) * sinD(dec) + cosD(latDeg) * cosD(dec) * cosD(ha)));
  alt -= deg(Math.asin(1 / r)) * cosD(alt);
  const az = norm(deg(Math.atan2(sinD(ha), cosD(ha) * sinD(latDeg) - Math.tan(rad(dec)) * cosD(latDeg))) + 180);
  return { azimuth: az, altitude: alt, illumination: (1 - cosD(lat) * cosD(lon - ls)) / 2 };
}

/** The way to the Temple Mount: the first bearing of the great circle (0 — north) and the distance, km. */
export function jerusalemBearing(lat: number, lon: number): { azimuth: number; km: number } {
  const la1 = rad(lat);
  const la2 = rad(31.7781);
  const dl = rad(35.2354 - lon);
  const y = Math.sin(dl) * Math.cos(la2);
  const x = Math.cos(la1) * Math.sin(la2) - Math.sin(la1) * Math.cos(la2) * Math.cos(dl);
  const km = 2 * 6371 * Math.asin(Math.sqrt(Math.sin((la2 - la1) / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dl / 2) ** 2));
  return { azimuth: norm(deg(Math.atan2(y, x))), km };
}

/** The side of the world of an azimuth: 16 points (ru, en, de), 8 (uk, he). */
export function compassName(az: number, lang: string): string {
  const i16 = Math.floor(norm(az + 11.25) / 22.5) % 16;
  const i8 = Math.floor(norm(az + 22.5) / 45) % 8;
  if (lang === 'uk') return ['Пн', 'ПнСх', 'Сх', 'ПдСх', 'Пд', 'ПдЗх', 'Зх', 'ПнЗх'][i8];
  if (lang === 'he') return ['צפון', 'צפון־מזרח', 'מזרח', 'דרום־מזרח', 'דרום', 'דרום־מערב', 'מערב', 'צפון־מערב'][i8];
  if (lang === 'ru') return ['С', 'ССВ', 'СВ', 'ВСВ', 'В', 'ВЮВ', 'ЮВ', 'ЮЮВ', 'Ю', 'ЮЮЗ', 'ЮЗ', 'ЗЮЗ', 'З', 'ЗСЗ', 'СЗ', 'ССЗ'][i16];
  if (lang === 'de') return ['N', 'NNO', 'NO', 'ONO', 'O', 'OSO', 'SO', 'SSO', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'][i16];
  return ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'][i16];
}

// ——— the molad ———

const atNoon = (iso: string) => new Date(`${iso}T12:00:00`);
const HOUR = 3_600_000;
const DAY = 24 * HOUR;

/** The molad of a Hebrew month: as it is announced (Jerusalem time — day, hour, minute, parts) and as a moment. */
export function moladOf(year: number, month: number) {
  const m = calculateMolad(year, month);
  return { hdate: m.hdate, hour: m.hour, minutes: m.minutes, chalakim: m.chalakim, at: new Date(getMoladAsDate(m).epochMilliseconds) };
}

/** The window of Kiddush Levana of the Hebrew month of the calendar day `iso` [start, end). */
export function klWindow(iso: string, minhag: Spot['minhag'] = 'chabad'): { start: Date; end: Date } {
  const h = new HDate(atNoon(iso));
  const molad = moladOf(h.getFullYear(), h.getMonth()).at.getTime();
  const start = molad + (minhag === 'litvish' ? 3 : 7) * DAY;
  // half of 29 days 12 hours 793 parts: 14 d 18 h 22 min 1⅔ s
  const end = minhag === 'sefardi' ? molad + 15 * DAY : molad + 14 * DAY + 18 * HOUR + 22 * 60_000 + 1667;
  return { start: new Date(start), end: new Date(end) };
}

/** May Kiddush Levana be said in the evening of this calendar day (the Jewish day of the next one)? */
export function klEveningAllowed(evening: string, s: Spot): boolean {
  const next = addDays(evening, 1);
  const kind = dayKind(next, s.il);
  if (kind === 'shabbat' || kind === 'chag' || kind === 'yomKippur') return false;
  const h = new HDate(atNoon(next));
  if (h.getMonth() === months.AV && h.getDate() < 10) return false;
  if (h.getMonth() === months.TISHREI && h.getDate() < 11) return false;
  return true;
}

export interface KlNow {
  /** the Jewish date of the night (the calendar day after the evening) */
  iso: string;
  end: Date;
  moon: MoonPosition;
}

/** Now is a night when Kiddush Levana may be said (and the Moon is up); else null. */
export function klNow(now: Date, s: Spot): KlNow | null {
  const half = halfOf(now, s);
  if (!half || half.day) return null;
  const evening = isoIn(half.start, s.zone);
  if (!klEveningAllowed(evening, s)) return null;
  const { start, end } = klWindow(addDays(evening, 1), s.minhag);
  if (now < start || now >= end) return null;
  const tzeit = timesOf(evening, s).tzeit;
  if (!tzeit || now < tzeit) return null;
  // the evening after Shabbat or a festival: not until they are out
  if (restAt(now, s, false)) return null;
  const moon = moonPosition(now, s.lat, s.lon);
  if (moon.altitude < 5) return null;
  return { iso: addDays(evening, 1), end, moon };
}
