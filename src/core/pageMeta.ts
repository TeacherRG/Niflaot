/**
 * The page's metadata follows the page the app shows (hash routes: the HTML head is one for all of them).
 *
 * For the browser's «listen to this page» / reading mode (Chrome «Озвучить», Edge «Read aloud», Safari Reader…),
 * translators and «share»:
 * - `og:title`, `twitter:title` — the page title (`document.title = …` on every page);
 * - `<meta http-equiv="content-language">`, `og:locale` — the language of the page (html `lang`, set by i18n);
 * - `description`, `og:description` — the start of the page's own text, not the description of the whole site;
 * - `og:type` — `article` when the page is a text to read (`<article>` inside `<main>`), otherwise `website`;
 * - `og:url` — this page (without `?ref=`);
 * - JSON-LD `#page-ld` — WebPage / Article with `inLanguage`, `isAccessibleForFree` and `speakable`
 *   (schema.org SpeakableSpecification: which parts of the page are the text to read aloud).
 * Nothing here ever asks the browser to turn reading aloud off (`<meta name="google" content="nopagereadaloud">` —
 * never add it).
 */
const LOCALE: Record<string, string> = { ru: 'ru_RU', en: 'en_US', de: 'de_DE', he: 'he_IL', uk: 'uk_UA' };

/** What a reader would read aloud: the heading and the text of the page, not menus and buttons. */
export const SPEAKABLE = ['main h1', 'main article h2', 'main article p', 'main .static p', 'main p.lead'];

const meta = (attr: 'name' | 'property' | 'http-equiv', key: string) => {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  return el;
};
const set = (attr: 'name' | 'property' | 'http-equiv', key: string, value: string) => {
  const el = meta(attr, key);
  if (el.content !== value) el.content = value;
};

const clip = (t: string, max: number) => {
  t = t.replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(' '), max * 0.6))}…`;
};

/** The first real paragraph of the page — 40+ letters, not a menu, a button or a footer. */
function lead(main: Element | null): string {
  if (!main) return '';
  // the text in the page's language: a verse in Hebrew is not a description
  for (const sel of ['article p', 'p'])
    for (const p of main.querySelectorAll(sel)) {
      if (p.closest('nav, footer, button, header, .no-speak, [aria-hidden="true"], [lang="he"]')) continue;
      const text = p.textContent ?? '';
      const letters = text.replace(/[^\p{L}]/gu, '');
      const hebrew = text.replace(/[^\u0590-\u05FF]/g, '').length;
      if (letters.length >= 40 && hebrew < letters.length / 3) return text;
    }
  return '';
}

export function installTitleSync() {
  const title = document.querySelector('title');
  const root = document.getElementById('root');
  if (!title) return;
  const site = document.head.querySelector<HTMLMetaElement>('meta[name="description"]')?.content ?? '';
  let timer = 0;

  const sync = () => {
    timer = 0;
    const name = document.title;
    set('property', 'og:title', name);
    set('name', 'twitter:title', name);

    const lang = document.documentElement.lang || 'ru';
    set('http-equiv', 'content-language', lang);
    set('property', 'og:locale', LOCALE[lang] ?? lang);

    const main = document.querySelector('main') ?? root;
    const article = !!main?.querySelector('article');
    set('property', 'og:type', article ? 'article' : 'website');

    const text = lead(main);
    const description = text ? clip(text, 160) : site;
    set('name', 'description', description);
    set('property', 'og:description', text ? clip(text, 200) : site);
    set('name', 'twitter:description', text ? clip(text, 200) : site);

    const url = new URL(location.href);
    url.searchParams.delete('ref');
    set('property', 'og:url', url.href);

    let ld = document.getElementById('page-ld');
    if (!ld) {
      ld = document.createElement('script');
      ld.id = 'page-ld';
      ld.setAttribute('type', 'application/ld+json');
      document.head.appendChild(ld);
    }
    const data = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': article ? 'Article' : 'WebPage',
      ...(article ? { headline: name } : { name }),
      description,
      url: url.href,
      inLanguage: lang,
      isAccessibleForFree: true,
      isPartOf: { '@type': 'WebSite', name: 'Niflaot', url: 'https://niflaot.app/' },
      speakable: { '@type': 'SpeakableSpecification', cssSelector: SPEAKABLE },
    }).replace(/</g, '\\u003c');
    if (ld.textContent !== data) ld.textContent = data;
  };
  // the page fills in after the route changes (lazy pages, data) — wait until it settles
  const later = () => {
    if (!timer) timer = window.setTimeout(sync, 400);
  };
  sync();
  const mo = new MutationObserver(later);
  mo.observe(title, { childList: true, characterData: true, subtree: true });
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  if (root) mo.observe(root, { childList: true, subtree: true });
  return () => {
    mo.disconnect();
    clearTimeout(timer);
  };
}
