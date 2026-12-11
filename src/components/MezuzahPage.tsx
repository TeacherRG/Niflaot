import { useEffect, useMemo, useState } from 'react';
import { useI18n } from '../i18n';
import { TopBar } from './TopBar';
import { Colophon } from './Colophon';
import ru from '../mezuzah/ru';
import en from '../mezuzah/en';
import de from '../mezuzah/de';
import { MZ_BLESSING } from '../mezuzah/types';
import { markStudied } from '../core/habit';

const TEXTS = { ru, en, de };

/** Буквы для поиска: без регистра, ё = е, без огласовок. */
const norm = (s: string) =>
  s
    .replace(/<[^>]+>/g, ' ')
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[֑-ׇ]/g, '');

/** «Установка мезузы» (`#/mezuzah`, меню «Ґалаха»): пошагово, законы по разделам, благословение, 60 вопросов и ответов. */
export function MezuzahPage() {
  const { t, locale } = useI18n();
  const tx = TEXTS[locale] ?? ru;
  const [q, setQ] = useState('');

  useEffect(() => {
    document.title = `${t('mz.title')} · ${t('app.title')}`;
  }, [t]);

  // в печать идут и свёрнутые ответы
  useEffect(() => {
    const open = () => document.querySelectorAll<HTMLDetailsElement>('.mz-qa').forEach((d) => (d.open = true));
    window.addEventListener('beforeprint', open);
    return () => window.removeEventListener('beforeprint', open);
  }, []);

  const found = useMemo(() => {
    const n = norm(q.trim());
    if (!n) return null;
    const words = n.split(/\s+/);
    return tx.qa.flatMap(([, items]) => items).filter(([num, qq, a]) => {
      const hay = norm(`${num} ${qq} ${a}`);
      return words.every((w) => hay.includes(w));
    });
  }, [q, tx]);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    document.getElementById(`mz-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const top = (
    <a className="mz-top no-print" href="#" onClick={go('toc')}>
      {t('mz.top')}
    </a>
  );
  const blessingAt = tx.sections.findIndex((s) => s.id === 'case');
  const qaItem = ([num, qq, a]: [number, string, string]) => (
    <details key={num} className="mz-qa" onToggle={(e) => (e.currentTarget as HTMLDetailsElement).open && markStudied()}>
      <summary>
        <span className="mz-qn">{num}</span> {qq}
      </summary>
      <div dangerouslySetInnerHTML={{ __html: a }} />
    </details>
  );

  return (
    <>
      <TopBar title={t('mz.title')} />
      <article className="wrap mz">
        <header className="mz-head">
          <p className="mz-he he" lang="he">
            קְבִיעַת מְזוּזָה
          </p>
          <h1>{t('mz.title')}</h1>
          <p className="mz-lead">{tx.lead}</p>
          <p className="mz-note">{tx.note}</p>
          <p className="no-print">
            <button type="button" className="btn ghost" onClick={() => window.print()}>
              {t('mz.print')}
            </button>
          </p>
        </header>

        <nav id="mz-toc" className="mz-toc no-print" aria-label={t('mz.toc')}>
          <b>{t('mz.toc')}</b>
          <a href="#" onClick={go('steps')}>
            {t('mz.steps')}
          </a>
          {tx.sections.map((s, i) => (
            <span key={s.id} className="mz-toc-i">
              <a href="#" onClick={go(s.id)}>
                {s.h}
              </a>
              {i === blessingAt && (
                <a href="#" onClick={go('blessing')}>
                  {tx.blessing.h}
                </a>
              )}
            </span>
          ))}
          <a href="#" onClick={go('qa')}>
            {tx.qaH}
          </a>
          <a href="#" onClick={go('cases')}>
            {tx.cases.h}
          </a>
        </nav>

        <section id="mz-steps" className="mz-sec">
          <h2>{t('mz.steps')}</h2>
          <ol className="mz-steps">
            {tx.steps.map(([h, body, to], i) => (
              <li key={i}>
                <span className="mz-sn" aria-hidden="true">
                  {i + 1}
                </span>
                <div>
                  <b>{h}</b>
                  <span>{body}</span>
                  {to && (
                    <a className="mz-more no-print" href="#" onClick={go(to)}>
                      {t('mz.more')} ↓
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </section>

        {tx.sections.map((s, i) => (
          <div key={s.id}>
            <section id={`mz-${s.id}`} className="mz-sec">
              <h2>
                {s.h}
                {s.he && (
                  <span className="mz-sec-he he" lang="he">
                    {s.he}
                  </span>
                )}
              </h2>
              <div dangerouslySetInnerHTML={{ __html: s.body }} />
              {top}
            </section>
            {i === blessingAt && (
              <section id="mz-blessing" className="mz-sec">
                <h2>{tx.blessing.h}</h2>
                <p>{tx.blessing.how}</p>
                <div className="mz-bless">
                  <p className="he" lang="he" dir="rtl">
                    {MZ_BLESSING}
                  </p>
                  <p className="mz-bless-tr">{tx.blessing.translit}</p>
                  <p className="mz-bless-en">{tx.blessing.tr}</p>
                </div>
                <p>{tx.blessing.after}</p>
                {top}
              </section>
            )}
          </div>
        ))}

        <section id="mz-qa" className="mz-sec">
          <h2>{tx.qaH}</h2>
          <p>{tx.qaLead}</p>
          <input
            className="mz-search no-print"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t('mz.search')}
            aria-label={t('mz.search')}
          />
          {found ? (
            found.length ? (
              <div className="mz-qa-list">{found.map(qaItem)}</div>
            ) : (
              <p className="mz-none">{t('mz.none')}</p>
            )
          ) : (
            tx.qa.map(([topic, items]) => (
              <div key={topic} className="mz-qa-topic">
                <h3>{topic}</h3>
                <div className="mz-qa-list">{items.map(qaItem)}</div>
              </div>
            ))
          )}
          {top}
        </section>

        <section id="mz-cases" className="mz-sec">
          <h2>{tx.cases.h}</h2>
          <p>{tx.cases.lead}</p>
          <div className="mz-qa-list">
            {tx.cases.items.map(([id, h, body]) => (
              <details key={id} className="mz-qa mz-case" onToggle={(e) => (e.currentTarget as HTMLDetailsElement).open && markStudied()}>
                <summary>{h}</summary>
                <div dangerouslySetInnerHTML={{ __html: body }} />
              </details>
            ))}
          </div>
          {top}
        </section>

        <p className="mz-sources">{tx.sources}</p>
      </article>
      <Colophon />
    </>
  );
}
