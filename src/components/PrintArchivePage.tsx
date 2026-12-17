import { useEffect, useMemo } from 'react';
import { useI18n } from '../i18n';
import { PARSHIOT } from '../lessons';
import { localToday } from '../core/tanakh';
import { archiveWeeks, isCurrent, pdfUrl, PRINT_LANGS, type PrintLang, type PrintPart } from '../core/printArchive';
import { civilDate, jewishDate } from '../core/hebrewDate';
import { TopBar } from './TopBar';
import { Colophon } from './Colophon';
import { Icon } from './ui';

/**
 * `#/print` — «Архив листов для печати» (владелец, 17.12.2026: «начни с архива», «и Memo-игра», «не каждого, а за неделю
 * сразу в один документ»): one PDF a week — «К шабатнему столу», the Memo game of the week's lesson and «Неделя в Академии»
 * — in ru / en / de, the latest week first. The PDFs are made by .github/workflows/print-archive.yml into R2; the list is the
 * same as there (src/core/printArchive.ts). Under each week — the live pages, in case its PDF isn't made yet.
 */
export function PrintArchivePage() {
  const { t, locale } = useI18n();
  const weeks = useMemo(() => archiveWeeks(localToday()), []);
  const today = localToday();
  useEffect(() => {
    document.title = `${t('pa.title')} · ${t('app.title')}`;
  }, [t]);
  const main: PrintLang = (PRINT_LANGS as string[]).includes(locale) ? (locale as PrintLang) : 'en';
  const partName = (p: PrintPart) => t(p.kind === 'table' ? 'table.title' : p.kind === 'memo' ? 'pa.memo' : 'digest.title');
  const partHref = (p: PrintPart) => (p.kind === 'memo' ? `#/${p.slug}/memo` : `#/${p.route}`);
  return (
    <>
      <TopBar title={t('pa.title')} />
      <main className="wrap pa">
        <header className="tk-head">
          <h1>{t('pa.title')}</h1>
          <p className="pa-lead">{t('pa.lead')}</p>
        </header>
        <ol className="pa-list">
          {weeks.map((w) => {
            const name = w.parsha ? PARSHIOT[w.parsha].name[locale] : '';
            const he = w.parsha ? PARSHIOT[w.parsha].he : '';
            return (
              <li key={w.shabbat} className={'pa-week' + (isCurrent(w, today) ? ' now' : '')}>
                <div className="pa-row">
                  <div className="pa-name">
                    <b>
                      {name}{' '}
                      <span className="he" lang="he">
                        {he}
                      </span>
                    </b>
                    <small>
                      {civilDate(w.shabbat, locale)} · <span className="he" lang="he">{jewishDate(w.shabbat)}</span>
                      {isCurrent(w, today) && <> · {t('pa.thisWeek')}</>}
                    </small>
                  </div>
                  <a className={'btn pa-pdf' + (isCurrent(w, today) ? '' : ' ghost')} href={pdfUrl(w, main)} target="_blank" rel="noopener">
                    <Icon name="print" /> PDF
                  </a>
                </div>
                <div className="pa-more">
                  <span>{t('pa.inside')}: </span>
                  {w.parts.map((p, i) => (
                    <span key={p.route}>
                      {i > 0 && ' · '}
                      <a href={partHref(p)}>{partName(p)}</a>
                    </span>
                  ))}
                </div>
                <div className="pa-more">
                  <span>{t('pa.otherLangs')}: </span>
                  {PRINT_LANGS.filter((l) => l !== main).map((l, i) => (
                    <span key={l}>
                      {i > 0 && ' · '}
                      <a href={pdfUrl(w, l)} target="_blank" rel="noopener" lang={l}>
                        {l === 'ru' ? 'Русский' : l === 'en' ? 'English' : 'Deutsch'}
                      </a>
                    </span>
                  ))}
                </div>
              </li>
            );
          })}
        </ol>
        <p className="pa-note">{t('pa.note')}</p>
      </main>
      <Colophon />
    </>
  );
}
