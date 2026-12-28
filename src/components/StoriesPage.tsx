import { useEffect, useState } from 'react';
import { useI18n } from '../i18n';
import { TopBar } from './TopBar';
import { Colophon } from './Colophon';
import { Icon } from './ui';
import { setOtherPage } from '../core/assistant';
import { allStories, isRead, loadStory, nextStory, storiesIn, useStories, useStoriesDone, type StoriesIndex, type Story, type StoryBook, type StoryMeta } from '../core/stories';
import './storiesPage.css';

/** «Рассказы пока только по-русски» — на английском, немецком и ивритском сайте */
function RuOnly() {
  const { t, locale } = useI18n();
  return storiesIn(locale) ? null : <p className="tk-note">{t('stories.ruOnly')}</p>;
}

/**
 * `#/stories` — «Рассказы Танаха»: 114 пересказов Пророков и Писаний (src/core/stories.ts). Одна главная кнопка — читать
 * дальше; ниже книги строками, рассказы книги — под ▾ (раскрыта та, которую читают).
 */
function StoriesList({ x }: { x: StoriesIndex }) {
  const { t } = useI18n();
  const [done] = useStoriesDone();
  const all = allStories(x);
  const read = all.filter((s) => isRead(done, s.n)).length;
  const next = nextStory(all, done);
  const book = next && x.books.find((b) => b.stories.includes(next));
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
                <span className={`sto-n${isRead(done, s.n) ? ' done' : ''}`}>{isRead(done, s.n) ? <Icon name="check" size={16} /> : s.n}</span>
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
      <section className="sto-next" aria-labelledby="sto-next">
        {next ? (
          <>
            <p className="sto-k">
              {book?.title} · {t('stories.nOf', { n: next.n, total: all.length })} · {t('stories.min', { n: next.m })}
            </p>
            <h2 id="sto-next">{next.t}</h2>
            <a className="btn" href={`#/stories/${next.n}`}>
              {t(read ? 'stories.go' : 'stories.start')}
            </a>
          </>
        ) : (
          <h2 id="sto-next">{t('stories.allRead')}</h2>
        )}
        <div className="sto-bar" role="img" aria-label={t('stories.stat', { n: read, total: all.length })}>
          <i style={{ width: `${(100 * read) / all.length}%` }} />
        </div>
        <p className="sto-stat" aria-hidden="true">
          {t('stories.stat', { n: read, total: all.length })}
        </p>
      </section>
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
  const { t } = useI18n();
  const [s, setS] = useState<Story | null | undefined>(undefined);
  const [done, mark] = useStoriesDone();
  const all = allStories(x);
  const k = all.findIndex((m) => m.n === n);
  const meta = all[k];
  const book = x.books.find((b) => b.stories.includes(meta));
  useEffect(() => {
    let live = true;
    const load = () => loadStory(n).then((v) => live && setS((old) => v ?? old ?? null));
    load();
    addEventListener('online', load);
    return () => {
      live = false;
      removeEventListener('online', load);
    };
  }, [n]);
  useEffect(() => {
    document.title = `${meta.t} · ${t('stories.title')} · ${t('app.title')}`;
  }, [meta, t]);
  useEffect(() => {
    if (!s) return;
    setOtherPage({
      kind: 'hemshech',
      context: () => `Page: a story for children and families, retelling the Tanakh (${s.src}), in Russian — "${s.title}".\n\n${s.parts.map((p) => `${p.h}\n${p.p.map((q) => (typeof q === 'string' ? q : q.q)).join('\n')}`).join('\n\n')}`,
    });
    return () => setOtherPage(null);
  }, [s]);
  const on = isRead(done, n);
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
    <article className="sto-one" lang="ru">
      <a className="sto-back no-print" href="#/stories">
        ← {t('stories.all')}
      </a>
      <header className="tk-head">
        <p className="sto-k">
          {book?.title} · {t('stories.nOf', { n, total: all.length })} · {t('stories.min', { n: meta.m })}
        </p>
        <h1>{meta.t}</h1>
      </header>
      {s === undefined ? (
        <p className="tk-note">{t('tanakh.loading')}</p>
      ) : s === null ? (
        <p className="tk-note">{t('stories.fail')}</p>
      ) : (
        <>
          <p className="sto-intro">{s.intro}</p>
          {s.parts.map((p, i) => (
            <section key={i}>
              {p.h && <h2>{p.h}</h2>}
              {p.p.map((q, j) => (typeof q === 'string' ? <p key={j}>{q}</p> : <p key={j} className="sto-q">{q.q}</p>))}
            </section>
          ))}
          <section className="sto-lesson">
            <h2>{t('stories.lesson')}</h2>
            {s.lesson.split('\n').map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </section>
          <section className="sto-think">
            <h2>{t('stories.think')}</h2>
            <p>{s.question}</p>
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
  const { t } = useI18n();
  const x = useStories();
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
          </header>
        )}
        <RuOnly />
        {x === undefined ? <p className="tk-note">{t('tanakh.loading')}</p> : x === null ? <p className="tk-note">{t('stories.fail')}</p> : one ? <StoryView key={n} n={n!} x={x} /> : <StoriesList x={x} />}
      </main>
      <Colophon />
    </>
  );
}
