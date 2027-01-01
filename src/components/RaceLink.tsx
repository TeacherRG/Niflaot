import { useI18n } from '../i18n';
import type { RaceGame } from '../core/race';

/** «Вдвоём» — the way into the race from the page of a game */
export function RaceLink({ game, icon }: { game: RaceGame; icon?: boolean }) {
  const { t } = useI18n();
  return icon ? (
    <a className="wd-help race-i" href={`#/race/${game}`} aria-label={t('race.link')} title={t('race.link')}>
      <span aria-hidden="true">👥</span>
    </a>
  ) : (
    <a className="btn ghost race-link" href={`#/race/${game}`}>
      <span aria-hidden="true">👥</span> {t('race.link')}
    </a>
  );
}
