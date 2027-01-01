import { useState } from 'react';
import { useI18n } from '../i18n';
import { Sheet } from './ui';

/**
 * «Что такое «Нифлаот»?» — the one-minute film about the site (public/promo/, made by scripts/promo-video.mjs), in the
 * onboarding and in the account. The film speaks Russian, so it is offered only on the Russian and Ukrainian site.
 * Nothing is downloaded before the press: the picture on the button is the poster, the video opens in a window.
 */
export function PromoVideo() {
  const { t, ui } = useI18n();
  const [open, setOpen] = useState(false);
  if (ui !== 'ru' && ui !== 'uk') return null;
  return (
    <>
      <button type="button" className="promo-btn" onClick={() => setOpen(true)}>
        <span className="promo-pic" aria-hidden="true">
          <img src="/promo/niflaot-ru.webp" alt="" width={56} height={56} loading="lazy" />
          <i>▶</i>
        </span>
        <span>
          <b>{t('promo.t')}</b>
          <small>{t('promo.sub')}</small>
        </span>
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={t('promo.t')} closeLabel={t('menu.close')}>
        <video className="promo-video" src="/promo/niflaot-ru.mp4" poster="/promo/niflaot-ru.webp" controls autoPlay playsInline />
      </Sheet>
    </>
  );
}
