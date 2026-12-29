import '@fontsource/literata/400.css';
import '@fontsource/literata/400-italic.css';
import '@fontsource/literata/700.css';
import { useEffect, useState } from 'react';
import { useI18n, uiLang } from '../i18n';
import { TopBar } from './TopBar';
import { Colophon } from './Colophon';
import { Icon } from './ui';
import { AddCourse } from './AddCourse';
import { ChainInvite, ParshaChainInvite } from './ChainInvite';
import { ListenBar } from './ListenBar';
import { StoryQuiz } from './StoryQuiz';
import { partStart, storyKey, storyNarration, storySlug } from '../core/storyNarration';
import { civilDate, jewishDate } from '../core/hebrewDate';
import { localToday } from '../core/tanakh';
import { ASSISTANT_URL, setOtherPage } from '../core/assistant';
import { allStories, isRead, isStory, isTorahStory, loadStory, loadStoryAlts, nextStory, rowOf, stepDay, torahOn, storyArt, storyLang, storyDay, storyNow, storyPath, storyOn, useStories, useStoriesDone, type StoriesIndex, type Story, type StoryBook, type StoryMeta } from '../core/stories';
import { hasBook, lessonLabel, lessonVerse, storyLessons, storyPlace, storyPsalms } from '../core/storyLessons';
import { CYCLE, readingPlan } from '../core/tanakh';
import { useCourses } from '../core/courses';
import { useHebrewOnlyOk } from '../core/hebrewOnly';
import { LESSON_GROUPS } from '../lessons';
import { useMode } from '../core/mode';
import { useDoneStore } from '../core/tanakhDone';
import { isDone } from '../core/academy';
import { quizReady } from '../core/quiz';
import './storiesPage.css';

const shortDate = (iso: string, locale: string) =>
  new Intl.DateTimeFormat(uiLang(locale), { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${iso}T12:00:00Z`));
const weekdayName = (iso: string, locale: string) => {
  const w = new Intl.DateTimeFormat(uiLang(locale), { weekday: 'long', timeZone: 'UTC' }).format(new Date(`${iso}T12:00:00Z`));
  return w.charAt(0).toUpperCase() + w.slice(1);
};

/**
 * «Рассказ дня» — как отрывок дня Пророков и Писаний: полоса дат ‹ › по учебным дням и рассказ этого дня с одной кнопкой;
 * под ним — «в своём темпе»: следующий непрочитанный. Над ним — рассказ Торы на этот день, по недельной главе (владелец, 29.12.2026).
 */
function DayStory({ x }: { x: StoriesIndex }) {
  const { t, locale } = useI18n();
  const [done] = useStoriesDone();
  const all = allStories(x);
  const today = localToday();
  const now = storyDay(today);
  const [day, setDay] = useState(now);
  const s = storyOn(all, day)!;
  const torah = torahOn(x, day);
  const prev = stepDay(day, -1);
  const next = stepDay(day, 1)!;
  const own = nextStory(all, done);
  const read = all.filter((m) => isRead(done, m.n)).length;
  const Acts = ({ m }: { m: StoryMeta }) => (
    <div className="sto-acts">
      <a className="btn" href={`#/stories/${m.n}`}>
        {isRead(done, m.n) ? `✓ ${t('stories.again')}` : t(m === torah ? 'stories.start' : 'stories.readDay')}
      </a>
      {ASSISTANT_URL && (
        <a className="btn ghost" href={`#/stories/${m.n}/listen`} aria-label={`${t('stories.listen')}: ${m.t}`}>
          🎧 {t('stories.hear')}
        </a>
      )}
    </div>
  );
  const step = (to: string | null, dir: 'prev' | 'next') =>
    to ? (
      <button type="button" className={`tk-step ${dir}`} onClick={() => setDay(to)} aria-label={`${t(dir === 'prev' ? 'tanakh.prevDay' : 'tanakh.nextDay')}: ${civilDate(to, locale)}`}>
        <Icon name="chevron" size={20} />
        <small>{shortDate(to, locale)}</small>
      </button>
    ) : (
      <span className={`tk-step ${dir}`} aria-hidden="true" />
    );
  return (
    <>
      <nav className="tk-dates no-print" aria-label={t('stories.dayTitle')}>
        {step(prev, 'prev')}
        <div className="tk-date">
          <b>{day === today ? t('tanakh.today') : weekdayName(day, locale)}</b>
          <span>{civilDate(day, locale)}</span>
          <span className="he" lang="he">
            {jewishDate(day)}
          </span>
          {day !== now && (
            <button type="button" className="sto-today" onClick={() => setDay(now)}>
              {t('stories.toToday')}
            </button>
          )}
        </div>
        {step(next, 'next')}
      </nav>
      {torah && (
        <section className="sto-next" aria-labelledby="sto-torah">
          <img className="sto-art" src={storyArt(torah.n)} alt="" width={800} height={450} />
          <p className="sto-k">
            {t(day === today ? 'stories.torahToday' : 'stories.torahDay')} · {x.books.find((b) => b.stories.includes(torah))?.title} · {t('stories.min', { n: torah.m })}
          </p>
          <h2 id="sto-torah">{torah.t}</h2>
          <Acts m={torah} />
        </section>
      )}
      <section className="sto-next" aria-labelledby="sto-next">
        <img className="sto-art" src={storyArt(s.n)} alt="" width={800} height={450} />
        <p className="sto-k">
          {t('stories.dayTitle')} · {x.books.find((b) => b.stories.includes(s))?.title} · {t('stories.min', { n: s.m })}
        </p>
        <h2 id="sto-next">{s.t}</h2>
        <Acts m={s} />
        {own && own !== s && (
          <a className="sto-own" href={`#/stories/${own.n}`}>
            {t(read ? 'stories.own' : 'stories.ownStart')} <b>{own.t}</b> →
          </a>
        )}
        <div className="sto-bar" role="img" aria-label={t('stories.stat', { n: read, total: all.length })}>
          <i style={{ width: `${(100 * read) / all.length}%` }} />
        </div>
        <p className="sto-stat" aria-hidden="true">
          {read === all.length ? t('stories.allRead') : t('stories.stat', { n: read, total: all.length })}
        </p>
      </section>
    </>
  );
}

