import { useEffect, useState } from 'react';
import { useI18n } from '../i18n';
import { Icon } from './ui';

/** The day of the Jewish month of a moment by the browser's Hebrew calendar (no library in the top bar), e.g. «18»; null — no support. */
function hebrewDay(at: Date): string | null {
  try {
    const d = new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric' }).format(at);
    return /^\d+$/.test(d) ? d : null;
  } catch {
    return null;
  }
}

const isoOf = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/**
 * The Jewish day begins at nightfall: after today's sunset in the reader's city (by the time zone — src/core/places.ts;
 * the sun — @hebcal/core, loaded after the page) it is already the next day's number.
 */
async function todayHebrewDay(): Promise<string | null> {
  const now = new Date();
  try {
    const [{ sunTimes }, { currentPlace }] = await Promise.all([import('../core/hebcal'), import('../core/places')]);
    const { place, zone } = currentPlace();
    const sunset = place && sunTimes(isoOf(now), place.lat, place.lon, zone).sunset;
    if (sunset && now >= sunset) return hebrewDay(new Date(now.getTime() + 86_400_000));
  } catch {
    /* no city or no code — the civil day */
  }
  return hebrewDay(now);
}

/**
 * The top bar, left of the language (owner: the language in the very corner): today's Jewish day, just the number (owner, 28.10.2026; after sunset — the next one);
 * a tap opens the Jewish calendar over «Часы» (`#/clock/calendar`; owner, 29.12.2026: «при нажатии на дату вверху экрана должен появиться
 * календарь»); closed — the clock is there.
 */
export function HebrewDay() {
  const { t } = useI18n();
  const [day, setDay] = useState(() => hebrewDay(new Date()));
  useEffect(() => {
    let live = true;
    const tick = () => void todayHebrewDay().then((d) => live && setDay(d));
    tick();
    const id = setInterval(tick, 60_000);
    // another city chosen in the calendar — its sunset
    window.addEventListener('niflaot:place', tick);
    return () => {
      live = false;
      clearInterval(id);
      window.removeEventListener('niflaot:place', tick);
    };
  }, []);
  if (!day) return null;
  return (
    <a className="hday" href="#/clock/calendar" aria-label={`${t('calendar.hebrewDay')}: ${day} · ${t('calendar.jTitle')}`} title={t('calendar.jTitle')}>
      <Icon name="calendar" size={15} />
      <span>{day}</span>
    </a>
  );
}
