/**
 * After `vite build`: pages and files for search engines and a stricter browser policy.
 *  - dist/<slug>/index.html for every lesson: its own title, description, canonical URL, Open Graph,
 *    JSON-LD and the lesson outline as static HTML (the app replaces it on start and opens the lesson);
 *  - the home page in each language — dist/index.html (ru), dist/en/, dist/de/ (hreflang): the catalog with real links;
 *  - search snippets within limits: the meta description cut at a word to 160 characters, the <title> to 65 (`fitTitle`);
 *    JSON-LD with breadcrumbs, dates (git) and «free»; lesson titles say what people search for («гематрии недельной главы»);
 *  - «Святая музыка» dist/nigun/ (and en/de): the niggunim, their words and the source;
 *  - «Устный счёт», «Гематрия дня», «Знаете ли вы?» and «Буквы за 5 минут» for search engines: dist/mental-math/,
 *    dist/daily/, dist/facts/, dist/letters/, dist/hebrew-words/, dist/learn-hebrew/, dist/free/, dist/tehillim/ (ru) and the same under dist/en/, dist/de/ — with hreflang alternates;
 *    the app opens the trainer / the game / the feed / the letters on them;
 *  - web app manifests (install on the phone): dist/manifest.webmanifest (ru), manifest-en / manifest-de.webmanifest;
 *  - the service worker dist/sw.js (public/sw.js with this build's version and files to keep for offline use) and
 *    dist/quiz/index.json, dist/quiz/<язык>/<id>.json — колоды «Викторины вместе» (src/core/quizDecks.ts);
 *    dist/daily-message.json — the daily reminder's message for the coming days (src/core/dailyMessage.ts);
 *  - dist/sitemap.xml (lastmod — the day the page's sources last changed in git, the pages of the day — today; hreflang
 *    alternates) and dist/robots.txt;
 *  - Atom feeds of the lessons: dist/feed.xml (ru), dist/feed-en.xml, dist/feed-de.xml — for readers, a newsletter
 *    and auto-posting services (links marked ?ref=rss);
 *  - the podcast — RSS with iTunes tags: dist/podcast.xml (ru), podcast-en.xml, podcast-de.xml; the episodes (MP3 in a
 *    GitHub release) are made by scripts/podcast.ts, the list is fetched while building — offline, no podcast feeds;
 *  - Open Graph picture: dist/og/<slug>.png if it exists (scripts/og-images.ts), else dist/og/site.png;
 *  - Content-Security-Policy <meta> on every page (GitHub Pages can't send headers).
 * Run by `npm run build`.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { NIGUNIM, NIGUN_PUBLIC } from '../src/nigun';
import { torahWords } from '../src/core/torahWords';
import { LESSONS, LESSON_GROUPS, type Lesson } from '../src/lessons';
import { abcUnits, tanakhUnits, type Item } from '../src/core/lashon';
import { readWordUnits, syllableUnits, vowelUnits } from '../src/core/lashonRead';
import { lashonSlug, sayOf } from '../src/core/heSpeech';
import { meltSlug, meltSpoken } from '../src/core/meltSpeech';
import { MELT_TEXTS } from '../src/core/meltTexts';
import { chederTexts } from '../src/core/cheder';
import { alefBet } from '../src/core/alefBet';
import { NARRATION_VERSION } from '../src/core/speech';
import type { Word } from '../src/core/words';
import { SITE_URL, staticPath, type StaticPage } from '../src/core/site';
import { SECTIONS } from '../src/core/sections';
import { FREE_FEATURES } from '../src/core/freeFeatures';
import { EXAMPLES, OPS, SIGN, answer, solve } from '../src/core/mentalMath';
import { KEYBOARD, VALUES } from '../src/core/gematria';
import { ALEPH_BET, FINAL_FORMS, LOOKALIKES, letterName, letterSound } from '../src/core/letterNames';
import { NUMS, collectFacts, factQ } from '../src/core/facts';
import { MSG_LOCALES, schedule } from '../src/core/dailyMessage';
import { fastsAhead } from '../src/core/fastDays';
import { displayNames } from '../src/core/names';
import { cardHe, withVerses } from '../src/core/cardNikud';
import { vocSide } from '../src/core/factNikud';
import { buildTags } from '../src/core/tags';
import ru from '../src/i18n/locales/ru';
import en from '../src/i18n/locales/en';
import de from '../src/i18n/locales/de';
import he from '../src/i18n/locales/he';
import { PARSHIOT } from '../src/lessons/parshiot';
import { markHebrewHtml } from '../src/core/langMarkup';
import { stripFootnotes } from '../src/sources/footnotes';
import { quoteView, sectionQuotes } from '../src/core/quotes';
import { narration } from '../src/core/narration';
import { PODCAST_FEEDS, PODCAST_RELEASE, STORY_FEEDS, episodeTitle, type PodcastEpisodes } from '../src/core/podcast';
import { BOOKS, track, type Section } from '../src/core/tanakhCycle';
import { readingMinutes, type DayVerse } from '../src/core/tanakh';
import { civilDate, hebrewNumber } from '../src/core/hebrewDate';
import { CHAPTERS, dailyPortion, stripTaamim, weekdayPortion } from '../src/core/reading';
import { HEMSHECH, allPassages, passageDate } from '../src/core/hemshech';
import { hemshechNarration, hemshechSlug } from '../src/core/hemshechNarration';
import { slidesNarration, tanyaSlidesSlug } from '../src/core/slidesNarration';
import { storyNarration, storySlug } from '../src/core/storyNarration';
import { STORY_NUMBERS, allStories, rowOf, torahStories, storyPath, type StoriesIndex, type Story, type StoryLang } from '../src/core/stories';
import { storyPlace } from '../src/core/storyLessons';
import { aliyahItems, chumashSlug, hebrewGroups, textHebrew, textSlug, textTranslation } from '../src/core/readingNarration';
import { READING_TEXTS } from '../src/core/readingTexts';
import { PARSHA_COUNT, parshaInfo } from '../src/core/chumash';
import { BOOKS as RAMBAM_BOOKS, chapterOn } from '../src/core/rambam';
import { tanyaKeys } from '../src/core/tanya';
import { HDate } from '@hebcal/core';
import { DREIDEL, GAMES, GROUPS_SEO, MEZUZAH, RAMBAM, SIDDUR, TANYA, WORD_DAY, ZIP_SEO, type SeoText } from './seo-pages-text';
import mzRu from '../src/mezuzah/ru';
import mzEn from '../src/mezuzah/en';
import mzDe from '../src/mezuzah/de';
import { MZ_BLESSING } from '../src/mezuzah/types';
import { storyData } from './story-data';
import ukUi from '../src/i18n/locales/uk';
import { buildDecks, deckProblems, QUIZ_LANGS, type DayQuiz } from '../src/core/quizDecks';
import cycleJson from '../src/tanakh/cycle.json';
import wordsJson from '../src/tanakh/words.json';
import wordsRu from '../src/tanakh/words/ru.json';
import wordsEn from '../src/tanakh/words/en.json';
import wordsDe from '../src/tanakh/words/de.json';

const DIST = 'dist';
const LOCALE = 'ru';
const ui = ru;
const shell = readFileSync(`${DIST}/index.html`, 'utf8');

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** plain text for meta tags and static HTML: no markup, Names of G-d as on screen */
/**
 * Search snippets: Google and Яндекс show about 155–160 characters of a description and 60–65 of a title, the rest is
 * cut mid-word. The meta description is cut here at a word (the full text stays in JSON-LD and on the page).
 */
const snippet = (t: string, max = 160) => {
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(' '), max / 2)).replace(/[\s,;:.—–-]+$/, '')}…`;
};
/**
 * <title> within 65 characters: the brand stays if it fits — a long title first loses its tail after « — », « – » or
 * «: » (the h1 and og:title keep the whole); a title that still doesn't fit loses the brand.
 */
const BRAND = / · (Нифлаот|Niflaot)$/;
function fitTitle(t: string, max = 65) {
  if (t.length <= max) return t;
  const brand = t.match(BRAND)?.[0] ?? '';
  const bare = t.slice(0, t.length - brand.length);
  // the words people search for («— gematria of the weekly portion») matter more than the brand: Google shows the site's
  // name beside the result anyway
  if (bare.length <= max) return bare;
  const heads = [bare, ...[...bare.matchAll(/ [—–] |: /g)].map((m) => bare.slice(0, m.index)).reverse()].filter((h) => h.length >= 25);
  const fitting = heads.map((h) => h + brand).find((x) => x.length <= max);
  if (fitting) return fitting;
  const cut = bare.slice(0, Math.max(1, max - brand.length - 1));
  const boundary = cut.lastIndexOf(' ');
  const head = boundary >= cut.length * 0.55 ? cut.slice(0, boundary) : cut;
  return `${head.replace(/[\s,;:.—–-]+$/, '')}…${brand}`;
}
/** the day a file or folder last changed (git), for sitemap `lastmod` and JSON-LD `dateModified`; not in git — today */
const gitDates = new Map<string, string>();
function changed(...paths: string[]): string {
  const key = paths.join('\n');
  if (!gitDates.has(key)) {
    let d = '';
    try {
      d = execFileSync('git', ['log', '-1', '--format=%cs', '--', ...paths], { encoding: 'utf8' }).trim();
    } catch {}
    gitDates.set(key, d || new Date().toISOString().slice(0, 10));
  }
  return gitDates.get(key)!;
}
const latest = (...dates: string[]) => dates.sort().pop()!;
/**
 * Plain text for metadata and crawler-visible HTML.
 * Insert separators before dropping block tags: otherwise adjacent paragraphs, headings and list items
 * collapse into one word stream (for example an English sentence runs into the following Hebrew verse).
 */
const plain = (html: string) =>
  displayNames(
    html
      .replace(/<\s*br\b[^>]*\/?>/gi, ' ')
      .replace(
        /<\s*\/?\s*(?:address|article|aside|blockquote|dd|div|dl|dt|fieldset|figcaption|figure|footer|form|h[1-6]|header|hr|li|main|nav|ol|p|pre|section|table|tbody|td|tfoot|th|thead|tr|ul)\b[^>]*>/gi,
        ' ',
      )
      .replace(/<[^>]+>/g, '')
      .replace(/&nbsp;|&#160;/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim(),
  );

// Regression checks for the exact HTML-to-text failure found in Google's rendered-page inspection.
const plainTextCases: [string, string, string][] = [
  ['paragraph boundaries', '<p>first paragraph</p><p>second paragraph</p>', 'first paragraph second paragraph'],
  ['inline formatting', '<p>first <strong>bold</strong> phrase</p>', 'first bold phrase'],
  ['line breaks', 'light<br>dark', 'light dark'],
  ['list boundaries', '<ul><li>one</li><li>two</li></ul>', 'one two'],
];
for (const [name, input, expected] of plainTextCases) {
  const actual = plain(input);
  if (actual !== expected) throw new Error(`SEO plain-text extraction failed (${name}): "${actual}"`);
}
/** «Урок 2», or «Нифлаот Ребе · Урок 1» for a lesson of the Rebbe's section */
const lessonLabel = (l: Lesson, u: Record<string, unknown> = ui) =>
  `${l.series === 'rebbe' ? `${u['rebbe.section']} · ` : ''}${String(u['catalog.lesson']).replace('{n}', String(l.number))}`;
/** a lesson's static page: Russian at the root, English and German under /en/, /de/ */
const lessonUrl = (l: Lesson, lang: 'ru' | 'en' | 'de' = 'ru') => `${SITE_URL}/${lang === 'ru' ? '' : `${lang}/`}${l.slug}/`;
const LESSON_LANGS = ['ru', 'en', 'de'] as const;
const KEYWORDS = { ru: ['гематрия', 'Тора'], en: ['gematria', 'Torah'], de: ['Gematria', 'Tora'] };
/** a talk of the Rebbe has no gematria */
const SICHA_KEYWORDS = { ru: ['Тора', 'Любавичский Ребе', 'Ликутей сихот'], en: ['Torah', 'the Lubavitcher Rebbe', 'Likkutei Sichot'], de: ['Tora', 'der Lubawitscher Rebbe', 'Likkutej Sichot'] };

/* ───── Content-Security-Policy ───── */

const assistant = process.env.VITE_ASSISTANT_URL ? new URL(process.env.VITE_ASSISTANT_URL).origin : '';
/** the newsletter's sign-up form posts there (src/components/Subscribe.tsx) */
const subscribe = process.env.VITE_SUBSCRIBE_URL ? new URL(process.env.VITE_SUBSCRIBE_URL).origin : '';
const CSP = [
  "default-src 'self'",
  "script-src 'self' https://gc.zgo.at",
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self' data:",
  "img-src 'self' data: blob: https://niflaot.goatcounter.com https://files.niflaot.app https://pub-17bc5757762c4b4d98f8017e0fba2220.r2.dev",
  // the assistant also over WebSocket — «Викторина вместе» (src/core/liveQuiz.ts)
  // «Слушать»: the recorded parts are fetched from the assistant and played as blob: (src/components/ListenBar.tsx)
  "media-src 'self' blob: https://files.niflaot.app https://pub-17bc5757762c4b4d98f8017e0fba2220.r2.dev",
  `connect-src 'self' https://api.github.com https://niflaot.goatcounter.com${assistant ? ` ${assistant} ${assistant.replace(/^http/, 'ws')}` : ''}`,
  "object-src 'none'",
  "base-uri 'self'",
  `form-action 'self'${subscribe ? ` ${subscribe}` : ''}`,
].join('; ');

/* ───── page assembly ───── */

interface Page {
  title: string;
  description: string;
  url: string;
  type: 'website' | 'article';
  jsonLd: object;
  /** link-preview picture in dist/og/ (scripts/og-images.ts), without .png */
  image: string;
  imageAlt: string;
  body: string;
  /** path from the page to dist root */
  root: string;
  /** page language (default ru) and the same page in other languages */
  lang?: 'ru' | 'en' | 'de' | 'uk';
  alternates?: { lang: string; url: string }[];
  /** the day the page's content last changed (sitemap) */
  lastmod?: string;
}

function setMeta(html: string, attr: 'name' | 'property', key: string, value: string) {
  const re = new RegExp(`<meta ${attr}="${key}" content="[^"]*" />`);
  if (!re.test(html)) throw new Error(`index.html: no <meta ${attr}="${key}">`);
  return html.replace(re, () => `<meta ${attr}="${key}" content="${esc(value)}" />`);
}