/**
 * `#/stories` — «Рассказы Танаха»: пересказы Торы, Пророков и Писаний (src/core/stories.ts). Сверху — рассказ дня; ниже книги
 * строками, рассказы книги — под ▾ (раскрыта та, где рассказ дня).
 */
function StoriesList({ x }: { x: StoriesIndex }) {
  const { t, locale } = useI18n();
  const [done] = useStoriesDone();
  const all = allStories(x);
  const now = storyOn(all, storyDay(localToday()));
  const torah = torahOn(x, localToday());
  const Book = ({ b }: { b: StoryBook }) => {
    const n = b.stories.filter((s) => isRead(done, s.n)).length;
    return (
      <details className="sto-book" open={b.stories.includes(torah ?? now!)}>
        <summary>
          <b>{b.title}</b>
          <small>{n === b.stories.length ? t('stories.bookDone') : t('stories.bookN', { n, total: b.stories.length })}</small>
        </summary>
        <ol>
          {b.stories.map((s) => (
            <li key={s.n}>
              <a href={`#/stories/${s.n}`}>
                <span className="sto-th">
                  <img src={storyArt(s.n)} alt="" width={80} height={45} loading="lazy" />
                  <span className={`sto-n${isRead(done, s.n) ? ' done' : ''}`}>{isRead(done, s.n) ? <Icon name="check" size={14} /> : (b.section === 'torah' ? b.stories : all).indexOf(s) + 1}</span>
                </span>
                <span className="sto-t">
                  {s.t}
                  <span className="sto-where">{storyPlace(s, storyLang(locale))}</span>
                  {isRead(done, s.n) && <span className="sr-only"> · {t('stories.read')}</span>}
                </span>
                <small>{t('stories.min', { n: s.m })}</small>
              </a>
            </li>
          ))}
        </ol>
      </details>
    );
  };
  return (
    <>
      <DayStory x={x} />
      {(['torah', 'neviim', 'ketuvim'] as const).map((s) => (
        <section key={s} className="sto-sec" aria-labelledby={`sto-${s}`}>
          <h2 id={`sto-${s}`}>{t(s === 'torah' ? 'stories.torah' : `tanakh.${s}`)}</h2>
          {x.books.filter((b) => b.section === s).map((b) => (
            <Book key={b.title} b={b} />
          ))}
        </section>
      ))}
    </>
  );
}

