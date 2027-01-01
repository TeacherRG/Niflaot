/*
 * Niflaot service worker: the site works without the internet, and the daily reminder («Напоминать каждый день»).
 * scripts/prerender.ts fills VERSION and PRECACHE at build time (dist/sw.js); registered in src/main.tsx (production only).
 *
 * Offline: pages — network first, the saved copy when there is no connection (the app itself still closes on
 * Shabbat by the device's clock); the build's files (/assets/…, names with a hash) — saved once, then from the cache;
 * other files of the site — from the cache, refreshed in the background. Other hosts (statistics, the AI teacher) — never cached.
 * «Святое чтение» (/reading/…: Теґилим, сидур) — what was opened (texts) and listened to (recordings, the siddur's from R2 too)
 * is kept in caches that a new version does not delete (READ, AUDIO), so a read chapter or prayer opens offline.
 *
 * Reminder: the push from the assistant worker carries no text; the message of the day is taken from
 * /daily-message.json (src/core/dailyMessage.ts) for the device's date, in the language and the mode (`adults` — the
 * passage of the day of the Prophets and Writings) saved by src/core/push.ts.
 */
const VERSION = /*__VERSION__*/ 'dev';
const PRECACHE = /*__PRECACHE__*/ [];
const CACHE = `niflaot-${VERSION}`;
const PREFS = '/__niflaot/push-prefs';
// the files were saved at install without the page's Origin header; a server that answers «Vary: Origin»
// must not make the saved copy unusable for the page's own (module script) requests
const ANY = { ignoreVary: true };
// «Святое чтение» (Теґилим, сидур, «Шнаим микра», «Письмо Рамбана» — /reading/…): what was opened stays for reading
// offline — in caches of their own that a new version of the site does not delete. READ — the texts (JSON), AUDIO — the
// recordings that were listened to (whole files; the player's Range requests are answered from them), at most AUDIO_MAX.
const READ = 'niflaot-reading';
const AUDIO = 'niflaot-reading-audio';
const AUDIO_MAX = 80;
const KEEP = [READ, AUDIO, 'niflaot-prefs'];
// the siddur's recordings (thetalkingsiddur.com, copied to R2 — src/core/siddurAudio.ts)
// files.niflaot.app — the bucket's own domain (17.12.2026); the old r2.dev address — for recordings cached before it
const R2_AUDIO = 'https://files.niflaot.app/siddur-audio/';
const R2_AUDIO_OLD = 'https://pub-17bc5757762c4b4d98f8017e0fba2220.r2.dev/siddur-audio/';

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches
      .open(CACHE)
      // one missing file must not stop the update: each is added on its own
      .then((c) => Promise.all(['/', ...PRECACHE].map((u) => c.add(u).catch(() => {}))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => keys.filter((k) => k.startsWith('niflaot-') && k !== CACHE && !KEEP.includes(k)))
      // texts of «Святое чтение» saved by an older version (before READ) — moved to READ, then the old caches go
      .then((old) => Promise.all(old.map((k) => keepReading(k).then(() => caches.delete(k)))))
      .then(() => self.clients.claim()),
  );
});

// Safari refuses a page that the worker answers with a redirected response («Response served by service worker
// has redirections») and shows «the network connection was lost»: the same body as a plain response
const plain = (res) =>
  res.redirected ? res.blob().then((body) => new Response(body, { status: res.status, statusText: res.statusText, headers: res.headers })) : res;