function render(p: Page): string {
  let html = shell
    .replace(/<title>[^<]*<\/title>/, () => `<title>${esc(fitTitle(p.title))}</title>`)
    .replace(/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${p.url}" />`);
  html = setMeta(html, 'name', 'description', snippet(p.description));
  html = setMeta(html, 'property', 'og:type', p.type);
  html = setMeta(html, 'property', 'og:title', p.title);
  html = setMeta(html, 'property', 'og:description', snippet(p.description, 200));
  html = setMeta(html, 'property', 'og:url', p.url);
  const image = existsSync(`${DIST}/og/${p.image}.png`) ? p.image : 'site';
  // ?v=<hash of the picture>: Telegram, WhatsApp… cache previews by URL — a new picture gets a new address
  const v = createHash('sha256').update(readFileSync(`${DIST}/og/${image}.png`)).digest('hex').slice(0, 8);
  const imageUrl = `${SITE_URL}/og/${image}.png?v=${v}`;
  html = setMeta(html, 'property', 'og:image', imageUrl);
  html = setMeta(html, 'property', 'og:image:alt', p.imageAlt);
  html = setMeta(html, 'name', 'twitter:title', p.title);
  html = setMeta(html, 'name', 'twitter:description', snippet(p.description, 200));
  html = setMeta(html, 'name', 'twitter:image', imageUrl);
  html = setMeta(html, 'name', 'twitter:image:alt', p.imageAlt);
  if (p.lang && p.lang !== 'ru') {
    html = html.replace('<html lang="ru">', `<html lang="${p.lang}">`);
    if (p.lang !== 'uk') html = html.replace('href="/manifest.webmanifest"', `href="/manifest-${p.lang}.webmanifest"`);
    html = setMeta(html, 'property', 'og:locale', { en: 'en_US', de: 'de_DE', uk: 'uk_UA' }[p.lang]);
  }
  const locale = { ru: 'ru_RU', en: 'en_US', de: 'de_DE', uk: 'uk_UA' } as const;
  for (const alternate of p.alternates ?? []) {
    if (alternate.lang !== p.lang && alternate.lang in locale)
      html = html.replace(
        '</head>',
        `    <meta property="og:locale:alternate" content="${locale[alternate.lang as keyof typeof locale]}" />\n  </head>`,
      );
  }
  if (p.alternates)
    html = html.replace(
      /<link rel="canonical" href="[^"]*" \/>/,
      (m) =>
        `${m}\n${[...p.alternates!, { lang: 'x-default', url: p.alternates![0].url }]
          .map((a) => `    <link rel="alternate" hreflang="${a.lang}" href="${a.url}" />`)
          .join('\n')}`,
    );
  // `<` escaped so text can never close the <script> element
  const data = p.jsonLd as Record<string, unknown>;
  const graph: unknown[] = Array.isArray(data['@graph'])
    ? [...data['@graph']]
    : (() => {
        const entity = { ...data };
        delete entity['@context'];
        return [entity];
      })();
  const hasBreadcrumbs = graph.some(
    (entity) => !!entity && typeof entity === 'object' && !Array.isArray(entity) && (entity as Record<string, unknown>)['@type'] === 'BreadcrumbList',
  );
  const lang = p.lang ?? 'ru';
  if (!hasBreadcrumbs && lang !== 'uk' && p.url !== homeUrl(lang))
    graph.push(crumbs(lang, p.title.replace(/ · (Нифлаот|Niflaot)$/, ''), p.url));
  // «listen to this page» / reading mode: the page is a text in this language, and these parts are the text to read
  // (schema.org SpeakableSpecification; the same selectors — src/core/pageMeta.ts)
  const speakable = { '@type': 'SpeakableSpecification', cssSelector: ['article h1', 'article h2', 'article p'] };
  const webPage = graph.find(
    (entity) => !!entity && typeof entity === 'object' && ['WebPage', 'CollectionPage', 'Article'].includes(String((entity as Record<string, unknown>)['@type'])),
  ) as Record<string, unknown> | undefined;
  if (webPage) webPage.speakable ??= speakable;
  else
    graph.push({
      '@type': 'WebPage',
      '@id': `${p.url}#page`,
      url: p.url,
      name: p.title,
      description: snippet(p.description),
      inLanguage: lang,
      isAccessibleForFree: true,
      speakable,
    });
  const ld = JSON.stringify({ '@context': data['@context'] ?? 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
  html = html.replace(
    '<meta charset="utf-8" />',
    `<meta charset="utf-8" />\n    <meta http-equiv="Content-Security-Policy" content="${CSP}" />${VERIFY}`,
  );
  html = html.replace('<meta http-equiv="content-language" content="ru" />', `<meta http-equiv="content-language" content="${lang}" />`);
  // replacer functions: the texts may contain `$`
  html = html.replace('</head>', () => `  <script type="application/ld+json">${ld}</script>\n  </head>`);
  // Hebrew: lang="he" translate="no" — for the browser's translation, reading mode and «read aloud»
  const body = markHebrewHtml(p.body);
  html = html.replace('<div id="root"></div>', () => `<div id="root"><div class="static">${body}</div></div>`);
  if (p.root !== './') html = html.replace(/(src|href)="\.\/assets\//g, `$1="${p.root}assets/`).replace('src="./look.js"', `src="${p.root}look.js"`);
  if (!html.includes(body)) throw new Error('index.html: no <div id="root"></div>');
  // never switch off the browser's «listen to this page» (Chrome «Озвучить») or its reading mode
  if (/nopagereadaloud/i.test(html)) throw new Error(`${p.url}: <meta name="google" content="nopagereadaloud"> turns off «listen to this page»`);
  return html;
}

/**
 * Ownership of the site for the webmaster tools — GitHub variables GOOGLE_SITE_VERIFICATION (Google Search Console),
 * BING_SITE_VERIFICATION (Bing Webmaster Tools), YANDEX_VERIFICATION (Яндекс Вебмастер): the code from the tool's
 * «HTML tag» option; without a variable — no tag.
 */
const VERIFY = (
  [
    ['google-site-verification', process.env.GOOGLE_SITE_VERIFICATION],
    ['msvalidate.01', process.env.BING_SITE_VERIFICATION],
    ['yandex-verification', process.env.YANDEX_VERIFICATION],
  ] as const
)
  .filter(([, v]) => v && /^[\w-]{6,128}$/.test(v))
  .map(([k, v]) => `\n    <meta name="${k}" content="${v}" />`)
  .join('');

const PUBLISHER = { '@type': 'Organization', name: 'Niflaot', url: `${SITE_URL}/`, logo: `${SITE_URL}/icons/icon-512.png?v=3` };
/** Who holds the rights to the project's own materials, and their licence — in the JSON-LD of every page (NOTICE). */
const RIGHTS = {
  copyrightHolder: { '@type': 'Person', name: 'Reuven Grinberg' },
  copyrightYear: 2026,
  license: 'https://creativecommons.org/licenses/by-nc-nd/4.0/',
};
const SITE = { '@type': 'WebSite', name: 'Нифлаот', url: `${SITE_URL}/` };

/* ───── catalog ───── */

const tags = buildTags(LOCALE);
/** a lesson's folder: src/lessons/NN-<slug> */
const lessonDir = (l: Lesson) => `src/lessons/${readdirSync('src/lessons').find((d) => d.replace(/^\d+-/, '') === l.slug)}`;
const lessonChanged = (l: Lesson) => changed(lessonDir(l));
/** a lesson «comes out» on the Sunday of its portion's week */
const publishedDay = (l: Lesson) => {
  const d = new Date(`${PARSHIOT[l.parsha].shabbat}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 6);
  return d.toISOString().slice(0, 10);
};
const homeUrl = (lang: 'ru' | 'en' | 'de') => `${SITE_URL}/${lang === 'ru' ? '' : `${lang}/`}`;
/** «Главная → урок»: breadcrumbs for search results */
const crumbs = (lang: 'ru' | 'en' | 'de', name: string, url: string) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: String({ ru, en, de }[lang]['app.title']), item: homeUrl(lang) },
    { '@type': 'ListItem', position: 2, name, item: url },
  ],
});

/**
 * The home page in each language: `/` (ru), `/en/`, `/de/` (hreflang between them) — what the academy is, the lessons by
 * portion (every teacher), the daily study of the adults and the pages for search; the app opens the catalog on them.
 */
function homePage(lang: 'ru' | 'en' | 'de'): Page {
  const u = { ru, en, de }[lang] as Record<string, unknown>;
  const t = (k: string) => esc(String(u[k]));
  const root = lang === 'ru' ? './' : '../';
  const langTags = lang === 'ru' ? tags : buildTags(lang);
  const lessons = LESSONS.filter((l) => l.texts[lang]);
  const tx = (l: Lesson) => l.texts[lang]!;
  const page = (p: StaticPage) => `/${lang === 'ru' ? '' : `${lang}/`}${p}/`;
  const others = LESSON_LANGS.filter((x) => x !== lang);
  const OTHER = { ru: 'По-русски', en: 'In English', de: 'Auf Deutsch' } as const;
  return {
    title: String(u['catalog.seoTitle']),
    description: String(u['catalog.seo']),
    url: homeUrl(lang),
    type: 'website',
    root,
    lang,
    alternates: LESSON_LANGS.map((x) => ({ lang: x, url: homeUrl(x) })),
    lastmod: latest(...LESSONS.map(lessonChanged), changed('scripts/prerender.ts', `src/i18n/locales/${lang}.ts`)),
    image: 'site',
    imageAlt: String(u['catalog.seoTitle']),
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        { ...SITE, name: String(u['app.title']), alternateName: ['נפלאות', 'Niflaot', 'Нифлаот'], inLanguage: lang, description: String(u['catalog.seo']), publisher: PUBLISHER, ...RIGHTS },
        { ...PUBLISHER, '@type': 'EducationalOrganization', name: String(u['app.title']), url: homeUrl(lang) },
        {
          '@type': 'ItemList',
          name: String(u['catalog.heading']),
          itemListElement: lessons.map((l, i) => ({ '@type': 'ListItem', position: i + 1, url: lessonUrl(l, lang), name: tx(l).title })),
        },
      ],
    },
    body: `<header><p class="he">נפלאות</p><h1>${t('app.title')} — ${t('catalog.uvp')}</h1><p>${esc(plain(String(u['catalog.intro'])))}</p></header>
<section><h2>${t('catalog.teachersH')}</h2><p>${t('catalog.teachers')}</p></section>
<h2>${t('wing.kids')}: ${t('catalog.heading')}</h2>
${LESSON_GROUPS.map((g) => {
  const ls = [...g.lessons, ...g.rebbe].filter((l) => l.texts[lang]);
  return ls.length
    ? `<h3>${esc(g.name[lang] ?? g.name.ru)} · <span class="he">${g.he}</span></h3><ul>${ls
        .map((l) => `<li><a href="${lessonUrl(l, lang)}"><span class="he">${esc(displayNames(l.hebrewTitle))}</span> — ${esc(tx(l).title)}</a>: ${esc(plain(tx(l).summary))}</li>`)
        .join('')}</ul>`
    : '';
}).join('\n')}
<h2>${t('wing.adults')}: ${t('home.adultsTitle')}</h2>
<p>${t('wing.adultsSub')}.</p>
<ul><li><a href="${page('neviim')}">${t('tanakh.seo.neviim.title')}</a>: ${t('tanakh.seo.neviim.lead')}</li><li><a href="${page('ketuvim')}">${t('tanakh.seo.ketuvim.title')}</a>: ${t('tanakh.seo.ketuvim.lead')}</li><li><a href="${page('hemshech')}">${t('hs.menuLbl')}</a></li><li><a href="${page('tehillim')}">${t('reading.seoShort')}</a></li><li><a href="${page('hebrew-words')}">${t('words.seoShort')}</a></li><li><a href="${page('learn-hebrew')}">${t('ln.seoShort')}</a></li><li><a href="${page('siddur')}">${esc(SIDDUR.title[lang])}</a></li><li><a href="${page('tanya')}">${esc(TANYA.title[lang])}</a></li><li><a href="${page('rambam')}">${esc(RAMBAM.title[lang])}</a></li><li><a href="${page('mezuzah')}">${esc(MEZUZAH.title[lang])}</a></li></ul>
<p>${t('menu.torahRead')}: ${lessons.map((l) => `<a href="${root}#/${l.slug}/read">${esc(tx(l).title)}</a>`).join(' · ')}</p>
<h2>${t('academy.fac.lashon')} · <span class="he">לשון הקודש</span></h2>
<p>${t('ln.seoLead')}</p>
<ul><li><a href="${page('learn-hebrew')}">${t('ln.seoShort')}</a></li><li><a href="${page('letters')}">${t('abc.title')}</a></li><li><a href="${page('hebrew-words')}">${t('words.seoShort')}</a></li></ul>
<h2>${t('reading.title')} · <span class="he">תהילים</span></h2>
<p>${t('reading.seoLead')}</p>
<ul><li><a href="${page('tehillim')}">${t('reading.seoTitle')}</a></li>${String(u['reading.seoHomeLinks']).split(' · ').map((x, i) => `<li><a href="${[`${root}#/reading`, `${root}#/reading/week`, `${page('tehillim')}#chapters`][i]}">${esc(x)}</a></li>`).join('')}</ul>
<h2>${t('seo.more')}</h2>
<ul><li><a href="${page('facts')}">${t('facts.title')}</a></li><li><a href="${page('daily')}">${t('daily.title')}</a></li><li><a href="${page('learn-hebrew')}">${t('ln.seoShort')}</a></li><li><a href="${page('letters')}">${t('abc.title')}</a></li><li><a href="${page('mental-math')}">${t('math.title')}</a></li>${NIGUN_PUBLIC ? `<li><a href="${page('nigun')}">${t('nigun.title')}</a></li>` : ''}<li><a href="${page('quiz')}">${t('lq.title')}</a></li><li><a href="${page('games')}">${esc(GAMES.title[lang])}</a></li><li><a href="${page('word-day')}">${esc(WORD_DAY.crumb[lang])}</a></li><li><a href="${page('groups')}">${esc(GROUPS_SEO.crumb[lang])}</a></li><li><a href="${page('zip')}">${esc(ZIP_SEO.crumb[lang])}</a></li><li><a href="${page('dreidel')}">${esc(DREIDEL.title[lang])}</a></li><li><a href="${page('free')}">${t('free.title')}</a></li></ul>
${others
  .map(
    (o) => `<h2 lang="${o}">${OTHER[o]}</h2><ul lang="${o}"><li><a href="${homeUrl(o)}">${esc(String({ ru, en, de }[o]['catalog.seoTitle']))}</a></li>${LESSONS.filter((l) => l.texts[o])
      .map((l) => `<li><a href="${lessonUrl(l, o)}">${esc(l.texts[o]!.title)}</a></li>`)
      .join('')}</ul>`,
  )
  .join('\n')}
<h2>${t('catalog.tags')}</h2>
<p>${langTags.map((x) => (x.he ? `<span class="he">${esc(displayNames(x.label))}</span>` : esc(x.label))).join(' · ')}</p>`,
  };
}

/* ───── lessons ───── */

/** The languages a lesson's text exists in — each gets its own static page. */
const lessonLangs = (l: Lesson) => LESSON_LANGS.filter((lang) => l.texts[lang]);

function lessonPage(l: Lesson, lang: 'ru' | 'en' | 'de' = 'ru'): Page {
  const tx = l.texts[lang]!;
  const ui = { ru, en, de }[lang] as Record<string, unknown>;
  const langTags = lang === 'ru' ? tags : buildTags(lang);
  const keywords = langTags.filter((t) => !t.he && t.lessons.includes(l)).map((t) => t.label);
  const root = lang === 'ru' ? '../' : '../../';
  const parsha = PARSHIOT[l.parsha].name[lang] ?? PARSHIOT[l.parsha].name.ru;
  // what people search for: «гематрии недельной главы», «Ребе о главе Ноах» — not «Урок 4»
  const topic = l.kind === 'sicha' ? String(ui['seo.lessonSicha']).replace('{parsha}', parsha) : String(ui['seo.lessonCommentary']);
  const url = lessonUrl(l, lang);
  // the other lessons of the portion first, then the rest: links between the lesson pages
  const near = [...LESSONS.filter((x) => x !== l && x.parsha === l.parsha), ...LESSONS.filter((x) => x.parsha !== l.parsha).reverse()].filter((x) => x.texts[lang]);
  const modified = lessonChanged(l);
  return {
    title: `${tx.title} — ${topic} · ${ui['app.title']}`,
    description: plain(tx.summary),
    url,
    type: 'article',
    root,
    lang,
    alternates: lessonLangs(l).map((x) => ({ lang: x, url: lessonUrl(l, x) })),
    lastmod: modified,
    image: l.slug,
    imageAlt: `${displayNames(l.hebrewTitle)} — ${tx.title}`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
    {
      '@type': 'LearningResource',
      name: tx.title,
      alternateName: displayNames(l.hebrewTitle),
      description: plain(tx.summary),
      url,
      inLanguage: lang,
      isAccessibleForFree: true,
      datePublished: publishedDay(l),
      dateModified: latest(publishedDay(l), modified),
      about: { '@type': 'Thing', name: `${parsha} (${PARSHIOT[l.parsha].he})` },
      image: `${SITE_URL}/og/${l.slug}.png`,
      learningResourceType: 'game',
      interactivityType: 'active',
      typicalAgeRange: `${l.age}-`,
      audience: { '@type': 'EducationalAudience', educationalRole: 'student', audienceType: plain(tx.audience) },
      author: { '@type': 'Person', ...l.author },
      publisher: PUBLISHER, ...RIGHTS,
      isPartOf: SITE,
      keywords: [...(l.kind === 'sicha' ? SICHA_KEYWORDS : KEYWORDS)[lang], parsha, ...keywords].join(', '),
    },
    crumbs(lang, tx.title, url),
      ],
    },
    // one <article>: the whole retelling, so a browser's reading mode and «read aloud» get the lesson itself
    body: `<article><header><p><a href="${root}${lang === 'ru' ? '' : `?lang=${lang}`}">${esc(ui['app.title'] as string)}</a> · ${esc(lessonLabel(l, ui))}</p>
<p class="he">${esc(displayNames(l.hebrewTitle))}</p><h1>${esc(plain(tx.hero.heading))}</h1><p class="author">${esc(plain(tx.hero.author))}</p><p>${esc(String(ui['age.title']))}: ${esc(String(ui['age.long']).replace('{n}', String(l.age)))}. ${esc(plain(tx.audience))}</p><p>${esc(plain(tx.hero.intro))}</p></header>
${tx.riddles
  .map(
    (r, ri) => {
      const quotes = sectionQuotes(l.riddles[ri], r);
      return `<section><h2>${esc(plain(r.title))}</h2><p>${esc(plain(withVerses(l.slug, r.cond)))}</p>${r.lessons
      .map((s, k) => `<h3>${esc(plain(s.h))}</h3>${quotes.lessons[k]
        .map((q) => {
          const v = quoteView(q, lang);
          return `<blockquote><p>${esc(v.title)}</p>${v.segs.map((sg) => `<p class="he">${sg.he}</p><p>${sg.tr}</p>`).join('')}</blockquote>`;
        })
        .join('')}${displayNames(stripFootnotes(s.b))}`)
      .join('')}${r.takeaways?.length ? `<ul>${r.takeaways.map((k) => `<li>${esc(plain(k))}</li>`).join('')}</ul>` : ''}</section>`;
    },
  )
  .join('\n')}
${(tx.cards?.items ?? [])
  .map(
    (c, k) =>
      `<section><h2>${esc(plain(c.title))}</h2><p class="he">${esc(cardHe(l.slug, l.cards!.items[k].verse))}</p><p>${esc(plain(c.verse))}</p><p>${esc(plain(c.explain))}</p><p>${esc(plain(c.horaah))}</p></section>`,
  )
  .join('\n')}
<p>${esc(plain(tx.practice))}</p></article>
<nav class="no-speak"><h2>${esc(String(ui['seo.otherLessons']))}</h2><ul>${near
  .map((x) => `<li><a href="${lessonUrl(x, lang)}">${esc(x.texts[lang]!.title)}</a> — ${esc(PARSHIOT[x.parsha].name[lang] ?? PARSHIOT[x.parsha].name.ru)}</li>`)
  .join('')}</ul></nav>`,
  };
}

/* ───── «Устный счёт» and «Гематрия дня» ───── */

