/**
 * «Проверь себя» к «Рассказам Танаха» (владелец, 28.12.2026: «напиши вопросы для самопроверки, и на основе них можно делать
 * викторины по Танаху для детей и взрослых, и тоже правда-ложь»): 5 вопросов к каждому рассказу —
 * public/stories/quiz/<n>.json, верный вариант первый (на экране перемешаны, всегда одинаково), `p` — часть рассказа, где
 * сказан ответ, `h: 1` — труднее (таких два), `e` — одно предложение после ответа. Проверка — scripts/check-story-quiz.ts.
 *
 * Из тех же вопросов — колоды «Викторины вместе» и «Правды или лжи» (src/core/quizDecks.ts): детям — три лёгких к каждому
 * рассказу (`stories-<набор>`), взрослым — все пять (`stories-<набор>-plus`). Книги, где рассказов мало, — в одном наборе (STORY_SETS).
 *
 * Результаты — `niflaot:stories-quiz` = {<номер>: {p, best, n}}, как «Вопросы к отрывку»; синхронизируются (`mergeQuiz`).
 */
import { useState } from 'react';
import { root } from './tanakh';
import { markStudied } from './habit';
import { earn } from './coins';
import { readJSON, writeJSON } from './storage';
import type { QuizResult } from './academy';
import type { StoriesIndex, StoryLang, StoryMeta } from './stories';

type T3 = Record<StoryLang, string>;
export interface StoryQuestion {
  p: number;
  h?: 1;
  q: T3;
  o: T3[];
  e: T3;
}
/** наборы вопросов для игр: id, номера книг в index.json и — у Теґилим, где рассказов много, — какая это треть (в колоде не больше 80 вопросов) */
export const STORY_SETS: [string, number[], number?][] = [
  ['joshua', [0]],
  ['judges', [1]],
  ['samuel-1', [2]],
  ['samuel-2', [3]],
  ['kings-1', [4]],
  ['kings-2', [5]],
  ['isaiah', [6]],
  ['jeremiah', [7]],
  ['ezekiel', [8]],
  ['twelve', [9]],
  ['tehillim-1', [10], 0],
  ['tehillim-2', [10], 1],
  ['tehillim-3', [10], 2],
  ['wisdom', [11, 12]],
  ['scrolls', [13, 14, 15]],
  ['exile', [16, 17, 18]],
  // «Рассказы Торы»: набор — одна глава (её уровень «Рассказы», src/core/quizDecks.ts)
  ['bereshit', [19]],
  ['noach', [20]],
  ['lech-lecha', [21]],
  ['vayera', [22]],
  ['chayei-sarah', [23]],
  ['toldot', [24]],
  ['vayetze', [25]],
  ['vayishlach', [26]],
  ['vayeshev', [27]],
  ['miketz', [28]],
  ['vayigash', [29]],
  ['vayechi', [30]],
  ['shemot', [31]],
  ['vaera', [32]],
  ['bo', [33]],
];
const THIRDS = 3;
/** рассказы набора в порядке чтения */
export function storiesOfSet(x: StoriesIndex, [, books, third]: (typeof STORY_SETS)[number]): StoryMeta[] {
  const all = books.flatMap((b) => x.books[b].stories);
  if (third === undefined) return all;
  const size = Math.ceil(all.length / THIRDS);
  return all.slice(third * size, (third + 1) * size);
}
/** колода набора, где есть этот рассказ */
export const deckOfStory = (x: StoriesIndex, n: number, adults: boolean) =>
  `stories-${STORY_SETS.find((set) => storiesOfSet(x, set).some((m) => m.n === n))![0]}${adults ? '-plus' : ''}`;
/** детям — лёгкие вопросы, взрослым — все (колоды других видов — как были) */
export const storyDeckFor = (d: { id: string; kind: string }, adults: boolean) => !d.id.startsWith('stories-') || d.id.endsWith('-plus') === adults;

export const loadStoryQuiz = (n: number): Promise<StoryQuestion[] | null> =>
  fetch(`${root()}stories/quiz/${n}.json`).then(
    (r) => (r.ok ? r.json().catch(() => null) : null),
    () => null,
  );

export const STORY_QUIZ_KEY = 'niflaot:stories-quiz';
type Store = Record<string, QuizResult>;
const read = () => readJSON<Store>(STORY_QUIZ_KEY, {});

export function useStoryQuiz(n: number, total: number) {
  const fresh = (best = -1): QuizResult => ({ p: Array(total).fill(-1), best, n: total });
  const [r, set] = useState<QuizResult>(() => {
    const s = read()[n];
    return s && s.n === total && Array.isArray(s.p) && s.p.length === total ? s : fresh();
  });
  const save = (x: QuizResult) => {
    writeJSON(STORY_QUIZ_KEY, { ...read(), [n]: x });
    set(x);
  };
  /** ответ — один раз; `k` — номер варианта в файле (0 — верный) */
  const answer = (i: number, k: number) => {
    if (r.p[i] >= 0) return;
    const p = r.p.map((x, j) => (j === i ? k : x));
    save({ p, n: total, best: p.every((x) => x >= 0) ? Math.max(r.best, p.filter((x) => x === 0).length) : r.best });
    markStudied();
    if (k === 0) earn('answer', `sq:${n}:${i}`);
  };
  return { r, answer, restart: () => save(fresh(r.best)) };
}