/** Уроки недельной главы — к рассказу Торы */
function ParshaLessons({ parsha }: { parsha: string }) {
  const { t, pick } = useI18n();
  const g = LESSON_GROUPS.find((q) => q.id === parsha);
  const lessons = g ? [...g.lessons, ...g.rebbe] : [];
  if (!lessons.length) return null;
  return (
    <section className="sto-less no-print">
      <h2>{t('stories.parshaLessons')}</h2>
      {lessons.map((l) => (
        <a key={l.slug} className="sto-less-a" href={`#/${l.slug}`}>
          {pick(l.texts).value.title} →
        </a>
      ))}
    </section>
  );
}

/** Уроки Танаха к рассказу: готовые отрывки дня о том же месте; к Теґилим, Мишлей и Коґелет — ещё чтец, «Тающий стих» и квест. */
function StoryLessons({ m }: { m: StoryMeta }) {
  const { t, locale, ui } = useI18n();
  const plan = readingPlan(useCourses(useMode()));
  const done = useDoneStore();
  const lessons = storyLessons(m, CYCLE, quizReady);
  const psalms = storyPsalms(m);
  const melt = hasBook(m, 'proverbs');
  const koelet = hasBook(m, 'ecclesiastes');
  if (!lessons.length && !psalms.length && !melt && !koelet) return null;
  const lang = ui === 'he' ? 'he' : storyLang(locale);
  return (
    <section className="sto-less no-print">
      {lessons.length > 0 && (
        <details open={lessons.length <= 7}>
          <summary>
            <b>{t('stories.lessons')}</b>
            <small>{lessons.length}</small>
          </summary>
          <p>{t('stories.lessonsP')}</p>
          <ol>
            {lessons.map((l) => {
              const was = !plan.annual && isDone(done, l.date, l.section);
              const name = lessonLabel(l, lang);
              return (
                <li key={l.section + l.date}>
                  <a href={plan.annual ? `#/verse/${lessonVerse(l)}` : `#/${l.section}/${l.date}`}>
                    {was && <Icon name="check" size={18} />}
                    {name}
                    {was && <span className="sr-only"> · {t('stories.read')}</span>}
                  </a>
                  <a className="sto-less-q" href={`#/${l.section}/${l.date}/quiz`} aria-label={`${t('stories.lessonQuiz')}: ${name}`}>
                    {t('stories.lessonQuiz')}
                  </a>
                </li>
              );
            })}
          </ol>
        </details>
      )}
      {psalms.length > 0 && (
        <details open={psalms.length <= 9}>
          <summary>
            <b>{t('stories.psalms')}</b>
            <small>{psalms.length}</small>
          </summary>
          <p className="sto-psalms">
            {psalms.map((n) => (
              <a key={n} href={`#/reading/${n}`} aria-label={t('reading.docChapter', { n })}>
                {n}
              </a>
            ))}
          </p>
        </details>
      )}
      {melt && (
        <a className="sto-less-a" href="#/melt">
          {t('stories.melt')} →
        </a>
      )}
      {koelet && (
        <a className="sto-less-a" href="#/koelet">
          {t('stories.koelet')} →
        </a>
      )}
    </section>
  );
}

/** Маленький орнамент: гранат между двумя веточками */
const Ornament = () => (
  <svg className="sto-orn" viewBox="0 0 200 28" aria-hidden="true">
    <path d="M4 14h62M134 14h62" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M66 14q8-9 16-3-6 8-16 3zM134 14q-8-9-16-3 6 8 16 3z" fill="currentColor" opacity=".55" />
    <circle cx="100" cy="16" r="9" fill="currentColor" />
    <path d="M95 8l-1.5-6 4 3 2.5-4 2.5 4 4-3L105 8z" fill="currentColor" />
    <g className="sto-seeds"><circle cx="97" cy="15" r="1.4" /><circle cx="103" cy="15" r="1.4" /><circle cx="100" cy="19.5" r="1.4" /></g>
  </svg>
);