const LANGS = [
  { lang: 'ru', ui: ru },
  { lang: 'en', ui: en },
  { lang: 'de', ui: de },
] as const;
type Ui = (typeof LANGS)[number]['ui'];
const s = (ui: Ui, k: keyof Ui) => String(ui[k]);
/** Hebrew in a plain text as <span class="he"> */
const heRuns = (t: string) => esc(t).replace(/[א-ת][א-ת״׳"' ]*[א-ת״׳]|[א-ת]/g, (m) => `<span class="he">${m}</span>`);
const alternatesOf = (page: StaticPage) => LANGS.map((l) => ({ lang: l.lang, url: `${SITE_URL}${staticPath(page, l.lang)}` }));

function mathPage(lang: 'ru' | 'en' | 'de', ui: Ui): Page {
  const root = lang === 'ru' ? '../' : '../../';
  const url = `${SITE_URL}${staticPath('mental-math', lang)}`;
  return {
    title: `${s(ui, 'math.seoTitle')} · ${s(ui, 'app.title')}`,
    description: s(ui, 'math.seoLead'),
    url,
    type: 'article',
    root,
    lang,
    alternates: alternatesOf('mental-math'),
    image: 'mental-math',
    imageAlt: s(ui, 'math.seoTitle'),
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'LearningResource',
      name: s(ui, 'math.seoTitle'),
      description: s(ui, 'math.seoLead'),
      url,
      inLanguage: lang,
      learningResourceType: ['exercise', 'game'],
      interactivityType: 'active',
      isAccessibleForFree: true,
      typicalAgeRange: '7-',
      teaches: OPS.map((o) => s(ui, `math.name.${o}` as keyof Ui)),
      publisher: PUBLISHER, ...RIGHTS,
      isPartOf: SITE,
    },
    body: `<article><header><p><a href="${root}">${esc(s(ui, 'app.title'))}</a> · ${esc(s(ui, 'math.title'))}</p>
<h1>${esc(s(ui, 'math.seoTitle'))}</h1><p>${esc(s(ui, 'math.seoLead'))}</p>
<p><a href="${root}#/math/add">${esc(s(ui, 'math.seoTrain'))} →</a> · <a href="${root}${staticPath('daily', lang).slice(1)}">${esc(s(ui, 'math.daily'))} →</a></p></header>
${OPS.map(
  (o) => `<section><h2>${esc(s(ui, `math.op.${o}` as keyof Ui))}: ${esc(s(ui, `math.name.${o}` as keyof Ui))}</h2>${s(ui, `math.idea.${o}` as keyof Ui)}
<h3>${esc(s(ui, 'math.examples'))}</h3><ul>${EXAMPLES[o]
    .map((e) => `<li><p>${heRuns(e.label)}: ${e.a} ${SIGN[o]} ${e.b} = ${answer(e)}</p><ol>${solve(e).map((x) => `<li>${esc(x.text)}</li>`).join('')}</ol></li>`)
    .join('')}</ul></section>`,
).join('\n')}
</article>`,
  };
}

function dailyPage(lang: 'ru' | 'en' | 'de', ui: Ui): Page {
  const root = lang === 'ru' ? '../' : '../../';
  const url = `${SITE_URL}${staticPath('daily', lang)}`;
  const letters = KEYBOARD.filter((c) => !'ךםןףץ'.includes(c));
  return {
    title: `${s(ui, 'daily.seoTitle')} · ${s(ui, 'app.title')}`,
    description: s(ui, 'daily.seoLead'),
    url,
    type: 'article',
    root,
    lang,
    alternates: alternatesOf('daily'),
    image: 'daily',
    imageAlt: s(ui, 'daily.seoTitle'),
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'LearningResource',
      name: s(ui, 'daily.title'),
      description: s(ui, 'daily.seoLead'),
      url,
      inLanguage: lang,
      learningResourceType: 'game',
      interactivityType: 'active',
      isAccessibleForFree: true,
      typicalAgeRange: '7-',
      publisher: PUBLISHER, ...RIGHTS,
      isPartOf: SITE,
    },
    body: `<article><header><p><a href="${root}">${esc(s(ui, 'app.title'))}</a> · ${esc(s(ui, 'daily.title'))}</p>
<h1>${esc(s(ui, 'daily.seoTitle'))}</h1><p>${esc(s(ui, 'daily.seoLead'))}</p>
<p><a href="${root}#/daily">${esc(s(ui, 'daily.play'))} →</a> · <a href="${root}${staticPath('mental-math', lang).slice(1)}">${esc(s(ui, 'math.title'))} →</a></p></header>
<section><h2>${esc(s(ui, 'daily.title'))}</h2>${s(ui, 'daily.rules')}</section>
<section><h2>${esc(s(ui, 'daily.values'))}</h2><table><tbody>${letters
      .map((c) => `<tr><td class="he">${c}</td><td>${VALUES[c]}</td></tr>`)
      .join('')}</tbody></table></section>
</article>`,
  };
}


/** «Знаете ли вы?»: every riddle of the feed — the question, the answer folded, a link to its place in the lesson. */
function factsPage(lang: 'ru' | 'en' | 'de', ui: Ui): Page {
  const root = lang === 'ru' ? '../' : '../../';
  const url = `${SITE_URL}${staticPath('facts', lang)}`;
  const facts = collectFacts(LESSONS);
  const he = (w: string) => `<span class="he">${esc(vocSide(w))}</span>`;
  const item = (f: (typeof facts)[number]) => {
    const tx = f.lesson.texts[lang] ?? f.lesson.texts.ru!;
    const gl = (w: string) => w.split(' + ').map((x) => tx.glossary[x]).filter(Boolean).join(' + ');
    const word = (w: string) => `${he(w)}${gl(w) ? ` (${esc(gl(w))})` : ''}`;
    const q = f.kind === 'eq' ? `${s(ui, 'facts.qEq')} ${word(factQ(f))}?` : `${s(ui, `facts.qLt.${f.take}` as keyof Ui)} ${word(f.from)}?`;
    const a = f.kind === 'eq' ? f.rest.map((p) => (NUMS.test(p) ? esc(p) : word(p))).join(' = ') : word(f.word);
    const where = f.ri !== undefined ? `<a href="${root}${f.lesson.slug}/">${esc(tx.title)}</a> · ${esc(s(ui, 'facts.where').replace('{n}', String(f.ri + 1)))}` : `<a href="${root}${f.lesson.slug}/">${esc(tx.title)}</a>`;
    return `<li><p>${q}</p><details><summary>${esc(s(ui, 'facts.answer'))}</summary><p>${a}</p></details><p>${where}</p></li>`;
  };
  return {
    title: `${s(ui, 'facts.seoTitle')} · ${s(ui, 'app.title')}`,
    description: s(ui, 'facts.seoLead'),
    url,
    type: 'article',
    root,
    lang,
    alternates: alternatesOf('facts'),
    image: 'facts',
    imageAlt: s(ui, 'facts.seoTitle'),
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'LearningResource',
      name: s(ui, 'facts.title'),
      description: s(ui, 'facts.seoLead'),
      url,
      inLanguage: lang,
      learningResourceType: 'quiz',
      interactivityType: 'active',
      isAccessibleForFree: true,
      typicalAgeRange: '8-',
      publisher: PUBLISHER, ...RIGHTS,
      isPartOf: SITE,
    },
    body: `<article><header><p><a href="${root}">${esc(s(ui, 'app.title'))}</a> · ${esc(s(ui, 'facts.title'))}</p>
<h1>${esc(s(ui, 'facts.seoTitle'))}</h1><p>${esc(s(ui, 'facts.seoLead'))}</p>
<p><a href="${root}#/facts">${esc(s(ui, 'facts.seoPlay'))} →</a> · <a href="${root}${staticPath('daily', lang).slice(1)}">${esc(s(ui, 'daily.title'))} →</a> · <a href="${root}${staticPath('letters', lang).slice(1)}">${esc(s(ui, 'abc.title'))} →</a></p></header>
<section><h2>${esc(s(ui, 'facts.title'))}</h2><ol>${facts.map(item).join('')}</ol></section>
</article>`,
  };
}

/** «Буквы за 5 минут»: the table of the letters — shape, name, sound, number — and the lookalikes. */
function lettersPage(lang: 'ru' | 'en' | 'de', ui: Ui): Page {
  const root = lang === 'ru' ? '../' : '../../';
  const url = `${SITE_URL}${staticPath('letters', lang)}`;
  const row = (c: string) => `<tr><td class="he">${c}</td><td>${esc(letterName(c, lang))}</td><td>${esc(letterSound(c, lang))}</td><td>${VALUES[c]}</td></tr>`;
  const table = (cap: string, cs: string[]) =>
    `<section><h2>${esc(cap)}</h2><table><thead><tr><th>${esc(s(ui, 'abc.colLetter'))}</th><th>${esc(s(ui, 'abc.colName'))}</th><th>${esc(s(ui, 'abc.colSound'))}</th><th>${esc(s(ui, 'abc.colValue'))}</th></tr></thead><tbody>${cs.map(row).join('')}</tbody></table></section>`;
  return {
    title: `${s(ui, 'abc.seoTitle')} · ${s(ui, 'app.title')}`,
    description: s(ui, 'abc.seoLead'),
    url,
    type: 'article',
    root,
    lang,
    alternates: alternatesOf('letters'),
    image: 'letters',
    imageAlt: s(ui, 'abc.seoTitle'),
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'LearningResource',
      name: s(ui, 'abc.title'),
      description: s(ui, 'abc.seoLead'),
      url,
      inLanguage: lang,
      learningResourceType: ['reference', 'quiz'],
      interactivityType: 'active',
      isAccessibleForFree: true,
      typicalAgeRange: '6-',
      teaches: s(ui, 'abc.seoTitle'),
      publisher: PUBLISHER, ...RIGHTS,
      isPartOf: SITE,
    },
    body: `<article><header><p><a href="${root}">${esc(s(ui, 'app.title'))}</a> · ${esc(s(ui, 'abc.title'))}</p>
<h1>${esc(s(ui, 'abc.seoTitle'))}</h1><p>${esc(s(ui, 'abc.seoLead'))}</p><p>${esc(s(ui, 'abc.lead'))}</p>
<p><a href="${root}#/letters">${esc(s(ui, 'abc.seoPlay'))} →</a> · <a href="${root}${staticPath('facts', lang).slice(1)}">${esc(s(ui, 'facts.title'))} →</a> · <a href="${root}${staticPath('daily', lang).slice(1)}">${esc(s(ui, 'daily.title'))} →</a> · <a href="${root}${staticPath('learn-hebrew', lang).slice(1)}">${esc(s(ui, 'ln.seoShort'))} →</a></p></header>
${table(s(ui, 'abc.units'), ALEPH_BET.slice(0, 9))}
${table(s(ui, 'abc.tens'), ALEPH_BET.slice(9, 18))}
${table(s(ui, 'abc.hundreds'), ALEPH_BET.slice(18))}
${table(s(ui, 'abc.finals'), FINAL_FORMS)}
<section><h2>${esc(s(ui, 'abc.alike'))}</h2><ul>${LOOKALIKES.map((g) => `<li>${g.map((c) => `<span class="he">${c}</span> ${esc(letterName(c, lang))}`).join(' · ')}</li>`).join('')}</ul></section>
</article>`,
  };
}

/** For every book of a section: the first and the last study day of the cycle where it is read, and how many days. */
const CYCLE_DAYS = cycleJson.days as [string, number, number, number, number][];
function bookPlan(section: Section) {
  const t = track(section);
  const k = section === 'neviim' ? 1 : 3;
  const plan = new Map<string, { from: string; to: string; days: number }>();
  for (const d of CYCLE_DAYS) {
    const seen = new Set<string>();
    for (let i = d[k]; i < d[k + 1]; i++) seen.add(t[i].book.slug);
    for (const slug of seen) {
      const p = plan.get(slug);
      if (p) {
        p.to = d[0];
        p.days++;
      } else plan.set(slug, { from: d[0], to: d[0], days: 1 });
    }
  }
  return BOOKS.filter((b) => b.section === section).map((b) => ({ book: b, ...plan.get(b.slug)! }));
}

/**
 * How far the project's translations go (read from the day files at build time): the last day of the cycle up to which
 * every day is translated in full — the verse and Rashi in Russian and German, Metzudat David in Russian, English and German.
 * The English verse (JPS) and the English Rashi are in every day already. And the usual reading time of a day of
 * each section (Hebrew + English + Metzudat David, the median) — for the pages for search.
 */
const TANAKH_STATS = (() => {
  let until: string | undefined;
  let open = true;
  const mins: Record<Section, number[]> = { neviim: [], ketuvim: [] };
  for (const [date] of CYCLE_DAYS) {
    const file = `public/tanakh/${date}.json`;
    if (!existsSync(file)) {
      open = false;
      continue;
    }
    const c = JSON.parse(readFileSync(file, 'utf8')) as Record<Section, { verses: DayVerse[] }>;
    const all = [...c.neviim.verses, ...c.ketuvim.verses];
    const done = all.every((v) => v.ru && v.de && (!v.md || (v.md.ru && v.md.en && v.md.de)) && (!v.rashi || (v.rashi.ru && v.rashi.de)));
    if (open && done) until = date;
    else open = false;
    for (const sec of ['neviim', 'ketuvim'] as const) mins[sec].push(readingMinutes(c[sec].verses, true, 'en', { md: true, rashi: false }));
  }
  const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)] ?? 10;
  return { until, minutes: { neviim: median(mins.neviim), ketuvim: median(mins.ketuvim) } };
})();

const SECTION_NAMES: Record<Section, string[]> = {
  neviim: ['נביאים', "Nevi'im", 'Neviim', 'Prophets', 'Невиим', 'Пророки', 'Newiim', 'Propheten'],
  ketuvim: ['כתובים', 'Ketuvim', 'Writings', 'Hagiographa', 'Ктувим', 'Писания', 'Ketuwim', 'Schriften'],
};

/**
 * «Пророки» / «Писания» for search: the three-year reading plan — what is in each passage and what is translated so far
 * (the English verse and Rashi — every book; the project's translations — up to `TANAKH_STATS.until`), the dates of the
 * cycle, a table of the books and the questions people ask (FAQPage); the app opens today's passage.
 */
function tanakhPage(section: Section, lang: 'ru' | 'en' | 'de', ui: Ui): Page {
  const root = lang === 'ru' ? '../' : '../../';
  const url = `${SITE_URL}${staticPath(section, lang)}`;
  const other: Section = section === 'neviim' ? 'ketuvim' : 'neviim';
  const title = s(ui, `tanakh.seo.${section}.title` as keyof Ui);
  const lead = s(ui, `tanakh.seo.${section}.lead` as keyof Ui);
  const date = (iso: string) => civilDate(iso, lang);
  const plan = bookPlan(section);
  const vars: Record<string, string | number> = {
    start: date(CYCLE_DAYS[0][0]),
    end: date(CYCLE_DAYS[CYCLE_DAYS.length - 1][0]),
    days: CYCLE_DAYS.length,
    books: plan.length,
    chapters: plan.reduce((n, r) => n + r.book.verses.length, 0),
    min: TANAKH_STATS.minutes[section],
    until: TANAKH_STATS.until ? date(TANAKH_STATS.until) : '—',
    first: plan[0].book.name[lang],
    last: plan[plan.length - 1].book.name[lang],
  };
  const fill = (key: string) => s(ui, key as keyof Ui).replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));
  const cycle = fill('tanakh.cycle');
  const have = [1, 2, 3, 4, 5].map((k) => `<li>${esc(fill(`tanakh.seo.have${k}`))}</li>`).join('');
  const faq = [1, 2, 3, 4, 5, 6].map((k) => {
    const sec = k === 1 ? `${section}.` : '';
    return [fill(`tanakh.seo.${sec}q${k}`), fill(`tanakh.seo.${sec}a${k}`)];
  });
  const rows = plan
    .map(
      (r) =>
        `<tr><td>${esc(r.book.name[lang])}</td><td class="he">${r.book.he}</td><td>${r.book.verses.length}</td><td>${esc(date(r.from))}</td><td>${esc(date(r.to))}</td><td>${r.days}</td></tr>`,
    )
    .join('');
  return {
    title: `${title} · ${s(ui, 'app.title')}`,
    description: lead,
    url,
    type: 'article',
    root,
    lang,
    alternates: alternatesOf(section),
    image: section,
    imageAlt: title,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'LearningResource',
          name: title,
          alternateName: `${s(ui, `tanakh.${section}` as keyof Ui)} — ${s(ui, 'tanakh.daySub')}`,
          description: lead,
          url,
          inLanguage: [lang, 'he'],
          learningResourceType: ['reading plan', 'text', 'quiz'],
          educationalLevel: 'adult',
          typicalAgeRange: '13-',
          isAccessibleForFree: true,
          timeRequired: `PT${TANAKH_STATS.minutes[section]}M`,
          about: { '@type': 'Book', name: SECTION_NAMES[section][1], alternateName: SECTION_NAMES[section] },
          hasPart: plan.map((r) => ({ '@type': 'Book', name: r.book.name[lang], alternateName: r.book.he })),
          publisher: PUBLISHER, ...RIGHTS,
          isPartOf: SITE,
        },
        {
          '@type': 'FAQPage',
          inLanguage: lang,
          mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
        },
        crumbs(lang, title, url),
      ],
    },
    body: `<article><header><p><a href="${root}">${esc(s(ui, 'app.title'))}</a> · ${esc(s(ui, 'wing.adults'))} · ${esc(s(ui, `tanakh.${section}` as keyof Ui))} · <span class="he">${SECTION_NAMES[section][0]}</span></p>
<h1>${esc(title)}</h1><p>${esc(lead)}</p><p>${esc(s(ui, 'tanakh.seo.what'))}</p><p>${esc(cycle)}</p>
<p><a href="${root}#/${section}">${esc(s(ui, 'tanakh.seo.open'))} →</a> · <a href="${root}#/${section}/quiz">${esc(s(ui, 'quiz.title'))} →</a> · <a href="${root}${staticPath(other, lang).slice(1)}">${esc(s(ui, `tanakh.${other}` as keyof Ui))} →</a> · <a href="${root}${staticPath('hebrew-words', lang).slice(1)}">${esc(s(ui, 'words.seoShort'))} →</a></p></header>
<section><h2>${esc(fill('tanakh.seo.haveH'))}</h2><ul>${have}</ul></section>
<section><h2>${esc(fill(`tanakh.seo.${section}.booksH`))}</h2><table><thead><tr><th>${esc(s(ui, 'tanakh.seo.colBook'))}</th><th></th><th>${esc(s(ui, 'tanakh.seo.colChapters'))}</th><th>${esc(s(ui, 'tanakh.seo.colFrom'))}</th><th>${esc(s(ui, 'tanakh.seo.colTo'))}</th><th>${esc(s(ui, 'tanakh.seo.colDays'))}</th></tr></thead><tbody>${rows}</tbody></table></section>
<section><h2>${esc(s(ui, 'tanakh.seo.faqH'))}</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>
</article>`,
  };
}

/**
 * «Все слова Танаха» (/hebrew-words/) for search: all the words of the Prophets and Writings (src/core/words.ts) — how much of
 * the text 100 / 300 / 500 … words cover, and all 5214 words by levels of 50: form, translation, root, how often.
 * The app opens «Мои слова» (the review). The source (Open Scriptures Hebrew Bible, CC BY 4.0) is credited.
 */
