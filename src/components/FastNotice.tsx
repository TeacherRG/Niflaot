import { useEffect, useState } from 'react';
import { useI18n } from '../i18n';
import type { MessageKey } from '../i18n/locales/ru';
import { uiLang } from '../i18n/uiLang';
import { Sheet } from './ui';
import { currentSpot } from '../core/alarm';
import { currentPlace } from '../core/places';
import { fastNoticeSeen, type FastId } from '../core/fastDays';
import { fastOf } from '../core/fastTimes';
import { pushState } from '../core/push';
import { DailyReminder } from './DailyReminder';

/**
 * «Завтра — пост» / «Сегодня — пост» (owner, 19.12.2026): once per slot (App.tsx decides with the light `fastNoticeDue`),
 * the fast's start (dawn) and end (nightfall) in the reader's city, links to the «Часы» and the siddur; without the daily
 * reminder on — the reminder block, so the morning notification of the fast comes too. A fast already over — no window.
 */
export function FastNotice({ d, slot }: { d: string; id: FastId; slot: 'eve' | 'day' }) {
  const { t, locale } = useI18n();
  const spot = currentSpot();
  const { place, zone } = currentPlace();
  const fast = fastOf(d, spot);
  const over = slot === 'day' && !!fast?.e && fast.e.getTime() < Date.now();
  const [open, setOpen] = useState(!over);
  const [pushOn, setPushOn] = useState(true);
  useEffect(() => {
    fastNoticeSeen(d, slot);
    pushState().then((s) => setPushOn(s.kind !== 'off' && s.kind !== 'ios'), () => {});
  }, [d, slot]);
  if (!fast) return null;
  const hm = (x: Date) => new Intl.DateTimeFormat(uiLang(locale), { timeZone: zone, hour: '2-digit', minute: '2-digit' }).format(x);
  const name = t(`fast.name.${fast.id}` as MessageKey);
  const city = place ? (place.name[locale as keyof typeof place.name] ?? place.name.en) : '';
  const close = () => setOpen(false);
  return (
    <Sheet open={open} onClose={close} title={t(slot === 'eve' ? 'fast.eveT' : 'fast.dayT', { name })} closeLabel={t('menu.close')}>
      <div className="fast-notice">
        {fast.s && fast.e ? (
          <dl className="fast-times">
            <div>
              <dt>{t('fast.start')}</dt>
              <dd>
                <time dateTime={fast.s.toISOString()}>{hm(fast.s)}</time>
              </dd>
            </div>
            <div>
              <dt>{t('fast.end')}</dt>
              <dd>
                <time dateTime={fast.e.toISOString()}>{hm(fast.e)}</time>
              </dd>
            </div>
          </dl>
        ) : (
          <p>{t('fast.noTimes')}</p>
        )}
        {city && <p className="clk-note">{t('fast.city', { city })}</p>}
        <p className="clk-note">{t('fast.more')}</p>
        {!pushOn && (
          <>
            <p className="fast-push">{t('fast.push')}</p>
            <DailyReminder compact />
          </>
        )}
        <div className="rep-notice-btns">
          <a className="btn ghost" href="#/reading/siddur" onClick={close}>
            {t('fast.siddur')}
          </a>
          <a className="btn" href="#/clock" onClick={close}>
            {t('fast.clock')} →
          </a>
        </div>
      </div>
    </Sheet>
  );
}
