import { isPrayer } from './core/siddur';
import { Suspense, lazy, useEffect, useMemo, useState, type ComponentType } from 'react';
import { READING_TEXTS } from './core/readingTexts';
import { PARSHIOT, cardsOnly, findLesson, type ParshaId } from './lessons';
import { TURIM_DAYS, hasDaily, seriesOf, turimDayFor, type DailySeries } from './core/turimDaily';
import { localToday } from './core/tanakh';
import { Catalog } from './components/Catalog';
import { ModePicker } from './components/ModePicker';
import { SectionBar } from './components/SectionShortcut';
import { isReader, savedMode, useSavedMode } from './core/mode';
import { pageHash } from './core/pageHash';
import { noticeDue } from './core/monthNotice';
import { fastNoticeDue } from './core/fastDays';
import { savedHebrewLevel } from './core/hebrewLevel';
import { ShabbatRest, useShabbatRest } from './components/ShabbatRest';
import { isAdmin } from './admin/github';
import { chochmaShown, soferShown } from './core/courses';
import { NIGUN_PUBLIC } from './nigun/public';
import { OPS, type Op } from './core/mentalMath';
import { Panels } from './components/Panels';
import { TermPopover } from './components/TermPopover';
import { Assistant } from './components/Assistant';
import { AI_SHOWN, setPageState } from './core/assistant';
import { loadConfig, onPulled, useAccount } from './core/account';
import { inTrial, isOpenRoute } from './core/gate';
import { installFootnoteNavigation } from './sources/footnotes';
import { installLangMarkup } from './core/langMarkup';
import { installTitleSync } from './core/pageMeta';
import { DonateFab, UIContext, type Panel } from './components/ui';
import { CoinToast } from './components/CoinToast';
import { AlarmRinger } from './components/AlarmRinger';
import { ChochmaReturn } from './components/ChochmaReturn';
import { Tour } from './components/Tour';
import { MovedApp } from './components/MovedApp';
import { FreezeNotice } from './components/FreezeNotice';
import { TabBar } from './components/TabBar';
import { HebrewOnlyGate, NotFound, PageBoundary, PageLoading } from './components/PageStates';
import { isHebrewOnlyRoute, useHebrewOnlyOk } from './core/hebrewOnly';
import { useI18n } from './i18n';

import { SITE_HOST, STATIC_PAGES, type StaticPage } from './core/site';
import { sichaById } from './sichot';
import { isStory } from './core/stories';
import { currentMaamar, maamarById, maamarTr } from './maamarim';

/** Every page but the catalog loads on demand: the first screen gets only its own code. */
const page = <K extends string, P>(load: () => Promise<Record<K, ComponentType<P>>>, name: K) =>
  lazy(() => load().then((m) => ({ default: m[name] })));