const WORDS = wordsJson as { words: { id: string; he: string; n: number; root?: string; cov: number }[] };
const WORD_TR = { ru: wordsRu, en: wordsEn, de: wordsDe } as Record<'ru' | 'en' | 'de', Record<string, string>>;
function wordsPage(lang: 'ru' | 'en' | 'de', ui: Ui): Page {
  const root = lang === 'ru' ? '../' : '../../';
  const url = `${SITE_URL}${staticPath('hebrew-words', lang)}`;
  const tr = WORD_TR[lang];
  const learn = WORDS.words.filter((w) => tr[w.id]);
  const fill = (key: string, vars: Record<string, string | number>) => s(ui, key as keyof Ui).replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));
  const pctAt = (n: number) => Math.round(WORDS.words[n - 1].cov);
  const cov = [100, 300, 500, 1000, 1500, 2000, 2500, 3000].map((n) => `<li>${esc(fill('words.seoCov', { n, p: pctAt(n) }))}</li>`).join('') + `<li>${esc(s(ui, 'words.seoAll'))}</li>`;
  const levels: string[] = [];
  for (let i = 0; i < learn.length; i += 50) {
    const ws = learn.slice(i, i + 50);
    const rows = ws
      .map(
        (w, k) =>
          `<tr><td>${i + k + 1}</td><td class="he">${(w as { inf?: string }).inf ?? w.he}</td><td>${esc(tr[w.id])}</td><td class="he">${w.root ?? ''}</td><td>${w.n}</td></tr>`,
      )
      .join('');
    levels.push(
      `<section><h2>${esc(fill('words.level', { a: i + 1, b: i + ws.length }))} · ${esc(fill('words.seoUpTo', { p: Math.round(ws[ws.length - 1].cov) }))}</h2><table><thead><tr><th>№</th><th>${esc(s(ui, 'words.seoColWord'))}</th><th>${esc(s(ui, 'words.seoColTr'))}</th><th>${esc(s(ui, 'words.seoColRoot'))}</th><th>${esc(s(ui, 'words.seoColCount'))}</th></tr></thead><tbody>${rows}</tbody></table></section>`,
    );
  }
  const title = s(ui, 'words.seoTitle');
  const lead = s(ui, 'words.seoLead');
  return {
    title: `${title} · ${s(ui, 'app.title')}`,
    description: lead,
    url,
    type: 'article',
    root,
    lang,
    alternates: alternatesOf('hebrew-words'),
    image: 'hebrew-words',
    imageAlt: title,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'LearningResource',
      name: title,
      description: lead,
      url,
      inLanguage: lang,
      learningResourceType: ['vocabulary list', 'flashcards'],
      educationalLevel: 'adult',
      isAccessibleForFree: true,
      teaches: s(ui, 'words.menuLbl'),
      publisher: PUBLISHER, ...RIGHTS,
      isPartOf: SITE,
    },
    body: `<article><header><p><a href="${root}">${esc(s(ui, 'app.title'))}</a> · ${esc(s(ui, 'wing.adults'))} · ${esc(s(ui, 'words.menuLbl'))}</p>
<h1>${esc(title)}</h1><p>${esc(lead)}</p><ul>${cov}</ul><p>${esc(s(ui, 'words.seoHow'))}</p>
<p><a href="${root}#/words">${esc(s(ui, 'words.seoStart'))} →</a> · <a href="${root}${staticPath('neviim', lang).slice(1)}">${esc(s(ui, 'tanakh.neviim'))} →</a> · <a href="${root}${staticPath('ketuvim', lang).slice(1)}">${esc(s(ui, 'tanakh.ketuvim'))} →</a> · <a href="${root}${staticPath('learn-hebrew', lang).slice(1)}">${esc(s(ui, 'ln.seoShort'))} →</a></p></header>
${levels.join('\n')}
<p><small>${esc(s(ui, 'words.src'))}</small></p>
</article>`,
  };
}

/**
 * «Святое чтение» for search (`/tehillim/`): «Прочитай с нами всю книгу Теґилим за 102 минуты» — the recordings of all 150
 * chapters, the word lit up after the voice, the speeds, the ways to divide the book, every chapter with its opening words,
 * questions people ask (FAQPage). The app opens the reading of the day (`#/reading`).
 */
// all 150 chapters in public/reading/Audio (ffprobe, 02.11.2026: 357.2 min; 119 in two files) — the «102 minutes» at 3.5×;
// new recordings → measure again and fix the texts `reading.seo*`, `reading.so`
const TEHILLIM_AUDIO_SEC = 21431;
const TEHILLIM_RATES = [1, 1.5, 2, 2.5, 3, 3.5];
const tehillimIndex = JSON.parse(readFileSync('public/reading/tehillim/index.json', 'utf8')) as {
  words: number[];
  version: { title: string; source: string };
};
const firstVerse = (n: number) =>
  stripTaamim((JSON.parse(readFileSync(`public/reading/tehillim/${n}.json`, 'utf8')) as { v: string[] }).v[0])
    .replace(/[׀]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
function tehillimPage(lang: 'ru' | 'en' | 'de', ui: Ui): Page {
  const root = lang === 'ru' ? '../' : '../../';
  const url = `${SITE_URL}${staticPath('tehillim', lang)}`;
  const fill = (key: string, vars: Record<string, string | number>) => s(ui, key as keyof Ui).replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));
  const title = s(ui, 'reading.seoTitle');
  const lead = s(ui, 'reading.seoLead');
  const U = { ru: ['ч', 'мин'], en: ['h', 'min'], de: ['Std.', 'Min.'] }[lang];
  const num = (x: number) => (lang === 'en' ? String(x) : String(x).replace('.', ','));
  const dur = (sec: number) => {
    const m = Math.round(sec / 60);
    return `${Math.floor(m / 60)} ${U[0]} ${String(m % 60).padStart(2, '0')} ${U[1]}`;
  };
  const words = tehillimIndex.words.reduce((a, b) => a + b, 0);
  const span = (ps: { chapter: number; fromVerse?: number; toVerse?: number }[]) =>
    ps[0]?.chapter === 119 && ps.length === 1 ? `119:${ps[0].fromVerse}–${ps[0].toVerse}` : ps.length > 1 ? `${ps[0].chapter}–${ps[ps.length - 1].chapter}` : String(ps[0]?.chapter ?? '');
  const days = Array.from({ length: 30 }, (_, i) => i + 1)
    .map((d) => `<tr><td><a href="${root}#/reading/day/${d}">${d}</a></td><td>${span(dailyPortion(d))}</td></tr>`)
    .join('');
  const weekday = (n: number) =>
    n === 7 ? s(ui, 'shn.shabbat') : new Intl.DateTimeFormat(lang, { weekday: 'long', timeZone: 'UTC' }).format(new Date(Date.parse('2026-11-01T12:00:00Z') + (n - 1) * 864e5));
  const week = Array.from({ length: 7 }, (_, i) => i + 1)
    .map((n) => `<li><a href="${root}#/reading/week/${n}">${esc(weekday(n))}</a> — ${span(weekdayPortion(n))}</li>`)
    .join('');
  const rows = TEHILLIM_RATES.map((r) => {
    const sec = TEHILLIM_AUDIO_SEC / r;
    const row = esc(fill('reading.seoTimeRow', { rate: `${num(r)}×`, time: dur(sec) }));
    return `<li>${r === 3.5 ? `<b>${row} (${Math.round(sec / 60)} ${U[1]})</b>` : row}</li>`;
  }).join('');
  const chapters = Array.from({ length: CHAPTERS }, (_, i) => i + 1)
    .map((n) => `<li><a href="${root}#/reading/${n}">${esc(s(ui, 'reading.docChapter').replace('{n}', String(n)))}</a> <span class="he">(${hebrewNumber(n)})</span> · ${esc(s(ui, 'reading.seoWords').replace('{n}', String(tehillimIndex.words[n - 1])))}<br><span class="he">${esc(firstVerse(n))}</span></li>`)
    .join('');
  const faq = [1, 2, 3, 4].map((n) => [s(ui, `reading.seoQ${n}` as keyof Ui), s(ui, `reading.seoA${n}` as keyof Ui)]);
  const [lDay, lWeek, lAll] = s(ui, 'reading.seoHomeLinks').split(' · ');
  return {
    title: `${title} · ${s(ui, 'app.title')}`,
    description: lead,
    url,
    type: 'article',
    root,
    lang,
    alternates: alternatesOf('tehillim'),
    image: 'tehillim',
    imageAlt: title,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'LearningResource',
          name: title,
          description: lead,
          url,
          inLanguage: [lang, 'he'],
          learningResourceType: ['text', 'reading', 'audio', 'reading plan'],
          interactivityType: 'mixed',
          isAccessibleForFree: true,
          typicalAgeRange: '8-',
          teaches: s(ui, 'reading.seoShort'),
          timeRequired: `PT${Math.round(TEHILLIM_AUDIO_SEC / 3.5 / 60)}M`,
          about: { '@type': 'Book', name: 'Tehillim', alternateName: ['תהילים', 'Psalms', 'Теґилим'] },
          publisher: PUBLISHER, ...RIGHTS,
          isPartOf: SITE,
        },
        {
          '@type': 'FAQPage',
          inLanguage: lang,
          mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
        },
      ],
    },
    body: `<article><header><p><a href="${root}">${esc(s(ui, 'app.title'))}</a> · ${esc(s(ui, 'reading.title'))} · <span class="he">תהילים</span></p>
<h1>${esc(title)}</h1><p>${esc(lead)}</p><p>${esc(s(ui, 'reading.seoHow'))}</p>
<p><a href="${root}#/reading">${esc(s(ui, 'reading.seoStart'))} →</a> · <a href="${root}#/reading/week">${esc(lWeek)} →</a> · <a href="${root}${staticPath('learn-hebrew', lang).slice(1)}">${esc(s(ui, 'ln.seoShort'))} →</a></p></header>
<section><h2>${esc(s(ui, 'reading.seoTimeH'))}</h2><p>${esc(fill('reading.seoTimeP', { words: words.toLocaleString(lang === 'en' ? 'en-US' : lang === 'de' ? 'de-DE' : 'ru-RU'), total: dur(TEHILLIM_AUDIO_SEC) }))}</p><ul>${rows}</ul></section>
<section><h2>${esc(s(ui, 'reading.seoWaysH'))}</h2><ul>${[1, 2, 3, 4].map((k) => `<li>${esc(s(ui, `reading.seoHow${k}` as keyof Ui))}</li>`).join('')}</ul><p><a href="${root}#/reading">${esc(lDay)} →</a> · <a href="${root}#/reading/week">${esc(lWeek)} →</a></p></section>
<section><h2>${esc(s(ui, 'reading.seoDays'))}</h2><table><thead><tr><th>${esc(s(ui, 'reading.day'))}</th><th>${esc(s(ui, 'reading.seoColChapters'))}</th></tr></thead><tbody>${days}</tbody></table></section>
<section><h2>${esc(s(ui, 'reading.seoWeek'))}</h2><ul>${week}</ul></section>
<section id="chapters"><h2>${esc(s(ui, 'reading.seoChaptersH'))}</h2><p>${esc(lAll)}</p><ol class="tehillim-list">${chapters}</ol></section>
<section><h2>${esc(s(ui, 'reading.seoFaqH'))}</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>
<p><small>${esc(s(ui, 'reading.credit'))} <a href="${tehillimIndex.version.source}">${esc(tehillimIndex.version.title)}</a> · ${esc(s(ui, 'reading.pd'))}</small></p>
</article>`,
  };
}

/**
 * «Учить иврит — язык Торы и язык Пророков» for search (`/learn-hebrew/`): the course «Святой язык — уроки»
 * (src/core/lashon.ts) — how it works, the letters, the Torah words by portion, the levels of 50 words of Tanakh — and
 * the questions people ask (FAQPage). The app opens the course.
 */
function lashonPage(lang: 'ru' | 'en' | 'de', ui: Ui): Page {
  const root = lang === 'ru' ? '../' : '../../';
  const url = `${SITE_URL}${staticPath('learn-hebrew', lang)}`;
  const fill = (key: string, vars: Record<string, string | number>) => s(ui, key as keyof Ui).replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));
  const title = s(ui, 'ln.seoTitle');
  const lead = s(ui, 'ln.seoLead');
  const tw = torahWords(LESSONS, lang);
  const torah = [...new Set(tw.map((w) => w.parsha))]
    .map((p) => {
      const ws = tw.filter((w) => w.parsha === p && !w.he.includes(' '));
      return `<h3>${esc(PARSHIOT[p].name[lang] ?? PARSHIOT[p].name.ru)} · <span class="he">${PARSHIOT[p].he}</span></h3><ul>${ws
        .map((w) => `<li><span class="he">${w.he}</span> — ${esc(w.tr)}</li>`)
        .join('')}</ul>`;
    })
    .join('\n');
  const tr = WORD_TR[lang];
  const learn = WORDS.words.filter((w) => tr[w.id]);
  const levels: string[] = [];
  for (let i = 0; i < learn.length; i += 50) {
    const ws = learn.slice(i, i + 50);
    levels.push(`<li><b>${esc(fill('ln.group', { n: i / 50 + 1, a: i + 1, b: i + ws.length }))}</b>: ${ws
      .slice(0, 8)
      .map((w) => `<span class="he">${w.he}</span> (${esc(tr[w.id])})`)
      .join(', ')}…</li>`);
  }
  const faq = [1, 2, 3, 4].map((n) => [s(ui, `ln.seoQ${n}` as keyof Ui), s(ui, `ln.seoA${n}` as keyof Ui)]);
  return {
    title: `${title} · ${s(ui, 'app.title')}`,
    description: lead,
    url,
    type: 'article',
    root,
    lang,
    alternates: alternatesOf('learn-hebrew'),
    image: 'learn-hebrew',
    imageAlt: title,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'LearningResource',
          name: title,
          description: lead,
          url,
          inLanguage: lang,
          learningResourceType: ['lesson', 'quiz', 'flashcards'],
          interactivityType: 'active',
          isAccessibleForFree: true,
          typicalAgeRange: '8-',
          teaches: s(ui, 'ln.seoShort'),
          about: [
            { '@type': 'Language', name: 'Biblical Hebrew', alternateName: ['Lashon HaKodesh', 'לשון הקודש'] },
            { '@type': 'Thing', name: 'Torah' },
            { '@type': 'Thing', name: 'Nevi’im (Prophets)' },
          ],
          publisher: PUBLISHER, ...RIGHTS,
          isPartOf: SITE,
        },
        {
          '@type': 'FAQPage',
          inLanguage: lang,
          mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
        },
      ],
    },
    body: `<article><header><p><a href="${root}">${esc(s(ui, 'app.title'))}</a> · ${esc(s(ui, 'academy.fac.lashon'))} · <span class="he">לשון הקודש</span></p>
<h1>${esc(title)}</h1><p>${esc(lead)}</p><p>${esc(s(ui, 'ln.seoHow'))}</p>
<p><a href="${root}#/lashon">${esc(s(ui, 'ln.seoStart'))} →</a> · <a href="${root}${staticPath('letters', lang).slice(1)}">${esc(s(ui, 'abc.title'))} →</a> · <a href="${root}${staticPath('hebrew-words', lang).slice(1)}">${esc(s(ui, 'words.seoShort'))} →</a></p></header>
<section><h2>${esc(s(ui, 'ln.seoAbcH'))}</h2><p>${esc(s(ui, 'ln.seoAbcP'))}</p><p class="he">${[...ALEPH_BET, ...FINAL_FORMS].join(' ')}</p></section>
<section><h2>${esc(s(ui, 'ln.seoTorahH'))}</h2><p>${esc(s(ui, 'ln.seoTorahP'))}</p>
${torah}</section>
<section><h2>${esc(s(ui, 'ln.seoTanakhH'))}</h2><p>${esc(s(ui, 'ln.seoTanakhP'))}</p><ul>${levels.join('')}</ul></section>
<section><h2>${esc(s(ui, 'ln.seoFaqH'))}</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('\n')}</section>
<p><small>${esc(s(ui, 'words.src'))}</small></p>
</article>`,
  };
}

/**
 * «Всё бесплатно» for search and sharing (`/free/`): what the academy gives without a subscription — the same list as the
 * app's page `#/free` (src/core/freeFeatures.ts), each feature with a link into the app.
 */
function freePage(lang: 'ru' | 'en' | 'de', ui: Ui): Page {
  const root = lang === 'ru' ? '../' : '../../';
  const url = `${SITE_URL}${staticPath('free', lang)}`;
  const title = s(ui, 'free.seoTitle');
  const lead = s(ui, 'free.lead');
  const items = FREE_FEATURES.map((f) => ({ f, h: s(ui, `free.${f.id}.h` as keyof Ui), p: s(ui, `free.${f.id}.p` as keyof Ui) }));
  return {
    title,
    description: lead,
    url,
    type: 'website',
    root,
    lang,
    alternates: alternatesOf('free'),
    image: 'free',
    imageAlt: s(ui, 'free.title'),
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'WebPage', name: title, description: lead, url, inLanguage: lang, isAccessibleForFree: true, publisher: PUBLISHER, ...RIGHTS, isPartOf: SITE },
        {
          '@type': 'ItemList',
          name: s(ui, 'free.title'),
          itemListElement: items.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.h, description: x.p, url: `${SITE_URL}/${x.f.href}` })),
        },
      ],
    },
    body: `<article><header><p><a href="${root}">${esc(s(ui, 'app.title'))}</a> · ${esc(s(ui, 'free.title'))}</p>
<h1>${esc(s(ui, 'free.title'))}</h1><p>${esc(lead)}</p><p><b>${esc(s(ui, 'free.badges'))}</b></p></header>
${items.map((x) => `<section><h2>${esc(x.h)} <span class="he">${x.f.he}</span></h2><p>${esc(x.p)}</p><p><a href="${root}${x.f.href}">${esc(s(ui, 'free.open'))} →</a></p></section>`).join('\n')}
<section><h2>${esc(s(ui, 'free.whyH'))}</h2><p>${esc(s(ui, 'free.whyP'))}</p><p><a href="${root}">${esc(s(ui, 'free.start'))} →</a> · <a href="https://mychitas.app/donate">${esc(s(ui, 'free.donate'))}</a></p></section>
</article>`,
  };
}