// no network and nothing saved: a small page instead of an empty answer (Safari shows that as a lost connection)
const OFFLINE = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Нифлаот</title>
<body style="font-family:system-ui,sans-serif;text-align:center;padding:40px 16px;color:#141A33">
<p style="font-size:40px;margin:0">נ</p><p>Нет соединения с интернетом. · No internet connection. · Keine Internetverbindung.</p>
<p><a href="/" onclick="location.reload();return false" style="color:#2B4F95">Обновить · Reload · Neu laden</a></p></body>`;
const offline = (html) =>
  html ? new Response(OFFLINE, { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }) : Response.error();

async function keepReading(name) {
  const [from, to] = await Promise.all([caches.open(name), caches.open(READ)]);
  for (const req of await from.keys()) {
    const path = new URL(req.url).pathname;
    if (!path.startsWith('/reading/') || path.endsWith('.mp3')) continue;
    if (await to.match(req, ANY)) continue;
    const res = await from.match(req, ANY);
    if (res) await to.put(req, res);
  }
}

const isAudio = (url) => (url.origin === location.origin && url.pathname.startsWith('/reading/') && url.pathname.endsWith('.mp3')) || url.href.startsWith(R2_AUDIO) || url.href.startsWith(R2_AUDIO_OLD);

// a part of a saved recording, as the player asked (Range: bytes=a-b); no Range — the whole file
async function fromSaved(req, res) {
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('Range') || '');
  const type = res.headers.get('Content-Type') || 'audio/mpeg';
  if (!range) return new Response(await res.blob(), { status: 200, headers: { 'Content-Type': type, 'Accept-Ranges': 'bytes' } });
  const buf = await res.arrayBuffer();
  const size = buf.byteLength;
  let a = range[1] === '' ? size - Number(range[2]) : Number(range[1]);
  let b = range[1] === '' || range[2] === '' ? size - 1 : Math.min(Number(range[2]), size - 1);
  a = Math.max(0, a);
  if (a >= size || a > b) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
  return new Response(buf.slice(a, b + 1), {
    status: 206,
    headers: { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${a}-${b}/${size}`, 'Content-Length': String(b - a + 1) },
  });
}

// the whole recording, once, in the background while the player streams it (the R2 copy — if its server allows it)
const saving = new Set();
async function saveAudio(url) {
  const key = url.href;
  if (saving.has(key)) return;
  saving.add(key);
  try {
    const res = await fetch(key, { mode: url.origin === location.origin ? 'same-origin' : 'cors', credentials: 'omit' });
    if (res.status !== 200 || res.type === 'opaque') return;
    const c = await caches.open(AUDIO);
    await c.put(key, res);
    const keys = await c.keys();
    // the oldest saved recordings go first
    await Promise.all(keys.slice(0, Math.max(0, keys.length - AUDIO_MAX)).map((k) => c.delete(k)));
  } catch {
    /* no network or no CORS: the recording stays online only */
  } finally {
    saving.delete(key);
  }
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method === 'GET' && isAudio(url)) {
    const key = url.origin + url.pathname;
    e.respondWith(
      caches.open(AUDIO).then((c) => c.match(key)).then((hit) => {
        if (hit) return fromSaved(req, hit);
        if (navigator.onLine !== false) e.waitUntil(saveAudio(new URL(key)));
        return fetch(req);
      }),
    );
    return;
  }
  // the film about the site (/promo/) and «Тайна Коэлета» (koelet/) — its own files, music and pictures: not cached, the browser fetches them
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/__niflaot/') || url.pathname.startsWith('/koelet/') || url.pathname.startsWith('/promo/')) return;
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then(plain)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(url.pathname, copy));
          }
          return res;
        })
        // offline: this page if it was opened before, else the app (it reads the address itself), else a note
        .catch(() => caches.match(url.pathname, ANY).then((r) => r || caches.match('/', ANY)).then((r) => r || offline(true))),
    );
    return;
  }
  if (url.pathname === '/daily-message.json') {
    e.respondWith(fetch(req).catch(() => caches.match(req, ANY).then((r) => r || offline(false))));
    return;
  }
  // «Святое чтение»: the network first — a new version of a text (a prayer added to the siddur) shows at once; the saved copy
  // only without a connection or when the network is slow (5 s). Before 11.12.2026 the saved text came first and the new one
  // only on the next visit — «Мейн шалош» after Birkat ha-mazon «did not reach the site» (owner).
  if (url.pathname.startsWith('/reading/')) {
    e.respondWith(
      caches.open(READ).then((c) => {
        const net = fetch(req).then((res) => {
          if (res.ok) c.put(req, res.clone());
          return res;
        });
        const saved = () => c.match(req, ANY).then((hit) => hit || caches.match(req, ANY));
        const slow = new Promise((ok) => setTimeout(ok, 5000)).then(saved).then((hit) => hit || net);
        e.waitUntil(net.catch(() => {}));
        return Promise.race([net.catch(() => saved().then((hit) => hit || offline(false))), slow]);
      }),
    );
    return;
  }
  if (url.pathname.startsWith('/assets/')) {
    e.respondWith(
      caches.match(req, ANY).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) {
              const copy = res.clone();
              caches.open(CACHE).then((c) => c.put(req, copy));
            }
            return res;
          }),
      ),
    );
    return;
  }
  e.respondWith(
    caches.match(req, ANY).then((hit) => {
      const net = fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => hit || offline(false));
      return hit || net;
    }),
  );
});

