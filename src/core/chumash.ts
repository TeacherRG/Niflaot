/**
 * «Хумаш — глава недели по дням» (владелец, 08.12.2026: «Тора должна быть полная, а не только отрывки — полные разделы, разбитые по дням
 * недели»): вся Тора — пять книг (`public/reading/torah/text/<книга>.json`, Ленинградский кодекс, `scripts/fetch-torah.py`), каждая
 * недельная глава — по семи алиёт, как в Хитасе: воскресенье — 1-я алия, понедельник — 2-я … Шабат — 7-я (`getLeyningForParsha`,
 * @hebcal/leyning). Глава недели — та, которую читают в ближайший Шабат (Шабат — праздник: следующая); сдвоенная неделя — обе главы,
 * у каждой своя алия дня; после Йом Кипура и до Симхат Тора — «Ве-зот ґа-браха». Страница — `ChumashPage.tsx`. Раввином не проверено.
 */
import { HDate, parshiot, Sedra } from '@hebcal/core';
import { getLeyningForParsha } from '@hebcal/leyning';
import { TORAH_BOOKS, type TorahBook } from './torahReading';

/** названия 54 глав по-русски и по-немецки — в порядке `parshiot` @hebcal/core (en — оттуда же) */
const RU = [
  'Берешит', 'Ноах', 'Лех леха', 'Ваера', 'Хаей Сара', 'Толдот', 'Ваеце', 'Ваишлах', 'Ваешев', 'Микец', 'Ваигаш', 'Ваехи',
  'Шмот', 'Ваэра', 'Бо', 'Бешалах', 'Итро', 'Мишпатим', 'Трума', 'Тецаве', 'Ки тиса', 'Ваякґель', 'Пкудей',
  'Ваикра', 'Цав', 'Шмини', 'Тазриа', 'Мецора', 'Ахарей мот', 'Кдошим', 'Эмор', 'Беґар', 'Бехукотай',
  'Бемидбар', 'Насо', 'Беґаалотха', 'Шлах', 'Корах', 'Хукат', 'Балак', 'Пинхас', 'Матот', 'Масэй',
  'Дварим', 'Ваэтханан', 'Экев', 'Рээ', 'Шофтим', 'Ки теце', 'Ки таво', 'Ницавим', 'Ваелех', 'Ґаазину', 'Ве-зот ґа-браха',
];
const DE = [
  'Bereschit', 'Noach', 'Lech Lecha', 'Wajera', 'Chaje Sara', 'Toldot', 'Wajeze', 'Wajischlach', 'Wajeschew', 'Mikez', 'Wajigasch', 'Wajechi',
  'Schemot', 'Waera', 'Bo', 'Beschalach', 'Jitro', 'Mischpatim', 'Teruma', 'Tezawe', 'Ki Tissa', 'Wajakhel', 'Pekudej',
  'Wajikra', 'Zaw', 'Schemini', 'Tasria', 'Mezora', 'Acharej Mot', 'Kedoschim', 'Emor', 'Behar', 'Bechukotaj',
  'Bamidbar', 'Nasso', 'Behaalotcha', 'Schelach', 'Korach', 'Chukat', 'Balak', 'Pinchas', 'Matot', 'Masej',
  'Dewarim', 'Waetchanan', 'Ekew', 'Re’e', 'Schoftim', 'Ki Teze', 'Ki Tawo', 'Nizawim', 'Wajelech', 'Haasinu', 'We-sot ha-Bracha',
];

