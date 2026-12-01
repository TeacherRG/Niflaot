import { useEffect, useState, useSyncExternalStore } from 'react';
import { useI18n } from '../i18n';
import { STUDY_EVENT } from '../core/habit';
import { canInstall, install, subscribeInstall } from '../core/install';
import { inTelegram } from '../core/telegram';
import { track } from '../core/analytics';

const SEEN = 'niflaot:install-nudge';
const standalone = () => matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
const iosSafari = () => /iPhone|iPad|iPod/.test(navigator.userAgent) && !/CriOS|FxiOS|EdgiOS|Telegram|Instagram|FBAN/.test(navigator.userAgent);

/**
 * Right after the first thing learnt (owner, 01.12.2026: «сразу после первого выполненного задания — предложение
 * установить приложение, оно даёт лучший возврат»): a card at the bottom — «Установить» (the browser's own dialog,
 * src/core/install.ts) or, on iPhone, «Поделиться → На экран Домой». Once per device; not in the installed app,
 * not in Telegram, not where the browser can't install.
 */
export function InstallNudge() {
  const { t } = useI18n();
  const installable = useSyncExternalStore(subscribeInstall, canInstall, () => false);
  const [show, setShow] = useState(false);
  useEffect(() => {
    let timer = 0;
    const on = () => {
      try {
        if (localStorage.getItem(SEEN) || standalone() || inTelegram()) return;
      } catch {
        return;
      }
      if (!canInstall() && !iosSafari()) return;
      clearTimeout(timer);
      // after the coins' and the streak's notes
      timer = window.setTimeout(() => {
        setShow(true);
        try {
          localStorage.setItem(SEEN, String(Date.now()));
        } catch {}
      }, 2600);
    };
    window.addEventListener(STUDY_EVENT, on);
    return () => (window.removeEventListener(STUDY_EVENT, on), clearTimeout(timer));
  }, []);
  if (!show) return null;
  const ios = !installable && iosSafari();
  return (
    <aside className="install-nudge no-print" role="dialog" aria-labelledby="install-nudge-h">
      <button className="install-nudge-x" onClick={() => setShow(false)} aria-label={t('offer.close')}>
        ×
      </button>
      <h2 id="install-nudge-h">📲 {t('nudge.title')}</h2>
      <p>{t('nudge.lead')}</p>
      {ios ? (
        <p className="install-nudge-ios">{t('offer.ios')}</p>
      ) : (
        <div className="install-nudge-btns">
          <button
            className="btn"
            onClick={() => {
              track('install_nudge');
              void install();
              setShow(false);
            }}
          >
            {t('install.button')}
          </button>
          <button className="btn ghost" onClick={() => setShow(false)}>
            {t('nudge.later')}
          </button>
        </div>
      )}
    </aside>
  );
}