/* ───── the daily reminder ───── */

const FALLBACK = {
  ru: { title: 'Нифлаот', body: 'Загадка дня ждёт вас на сайте.' },
  en: { title: 'Niflaot', body: 'Today’s riddle is waiting for you on the site.' },
  de: { title: 'Niflaot', body: 'Das Rätsel des Tages wartet auf dich auf der Seite.' },
};

const ADULTS_FALLBACK = {
  ru: { title: 'Пророки и Писания', body: 'Отрывок дня ждёт вас на сайте.' },
  en: { title: 'Prophets and Writings', body: 'Today’s passage is waiting for you on the site.' },
  de: { title: 'Propheten und Schriften', body: 'Der Abschnitt des Tages wartet auf dich auf der Seite.' },
};

// «Мои слова»: words due for review today — a line under the adults' message (the review days come from src/core/push.ts)
const WORDS_LINE = {
  ru: 'Слова: повторить {n} — «Мои слова»',
  en: 'Words to review: {n} — “My words”',
  de: 'Wörter wiederholen: {n} — „Meine Wörter“',
};
// «Zip — стих Торы» (src/core/zip.ts): to those who play it and haven't solved today's verse — a line under the message
const ZIP_LINE = {
  ru: 'Zip — стих Торы: новый стих ждёт · уровень {n}',
  en: 'Zip — a Torah verse: a new verse is waiting · level {n}',
  de: 'Zip — ein Vers der Tora: ein neuer Vers wartet · Stufe {n}',
};
// The games of the day (owner, 13.12.2026: «привлечение»): to those who play them — the ones not played today, by name
const GAMES_LINE = {
  ru: { head: 'Игры дня ждут: ', wd: '«Слово дня»', gr: '«Четвёрки»', wl: '«Лестница слов»' },
  en: { head: 'Today’s games are waiting: ', wd: '“Word of the Day”', gr: '“Groups of Four”', wl: '“Word Ladder”' },
  de: { head: 'Die Spiele des Tages warten: ', wd: '„Wort des Tages“', gr: '„Vierergruppen“', wl: '„Wortleiter“' },
};
function gamesLine(lang, games, today) {
  if (!games || typeof games !== 'object') return '';
  const L = GAMES_LINE[lang] || GAMES_LINE.ru;
  const left = ['wd', 'gr', 'wl'].filter((k) => typeof games[k] === 'string' && games[k] !== today);
  return left.length ? L.head + left.map((k) => L[k]).join(', ') : '';
}
// «После чего вы будете учиться?» (src/core/push.ts, ANCHORS): the first line of the message
const ANCHOR_LINE = {
  ru: { prayer: 'После утренней молитвы — время учиться', breakfast: 'После завтрака — время учиться', lunch: 'В обед — время учиться', school: 'После школы — время учиться', work: 'После работы — время учиться', dinner: 'После ужина — время учиться' },
  en: { prayer: 'After the morning prayer — time to learn', breakfast: 'After breakfast — time to learn', lunch: 'At lunch — time to learn', school: 'After school — time to learn', work: 'After work — time to learn', dinner: 'After dinner — time to learn' },
  de: { prayer: 'Nach dem Morgengebet — Zeit zum Lernen', breakfast: 'Nach dem Frühstück — Zeit zum Lernen', lunch: 'In der Mittagspause — Zeit zum Lernen', school: 'Nach der Schule — Zeit zum Lernen', work: 'Nach der Arbeit — Zeit zum Lernen', dinner: 'Nach dem Abendessen — Zeit zum Lernen' },
};
// The first line — the hook (owner, 10.11.2026: «короткие мотивационные сообщения — учись каждый Б-жий день»):
// studied today — praise and the streak; a streak still alive — «don't break it»; otherwise — a motto of the day, in turn.
// The streak comes from src/core/push.ts (`study`: s — days in a row through the day d, keep — the last day that continues it,
// ice — the same with the freezes in reserve: a missed day after `keep` was saved by one).
const STREAK_LINE = {
  ru: { done: '✓ Сегодня вы уже учились · серия {n} 🔥 Ещё минутку?', keep: '🔥 {n} дн. подряд — не прервите серию сегодня!', first: '🔥 Вчера начали — сегодня второй день серии!', ice: '❄️ Заморозка сохранила вашу серию ({n} дн.) — продолжите сегодня!' },
  en: { done: '✓ You already learned today · streak {n} 🔥 One more minute?', keep: '🔥 {n} days in a row — keep your streak today!', first: '🔥 You started yesterday — make today day two!', ice: '❄️ A freeze saved your streak ({n}) — keep it going today!' },
  de: { done: '✓ Heute hast du schon gelernt · Serie {n} 🔥 Noch eine Minute?', keep: '🔥 {n} Tage am Stück — halte deine Serie heute!', first: '🔥 Gestern angefangen — heute ist Tag zwei!', ice: '❄️ Ein Joker hat deine Serie gerettet ({n} T.) — mach heute weiter!' },
};
const MOTTO = {
  ru: [
    'Учитесь каждый Б-жий день — хоть одну минуту.',
    'Одна минута Торы — и день уже другой.',
    'Капля за каплей камень точит — слово за словом учит.',
    'Сделайте Тору постоянной (Авот 1:15) — начните с минуты.',
    'Сегодняшний день не повторится — выучите в нём что-то новое.',
    'Маленький шаг каждый день сильнее большого раз в месяц.',
    'Тора ждёт вас — пять минут, и вы на шаг ближе.',
    '«И повторяй их детям твоим, и говори о них» — начните с себя.',
    'Не «когда будет время», а сейчас: одна загадка.',
    'Каждый день — новая буква, новое слово, новое чудо.',
    'Учиться можно в автобусе, в очереди, за чаем.',
    'Кто учится каждый день — тот растёт каждый день.',
  ],
  en: [
    'Learn every single day — even just one minute.',
    'One minute of Torah — and the day is different.',
    'Drop by drop the stone wears away — word by word you learn.',
    'Make your Torah study fixed (Avot 1:15) — start with a minute.',
    'Today won’t come again — learn something new in it.',
    'A small step every day beats a big one once a month.',
    'The Torah is waiting — five minutes, one step closer.',
    '“Teach them to your children and speak of them” — start with yourself.',
    'Not “when I have time” — now: one riddle.',
    'Every day — a new letter, a new word, a new wonder.',
    'You can learn on the bus, in a queue, over tea.',
    'Learn every day — grow every day.',
  ],
  de: [
    'Lerne jeden Tag — und sei es nur eine Minute.',
    'Eine Minute Tora — und der Tag ist ein anderer.',
    'Tropfen für Tropfen höhlt den Stein — Wort für Wort lernst du.',
    'Mach dein Tora-Lernen fest (Awot 1,15) — fang mit einer Minute an.',
    'Heute kommt nicht wieder — lerne heute etwas Neues.',
    'Ein kleiner Schritt jeden Tag ist mehr als ein großer einmal im Monat.',
    'Die Tora wartet — fünf Minuten, ein Schritt näher.',
    '„Schärfe sie deinen Kindern ein und rede von ihnen“ — fang bei dir an.',
    'Nicht „wenn ich Zeit habe“ — jetzt: ein Rätsel.',
    'Jeden Tag — ein neuer Buchstabe, ein neues Wort, ein neues Wunder.',
    'Lernen geht im Bus, in der Schlange, beim Tee.',
    'Wer jeden Tag lernt, wächst jeden Tag.',
  ],
};
/** the hook line: `st` — the streak from the site (src/core/habit.ts, streakForReminder), `today` — the device's date */
function hookLine(lang, st, today, n) {
  const L = STREAK_LINE[lang] || STREAK_LINE.ru;
  if (st && typeof st.d === 'string') {
    if (st.d === today && st.s > 0) return L.done.replace('{n}', st.s);
    if (st.d < today && today <= st.keep) {
      if (st.s >= 2) return L.keep.replace('{n}', st.s);
      if (st.s === 1) return L.first;
    }
    if (st.s > 0 && today > st.keep && today <= st.ice) return L.ice.replace('{n}', st.s);
  }
  const m = MOTTO[lang] || MOTTO.ru;
  return m[n % m.length];
}
const dayNumber = () => {
  const d = new Date();
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
};

