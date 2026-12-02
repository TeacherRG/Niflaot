import { useI18n } from '../i18n';
import { GOOGLE_PREFERRED, SITE_URL } from '../core/site';
import { useUI } from './ui';

/** The footer of every page: the lesson's source (if any), then a band with the site, the year, the links. */
export function Colophon({ source }: { source?: string }) {
  const { t } = useI18n();
  const { open } = useUI();
  return (
    <footer className="colophon">
      {source && <p className="colophon-source">{source}</p>}
      <div className="site-foot">
        <div className="site-foot-in">
          <a className="site-foot-brand" href={SITE_URL}>
            {t('app.title')}{' '}
            <span className="he" lang="he">
              נפלאות
            </span>
          </a>
          <span className="num site-foot-year">
            5787 · <span className="he">ה׳תשפ״ז</span>
          </span>
          <span className="site-foot-by">© 2026 {t('app.title')}</span>
          <button type="button" className="site-foot-more" onClick={() => open('about')}>
            {t('about.title')}
          </button>
          <a className="site-foot-more" href="#/privacy">
            {t('privacy.title')}
          </a>
          <a className="site-foot-more" href="#/terms">
            {t('terms.title')}
          </a>
          <a className="site-foot-more" href="https://mychitas.app/donate" target="_blank" rel="noopener">
            {t('footer.donate')}
          </a>
          <a className="site-foot-more site-foot-google" href={GOOGLE_PREFERRED} target="_blank" rel="noopener">
            <span aria-hidden="true">★</span> {t('footer.google')}
          </a>
        </div>
      </div>
    </footer>
  );
}