/** the day of the build: what is already open (passages of «Хасидут», weeks of the quiz) */
const today = new Date().toISOString().slice(0, 10);
// «Викторина вместе»: the decks — the quiz server takes a deck from here, never from the host
const quizDir = 'src/tanakh/quiz';
const tanakhQuiz = Object.fromEntries(
  readdirSync(quizDir)
    .filter((f) => f.endsWith('.json'))
    .map((f) => [f.slice(0, -5), JSON.parse(readFileSync(`${quizDir}/${f}`, 'utf8')) as DayQuiz]),
);
const quiz = buildDecks(tanakhQuiz, { ru, en, de, uk: { ...ru, ...ukUi } }, storyData());
const badDecks = deckProblems(quiz.decks);
if (badDecks.length) throw new Error(`quiz decks the server would refuse: ${badDecks.join(', ')}`);
/**
 * «Хасидут» for search: what «Ґемшех Самех-Вав» is and how it is learnt (a passage a study day, up to 10 minutes), and the
 * passages already open — title and the project's «Коротко»; the text itself only in the app, with the Neirot credit.
 */
function hemshechPage(lang: 'ru' | 'en' | 'de', ui: Ui): Page {
  const root = lang === 'ru' ? '../' : '../../';
  const url = `${SITE_URL}${staticPath('hemshech', lang)}`;
  const title = s(ui, 'hs.seoTitle');
  const lead = plain(s(ui, 'hs.lead'));
  const open = allPassages().filter((_, k) => passageDate(k) <= today);
  const list = HEMSHECH.maamarim
    .map((m) => ({ m, ps: open.filter((x) => x.m === m).map((x) => x.p) }))
    .filter((x) => x.ps.length)
    .map(
      ({ m, ps }) =>
        `<section><h2>${esc(m.title[lang])}</h2><ol>${ps
          .map((p) => `<li><a href="${root}#/hemshech/${p.id}">${esc(p.title[lang])}</a> — ${esc(plain(p.summary[lang]))}</li>`)
          .join('')}</ol></section>`,
    )
    .join('\n');
  return {
    title: `${title} · ${s(ui, 'app.title')}`,
    description: lead,
    url,
    type: 'article',
    root,
    lang,
    alternates: alternatesOf('hemshech'),
    image: 'hemshech',
    imageAlt: title,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'LearningResource',
      name: title,
      description: lead,
      url,
      inLanguage: lang,
      learningResourceType: ['reading plan', 'quiz'],
      educationalLevel: 'adult',
      isAccessibleForFree: true,
      author: { '@type': 'Person', name: 'Rabbi Sholom DovBer Schneersohn' },
      publisher: PUBLISHER, ...RIGHTS,
      isPartOf: SITE,
    },
    body: `<article><header><p><a href="${root}">${esc(s(ui, 'app.title'))}</a> · ${esc(s(ui, 'wing.adults'))} · ${esc(s(ui, 'hs.menuLbl'))}</p>
<h1>${esc(title)}</h1><p>${esc(lead)}</p>
<p><a href="${root}#/hemshech">${esc(s(ui, 'hs.today'))} →</a></p></header>
${list}
<p><small>${esc(HEMSHECH.credit[lang])} · <a href="${HEMSHECH.creditUrl}">neirot.com</a>. ${esc(s(ui, 'hs.rights'))} Neirot.com</small></p>
</article>`,
  };
}

/**
 * Four pages for search (owner, 02.12.2026): «Дрейдл», the Siddur, «Тания — урок в день», «Мишне Тора — глава в день».
 * Texts — scripts/seo-pages-text.ts; the data — what the app shows (the cycle of the Rambam, the Tanya's index, the Siddur's
 * sections); the app opens `#/dreidel`, `#/reading/siddur/shacharit`, `#/tanya`, `#/rambam` (STATIC_PAGES).
 */
type SeoLang = 'ru' | 'en' | 'de';
const dayFmt = (lang: SeoLang) => new Intl.DateTimeFormat(lang, { weekday: 'short', day: 'numeric', month: 'long', timeZone: 'UTC' });
const isoPlus = (iso: string, n: number) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
function seoPage(
  page: StaticPage,
  lang: SeoLang,
  ui: Ui,
  x: SeoText,
  o: { image: string; type: object; start: string; middle: string; he: string; vars?: Record<string, string> },
): Page {
  const root = lang === 'ru' ? '../' : '../../';
  const url = `${SITE_URL}${staticPath(page, lang)}`;
  const fill = (t: string) => t.replace(/\{(\w+)\}/g, (m, k) => o.vars?.[k] ?? m);
  const title = x.title[lang];
  const lead = x.lead[lang];
  const faq = x.faq[lang];
  return {
    title: `${title} · ${s(ui, 'app.title')}`,
    description: lead,
    url,
    type: 'article',
    root,
    lang,
    alternates: alternatesOf(page),
    image: o.image,
    imageAlt: title,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        { name: title, description: lead, url, inLanguage: [lang, 'he'], isAccessibleForFree: true, publisher: PUBLISHER, ...RIGHTS, isPartOf: SITE, ...o.type },
        {
          '@type': 'FAQPage',
          inLanguage: lang,
          mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: s(ui, 'app.title'), item: `${SITE_URL}${lang === 'ru' ? '/' : `/${lang}/`}` },
            { '@type': 'ListItem', position: 2, name: x.crumb[lang], item: url },
          ],
        },
      ],
    },
    body: `<article><header><p><a href="${root}">${esc(s(ui, 'app.title'))}</a> · ${esc(x.crumb[lang])} · <span class="he">${o.he}</span></p>
<h1>${esc(title)}</h1><p>${esc(lead)}</p>
<p><a href="${root}${o.start}"><b>${esc(x.start[lang])} →</b></a></p></header>
${x.sections.map((sec) => `<section><h2>${esc(sec.h[lang])}</h2><p>${esc(fill(sec.p[lang]))}</p></section>`).join('\n')}
${o.middle}
<section><h2>${esc(s(ui, 'tanakh.seo.faqH'))}</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>
<p><a href="${root}${o.start}">${esc(x.start[lang])} →</a> · <a href="${root}${staticPath('free', lang).slice(1)}">${esc(s(ui, 'free.title'))} →</a></p>
</article>`,
  };
}

function dreidelPage(lang: SeoLang, ui: Ui): Page {
  // the next Hanukkah (or this one, while it lasts): the first candle — the evening before 25 Kislev
  const hy = new HDate(new Date(`${today}T12:00:00Z`)).getFullYear();
  let first = new HDate(25, 'Kislev', hy).greg();
  if (Date.parse(`${today}T00:00:00Z`) > first.getTime() + 7 * 864e5) first = new HDate(25, 'Kislev', hy + 1).greg();
  const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const d25 = iso(first);
  const fmt = new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const at = (i: string) => fmt.format(new Date(`${i}T12:00:00Z`));
  const year = String(new Date(`${d25}T12:00:00Z`).getUTCFullYear());
  const X = DREIDEL;
  const middle = `<section><h2>${esc(lang === 'ru' ? 'Что значат буквы' : lang === 'de' ? 'Was die Buchstaben bedeuten' : 'What the letters mean')}</h2><ul>${(['nun', 'gimel', 'hei', 'shin'] as const)
    .map((k) => `<li>${esc(X.letters[k][lang])}</li>`)
    .join('')}</ul></section>
<section><h2>${esc(X.datesH[lang].replace('{year}', year))}</h2><p>${esc(X.dates[lang].replace('{first}', at(isoPlus(d25, -1))).replace('{last}', at(isoPlus(d25, 7))).replace(/\.\./g, '.'))}</p></section>`;
  return seoPage('dreidel', lang, ui, X, {
    image: 'dreidel',
    he: 'סביבון',
    start: '#/dreidel',
    middle,
    type: { '@type': ['VideoGame', 'WebApplication'], applicationCategory: 'GameApplication', operatingSystem: 'Any', genre: 'Hanukkah', numberOfPlayers: { '@type': 'QuantitativeValue', minValue: 1, maxValue: 30 }, offers: { '@type': 'Offer', price: 0, priceCurrency: 'EUR' } },
  });
}

/** «Установка мезузы» for search: the 12 main questions (FAQ), the steps, the blessing, the online check — from src/mezuzah. */
const MZ = { ru: mzRu, en: mzEn, de: mzDe };
const mzPlain = (h: string) => h.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
function mezuzahPage(lang: SeoLang, ui: Ui): Page {
  const m = MZ[lang];
  const X: SeoText = { ...MEZUZAH, faq: { ru: [], en: [], de: [], [lang]: Object.values(m.ui.tiles).map(([q, a]) => [q, a]) } as SeoText['faq'] };
  const middle = `<section><h2>${esc(MEZUZAH.stepsH[lang])}</h2><ol>${m.steps.map(([h, b]) => `<li><b>${esc(h)}</b> — ${esc(mzPlain(b))}</li>`).join('')}</ol></section>
<section><h2>${esc(MEZUZAH.blessingH[lang])}</h2><p class="he">${esc(MZ_BLESSING)}</p><p><i>${esc(m.blessing.translit)}</i></p><p>${esc(m.blessing.tr)}</p><p>${esc(mzPlain(m.blessing.how))}</p></section>
<section><h2>${esc(MEZUZAH.onlineH[lang])}</h2><p>${esc(MEZUZAH.online[lang])}</p><p><a href="${lang === 'ru' ? '../' : '../../'}#/mezuzah">${esc(m.ui.online.bannerBtn)} →</a></p></section>
<p><small>${esc(mzPlain(m.note))}</small></p>`;
  return seoPage('mezuzah', lang, ui, X, {
    image: 'mezuzah',
    he: 'מְזוּזָה',
    start: '#/mezuzah',
    middle,
    type: { '@type': ['Article', 'HowTo'], about: { '@type': 'Thing', name: 'Mezuzah', alternateName: ['מזוזה', 'Мезуза', 'Mesusa'] }, step: m.steps.map(([h, b], i) => ({ '@type': 'HowToStep', position: i + 1, name: h, text: mzPlain(b) })) },
  });
}
/* ───── the games: the hub `/games/` and the pages of «Слово дня», «Четвёрки», Zip (owner, 13.12.2026) ───── */
const GAME_TYPE = { '@type': ['VideoGame', 'WebApplication'], applicationCategory: 'GameApplication', operatingSystem: 'Any', genre: 'Puzzle', offers: { '@type': 'Offer', price: 0, priceCurrency: 'EUR' } };
function gamesPage(lang: SeoLang, ui: Ui): Page {
  const root = lang === 'ru' ? '../' : '../../';
  const middle = `<section><h2>${esc(GAMES.listH[lang])}</h2><ul>${GAMES.list
    .map((g) => {
      const href = g.page ? `${root}${staticPath(g.page, lang).slice(1)}` : `${root}#/${g.route}`;
      return `<li><a href="${href}"><b>${esc(g.name[lang])}</b></a> · <span class="he">${g.he}</span> — ${esc(g.line[lang])}</li>`;
    })
    .join('')}</ul></section>`;
  return seoPage('games', lang, ui, GAMES, {
    image: 'games',
    he: 'מִשְׂחָקִים',
    start: '#/games',
    middle,
    type: { '@type': 'CollectionPage', hasPart: GAMES.list.map((g) => ({ '@type': 'VideoGame', name: g.name[lang], description: g.line[lang] })) },
  });
}
/** a daily game's page; at the end — the other games */
function gamePage(page: 'word-day' | 'groups' | 'zip', x: SeoText, he: string, lang: SeoLang, ui: Ui): Page {
  const root = lang === 'ru' ? '../' : '../../';
  const others = GAMES.list.filter((g) => g.id !== page);
  const middle = `<section><h2>${esc(GAMES.crumb[lang])}</h2><p>${others
    .map((g) => `<a href="${g.page ? `${root}${staticPath(g.page, lang).slice(1)}` : `${root}#/${g.route}`}">${esc(g.name[lang])}</a>`)
    .join(' · ')} · <a href="${root}${staticPath('games', lang).slice(1)}">${esc(GAMES.start[lang])} →</a></p></section>`;
  return seoPage(page, lang, ui, x, { image: page, he, start: `#/${page}`, middle, type: { ...GAME_TYPE, inLanguage: [lang, 'he'] } });
}

const siddurIndex = JSON.parse(readFileSync('public/reading/siddur/index.json', 'utf8')) as Record<string, { title: string; t: Record<SeoLang, string> }[]>;
function siddurPage(lang: SeoLang, ui: Ui): Page {
  const root = lang === 'ru' ? '../' : '../../';
  const X = SIDDUR;
  const middle = `<section><h2>${esc(X.prayersH[lang])}</h2>${(Object.keys(X.prayer) as (keyof typeof X.prayer)[])
    .map(
      (id) =>
        `<h3><a href="${root}#/reading/siddur/${id}">${esc(X.prayer[id][lang])}</a></h3>${
          siddurIndex[id]?.length ? `<ul>${siddurIndex[id].map((sec) => `<li>${esc(sec.t[lang])} — <span class="he">${esc(sec.title)}</span></li>`).join('')}</ul>` : ''
        }`,
    )
    .join('\n')}</section>`;
  return seoPage('siddur', lang, ui, X, {
    image: 'siddur',
    he: 'סידור',
    start: '#/reading/siddur/shacharit',
    middle,
    type: { '@type': 'LearningResource', learningResourceType: ['text', 'audio', 'prayer book'], about: { '@type': 'Book', name: 'Siddur Tehillat Hashem', alternateName: ['סידור תהלת ה׳', 'Сидур'] } },
  });
}

const tanyaIndex = JSON.parse(readFileSync('public/tanya/index.json', 'utf8')) as { m: Record<string, string>; p: Record<string, string> };
function tanyaPage(lang: SeoLang, ui: Ui): Page {
  const root = lang === 'ru' ? '../' : '../../';
  const fmt = dayFmt(lang);
  const rows: string[] = [];
  for (let i = 0; i < 14; i++) {
    const day = isoPlus(today, i);
    const { kind, keys } = tanyaKeys(day);
    const id = tanyaIndex[kind][keys[0]];
    const file = `public/tanya/text/${id}.json`;
    if (!id || !existsSync(file)) continue;
    const t = JSON.parse(readFileSync(file, 'utf8')) as { where: string; sections: { paras: string[] }[] };
    const words = t.sections[0]?.paras[0]?.replace(/<[^>]+>/g, '').split(/\s+/).slice(0, 12).join(' ') ?? '';
    rows.push(`<li><a href="${root}#/tanya/${day}">${esc(fmt.format(new Date(`${day}T12:00:00Z`)))}</a> — <span class="he">${esc(t.where)}</span><br><span class="he">${esc(words)}…</span></li>`);
  }
  const middle = rows.length ? `<section><h2>${esc(TANYA.daysH[lang])}</h2><ul>${rows.join('')}</ul></section>` : '';
  return seoPage('tanya', lang, ui, TANYA, {
    image: 'tanya',
    he: 'תניא',
    start: '#/tanya',
    middle,
    type: { '@type': 'LearningResource', learningResourceType: ['text', 'reading plan', 'presentation'], author: { '@type': 'Person', name: 'Rabbi Schneur Zalman of Liadi' }, about: { '@type': 'Book', name: 'Tanya', alternateName: ['תניא', 'Likkutei Amarim'] } },
  });
}

const SEFARIM: [string, string, Record<SeoLang, string>][] = [
  ['Sefer Madda', 'ספר המדע', { ru: 'Мада — знание', en: 'Knowledge', de: 'Erkenntnis' }],
  ['Sefer Ahavah', 'ספר אהבה', { ru: 'Аґава — любовь', en: 'Love', de: 'Liebe' }],
  ['Sefer Zemanim', 'ספר זמנים', { ru: 'Зманим — времена', en: 'Times', de: 'Zeiten' }],
  ['Sefer Nashim', 'ספר נשים', { ru: 'Нашим — женщины', en: 'Women', de: 'Frauen' }],
  ['Sefer Kedushah', 'ספר קדושה', { ru: 'Кдуша — святость', en: 'Holiness', de: 'Heiligkeit' }],
  ['Sefer Haflaah', 'ספר הפלאה', { ru: 'Ґафлаа — обеты', en: 'Utterances', de: 'Gelübde' }],
  ['Sefer Zeraim', 'ספר זרעים', { ru: 'Зраим — семена', en: 'Seeds', de: 'Saaten' }],
  ['Sefer Avodah', 'ספר עבודה', { ru: 'Авода — служение в Храме', en: 'Temple Service', de: 'Tempeldienst' }],
  ['Sefer Korbanot', 'ספר קרבנות', { ru: 'Корбанот — жертвы', en: 'Offerings', de: 'Opfer' }],
  ['Sefer Taharah', 'ספר טהרה', { ru: 'Тгара — чистота', en: 'Purity', de: 'Reinheit' }],
  ['Sefer Nezikim', 'ספר נזיקין', { ru: 'Незикин — ущерб', en: 'Damages', de: 'Schäden' }],
  ['Sefer Kinyan', 'ספר קנין', { ru: 'Кинъян — приобретение', en: 'Acquisition', de: 'Erwerb' }],
  ['Sefer Mishpatim', 'ספר משפטים', { ru: 'Мишпатим — законы', en: 'Judgments', de: 'Rechtsurteile' }],
  ['Sefer Shoftim', 'ספר שופטים', { ru: 'Шофтим — судьи', en: 'Judges', de: 'Richter' }],
];
function rambamPage(lang: SeoLang, ui: Ui): Page {
  const root = lang === 'ru' ? '../' : '../../';
  const fmt = dayFmt(lang);
  const X = RAMBAM;
  const total = RAMBAM_BOOKS.reduce((a, b) => a + b.ch, 0);
  const rows: string[] = [];
  for (let i = 0; i < 14; i++) {
    const day = isoPlus(today, i);
    const c = chapterOn(day);
    const file = `public/rambam/text/${c.id}.json`;
    const first = existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as { he: string[] }).he[0]?.replace(/<[^>]+>/g, '').split(/\s+/).slice(0, 12).join(' ') : '';
    const name = lang === 'ru' && c.book.ru ? c.book.ru : `Hilchot ${c.book.en}`;
    rows.push(
      `<li><a href="${root}#/rambam/${day}">${esc(fmt.format(new Date(`${day}T12:00:00Z`)))}</a> — ${esc(name)}, ${lang === 'ru' ? 'глава' : lang === 'de' ? 'Kapitel' : 'chapter'} ${c.perek}${c.book.he ? ` · <span class="he">${esc(c.book.he)} ${hebrewNumber(c.perek)}</span>` : ''}${first ? `<br><span class="he">${esc(first)}…</span>` : ''}</li>`,
    );
  }
  const books = SEFARIM.map(([path, he, name]) => {
    const hs = RAMBAM_BOOKS.filter((b) => b.path?.startsWith(`${path}/`));
    return `<li><span class="he">${he}</span> — ${esc(name[lang])}: ${hs.length} · ${hs.reduce((a, b) => a + b.ch, 0)} ${esc(X.chapters[lang])}</li>`;
  }).join('');
  const middle = `<section><h2>${esc(X.daysH[lang])}</h2><ul>${rows.join('')}</ul></section>
<section><h2>${esc(X.booksH[lang])}</h2><ul>${books}</ul></section>`;
  return seoPage('rambam', lang, ui, X, {
    image: 'rambam',
    he: 'משנה תורה',
    start: '#/rambam',
    middle,
    vars: { chapters: String(total) },
    type: { '@type': 'LearningResource', learningResourceType: ['text', 'reading plan', 'presentation'], author: { '@type': 'Person', name: 'Rambam (Rabbi Moshe ben Maimon)' }, about: { '@type': 'Book', name: 'Mishneh Torah', alternateName: ['משנה תורה', 'Мишне Тора'] } },
  });
}

