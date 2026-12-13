import { useEffect, useMemo, useState } from 'react';
import { useI18n } from '../i18n';
import { useMode } from '../core/mode';
import { JEWISH } from '../library/jewish';
import { whenLabel, type Lang } from '../core/library';
import { quartetsOf, type Quartet } from '../core/libraryQuartets';
import { NIFLAOT_LOGO, PRINT_PARTNERS } from '../core/partners';
import { routeLink } from '../core/site';
import { QrCode } from './QrCode';
import { Icon } from './ui';
import './libraryPage.css';

const OPTS_KEY = 'niflaot:quartets-print';
type Options = { big: boolean; backs: boolean };
const PER_PAGE = 9;

/**
 * `#/books/quartets` — «Четвёрки» на бумаге (src/core/libraryQuartets.ts): правила и список четвёрок, потом карты 3 × 3 на
 * листе A4 (60 × 86 мм, с линиями для вырезания); по желанию — рубашки (одинаковые, поэтому при двусторонней печати
 * ложатся сами). Колода — 40 карт (главные книги полок) или 64 (большая).
 */
export function LibraryQuartets() {
  const { t, locale } = useI18n();
  const lang = locale as Lang;
  const kids = useMode() === 'kids';
  const lib = JEWISH;
  const [opt, setOpt] = useState<Options>(() => {
    try {
      return { big: !kids, backs: false, ...JSON.parse(localStorage.getItem(OPTS_KEY) ?? '{}') };
    } catch {
      return { big: !kids, backs: false };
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

  const quartets = useMemo(() => quartetsOf(lib, opt.big), [lib, opt.big]);
  const cards = quartets.flatMap((q) => q.books.map((b) => ({ q, b })));
  const pages: (typeof cards)[] = [];
  for (let i = 0; i < cards.length; i += PER_PAGE) pages.push(cards.slice(i, i + PER_PAGE));
  const name = (q: Quartet) => `${lib.shelves[q.shelf].t[lang]}${q.second ? ' · II' : ''}`;

  return (
    <div className="print-view qt-view">
      <div className="print-bar no-print">
        <a className="btn ghost" href="#/books">
          {t('print.back')}
        </a>
        <div className="print-opts" role="radiogroup" aria-label={t('qt.deck')}>
          <span>{t('qt.deck')}:</span>
          <label>
            <input type="radio" name="qt-big" checked={!opt.big} onChange={() => change({ big: false })} />
            {t('qt.small', { n: quartetsOf(lib, false).length * 4 })}
          </label>
          <label>
            <input type="radio" name="qt-big" checked={opt.big} onChange={() => change({ big: true })} />
            {t('qt.big', { n: quartetsOf(lib, true).length * 4 })}
          </label>
        </div>
        <div className="print-opts">
          <label>
            <input type="checkbox" checked={opt.backs} onChange={() => change({ backs: !opt.backs })} />
            {t('qt.backs')}
          </label>
        </div>
        <button className="btn" onClick={() => window.print()}>
          <Icon name="print" size={18} />
          {t('print.print')}
        </button>
      </div>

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
        </section>
        <section className="qt-list">
          <h2>{t('qt.listH')}</h2>
          <ol>
            {quartets.map((q) => (
              <li key={q.n} className={`lib-c-${lib.shelves[q.shelf].color}`}>
                <i>{q.n}</i>
                <b>{name(q)}</b>
                <span>{q.books.map((b) => b.t[lang]).join(' · ')}</span>
              </li>
            ))}
          </ol>
        </section>
      </article>

      {pages.map((page, p) => (
        <div key={p}>
          <section className="qt-sheet" aria-label={t('qt.pageN', { n: p + 1, total: pages.length })}>
            {page.map(({ q, b }) => (
              <article key={b.id} className={`qt-card lib-c-${lib.shelves[q.shelf].color}`}>
                <header>
                  <i>{q.n}</i>
                  <span>{name(q)}</span>
                </header>
                <div className="qt-main">
                  <b className="he" lang="he">
                    {b.he}
                  </b>
                  <h3>{b.t[lang]}</h3>
                  <p>{b.a[lang]}</p>
                  <p className="qt-when">{whenLabel(b, lang, kids)}</p>
                  <p className="qt-place">{b.pl[lang]}</p>
                </div>
                <ul>
                  {q.books.map((x) => (
                    <li key={x.id} className={x.id === b.id ? 'me' : ''}>
                      {x.t[lang]}
                    </li>
                  ))}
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
