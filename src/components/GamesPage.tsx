import { useEffect } from 'react';
import { useI18n } from '../i18n';
import { TopBar } from './TopBar';
import { MiniMenorah, StreakPill, useGames } from './GamesList';
import { HebrewBadge } from './GameKit';
import './gamesPage.css';

/**
 * `#/games` — «Игры»: every game of the site as a big tile with its name, Hebrew and today's line (владелец, 09.12.2026:
 * «у нас же столько игр — отдельное окно с плитками большими и там название игры»). The «Игры» button beside the dreidel and
 * «Все игры» in the menu lead here. Below — the other daily things to play (gematria of the day, word — picture, the quiz…).
 * No lead line and no site footer here (owner, 15.12.2026: «Все игры Нифлаот…», «niflaot.app», «©» — «лишние»).
 */
export function GamesPage() {
  const { t } = useI18n();
  const games = useGames();
  useEffect(() => {
    document.title = `${t('menu.games')} · ${t('app.title')}`;
  }, [t]);
  const more = [
    { href: '#/daily', name: t('daily.title'), sub: t('daily.menuSub'), icon: '🔢' },
    { href: '#/pics', name: t('pic.title'), sub: t('pic.menuSub'), icon: '🖼️' },
    { href: '#/facts', name: t('facts.title'), sub: t('facts.menuSub'), icon: '💡' },
    { href: '#/quiz', name: t('lq.title'), sub: t('lq.menuSub'), icon: '📱' },
    { href: '#/calc', name: t('calc.title'), sub: t('calc.menuSub'), icon: '🧮' },
  ];
  return (
    <>
      <TopBar title={t('menu.games')} />
      <div className="wrap gm-wrap">
        <header className="tk-head">
          <h1>
            {t('menu.games')}{' '}
            <span className="he" lang="he">
              מִשְׂחָקִים
            </span>
          </h1>
        </header>
        <div className="gm-grid">
          {/* «Правда или ложь» — одному, вдвоём или с хеврутой (владелец, 15.12.2026: «её нет на сайте» — была только в меню). */}
          <a href="#/duel" className="gm-tile gm-c7">
            <span className="gm-icon" aria-hidden="true">✓✗</span>
            <span className="gm-name">{t('duel.title')}</span>
            <span className="gm-he he" lang="he">אֱמֶת אוֹ שֶׁקֶר</span>
            <span className="gm-sub">{t('duel.menuSub')}</span>
            <HebrewBadge need="none" />
          </a>
          {games.map((g, i) => (
            <a key={g.href} href={g.href} className={'gm-tile gm-c' + (i % 8) + (g.done ? ' done' : '')}>
              <span className="gm-icon" aria-hidden="true">{g.icon}</span>
              <span className="gm-name">{g.name}</span>
              <span className="gm-he he" lang="he">{g.he}</span>
              {g.menorah !== null && <MiniMenorah n={g.menorah} />}
              <StreakPill s={g.streak} />
              <span className="gm-sub">{g.sub}</span>
              <HebrewBadge need={g.need} />
            </a>
          ))}
        </div>
        <h2 className="gm-more-h">{t('games.more')}</h2>
        <div className="gm-more">
          {more.map((g) => (
            <a key={g.href} href={g.href} className="gm-more-a">
              <span className="gm-more-i" aria-hidden="true">{g.icon}</span>
              <span>
                <b>{g.name}</b>
                <small>{g.sub}</small>
              </span>
            </a>
          ))}
        </div>
      </div>
    </>
  );
}