/** «Викторина вместе» for search: what it is, how a game goes, and the question sets the site has now. */
function quizPage(lang: 'ru' | 'en' | 'de', ui: Ui): Page {
  const root = lang === 'ru' ? '../' : '../../';
  const url = `${SITE_URL}${staticPath('quiz', lang)}`;
  const title = s(ui, 'lq.seoTitle');
  const lead = s(ui, 'lq.lead');
  const kinds = ['torah', 'stories', 'words', 'gematria', 'books', 'kings', 'tanakh', 'hs'] as const;
  const sets = kinds
    .map((k) => ({ k, ds: quiz.index.filter((d) => d.kind === k && !d.id.endsWith('-plus') && (!d.from || d.from <= today)) }))
    .filter((g) => g.ds.length)
    .map((g) => `<h3>${esc(s(ui, `lq.group.${g.k}` as keyof Ui))}</h3><ul>${g.ds.map((d) => `<li>${esc(d.title[lang])} — ${esc(s(ui, 'lq.seoCount').replace('{n}', String(d.n)))}</li>`).join('')}</ul>`)
    .join('');
  return {
    title: `${title} · ${s(ui, 'app.title')}`,
    description: lead,
    url,
    type: 'article',
    root,
    lang,
    alternates: alternatesOf('quiz'),
    image: 'quiz',
    imageAlt: title,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'LearningResource',
      name: title,
      description: lead,
      url,
      inLanguage: lang,
      learningResourceType: ['quiz', 'game'],
      interactivityType: 'active',
      isAccessibleForFree: true,
      publisher: PUBLISHER, ...RIGHTS,
      isPartOf: SITE,
    },
    body: `<article><header><p><a href="${root}">${esc(s(ui, 'app.title'))}</a> · ${esc(s(ui, 'lq.title'))}</p>
<h1>${esc(title)}</h1><p>${esc(lead)}</p></header>
<section><h2>${esc(s(ui, 'lq.howH'))}</h2><ol>${[1, 2, 3].map((k) => `<li><b>${esc(s(ui, `lq.how${k}` as keyof Ui))}</b> — ${esc(s(ui, `lq.how${k}s` as keyof Ui))}</li>`).join('')}</ol>
<p><a href="${root}#/quiz">${esc(s(ui, 'lq.hostGo'))} →</a></p></section>
<section><h2>${esc(s(ui, 'lq.step1'))}</h2>${sets}</section>
</article>`,
  };
}

/** «Святая музыка»: the niggunim — about each and its words (with how it is read and a translation on en/de); the app opens `#/nigun` */
function nigunPage(lang: 'ru' | 'en' | 'de', ui: Ui): Page {
  const root = lang === 'ru' ? '../' : '../../';
  const url = `${SITE_URL}${staticPath('nigun', lang)}`;
  const title = `${s(ui, 'nigun.title')} — ${s(ui, 'nigun.seoTitle')}`;
  const lead = s(ui, 'nigun.lead');
  return {
    title: `${title} · ${s(ui, 'app.title')}`,
    description: lead,
    url,
    type: 'article',
    root,
    lang,
    alternates: alternatesOf('nigun'),
    lastmod: latest(changed('src/nigun', 'public/nigun'), changed(`src/i18n/locales/${lang}.ts`)),
    image: 'nigun',
    imageAlt: title,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'LearningResource',
          name: title,
          description: lead,
          url,
          inLanguage: lang,
          learningResourceType: ['audio', 'game'],
          interactivityType: 'active',
          isAccessibleForFree: true,
          publisher: PUBLISHER, ...RIGHTS,
          isPartOf: SITE,
          hasPart: NIGUNIM.map((n) => ({
            '@type': 'MusicComposition',
            name: n.title[lang],
            inLanguage: n.lang,
            description: n.about[lang],
            recordedAs: { '@type': 'MusicRecording', name: n.title[lang], url: `${homeUrl(lang)}#/nigun/${n.id}`, audio: { '@type': 'AudioObject', contentUrl: `${SITE_URL}/${n.audio}` } },
          })),
        },
        crumbs(lang, s(ui, 'nigun.title'), url),
      ],
    },
    body: `<article><header><p><a href="${root}${lang === 'ru' ? '' : `${lang}/`}">${esc(s(ui, 'app.title'))}</a> · ${esc(s(ui, 'nigun.sub'))}</p>
<h1>${esc(title)}</h1><p>${esc(lead)}</p></header>
${NIGUNIM.map(
  (n) => `<section><h2>${esc(n.title[lang])}</h2><p>${esc(n.about[lang])}</p><p><a href="${root}#/nigun/${n.id}">${esc(s(ui, 'nigun.karaoke'))} →</a></p>
<h3>${esc(s(ui, 'nigun.seoAbout'))}</h3><ol>${n.lines
    .map((x) => `<li>${esc(x.text)}${lang !== n.lang && x.tr?.[lang] ? ` — <i>${esc(x.read?.[lang] ?? '')}</i>: ${esc(x.tr[lang]!)}` : ''}</li>`)
    .join('')}</ol>
<p>${esc(s(ui, 'nigun.credit'))} <a href="${n.source.url}">${esc(n.source.name)}</a></p></section>`,
).join('\n')}
</article>`,
  };
}

const STATIC_OUT: [string, Page][] = LANGS.flatMap(({ lang, ui }) => [
  [staticPath('mental-math', lang), mathPage(lang, ui)] as [string, Page],
  [staticPath('daily', lang), dailyPage(lang, ui)] as [string, Page],
  [staticPath('facts', lang), factsPage(lang, ui)] as [string, Page],
  [staticPath('letters', lang), lettersPage(lang, ui)] as [string, Page],
  [staticPath('neviim', lang), tanakhPage('neviim', lang, ui)] as [string, Page],
  [staticPath('ketuvim', lang), tanakhPage('ketuvim', lang, ui)] as [string, Page],
  [staticPath('hebrew-words', lang), wordsPage(lang, ui)] as [string, Page],
  [staticPath('hemshech', lang), hemshechPage(lang, ui)] as [string, Page],
  [staticPath('quiz', lang), quizPage(lang, ui)] as [string, Page],
  ...(NIGUN_PUBLIC ? [[staticPath('nigun', lang), nigunPage(lang, ui)] as [string, Page]] : []),
  [staticPath('learn-hebrew', lang), lashonPage(lang, ui)] as [string, Page],
  [staticPath('tehillim', lang), tehillimPage(lang, ui)] as [string, Page],
  [staticPath('free', lang), freePage(lang, ui)] as [string, Page],
  [staticPath('dreidel', lang), dreidelPage(lang, ui)] as [string, Page],
  [staticPath('siddur', lang), siddurPage(lang, ui)] as [string, Page],
  [staticPath('tanya', lang), tanyaPage(lang, ui)] as [string, Page],
  [staticPath('rambam', lang), rambamPage(lang, ui)] as [string, Page],
  [staticPath('mezuzah', lang), mezuzahPage(lang, ui)] as [string, Page],
  [staticPath('games', lang), gamesPage(lang, ui)] as [string, Page],
  [staticPath('word-day', lang), gamePage('word-day', WORD_DAY, 'מִלַּת הַיּוֹם', lang, ui)] as [string, Page],
  [staticPath('groups', lang), gamePage('groups', GROUPS_SEO, 'רְבִיעִיּוֹת', lang, ui)] as [string, Page],
  [staticPath('zip', lang), gamePage('zip', ZIP_SEO, 'פָּסוּק', lang, ui)] as [string, Page],
]);

/* ───── «Рассказы Танаха»: every story whole on its own page, in every language it has — the browser's reading mode, search ───── */
const STORY_LANGS = ['ru', 'en', 'de', 'uk'] as const;
const STORY_UI: Record<StoryLang, Record<string, unknown>> = { ru, en, de, uk: { ...ru, ...ukUi } };
const storyFile = <T,>(lang: StoryLang, f: string) => JSON.parse(readFileSync(`public/stories/${lang === 'ru' ? '' : `${lang}/`}${f}.json`, 'utf8')) as T;
const storyAlts = JSON.parse(readFileSync('public/stories/art/alt.json', 'utf8')) as Record<string, Record<StoryLang, string>>;
const STORY_OUT: [string, Page][] = STORY_LANGS.flatMap((lang) => {
  const t = (k: string) => esc(String(STORY_UI[lang][k]));
  const index = storyFile<StoriesIndex>(lang, 'index');
  return [...allStories(index), ...torahStories(index)].map((m): [string, Page] => {
    const all = rowOf(index, m.n);
    const i = all.indexOf(m);
    const x = storyFile<Story>(lang, String(m.n));
    const path = storyPath(m.n, lang);
    const url = `${SITE_URL}${path}`;
    const near = (o: typeof m | undefined, k: string) => (o ? `<p><a href="${storyPath(o.n, lang)}">${t(k)}: ${esc(o.t)}</a></p>` : '');
    return [
      path,
      {
        title: `${x.title} — ${storyPlace(m, lang)} · ${STORY_UI[lang]['app.title']}`,
        description: x.intro,
        url,
        type: 'article',
        root: lang === 'ru' ? '../../' : '../../../',
        lang,
        alternates: STORY_LANGS.map((l) => ({ lang: l, url: `${SITE_URL}${storyPath(m.n, l)}` })),
        image: 'site',
        imageAlt: x.title,
        lastmod: changed('public/stories'),
        jsonLd: { '@context': 'https://schema.org', '@type': 'Article', headline: x.title, description: x.intro, url, inLanguage: lang, isAccessibleForFree: true, publisher: PUBLISHER, ...RIGHTS, isPartOf: SITE },
        body: `<article class="story-read" lang="${lang}"><h1>${esc(x.title)}</h1>
<p>${t('stories.tells')}: ${esc(storyPlace(m, lang))}</p>
<img src="/stories/art/${m.n}.svg" alt="${esc(storyAlts[m.n]?.[lang] ?? '')}" width="800" height="450" />
<p>${esc(x.intro)}</p>
${x.parts.map((p) => `<section>${p.h ? `<h2>${esc(p.h)}</h2>` : ''}${p.p.map((q) => (typeof q === 'string' ? `<p>${esc(q)}</p>` : `<blockquote><p>${esc(q.q)}</p></blockquote>`)).join('\n')}</section>`).join('\n')}
<section><h2>${t('stories.lesson')}</h2>${x.lesson.split('\n').map((p) => `<p>${esc(p)}</p>`).join('')}</section>
<section><h2>${t('stories.think')}</h2><p>${esc(x.question)}</p></section>
</article>
${near(all[i - 1], 'stories.prev')}${near(all[i + 1], 'stories.next')}`,
      },
    ];
  });
});
// lastmod: pages that change every day (the passage of the day, the opened passages, the quiz sets of the week) — today;
// the facts — from the lessons; the rest — when their texts or this script changed
const DAILY_PAGES = ['daily', 'neviim', 'ketuvim', 'hemshech', 'quiz', 'dreidel', 'tanya', 'rambam'];
for (const [path, page] of STATIC_OUT)
  page.lastmod ??= DAILY_PAGES.some((d) => path.endsWith(`/${d}/`))
    ? today
    : path.endsWith('/facts/')
      ? latest(...LESSONS.map(lessonChanged))
      : changed('scripts/prerender.ts', `src/i18n/locales/${page.lang ?? 'ru'}.ts`, 'src/tanakh/words');

/* ───── write ───── */

const HOMES = LESSON_LANGS.map((lang) => homePage(lang));
for (const h of HOMES) {
  const dir = `${DIST}${h.url.slice(SITE_URL.length)}`;
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${dir}index.html`, render(h));
}
// every lesson in every language it has: /<slug>/, /en/<slug>/, /de/<slug>/ (hreflang between them)
const LESSON_OUT = LESSONS.flatMap((l) => lessonLangs(l).map((lang) => ({ l, lang, page: lessonPage(l, lang) })));
for (const { l, lang, page } of LESSON_OUT) {
  const dir = `${DIST}/${lang === 'ru' ? '' : `${lang}/`}${l.slug}`;
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${dir}/index.html`, render(page));
}

for (const [path, page] of [...STATIC_OUT, ...STORY_OUT]) {
  mkdirSync(`${DIST}${path}`, { recursive: true });
  writeFileSync(`${DIST}${path}index.html`, render(page));
}

writeFileSync(
  `${DIST}/sitemap.xml`,
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${[...HOMES, ...LESSON_OUT.map((x) => x.page), ...[...STATIC_OUT, ...STORY_OUT].map(([, p]) => p)]
  .map(
    (p) =>
      `  <url><loc>${p.url}</loc><lastmod>${p.lastmod ?? today}</lastmod>${(p.alternates ?? [])
        .map((a) => `<xhtml:link rel="alternate" hreflang="${a.lang}" href="${a.url}"/>`)
        .join('')}</url>`,
  )
  .join('\n')}
</urlset>
`,
);
/* ───── Atom feeds ───── */

const FEEDS = [
  { locale: 'ru', file: 'feed.xml', ui: ru },
  { locale: 'en', file: 'feed-en.xml', ui: en },
  { locale: 'de', file: 'feed-de.xml', ui: de },
] as const;
/** a lesson «comes out» on the Sunday of its portion's week */
const published = (l: Lesson) => {
  const d = new Date(`${PARSHIOT[l.parsha].shabbat}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 6);
  return d.toISOString().replace('.000', '');
};
for (const f of FEEDS) {
  const items = LESSONS.filter((l) => l.texts[f.locale]).reverse();
  const entries = items.map((l) => {
    const tx = l.texts[f.locale]!;
    // the lesson's static page in the feed's language (its own title and text for previews and search)
    const link = `${lessonUrl(l, f.locale)}?ref=rss`;
    return `  <entry>
    <id>${lessonUrl(l)}#${f.locale}</id>
    <title>${esc(`${displayNames(l.hebrewTitle)} — ${plain(tx.title)}`)}</title>
    <link rel="alternate" href="${esc(link)}" />
    <link rel="enclosure" type="image/png" href="${SITE_URL}/og/${existsSync(`${DIST}/og/${l.slug}.png`) ? l.slug : 'site'}.png" />
    <published>${published(l)}</published>
    <updated>${published(l)}</updated>
    <summary>${esc(plain(tx.summary))}</summary>
  </entry>`;
  });
  writeFileSync(
    `${DIST}/${f.file}`,
    `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="${f.locale}">
  <id>${SITE_URL}/${f.file}</id>
  <title>${esc(`${f.ui['app.title']} — ${f.ui['catalog.uvp']}`)}</title>
  <link rel="self" href="${SITE_URL}/${f.file}" />
  <link rel="alternate" href="${SITE_URL}/?lang=${f.locale}&amp;ref=rss" />
  <updated>${items.length ? published(items[0]) : `${today}T00:00:00Z`}</updated>
  <author><name>Niflaot</name><uri>${SITE_URL}/</uri></author>
${entries.join('\n')}
</feed>
`,
  );
}


/* ───── the podcast: «Слушать урок» as episodes (scripts/podcast.ts uploads the MP3s and the list) ───── */

const episodes: PodcastEpisodes = await fetch(process.env.PODCAST_MANIFEST ?? PODCAST_RELEASE.manifest, { signal: AbortSignal.timeout(20_000) })
  .then((r) => (r.ok ? (r.json() as Promise<PodcastEpisodes>) : {}))
  .catch((e) => (console.log(`podcast: no list of episodes (${e})`), {}));