const LessonPage = page(() => import('./components/LessonPage'), 'LessonPage');
const PrintLesson = page(() => import('./components/PrintLesson'), 'PrintLesson');
const PrintMemo = page(() => import('./components/PrintMemo'), 'PrintMemo');
const PrintCards = page(() => import('./components/PrintCards'), 'PrintCards');
const MemoPage = page(() => import('./components/MemoPage'), 'MemoPage');
const CardsPage = page(() => import('./components/CardsPage'), 'CardsPage');
const ReadPage = page(() => import('./components/ReadPage'), 'ReadPage');
const TurimDailyPage = page(() => import('./components/TurimDailyPage'), 'TurimDailyPage');
const FactsPage = page(() => import('./components/FactsPage').then((m) => ({ FactsPage: m.FactsPage })), 'FactsPage');
const DailyPage = page(() => import('./components/DailyPage'), 'DailyPage');
const PartnersPage = page(() => import('./components/PartnersPage'), 'PartnersPage');
const TeacherPage = page(() => import('./components/TeacherPage'), 'TeacherPage');
const AccountPage = page(() => import('./components/AccountPage'), 'AccountPage');
const SignInPage = page(() => import('./components/AccountPage'), 'SignInPage');
const NewsletterUnsubscribe = page(() => import('./components/NewsletterUnsubscribe'), 'NewsletterUnsubscribe');
const LeadersPage = page<'LeadersPage', object>(() => import('./components/CommunityPages'), 'LeadersPage');
const ReviewsPage = page<'ReviewsPage', object>(() => import('./components/ReviewsPage'), 'ReviewsPage');
const ClassPage = page<'ClassPage', { id: string }>(() => import('./components/CommunityPages'), 'ClassPage');
const ConsentPage = page<'ConsentPage', { token: string }>(() => import('./components/CommunityPages'), 'ConsentPage');
const PrivacyPage = page<'PrivacyPage', object>(() => import('./components/CommunityPages'), 'PrivacyPage');
const TermsPage = page<'TermsPage', object>(() => import('./components/CommunityPages'), 'TermsPage');
const CardsReadPage = page(() => import('./components/CardsReadPage'), 'CardsReadPage');
const MathPage = page(() => import('./components/MathPage'), 'MathPage');
const LettersPage = page(() => import('./components/LettersPage'), 'LettersPage');
const RebbePage = page(() => import('./components/RebbePage'), 'RebbePage');
const TanakhPage = page(() => import('./components/TanakhPage'), 'TanakhPage');
const WordsPage = page(() => import('./components/WordsPage'), 'WordsPage');
const BookmarksPage = page(() => import('./components/BookmarksPage'), 'BookmarksPage');
const AtlasPage = page(() => import('./components/AtlasPage'), 'AtlasPage');
const Sno3DPage = page(() => import('./components/Sno3DPage'), 'Sno3DPage');
const VersePage = page(() => import('./components/VersePage'), 'VersePage');
const TanakhSearchPage = page(() => import('./components/TanakhSearchPage'), 'TanakhSearchPage');
const FreePage = page(() => import('./components/FreePage'), 'FreePage');
const TorahWordsPage = page(() => import('./components/TorahWordsPage'), 'TorahWordsPage');
const PicWordsPage = page(() => import('./components/PicWordsPage'), 'PicWordsPage');
const EnglishCoursePage = page(() => import('./components/EnglishCoursePage'), 'EnglishCoursePage');
const LashonPage = page(() => import('./components/LashonPage'), 'LashonPage');
const ReadingPage = page(() => import('./components/ReadingPage'), 'ReadingPage');
const ShacharitPage = page(() => import('./components/ShacharitPage'), 'ShacharitPage');
const SiddurNow = page(() => import('./components/ShacharitPage'), 'SiddurNow');
const ShnayimPage = page(() => import('./components/ShnayimPage'), 'ShnayimPage');
const ChumashPage = page(() => import('./components/ChumashPage'), 'ChumashPage');
const TanakhQuizPage = page(() => import('./components/TanakhQuizPage'), 'TanakhQuizPage');
const HemshechPage = page(() => import('./components/HemshechPage'), 'HemshechPage');
const TanyaPage = page(() => import('./components/TanyaPage'), 'TanyaPage');
const TanyaKaPage = page(() => import('./components/TanyaKaPage'), 'TanyaKaPage');
const RambamPage = page(() => import('./components/RambamPage'), 'RambamPage');
const SoferPage = page(() => import('./components/SoferPage'), 'SoferPage');
const PsukimPage = page(() => import('./components/PsukimPage'), 'PsukimPage');
const SichaPage = page(() => import('./components/SichaPage'), 'SichaPage');
const StoriesPage = page(() => import('./components/StoriesPage'), 'StoriesPage');
const MaamarPage = page(() => import('./components/MaamarPage'), 'MaamarPage');
const MashalPage = page(() => import('./components/MashalPage'), 'MashalPage');
const MashalPrint = page(() => import('./components/MashalPrint'), 'MashalPrint');
const RambamDeck = page(() => import('./components/RambamDeck'), 'RambamDeck');
const DictionaryPage = page<'DictionaryPage', object>(() => import('./components/DictionaryPage'), 'DictionaryPage');
const MezuzahPage = page(() => import('./components/MezuzahPage'), 'MezuzahPage');
const ChederPage = page(() => import('./components/ChederPage'), 'ChederPage');
const ChederPrint = page(() => import('./components/ChederPrint'), 'ChederPrint');
const HalachaWordsPage = page<'HalachaWordsPage', object>(() => import('./components/HalachaWordsPage'), 'HalachaWordsPage');
const AcademyPage = page(() => import('./components/AcademyPage'), 'AcademyPage');
const QuizPage = page(() => import('./components/QuizPage'), 'QuizPage');
const DreidelPage = page(() => import('./components/DreidelPage'), 'DreidelPage');
const NigunPage = page(() => import('./components/NigunPage'), 'NigunPage');
const ShabbatTable = page(() => import('./components/ShabbatTable'), 'ShabbatTable');
const WeekDigest = page(() => import('./components/WeekDigest'), 'WeekDigest');
const PrintArchivePage = page(() => import('./components/PrintArchivePage'), 'PrintArchivePage');
const ZipPage = page(() => import('./components/ZipPage'), 'ZipPage');
const PatchesPage = page(() => import('./components/PatchesPage'), 'PatchesPage');
const GroupsPage = page(() => import('./components/GroupsPage'), 'GroupsPage');
const BookGroupsPage = page(() => import('./components/BookGroupsPage'), 'BookGroupsPage');
const TribeGroupsPage = page(() => import('./components/TribeGroupsPage'), 'TribeGroupsPage');
const LibraryQuartets = page(() => import('./components/LibraryQuartets'), 'LibraryQuartets');
const WordDayPage = page(() => import('./components/WordDayPage'), 'WordDayPage');
const LadderPage = page(() => import('./components/LadderPage'), 'LadderPage');
const MeltPage = page(() => import('./components/MeltPage'), 'MeltPage');
const ChainPage = page(() => import('./components/ChainPage'), 'ChainPage');
const ChochmaPage = page(() => import('./components/ChochmaPage'), 'ChochmaPage');
const LibraryPage = page(() => import('./components/LibraryPage'), 'LibraryPage');
const MoshePage = page(() => import('./components/LibraryPage'), 'MoshePage');
const CalcPage = page(() => import('./components/CalcPage'), 'CalcPage');
const GamesPage = page(() => import('./components/GamesPage'), 'GamesPage');
const DuelPage = page(() => import('./components/DuelPage'), 'DuelPage');
const ChainDuelPage = page(() => import('./components/ChainDuelPage'), 'ChainDuelPage');
const CountPage = page(() => import('./components/CountPage'), 'CountPage');
const RacePage = page(() => import('./components/RacePage'), 'RacePage');
const MemoDuelPage = page(() => import('./components/MemoDuelPage'), 'MemoDuelPage');
const MySetPage = page(() => import('./components/MySetPage'), 'MySetPage');
const ClockPage = page(() => import('./components/ClockPage'), 'ClockPage');
const KabbalahPage = page(() => import('./components/KabbalahPage'), 'KabbalahPage');
const CoinsPage = page(() => import('./components/CoinsPage'), 'CoinsPage');
const MonthNotice = page(() => import('./components/MonthNotice'), 'MonthNotice');
const FastNotice = page(() => import('./components/FastNotice'), 'FastNotice');
const KoeletPage = page(() => import('./components/KoeletPage'), 'KoeletPage');
const JewishHomePage = page(() => import('./components/JewishHomePage'), 'JewishHomePage');
const Admin = page(() => import('./components/Admin'), 'Admin');

