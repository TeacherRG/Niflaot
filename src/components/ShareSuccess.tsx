import { useState } from 'react';
import { useI18n } from '../i18n';
import { useHabit } from '../core/habit';
import { track } from '../core/analytics';
import { useAccount } from '../core/account';
import { routeLink, SITE_HOST } from '../core/site';
import { isKnown, isTanakhWord, useWordStore } from '../core/words';

/**
 * «Поделиться успехом» on `#/account` (the most visited page after the home, owner 01.12.2026: «превратить кабинет в
 * инструмент виральности»): a 1080×1350 picture — the streak big (else the days in all), the certificates, the words
 * known, the books read — with a QR code and the link `?ref=share`; the system «Отправить…», else it is downloaded.
 * Only the nickname (never a real name), and only when signed in. Nothing learnt yet — no button.
 */
export function ShareSuccess({ certs, books }: { certs: number; books: number }) {
  const { t, ui } = useI18n();
  const h = useHabit();
  const { me } = useAccount();
  const store = useWordStore();
  const [state, setState] = useState<'idle' | 'busy' | 'saved'>('idle');
  if (h.total === 0) return null;
  const words = Object.keys(store).filter((id) => isTanakhWord(id) && isKnown(store, id)).length;
  const streak = h.streak > 0;
  const big = String(streak ? h.streak : h.total);
  const bigLabel = streak ? t('share.s.streak', { n: h.streak }) : t('share.s.total', { n: h.total });
  const stats: [string, string][] = [];
  if (streak) stats.push([String(h.total), t('share.s.days')]);
  if (certs) stats.push([String(certs), t('share.s.certs')]);
  if (words) stats.push([String(words), t('share.s.words')]);
  if (books) stats.push([String(books), t('share.s.books')]);
  else if (h.best > h.streak) stats.push([String(h.best), t('share.s.best')]);
  const link = routeLink('', 'share', ui);

  const go = async () => {
    setState('busy');
    try {
      const { renderSuccessCard, shareOrSave } = await import('../core/shareCard');
      const blob = await renderSuccessCard({
        eyebrow: t('share.s.eyebrow'),
        big,
        bigLabel,
        who: me?.user.nick ?? undefined,
        stats,
        link,
        site: SITE_HOST,
        cta: t('share.s.cta'),
      });
      track('share_success');
      const text = `${t(streak ? 'share.s.text' : 'share.s.textTotal', { n: streak ? h.streak : h.total })} ${link}`;
      setState((await shareOrSave(blob, 'niflaot-success.png', text)) === 'saved' ? 'saved' : 'idle');
    } catch {
      setState('idle');
    }
  };

  return (
    <div className="share-success">
      <button className="btn" onClick={go} disabled={state === 'busy'}>
        📤 {t('share.s.button')}
      </button>
      <span className="share-success-sub">{state === 'saved' ? t('share.s.saved') : t('share.s.sub')}</span>
    </div>
  );
}
