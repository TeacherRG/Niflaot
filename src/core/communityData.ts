/**
 * «Наше сообщество»: the shape of the answer, its check and the small helpers — no browser, no network (so the check script can run them).
 */
export interface Community {
  /** when the Worker counted, ISO */
  updated: string;
  /** countries with enough devices, the biggest first: ISO 3166-1 alpha-2 and the number of devices */
  countries: { id: string; count: number }[];
  /** all the countries with a device, however few */
  countriesTotal: number;
  /** learners — devices that opened the site, all countries (answers from before this field have none) */
  learners: number | null;
  /** visits: today, this week, since the start (answers kept from before this field was added have none) */
  visits: { today: number; week: number; all: number } | null;
  /** hours learned together: today, this week, since the start */
  hours: { today: number; week: number; all: number };
}

const num = (v: unknown, max: number) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= max ? v : null);

/** An answer from the network or from storage, checked: anything off the shape is not used. */
export function normCommunity(raw: unknown): Community | null {
  const r = raw as Partial<Community> | null;
  if (!r || typeof r !== 'object' || typeof r.updated !== 'string' || !Array.isArray(r.countries) || !r.hours) return null;
  const countries: Community['countries'] = [];
  for (const c of r.countries) {
    const count = num(c?.count, 1e9);
    if (typeof c?.id !== 'string' || !/^[A-Z]{2}$/.test(c.id) || count === null || count < 1) return null;
    countries.push({ id: c.id, count });
  }
  const total = num(r.countriesTotal, 300);
  const today = num(r.hours.today, 1e9);
  const week = num(r.hours.week, 1e9);
  const all = num(r.hours.all, 1e9);
  if (total === null || today === null || week === null || all === null) return null;
  const v = (r as { visits?: Community['visits'] }).visits;
  const vt = num(v?.today, 1e10);
  const vw = num(v?.week, 1e10);
  const va = num(v?.all, 1e10);
  const visits = vt !== null && vw !== null && va !== null ? { today: vt, week: vw, all: va } : null;
  const learners = num((r as { learners?: unknown }).learners, 1e9);
  return { updated: r.updated, countries: countries.sort((a, b) => b.count - a.count), countriesTotal: total, learners, visits, hours: { today, week, all } };
}

/** 🇦🇹 from «AT»: two regional-indicator letters */
export function flag(code: string): string {
  return /^[A-Z]{2}$/.test(code) ? String.fromCodePoint(...[...code].map((c) => 0x1f1a5 + c.charCodeAt(0))) : '';
}

/** the name of a country in the language of the site */
export function countryName(code: string, locale: string): string {
  try {
    return new Intl.DisplayNames([locale], { type: 'region' }).of(code) ?? code;
  } catch {
    return code;
  }
}

/** hours with one decimal while small («5,7»), whole later («1 034»); a thousand separator by the locale */
export function formatHours(h: number, locale: string): string {
  return new Intl.NumberFormat(locale, { maximumFractionDigits: h < 100 ? 1 : 0 }).format(h);
}

/** the hours are shown once they are a real number: a small one would only put a newcomer off */
export const MIN_HOURS_SHOWN = 100;
