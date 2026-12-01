import { useEffect, useState } from 'react';
import { useI18n } from '../i18n';
import { HABIT_NEWS, ZECHUT_MAX, type HabitNews } from '../core/habit';
import { currentMode } from '../core/mode';

/** the milestones with their own words (habit.ms.<n>) */
const SPECIAL = [7, 18, 40, 70, 100, 180, 365];

/**
 * A milestone of the study streak (7, 18 — «хай», 40, 70…) or a new «заслуга» (src/core/habit.ts): a note above the coins'
 * note, with confetti for a milestone. Nothing to press; it leaves by itself.
 */
export function HabitToast() {
  const { t } = useI18n();
  const [news, setNews] = useState<(HabitNews & { k: number }) | null>(null);
  useEffect(() => {
    let timer = 0;
    const on = (e: Event) => {
      const d = (e as CustomEvent<HabitNews | undefined>).detail;
      if (!d) return;
      setNews({ ...d, k: Date.now() });
      if (d.milestone && d.milestone >= 7) void import('../core/fx').then((fx) => fx.celebrate(d.milestone! >= 18 ? 'grand' : 'big', currentMode() === 'adults'));
      clearTimeout(timer);
      timer = window.setTimeout(() => setNews(null), 5200);
    };
    window.addEventListener(HABIT_NEWS, on);
    return () => (window.removeEventListener(HABIT_NEWS, on), clearTimeout(timer));
  }, []);
  const ms = news?.milestone;
  const special = ms && SPECIAL.includes(ms) ? t(`habit.ms.${ms}` as 'habit.ms.7') : '';
  return (
    <div className="habit-toast-live no-print" role="status" aria-live="polite">
      {news && (
        <a className="habit-toast" href="#/account" key={news.k}>
          {ms ? (
            <span>
              <b>🔥 {t('habit.streak', { n: ms })}!</b> {special}
            </span>
          ) : null}
          {news.zechut ? <span>🛡 {t('habit.zechutNew', { n: news.zechut, max: ZECHUT_MAX })}</span> : null}
        </a>
      )}
    </div>
  );
}
