import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { loadMySet } from './core/sections';
import { I18nProvider } from './i18n';
import { App } from './App';
import { applyDraft } from './admin/github';
// fonts are served by the site itself (no render-blocking request to Google Fonts);
// each face loads only the alphabets a page uses (unicode-range)
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/500-italic.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/cormorant-garamond/700.css';
import '@fontsource/frank-ruhl-libre/400.css';
import '@fontsource/frank-ruhl-libre/500.css';
import '@fontsource/frank-ruhl-libre/700.css';
import '@fontsource/frank-ruhl-libre/900.css';
import '@fontsource/manrope/400.css';
import '@fontsource/manrope/500.css';
import '@fontsource/manrope/600.css';
import '@fontsource/manrope/700.css';
import '@fontsource/ibm-plex-mono/500.css';
import '@fontsource/ibm-plex-mono/600.css';
import { installAnalytics } from './core/analytics';
import { installPrompt } from './core/install';
import { startAccountSync, takeGoogleReturn } from './core/account';
import { initTelegram } from './core/telegram';
import { primeSensors } from './core/compass';
import { installServiceWorker } from './core/appUpdate';
import { isSearchBot } from './core/shabbat';
import { loadStories, loadStory, storyOfPath } from './core/stories';
import { storyPage } from './core/pageHash';
import { takeMovedProgress } from './core/migrate';
import './styles.css';

// Search engines' crawlers on a page written for them (scripts/prerender.ts: `/`, `/<slug>/`, `/en/…`, `/de/…`) get that
// page as it is, without the app on top of it: the app would take the language from the crawler's browser (Googlebot —
// English, so the Russian pages showed English text, duplicates of /en/…, and hreflang did not hold), put `?lang=` into
// the address and replace the full retelling and the search title with the game's buttons.
// «Прослушать эту страницу» of Chrome: Google opens the page's address in its own browser and reads it — the whole story as it is
const readsStory = /Google-Read-Aloud/i.test(navigator.userAgent) && storyPage();
const crawlerPage = (isSearchBot() || readsStory) && !location.hash && !!document.querySelector('#root > .static');

// public/look.js came back past the caches with `?fresh=` (an old copy of the page after a deploy) — out of the address
if (new URLSearchParams(location.search).has('fresh')) {
  const q = new URLSearchParams(location.search);
  q.delete('fresh');
  history.replaceState(history.state, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash);
}

if (crawlerPage) {
  document.documentElement.classList.add('crawler');
} else {
  // came from the old address niflaot.mychitas.app with its progress (src/core/migrate.ts) — before anything reads it
  takeMovedProgress();
  // opened as a Telegram Mini App: Telegram's address → ours, before anything reads it (src/core/telegram.ts)
  initTelegram();
  primeSensors();
  // back from «Войти через Google»: the token out of the address, the page the person was on (src/core/account.ts)
  takeGoogleReturn();
  // the admin's unpublished text edits are shown on the site in their browser
  applyDraft();
  // the installed app may turn on every page (manifest «any», 24.11.2026); an app installed earlier keeps the old manifest
  // («portrait») for days — the lock is lifted at once (Chrome allows it in an installed app; elsewhere nothing happens)
  if (matchMedia('(display-mode: standalone)').matches)
    (screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> })?.lock?.('any').catch(() => {});
  // visit statistics (GoatCounter, no cookies)
  installAnalytics();
  // «Установить на телефон» in the menu, when the browser can install the site
  installPrompt();
  // the optional account: progress on every device (src/core/account.ts)
  startAccountSync();
  // offline use and the daily reminder (public/sw.js); not in development, where the files change all the time
  // the installed app looks for a new version when it comes back to the screen (src/core/appUpdate.ts)
  if (import.meta.env.PROD) installServiceWorker();

  // «Мои разделы» (src/core/sections.ts): the site opened at its home, and the person keeps a set of sections — the set
  // instead of the home (the home is one tap away). Not a section's shortcut (`?app=`), not a static page.
  if (!location.hash.replace(/^#\/?/, '') && location.pathname === '/' && !new URLSearchParams(location.search).has('app')) {
    const mine = loadMySet();
    if (mine.start && mine.s.length) history.replaceState(history.state, '', '#/my');
  }

  const show = () =>
    createRoot(document.getElementById('root')!).render(
      <StrictMode>
        <I18nProvider>
          <App />
        </I18nProvider>
      </StrictMode>,
    );
  // the whole story on its own page (`/stories/<n>/`): its text stays on the screen until the app has it too — the browser
  // looks for a text to read (reading mode) while the page loads, and must not find «загружается» there
  const story = location.hash ? null : storyOfPath(location.pathname);
  if (story) {
    const ready = Promise.all([import('./components/StoriesPage'), loadStories(story.lang), loadStory(story.n, story.lang)]);
    // …and not before the page has loaded: at that moment the browser looks
    const seen = new Promise<void>((r) => (document.readyState === 'complete' ? r() : addEventListener('load', () => r(), { once: true }))).then(() => new Promise((r) => setTimeout(r, 200)));
    Promise.race([Promise.all([ready, seen]), new Promise((r) => setTimeout(r, 5000))]).then(show, show);
  } else show();
}
