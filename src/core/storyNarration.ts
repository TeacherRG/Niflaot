/**
 * «Слушать рассказ» — «Рассказы Танаха» голосом (владелец, 28.12.2026: «поставь значок озвучки на рассказы»): весь рассказ
 * подряд — вступление, заголовки и абзацы, «Чему учит», «Подумайте» — на языке рассказа, частями ≤ MAX_PART. Те же части
 * сборка пишет в dist/tts/<язык>/story-<n>.json (scripts/prerender.ts) — сервер берёт текст оттуда, как у уроков.
 * `data-read="st|<i>"` — элемент страницы, который звучит (подсветка — src/core/listenFollow.ts).
 */
import { hemshechNarration } from './hemshechNarration';
import { sentence, type Narration } from './speech';
import type { Story, StoryLang } from './stories';

export const storySlug = (n: number) => `story-${n}`;
export const storyKey = (i: number) => `st|${i}`;

/** заголовки «Чему учит» и «Подумайте» на языке рассказа — как строки stories.lesson и stories.think (сверяет check-listen.ts) */
export const LABELS = { ru: ['Чему учит этот рассказ', 'Подумайте'], de: ['Was diese Geschichte lehrt', 'Denk nach'], en: ['What this story teaches', 'Think about it'], uk: ['Чого вчить це оповідання', 'Подумайте'] } as const;

/**
 * «дух Г-сподень», «Ковчегу Г-сподню» — голос говорит «Всевышнего»; “the L-rd” — “the Almighty” (два слова, как на странице:
 * подсветка не съезжает), “the L-rd your G-d” — “the Almighty your Elokim” (остальные Имена — spoken() в speech.ts)
 */
export const aloud = (t: string) =>
  t
    .replace(/Г-сподн(его|ему|ей|им|их|ими|ем|яя|юю|ий|ие|ее|е|и|ю|я)(?![а-яё])|Г-сподень/g, 'Всевышнего')
    .replace(/Г-сподн[а-яєіїґ]+/g, 'Всевишнього')
    .replace(/L-rd,? (your|our|my|his|her|their) G-d/g, 'L-rd $1 Elokim')
    .replace(/([Tt])he L-rd/g, '$1he Almighty');

/** Что звучит, по порядку страницы. */
export const storyTexts = (s: Story, lang: StoryLang): string[] => [
  s.intro,
  ...s.parts.flatMap((p) => [...(p.h ? [sentence(p.h)] : []), ...p.p.map((q) => (typeof q === 'string' ? q : q.q))]),
  sentence(LABELS[lang][0]),
  ...s.lesson.split('\n'),
  sentence(LABELS[lang][1]),
  s.question,
].map(aloud);

/** номер заголовка части `i` в storyTexts */
export const partStart = (s: Story, i: number) => 1 + s.parts.slice(0, i).reduce((a, p) => a + (p.h ? 1 : 0) + p.p.length, 0);

export const storyNarration = (s: Story, lang: StoryLang): Promise<Narration> => hemshechNarration(aloud(s.title), storyTexts(s, lang), lang, storyKey);