const localDate = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

async function prefs() {
  try {
    const r = await (await caches.open('niflaot-prefs')).match(PREFS);
    return r ? await r.json() : {};
  } catch {
    return {};
  }
}

async function todaysMessage(lang, mode) {
  let all = null;
  try {
    const res = await fetch('/daily-message.json', { cache: 'no-cache' });
    if (res.ok) {
      all = await res.json();
      (await caches.open(CACHE)).put('/daily-message.json', new Response(JSON.stringify(all), { headers: { 'Content-Type': 'application/json' } }));
    }
  } catch {}
  if (!all) {
    const hit = await caches.match('/daily-message.json', ANY);
    if (hit) all = await hit.json().catch(() => null);
  }
  // the adults' mode: the passage of the day of the Prophets and Writings (src/core/dailyMessage.ts)
  const day = all?.days?.[localDate()];
  const m = (mode === 'adults' && day?.adults?.[lang]) || day?.[lang];
  if (m) return m;
  const adults = mode === 'adults';
  const f = (adults ? ADULTS_FALLBACK : FALLBACK)[lang] || FALLBACK.ru;
  return { title: f.title, body: f.body, url: `${location.origin}/?lang=${lang}&ref=push#/${adults ? 'neviim' : 'daily'}` };
}

/* ───── the fast reminder (src/core/fastDays.ts; the server pushes the evening before and at 7:00 on the day) ───── */

