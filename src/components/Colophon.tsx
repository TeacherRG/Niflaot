import { useI18n } from '../i18n';
import { SITE_URL } from '../core/site';
import { useUI } from './ui';

/**
 * Страницы без плашки «Оставьте отзыв» (владелец, 13.12.2026: «под уроками, статьями — плашка оставить комментарий»):
 * главная, сами отзывы, аккаунт и служебные страницы, игры с ведущим, печать.
 */
const NO_REVIEW = new Set(['', 'reviews', 'account', 'admin', 'mode', 'consent', 'privacy', 'terms', 'leaders', 'quiz', 'dreidel', 'coins', 'bookmarks', 'free', 'partners']);

function reviewHere(): boolean {
  const parts = window.location.hash.replace(/^#\/?/, '').split('?')[0].split('/');
  return !NO_REVIEW.has(parts[0] ?? '') && !parts.includes('print');
}

/** Плашка под уроком или статьёй: отзыв о Нифлаот — на странице «Отзывы» (`#/reviews`). */
function ReviewPlaque() {
  const { t } = useI18n();
  return (
    <aside className="review-plaque no-speak">
      <span className="rp-icon" aria-hidden="true">💬</span>
      <span className="rp-text">
        <b>{t('rv.plaqueT')}</b>
        <span>{t('rv.plaqueP')}</span>
      </span>
      <a className="btn rp-btn" href="#/reviews">
        {t('rv.plaqueBtn')}
      </a>
    </aside>
  );
}

/** The footer of every page: the lesson's source (if any), the review plaque, then a band with the site, the year, the links. */
export function Colophon({ source, review }: { source?: string; review?: boolean }) {
  const { t } = useI18n();
  const { open } = useUI();
  return (
    <footer className="colophon">
      {(review ?? reviewHere()) && <ReviewPlaque />}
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
        </div>
      </div>
    </footer>
  );
}
