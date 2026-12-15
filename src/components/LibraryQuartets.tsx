import { useEffect, useMemo, useRef, useState } from 'react';
import { useI18n } from '../i18n';
import { useMode } from '../core/mode';
import { JEWISH } from '../library/jewish';
import { libLang, whenLabel } from '../core/library';
import { CARD, cardLetter, cardTitle, quartetColor, quartetsOf, type DeckKind } from '../core/libraryQuartets';
import { HebrewRuns } from './Hebrew';
import type { CSSProperties } from 'react';
import { NIFLAOT_LOGO, PRINT_PARTNERS } from '../core/partners';
import { routeLink } from '../core/site';
import { QrCode } from './QrCode';
import { Icon } from './ui';
import './libraryPage.css';

const OPTS_KEY = 'niflaot:quartets-print';
type Options = { deck: DeckKind; backs: boolean };
const PER_PAGE = 9;

/**
 * `#/books/quartets` — «Четвёрки» на бумаге (src/core/libraryQuartets.ts): правила и список четвёрок, потом карты 3 × 3 на
 * листе A4 (60 × 86 мм, с линиями для вырезания); по желанию — рубашки (одинаковые, поэтому при двусторонней печати
 * ложатся сами). Колода — 40 карт (главные книги полок) или 64 (большая).
 */
