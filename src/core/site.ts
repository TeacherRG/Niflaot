/** Public address of the site (also in public/CNAME). */
export const SITE_HOST = 'niflaot.app';
export const SITE_URL = `https://${SITE_HOST}`;
/** Google's «preferred sources» (Search → Top stories): the reader adds the site there with this link — no Google script on the site. */
/** Не на сайте (06.12.2026): Google не принял niflaot.app как источник — «Нет результатов». Вернуть, когда найдётся. */
export const GOOGLE_PREFERRED = `https://www.google.com/preferences/source?q=${SITE_HOST}`;

/**
 * Where a shared link was sent from — `?ref=` in the address; GoatCounter shows it among the referrers
 * (https://niflaot.goatcounter.com), so we see which channel brings people.
 */
export type Ref = 'wa' | 'tg' | 'copy' | 'card' | 'qr' | 'rss' | 'channel' | 'daily' | 'app' | 'mail' | 'push' | 'tgapp' | 'quiz' | 'podcast' | 'share' | 'sms';

/** Link to a lesson: its static page `/<slug>/` (own preview picture for messengers), marked with the channel. */
export const lessonLink = (slug: string, ref: Ref, lang?: string) =>
  `${SITE_URL}/${slug}/?${lang ? `lang=${lang}&` : ''}ref=${ref}`;

/** Link to a hash route of the app (`facts/<id>`), marked with the channel. */
export const routeLink = (route: string, ref: Ref, lang?: string) =>
  `${SITE_URL}/?${lang ? `lang=${lang}&` : ''}ref=${ref}#/${route}`;

/** Static pages for search engines (scripts/prerender.ts): Russian at the root, other languages under /<lang>/. */
export type StaticPage = 'mental-math' | 'daily' | 'facts' | 'letters' | 'neviim' | 'ketuvim' | 'hebrew-words' | 'hemshech' | 'quiz' | 'nigun' | 'learn-hebrew' | 'free' | 'tehillim' | 'dreidel' | 'siddur' | 'tanya' | 'rambam' | 'mezuzah' | 'games' | 'word-day' | 'groups' | 'zip';
export const STATIC_PAGES: Record<StaticPage, string> = {
  'mental-math': 'math/add',
  daily: 'daily',
  facts: 'facts',
  letters: 'letters',
  // «Пророки» / «Писания»: the three-year reading plan; the app opens today's passage
  neviim: 'neviim',
  ketuvim: 'ketuvim',
  // «Все слова Танаха» (5214): all the words of the Prophets and Writings; the app opens «Мои слова»
  'hebrew-words': 'words',
  // «Хасидут»: the app opens today's passage; «Викторина вместе»: the start page of the quiz
  hemshech: 'hemshech',
  quiz: 'quiz',
  // «Святая музыка»: the niggunim, the app opens their list
  nigun: 'nigun',
  // «Учить иврит — язык Торы и Пророков»: the app opens the course «Святой язык — уроки»
  'learn-hebrew': 'lashon',
  // «Святое чтение»: «вся книга Теґилим за 102 минуты»; the app opens the portion of the day
  tehillim: 'reading',
  // «Всё бесплатно»: what the academy gives without a subscription; the app opens the same page
  free: 'free',
  // «Дрейдл», the Siddur, «Тания — урок в день», «Мишне Тора — глава в день» (owner, 02.12.2026)
  dreidel: 'dreidel',
  siddur: 'reading/siddur',
  tanya: 'tanya',
  rambam: 'rambam',
  // «Установка мезузы» (owner, 13.12.2026)
  mezuzah: 'mezuzah',
  // the games (owner, 13.12.2026): the hub and the three daily games
  games: 'games',
  'word-day': 'word-day',
  groups: 'groups',
  zip: 'zip',
};
/** «Поделиться» on these routes gives their page for search (same address as the route), with its preview */
const SHARE_STATIC: StaticPage[] = ['mezuzah'];
export const staticPath = (page: StaticPage, lang: string) => `/${lang === 'ru' ? '' : `${lang}/`}${page}/`;
export const pageLink = (page: StaticPage, lang: string, ref?: Ref) => `${SITE_URL}${staticPath(page, lang)}${ref ? `?ref=${ref}` : ''}`;

/**
 * The link to the page open now, for «Поделиться» (TopBar.tsx): a lesson's game (`#/<slug>`) — its static page
 * (its own preview picture in messengers), anything else («Читать», «Memo», a passage of the day…) — the route itself.
 */
export function currentLink(hash: string, ref: Ref, lang: string | undefined, isLesson: (slug: string) => boolean) {
  const route = hash.replace(/^#\/?/, '');
  // a page with its own page for search — that page (its preview picture); it has ru / en / de only
  if (SHARE_STATIC.includes(route as StaticPage) && (!lang || lang === 'ru' || lang === 'en' || lang === 'de')) return pageLink(route as StaticPage, lang ?? 'ru', ref);
  // the whole story — its own page (`/stories/<n>/`): the browser offers its reading mode there
  const story = route.match(/^stories\/(\d+)\/all$/);
  if (story) return `${SITE_URL}/${!lang || lang === 'ru' ? '' : `${lang}/`}stories/${story[1]}/?ref=${ref}`;
  return isLesson(route) ? lessonLink(route, ref, lang) : routeLink(route, ref, lang);
}

/** pages that are not to share: the home, the onboarding, the account and the admin's — no «Поделиться» */
export const noShare = (hash: string) => /^#?\/?(?:$|mode|account|consent|admin|class|quiz\/host)/.test(hash);

/** «Мой еврейский дом» — отдельный сайт владельца мезуз и тфилин (репозиторий Helper-soifer, `home/`); языки сайта — ru, he, en. */
export const JEWISH_HOME = 'https://teacherrg.github.io/Helper-soifer/home/';
export const jewishHomeUrl = (lang: string) => `${JEWISH_HOME}?lang=${lang === 'ru' || lang === 'uk' ? 'ru' : lang === 'he' ? 'he' : 'en'}`;
