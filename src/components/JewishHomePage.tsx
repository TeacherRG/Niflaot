import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../i18n';
import { uiLang } from '../i18n/uiLang';
import { TopBar } from './TopBar';

/** the page's own languages: ru, he, en */
const pageLang = (locale: string) => (locale === 'ru' || locale === 'uk' ? 'ru' : locale === 'he' ? 'he' : 'en');
/** «#/my-home/calendar?add=5» → the section for the frame and the number of an item of the sofers' portal */
const fromHash = () => {
  const [path, query = ''] = location.hash.replace(/^#\/my-home\/?/, '').split('?');
  return { section: path, add: new URLSearchParams(query).get('add') ?? '' };
};

/**
 * `#/my-home` — «Мой еврейский дом» (public/home/index.html, plain HTML/JS) inside the site: an <iframe> of the same address between
 * the top bar and the bottom tab bar, so the bars, the menu, the language, the account and the Shabbat rest are the site's own
 * (owner, 31.12.2026: «чтобы это был общий вид, как и в Нифлаот»). `/home/` opened by itself leads here.
 */
export function JewishHomePage() {
  const { t, locale } = useI18n();
  const frame = useRef<HTMLIFrameElement>(null);
  const lang = pageLang(uiLang(locale));
  const [start] = useState(fromHash);
  const section = useRef(start.section);
  useEffect(() => {
    document.title = `${t('mjh.title')} · ${t('app.title')}`;
  }, [t]);
  // the frame takes the screen between the two bars; the page itself does not scroll
  useEffect(() => {
    const html = document.documentElement;
    html.classList.add('koelet-on');
    const fit = () => {
      const el = frame.current;
      if (!el) return;
      const bar = document.querySelector('.tabbar')?.getBoundingClientRect();
      const bottom = bar && bar.height ? bar.top : innerHeight;
      const want = Math.max(240, bottom - el.getBoundingClientRect().top);
      el.style.height = `${want}px`;
      // «larger text» zooms the body: the height is set in the zoomed pixels
      const got = el.getBoundingClientRect().height;
      if (got > 0 && Math.abs(got - want) > 1) el.style.height = `${(want * want) / got}px`;
    };
    fit();
    addEventListener('resize', fit);
    const ro = new ResizeObserver(fit);
    for (const el of document.querySelectorAll('.top, .tabbar')) ro.observe(el);
    return () => {
      html.classList.remove('koelet-on');
      removeEventListener('resize', fit);
      ro.disconnect();
    };
  }, []);
  // the address keeps the section (a reload stays there); an own record's number does not go into it
  const loaded = () => {
    const w = frame.current?.contentWindow;
    if (!w) return;
    const on = () => {
      if (!location.hash.startsWith('#/my-home')) return;
      section.current = w.location.hash.replace(/^#\/?/, '');
      const part = section.current.split('/')[0];
      history.replaceState(history.state, '', `#/my-home${part ? `/${part === 'item' ? 'items' : part}` : ''}`);
    };
    w.addEventListener('hashchange', on);
    on();
  };
  // the menu item or a link to a section while the page is open
  useEffect(() => {
    const on = () => {
      const w = frame.current?.contentWindow;
      if (w && location.hash.startsWith('#/my-home')) w.location.hash = `#/${fromHash().section}`;
    };
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);
  return (
    <>
      <TopBar title={t('mjh.title')} />
      <iframe
        ref={frame}
        className="koelet-frame"
        key={lang}
        src={`/home/?embed=1&lang=${lang}${start.add ? `&add=${encodeURIComponent(start.add)}` : ''}#/${section.current}`}
        title={t('mjh.title')}
        allow="camera"
        onLoad={loaded}
      />
    </>
  );
}