/**
 * `#/stories/<n>[/<страница>]` — рассказ книжкой, а не одним длинным листом (владелец, 28.12.2026: «должен быть френдли для
 * ребёнка… содержание… немножко орнаментов»): 0 — обложка (вступление и «Содержание»), 1…N — по главе на странице, последняя —
 * «Чему учит», «Подумайте», «Я прочитал(а)» и следующий рассказ. Все страницы стоят в документе (`hidden`): голос находит своё
 * место и сам перелистывает, печать выводит весь рассказ. `whole` (`/all`, страница `/stories/<n>/`) — всё подряд, без страниц:
 * на ней браузер предлагает режим чтения (владелец, 29.12.2026). `listen` — голос начинает сразу («Слушать» у рассказа дня).
 */
function StoryView({ n, x, page, whole, listen }: { n: number; x: StoriesIndex; page: number; whole?: boolean; listen?: boolean }) {
  const { t, locale, ui } = useI18n();
  const lang = storyLang(locale);
  const [s, setS] = useState<Story | null | undefined>(() => storyNow(n, lang));
  const [done, mark] = useStoriesDone();
  const [alt, setAlt] = useState('');
  const heOk = useHebrewOnlyOk();
  const all = rowOf(x, n);
  const k = all.findIndex((m) => m.n === n);
  const meta = all[k];
  const book = x.books.find((b) => b.stories.includes(meta));
  useEffect(() => {
    let live = true;
    const load = () => loadStory(n, lang).then((v) => live && setS((old) => v ?? old ?? null));
    load();
    addEventListener('online', load);
    return () => {
      live = false;
      removeEventListener('online', load);
    };
  }, [n, lang]);
  useEffect(() => {
    let live = true;
    loadStoryAlts().then((a) => live && setAlt(a?.[n]?.[lang] ?? ''));
    return () => {
      live = false;
    };
  }, [n, lang]);
  useEffect(() => {
    document.title = `${meta.t} · ${t('stories.title')} · ${t('app.title')}`;
  }, [meta, t]);
  useEffect(() => {
    if (!s) return;
    setOtherPage({
      kind: 'hemshech',
      context: () => `Page: a story for children and families, retelling the Tanakh (${s.src}), in ${{ ru: 'Russian', de: 'German', en: 'English', uk: 'Ukrainian' }[lang]} — "${s.title}".\n\n${s.parts.map((p) => `${p.h}\n${p.p.map((q) => (typeof q === 'string' ? q : q.q)).join('\n')}`).join('\n\n')}`,
    });
    return () => setOtherPage(null);
  }, [s]);
  const back = (
    <a className="sto-back no-print" href="#/stories">
      ← {t('stories.all')}
    </a>
  );
  if (!s)
    return (
      <article className="sto-one" lang={lang}>
        {back}
        <h1>{meta.t}</h1>
        <p className="tk-note">{t(s === undefined ? 'tanakh.loading' : 'stories.fail')}</p>
      </article>
    );
  const on = isRead(done, n);
  const first = meta.r[0];
  // сам отрывок: Пророки и Писания — страница стиха; Тора — Хумаш главы (только иврит — не тем, кто ещё не читает)
  const source = !isTorahStory(n) ? `#/verse/${first[0]}-${first[1]}-${first[2]}` : heOk ? `#/reading/chumash/${book?.parsha}/all` : null;
  const count = isTorahStory(n) ? book!.stories : all;
  const last = s.parts.length + 1;
  const at = Math.min(page, last);
  const end = partStart(s, s.parts.length);
  const ask = end + 1 + s.lesson.split('\n').length;
  const to = (i: number) => `#/stories/${n}${i ? `/${i}` : ''}`;
  const name = (i: number) => (i === last ? t('stories.lesson') : s.parts[i - 1].h || t('stories.opening'));
  /** страница, на которой стоит звучащий абзац */
  const pageOf = (key: string) => {
    const i = Number(key.split('|')[1]);
    if (i === 0) return 0;
    if (i >= end) return last;
    let q = 1;
    while (q < s.parts.length && i >= partStart(s, q)) q++;
    return q;
  };
  const turn = (key: string) => {
    const q = pageOf(key);
    if (!whole && q !== at) location.replace(to(q));
  };
  const other = (m: StoryMeta | undefined, dir: 'prev' | 'next') =>
    m ? (
      <a className={dir} href={`#/stories/${m.n}`}>
        <small>{dir === 'prev' ? `← ${t('stories.prev')}` : `${t('stories.next')} →`}</small>
        <b>{m.t}</b>
      </a>
    ) : (
      <span />
    );
  const foot = (i: number) => (
    <nav className="sto-turn no-print" aria-label={t('stories.contents')}>
      <a className="btn ghost" href={to(i - 1)}>
        ← {t(i === 1 ? 'stories.contents' : 'stories.back')}
      </a>
      {i < last && (
        <a className="btn" href={to(i + 1)}>
          {t('stories.on')} →
        </a>
      )}
    </nav>
  );
  return (
    <article className={whole ? 'sto-one whole' : 'sto-one'} lang={lang}>
      {back}
      {!whole && at > 0 && (
        <header className="sto-run no-print">
          <a href={to(0)}>{meta.t}</a>
          <ol aria-label={t('stories.contents')}>
            {Array.from({ length: last }, (_, i) => (
              <li key={i}>
                <a href={to(i + 1)} className={i + 1 < at ? 'was' : undefined} aria-current={i + 1 === at ? 'page' : undefined} title={name(i + 1)} aria-label={name(i + 1)}>
                  {i + 1 === last ? '✦' : i + 1}
                </a>
              </li>
            ))}
          </ol>
        </header>
      )}
      {/* голос читает весь рассказ, звучащее слово светится, страницы перелистываются сами (src/core/storyNarration.ts) */}
      <div className="sto-voice">
        <ListenBar key={lang} slug={storySlug(n)} lang={lang} title={s.title} load={() => storyNarration(s, lang)} btn="stories.listen" doneKey="stories.listened" follow auto={listen} onRead={turn} from={!whole && at ? storyKey(at === last ? end : partStart(s, at - 1)) : undefined} />
      </div>
      <div className="sto-page sto-cover" hidden={!whole && at !== 0}>
        <p className="sto-k">
          {book?.title} · {t('stories.nOf', { n: count.indexOf(meta) + 1, total: count.length })} · {t('stories.min', { n: meta.m })}
        </p>
        <img className="sto-art" src={storyArt(n)} alt={alt} width={800} height={450} />
        <h1>{meta.t}</h1>
        {/* какой отрывок Невиим или Ктувим рассказан, и ссылка на сам текст Танаха у нас на сайте */}
        <p className="sto-place">
          {t('stories.tells')}: <bdi>{storyPlace(meta, lang)}</bdi>
        </p>
        {source && (
          <a className="btn ghost sto-tanakh no-print" href={source}>
            <Icon name="book" size={18} /> {t('stories.open')} →
          </a>
        )}
        <p className="sto-intro" data-read={storyKey(0)}>
          {s.intro}
        </p>
        {whole ? (
          <a className="sto-own no-print" href={to(0)}>
            {t('stories.byParts')} →
          </a>
        ) : (
          <>
            <a className="btn no-print" href={to(1)}>
              {t('stories.start')} →
            </a>
            {/* настоящий переход на страницу, а не #…: режим чтения браузер ищет, когда страница загружается */}
            <a className="sto-whole no-print" href={`${storyPath(n, lang)}?lang=${ui}`}>
              <b>{t('stories.whole')} →</b>
              <small>{t('stories.wholeP')}</small>
            </a>
          </>
        )}
        <nav hidden={whole} className="sto-toc no-print" aria-labelledby="sto-toc">
          <h2 id="sto-toc">{t('stories.contents')}</h2>
          <ol>
            {Array.from({ length: last }, (_, i) => (
              <li key={i}>
                <a href={to(i + 1)}>
                  <span aria-hidden="true">{i + 1 === last ? '✦' : i + 1}</span>
                  {name(i + 1)}
                </a>
              </li>
            ))}
          </ol>
          {storyLessons(meta, CYCLE, quizReady).length > 0 && (
            <a className="sto-less-a" href={to(last)}>
              {t('stories.lessons')} →
            </a>
          )}
        </nav>
      </div>
      {s.parts.map((p, i) => (
        <section key={i} className="sto-page sto-ch" hidden={!whole && at !== i + 1}>
          <p className="sto-num" aria-hidden="true">
            {i + 1}
          </p>
          {p.h && <h2 data-read={storyKey(partStart(s, i))}>{p.h}</h2>}
          <Ornament />
          {p.p.map((q, j) => (
            <p key={j} className={typeof q === 'string' ? undefined : 'sto-q'} data-read={storyKey(partStart(s, i) + (p.h ? 1 : 0) + j)}>
              {typeof q === 'string' ? q : q.q}
            </p>
          ))}
          {!whole && foot(i + 1)}
        </section>
      ))}
      <div className="sto-page sto-end" hidden={!whole && at !== last}>
        <section className="sto-lesson">
          <h2 data-read={storyKey(end)}>{t('stories.lesson')}</h2>
          <Ornament />
          {s.lesson.split('\n').map((p, i) => (
            <p key={i} data-read={storyKey(end + 1 + i)}>
              {p}
            </p>
          ))}
        </section>
        <section className="sto-think">
          <h2 data-read={storyKey(ask)}>{t('stories.think')}</h2>
          <p data-read={storyKey(ask + 1)}>{s.question}</p>
        </section>
        <StoryQuiz n={n} x={x} lang={lang} />
        <div className={`tk-done no-print${on ? ' on' : ''}`}>
          <label>
            <input type="checkbox" checked={on} onChange={(e) => mark(n, e.target.checked)} />
            <span>{t('stories.done')}</span>
          </label>
        </div>
        {book?.parsha ? (
          <>
            <ParshaLessons parsha={book.parsha} />
            <ParshaChainInvite parsha={book.parsha} />
          </>
        ) : (
          <>
            <StoryLessons m={meta} />
            <ChainInvite refs={meta.r.map((r) => ({ b: r[0], from: r[1], to: r[3] }))} />
          </>
        )}
        <p className="sto-src">
          {t('stories.src', { src: s.src })}{' '}
          {source && (
            <a className="no-print" href={source}>
              {t('stories.open')} →
            </a>
          )}
        </p>
        <nav className="tk-pager no-print" aria-label={t('stories.title')}>
          {other(all[k - 1], 'prev')}
          {other(all[k + 1], 'next')}
        </nav>
      </div>
    </article>
  );
}

export function StoriesPage({ n, page = 0, whole, listen }: { n?: number; page?: number; whole?: boolean; listen?: boolean }) {
  const { t, locale } = useI18n();
  const x = useStories(locale);
  useEffect(() => {
    if (!n) document.title = `${t('stories.title')} · ${t('app.title')}`;
  }, [n, t]);
  const one = n && x ? isStory(n) && rowOf(x, n).some((s) => s.n === n) : false;
  return (
    <>
      <TopBar title={t('stories.title')} />
      <main className="wrap sto">
        {!one && (
          <header className="tk-head">
            <h1>
              {t('stories.title')}{' '}
              <span className="he" lang="he">
                סִפּוּרֵי תַּנַ״ךְ
              </span>
            </h1>
            <p className="sto-lead">{t('stories.lead')}</p>
            <AddCourse course="stories" />
          </header>
        )}
        {x === undefined ? <p className="tk-note">{t('tanakh.loading')}</p> : x === null ? <p className="tk-note">{t('stories.fail')}</p> : one ? <StoryView key={n} n={n!} x={x} page={page} whole={whole} listen={listen} /> : <StoriesList x={x} />}
      </main>
      <Colophon />
    </>
  );
}
