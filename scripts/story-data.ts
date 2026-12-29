/** «Рассказы Танаха» для колод игр: список рассказов на ru/en/de/uk и «Проверь себя» (public/stories) — берут prerender, check-quiz, check-duel. */
import { readFileSync } from 'node:fs';
import type { StoryData } from '../src/core/quizDecks';
import { allStories, torahStories } from '../src/core/stories';

const json = <T,>(f: string): T => JSON.parse(readFileSync(new URL(`../public/stories/${f}`, import.meta.url), 'utf8'));
export function storyData(): StoryData {
  const index: StoryData['index'] = { ru: json('index.json'), en: json('en/index.json'), de: json('de/index.json'), uk: json('uk/index.json') };
  return { index, quiz: Object.fromEntries([...allStories(index.ru), ...torahStories(index.ru)].map((m) => [m.n, json(`quiz/${m.n}.json`)])) };
}
