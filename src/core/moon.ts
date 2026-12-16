import { HDate, Molad, months } from '@hebcal/core';

/**
 * Луна и Кидуш Левана — из приложения «Пеле Шаон» (`MoonTracker`, `KiddushLevanaRules`; владелец, 16.12.2026: «возьми из
 * Пеле Шаон компас на Йерушалаим и Луну»). Положение Луны — формулы П. Шлютера с главными возмущениями (в «Пеле Шаон»
 * сверены с ephem: азимут и высота — до 0,2°, освещённость — 0,25 %). Раввином не проверено.
 */
export interface MoonPos {
  /** 0 — север, 90 — восток */
  azimuth: number;
  /** над горизонтом, градусы (с параллаксом) */
  altitude: number;
  /** освещённая доля диска 0…1 */
  illumination: number;
  /** растущая (после молада) */
  waxing: boolean;
}

const rad = (x: number) => (x * Math.PI) / 180;
const deg = (x: number) => (x * 180) / Math.PI;
const sinD = (x: number) => Math.sin(rad(x));
const cosD = (x: number) => Math.cos(rad(x));
const norm = (x: number) => ((x % 360) + 360) % 360;

export function moonPosition(at: Date, latDeg: number, lonDeg: number): MoonPos {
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
  const illum = (1 - cosD(lat) * cosD(lon - ls)) / 2;
  return { azimuth: az, altitude: alt, illumination: illum, waxing: norm(lon - ls) < 180 };
}

/** Направление и расстояние до Храмовой горы: начальный азимут дуги большого круга и км (Брахот 30а; Орах хаим 94:1). */
export function jerusalemBearing(lat: number, lon: number): { azimuth: number; km: number } {
  const la1 = rad(lat);
  const la2 = rad(31.7781);
  const dl = rad(35.2354 - lon);
  const y = Math.sin(dl) * Math.cos(la2);
  const x = Math.cos(la1) * Math.sin(la2) - Math.sin(la1) * Math.cos(la2) * Math.cos(dl);
  const azimuth = norm(deg(Math.atan2(y, x)));
  const km = 2 * 6371 * Math.asin(Math.sqrt(Math.sin((la2 - la1) / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dl / 2) ** 2));
  return { azimuth, km };
}

/** 0–7: С, СВ, В, ЮВ, Ю, ЮЗ, З, СЗ */
export const compassPoint = (az: number) => Math.round(norm(az) / 45) % 8;

const HOUR = 3_600_000;
/** Молад месяца (по среднему времени Йерушалаима, UTC+2:20:56, как KosherJava). */
export function moladOf(year: number, month: number): Date {
  const ml = new Molad(year, month);
  const rc = new HDate(1, month, year).greg();
  const base = Date.UTC(rc.getFullYear(), rc.getMonth(), rc.getDate());
  for (let k = -4; k <= 2; k++) {
    const day = new Date(base + k * 24 * HOUR);
    if (day.getUTCDay() !== ml.getDow()) continue;
    const ms = ml.getHour() * HOUR + ml.getMinutes() * 60_000 + (ml.getChalakim() * 10_000) / 3;
    return new Date(day.getTime() + ms - (2 * 3600 + 20 * 60 + 56) * 1000);
  }
  return new Date(rc.getTime());
}

const MONTH = (29 * 24 + 12) * HOUR + 44 * 60_000 + 10_000; // 29 д. 12 ч. 793 хал.
/**
 * Окно Кидуш Левана месяца по обычаю Хабада: с 7 суток после молада до середины между моладами; в Ав — после 9-го,
 * в Тишрей — после Йом Кипура (с 11-го). Ночью, не в вечер Шабата и Йом Това — это решает страница (сайт тогда закрыт).
 */
export function kiddushLevanaWindow(year: number, month: number): { start: Date; end: Date } {
  const molad = moladOf(year, month);
  let start = new Date(molad.getTime() + 7 * 24 * HOUR);
  const end = new Date(molad.getTime() + MONTH / 2);
  const after = month === months.AV ? 10 : month === months.TISHREI ? 11 : 0;
  if (after) {
    const d = new HDate(after, month, year).greg();
    const eve = new Date(d.getTime() - 6 * HOUR); // вечер накануне (приблизительно; страница всё равно ждёт выхода звёзд)
    if (eve > start) start = eve;
  }
  return { start, end };
}

/** Окно этого или следующего месяца, которое ещё не кончилось к `now`. */
export function nextKiddushLevana(now: Date): { start: Date; end: Date } {
  const hd = new HDate(now);
  let y = hd.getFullYear();
  let m = hd.getMonth();
  for (let k = 0; k < 3; k++) {
    const w = kiddushLevanaWindow(y, m);
    if (w.end > now) return w;
    const next = new HDate(1, m, y).add(32, 'd');
    y = next.getFullYear();
    m = next.getMonth();
  }
  return kiddushLevanaWindow(y, m);
}
