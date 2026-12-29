/* The reader's look before the page is drawn (no white flash in the dark theme): theme, background and text size from
   localStorage `niflaot:look` → html[data-theme|data-bg|data-size]. The same rules — src/core/look.ts (the settings). */
(function () {
  try {
    var l = JSON.parse(localStorage.getItem('niflaot:look') || 'null') || {};
    var h = document.documentElement;
    var dark = l.theme === 'dark';
    if (dark) h.setAttribute('data-theme', 'dark');
    var bg = dark ? (l.bg === 'black' ? 'black' : '') : ['white', 'cream', 'sepia'].indexOf(l.bg) >= 0 ? l.bg : '';
    if (bg) h.setAttribute('data-bg', bg);
    if (l.size === 2 || l.size === 3) h.setAttribute('data-size', String(l.size));
  } catch (e) {}
  // Chrome on Android in a browser tab reports the system bars as safe-area insets though the page is not under them
  // (src/styles.css, html.no-inset); the installed app (standalone, TWA) is drawn under them — there the insets are real.
  try {
    if (/Android/i.test(navigator.userAgent) && matchMedia('(display-mode: browser)').matches) document.documentElement.classList.add('no-inset');
  } catch (e) {}
  // The language goes into the address (?lang=) before the page is drawn, not after it (src/i18n/index.tsx did it later): Chrome
  // checks half a second after the first paint whether the page can be listened to and remembers the answer for that exact address.
  try {
    var lang = localStorage.getItem('niflaot:lang'), u = new URL(location.href);
    if (location.pathname === '/' && location.hash.indexOf('#/') === 0 && /^(ru|en|de|uk|he)$/.test(lang) && !u.searchParams.get('lang')) {
      u.searchParams.set('lang', lang);
      history.replaceState(history.state, '', u);
    }
  } catch (e) {}
  // An old copy of the page after a new version of the site (the browser or the CDN keeps the HTML up to 10 minutes;
  // GitHub Pages removes the old /assets/ files at once): the page asks for code that is no longer there and stays on
  // the static outline forever (16.12.2026: «Цепочка вдвоём» «hangs» on the home outline 10 minutes after a deploy).
  // A file of /assets/ did not load and the app is not on the screen — the same address once more with `?fresh=`,
  // past every cache; not more than once a minute (src/main.tsx takes `fresh` out of the address).
  addEventListener('error', function (e) {
    var t = e.target, u = t && (t.src || t.href);
    if (!u || typeof u !== 'string' || u.indexOf('/assets/') < 0) return;
    var root = document.getElementById('root');
    if (root && root.firstElementChild && !root.querySelector(':scope > .static')) return;
    try {
      var k = 'niflaot:fresh', last = +sessionStorage.getItem(k) || 0;
      if (Date.now() - last < 60000) return;
      sessionStorage.setItem(k, String(Date.now()));
      var q = new URLSearchParams(location.search);
      q.set('fresh', Date.now().toString(36));
      location.replace(location.pathname + '?' + q + location.hash);
    } catch (x) {}
  }, true);
})();
