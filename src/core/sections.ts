/**
 * «Мои разделы» и ярлыки разделов (владелец, 15.12.2026: «у нас огромное количество функций — может, человек хочет
 * пользоваться одним-двумя-тремя; ссылка с ярлычком, чтобы отправить именно то, что он хочет — Сидур, игры…»).
 *
 * Ярлык раздела — ссылка `/?app=<id>#/<маршрут>`: с ней страница берёт манифест раздела (`manifest-sec-<id>[-<язык>].webmanifest`,
 * пишет scripts/prerender.ts) — «Установить» ставит на телефон отдельный значок «Сидур», который открывает Сидур.
 * Подборка — `#/my/<id>,<id>…` (MySetPage.tsx): крупные плитки этих разделов; её можно сохранить себе и отправить ссылкой.
 * Чистый модуль: его берёт и сборка.
 */
import { SITE_URL } from './site';

export interface Section {
  id: string;
  /** маршрут приложения без `#/` */
  route: string;
  icon: string;
  he: string;
}

export const SECTIONS: Section[] = [
  { id: 'siddur', route: 'reading/siddur', icon: '🙏', he: 'סִדּוּר' },
  { id: 'tehillim', route: 'reading', icon: '📜', he: 'תְּהִלִּים' },
  { id: 'chumash', route: 'reading/chumash', icon: '📖', he: 'חֻמָּשׁ' },
  { id: 'neviim', route: 'neviim', icon: '🏛️', he: 'נְבִיאִים' },
  { id: 'ketuvim', route: 'ketuvim', icon: '✍️', he: 'כְּתוּבִים' },
  { id: 'turim', route: 'turim', icon: '🔢', he: 'בַּעַל הַטּוּרִים' },
  { id: 'hemshech', route: 'hemshech', icon: '🔥', he: 'חֲסִידוּת' },
  { id: 'tanya', route: 'tanya', icon: '🕯️', he: 'תַּנְיָא' },
  { id: 'rambam', route: 'rambam', icon: '⚖️', he: 'מִשְׁנֵה תּוֹרָה' },
  { id: 'lashon', route: 'lashon', icon: 'א', he: 'לְשׁוֹן הַקֹּדֶשׁ' },
  { id: 'words', route: 'words', icon: '🔤', he: 'מִלִּים' },
  { id: 'games', route: 'games', icon: '🎲', he: 'מִשְׂחָקִים' },
  { id: 'daily', route: 'daily', icon: '✨', he: 'גִּימַטְרִיָּה' },
  { id: 'clock', route: 'clock', icon: '🕰️', he: 'זְמַנִּים' },
  { id: 'dreidel', route: 'dreidel', icon: '🕎', he: 'סְבִיבוֹן' },
  { id: 'mezuzah', route: 'mezuzah', icon: '🚪', he: 'מְזוּזָה' },
  { id: 'cheder', route: 'cheder', icon: '🚂', he: 'חֶדֶר' },
];

const BY_ID = new Map(SECTIONS.map((s) => [s.id, s]));
export const sectionById = (id: string) => BY_ID.get(id);

/** Раздел, к которому относится маршрут: самый длинный подходящий (`reading/siddur/mincha` — Сидур, `reading/23` — Теґилим). */
export function sectionOf(route: string): Section | undefined {
  const r = route.replace(/^#?\/?/, '').split('?')[0];
  let best: Section | undefined;
  for (const s of SECTIONS) if ((r === s.route || r.startsWith(s.route + '/')) && (!best || s.route.length > best.route.length)) best = s;
  return best;
}

/** `siddur,games,xxx,siddur` → известные разделы по порядку, без повторов */
export function parseSet(text: string | undefined): string[] {
  const out: string[] = [];
  for (const id of (text ?? '').split(/[,+]/)) if (BY_ID.has(id) && !out.includes(id)) out.push(id);
  return out;
}

/** Ярлык раздела, открытого сейчас (`?app=`), или undefined */
export function appSection(search = typeof location === 'undefined' ? '' : location.search): Section | undefined {
  const id = new URLSearchParams(search).get('app');
  return id ? BY_ID.get(id) : undefined;
}

/** Манифест для `<link rel="manifest">`: раздела (если открыт ярлык) или всего сайта */
export const manifestHref = (lang: string, sec = appSection()) =>
  `/manifest${sec ? `-sec-${sec.id}` : ''}${lang === 'ru' ? '' : `-${lang}`}.webmanifest`;

/** Ссылка-ярлык раздела: `/?app=siddur&ref=…#/reading/siddur` (маршрут — свой, если открыта страница внутри раздела) */
export const sectionLink = (sec: Section, ref?: string, route = sec.route) =>
  `${SITE_URL}/?app=${sec.id}${ref ? `&ref=${ref}` : ''}#/${route}`;

/** Ссылка на подборку разделов */
export const setLink = (ids: string[], ref?: string) => `${SITE_URL}/${ref ? `?ref=${ref}` : ''}#/my/${ids.join(',')}`;

/* ───── своя подборка: только на этом устройстве ───── */

const KEY = 'niflaot:my-set';
export interface MySet {
  s: string[];
  /** открывать сайт с подборки, а не с главной */
  start: boolean;
}

export function loadMySet(): MySet {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (v && Array.isArray(v.s)) return { s: parseSet(v.s.join(',')), start: v.start !== false };
  } catch {}
  return { s: [], start: true };
}

export function saveMySet(v: MySet) {
  try {
    if (v.s.length) localStorage.setItem(KEY, JSON.stringify({ s: v.s, start: v.start }));
    else localStorage.removeItem(KEY);
  } catch {}
}
