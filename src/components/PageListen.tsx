/**
 * «🔊 Прослушать страницу» — in the top bar of every page (owner, 21.12.2026: Chrome's own «Прослушать страницу» is in its
 * menu only on some pages, Google decides; «сделать кнопку прослушать на любой странице, с голосом Gemini»). A page with
 * its own «Слушать» (a lesson, a passage of the day, a text of «Святое чтение») — that player starts; any other page —
 * its text on the screen (src/core/pageNarration.ts) is read by the same voice, in a player at the bottom.
 */
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useI18n } from '../i18n';
import { ASSISTANT_URL } from '../core/assistant';
import { pageLang, pageNarration } from '../core/pageNarration';
import { ListenBar } from './ListenBar';

// no button: the reader's own data (the account, the bookmarks and notes, a class), the service pages, a printout
const HIDE = /^#?\/?(?:mode|admin|consent|account|bookmarks|class|quiz\/host)|\/print/;

export function PageListenButton() {
  const { t, ui } = useI18n();
  const [open, setOpen] = useState<string | null>(null);
  const [hash, setHash] = useState(location.hash);
  // the parts: being gathered / none (nothing to read, or the worker refused) / ready
  const [got, setGot] = useState<'wait' | 'none' | 'ok'>('wait');
  useEffect(() => {
    const on = () => (setHash(location.hash), setOpen(null));
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);
  if (!ASSISTANT_URL || HIDE.test(hash)) return null;

  const go = () => {
    if (open) return setOpen(null);
    // the page's own «Слушать» knows the text better (Hebrew, the word that is heard)
    const own = document.querySelector<HTMLButtonElement>('#root .listen-go');
    if (own) {
      own.scrollIntoView({ block: 'center', behavior: 'smooth' });
      own.click();
      return;
    }
    setGot('wait');
    setOpen(location.hash || '#/');
  };

  return (
    <>
      <button
        type="button"
        className={`icon-btn page-listen-btn${open ? ' on' : ''}`}
        aria-label={t('listen.page')}
        title={t('listen.page')}
        aria-pressed={!!open}
        onClick={go}
      >
        <span aria-hidden="true">🔊</span>
      </button>
      {open &&
        createPortal(
          <div className="page-listen no-print" role="region" aria-label={t('listen.page')}>
            {got !== 'ok' && (
              <p className="page-listen-msg">
                {t(got === 'wait' ? 'listen.pageWait' : 'listen.pageNone')}
                <button type="button" className="listen-ic" onClick={() => setOpen(null)} aria-label={t('listen.close')}>
                  ✕
                </button>
              </p>
            )}
            <ListenBar
              key={open}
              slug="page"
              lang={pageLang(ui)}
              title={document.title.split(' · ')[0]}
              load={() =>
                pageNarration(ui).then(
                  (n) => (setGot(n ? 'ok' : 'none'), n),
                  () => (setGot('none'), null),
                )
              }
              btn="listen.page"
              doneKey="listen.pageDone"
              auto
              onClose={() => setOpen(null)}
            />
          </div>,
          document.body,
        )}
    </>
  );
}