const SIGNATURE = `\n\n${SITE_HOST}\n©niflaot.app`;

/**
 * Hash routing: `#/` — catalog, `#/<lesson-slug>` — lesson, `#/<lesson-slug>/print` — printable version,
 * `#/<lesson-slug>/memo` — the lesson's Memo game, `#/<lesson-slug>/read` — the lesson to read with ready answers (`/read/<n>`, `/memo/<n>`, `/r/<n>` — opened at riddle or Memo pair n), `#/<lesson-slug>/cards` — the «Карточки» of a «Нифлаот Ребе» lesson, `#/rebbe/<parsha>` — «Нифлаот Ребе» of a portion, `#/partners` — «Партнёры», `#/teacher` — «Учитель» (ИИ или человек), `#/account` — аккаунт (гость / вход по коду / профиль, классы), `#/leaders` — таблица лидеров, `#/reviews` — «Отзывы» (`#/admin/reviews` — их проверка), `#/admin/leaders[/<class>]` — она же в админке (боты помечены), `#/class/<id>` — класс для учителя, `#/consent/<token>` — согласие родителя, `#/privacy` — конфиденциальность, `#/terms` — правила использования, `#/facts` — «Знаете ли вы?», the equalities of all lessons (`#/facts/<id>` — opened at one of them), `#/<lesson-slug>/print/memo` — the Memo on paper, `#/<lesson-slug>/print/cards` — the «Карточки» on paper, `#/letters` — «Буквы за 5 минут», `#/neviim[/<date>]`, `#/ketuvim[/<date>]` — «Пророки», «Писания»: отрывок дня трёхлетнего цикла (`/<date>/quiz`, `/quiz` — «Вопросы к отрывку»), `#/academy[/<id>]` — «Академия»: сертификаты за книги, `#/words` — «Мои слова»: слова Танаха с повторением, `#/torah-words[/<глава>]` — «Слова Торы»: детская игра со словами уроков, `#/lashon` — «Святой язык — уроки»: курс иврита по шагам (буквы и слова), `#/pics` — «Слово — картинка»: четыре картинки и слово на иврите, `#/english`, `#/russian`, `#/german` — «אנגלית / רוסית / גרמנית דרך התנ״ך»: английский, русский и немецкий для ивритоязычных (страница на иврите, без входа), `#/mode` — «Кто будет учиться?» (режим сайта; без выбора — вместо главной), `#/quiz` — «Викторина вместе» (`#/quiz/<код>` — игрок, `#/quiz/host/<код>` — ведущий), `#/shabbat-table[/<глава>]` — «К шабатнему столу»: лист главы для печати, `#/digest[/<воскресенье>]` — «Неделя в Академии»: Пророки, Писания, Хасидут и нигун недели короткими цитатами, `#/nigun[/<id>]` — «Святая музыка»: нигуны и караоке, `#/koelet` — «Тайна Коэлета»: квест по книге Коэлет (koelet/, в iframe), `#/turim` — «Бааль ґа-Турим на каждый день»: два комментария урока главы в день, вс–пт (`#/<lesson-slug>/day[/<1–6>]` — день N), `#/search[?q=…]` — «Поиск по Пророкам и Писаниям», `#/zip` — «Zip — стих Торы»: путь через все клетки по словам стиха с комментарием Бааль ґа-Турима, `#/patches` — «Лоскуты гематрии»: поле из прямоугольников, буква — число клеток, `#/groups` — «Четвёрки»: 16 слов Танаха на 4 группы, `#/book-groups` — «Четвёрки: книги»: 16 книг курса «Еврейская библиотека» на 4 группы, `#/tribe-groups` — «Четвёрки: колена»: 4 колена с месяцем, знаком, камнем, `#/word-day` — «Слово дня»: угадать слово Танаха из 4 букв, `#/ladder` — «Лестница слов»: от слова к слову, меняя по одной букве, `#/melt[/<текст>[/<стих>]]` — «Тающий стих»: выучить стих наизусть, `#/chain[/<список>[/<часть>]]` — «Цепочка»: выучить список по порядку, `#/books[/<полка>]` — «Еврейская библиотека»: курс Академии о 92 книгах (`#/books/quartets` — «Четвёрки» на бумаге), `#/calc` — «Калькулятор гематрии»: слово всеми способами счёта, `#/coins` — «Pelecoin»: игровые монеты за учёбу и общая копилка цдаки, `#/clock` — «Часы»: времена Шма, молитвы и Минхи и будильник, `#/tanya[/<дата>]` — «Тания — урок в день»: отрывок дня и слайды (`#/tanya/ka-6` — статья «Кунтрес ахарон» 6), `#/rambam[/<дата>]` — «Мишне Тора — глава в день»: текст главы и слайды объяснения, `#/sicha[/<id>]` — «Сиха Ребе — текст и слайды»: текст беседы на иврите и слайды, `#/reading[/<глава>]` — «Святое чтение»: проворное чтение Теґилим.
 * `#/daily` — standalone «Гематрия дня» puzzle; `#/facts` — the separate «Знаете ли вы?» feed; `#/math/<op>` — «Устный счёт».
 * Works on any static host. Without a hash, `/<lesson-slug>/` (the static page for search engines,
 * written by scripts/prerender.ts) opens that lesson; `/mental-math/` and `/daily/` (also under `/en/`, `/de/`) — those pages.
 * `#/reading` opens the Tehillim portion for today's Hebrew date; `#/reading/day/<day>` selects another date, `#/reading/<chapter>` opens one chapter, `#/reading/week[/<1–7>]` — Tehillim of the day of the week, `#/reading/mine` — «Мои главы» (chapters with names, this browser only), `#/reading/haazinu` opens Deuteronomy 32 («Песнь Аазину»), `#/reading/siddur/shacharit` opens the Shacharit siddur PDF, and `#/reading/shnayim[/<1–7>]` — «Шнаим микра ве-эхад таргум»: today's portion of the weekly parshah.
 */
