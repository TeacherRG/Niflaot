import { localToday } from '../core/tanakh';
import { allStories, isRead, nextStory, storyArt, storyDay, storyOn, torahOn, useStories, useStoriesDone } from '../core/stories';
import { Fragment, Suspense, lazy, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { isAdmin } from '../admin/github';
import { useI18n } from '../i18n';
import { Slogan } from './Slogan';
import { LESSONS, LESSON_GROUPS, cardsOnly, weekParsha, type Lesson } from '../lessons';
import { TEACHERS, teacherOf } from '../lessons/teachers';
import { lessonProgress } from '../core/progress';
import { TopBar } from './TopBar';
import { Colophon } from './Colophon';
import { CountdownTile } from './WeekCountdown';
import { PhoneOffer } from './PhoneOffer';
import { Repair } from './HabitCard';
import { dailyNumber, grid, loadResults, streak } from '../core/daily';
import { Icon } from './ui';
import { lessonGames } from './lessonGames';
import { parshaDaily } from '../core/turimDaily';
import { lessonArt } from '../core/art';
import { useMode } from '../core/mode';
import { CoursesCard } from './CoursesCard';
import { MiniMenorah, StreakPill, useGames } from './GamesList';
import { FREEZE_MAX, useHabit } from '../core/habit';
import { Dedication } from './Dedication';
import { countryName, flag, formatHours, loadCommunity, MIN_HOURS_SHOWN, savedCommunity, type Community } from '../core/community';

/** «Наше сообщество» — the window from the button in the feed; its code (and the world map) is loaded when the button is pressed */
const CommunitySheet = lazy(() => import('./CommunitySheet'));
import { NUMS, collectFacts, factQ, type Fact } from '../core/facts';
import { vocSide } from '../core/factNikud';
import { headOf, loadDict, nextWords, today, unlearnedWords, useWordStore, type Dict, type WordLang } from '../core/words';
import { certName, hebFinals, hebGuess, hebOnly, readMyName, saveMyName, SEFARIA_BOOKS, versesFor, type MyName, type MyVerses, type Verse } from '../core/myVerse';

/**
 * «Игры» (owner, 09.11.2026: «плитку переименуй в игры и свайпом сделай выбор игры»): one tile, the games side by side —
 * swipe (scroll-snap) or the dots; «Дрейдл» (#/dreidel) first — with a small hanukkiah of tonight's candles (owner, 07.12.2026:
 * «дрейдл на главную, zip — за дрейдлом»), then «Zip — стих Торы» (#/zip), «Лоскуты гематрии» (#/patches), «Слово дня» (#/word-day), «Четвёрки» (#/groups), «Лестница слов» (#/ladder), «Тающий стих» (#/melt) and «Цепочка» (#/chain).
 * Around Hanukkah (from a month before to the eighth day) it opens on the dreidel, otherwise on the first game not played today.
 * `adults` — the book-like tile of the adults' home.
 */
const MAX_DOTS = 5

function GamesTile({ adults = false }: { adults?: boolean }) {
  const { t } = useI18n();
  // на главной плитка открывается на «Цепочке», дрейдл — за ней (владелец, 14.12.2026)
  const all = useGames();
  const games = [...all.filter((g) => g.href === '#/chain'), ...all.filter((g) => g.href !== '#/chain')];
  // «Правда или ложь» — без игры дня: плитка открывается на играх дня, не на ней (владелец, 15.12.2026)
  const start = Math.max(0, games.findIndex((g) => !g.done && g.href !== '#/duel' && g.href !== '#/chain-duel'));
  const [page, setPage] = useState(start);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (start && box.current) box.current.scrollLeft = start * box.current.clientWidth;
  }, []);
  const go = (i: number) => box.current?.scrollTo({ left: i * box.current.clientWidth, behavior: 'smooth' });
  return (
    <div className={`games ${adults ? 'a-games' : 'h-games'}`} role="group" aria-roledescription="carousel" aria-label={t('home.games')}>
      <div className="g-pages" ref={box} onScroll={(e) => setPage(Math.round(e.currentTarget.scrollLeft / Math.max(1, e.currentTarget.clientWidth)))}>
        {/* Название игры — её ссылка, остальная плитка — страница всех игр (владелец, 22.12.2026: «при нажатии на любую точку
            плитки игры, кроме названия игры, — переход на страницу всех игр»); ссылка на #/games закрывает плитку (`.g-all`). */}
        {games.map((g, i) =>
          adults ? (
            <div key={g.href} className="a-tile a-zip g-slide g-split">
              <a className="g-all" href="#/games" aria-label={t('games.all')} tabIndex={i === page ? 0 : -1} />
              <span className="a-tile-k">
                {t('home.games')} <StreakPill s={g.streak} small />
              </span>
              <a className="a-tile-t g-name" href={g.href} aria-label={`${g.name}. ${g.sub}`} tabIndex={i === page ? 0 : -1}>
                {g.name}
              </a>
              <span className="a-tile-he he">{g.he}</span>
              {g.menorah !== null && <MiniMenorah n={g.menorah} />}
              <span className="a-zip-s">{g.sub}</span>
            </div>
          ) : (
            <div key={g.href} className="h-daily h-zip g-slide g-split">
              <a className="g-all" href="#/games" aria-label={t('games.all')} tabIndex={i === page ? 0 : -1} />
              <span className="h-daily-title">
                {g.icon} {t('home.games')} ·{' '}
                <a className={'g-name' + (g.name === 'Zip' ? ' num' : '')} href={g.href} tabIndex={i === page ? 0 : -1}>
                  {g.name}
                </a>{' '}
                <StreakPill s={g.streak} small />
              </span>
              {g.menorah !== null && <MiniMenorah n={g.menorah} />}
              <span className="h-daily-sub">{g.sub} →</span>
            </div>
          ),
        )}
      </div>
      {/* Игр больше пяти — счётчик «2 / 12» вместо ряда точек: 12 точек шире половины плитки на телефоне
          и залезали на соседнюю (владелец, 17.12.2026). Нажатие — следующая игра. */}
      {games.length > MAX_DOTS ? (
        <button type="button" className="g-count num" aria-label={t('home.gamesPick', { name: games[(page + 1) % games.length].name })} onClick={() => go((page + 1) % games.length)}>
          {page + 1}/{games.length}
        </button>
      ) : (
        <div className="g-dots">
          {games.map((g, i) => (
            <button key={g.href} type="button" aria-current={i === page ? 'true' : undefined} aria-label={t('home.gamesPick', { name: g.name })} onClick={() => go(i)} />
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * The kids' home tiles look like the adults' ones (a-tile: kicker, title, a line, an arrow; QA, 10.11.2026).
 * A tile with more than one link is a `div`: its main link covers the whole tile (`.kt-main::before`), the others sit above it.
 */
function StreakTile() {
  const { t, locale } = useI18n();
  const h = useHabit();
  const title = h.today ? `✓ ${t('home.ktToday')}` : h.streak > 0 ? `🔥 ${t('habit.streak', { n: h.streak })}` : t('home.ktStart');
  return (
    <div className={`a-tile kt kt-fire${h.today ? ' kt-done' : ''}`}>
      <span className="a-tile-k">
        {t('home.ktStreak')}
        {h.freezes > 0 && <span title={t('habit.frzHave', { n: h.freezes, max: FREEZE_MAX })}> · ❄️ {h.freezes}</span>}
      </span>
      <a className="a-tile-t kt-main" href={h.today ? '#/account' : '#/daily'}>
        {title}
      </a>
      <span className="a-zip-s">{h.today ? (h.streak > 1 ? t('home.ktKeep') : t('home.ktMore')) : t('home.ktMin')}</span>
      {h.repair && <Repair day={h.repair.day} streak={h.repair.streak} pending={h.pending === h.repair.day} adults={false} locale={locale} />}
    </div>
  );
}

function DailyTile() {
  const { t } = useI18n();
  const n = dailyNumber();
  const all = loadResults();
  const r = all[n];
  const series = streak(all, n);
  return (
    <a className="a-tile kt kt-night" href="#/daily">
      <span className="a-tile-k">
        ✦ {t('home.ktEveryDay')} · <span className="num">{t('daily.no', { n })}</span>
      </span>
      <span className="a-tile-t">{t('daily.title')}</span>
      <span className="a-zip-s">{r?.done ? `${grid(r) || '🟥🟥🟥'}${series > 1 ? ` · 🔥 ${series}` : ''}` : t('home.ktDailySub')}</span>
    </a>
  );
}

function TableTile() {
  const { t } = useI18n();
  return (
    <div className="a-tile kt kt-gold">
      <span className="a-tile-k">🖨 {t('home.ktPrint')}</span>
      <a className="a-tile-t kt-main" href="#/shabbat-table">
        {t('table.title')}
      </a>
      <a className="kt-sub" href="#/digest">
        {t('digest.title')} →
      </a>
    </div>
  );
}

/**
 * The adults' home («Подростки и взрослые», src/core/mode.ts): four tiles and nothing else (owner, 28.10.2026: «убрать все лишние
 * тексты и повторяющиеся ссылки») — «Сегодня — глава» (the week's portion, opens its first lesson to read), «Мои курсы» (only the
 * names of the chosen courses with their bars — CoursesCard `simple`), «Проворное чтение Теґилим» (#/reading) and the running feed
 * of the lessons' gematria (the calendar moved to the top bar — HebrewDay.tsx); under them — the dedication of the week.
 * It all fits one screen, with no scrolling (owner).
 */
function AdultsHome() {
  const { t, locale, ui } = useI18n();
  useEffect(() => {
    document.title = `${t('home.adultsH1')} · ${t('app.title')}`;
  }, [t]);
  const week = LESSON_GROUPS.find((g) => g.id === weekParsha()) ?? LESSON_GROUPS[LESSON_GROUPS.length - 1];
  const reads = [...week.lessons, ...week.rebbe];
  const art = reads.map((l) => lessonArt(l, 'hero')).find(Boolean);

  return (
    <>
      <TopBar title={t('app.title')} wide />
      <main className="a-home">
        <h1 className="sr-only">{t('home.adultsH1')}</h1>
        <div className="a-tiles">
          {reads.length > 0 && (
            <a className={`a-tile a-parsha${art ? ' a-art' : ''}`} href={parshaDaily(week.id) ? `#/${parshaDaily(week.id)!.slug}/day` : `#/${reads[0].slug}/read`} style={art ? { backgroundImage: `url(${art})` } : undefined}>
              <span className="a-tile-k">{t('home.todayParsha')}</span>
              <span className="a-tile-t">{week.name[locale as keyof typeof week.name] ?? week.name.ru}</span>
              <span className="a-tile-he he">{week.he}</span>
            </a>
          )}
          {/* «Святое чтение»: Теґилим — вся плитка, сидур — своей кнопкой (владелец, 01.12.2026) */}
          <div className="a-tile a-reading">
            <span className="a-tile-k">{t('reading.title')}</span>
            <a className="a-tile-main" href="#/reading">
              <span className="a-tile-t">{t('home.tehillimT')}</span>
            </a>
            {ui !== 'he' && <span className="a-tile-he he">תְּהִלִּים</span>}
            <a className="a-tile-sub" href="#/reading/siddur">
              {t('home.siddurT')}{ui !== 'he' && <> <span className="he">סִדּוּר</span></>}
            </a>
          </div>
          {/* «Мои курсы» — half the tile, «Игры» (Zip, «Лоскуты гематрии») next to it (owner, 02.11 and 09.11.2026) */}
          <div className="a-pair">
            <CoursesCard simple />
            <GamesTile adults />
          </div>
          <HomeTicker />
        </div>
        <Dedication line />
      </main>
      <Colophon />
    </>
  );
}

/**
 * «Гематрии» on the adults' home: every equality of the lessons («פרצוף + גאוה = 471 = זנב + תאוה», src/core/facts.ts)
 * with its words translated under it (the lesson's glossary), running slowly upwards in a closed loop (the list twice,
 * the animation moves it by one list); ⏸ stops it (moving content needs a pause — WCAG 2.2.2; on a phone there is no hover),
 * so does the mouse or focus; a tap opens the equality in «Знаете ли вы?» (#/facts/<id>); «reduce motion» — a still list.
 */
type TickerKind = 'community' | 'gematria' | 'words' | 'verse';
const TICKER_KEY = 'niflaot:home-ticker';
const TICKERS: readonly TickerKind[] = ['community', 'gematria', 'words', 'verse'];
const TICKER_LABEL = { community: 'community.tab', gematria: 'home.gematria', words: 'words.mine', verse: 'home.myVerse' } as const;
/** on a phone the four tabs fit in one line: «Слова», «Стих» (owner, 15.12.2026: «чтобы поместилось название сообщество») */
const TICKER_SHORT: Partial<Record<TickerKind, 'home.tickWordsS' | 'home.tickVerseS'>> = { words: 'home.tickWordsS', verse: 'home.tickVerseS' };
/** the feed changes by itself (owner, 15.12.2026): each tab stays 3 hours, the next visit after that shows the next one */
const TICKER_HOURS = 3;
const tickerSlot = (now = Date.now()) => Math.floor(now / (TICKER_HOURS * 3600_000));
/**
 * Which tab to show now: `niflaot:home-ticker` = {i: index in TICKERS, s: the 3-hour slot it was shown in}. The first visit —
 * «Наше сообщество»; a visit in a later slot — the next tab (one step per visit, so the reader sees all four in turn); a tab the
 * reader picked holds till the slot ends. The old value (just the name) counts as no record.
 */
const readTicker = (): TickerKind => {
  const slot = tickerSlot();
  let rec: { i?: unknown; s?: unknown } | null = null;
  try {
    rec = JSON.parse(localStorage.getItem(TICKER_KEY) || 'null');
  } catch {}
  let i = 0;
  if (rec && typeof rec === 'object' && typeof rec.i === 'number' && typeof rec.s === 'number') {
    i = ((Math.floor(rec.i) % TICKERS.length) + TICKERS.length) % TICKERS.length;
    if (slot > rec.s) i = (i + 1) % TICKERS.length;
  }
  saveTicker(i, slot);
  return TICKERS[i];
};
const saveTicker = (i: number, s = tickerSlot()) => {
  try {
    localStorage.setItem(TICKER_KEY, JSON.stringify({ i, s }));
  } catch {}
};

/**
 * The running feed on the adults' home — four tabs: «Наше сообщество», «Гематрии», «Мои слова», «Мой стих Торы». They change by
 * themselves every 3 hours (`readTicker`); the reader can still pick one. Only on this device.
 */
function HomeTicker() {
  const { t } = useI18n();
  const [kind, setKind] = useState<TickerKind>(readTicker);
  const choose = (k: TickerKind) => {
    setKind(k);
    saveTicker(TICKERS.indexOf(k));
  };
  // a page left open past the end of the slot moves on, too
  useEffect(() => {
    const ms = (tickerSlot() + 1) * TICKER_HOURS * 3600_000 - Date.now() + 1000;
    const id = setTimeout(() => setKind(readTicker()), Math.min(ms, 2 ** 31 - 1));
    return () => clearTimeout(id);
  }, [kind]);
  const head = (
    <>
      <h2 id="a-tick-h" className="sr-only">
        {t(TICKER_LABEL[kind])}
      </h2>
      <div className="a-tick-lead">
        <div className="a-tick-switch" role="group" aria-label={t('home.tickerChoose')}>
          {TICKERS.map((k) => (
            <button key={k} type="button" aria-pressed={kind === k} onClick={() => choose(k)}>
              {k === 'community' && <span className="a-tick-ico" aria-hidden="true">🌍 </span>}
              {TICKER_SHORT[k] ? (
                <>
                  <span className="a-tick-full">{t(TICKER_LABEL[k])}</span>
                  <span className="a-tick-short" aria-hidden="true">
                    {t(TICKER_SHORT[k])}
                  </span>
                </>
              ) : (
                t(TICKER_LABEL[k])
              )}
            </button>
          ))}
        </div>
      </div>
    </>
  );
  return kind === 'community' ? (
    <CommunityTicker head={head} />
  ) : kind === 'words' ? (
    <WordsTicker head={head} />
  ) : kind === 'verse' ? (
    <VerseTicker head={head} />
  ) : (
    <GematriaTicker head={head} />
  );
}

/**
 * «Наше сообщество» as a feed (owner, 15.12.2026: the first tab): how many countries, the hours learned together (today, this week,
 * since the start) and the countries with their flags, running like the gematria; a tap opens the window with the world map
 * (CommunitySheet). The numbers — `src/core/community.ts`, the last answer kept on the device.
 */
function CommunityTicker({ head }: { head: ReactNode }) {
  const { t, locale } = useI18n();
  const [paused, setPaused] = useState(false);
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<Community | null>(savedCommunity);
  const [state, setState] = useState<'loading' | 'offline'>('loading');
  useEffect(() => {
    let live = true;
    loadCommunity().then((d) => {
      if (!live) return;
      if (d) setData(d);
      else setState('offline');
    });
    return () => {
      live = false;
    };
  }, []);
  const rows: { key: string; main: ReactNode; sub?: string }[] = [];
  if (data) {
    if (data.visits)
      rows.push({
        key: 'visits',
        main: (
          <>
            🌍 <b className="a-tick-n">{formatHours(data.visits.all, locale)}</b> {t('community.visitsAll')}
          </>
        ),
        sub: t('community.lead', { n: data.countriesTotal }),
      });
    else rows.push({ key: 'lead', main: <>🌍 {t('community.lead', { n: data.countriesTotal })}</>, sub: t('community.together') });
    if (data.visits)
      // «сегодня» и часы учёбы — только админу (владелец, 16.12.2026)
      for (const [k, label] of (isAdmin() ? [['week', 'community.week'], ['today', 'community.today']] : [['week', 'community.week']]) as [ 'week' | 'today', 'community.week' | 'community.today'][])
        rows.push({
          key: k,
          main: (
            <>
              <b className="a-tick-n">{formatHours(data.visits[k], locale)}</b> {t('community.visitsUnit')}
            </>
          ),
          sub: t(label),
        });
    if (data.hours.all >= MIN_HOURS_SHOWN && isAdmin())
      rows.push({
        key: 'hours',
        main: (
          <>
            <b className="a-tick-n">{formatHours(Math.round(data.hours.all), locale)}</b> {t('community.hoursStudy')}
          </>
        ),
        sub: t('community.hoursAll'),
      });
    for (const c of data.countries)
      rows.push({
        key: c.id,
        main: (
          <>
            <span aria-hidden="true">{flag(c.id)}</span> {countryName(c.id, locale)} · <b className="a-tick-n">{t('community.visitsN', { n: c.count })}</b>
          </>
        ),
      });
  }
  const row = (r: (typeof rows)[number], copy: boolean) => (
    <li key={`${copy ? 'b' : 'a'}${r.key}`} aria-hidden={copy || undefined}>
      <button type="button" className="a-tick-btn" onClick={() => setOpen(true)} tabIndex={copy ? -1 : undefined} aria-haspopup="dialog">
        <span>{r.main}</span>
        {r.sub && <span className="a-tick-g">{r.sub}</span>}
      </button>
    </li>
  );
  return (
    <section className={`a-tick${paused ? ' paused' : ''}`} aria-labelledby="a-tick-h">
      <TickHead paused={paused} setPaused={setPaused}>
        {head}
      </TickHead>
      {rows.length ? (
        <TickWin paused={paused} secs={rows.length * 4}>
          <ul>
            {rows.map((r) => row(r, false))}
            {rows.map((r) => row(r, true))}
          </ul>
        </TickWin>
      ) : (
        <p className="a-tick-empty" role="status">
          {t(state === 'loading' ? 'community.loading' : 'community.soon')}
        </p>
      )}
      {open && (
        <Suspense fallback={null}>
          <CommunitySheet open onClose={() => setOpen(false)} />
        </Suspense>
      )}
    </section>
  );
}

/**
 * The window of a feed: the list (two copies, one after the other) moves up by itself, and the reader can scroll it
 * either way — finger, mouse wheel, keyboard (owner, 08.12.2026: «чтобы пользователь мог сам прокрутить ленту в желаемую
 * сторону — назад, вперёд»). The window is a real scroll box: the feed is its scrollTop, moved a little every frame; the
 * reader's own scroll stops it for HOLD ms, then it goes on from there. Near the end of the box it jumps back by one copy
 * (the same picture), near the start — forward, so the feed has no ends. Under the mouse or focus it stands still;
 * «уменьшить движение» — no motion at all, only the list to scroll.
 */
const HOLD = 4000;
function TickWin({ paused, secs, children }: { paused: boolean; secs: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const stop = useRef({ paused, until: 0, hover: false, touch: false });
  stop.current.paused = paused;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const half = () => el.scrollHeight / 2;
    // start in the second copy: there is room to scroll back as well as forward
    if (!still && half() > el.clientHeight && el.scrollTop < 2) el.scrollTop = half();
    let pos = el.scrollTop;
    let last = performance.now();
    let raf = 0;
    const wrap = () => {
      if (still) return;
      const h = half();
      if (h <= el.clientHeight) return;
      // x and x ± h show the same picture: jump only near the real ends of the box
      if (el.scrollTop > 2 * h - el.clientHeight - 2) el.scrollTop -= h;
      else if (el.scrollTop < 2) el.scrollTop += h;
    };
    const frame = (now: number) => {
      const dt = Math.min(now - last, 100);
      last = now;
      const s = stop.current;
      const moving = !still && !s.paused && !s.hover && !s.touch && now > s.until && !el.contains(document.activeElement) && half() > el.clientHeight;
      if (moving) {
        pos += (half() / Math.max(secs, 1)) * (dt / 1000);
        if (pos > 2 * half() - el.clientHeight - 2) pos -= half();
        el.scrollTop = pos;
      } else pos = el.scrollTop;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    const hold = () => {
      stop.current.until = performance.now() + HOLD;
    };
    // our own small steps come back rounded to whole pixels — keep the exact position unless the box really moved (the
    // reader scrolled, or the feed jumped by one copy)
    const onScroll = () => {
      // a move we did not make — the reader scrolls (some phones send no touch event to the box): hold the feed
      if (Math.abs(el.scrollTop - pos) > 1.5) {
        pos = el.scrollTop;
        hold();
      }
      // never jump while a finger is on the box: changing scrollTop mid-gesture ends the gesture on Android
      if (!stop.current.touch) wrap();
    };
    const down = () => {
      stop.current.touch = true;
      hold();
    };
    const up = () => {
      if (!stop.current.touch) return;
      stop.current.touch = false;
      hold();
    };
    const over = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') stop.current.hover = e.type === 'pointerenter';
    };
    const opts = { passive: true } as const;
    el.addEventListener('scroll', onScroll, opts);
    for (const ev of ['wheel', 'touchmove', 'keydown'] as const) el.addEventListener(ev, hold, opts);
    el.addEventListener('touchstart', down, opts);
    el.addEventListener('pointerdown', hold, opts);
    // a touch scroll sends pointercancel as soon as the page takes the gesture — only touch events tell when the finger is up
    for (const ev of ['touchend', 'touchcancel'] as const) window.addEventListener(ev, up, opts);
    el.addEventListener('pointerenter', over);
    el.addEventListener('pointerleave', over);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('scroll', onScroll);
      for (const ev of ['wheel', 'touchmove', 'keydown'] as const) el.removeEventListener(ev, hold);
      el.removeEventListener('touchstart', down);
      el.removeEventListener('pointerdown', hold);
      for (const ev of ['touchend', 'touchcancel'] as const) window.removeEventListener(ev, up);
      el.removeEventListener('pointerenter', over);
      el.removeEventListener('pointerleave', over);
    };
  }, [secs]);
  return (
    <div className="a-tick-win" ref={ref}>
      {children}
    </div>
  );
}

/** The head of a feed: the switch (or the title) and ⏸ / ▶. */
function TickHead({ paused, setPaused, children }: { paused: boolean; setPaused: (f: (x: boolean) => boolean) => void; children: ReactNode }) {
  const { t } = useI18n();
  return (
    <div className="a-tick-head">
      {children}
      <button type="button" className="a-tick-pause" onClick={() => setPaused((x) => !x)} aria-pressed={paused} aria-label={t(paused ? 'reading.resume' : 'reading.pause')} title={t(paused ? 'reading.resume' : 'reading.pause')}>
        {paused ? '▶' : '❚❚'}
      </button>
    </div>
  );
}

/**
 * «Мои слова» as a feed: each word the player is learning — Hebrew, its translation (and «повторить сегодня»), then the most
 * frequent words not yet in «Мои слова» («новое»), running like the gematria; a tap opens «Мои слова» (#/words). Nothing to
 * learn yet — only the new words (a line says so). The dictionary is loaded only when this feed is chosen.
 */
const NEW_IN_TICKER = 20;
const MIN_IN_LOOP = 8;
function WordsTicker({ head }: { head: ReactNode }) {
  const { t, locale } = useI18n();
  const store = useWordStore();
  const [dict, setDict] = useState<Dict | null>(null);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    let live = true;
    loadDict(locale as WordLang).then((d) => live && setDict(d), () => {});
    return () => {
      live = false;
    };
  }, [locale]);
  // the words being learned (due first), then the most frequent words not yet in «Мои слова» (owner, 10.11.2026: «слова одни и те
  // же крутятся, а должны быть неизвестные») — marked «новое»; mark one «Знаю» / «Учу» and the next unknown word takes its place
  const { ids, fresh, isNew } = useMemo(() => {
    if (!dict) return { ids: [] as string[], fresh: false, isNew: new Set<string>() };
    const mine = unlearnedWords(dict, store);
    const unknown = nextWords(dict, store, NEW_IN_TICKER).map((w) => w.id);
    return { ids: [...mine, ...unknown], fresh: !mine.length, isNew: new Set(unknown) };
  }, [dict, store]);
  const day = today();
  // a short list — repeated, so the loop fills the window (the second copy below moves it by exactly one list)
  const loop = ids.length ? Array.from({ length: Math.ceil(MIN_IN_LOOP / ids.length) }, () => ids).flat() : [];
  const row = (id: string, copy: boolean, k: number) => {
    const w = dict!.words[dict!.rank.get(id)! - 1];
    const fresh1 = isNew.has(id);
    const due = !fresh1 && store[id][2] <= day;
    return (
      <li key={`${copy ? 'b' : 'a'}${k}`} aria-hidden={copy || k >= ids.length || undefined}>
        <a href={`#/words/${id}`} tabIndex={copy || k >= ids.length ? -1 : undefined}>
          <span className="he" dir="rtl">
            {headOf(w)}
          </span>
          <span className="a-tick-g">
            {dict!.tr[id]}
            {due && <span className="a-tick-due"> · {t('words.statDue')}</span>}
            {fresh1 && <span className="a-tick-due"> · {t('home.tickerNewTag')}</span>}
          </span>
        </a>
      </li>
    );
  };
  return (
    <section className={`a-tick${paused ? ' paused' : ''}`} aria-labelledby="a-tick-h">
      <TickHead paused={paused} setPaused={setPaused}>
        {head}
      </TickHead>
      {fresh && dict && <p className="a-tick-note">{t('home.tickerNew')}</p>}
      <TickWin paused={paused} secs={loop.length * 4}>
        {dict && ids.length > 0 && (
          <ul>
            {loop.map((id, k) => row(id, false, k))}
            {loop.map((id, k) => row(id, true, k))}
          </ul>
        )}
      </TickWin>
    </section>
  );
}

/**
 * «Мой стих Торы» (owner, 03.11.2026): the verse of the player's name — it begins with the first letter of the name in
 * Hebrew and ends with the last (said at the end of the Amidah), the verse with the name itself and the other verses on
 * these letters, running like the other feeds. The first time — «Как вас зовут?»: the name, its Hebrew spelling guessed
 * as in «Стих имени» of «Тайна Коэлета» (src/core/myVerse.ts, data koelet/data/pesukim/) and editable. The name stays on
 * this device (`niflaot:my-verse`). A tap opens the verse: Prophets and Writings — the day of the cycle, Torah — Sefaria.
 */
const MORE_IN_TICKER = 24;
type Cite = { label: string; href: string; external: boolean } | null;
function VerseTicker({ head }: { head: ReactNode }) {
  const { t, locale } = useI18n();
  const [me, setMe] = useState<MyName | null>(readMyName);
  const [paused, setPaused] = useState(false);
  const [data, setData] = useState<{ v: MyVerses; cite: (ref: string) => Cite } | null>(null);
  const [err, setErr] = useState(false);
  const [tryN, setTryN] = useState(0);
  useEffect(() => {
    if (!me) return;
    let live = true;
    setData(null);
    setErr(false);
    Promise.all([versesFor(me.he), import('../core/citations')]).then(
      ([v, c]) => live && setData({ v, cite: (ref) => c.resolveCite(ref, locale) }),
      () => live && setErr(true),
    );
    return () => {
      live = false;
    };
  }, [me, locale, tryN]);

  if (!me)
    return (
      <section className="a-tick" aria-labelledby="a-tick-h">
        <TickHead paused={paused} setPaused={setPaused}>
          {head}
        </TickHead>
        <MyNameForm
          onDone={(v) => {
            saveMyName(v);
            setMe(v);
          }}
        />
      </section>
    );

  type Item = { v: Verse; tag?: string; first?: boolean };
  const items: Item[] = [];
  for (const n of data?.v.names ?? []) {
    const [mine, ...more] = n.pair;
    if (mine) items.push({ v: mine, tag: t('home.myVerseMine'), first: true });
    if (n.withName) items.push({ v: n.withName, tag: t('home.myVerseWithName') });
    for (const v of more.slice(0, MORE_IN_TICKER)) items.push({ v, tag: t('home.myVerseMore'), first: true });
  }
  const loop = items.length ? Array.from({ length: Math.ceil(4 / items.length) }, () => items).flat() : [];
  const verse = (v: Verse, first?: boolean) => {
    const txt = v[3];
    if (!first) return txt;
    // the first and the last letters — the letters of the name
    const a = txt.search(/[א-ת]/),
      b = txt.search(/[א-ת][^א-ת]*$/);
    if (a < 0 || b <= a) return txt;
    return (
      <>
        {txt.slice(0, a)}
        <mark>{txt[a]}</mark>
        {txt.slice(a + 1, b)}
        <mark>{txt[b]}</mark>
        {txt.slice(b + 1)}
      </>
    );
  };
  const row = (it: Item, copy: boolean, k: number) => {
    const hide = copy || k >= items.length;
    const c = data!.cite(`${SEFARIA_BOOKS[it.v[0]]} ${it.v[1]}:${it.v[2]}`);
    const ref = c?.label ?? `${data!.v.books[it.v[0]]} ${it.v[1]}:${it.v[2]}`;
    const body = (
      <>
        <span className="he a-tick-v" dir="rtl">
          {verse(it.v, it.first)}
        </span>
        <span className="a-tick-g">
          {it.tag && <span className="a-tick-due">{it.tag} · </span>}
          {ref}
        </span>
      </>
    );
    return (
      <li key={`${copy ? 'b' : 'a'}${k}`} aria-hidden={hide || undefined}>
        {c ? (
          <a href={c.href} tabIndex={hide ? -1 : undefined} {...(c.external ? { target: '_blank', rel: 'noopener' } : {})}>
            {body}
          </a>
        ) : (
          <span className="a-tick-item">{body}</span>
        )}
      </li>
    );
  };
  return (
    <section className={`a-tick${paused ? ' paused' : ''}`} aria-labelledby="a-tick-h">
      <TickHead paused={paused} setPaused={setPaused}>
        {head}
      </TickHead>
      <p className="a-tick-note a-tick-me">
        <span className="he">{me.he}</span>
        {me.name && me.name !== me.he && <> · {me.name}</>}
        {' · '}
        <button type="button" className="a-tick-edit" onClick={() => setMe(null)}>
          {t('home.myVerseEdit')}
        </button>
      </p>
      {err ? (
        <p className="a-tick-note">
          {t('home.myVerseError')}{' '}
          <button type="button" className="a-tick-edit" onClick={() => setTryN((n) => n + 1)}>
            ↻
          </button>
        </p>
      ) : !data ? (
        <p className="a-tick-note">{t('home.myVerseLoading')}</p>
      ) : !items.length ? (
        <p className="a-tick-note">{t('home.myVerseNone')}</p>
      ) : (
        <TickWin paused={paused} secs={loop.length * 6}>
          <ul>
            {loop.map((it, k) => row(it, false, k))}
            {loop.map((it, k) => row(it, true, k))}
          </ul>
        </TickWin>
      )}
    </section>
  );
}

/** «Как вас зовут?»: the name and its Hebrew spelling (guessed, editable — the first and the last letters matter). */
function MyNameForm({ onDone }: { onDone: (v: MyName) => void }) {
  const { t } = useI18n();
  const prev = readMyName();
  const [name, setName] = useState(prev?.name ?? certName());
  const [he, setHe] = useState(prev?.he ?? hebGuess(name));
  const [heTouched, setHeTouched] = useState(!!prev);
  const ok = hebFinals(he).trim().length >= 2;
  return (
    <form
      className="a-myname"
      onSubmit={(e) => {
        e.preventDefault();
        if (ok) onDone({ name: name.trim(), he: hebFinals(he).trim() });
      }}
    >
      <p className="a-tick-note">{t('home.myVerseAsk')}</p>
      <div className="a-myname-row">
      <label>
        <span>{t('home.myVerseName')}</span>
        <input
          value={name}
          maxLength={40}
          autoComplete="given-name"
          onChange={(e) => {
            setName(e.target.value);
            if (!heTouched) setHe(hebGuess(e.target.value));
          }}
        />
      </label>
      <label>
        <span>{t('home.myVerseHe')}</span>
        <input
          className="he"
          lang="he"
          dir="rtl"
          value={he}
          maxLength={24}
          autoComplete="off"
          spellCheck={false}
          onChange={(e) => {
            setHeTouched(true);
            setHe(hebFinals(hebOnly(e.target.value)));
          }}
        />
      </label>
      </div>
      <button type="submit" className="btn" disabled={!ok}>
        {t('home.myVerseGo')}
      </button>
    </form>
  );
}

function GematriaTicker({ head }: { head: ReactNode }) {
  const { pick } = useI18n();
  const [paused, setPaused] = useState(false);
  const facts = useMemo(() => collectFacts(LESSONS).filter((f): f is Extract<Fact, { kind: 'eq' }> => f.kind === 'eq'), []);
  if (!facts.length) return null;
  const gloss = (f: Extract<Fact, { kind: 'eq' }>) => {
    const words = pick(f.lesson.texts).value.glossary;
    const tr = (h: string) =>
      h
        .split(' + ')
        .map((w) => words[w])
        .filter(Boolean)
        .join(' + ');
    return [f.q, ...f.rest.filter((p) => !NUMS.test(p))].map(tr).filter(Boolean).join(' = ');
  };
  const row = (f: Extract<Fact, { kind: 'eq' }>, copy: boolean) => {
    const g = gloss(f);
    return (
      <li key={`${copy ? 'b' : 'a'}${f.id}`} aria-hidden={copy || undefined}>
        <a href={`#/facts/${f.id}`} tabIndex={copy ? -1 : undefined}>
          <span dir="rtl">
            {[factQ(f), ...f.rest].map((p, i) => (
              <Fragment key={i}>
                {i > 0 && <span className="a-tick-eq"> = </span>}
                {NUMS.test(p) ? <b className="a-tick-n">{p}</b> : <span className="he">{vocSide(p)}</span>}
              </Fragment>
            ))}
          </span>
          {g && <span className="a-tick-g">{g}</span>}
        </a>
      </li>
    );
  };
  return (
    <section className={`a-tick${paused ? ' paused' : ''}`} aria-labelledby="a-tick-h">
      <TickHead paused={paused} setPaused={setPaused}>
        {head}
      </TickHead>
      <TickWin paused={paused} secs={facts.length * 4}>
        <ul>
          {facts.map((f) => row(f, false))}
          {facts.map((f) => row(f, true))}
        </ul>
      </TickWin>
    </section>
  );
}

export function Catalog() {
  return useMode() === 'adults' ? <AdultsHome /> : <KidsHome />;
}

/** A lesson's games in words, for the tiles: «Игра с гематриями · Memo-игра · Читать» (src/components/lessonGames.ts). */
function gamesLine(l: Lesson, t: ReturnType<typeof useI18n>['t']) {
  return (lessonGames(l) ?? [{ label: l.kind === 'sicha' ? ('cards.tabLesson' as const) : ('memo.tabGematria' as const) }]).map((g) => t(g.label)).join(' · ');
}

/** The cover of a tile: the lesson's picture (art/hero.webp), else its Hebrew title on the teacher's colour. */
function Cover({ lesson: l, he }: { lesson?: Lesson; he: string }) {
  const { pick } = useI18n();
  const art = l && lessonArt(l, 'hero');
  return l && art ? (
    <img className="k-cover" src={art} alt={pick(l.texts).value.hero?.art ?? ''} loading="lazy" width={640} height={360} />
  ) : (
    <span className="k-cover k-cover-he he" aria-hidden="true">
      {he}
    </span>
  );
}

/**
 * The path of a lesson inside the main card: a circle per riddle (solved — ✓, the next — «сейчас», links to the riddle),
 * then the certificate of the Academy; a lesson with Memo — «Потом — Memo-игра».
 */
function LessonPath({ lesson: l, done }: { lesson: Lesson; done: number }) {
  const { t } = useI18n();
  const total = l.riddles.length;
  return (
    <div className="k-path">
      <ol aria-label={t('home.path')}>
        {l.riddles.map((_, k) => {
          const state = k < done ? 'done' : k === done ? 'now' : 'next';
          const label = t('home.riddle', { n: k + 1, total });
          return (
            <Fragment key={k}>
              {k > 0 && <li className={`k-path-line${k <= done ? ' on' : ''}`} aria-hidden="true" />}
              <li className={`k-step ${state}`}>
                {state === 'next' ? (
                  <span aria-label={label}>{k + 1}</span>
                ) : (
                  <a href={`#/${l.slug}/r/${k + 1}`} aria-label={state === 'done' ? `${label} ✓` : label} aria-current={state === 'now' ? 'step' : undefined}>
                    {state === 'done' ? <Icon name="check" size={18} /> : k + 1}
                  </a>
                )}
              </li>
            </Fragment>
          );
        })}
        <li className={`k-path-line${done >= total ? ' on' : ''}`} aria-hidden="true" />
        <li className="k-step k-cert">
          <a href="#/academy" aria-label={t('academy.title')} title={t('academy.title')}>
            <Icon name="award" size={20} />
          </a>
        </li>
      </ol>
      {l.memo && (
        <a className="k-path-memo" href={`#/${l.slug}/memo`}>
          {t('home.pathMemo')} →
        </a>
      )}
    </div>
  );
}

/** A lesson of the week (besides the main one): its cover, teacher and age, title and games. */
function LessonTile({ lesson: l }: { lesson: Lesson }) {
  const { t, pick } = useI18n();
  const who = teacherOf(l);
  const done = lessonProgress(l.slug, l.legacyStorageKey);
  return (
    <a className={`k-tile t-${TEACHERS[who].color}`} href={`#/${l.slug}${cardsOnly(l) ? '/cards' : ''}`}>
      <Cover lesson={l} he={l.hebrewTitle} />
      <span className="k-tile-body">
        <span className="k-tile-k">
          {t(`teacher.${who}.short`)} · {t('age.short', { n: l.age })}
          {!cardsOnly(l) && done > 0 && ` · ${t('catalog.progress', { done, total: l.riddles.length })}`}
        </span>
        <span className="k-tile-title">{pick(l.texts).value.title}</span>
        <span className="k-tile-sub">{gamesLine(l, t)}</span>
      </span>
    </a>
  );
}

/** An earlier portion: the picture of one of its lessons, its name, its teachers; opens its first lesson. */
function PastTile({ group: g }: { group: (typeof LESSON_GROUPS)[number] }) {
  const { t, locale } = useI18n();
  const all = [...g.lessons, ...g.rebbe];
  const first = all[0];
  const withArt = all.find((l) => lessonArt(l, 'hero'));
  const teachers = [...new Set(all.map((l) => t(`teacher.${teacherOf(l)}.short`)))].join(' · ');
  return (
    <a className="k-tile t-gold" href={`#/${first.slug}${cardsOnly(first) ? '/cards' : ''}`}>
      <Cover lesson={withArt} he={g.he} />
      <span className="k-tile-body">
        <span className="k-tile-k">{t('home.pastOne')}</span>
        <span className="k-tile-title">
          {g.name[locale as keyof typeof g.name] ?? g.name.ru}{' '}
          <span className="he">{g.he}</span>
        </span>
        <span className="k-tile-sub">{teachers}</span>
      </span>
    </a>
  );
}

/** «Рассказы Танаха» — the story of the day; once it is read — the next one not read yet (src/core/stories.ts); first in the row of tiles. */
function StoryTile() {
  const { t, locale } = useI18n();
  const x = useStories(locale);
  const [done] = useStoriesDone();
  const all = x ? allStories(x) : [];
  const day = x ? storyOn(all, storyDay(localToday())) : undefined;
  const today = !!day && !isRead(done, day.n);
  const next = today ? day : x ? nextStory(all, done) : undefined;
  return (
    <a className="k-tile t-gold" href={next ? `#/stories/${next.n}` : '#/stories'}>
      {next ? <img className="k-cover" src={storyArt(next.n)} alt="" width={800} height={450} /> : <Cover he="סִפּוּרֵי תַּנַ״ךְ" />}
      <span className="k-tile-body">
        <span className="k-tile-k">{t(today ? 'stories.dayTitle' : 'stories.title')}</span>
        <span className="k-tile-title">{next?.t ?? t('stories.tile')}</span>
        <span className="k-tile-sub">{t('stories.menuSub')}</span>
      </span>
    </a>
  );
}

/** «Рассказы Торы» — the story of the day from the weekly portion (src/core/stories.ts); no story for this week — no tile. */
function TorahStoryTile() {
  const { t, locale } = useI18n();
  const x = useStories(locale);
  const [done] = useStoriesDone();
  const s = x ? torahOn(x, localToday()) : undefined;
  // while the list loads — the tile without a story: one that comes later would push the row aside
  if (x !== undefined && !s) return null;
  return (
    <a className="k-tile t-gold" href={s ? `#/stories/${s.n}` : '#/stories'}>
      {s ? <img className="k-cover" src={storyArt(s.n)} alt="" width={800} height={450} /> : <Cover he="תּוֹרָה" />}
      <span className="k-tile-body">
        <span className="k-tile-k">
          {s && isRead(done, s.n) && '✓ '}
          {t('stories.torahToday')}
        </span>
        <span className="k-tile-title">{s?.t ?? t('stories.torah')}</span>
        <span className="k-tile-sub">{s && x?.books.find((b) => b.stories.includes(s))?.title}</span>
      </span>
    </a>
  );
}

/**
 * The children's and families' home (the design «Нифлаот — новая главная»): warm, with pictures. On top — the week's
 * portion and one big card: the lesson to start or continue, a real «▶ Начать» button and the path of its riddles up to
 * the Academy; beside it — the streak, «Гематрия дня», the week's countdown and «Нифлаот на телефоне»; below — one row
 * of tiles: the other lessons of the week, then the earlier portions, with the lessons' pictures. On a phone it all fits
 * one screen above the tab bar.
 */
function KidsHome() {
  const { t, pick, locale } = useI18n();

  useEffect(() => {
    document.title = t('catalog.seoTitle');
  }, [t]);

  const week = LESSON_GROUPS.find((g) => g.id === weekParsha()) ?? LESSON_GROUPS[LESSON_GROUPS.length - 1];
  const lessons = [...week.lessons, ...week.rebbe];
  // continue a started lesson, else the first unfinished one of the week (a cards-only lesson has no riddles to continue)
  const playable = lessons.filter((l) => !cardsOnly(l));
  const started = LESSONS.find((l) => {
    const d = lessonProgress(l.slug, l.legacyStorageKey);
    return d > 0 && d < l.riddles.length;
  });
  const next =
    started ?? playable.find((l) => lessonProgress(l.slug, l.legacyStorageKey) < l.riddles.length) ?? playable[0] ?? LESSONS[0];
  const nextDone = lessonProgress(next.slug, next.legacyStorageKey);
  const nextWho = teacherOf(next);
  const nextTitle = pick(next.texts).value.title;
  const nextGroup = LESSON_GROUPS.find((g) => g.id === next.parsha);
  const others = lessons.filter((l) => l !== next);
  const past = LESSON_GROUPS.filter((g) => g !== week).reverse();
  const weekName = week.name[locale as keyof typeof week.name] ?? week.name.ru;

  return (
    <>
      <TopBar title={t('app.title')} wide />
      <main className="k-home">
        <div className="k-head">
          <span className="k-week">
            {t('home.week')} · {weekName} <span className="he">{week.he}</span>
          </span>
          <h1>{t('catalog.uvp')}</h1>
          <p className="k-tag">
            <Slogan />
          </p>
        </div>

        <div className="k-top">
          {/* the one main action of the screen: the lesson, «▶ Начать», and the path of its riddles */}
          <section className={`k-go t-${TEACHERS[nextWho].color}`} aria-labelledby="k-go-title">
            <span className="k-go-he he" aria-hidden="true">
              {nextGroup?.he ?? next.hebrewTitle}
            </span>
            <span className="k-go-lbl">
              {/* the teacher, unless the title already names him («Бааль ґа-Турим: Лех леха») */}
              {!nextTitle.includes(t(`teacher.${nextWho}.short`)) && `${t(`teacher.${nextWho}.short`)} · `}
              {t(next.kind === 'sicha' ? 'cards.tabLesson' : 'memo.tabGematria')} · {t('age.short', { n: next.age })}
            </span>
            <h2 id="k-go-title" className="k-go-title">
              {nextTitle}
            </h2>
            <LessonPath lesson={next} done={nextDone} />
            <span className="k-go-row">
              <a className="k-go-btn" href={`#/${next.slug}`}>
                ▶ {t(started ? 'home.continue' : 'home.start')}
              </a>
              <span className="k-go-n">{t('home.riddle', { n: Math.min(nextDone + 1, next.riddles.length), total: next.riddles.length })}</span>
            </span>
          </section>

          {/* six tiles of one kind (QA, 10.11.2026: «все плитки — в общем стиле»): 3 × 2 beside the lesson, 2 × 3 under it on a phone */}
          <div className="k-grid">
            <StreakTile />
            <GamesTile adults />
            <CoursesCard simple />
            <DailyTile />
            <TableTile />
            <CountdownTile />
          </div>
          <PhoneOffer />
        </div>

        {/* one row of tiles: the week's other lessons, then the earlier portions (each tile says «Прошлая глава») */}
        <section className="k-sec" aria-labelledby="k-more">
          <h2 id="k-more">{t('stories.more')}</h2>
          <div className="k-tiles">
            <TorahStoryTile />
            <StoryTile />
            {others.map((l) => (
              <LessonTile key={l.slug} lesson={l} />
            ))}
            {past.map((g) => (
              <PastTile key={g.id} group={g} />
            ))}
          </div>
        </section>
        <Dedication />
      </main>
      <Colophon />
    </>
  );
}
