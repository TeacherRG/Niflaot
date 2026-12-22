/**
 * «Хохма плиа»: игры сайта — практика курса (владелец, 10.12.2026: «используй игры, но систематично»). Каждая игра тренирует одну
 * способность курса; сыгранная игра (то, что засчитывает день серии — `markStudied` на её странице) записывается сюда: дата → игры.
 * Модуль лёгкий — его зовёт habit.ts на каждой странице, без заданий курса (src/core/chochma.ts).
 * localStorage `niflaot:chochma-games` = {"<дата>": ["zip", "chain", …]} — синхронизируется с аккаунтом (mergePractice), 400 дней.
 */
import type { MessageKey } from '../i18n/locales/ru';

export type Skill = 'logic' | 'memory' | 'relations';
export interface CourseGame {
  id: string;
  /** маршрут игры — `#/<id>` */
  href: string;
  skill: Skill;
  /** ключ названия игры в интерфейсе */
  name: MessageKey;
  he: string;
  icon: string;
}
/** порядок — по способностям: логика (планирование, пространство), память, связи слов */
export const COURSE_GAMES: CourseGame[] = [
  { id: 'zip', href: '#/zip', skill: 'logic', name: 'zip.title', he: 'פָּסוּק', icon: '🧩' },
  { id: 'patches', href: '#/patches', skill: 'logic', name: 'patches.short', he: 'טְלָאִים', icon: '🟩' },
  { id: 'ladder', href: '#/ladder', skill: 'logic', name: 'wl.title', he: 'סֻלַּם מִלִּים', icon: '🪜' },
  { id: 'chain', href: '#/chain', skill: 'memory', name: 'ch.title', he: 'שַׁרְשֶׁרֶת', icon: '🔗' },
  { id: 'melt', href: '#/melt', skill: 'memory', name: 'ml.title', he: 'בְּעַל פֶּה', icon: '📜' },
  { id: 'groups', href: '#/groups', skill: 'relations', name: 'grp.title', he: 'רְבִיעִיּוֹת', icon: '🟪' },
  { id: 'word-day', href: '#/word-day', skill: 'relations', name: 'wd.title', he: 'מִלַּת הַיּוֹם', icon: '🔤' },
];
export const CG_KEY = 'niflaot:chochma-games';
export type Practice = Record<string, string[]>;

export function normPractice(v: unknown): Practice {
  const out: Practice = {};
  if (!v || typeof v !== 'object') return out;
  const ids = new Set(COURSE_GAMES.map((g) => g.id));
  for (const [d, x] of Object.entries(v as Record<string, unknown>))
    if (/^\d{4}-\d{2}-\d{2}$/.test(d) && Array.isArray(x)) {
      const games = [...new Set(x.filter((g): g is string => typeof g === 'string' && ids.has(g)))].sort();
      if (games.length) out[d] = games;
    }
  return out;
}
/** the browser's storage and address (this file is also built into the server, which has neither) */
const web = globalThis as unknown as { localStorage?: { getItem(k: string): string | null; setItem(k: string, v: string): void }; location?: { hash: string } };
export function readPractice(): Practice {
  try {
    return normPractice(JSON.parse(web.localStorage?.getItem(CG_KEY) ?? 'null'));
  } catch {
    return {};
  }
}
/** the game of a route (`#/zip`, `#/chain/history/2`), or null */
export function gameOfRoute(hash: string): CourseGame | null {
  const raw = hash.replace(/^#\/?/, '').split(/[/?]/)[0];
  // «Цепочка» на время, вдвоём и с друзьями — та же игра «Цепочка» (одна игра с 22.12.2026)
  const slug = raw === 'chain-duel' ? 'chain' : raw;
  return COURSE_GAMES.find((g) => g.id === slug) ?? null;
}
/** записать: сегодня сыграна игра (зовёт markStudied); возвращает, изменилось ли */
export function notePractice(id: string, today: string, p: Practice = readPractice()): Practice | null {
  if (p[today]?.includes(id)) return null;
  const out: Practice = { ...p, [today]: [...(p[today] ?? []), id].sort() };
  const keys = Object.keys(out).sort();
  for (const k of keys.slice(0, Math.max(0, keys.length - 400))) delete out[k];
  return out;
}
/** markStudied: игра, которая сейчас открыта, — практика курса сегодня */
export function practiceFromPage(today: string) {
  if (!web.location) return;
  const g = gameOfRoute(web.location.hash);
  if (!g) return;
  const p = notePractice(g.id, today);
  if (!p) return;
  try {
    web.localStorage?.setItem(CG_KEY, JSON.stringify(p));
  } catch {}
}
export function mergePractice(a: Practice, b: Practice): Practice {
  const out: Practice = {};
  // последние 400 дней — как notePractice: хранилище аккаунта не растёт годами
  for (const d of [...new Set([...Object.keys(a), ...Object.keys(b)])].sort().slice(-400)) out[d] = [...new Set([...(a[d] ?? []), ...(b[d] ?? [])])].sort();
  return out;
}
/** игры, сыгранные хоть раз; дни практики */
export const gamesPlayed = (p: Practice) => new Set(Object.values(p).flat());
export const practiceDays = (p: Practice) => Object.keys(p).length;