function readRoute() {
  const hash = pageHash();
  if (hash) return hash.replace(/^#\/?/, '').split('?')[0];
  const seg = location.pathname.split('/').filter(Boolean).pop() ?? '';
  if (seg in STATIC_PAGES) return STATIC_PAGES[seg as StaticPage];
  return findLesson(seg) ? seg : '';
}

function useRoute() {
  const read = readRoute;
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const on = () => {
      setRoute(read());
      window.scrollTo(0, 0);
    };
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);
  return route;
}

/** Appends the copyright line to any text copied from the page (except form fields). */
function useCopySignature() {
  useEffect(() => {
    const on = (e: ClipboardEvent) => {
      const a = document.activeElement;
      if (a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA')) return;
      const sel = getSelection();
      const text = sel?.toString() ?? '';
      if (!sel || !text.trim() || !e.clipboardData || text.includes('©niflaot.app')) return;
      const div = document.createElement('div');
      for (let i = 0; i < sel.rangeCount; i++) div.appendChild(sel.getRangeAt(i).cloneContents());
      e.clipboardData.setData('text/plain', text + SIGNATURE);
      e.clipboardData.setData('text/html', `${div.innerHTML}<br><br>${SITE_HOST}<br>©niflaot.app`);
      e.preventDefault();
    };
    document.addEventListener('copy', on);
    return () => document.removeEventListener('copy', on);
  }, []);
}

/**
 * Shows "How to play" once, on the first visit of a person who came straight to a lesson (a shared link) and is not
 * in the adults' mode. On the home page the first visit gets the onboarding instead (ModePicker.tsx: who is learning
 * and «Как вы с ивритом?»), and after it "How to play" doesn't open by itself.
 */
function useFirstVisitHelp(open: (p: Panel) => void, onLesson: boolean) {
  useEffect(() => {
    if (!onLesson || isReader() || savedMode() === 'adults') return;
    const KEY = 'niflaot:help-seen';
    try {
      if (localStorage.getItem(KEY) || savedHebrewLevel() !== null) return;
    } catch {
      return; // no storage — don't nag on every visit
    }
    const id = setTimeout(() => {
      try {
        localStorage.setItem(KEY, '1');
      } catch {}
      open('help');
    }, 400);
    return () => clearTimeout(id);
  }, [open, onLesson]);
}

/** «Бааль ґа-Турим на каждый день» (#/turim) and «Беседы Ребе по дням» (#/sichot): today's day, else the next one ahead, else the last (src/core/turimDaily.ts). */
function TurimToday({ series = 'turim' }: { series?: DailySeries }) {
  const d = turimDayFor(localToday(), series);
  return d ? <TurimDailyPage lesson={d.lesson} n={d.n} /> : <NotFound />;
}

/** #/<slug>/day without a day: today's day of that lesson's week, else Sunday. */
function turimDayIn(lesson: NonNullable<ReturnType<typeof findLesson>>) {
  const d = turimDayFor(localToday(), seriesOf(lesson));
  return d?.lesson.slug === lesson.slug ? d.n : 1;
}

/** The site rests on Shabbat (candle lighting – end of Shabbat in the user's city): nothing but the greeting. */
export function App() {
  return useShabbatRest() ? <ShabbatRest /> : <Site />;
}

function Site() {
  const { t, locale } = useI18n();
  const route = useRoute();
  useCopySignature();
  useEffect(installFootnoteNavigation, []);
  useEffect(installLangMarkup, []);
  useEffect(installTitleSync, []);
  // after moving to a page its buttons «press» once (html.btn-hello, styles.css) — so it is clear they are buttons
  useEffect(() => {
    const html = document.documentElement;
    html.classList.add('btn-hello');
    const t = setTimeout(() => html.classList.remove('btn-hello'), 1600);
    return () => {
      clearTimeout(t);
      html.classList.remove('btn-hello');
    };
  }, [route]);
  const [panel, open] = useState<Panel>(null);
  const [slug, view, variant] = route.split('/');
  const lesson = slug ? findLesson(slug) : undefined;
  // only signed in (src/core/gate.ts): without an account — the Tehillim and what signing in needs
  const { token, me, mail } = useAccount();
  useEffect(() => void loadConfig(), []);
  // the first month (TRIAL_DAYS) on a device — without signing in (inTrial starts the trial on the first visit)
  const trial = useMemo(() => !isReader() && inTrial(), [route]);
  // signed in without the first step (nickname, age) — the profile first: without it nothing is synced
  const noProfile = !!token && !!me?.user && !me.user.nick;
  // «Итоги месяца» — checked once per visit (the study days are light: habit.ts)
  const notice = useMemo(() => (isReader() ? null : noticeDue()), []);
  const fastNotice = useMemo(() => (isReader() || notice ? null : fastNoticeDue()), [notice]);
  const gated = (noProfile || (!token && !trial)) && mail !== false && !isReader() && !isOpenRoute(slug, view);
  useFirstVisitHelp(open, !!lesson && !gated);
  // who is learning: asked on the home page until chosen (not of machines), and at #/mode
  const mode = useSavedMode();
  // Hebrew-only sections (Chumash, Rambam, Tanya, the sicha text) — after the letters are learned (src/core/hebrewOnly.ts);
  // a maamar translated into the reader's language is not one of them: its page opens in the translation
  const heOk = useHebrewOnlyOk();
  const translated = slug === 'maamar' && !!maamarTr(maamarById(view) ?? currentMaamar(), locale);
  // the account brought progress from another device: the home page is drawn again from it
  const [pulled, setPulled] = useState(0);
  useEffect(() => onPulled(() => setPulled((n) => n + 1)), []);
  // outside a lesson the helper knows no lesson (the lesson page sets its own state)
  useEffect(() => {
    if (!lesson || view === 'print' || view === 'memo' || view === 'cards' || view === 'read' || view === 'day') setPageState(null);
  }, [lesson, view]);
  const ui = useMemo(() => ({ panel, open, lessonSlug: lesson?.slug }), [panel, lesson]);
  return (
    <UIContext.Provider value={ui}>
      <PageBoundary key={slug === 'stories' ? `stories/${view ?? ''}` : slug === 'clock' ? slug : route}>
        <Suspense fallback={<PageLoading />}>
          {gated ? (
            mail === null ? <PageLoading /> : <SignInPage />
          ) : slug === 'mode' || (!slug && mode === null && !isReader()) ? (
            <ModePicker />
          ) : slug === 'admin' ? (
            <Admin slug={view} leaders={variant} />
          ) : slug === 'partners' ? (
            <PartnersPage />
          ) : slug === 'teacher' ? (
            <TeacherPage />
          ) : slug === 'account' ? (
            <AccountPage />
          ) : slug === 'newsletter' && view === 'unsubscribe' ? (
            <NewsletterUnsubscribe />
          ) : slug === 'leaders' && !view ? (
            <LeadersPage />
          ) : slug === 'reviews' && !view ? (
            <ReviewsPage />
          ) : slug === 'class' && view ? (
            <ClassPage id={view} />
          ) : slug === 'consent' && view ? (
            <ConsentPage token={view} />
          ) : slug === 'privacy' ? (
            <PrivacyPage />
          ) : slug === 'terms' ? (
            <TermsPage />
          ) : slug === 'facts' ? (
            <FactsPage at={view || undefined} />
          ) : slug === 'daily' && !view ? (
            <DailyPage />
          ) : slug === 'letters' ? (
            <LettersPage />
          ) : slug === 'math' && (!view || OPS.includes(view as Op)) ? (
            <MathPage op={(view as Op) || 'add'} />
          ) : isHebrewOnlyRoute(slug, view) && !heOk && !translated ? (
            <HebrewOnlyGate game={slug === 'maamar' && (!view || maamarById(view)?.mashal?.length) ? `#/mashal${view ? `/${view}${/^\d{1,2}$/.test(variant ?? '') ? `/${variant}` : ''}` : ''}` : undefined} />
          ) : slug === 'tanya' && view === 'ka-6' && !variant ? (
            <TanyaKaPage />
          ) : slug === 'tanya' && (!view || /^\d{4}-\d{2}-\d{2}$/.test(view)) && !variant ? (
            <TanyaPage key={route} date={view || undefined} />
          ) : slug === 'hemshech' ? (
            <HemshechPage key={route} passage={view || undefined} />
          ) : slug === 'rambam' && /^\d{4}-\d{2}-\d{2}$/.test(view ?? '') && variant === 'slides' ? (
            <RambamDeck key={route} date={view} />
          ) : slug === 'rambam' && (!view || /^\d{4}-\d{2}-\d{2}$/.test(view)) && !variant ? (
            <RambamPage key={route} date={view || undefined} />
          ) : slug === 'sofer' && soferShown() && (!view || /^\d{1,3}$/.test(view)) && !variant ? (
            <SoferPage key={route} day={view ? Number(view) : undefined} />
          ) : slug === 'psukim' && !variant && (!view || /^(?:[1-9]|1[0-2])$/.test(view)) ? (
            <PsukimPage key={route} n={view ? Number(view) : undefined} />
          ) : slug === 'sicha' && !variant && (!view || sichaById(view)) ? (
            <SichaPage key={route} id={view || undefined} />
          ) : slug === 'stories' && (!view || (/^\d{1,3}$/.test(view) && isStory(Number(view)))) && (!variant || (view && /^(?:\d{1,2}|all|listen)$/.test(variant))) ? (
            <StoriesPage key={`stories/${view ?? ''}`} n={view ? Number(view) : undefined} page={Number(variant) || 0} whole={variant === 'all'} listen={variant === 'listen'} />
          ) : slug === 'maamar' && (!view || maamarById(view)) && (!variant || /^\d{1,2}$/.test(variant)) ? (
            <MaamarPage key={route} id={view || undefined} day={variant ? Number(variant) : undefined} part={Number(route.split('/')[3]) || undefined} />
          ) : slug === 'mashal' && view === 'print' && (!variant || maamarById(variant)?.mashal?.length) && /^\d{0,2}$/.test(route.split('/')[3] ?? '') && !route.split('/')[4] ? (
            <MashalPrint key={route} id={variant || undefined} day={Number(route.split('/')[3]) || undefined} />
          ) : slug === 'mashal' && (!view || maamarById(view)?.mashal?.length) && (!variant || /^\d{1,2}$/.test(variant)) ? (
            <MashalPage key={route} id={view || undefined} day={variant ? Number(variant) : undefined} />
          ) : slug === 'dictionary' && !view ? (
            <DictionaryPage />
          ) : slug === 'mezuzah' && !view ? (
            <MezuzahPage />
          ) : slug === 'cheder' && !view ? (
            <ChederPage />
          ) : slug === 'cheder' && view === 'print' && (variant === 'memo' || variant === 'tanya' || variant === 'abc') ? (
            <ChederPrint kind={variant} />
          ) : slug === 'halacha-words' && !view ? (
            <HalachaWordsPage />
          ) : slug === 'words' ? (
            <WordsPage key={route} focus={view || undefined} />
          ) : slug === 'bookmarks' && !view ? (
            <BookmarksPage />
          ) : slug === 'atlas' && view === '3d' && !variant ? (
            <Sno3DPage />
          ) : slug === 'atlas' && !variant ? (
            <AtlasPage key={route} id={view || undefined} />
          ) : slug === 'free' && !view ? (
            <FreePage />
          ) : slug === 'search' && !view ? (
            <TanakhSearchPage />
          ) : slug === 'verse' && view && !variant ? (
            <VersePage id={view} />
          ) : slug === 'lashon' ? (
            <LashonPage open={view} />
          ) : slug === 'reading' && !variant && READING_TEXTS.some((x) => x.id === view) ? (
            <ReadingPage key={route} chapter={view} />
          ) : slug === 'reading' && view === 'chumash' ? (
            <ChumashPage key={route} parsha={variant || undefined} day={route.split('/')[3] || undefined} />
          ) : slug === 'reading' && view === 'shnayim' ? (
            <ShnayimPage key={route} aliyah={variant || undefined} />
          ) : slug === 'reading' && view === 'siddur' && isPrayer(variant) ? (
            <ShacharitPage key={variant} prayer={variant} />
          ) : slug === 'reading' && view === 'siddur' && !variant ? (
            <SiddurNow />
          ) : slug === 'reading' ? (
            <ReadingPage key={route} chapter={view === 'day' ? undefined : view || undefined} day={view === 'day' || view === 'week' ? variant : undefined} />
          ) : slug === 'pics' && !view ? (
            <PicWordsPage />
          ) : (slug === 'english' || slug === 'russian' || slug === 'german') && !view ? (
            <EnglishCoursePage key={slug} target={slug === 'russian' ? 'ru' : slug === 'german' ? 'de' : 'en'} />
          ) : slug === 'torah-words' ? (
            <TorahWordsPage key={route} parsha={view || undefined} />
          ) : slug === 'dreidel' ? (
            <DreidelPage code={view === 'host' ? variant : view} host={view === 'host'} />
          ) : slug === 'duel' ? (
            <DuelPage key={route} view={view || undefined} variant={variant || undefined} />
          ) : slug === 'memo-duel' ? (
            <MemoDuelPage key={route} view={view || undefined} a={variant || undefined} b={route.split('/')[3] || undefined} />
          ) : slug === 'race' ? (
            <RacePage key={route} view={view || undefined} how={variant || undefined} />
          ) : slug === 'count' ? (
            <CountPage key={route} view={view || undefined} a={variant || undefined} />
          ) : (slug === 'chain' || slug === 'chain-duel') && !view ? (
            <ChainDuelPage key="chain-home" />
          ) : slug === 'chain-duel' ? (
            <ChainDuelPage key={route} view={view || undefined} a={variant || undefined} b={route.split('/')[3] || undefined} />
          ) : slug === 'quiz' ? (
            <QuizPage key={route} view={view || undefined} a={variant || undefined} b={route.split('/')[3] || undefined} />
          ) : slug === 'nigun' && (NIGUN_PUBLIC || isAdmin()) ? (
            <NigunPage key={route} id={view || undefined} />
          ) : slug === 'zip' && !view ? (
            <ZipPage />
          ) : slug === 'patches' && !view ? (
            <PatchesPage />
          ) : slug === 'groups' && !view ? (
            <GroupsPage />
          ) : slug === 'book-groups' && !view ? (
            <BookGroupsPage />
          ) : slug === 'tribe-groups' && !view ? (
            <TribeGroupsPage />
          ) : slug === 'word-day' && !view ? (
            <WordDayPage />
          ) : slug === 'ladder' && !view ? (
            <LadderPage />
          ) : slug === 'melt' ? (
            <MeltPage key={route} id={view || undefined} n={variant} />
          ) : slug === 'chochma' && chochmaShown() ? (
            <ChochmaPage key={route} view={view || undefined} variant={variant || undefined} />
          ) : slug === 'books' && view === 'quartets' ? (
            <LibraryQuartets />
          ) : slug === 'books' ? (
            <LibraryPage key={route} view={view || undefined} />
          ) : slug === 'moshe' && !variant ? (
            <MoshePage key={route} view={view || undefined} />
          ) : slug === 'chain' ? (
            <ChainPage key={route} id={view || undefined} part={variant} />
          ) : slug === 'my' && !variant ? (
            <MySetPage key={view ?? ''} ids={view || undefined} />
          ) : slug === 'games' && !view ? (
            <GamesPage />
          ) : slug === 'calc' && !view ? (
            <CalcPage />
          ) : slug === 'coins' && !view ? (
            <CoinsPage />
          ) : slug === 'kabbalah' && !view ? (
            <KabbalahPage />
          ) : slug === 'clock' && (!view || view === 'calendar') && !variant ? (
            <ClockPage calendar={view === 'calendar'} />
          ) : slug === 'my-home' ? (
            <JewishHomePage />
          ) : slug === 'koelet' ? (
            <KoeletPage />
          ) : slug === 'print' && !view ? (
            <PrintArchivePage />
          ) : slug === 'shabbat-table' ? (
            <ShabbatTable key={route} parsha={view || undefined} />
          ) : slug === 'digest' && (!view || /^\d{4}-\d{2}-\d{2}$/.test(view)) ? (
            <WeekDigest key={route} week={view || undefined} />
          ) : slug === 'academy' ? (
            <AcademyPage key={route} id={view || undefined} variant={variant || undefined} sample={location.hash.includes('?sample')} />
          ) : (slug === 'neviim' || slug === 'ketuvim') && (view === 'quiz' || variant === 'quiz') ? (
            <TanakhQuizPage key={route} section={slug} date={/^\d{4}-\d{2}-\d{2}$/.test(view ?? '') ? view : undefined} />
          ) : slug === 'neviim' || slug === 'ketuvim' ? (
            <TanakhPage key={`${slug}/${view}`} section={slug} date={/^\d{4}-\d{2}-\d{2}$/.test(view ?? '') ? view : undefined} />
          ) : slug === 'turim' && !view ? (
            <TurimToday />
          ) : slug === 'sichot' && !view ? (
            <TurimToday series="rebbe" />
          ) : slug === 'rebbe' && view in PARSHIOT ? (
            <RebbePage parsha={view as ParshaId} />
          ) : !slug ? (
            <Catalog key={pulled} />
          ) : !lesson ? (
            // a mistyped or outdated link (and #/math/<unknown>): say so, not the home page
            <NotFound />
          ) : view === 'day' && hasDaily(lesson) && (!variant || (Number(variant) >= 1 && Number(variant) <= TURIM_DAYS)) ? (
            <TurimDailyPage key={route} lesson={lesson} n={Number(variant) || turimDayIn(lesson)} />
          ) : view === 'print' && variant === 'memo' && lesson.memo ? (
            <PrintMemo key={lesson.slug} lesson={lesson} memo={lesson.memo} />
          ) : cardsOnly(lesson) && (view === 'print' ? variant !== 'memo' : view !== 'cards' && view !== 'read') ? (
            // a lesson with only cards so far: its page and its printout are the cards
            view === 'print' ? (
              <PrintCards key={lesson.slug} lesson={lesson} cards={lesson.cards!} />
            ) : (
              <CardsPage key={lesson.slug} lesson={lesson} cards={lesson.cards!} />
            )
          ) : view === 'print' && variant === 'cards' && lesson.cards ? (
            <PrintCards key={lesson.slug} lesson={lesson} cards={lesson.cards} />
          ) : view === 'cards' && lesson.cards ? (
            <CardsPage key={lesson.slug} lesson={lesson} cards={lesson.cards} />
          ) : view === 'memo' && lesson.memo ? (
            <MemoPage key={lesson.slug} lesson={lesson} memo={lesson.memo} at={Number(variant) || undefined} />
          ) : view === 'read' && lesson.kind === 'sicha' ? (
            <CardsReadPage
              key={lesson.slug}
              lesson={lesson}
              cards={lesson.cards}
              mode={!lesson.cards ? ('talk' as const) : variant === 'poem' ? ('poem' as const) : variant === 'cards' || !lesson.riddles.length ? ('read' as const) : ('talk' as const)}
            />
          ) : view === 'read' && lesson.kind !== 'sicha' ? (
            <ReadPage key={lesson.slug} lesson={lesson} at={Number(variant) || undefined} />
          ) : view === 'print' ? (
            <PrintLesson key={lesson.slug} lesson={lesson} />
          ) : (
            <LessonPage key={lesson.slug} lesson={lesson} at={view === 'r' ? Number(variant) || undefined : undefined} />
          )}
        </Suspense>
      </PageBoundary>
      <Panels />
      <TermPopover />
      {/* «Тайна Коэлета» has its own guide (the Keeper) and buttons at the bottom of the game */}
      {/* the game pages: the floating buttons covered the players' coins (owner, 06.12.2026) */}
      {/* on a phone the ✦ lives in the bottom bar (owner, 07.12.2026: «убери кнопку ИИ с экрана, поставь в нижнее меню»); the chat itself is here */}
      {slug !== 'koelet' && !gated && <Assistant fab={AI_SHOWN && slug !== 'quiz' && slug !== 'dreidel' && slug !== 'duel' && slug !== 'chain-duel' && slug !== 'memo-duel' && slug !== 'count' && slug !== 'race' && slug !== 'cheder'} />}
      {slug !== 'koelet' && slug !== 'quiz' && slug !== 'dreidel' && slug !== 'duel' && slug !== 'chain-duel' && slug !== 'memo-duel' && slug !== 'count' && slug !== 'race' && slug !== 'cheder' && <DonateFab label={t('footer.donate')} />}
      <CoinToast />
      <AlarmRinger />
      {/* «Хохма плиа»: на странице игры, открытой из занятия, — дорога обратно */}
      {chochmaShown() && <ChochmaReturn route={route} />}
      {/* the app installed on the old address (niflaot.mychitas.app): once, how to install it again */}
      <MovedApp off={view === 'print' || slug === 'admin'} />
      {/* «Итоги месяца»: once, in the first days of a month, for the one that ended */}
      {notice && !gated && view !== 'print' && slug !== 'admin' && !(slug === 'academy' && view === 'report') && (
        <Suspense fallback={null}>
          <MonthNotice month={notice} />
        </Suspense>
      )}
      {/* «Завтра / сегодня — пост»: once the day before (from noon) and once on the fast day */}
      {fastNotice && !gated && view !== 'print' && slug !== 'admin' && (
        <Suspense fallback={null}>
          <FastNotice {...fastNotice} />
        </Suspense>
      )}
      {/* «Серия сохранена»: the day after a missed day that a freeze covered; one window at a time; not over a game */}
      <FreezeNotice off={isReader() || !!notice || !!fastNotice || gated || mode === null || view === 'print' || ['admin', 'mode', 'quiz', 'duel', 'chain-duel', 'memo-duel', 'count', 'race', 'dreidel', 'koelet', 'cheder'].includes(slug ?? '')} />
      {/* the tour after the onboarding: only on the home page, once the mode is chosen */}
      <Tour home={!slug && mode !== null && !gated} />
      {!gated && <SectionBar />}
      <TabBar slug={slug} view={view} ai={slug !== 'koelet' && !gated} />
      {isAdmin() && slug !== 'admin' && view !== 'print' && (
        <a className="admin-fab" href={lesson ? `#/admin/${lesson.slug}` : '#/admin'} title="Редактор текстов" aria-label="Править">
          ✎ <span className="af-t">Править</span>
        </a>
      )}
    </UIContext.Provider>
  );
}
