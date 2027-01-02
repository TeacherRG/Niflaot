import type { Locale } from '../i18n';

/**
 * Torah portions that group the lessons in the menu and the catalog, in Torah order.
 * To add a portion: add it here and set `parsha` on its lessons. `shabbat` — the Shabbat the portion is read
 * (YYYY-MM-DD; the printouts show it as the civil and the Jewish date).
 */
export const PARSHIOT = {
  bereshit: { he: 'בראשית', name: { ru: 'Берейшит', en: 'Bereishit', de: 'Bereschit' }, year: 5787, heYear: 'ה׳תשפ״ז', shabbat: '2026-10-10' },
  noach: { he: 'נח', name: { ru: 'Ноах', en: 'Noach', de: 'Noach' }, year: 5787, heYear: 'ה׳תשפ״ז', shabbat: '2026-10-17' },
  'lech-lecha': { he: 'לך לך', name: { ru: 'Лех леха', en: 'Lech Lecha', de: 'Lech Lecha' }, year: 5787, heYear: 'ה׳תשפ״ז', shabbat: '2026-10-24' },
  vayera: { he: 'וירא', name: { ru: 'Вайера', en: 'Vayeira', de: 'Wajera' }, year: 5787, heYear: 'ה׳תשפ״ז', shabbat: '2026-10-31' },
  'chayei-sarah': { he: 'חיי שרה', name: { ru: 'Хаей Сара', en: 'Chayei Sarah', de: 'Chaje Sara' }, year: 5787, heYear: 'ה׳תשפ״ז', shabbat: '2026-11-07' },
  toldot: { he: 'תולדות', name: { ru: 'Толдот', en: 'Toldot', de: 'Toldot' }, year: 5787, heYear: 'ה׳תשפ״ז', shabbat: '2026-11-14' },
  vayetze: { he: 'ויצא', name: { ru: 'Ваеце', en: 'Vayetzei', de: 'Wajeze' }, year: 5787, heYear: 'ה׳תשפ״ז', shabbat: '2026-11-21' },
  vayishlach: { he: 'וישלח', name: { ru: 'Ваишлах', en: 'Vayishlach', de: 'Wajischlach' }, year: 5787, heYear: 'ה׳תשפ״ז', shabbat: '2026-11-28' },
  vayeshev: { he: 'וישב', name: { ru: 'Ваешев', en: 'Vayeshev', de: 'Wajeschew' }, year: 5787, heYear: 'ה׳תשפ״ז', shabbat: '2026-12-05' },
  miketz: { he: 'מקץ', name: { ru: 'Микец', en: 'Miketz', de: 'Mikez' }, year: 5787, heYear: 'ה׳תשפ״ז', shabbat: '2026-12-12' },
  vayigash: { he: 'ויגש', name: { ru: 'Ваигаш', en: 'Vayigash', de: 'Wajigasch' }, year: 5787, heYear: 'ה׳תשפ״ז', shabbat: '2026-12-19' },
  vayechi: { he: 'ויחי', name: { ru: 'Ваехи', en: 'Vayechi', de: 'Wajechi' }, year: 5787, heYear: 'ה׳תשפ״ז', shabbat: '2026-12-26' },
  shemot: { he: 'שמות', name: { ru: 'Шмот', en: 'Shemot', de: 'Schemot' }, year: 5787, heYear: 'ה׳תשפ״ז', shabbat: '2027-01-02' },
  vaera: { he: 'וארא', name: { ru: 'Ваэра', en: 'Va’era', de: 'Waera' }, year: 5787, heYear: 'ה׳תשפ״ז', shabbat: '2027-01-09' },
  bo: { he: 'בא', name: { ru: 'Бо', en: 'Bo', de: 'Bo' }, year: 5787, heYear: 'ה׳תשפ״ז', shabbat: '2027-01-16' },
} satisfies Record<
  string,
  { he: string; name: Partial<Record<Locale, string>> & { ru: string }; year: number; heYear: string; shabbat: string }
>;

export type ParshaId = keyof typeof PARSHIOT;