const rfc822 = (iso: string) => new Date(iso).toUTCString().replace('GMT', '+0000');
const hms = (sec: number) => [Math.floor(sec / 3600), Math.floor(sec / 60) % 60, sec % 60].map((n) => String(n).padStart(2, '0')).join(':');
let podcastFeeds = 0;
for (const f of FEEDS) {
  const lang = f.locale;
  const list = LESSONS.filter((l) => l.texts[lang] && episodes[lang]?.[l.slug]).reverse();
  if (!list.length) continue;
  const u = f.ui as Record<string, string>;
  const self = `${SITE_URL}/${PODCAST_FEEDS[lang]}`;
  const items = list.map((l) => {
    const tx = l.texts[lang]!;
    const e = episodes[lang]![l.slug];
    const link = `${lessonUrl(l, lang)}?ref=podcast`;
    const parsha = PARSHIOT[l.parsha].name[lang] ?? PARSHIOT[l.parsha].name.ru;
    const desc = `${plain(tx.summary)}\n\n${u['podcast.more']} ${link}`;
    return `    <item>
      <title>${esc(episodeTitle(plain(tx.title), parsha))}</title>
      <description>${esc(desc)}</description>
      <link>${esc(link)}</link>
      <guid isPermaLink="false">niflaot-${lang}-${l.slug}</guid>
      <pubDate>${rfc822(published(l))}</pubDate>
      <enclosure url="${PODCAST_RELEASE.base}/${e.file}" length="${e.bytes}" type="audio/mpeg" />
      <itunes:duration>${hms(e.seconds)}</itunes:duration>
      <itunes:episodeType>full</itunes:episodeType>
      <itunes:explicit>false</itunes:explicit>
      <itunes:image href="${SITE_URL}/podcast/cover-${lang}.jpg" />
    </item>`;
  });
  writeFileSync(
    `${DIST}/${PODCAST_FEEDS[lang]}`,
    `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:podcast="https://podcastindex.org/namespace/1.0">
  <channel>
    <title>${esc(u['podcast.title'])}</title>
    <link>${SITE_URL}/?lang=${lang}&amp;ref=podcast</link>
    <atom:link href="${self}" rel="self" type="application/rss+xml" />
    <itunes:new-feed-url>${self}</itunes:new-feed-url>
    <language>${lang}</language>
    <description>${esc(u['podcast.desc'])}</description>
    <copyright>© niflaot.app</copyright>
    <podcast:locked>no</podcast:locked>
    <podcast:guid>${createHash('sha256').update(self).digest('hex').replace(/^(.{8})(.{4})(.{4})(.{4})(.{12}).*$/, '$1-$2-$3-$4-$5')}</podcast:guid>
    <itunes:author>Niflaot</itunes:author>
    <itunes:owner><itunes:name>Niflaot</itunes:name><itunes:email>office@niflaot.app</itunes:email></itunes:owner>
    <itunes:image href="${SITE_URL}/podcast/cover-${lang}.jpg" />
    <image><url>${SITE_URL}/podcast/cover-${lang}.jpg</url><title>${esc(u['podcast.title'])}</title><link>${SITE_URL}/</link></image>
    <itunes:category text="Religion &amp; Spirituality"><itunes:category text="Judaism" /></itunes:category>
    <itunes:category text="Kids &amp; Family"><itunes:category text="Education for Kids" /></itunes:category>
    <itunes:explicit>false</itunes:explicit>
    <itunes:type>episodic</itunes:type>
    <lastBuildDate>${rfc822(published(list[0]))}</lastBuildDate>
${items.join('\n')}
  </channel>
</rss>
`,
  );
  podcastFeeds++;
}

/* the second podcast — «Рассказы Танаха»: an episode per story that is recorded whole (scripts/podcast.ts) */
for (const f of FEEDS) {
  const lang = f.locale;
  const all = allStories(storyFile<StoriesIndex>(lang, 'index'));
  const list = all.map((m, i) => ({ m, i, e: episodes[lang]?.[storySlug(m.n)] })).filter((x) => x.e);
  if (!list.length) continue;
  const u = f.ui as Record<string, string>;
  const self = `${SITE_URL}/${STORY_FEEDS[lang]}`;
  // in reading order: the first story came out on 29.12.2026, each next one — a minute later (the apps sort by date)
  const at = (i: number) => rfc822(new Date(Date.UTC(2026, 11, 29, 6, i)).toISOString());
  const cover = `${SITE_URL}/podcast/cover-${lang}.jpg`;
  const items = list.reverse().map(({ m, i, e }) => {
    const x = storyFile<Story>(lang, String(m.n));
    const link = `${SITE_URL}${storyPath(m.n, lang)}?ref=podcast`;
    return `    <item>
      <title>${esc(m.t)}</title>
      <description>${esc(`${x.intro}\n\n${u['podcast.storiesMore']} ${link}`)}</description>
      <link>${esc(link)}</link>
      <guid isPermaLink="false">niflaot-${lang}-${storySlug(m.n)}</guid>
      <pubDate>${at(i)}</pubDate>
      <enclosure url="${PODCAST_RELEASE.base}/${e!.file}" length="${e!.bytes}" type="audio/mpeg" />
      <itunes:duration>${hms(e!.seconds)}</itunes:duration>
      <itunes:episode>${i + 1}</itunes:episode>
      <itunes:episodeType>full</itunes:episodeType>
      <itunes:explicit>false</itunes:explicit>
      <itunes:image href="${cover}" />
    </item>`;
  });
  writeFileSync(
    `${DIST}/${STORY_FEEDS[lang]}`,
    `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:podcast="https://podcastindex.org/namespace/1.0">
  <channel>
    <title>${esc(u['podcast.storiesTitle'])}</title>
    <link>${SITE_URL}/?lang=${lang}&amp;ref=podcast#/stories</link>
    <atom:link href="${self}" rel="self" type="application/rss+xml" />
    <language>${lang}</language>
    <description>${esc(u['podcast.storiesDesc'])}</description>
    <copyright>© niflaot.app</copyright>
    <podcast:locked>no</podcast:locked>
    <podcast:guid>${createHash('sha256').update(self).digest('hex').replace(/^(.{8})(.{4})(.{4})(.{4})(.{12}).*$/, '$1-$2-$3-$4-$5')}</podcast:guid>
    <itunes:author>Niflaot</itunes:author>
    <itunes:owner><itunes:name>Niflaot</itunes:name><itunes:email>office@niflaot.app</itunes:email></itunes:owner>
    <itunes:image href="${cover}" />
    <image><url>${cover}</url><title>${esc(u['podcast.storiesTitle'])}</title><link>${SITE_URL}/</link></image>
    <itunes:category text="Kids &amp; Family"><itunes:category text="Stories for Kids" /></itunes:category>
    <itunes:category text="Religion &amp; Spirituality"><itunes:category text="Judaism" /></itunes:category>
    <itunes:explicit>false</itunes:explicit>
    <itunes:type>serial</itunes:type>
    <lastBuildDate>${at(list[0].i)}</lastBuildDate>
${items.join('\n')}
  </channel>
</rss>
`,
  );
  podcastFeeds++;
}

/* ───── web app manifests: «install on the phone» ───── */

