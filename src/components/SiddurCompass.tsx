import { useEffect, useState } from 'react';
import { useI18n } from '../i18n';
import { currentSpot } from '../core/alarm';
import { ClockCompass } from './ClockCompass';
import { Sheet } from './ui';

/**
 * Компас в сидуре (владелец, 17.12.2026: «добавь компас маленькой кнопочкой в сидур — и Иерусалим, и Луну; когда открывается
 * Кидуш Левана — автоматически компас на Луну»): круглая кнопка 🧭 рядом с «Во весь экран» → окно с компасом «Часов»
 * (`ClockCompass`: Йерушалаим и Луна). В Кидуш Левана кнопка — 🌙, окно открывается на «Луне» и само, один раз при входе
 * в молитву (закрыли — больше не мешает; кнопка остаётся).
 */
export function SiddurCompass({ moon }: { moon: boolean }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(moon);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    if (!open) return;
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 10_000);
    return () => window.clearInterval(id);
  }, [open]);
  const label = t('clock.dock.compass');
  return (
    <>
      <button type="button" className="sd-fullscreen-btn sd-compass-btn" onClick={() => setOpen(true)} aria-label={label} title={label} aria-haspopup="dialog">
        <span aria-hidden="true">{moon ? '🌙' : '🧭'}</span>
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={label} closeLabel={t('menu.close')}>
        {open && <ClockCompass open={open} spot={currentSpot()} now={now} start={moon ? 'moon' : 'jer'} inSiddur={moon} />}
      </Sheet>
    </>
  );
}
