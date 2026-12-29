import { useEffect, useState } from 'react';
import { useI18n } from '../i18n';
import { Sheet } from './ui';
import { useAccount } from '../core/account';
import { FREEZE_MAX, freezeDue, freezeSeen } from '../core/habit';
import { useMode } from '../core/mode';

/**
 * «Серия сохранена!» (owner, 28.12.2026): the day after a missed study day that a freeze covered (src/core/habit.ts) — once for each
 * such day, on any page. Checked on opening the site and when it comes back to the screen (an installed app lives for days);
 * with an account — a little later: the day may have been studied on another device, and its progress is on the way.
 */
export function FreezeNotice({ off }: { off: boolean }) {
  const { t } = useI18n();
  const adults = useMode() === 'adults';
  const { token } = useAccount();
  const [due, setDue] = useState<ReturnType<typeof freezeDue>>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (off || open) return;
    let id = 0;
    const check = () => {
      window.clearTimeout(id);
      if (document.visibilityState !== 'visible') return;
      id = window.setTimeout(() => {
        const d = freezeDue();
        if (!d) return;
        freezeSeen(d.days[d.days.length - 1]);
        setDue(d);
        setOpen(true);
      }, token ? 5000 : 900);
    };
    check();
    document.addEventListener('visibilitychange', check);
    return () => {
      window.clearTimeout(id);
      document.removeEventListener('visibilitychange', check);
    };
  }, [off, open, token]);
  if (!due) return null;
  const close = () => setOpen(false);
  return (
    <Sheet open={open} onClose={close} title={`❄️ ${t('habit.frzT')}`} closeLabel={t('menu.close')}>
      <div className="frz-notice">
        <p className="frz-streak">🔥 {t('habit.streak', { n: due.streak })}</p>
        <p>{t('habit.frzP', { n: due.days.length })}</p>
        {!due.today && <p>{t('habit.frzGo')}</p>}
        <p className="frz-left">
          {t('habit.frzLeft', { n: due.left, max: FREEZE_MAX })} {t('habit.frzNew')}
        </p>
        <div className="rep-notice-btns">
          {due.today ? (
            <button type="button" className="btn" onClick={close}>
              {t('habit.frzOk')}
            </button>
          ) : (
            <a className="btn" href={adults ? '#/neviim' : '#/daily'} onClick={close}>
              {t('habit.frzBtn')} →
            </a>
          )}
        </div>
      </div>
    </Sheet>
  );
}