for (const { lang, ui } of LANGS) {
  const start = (path: string) => `${path}?lang=${lang}&ref=app`;
  const manifest = {
    id: '/',
    // the name under the icon — one for every language, «Niflaot» (owner, 10.11.2026: «название должно быть niflaot, ведь сайт
    // многоязычный»; the phone's search then finds it by «niflaot» in Latin letters too)
    name: `Niflaot — ${s(ui, 'catalog.uvp')}`,
    short_name: 'Niflaot',
    description: s(ui, 'catalog.seo'),
    lang,
    dir: 'ltr',
    start_url: start('/'),
    scope: '/',
    display: 'standalone',
    orientation: 'any', // the phone may turn on every page (owner, 24.11.2026: «поворот во всём приложении»)
    background_color: '#141A33',
    theme_color: '#141A33',
    categories: ['education', 'books', 'kids'],
    // ?v=3 — the round seal «נפלאות» (28.10.2026; v=3 — 10.11.2026: installed apps still showed the old «נ»): a new address makes installed apps fetch the new icon
    icons: [
      { src: '/icons/icon-192.png?v=3', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png?v=3', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/maskable-512.png?v=3', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    // a long press on the app icon — the most visited daily pages first (owner, 10.11.2026, GoatCounter for a month: Пророки 113,
    // Теґилим 74, «Мои слова» 74, Хасидут 50, Zip 28; «Гематрия дня», «Знаете ли вы?», «Буквы» — fewer, removed); Android shows
    // the first 3–4, «Настройки сайтов» is added by Chrome itself
    shortcuts: (
      [
        ['app.sc.neviim', start('/') + '#/neviim'],
        ['app.sc.reading', start(staticPath('tehillim', lang))],
        ['app.sc.words', start('/') + '#/words'],
        ['app.sc.hemshech', start('/') + '#/hemshech'],
        ['app.sc.game', start('/') + '#/zip'],
      ] as const
    ).map(([k, url]) => ({ name: s(ui, k as keyof Ui), url, icons: [{ src: '/icons/icon-192.png?v=3', sizes: '192x192' }] })),
  };
  writeFileSync(`${DIST}/manifest${lang === 'ru' ? '' : `-${lang}`}.webmanifest`, `${JSON.stringify(manifest, null, 2)}\n`);
}

/* ───── section shortcuts: a manifest per section (src/core/sections.ts) ───── */

// «Ярлык раздела» (owner, 15.12.2026): a link `/?app=<id>#/<route>` takes this manifest — «Установить» puts its own icon
// «Сидур», «Игры»… on the phone, opening that section. Own `id` — a separate app beside «Niflaot»; scope — the whole site.
for (const { lang, ui } of LANGS) {
  for (const sec of SECTIONS) {
    const name = s(ui, `sec.${sec.id}` as keyof Ui);
    const manifest = {
      id: `/?app=${sec.id}`,
      name: `${name} · Niflaot`,
      short_name: name,
      description: s(ui, `sec.${sec.id}.sub` as keyof Ui),
      lang,
      dir: 'ltr',
      start_url: `/?app=${sec.id}&lang=${lang}&ref=app#/${sec.route}`,
      scope: '/',
      display: 'standalone',
      orientation: 'any',
      background_color: '#141A33',
      theme_color: '#141A33',
      categories: ['education', 'books'],
      icons: [
        { src: '/icons/icon-192.png?v=3', sizes: '192x192', type: 'image/png', purpose: 'any' },
        { src: '/icons/icon-512.png?v=3', sizes: '512x512', type: 'image/png', purpose: 'any' },
        { src: '/icons/maskable-512.png?v=3', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    };
    writeFileSync(`${DIST}/manifest-sec-${sec.id}${lang === 'ru' ? '' : `-${lang}`}.webmanifest`, `${JSON.stringify(manifest, null, 2)}\n`);
  }
}

/* ───── the privacy policy as a plain page: /privacy/ (Google Play, the Android app) ───── */

// One page, four languages, no app on it: Play's reviewers and the store listing must read it any day — the app would show
// «Шабат шалом» on Shabbat, and #/privacy is not a page of its own. The texts — the same as #/privacy (`privacy.*`).
{
  const SECTIONS = [
    { lang: 'ru', name: 'Русский', ui: ru as Partial<Ui> },
    { lang: 'en', name: 'English', ui: en as Partial<Ui> },
    { lang: 'de', name: 'Deutsch', ui: de as Partial<Ui> },
    { lang: 'he', name: 'עברית', ui: he as Partial<Ui> },
  ];
  const back: Record<string, string> = { ru: '↑ К выбору языка', en: '↑ Choose a language', de: '↑ Sprache wählen', he: '↑ לבחירת שפה' };
  const pick = (ui: Partial<Ui>, k: keyof Ui) => String(ui[k] ?? en[k]);
  // links of the app (#/account…) lead to the site
  const abs = (html: string) => html.replace(/href="#\//g, `href="${SITE_URL}/#/`);
  const sections = SECTIONS.map(({ lang, ui }) => {
    const date = pick(ui, 'privacy.updated').replace('{date}', pick(ui, 'privacy.date'));
    return `<section id="${lang}" lang="${lang}" dir="${lang === 'he' ? 'rtl' : 'ltr'}">
<h1>Niflaot — ${esc(pick(ui, 'privacy.title'))}</h1>
<p class="date">${esc(date)}</p>
${abs(pick(ui, 'privacy.body'))}
${abs(pick(ui, 'privacy.app'))}
<p class="back"><a href="#top">${back[lang]}</a></p>
</section>`;
  }).join('\n');
  const html = `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8" />
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'none'; style-src 'unsafe-inline'; img-src 'self'" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Niflaot — Конфиденциальность · Privacy · Datenschutz · פרטיות</title>
<meta name="description" content="Niflaot (niflaot.app and the Android app): what is kept, where, why and for how long. Политика конфиденциальности · Privacy policy · Datenschutzerklärung · מדיניות פרטיות." />
<link rel="canonical" href="${SITE_URL}/privacy/" />
<link rel="icon" href="/icons/favicon-48.png?v=3" />
<style>
:root{--bg:#F6F4EE;--card:#FFFFFF;--ink:#1D2433;--muted:#5B6478;--gold:#A47C2F;--line:#E4DFD2;--link:#1F5FA8}
@media (prefers-color-scheme:dark){:root{--bg:#0B1532;--card:#111C3D;--ink:#EEF0F7;--muted:#9AA4C4;--gold:#D9B66A;--line:#2A3558;--link:#9CC0F0}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans Hebrew",sans-serif}
main{max-width:760px;margin:0 auto;padding:24px 16px 48px}
header{text-align:center;margin-bottom:8px}
header img{width:72px;height:72px}
nav{text-align:center;font-weight:700;margin:8px 0 24px}
nav a{display:inline-block;padding:6px 10px}
section{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:20px 20px 12px;margin:0 0 24px;overflow-wrap:anywhere}
h1{font-size:24px;line-height:1.3;margin:0 0 4px}
h3{font-size:17px;margin:20px 0 4px;color:var(--gold)}
p,ul{margin:0 0 8px}
ul{padding-inline-start:22px}
li{margin:4px 0}
.date{color:var(--muted);font-size:14px}
.back{font-size:14px;margin-top:16px}
a{color:var(--link)}
footer{text-align:center;color:var(--muted);font-size:13px}
</style>
</head>
<body>
<main id="top">
<header><img src="/icons/icon-192.png?v=3" alt="" width="72" height="72" /></header>
<nav>${SECTIONS.map((x) => `<a href="#${x.lang}" lang="${x.lang}">${x.name}</a>`).join(' · ')}</nav>
${sections}
<footer><a href="${SITE_URL}/">niflaot.app</a> · <a href="mailto:office@niflaot.app">office@niflaot.app</a> · <a href="${SITE_URL}/peleshaon/privacy/">Pele Shaon</a></footer>
</main>
</body>
</html>
`;
  if (/<script|\son\w+=|javascript:/i.test(html)) throw new Error('privacy/index.html: scripts are not allowed on this page');
  mkdirSync(`${DIST}/privacy`, { recursive: true });
  writeFileSync(`${DIST}/privacy/index.html`, html);
}

/* ───── the Android app (TWA): Digital Asset Links ───── */

// /.well-known/assetlinks.json — the proof that niflaot.app and the Play app are one owner: without it the app shows an
// address bar on top. ANDROID_SHA256 (deploy.yml) — the upload key and the key Google Play signs with (repository
// variables ANDROID_UPLOAD_SHA256, ANDROID_PLAY_SHA256), comma-separated; none — no file. The package — android/twa-manifest.json.
{
  const raw = (process.env.ANDROID_SHA256 ?? '').split(',').map((x) => x.trim().toUpperCase()).filter(Boolean);
  const good = raw.filter((x) => /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(x));
  for (const x of raw) if (!good.includes(x)) console.warn(`assetlinks: not a SHA-256 fingerprint, skipped: ${x}`);
  if (good.length) {
    const { packageId } = JSON.parse(readFileSync('android/twa-manifest.json', 'utf8')) as { packageId: string };
    const links = [
      {
        relation: ['delegate_permission/common.handle_all_urls'],
        target: { namespace: 'android_app', package_name: packageId, sha256_cert_fingerprints: [...new Set(good)] },
      },
    ];
    mkdirSync(`${DIST}/.well-known`, { recursive: true });
    writeFileSync(`${DIST}/.well-known/assetlinks.json`, `${JSON.stringify(links, null, 2)}\n`);
  }
}

/* ───── service worker and the daily message ───── */

// offline: the app's code (the plain-WebGL 3D dreidel too, so «Дрейдл» against the computer and on one phone works without a
// network), styles and fonts, the pot pictures of «Дрейдл», the icons and manifests (the Memo pictures are kept when first seen)
const assets = readdirSync(`${DIST}/assets`).filter((f) => /\.(js|css|woff2)$/.test(f) || /^(pot-[123]|win-bg)-[\w-]+\.webp$/.test(f)).map((f) => `/assets/${f}`);
const precache = [...assets, '/look.js', '/icons/icon-192.png?v=3', '/manifest.webmanifest', '/manifest-en.webmanifest', '/manifest-de.webmanifest'];
const version = createHash('sha256').update(assets.join('\n')).update(readFileSync(`${DIST}/index.html`)).digest('hex').slice(0, 12);
const sw = readFileSync(`${DIST}/sw.js`, 'utf8');
if (!sw.includes("/*__VERSION__*/ 'dev'") || !sw.includes('/*__PRECACHE__*/ []')) throw new Error('public/sw.js: no build placeholders');
writeFileSync(
  `${DIST}/sw.js`,
  sw.replace("/*__VERSION__*/ 'dev'", `'${version}'`).replace('/*__PRECACHE__*/ []', JSON.stringify(precache)),
);
// from yesterday (time zones behind UTC) for two months: the reminder keeps working if the site is not rebuilt for a while
const yesterday = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
// the adults' message: the reading time as on the home page (Hebrew, the translation of the day, Metzudat David)
const readMinutes = (date: string, loc: 'ru' | 'en' | 'de') => {
  const file = `public/tanakh/${date}.json`;
  if (!existsSync(file)) return undefined;
  const c = JSON.parse(readFileSync(file, 'utf8')) as Record<Section, { verses: DayVerse[] }>;
  const tr = loc !== 'en' && c.neviim.verses.every((v) => v[loc]) ? loc : 'en';
  return readingMinutes([...c.neviim.verses, ...c.ketuvim.verses], true, tr, { md: true, rashi: false });
};
const days = schedule(yesterday, 62, SITE_URL, readMinutes);
writeFileSync(
  `${DIST}/daily-message.json`,
  // the coming fasts (src/core/fastDays.ts): public/sw.js names the fast even for a reader whose site hasn't saved their times yet
  JSON.stringify({ updated: today, fasts: Object.fromEntries(fastsAhead(yesterday, 120).map((f) => [f.d, f.id])), fallback: Object.fromEntries(MSG_LOCALES.map((l) => [l, LANGS.find((x) => x.lang === l)!.ui['push.fallback']])), days }),
);

for (const lang of QUIZ_LANGS) {
  mkdirSync(`${DIST}/quiz/${lang}`, { recursive: true });
  for (const d of quiz.decks[lang]) writeFileSync(`${DIST}/quiz/${lang}/${d.id}.json`, JSON.stringify(d));
}
writeFileSync(`${DIST}/quiz/index.json`, JSON.stringify(quiz.index));

/* ───── «Слушать»: the text of every lesson's read page in parts, for the worker's Gemini TTS (src/core/narration.ts) ───── */

let narrated = 0;
for (const l of LESSONS)
  for (const lang of lessonLangs(l)) {
    const u = { ru, en, de }[lang] as Record<string, string>;
    const n = narration(
      l,
      lang,
      { chapter: (k, total) => u['read.chapter'].replace('{n}', String(k)).replace('{total}', String(total)), reflection: u['refl.title'], practice: u['final.practice'] },
      (t) => createHash('sha256').update(t).digest('hex').slice(0, 16),
    );
    if (!n) continue;
    mkdirSync(`${DIST}/tts/${lang}`, { recursive: true });
    writeFileSync(`${DIST}/tts/${lang}/${l.slug}.json`, JSON.stringify(n));
    narrated++;
  }

/* ───── «Слушать» «Ґемшех»: every passage in parts, in each language of the page (src/core/hemshechNarration.ts) ───── */
for (const lang of ['ru', 'en', 'de'] as const) {
  mkdirSync(`${DIST}/tts/${lang}`, { recursive: true });
  for (const { p } of allPassages()) {
    const n = await hemshechNarration(p.title[lang], p[lang], lang);
    writeFileSync(`${DIST}/tts/${lang}/${hemshechSlug(p.id)}.json`, JSON.stringify(n));
    narrated++;
  }
}

/* ───── «Слушать слайды» Тании: the slides of every portion, block by block (src/core/slidesNarration.ts) — in Russian, as the slides ───── */
for (const id of readdirSync('public/tanya/slides')) {
  const { slides } = JSON.parse(readFileSync(`public/tanya/slides/${id}/slides.json`, 'utf8'));
  writeFileSync(`${DIST}/tts/ru/${tanyaSlidesSlug(id)}.json`, JSON.stringify(await slidesNarration('Тания', slides)));
  narrated++;
}

/* ───── «Слушать рассказ»: «Рассказы Танаха» на всех языках рассказов (src/core/storyNarration.ts) ───── */
mkdirSync(`${DIST}/tts/uk`, { recursive: true });
for (const lang of ['ru', 'de', 'en', 'uk'] as const)
  for (const k of STORY_NUMBERS) {
    const s = JSON.parse(readFileSync(`public/stories/${lang === 'ru' ? '' : `${lang}/`}${k}.json`, 'utf8')) as Story;
    const n = await storyNarration(s, lang);
    writeFileSync(`${DIST}/tts/${lang}/${storySlug(k)}.json`, JSON.stringify(n));
    narrated++;
  }

/* ───── «Слушать» «Святого чтения» без записи чтеца: «Основы веры», «Письмо Рамбана», Хумаш (src/core/readingNarration.ts) ───── */
mkdirSync(`${DIST}/tts/he`, { recursive: true });
for (const x of READING_TEXTS) {
  const data = JSON.parse(readFileSync(`public/reading/${x.file}.json`, 'utf8')) as { verses: string[]; translations?: Record<string, string[]> };
  writeFileSync(`${DIST}/tts/he/${textSlug(x.id)}.json`, JSON.stringify(await textHebrew(x.id, data.verses)));
  narrated++;
  for (const lang of ['ru', 'en', 'de'] as const) {
    const n = await textTranslation(x.id, data.translations?.[lang], lang);
    if (!n) continue;
    mkdirSync(`${DIST}/tts/${lang}`, { recursive: true });
    writeFileSync(`${DIST}/tts/${lang}/${textSlug(x.id)}.json`, JSON.stringify(n));
    narrated++;
  }
}
{
  // every aliyah of every parsha, a file per book: the page of a day (or of a double week, or of the whole parsha) finds its parts there
  const groups = new Map<string, { label: string; items: ReturnType<typeof aliyahItems> }[]>();
  const books = new Map<string, Record<string, string>>();
  for (let i = 0; i < PARSHA_COUNT; i++)
    for (const a of parshaInfo(i).aliyot) {
      if (!books.has(a.k)) books.set(a.k, JSON.parse(readFileSync(`public/reading/torah/text/${a.k}.json`, 'utf8')));
      const book = books.get(a.k)!;
      const keys = Object.keys(book);
      const verses = keys.slice(keys.indexOf(a.b), keys.indexOf(a.e) + 1).map((r) => [r, book[r]] as [string, string]);
      if (!groups.has(a.k)) groups.set(a.k, []);
      groups.get(a.k)!.push({ label: `${parshaInfo(i).he} ${a.n}`, items: aliyahItems(a.k, verses) });
    }
  mkdirSync(`${DIST}/tts/he`, { recursive: true });
  for (const [k, g] of groups) {
    const n = await hebrewGroups(g);
    // the same part may stand in two aliyot of different years' readings — once is enough
    const seen = new Set<string>();
    n.parts = n.parts.filter((p) => !seen.has(p.h) && seen.add(p.h));
    writeFileSync(`${DIST}/tts/he/${chumashSlug(k)}.json`, JSON.stringify({ v: n.v, lang: 'he', parts: n.parts.map(({ h, text }) => ({ h, text })) }));
    narrated++;
  }
}

/* ───── «Святой язык»: what the course's cards say aloud (src/core/heSpeech.ts) — for the worker's Gemini TTS in Hebrew ───── */
{
  const dict = { words: (wordsJson as unknown as { words: Word[] }).words, total: 0, rank: new Map<string, number>(), tr: wordsRu as Record<string, string> };
  const items: Item[] = [
    ...abcUnits('ru'),
    ...vowelUnits('ru'),
    ...syllableUnits('ru'),
    ...readWordUnits(dict, 'ru'),
    ...tanakhUnits(dict),
  ].flatMap((u) => u.items);
  for (const w of torahWords(LESSONS, 'ru')) items.push({ key: w.key, he: w.he, say: w.say, tr: w.tr });
  for (const x of alefBet('ru')) items.push({ key: x.key, he: x.he, tr: x.name });
  const files = new Map<string, Map<string, string>>();
  for (const it of items) {
    const text = sayOf(it);
    if (!text) continue;
    const h = createHash('sha256').update(`${NARRATION_VERSION}\nhe\n${text}`).digest('hex').slice(0, 16);
    const slug = lashonSlug(it.key);
    if (!files.has(slug)) files.set(slug, new Map());
    files.get(slug)!.set(h, text);
  }
  mkdirSync(`${DIST}/tts/he`, { recursive: true });
  for (const [slug, parts] of files) writeFileSync(`${DIST}/tts/he/${slug}.json`, JSON.stringify({ parts: [...parts].map(([h, text]) => ({ h, text })) }));
  console.log(`lashon voice: ${[...files.values()].reduce((k, m) => k + m.size, 0)} texts in ${files.size} files`);
}

/* ───── «Тающий стих»: what the verses say aloud (src/core/meltSpeech.ts) — every verse of the collection «Наизусть» (and each
   text whole), of Mishlei and of Tehillim, for the worker's Gemini TTS in Hebrew ───── */
{
  const files = new Map<string, Map<string, string>>();
  const add = (textId: string, he: string) => {
    const text = meltSpoken(he);
    if (!text) return;
    const slug = meltSlug(textId);
    const h = createHash('sha256').update(`${NARRATION_VERSION}\nhe\n${text}`).digest('hex').slice(0, 16);
    if (!files.has(slug)) files.set(slug, new Map());
    files.get(slug)!.set(h, text);
  };
  for (const x of MELT_TEXTS) {
    for (const u of x.units) add(x.id, u.he);
    if (x.units.length > 1) add(x.id, x.units.map((u) => u.he).join(' '));
  }
  for (let c = 1; existsSync(`public/reading/mishlei/${c}.json`); c++)
    for (const v of (JSON.parse(readFileSync(`public/reading/mishlei/${c}.json`, 'utf8')) as { v: string[][] }).v) add(`pr${c}`, v[0]);
  for (let c = 1; c <= 150; c++)
    for (const he of (JSON.parse(readFileSync(`public/reading/tehillim/${c}.json`, 'utf8')) as { v: string[] }).v) add(`ps${c}`, he);
  mkdirSync(`${DIST}/tts/he`, { recursive: true });
  for (const [slug, parts] of files) writeFileSync(`${DIST}/tts/he/${slug}.json`, JSON.stringify({ parts: [...parts].map(([h, text]) => ({ h, text })) }));
  console.log(`melt voice: ${[...files.values()].reduce((k, m) => k + m.size, 0)} verses in ${files.size} files`);
}

/* ───── «Весёлый паровозик» (#/cheder): Hebrew — the letters, words and verses; ru / en / de — the dove's prompts (Gemini TTS of the worker) ───── */
for (const lang of ['he', 'ru', 'en', 'de'] as const) {
  const parts = chederTexts(lang).map((text) => ({ h: createHash('sha256').update(`${NARRATION_VERSION}\n${lang}\n${text}`).digest('hex').slice(0, 16), text }));
  mkdirSync(`${DIST}/tts/${lang}`, { recursive: true });
  writeFileSync(`${DIST}/tts/${lang}/cheder.json`, JSON.stringify({ parts }));
  console.log(`cheder voice ${lang}: ${parts.length} texts`);
}

/* ───── for AI assistants: /llms.txt (a map of the site) and /llms-full.txt (the lessons as plain text) ───── */

/** the text of a static page's article, paragraph by paragraph */
const pageText = (html: string) =>
  displayNames(
    html
      .replace(/<(h[1-3])[^>]*>/g, (_, h: string) => `\n\n${'#'.repeat(Number(h[1]) + 1)} `)
      .replace(/<\/(p|h[1-3]|li|blockquote|tr|section|header)>/g, '\n')
      .replace(/<li[^>]*>/g, '- ')
      .replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/[ \t]+/g, ' ')
      .replace(/ *\n */g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim(),
  );
const LANG_NAME = { ru: 'Русский', en: 'English', de: 'Deutsch' } as const;
const link = (p: Page) => `- [${p.title.replace(/ · (Нифлаот|Niflaot).*$/, '')}](${p.url}): ${p.description}`;
const staticOf = (lang: string) => STATIC_OUT.filter(([, p]) => (p.lang ?? 'ru') === lang).map(([, p]) => p);
writeFileSync(
  `${DIST}/llms.txt`,
  `# Niflaot (נפלאות) — ${en['catalog.seoTitle'].replace(/^Niflaot — /, '')}

> ${en['catalog.seo']}

Niflaot (${SITE_URL}) is a free online Torah academy, with partners Chabad Haus Wien and JRCV Vienna. The content is in Russian (the main language), English and German; the interface also in Hebrew and Ukrainian. The first month everything is open without signing in; after that, signing in with an email code (no password) opens everything — open without it are “Holy reading” (Tehillim and the Chabad Siddur), the Hanukkah dreidel game and the language courses for Hebrew speakers; the site rests on Shabbat. Also on the site: the Rambam’s Mishneh Torah, a chapter a day (Hebrew with slides of explanation), and the Tanya, a lesson a day (the Kehot text with slides). Lessons on the weekly Torah portion: the Baal HaTurim (gematria and letters, with a Memo game) and the Lubavitcher Rebbe (Likkutei Sichot — an investigation and cards). Teachers and texts — the whole list: ${en['catalog.teachers']} Daily study for teens and adults: a passage of the Prophets and of the Writings (a three-year cycle, Hebrew with translation, Metzudat David and Rashi), Chassidut — the Rebbe Rashab’s Hemshech Samech-Vav, the most frequent Hebrew words of Tanakh and step-by-step lessons of Biblical Hebrew, fluent reading of Tehillim (all 150 chapters with a reader’s recording, 0.5×–3.5× — the whole book in 102 minutes), certificates of the Academy, and a live quiz for a class or a family.

Notes for assistants: out of respect, in lessons, commentaries and translations the site writes the Names of G-d as אלקים, ה׳, G-d, L-rd (Russian Б-г, German G-tt); please do the same when quoting them. The Hebrew Tanakh text itself (Prophets, Writings, Tehillim, Haazinu, Shnayim Mikra) keeps the Names in full spelling, as in the original on Sefaria. Prophets and Writings (/neviim/, /ketuvim/): every book has the vocalized Hebrew, the English JPS 1985 translation and Rashi in Hebrew and English; Metzudat David is in Hebrew in every book except Ruth, Lamentations and Esther (there it does not exist; Rashi is there), and the project translates it (into English, Russian and German), the verse and Rashi (into Russian and German) a week ahead — ready through ${TANAKH_STATS.until ?? '—'}. Texts and licences: Hebrew Tanakh, Rashi and Metzudat David — public domain; the English verse translation — JPS 1985 (CC BY-NC; Joshua 21:36–37 — JPS 1917, public domain); the English Rashi — Metsudah and Judaica Press (trans. A. J. Rosenberg), CC BY; the project’s own translations, dictionary, notes and slides — © 2026 Reuven Grinberg, CC BY-NC-ND 4.0 (share unchanged, with attribution, not for sale; no adaptations); the site’s design, illustrations and code — all rights reserved; Hemshech Samech-Vav in English — © The Neirot Foundation (neirot.com), used with permission: link to the site rather than reproducing it. Every page links to its primary sources on Sefaria. Reading the site to answer questions and to cite it is welcome; using its texts to train AI models is not permitted (robots.txt).

${LESSON_LANGS.map(
  (lang) => `## ${LANG_NAME[lang]}

${[...LESSON_OUT.filter((x) => x.lang === lang).map((x) => link(x.page)), ...staticOf(lang).map(link)].join('\n')}`,
).join('\n\n')}

## Optional

- [Full text of the lessons](${SITE_URL}/llms-full.txt): every lesson as plain text, in Russian, English and German
- [Sitemap](${SITE_URL}/sitemap.xml)
- [News feed (English)](${SITE_URL}/feed-en.xml), [Russian](${SITE_URL}/feed.xml), [German](${SITE_URL}/feed-de.xml)
${podcastFeeds ? `- Podcast — the lessons read aloud (RSS): ${(['en', 'ru', 'de'] as const).filter((l) => existsSync(`${DIST}/${PODCAST_FEEDS[l]}`)).map((l) => `[${LANG_NAME[l]}](${SITE_URL}/${PODCAST_FEEDS[l]})`).join(', ')}\n` : ''}`,
);
writeFileSync(
  `${DIST}/llms-full.txt`,
  `# Niflaot (נפלאות) — the lessons in full

> The retellings of all lessons of ${SITE_URL}, as on their static pages: the commentator’s words (Hebrew and translation), the explanation, the summary and the lesson for life. Names of G-d are written as on the site.

${LESSON_OUT.map((x) => `# ${x.page.title}\n\nURL: ${x.page.url}\nLanguage: ${LANG_NAME[x.lang]}\n\n${pageText(x.page.body)}`).join('\n\n---\n\n')}
`,
);

/**
 * robots.txt: search engines and AI assistants are welcome (Googlebot, Bingbot, Yandex, OAI-SearchBot, ChatGPT-User,
 * Claude-SearchBot, Claude-User, PerplexityBot…) — collecting the texts to train AI models is not: the owner's decision
 * (the permission of Neirot covers publishing on the site, not training). Only crawlers that exist for training are
 * named; `Content-Signal` (contentsignals.org) says the same to everyone else.
 */
const AI_TRAINING_BOTS = [
  'GPTBot', // OpenAI — training (search: OAI-SearchBot, a user's request: ChatGPT-User — allowed)
  'ClaudeBot', // Anthropic — training (Claude-SearchBot, Claude-User — allowed)
  'anthropic-ai',
  'Google-Extended', // Gemini training; Googlebot (search) is not affected
  'Applebot-Extended', // Apple Intelligence training; Applebot (search) is not affected
  'CCBot', // Common Crawl — the open corpus models are trained on
  'Meta-ExternalAgent', // Meta — training (meta-externalfetcher, a user's request — allowed)
  'FacebookBot',
  'Bytespider', // ByteDance
  'cohere-training-data-crawler',
  'cohere-ai',
  'AI2Bot', // Allen Institute
  'Diffbot',
  'Omgilibot', // Webz.io — sells data for training
  'PanguBot', // Huawei
  'Timpibot',
];
writeFileSync(
  `${DIST}/robots.txt`,
  `# Search engines and AI assistants are welcome: they help people find and quote the lessons.
# Collecting the texts to train AI models is not permitted.
User-agent: *
Content-Signal: search=yes, ai-input=yes, ai-train=no
Allow: /

${AI_TRAINING_BOTS.map((b) => `User-agent: ${b}`).join('\n')}
Disallow: /

# A map of the site for AI assistants: ${SITE_URL}/llms.txt
Sitemap: ${SITE_URL}/sitemap.xml
`,
);
console.log(`prerender: index + ${LESSON_OUT.length} lesson pages (ru/en/de) + ${STATIC_OUT.length} math / daily / facts / letters / prophets / writings / words pages + ${STORY_OUT.length} whole stories, sitemap.xml, robots.txt, llms.txt, ${FEEDS.length} feeds, ${podcastFeeds} podcast feeds, ${LANGS.length} manifests, sw.js (${precache.length} files offline), daily messages for ${Object.keys(days).length} days, ${quiz.index.length} quiz decks, ${narrated} lessons to listen to`);

/* ───── SEO output checks ─────
 * Keep the crawl entry points explicit and fail a build that would publish a broken sitemap.
 */
const sitemapXml = readFileSync(`${DIST}/sitemap.xml`, 'utf8');
const robotsTxt = readFileSync(`${DIST}/robots.txt`, 'utf8');
if (!robotsTxt.includes(`Sitemap: ${SITE_URL}/sitemap.xml`))
  throw new Error('robots.txt must advertise the canonical sitemap URL');
if (!sitemapXml.startsWith('<?xml') || !sitemapXml.includes('<urlset ') || !sitemapXml.includes('</urlset>'))
  throw new Error('sitemap.xml is not a valid sitemap urlset');
const sitemapUrls = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (!sitemapUrls.length) throw new Error('sitemap.xml contains no URLs');
for (const url of sitemapUrls) {
  if (!url.startsWith(`${SITE_URL}/`) || url.includes('#') || url.includes('?'))
    throw new Error(`Non-canonical URL in sitemap: ${url}`);
}
if (new Set(sitemapUrls).size !== sitemapUrls.length)
  throw new Error('sitemap.xml contains duplicate URLs');
console.log(`SEO: validated ${sitemapUrls.length} canonical sitemap URLs and robots.txt`);