export const PARSHA_COUNT = parshiot.length;
/** адрес главы: «lech-lecha», «chayei-sara», «haazinu» */
export const parshaSlug = (i: number) => parshiot[i].toLowerCase().replace(/['’]/g, '').replace(/\s+/g, '-');
export const parshaIndex = (slug: string) => parshiot.findIndex((_, i) => parshaSlug(i) === slug);

export interface Aliyah {
  /** 1–7 */
  n: number;
  k: TorahBook;
  b: string;
  e: string;
}
export interface ParshaInfo {
  i: number;
  en: string;
  he: string;
  aliyot: Aliyah[];
}

const infos = new Map<number, ParshaInfo>();
export function parshaInfo(i: number): ParshaInfo {
  let got = infos.get(i);
  if (!got) {
    const x = getLeyningForParsha(parshiot[i]) as unknown as { name: { en: string; he: string }; fullkriyah: Record<string, { k: string; b: string; e: string }> };
    const aliyot: Aliyah[] = [];
    for (let n = 1; n <= 7; n++) {
      const a = x.fullkriyah[String(n)];
      if (a && (TORAH_BOOKS as readonly string[]).includes(a.k)) aliyot.push({ n, k: a.k as TorahBook, b: a.b, e: a.e });
    }
    got = { i, en: x.name.en, he: x.name.he, aliyot };
    infos.set(i, got);
  }
  return got;
}

export function parshaName(i: number, lang: 'ru' | 'en' | 'de' | 'he' | 'uk'): string {
  if (lang === 'he') return parshaInfo(i).he;
  if (lang === 'en') return parshaInfo(i).en;
  return (lang === 'de' ? DE : RU)[i];
}

const atNoon = (iso: string) => new Date(`${iso}T12:00:00`);
const isoOf = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const addDays = (iso: string, n: number) => {
  const d = atNoon(iso);
  d.setDate(d.getDate() + n);
  return isoOf(d);
};

/** день учёбы: воскресенье — 1 … Шабат — 7 */
export const dayOfWeek = (iso: string) => atNoon(iso).getDay() + 1;

/** главы недели, в которую входит `iso` (1 или 2 номера в `parshiot`) */
export function weekParshiot(iso: string, il: boolean): number[] {
  const hd = new HDate(atNoon(iso));
  // после Йом Кипура и до Симхат Тора учат «Ве-зот ґа-браха» (обычай Хитаса)
  if (hd.getMonth() === 7 && hd.getDate() >= 11 && hd.getDate() <= (il ? 22 : 23)) return [PARSHA_COUNT - 1];
  let sat = addDays(iso, 6 - atNoon(iso).getDay());
  for (let w = 0; w < 6; w++, sat = addDays(sat, 7)) {
    const h = new HDate(atNoon(sat));
    const got = new Sedra(h.getFullYear(), il).lookup(h);
    if (got.chag) continue;
    const idx = got.parsha.map((p) => parshiot.indexOf(p)).filter((x) => x >= 0);
    if (idx.length) return idx;
  }
  return [0];
}

/**
 * Комментарии к Хумашу (владелец, 08.12.2026: «Тора с Раши и с Бааль ґа-Турим полным»): `public/reading/torah/comm/<набор>/<книга>.json`
 * = {"<глава>:<стих>": [комментарий, …]}, собирает `scripts/fetch-chumash-comm.py` из выгрузки Sefaria. Раши — иврит (PD), английский
 * Metsudah (CC-BY), немецкий Бамбергера (PD, только Берешит); «Кицур Бааль ґа-Турим» — только иврит (PD). Полного «Бааль ґа-Турима»
 * в открытых изданиях нет. Русского перевода нет — русский сайт показывает английский Раши с пометкой.
 */
export type CommSet = 'rashi-he' | 'rashi-en' | 'rashi-de' | 'turim-he';
export type CommBook = Record<string, string[]>;
/** немецкий Раши есть только к Берешит */
export const RASHI_DE_BOOKS: readonly TorahBook[] = ['Genesis'];
const comms = new Map<string, Promise<CommBook>>();
export function loadComm(set: CommSet, k: TorahBook): Promise<CommBook> {
  const key = `${set}/${k}`;
  let got = comms.get(key);
  if (!got) {
    got = fetch(`/reading/torah/comm/${key}.json`).then((r) => {
      if (!r.ok) throw new Error(`${key}: ${r.status}`);
      return r.json() as Promise<CommBook>;
    });
    got.catch(() => comms.delete(key));
    comms.set(key, got);
  }
  return got;
}
/** язык перевода Раши для языка сайта: ru, uk, he — английский; de — немецкий, где он есть */
export const rashiTr = (locale: string, k: TorahBook): 'en' | 'de' => (locale === 'de' && RASHI_DE_BOOKS.includes(k) ? 'de' : 'en');

/**
 * Разбор слов Хумаша для окошка над словом (владелец, 08.12.2026: «перевод по нажатию на слова в Торе с Раши»):
 * `public/reading/torah/words/<книга>.json` = {"<глава>:<стих>": [«приставки|номер|окончание» | 0, …]} — по словам текста через
 * пробел и макаф, как `v` дня Пророков (`scripts/fetch-words.py torah`, Open Scriptures, CC BY 4.0).
 */
export type TorahWords = Record<string, (string | 0)[]>;
const torahWords = new Map<TorahBook, Promise<TorahWords>>();
export function loadTorahWords(k: TorahBook): Promise<TorahWords> {
  let got = torahWords.get(k);
  if (!got) {
    got = fetch(`/reading/torah/words/${k}.json`).then((r) => {
      if (!r.ok) throw new Error(`${k}: ${r.status}`);
      return r.json() as Promise<TorahWords>;
    });
    got.catch(() => torahWords.delete(k));
    torahWords.set(k, got);
  }
  return got;
}