const FAST_NAME = {
  ru: { gedaliah: 'Пост Гедальи', tevet10: 'Пост 10 Тевета', esther: 'Пост Эстер', tammuz17: 'Пост 17 Тамуза' },
  en: { gedaliah: 'The Fast of Gedaliah', tevet10: 'The Fast of the 10th of Tevet', esther: 'The Fast of Esther', tammuz17: 'The Fast of the 17th of Tammuz' },
  de: { gedaliah: 'Fasten Gedalja', tevet10: 'Fasten des 10. Tewet', esther: 'Fasten Esther', tammuz17: 'Fasten des 17. Tammus' },
};
const FAST_TEXT = {
  ru: {
    eveT: 'Завтра — {name}',
    eveB: 'Пост — с {s} до {e} (от рассвета до выхода звёзд).',
    eveN: 'Пост — от рассвета до выхода звёзд.',
    dayT: 'Сегодня — {name}',
    dayB: 'Пост длится до {e} (выход звёзд). Начался в {s}.',
    dayN: 'Пост длится до выхода звёзд.',
    more: 'Время — для вашего города; сверяйтесь с календарём общины. В Минху — «Анейну» и чтение Торы, они уже в сидуре.',
  },
  en: {
    eveT: 'Tomorrow — {name}',
    eveB: 'The fast is from {s} to {e} (dawn to nightfall).',
    eveN: 'The fast is from dawn to nightfall.',
    dayT: 'Today — {name}',
    dayB: 'The fast lasts until {e} (nightfall). It began at {s}.',
    dayN: 'The fast lasts until nightfall.',
    more: 'Times for your city; check your community calendar. At Mincha — Aneinu and the Torah reading, already in the siddur.',
  },
  de: {
    eveT: 'Morgen — {name}',
    eveB: 'Gefastet wird von {s} bis {e} (Morgendämmerung bis Nachteinbruch).',
    eveN: 'Gefastet wird von der Morgendämmerung bis zum Nachteinbruch.',
    dayT: 'Heute — {name}',
    dayB: 'Das Fasten dauert bis {e} (Nachteinbruch). Es begann um {s}.',
    dayN: 'Das Fasten dauert bis zum Nachteinbruch.',
    more: 'Zeiten für deine Stadt; vergleiche mit dem Kalender deiner Gemeinde. Zu Mincha — Anejnu und die Toralesung, schon im Siddur.',
  },
};
const FAST_SHOWN = '/__niflaot/fast-shown';
const shiftDate = (iso, n) => new Date(Date.parse(`${iso}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);

/** a fast reminder due now and not shown yet: the evening before (from 20:00 — the server's hour; the daily push at 19 must not take it) or the morning of the day (before 12:00) */
async function fastMessage(lang, p) {
  const today = localDate();
  const hour = new Date().getHours();
  let list = Array.isArray(p.fasts) ? p.fasts : [];
  const find = (d) => list.find((f) => f && f.d === d);
  let slot = null;
  let f = null;
  if (hour < 12 && find(today)) [slot, f] = ['morning', find(today)];
  else if (hour >= 20 && find(shiftDate(today, 1))) [slot, f] = ['eve', find(shiftDate(today, 1))];
  if (!f) {
    // the site hasn't saved the times yet: the fast from /daily-message.json, without times
    const hit = await caches.match('/daily-message.json', ANY);
    const all = hit ? await hit.json().catch(() => null) : null;
    list = Object.entries(all?.fasts || {}).map(([d, id]) => ({ d, id }));
    if (hour < 12 && find(today)) [slot, f] = ['morning', find(today)];
    else if (hour >= 20 && find(shiftDate(today, 1))) [slot, f] = ['eve', find(shiftDate(today, 1))];
  }
  if (!f) return null;
  const key = `${f.d}:${slot}`;
  const c = await caches.open('niflaot-prefs');
  const shown = await c.match(FAST_SHOWN).then((r) => (r ? r.text() : '')).catch(() => '');
  if (shown === key) return null;
  await c.put(FAST_SHOWN, new Response(key));
  const T = FAST_TEXT[lang] || FAST_TEXT.ru;
  const name = (FAST_NAME[lang] || FAST_NAME.ru)[f.id] || '';
  const fill = (x) => x.replace('{name}', name).replace('{s}', f.s).replace('{e}', f.e);
  const times = f.s && f.e;
  const title = fill(slot === 'eve' ? T.eveT : T.dayT);
  const body = [fill(slot === 'eve' ? (times ? T.eveB : T.eveN) : times ? T.dayB : T.dayN), T.more].join('\n');
  return { title, body, url: `${location.origin}/?lang=${lang}&ref=push#/${slot === 'eve' ? 'clock' : 'reading/siddur'}` };
}

self.addEventListener('push', (e) => {
  e.waitUntil(
    (async () => {
      const p = await prefs();
      const lang = ['ru', 'en', 'de'].includes(p.lang) ? p.lang : 'ru';
      const fast = await fastMessage(lang, p).catch(() => null);
      if (fast)
        await self.registration.showNotification(fast.title, {
          body: fast.body,
          lang,
          icon: '/icons/icon-192.png?v=3',
          badge: '/icons/icon-192.png?v=3',
          tag: 'niflaot-fast',
          data: { url: fast.url },
        });
      // a push for the fast alone (not the reader's own hour): no second, daily message
      if (fast && new Date().getHours() !== p.hour) return;
      const m = await todaysMessage(lang, p.mode);
      // «учу» — все, что пора; «знаю» — не больше 25 в день (DAILY_KNOWN в src/core/words.ts)
      const dueOf = (a) => (Array.isArray(a) ? a.filter((d) => d <= dayNumber()).length : 0);
      const due = p.mode === 'adults' ? dueOf(p.wordsDue) + Math.min(25, dueOf(p.wordsKnownDue)) : 0;
      // already learnt today — no «время учиться»: the praise alone
      const anchor = p.study?.d === localDate() ? undefined : ANCHOR_LINE[lang][p.anchor];
      const hook = hookLine(lang, p.study, localDate(), dayNumber());
      let body = due ? `${m.body}\n${(WORDS_LINE[lang] || WORDS_LINE.ru).replace('{n}', due)}` : m.body;
      if (p.zip && p.zip.w !== localDate()) body += `\n${(ZIP_LINE[lang] || ZIP_LINE.ru).replace('{n}', p.zip.l)}`;
      const games = gamesLine(lang, p.games, localDate());
      if (games) body += `\n${games}`;
      await self.registration.showNotification(m.title, {
        body: [hook, anchor, body].filter(Boolean).join('\n'),
        lang,
        icon: '/icons/icon-192.png?v=3',
        badge: '/icons/icon-192.png?v=3',
        tag: 'niflaot-daily',
        data: { url: m.url },
      });
    })(),
  );
});

/**
 * The browser replaced the push subscription (it expired, was renewed, or the app was reinstalled): subscribe again and
 * tell the server the new address — with the hour, time zone and language saved by src/core/push.ts (`savePrefs`).
 * Without it the server kept pushing to the dead address and the reminder stopped silently. The page also repairs it
 * on the next visit (`syncPush`).
 */
self.addEventListener('pushsubscriptionchange', (e) => {
  e.waitUntil(
    (async () => {
      const p = await prefs();
      if (!p.api || !p.hour) return;
      const b64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
      let sub = e.newSubscription || (await self.registration.pushManager.getSubscription());
      if (!sub) {
        let key = e.oldSubscription?.options?.applicationServerKey;
        if (!key) key = b64(p.key || (await (await fetch(`${p.api}/push/key`)).json()).key);
        sub = await self.registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
      }
      const post = (path, body) =>
        fetch(`${p.api}/push/${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const old = e.oldSubscription?.endpoint;
      if (old && old !== sub.endpoint) await post('unsubscribe', { endpoint: old }).catch(() => {});
      const lang = ['ru', 'en', 'de'].includes(p.lang) ? p.lang : 'ru';
      await post('subscribe', { subscription: sub.toJSON(), tz: p.tz || 'UTC', hour: p.hour, lang });
    })().catch(() => {}),
  );
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = e.notification.data?.url || '/';
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      // a tab of the site is open: take it there; a tab this worker doesn't control can't be navigated (navigate()
      // rejects) — then a new window, so the tap never does nothing
      const open = list.find((c) => new URL(c.url).origin === location.origin && 'navigate' in c);
      if (open)
        return open
          .navigate(url)
          .then((c) => (c || open).focus())
          .catch(() => self.clients.openWindow(url));
      return self.clients.openWindow(url);
    }),
  );
});
