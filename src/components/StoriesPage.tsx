import { useEffect, useState } from 'react';
import { useI18n, uiLang } from '../i18n';
import { TopBar } from './TopBar';
import { Colophon } from './Colophon';
import { Icon } from './ui';
import { AddCourse } from './AddCourse';
import { ListenBar } from './ListenBar';
import { partStart, storyKey, storyNarration, storySlug } from '../core/storyNarration';
import { civilDate, jewishDate } from '../core/hebrewDate';
import { localToday } from '../core/tanakh';
import { setOtherPage } from '../core/assistant';
import { STORIES_START, allStories, isRead, loadStory, nextStory, stepDay, storiesIn, storyLang, storyDay, storyOn, useStories, useStoriesDone, type StoriesIndex, type Story, type StoryBook, type StoryMeta } from '../core/stories';
import './storiesPage.css';

/** «Рассказы пока только по-русски и по-немецки» — на английском и ивритском сайте (показаны русские) */
function RuOnly() {
  const { t, locale } = useI18n();
  return storiesIn(locale) ? null : <p className="tk-note">{t('stories.ruOnly')}</p>;
}

const shortDate = (iso: string, locale: string) =>
  new Intl.DateTimeFormat(uiLang(locale), { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${iso}T12:00:00Z`));
const weekdayName = (iso: string, locale: string) => {
  const w = new Intl.DateTimeFormat(uiLang(locale), { weekday: 'long', timeZone: 'UTC' }).format(new Date(`${iso}T12:00:00Z`));
  return w.charAt(0).toUpperCase() + w.slice(1);
};

/**
 * «Рассказ дня» — как отрывок дня Пророков и Писаний: полоса дат ‹ › по учебным дням и рассказ этого дня с одной кнопкой;
 * под ним — «в своём темпе»: следующий непрочитанный.
 */
function DayStory({ x }: { x: StoriesIndex }) {
  const { t, locale } = useI18n();
  const [done] = useStoriesDone();
  const all = allStories(x);
  const today = localToday();
  const now = storyDay(today);
  const [day, setDay] = useState(now);
  const s = storyOn(all, day)!;
  const prev = stepDay(day, -1);
  const next = stepDay(day, 1)!;
  const own = nextStory(all, done);
  const read = all.filter((m) => isRead(done, m.n)).length;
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
          <b>{day === today ? t('tanakh.today') : day === STORIES_START && today < STORIES_START ? t('stories.begins') : weekdayName(day, locale)}</b>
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
      <section className="sto-next" aria-labelledby="sto-next">
        <p className="sto-k">
          {t('stories.dayTitle')} · {x.books.find((b) => b.stories.includes(s))?.title} · {t('stories.min', { n: s.m })}
        </p>
        <h2 id="sto-next">{s.t}</h2>
        <a className="btn" href={`#/stories/${s.n}`}>
          {isRead(done, s.n) ? `✓ ${t('stories.again')}` : t('stories.readDay')}
        </a>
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
 * `#/stories` — «Рассказы Танаха»: пересказы Пророков и Писаний (src/core/stories.ts). Сверху — рассказ дня; ниже книги
 * строками, рассказы книги — под ▾ (раскрыта та, где рассказ дня).
 */
function StoriesList({ x }: { x: StoriesIndex }) {
  const { t } = useI18n();
  const [done] = useStoriesDone();
  const all = allStories(x);
  const now = storyOn(all, storyDay(localToday()));
  const book = x.books.find((b) => b.stories.includes(now!));
  const Book = ({ b }: { b: StoryBook }) => {
    const n = b.stories.filter((s) => isRead(done, s.n)).length;
    return (
      <details className="sto-book" open={b === book}>
        <summary>
          <b>{b.title}</b>
          <small>{n === b.stories.length ? t('stories.bookDone') : t('stories.bookN', { n, total: b.stories.length })}</small>
        </summary>
        <ol>
          {b.stories.map((s) => (
            <li key={s.n}>
              <a href={`#/stories/${s.n}`}>
                <span className={`sto-n${isRead(done, s.n) ? ' done' : ''}`}>{isRead(done, s.n) ? <Icon name="check" size={16} /> : all.indexOf(s) + 1}</span>
                <span className="sto-t">
                  {s.t}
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
      {(['neviim', 'ketuvim'] as const).map((s) => (
        <section key={s} className="sto-sec" aria-labelledby={`sto-${s}`}>
          <h2 id={`sto-${s}`}>{t(`tanakh.${s}`)}</h2>
          {x.books.filter((b) => b.section === s).map((b) => (
            <Book key={b.title} b={b} />
          ))}
        </section>
      ))}
    </>
  );
}

/** `#/stories/<n>` — рассказ: текст, «Чему учит», «Подумайте», «Я прочитал(а)», само место в Танахе, следующий рассказ. */
function StoryView({ n, x }: { n: number; x: StoriesIndex }) {
  const { t, locale } = useI18n();
  const lang = storyLang(locale);
  const [s, setS] = useState<Story | null | undefined>(undefined);
  const [done, mark] = useStoriesDone();
  const all = allStories(x);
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
    document.title = `${meta.t} · ${t('stories.title')} · ${t('app.title')}`;
  }, [meta, t]);
  useEffect(() => {
    if (!s) return;
    setOtherPage({
      kind: 'hemshech',
      context: () => `Page: a story for children and families, retelling the Tanakh (${s.src}), in ${lang === 'de' ? 'German' : 'Russian'} — "${s.title}".\n\n${s.parts.map((p) => `${p.h}\n${p.p.map((q) => (typeof q === 'string' ? q : q.q)).join('\n')}`).join('\n\n')}`,
    });
    return () => setOtherPage(null);
  }, [s]);
  const on = isRead(done, n);
  const end = s ? partStart(s, s.parts.length) : 0;
  const ask = s ? end + 1 + s.lesson.split('\n').length : 0;
  const first = meta.r[0];
  const step = (m: StoryMeta | undefined, dir: 'prev' | 'next') =>
    m ? (
      <a className={dir} href={`#/stories/${m.n}`}>
        <small>{dir === 'prev' ? `← ${t('stories.prev')}` : `${t('stories.next')} →`}</small>
        <b>{m.t}</b>
      </a>
    ) : (
      <span />
    );
  return (
    <article className="sto-one" lang={lang}>
      <a className="sto-back no-print" href="#/stories">
        ← {t('stories.all')}
      </a>
      <header className="tk-head">
        <p className="sto-k">
          {book?.title} · {t('stories.nOf', { n: k + 1, total: all.length })} · {t('stories.min', { n: meta.m })}
        </p>
        <h1>{meta.t}</h1>
      </header>
      {s === undefined ? (
        <p className="tk-note">{t('tanakh.loading')}</p>
      ) : s === null ? (
        <p className="tk-note">{t('stories.fail')}</p>
      ) : (
        <>
          {/* голос читает весь рассказ, звучащее слово светится (src/core/storyNarration.ts) */}
          <ListenBar slug={storySlug(n)} lang={lang} title={s.title} load={() => storyNarration(s, lang)} btn="stories.listen" doneKey="stories.listened" follow />
          <p className="sto-intro" data-read={storyKey(0)}>
            {s.intro}
          </p>
          {s.parts.map((p, i) => (
            <section key={i}>
              {p.h && <h2 data-read={storyKey(partStart(s, i))}>{p.h}</h2>}
              {p.p.map((q, j) => (
                <p key={j} className={typeof q === 'string' ? undefined : 'sto-q'} data-read={storyKey(partStart(s, i) + (p.h ? 1 : 0) + j)}>
                  {typeof q === 'string' ? q : q.q}
                </p>
              ))}
            </section>
          ))}
          <section className="sto-lesson">
            <h2 data-read={storyKey(end)}>{t('stories.lesson')}</h2>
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
          <p className="sto-src">
            {t('stories.src', { src: s.src })}{' '}
            <a className="no-print" href={`#/verse/${first[0]}-${first[1]}-${first[2]}`}>
              {t('stories.open')} →
            </a>
          </p>
          <div className={`tk-done no-print${on ? ' on' : ''}`}>
            <label>
              <input type="checkbox" checked={on} onChange={(e) => mark(n, e.target.checked)} />
              <span>{t('stories.done')}</span>
            </label>
          </div>
        </>
      )}
      <nav className="tk-pager no-print" aria-label={t('stories.title')}>
        {step(all[k - 1], 'prev')}
        {step(all[k + 1], 'next')}
      </nav>
    </article>
  );
}

export function StoriesPage({ n }: { n?: number }) {
  const { t, locale } = useI18n();
  const x = useStories(locale);
  useEffect(() => {
    if (!n) document.title = `${t('stories.title')} · ${t('app.title')}`;
  }, [n, t]);
  const one = n && x ? allStories(x).some((s) => s.n === n) : false;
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
            {storiesIn(locale) && <AddCourse course="stories" />}
          </header>
        )}
        <RuOnly />
        {x === undefined ? <p className="tk-note">{t('tanakh.loading')}</p> : x === null ? <p className="tk-note">{t('stories.fail')}</p> : one ? <StoryView key={n} n={n!} x={x} /> : <StoriesList x={x} />}
      </main>
      <Colophon />
    </>
  );
}
