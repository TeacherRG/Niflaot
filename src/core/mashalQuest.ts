/**
 * Квест «Профессиональной притчи» (MashalQuest.tsx; владелец, 25.12.2026: «в чём квест?»): истории дня и где остановились.
 * Истории — public/maamarim/<маамар>/quest/<NN>.json, собирает scripts/mashal-quest.ts из scripts/data/quest/<NN>.txt.
 * По-немецки — …/quest/de/<NN>.json (исходник — scripts/data/quest/de/<NN>.txt).
 * Начатая игра — `niflaot:mashal-run` (одна, последняя): только на устройстве.
 */
import { root } from './tanakh';
import { dayFile, type MashalLang } from '../maamarim';
import { PROFESSIONS, type ProId } from './mashalRules';

export interface QuestOption {
  /** решение */
  x: string;
  /** к чему оно привело */
  a: string;
}
export interface QuestScene {
  t: string;
  q: string;
  /** первое — верное */
  o: QuestOption[];
  /** находка в журнал */
  clue: string;
}
export interface QuestStory {
  role: string;
  /** подпись полосы: что надвигается — «Вода», «Болезнь» */
  gauge: string;
  scenes: QuestScene[];
}
export interface QuestDay {
  day: number;
  /** в истории есть дверь под печатью (день 2) */
  door?: boolean;
  /** находка сцены i — образ пары map[i] карточки дня */
  map: number[];
  pro: Record<ProId, QuestStory>;
}

export const loadQuest = (id: string, day: number, lang: MashalLang = 'ru'): Promise<QuestDay | null> =>
  fetch(`${root()}maamarim/${id}/quest/${lang === 'ru' ? '' : `${lang}/`}${dayFile(day)}.json`).then(
    (r) => (r.ok ? (r.json() as Promise<QuestDay>).catch(() => null) : null),
    () => null,
  );

const STAGES = ['scene', 'find', 'limit', 'end'] as const;
export type QuestStage = (typeof STAGES)[number];
export interface QuestRun {
  /** `<маамар>:<день>` */
  k: string;
  /** вид записи: до 26.12.2026 здесь лежала прежняя игра из пяти шагов — её продолжить нельзя */
  q: 1;
  pro: ProId;
  stage: QuestStage;
  /** сцена */
  at: number;
  /** решение сцены уже найдено */
  ok: boolean;
  /** решений пришлось менять */
  missed: number;
  /** находок положено к мыслям главы */
  joined: number;
  /** ответ на вопрос главы найден */
  lim: boolean;
}
export const QUEST_RUN_KEY = 'niflaot:mashal-run';
const int = (x: unknown, hi: number) => (typeof x === 'number' && Number.isInteger(x) ? Math.max(0, Math.min(hi, x)) : 0);
/** запись с устройства — проверенной; `n` — сколько в этом дне сцен */
export function parseQuestRun(raw: string | null, k: string, n: number): QuestRun | null {
  try {
    const s = JSON.parse(raw ?? 'null');
    if (!s || s.k !== k || s.q !== 1 || !(PROFESSIONS as readonly string[]).includes(s.pro) || !STAGES.includes(s.stage) || s.stage === 'end' || n < 1) return null;
    return { k, q: 1, pro: s.pro, stage: s.stage, at: int(s.at, n - 1), ok: s.ok === true, missed: int(s.missed, 99), joined: s.stage === 'limit' ? n : int(s.joined, n), lim: s.lim === true };
  } catch {
    return null;
  }
}
export function readQuestRun(k: string, n: number): QuestRun | null {
  try {
    return parseQuestRun(localStorage.getItem(QUEST_RUN_KEY), k, n);
  } catch {
    return null;
  }
}
export function saveQuestRun(r: QuestRun) {
  try {
    localStorage.setItem(QUEST_RUN_KEY, JSON.stringify(r));
  } catch {}
}
export function clearQuestRun() {
  try {
    localStorage.removeItem(QUEST_RUN_KEY);
  } catch {}
}