export function LibraryQuartets() {
  const { t, locale, ui } = useI18n();
  const lang = libLang(ui, locale);
  const kids = useMode() === 'kids';
  const lib = JEWISH;
  const root = useRef<HTMLDivElement>(null);
  const [pdf, setPdf] = useState<'idle' | 'busy' | 'error'>('idle');
  const savePdf = async () => {
    const el = root.current;
    if (!el || pdf === 'busy') return;
    setPdf('busy');
    el.classList.add('qt-pdf');
    try {
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const parts = [...el.querySelectorAll<HTMLElement>('.sheet-paper.qt, .qt-sheet')];
      const { elementsToPdf, saveFile } = await import('../core/domPdf');
      const blob = await elementsToPdf(parts);
      el.classList.remove('qt-pdf');
      await saveFile(new File([blob], `niflaot-quartets-${opt.deck}.pdf`, { type: 'application/pdf' }));
      setPdf('idle');
    } catch {
      el.classList.remove('qt-pdf');
      setPdf('error');
    }
  };
  const [opt, setOpt] = useState<Options>(() => {
    try {
      const o = JSON.parse(localStorage.getItem(OPTS_KEY) ?? '{}');
      return { deck: o.deck === 'main' || o.deck === 'themes' ? o.deck : kids ? 'main' : 'themes', backs: !!o.backs };
    } catch {
      return { deck: kids ? 'main' : 'themes', backs: false };
    }
  });
  const change = (p: Partial<Options>) =>
    setOpt((o) => {
      const n = { ...o, ...p };
      try {
        localStorage.setItem(OPTS_KEY, JSON.stringify(n));
      } catch {}
      return n;
    });
  useEffect(() => {
    document.title = `${t('qt.title')} · ${lib.title[lang]} · ${t('print.button')}`;
  }, [t, lib, lang]);

  const quartets = useMemo(() => quartetsOf(lib, opt.deck), [lib, opt.deck]);
  const cards = quartets.flatMap((q) => q.books.map((b, k) => ({ q, b, k })));
  const tint = (n: number) => {
    const c = quartetColor(n);
    return { '--q': c.deep, '--q-soft': c.soft } as CSSProperties;
  };
  const pages: (typeof cards)[] = [];
  for (let i = 0; i < cards.length; i += PER_PAGE) pages.push(cards.slice(i, i + PER_PAGE));

  return (
    <div className="print-view qt-view" ref={root}>
      <div className="print-bar no-print">
        <a className="btn ghost" href="#/books">
          {t('print.back')}
        </a>
        <div className="print-opts" role="radiogroup" aria-label={t('qt.deck')}>
          <span>{t('qt.deck')}:</span>
          <label>
            <input type="radio" name="qt-deck" checked={opt.deck === 'themes'} onChange={() => change({ deck: 'themes' })} />
            {t('qt.themes', { n: quartetsOf(lib, 'themes').length * 4 })}
          </label>
          <label>
            <input type="radio" name="qt-deck" checked={opt.deck === 'main'} onChange={() => change({ deck: 'main' })} />
            {t('qt.small', { n: quartetsOf(lib, 'main').length * 4 })}
          </label>
        </div>
        <div className="print-opts">
          <label>
            <input type="checkbox" checked={opt.backs} onChange={() => change({ backs: !opt.backs })} />
            {t('qt.backs')}
          </label>
        </div>
        <button className="btn" onClick={savePdf} disabled={pdf === 'busy'}>
          {pdf === 'busy' ? t('qt.pdfBusy') : t('qt.pdf')}
        </button>
        <button className="btn ghost" onClick={() => window.print()}>
          <Icon name="print" size={18} />
          {t('print.print')}
        </button>
        {pdf === 'error' && <p className="qt-pdf-err" role="alert">{t('qt.pdfErr')}</p>}
      </div>
      {pdf === 'busy' && <div className="qt-pdf-wait" role="status">{t('qt.pdfBusy')}</div>}

      <article className="sheet-paper qt">
        <header className="qt-head">
          <div className="p-logos">
            <img className="p-logo-main" src={NIFLAOT_LOGO} alt="Niflaot" />
            <span className="p-logos-partners">
              {PRINT_PARTNERS.map((p) => (
                <img key={p.id} src={p.logo} alt={p.name} />
              ))}
            </span>
          </div>
          <div className="qt-title">
            <div>
              <h1>
                {t('qt.title')}{' '}
                <span className="he" lang="he">
                  רְבִיעִיּוֹת
                </span>
              </h1>
              <p>{t('qt.lead', { cards: cards.length, quartets: quartets.length })}</p>
            </div>
            <QrCode value={routeLink('books', 'qr')} size={84} title={lib.title[lang]} />
          </div>
        </header>
        <section className="qt-rules">
          <h2>{t('qt.rulesH')}</h2>
          <ol>
            {(['qt.r1', 'qt.r2', 'qt.r3', 'qt.r4', 'qt.r5', 'qt.r6'] as const).map((k) => (
              <li key={k}>{t(k)}</li>
            ))}
          </ol>
          <h2>{t('qt.levelsH')}</h2>
          <ul className="qt-levels">
            {(['qt.lv1', 'qt.lv2', 'qt.lv3'] as const).map((k) => (
              <li key={k}>{t(k)}</li>
            ))}
          </ul>
          {opt.deck === 'themes' && (
            <>
              <h2>{t('qt.fishH')}</h2>
              <p>{t('qt.fish')}</p>
            </>
          )}
        </section>
        <section className="qt-list">
          <h2>{t('qt.listH')}</h2>
          <ol>
            {quartets.map((q) => (
              <li key={q.n} style={tint(q.n)}>
                <i>{q.n}</i>
                <b>{q.name[lang]}</b>
                <span>{q.books.map((b, k) => `${cardLetter(k, lang)} ${cardTitle(b, lang)}`).join(' · ')}</span>
              </li>
            ))}
          </ol>
        </section>
      </article>

      {pages.map((page, p) => (
        <div key={p}>
          <section className="qt-sheet" aria-label={t('qt.pageN', { n: p + 1, total: pages.length })}>
            {page.map(({ q, b, k }) => (
              <article key={b.id} className="qt-card" style={tint(q.n)}>
                <header>
                  <i>
                    {q.n}
                    <small>{cardLetter(k, lang)}</small>
                  </i>
                  <span>{q.name[lang]}</span>
                </header>
                <div className="qt-main">
                  <b className="he" lang="he">
                    {b.he}
                  </b>
                  <h3>{cardTitle(b, lang)}</h3>
                  <p>{CARD[b.id]?.a?.[lang] ?? b.a[lang]}</p>
                  <p className="qt-when">{CARD[b.id]?.when?.[lang] ?? whenLabel(b, lang, kids)}</p>
                  <p className="qt-place">{b.pl[lang]}</p>
                  <p className="qt-fact">
                    <HebrewRuns text={b.f[lang]} />
                  </p>
                </div>
                <ul>
                  {q.books.map((x, j) => (
                    <li key={x.id} className={x.id === b.id ? 'me' : ''}>
                      <b>{q.n}{cardLetter(j, lang)}</b> {cardTitle(x, lang)}
                    </li>
                  ))}
                  <small className="qt-copy">©niflaot.app</small>
                </ul>
              </article>
            ))}
          </section>
          {opt.backs && (
            <section className="qt-sheet qt-backs" aria-hidden="true">
              {page.map(({ b }) => (
                <div key={b.id} className="qt-back">
                  <img src={NIFLAOT_LOGO} alt="" />
                  <b className="he" lang="he">
                    רְבִיעִיּוֹת
                  </b>
                  <span>{lib.title[lang]}</span>
                </div>
              ))}
            </section>
          )}
        </div>
      ))}
      <p className="qt-foot">© niflaot.app 5787</p>
    </div>
  );
}
