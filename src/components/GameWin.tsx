/**
 * Экран победы — один для всех игр (владелец, 13.12.2026: «единый набор эффектов и экран победы»): значок исхода (кубок, звезда, росток),
 * заголовок, плитки итога, где числа «набегают» по очереди, плашка рекорда и монеты Pelecoin, которые игра принесла только что
 * (`recentGain`: награда приходит раньше, чем экран показан). Своё у каждой игры (слово, стих, объяснения, «Поделиться») — ниже, детьми.
 */
import { useEffect, useState, type ReactNode } from 'react';
import { COINS_EVENT, recentGain, type CoinNews } from '../core/coins';
import { still } from '../core/fx';
import coin from '../assets/coins/coin-72.webp';
import { useI18n } from '../i18n';
import { gameStreak, milestoneOf } from '../core/gameStreak';
import { todayIso } from '../core/habit';

export type WinOutcome = 'perfect' | 'won' | 'lost';

export interface WinStat {
  icon: string;
  label: string;
  value: number;
  /** how the number is written (time — «1:05») */
  show?: (v: number) => string;
}

/** the number grows from 0 to `to` in `ms` (after `delay`); «reduce motion» — at once */
export function useCountUp(to: number, ms = 900, delay = 0): number {
  const [v, setV] = useState(() => (still() ? to : 0));
  useEffect(() => {
    if (still() || to <= 0) return setV(to);
    let raf = 0;
    let t0 = 0;
    const step = (now: number) => {
      t0 ||= now;
      const k = Math.min(1, (now - t0) / ms);
      setV(Math.round(to * (1 - (1 - k) ** 3)));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    const id = window.setTimeout(() => (raf = requestAnimationFrame(step)), delay);
    return () => (clearTimeout(id), cancelAnimationFrame(raf));
  }, [to, ms, delay]);
  return v;
}

function Tile({ s, i }: { s: WinStat; i: number }) {
  const v = useCountUp(s.value, 800, 250 + i * 140);
  return (
    <li className="gw-tile" style={{ ['--i' as string]: i }}>
      <span className="gw-ic" aria-hidden="true">
        {s.icon}
      </span>
      <b>{s.show ? s.show(v) : v}</b>
      <small>{s.label}</small>
    </li>
  );
}

/** the coins of this victory: those already given and those the server gives a moment later */
function useWinCoins(): number {
  const [n, setN] = useState(() => recentGain());
  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<CoinNews | undefined>).detail;
      if (d?.gained && !d.chest) setN((x) => x + d.gained);
    };
    window.addEventListener(COINS_EVENT, on);
    const id = window.setTimeout(() => window.removeEventListener(COINS_EVENT, on), 8000);
    return () => (clearTimeout(id), window.removeEventListener(COINS_EVENT, on));
  }, []);
  return n;
}

function Coins({ n, label, i }: { n: number; label: string; i: number }) {
  const v = useCountUp(n, 700, 300 + i * 140);
  return (
    <li className="gw-tile coins" style={{ ['--i' as string]: i }}>
      <img src={coin} alt="" width={26} height={26} />
      <b>+{v}</b>
      <small>{label}</small>
    </li>
  );
}

export function WinHero({
  outcome,
  title,
  sub,
  stats,
  badge,
  coinsLabel = 'Pelecoin',
  dare,
  game,
  children,
}: {
  outcome: WinOutcome;
  title: ReactNode;
  sub?: ReactNode;
  stats: WinStat[];
  /** «Новый рекорд!» and the like — a gold ribbon */
  badge?: ReactNode;
  coinsLabel?: string;
  /** «Вызов другу» — sends the result with a dare; not shown after a loss */
  dare?: () => void;
  /** id игры (src/core/gameStreak.ts): плитка «Серия игры» и ленточка на вехе — «🔥 7 дней подряд!» */
  game?: string;
  children?: ReactNode;
}) {
  const coins = useWinCoins();
  const { t } = useI18n();
  const [streak] = useState(() => (game ? gameStreak(game, todayIso(), true) : null));
  const mile = streak ? milestoneOf(streak) : 0;
  if (streak && streak.n > 0) stats = [...stats, { icon: '🔥', label: t('win.gameStreak'), value: streak.n }];
  if (!badge && mile) badge = t('gs.mile', { n: mile });
  return (
    <div className={`gw ${outcome}`}>
      <div className="gw-medal" aria-hidden="true">
        {outcome !== 'lost' && <span className="gw-rays" />}
        <span className="gw-badge">{outcome === 'perfect' ? '🏆' : outcome === 'won' ? '⭐' : '🌱'}</span>
      </div>
      <h2 className="gw-title">{title}</h2>
      {sub && <p className="gw-sub">{sub}</p>}
      {badge && <p className="gw-record">{badge}</p>}
      {(stats.length > 0 || coins > 0) && (
        <ul className="gw-tiles">
          {stats.map((s, i) => (
            <Tile key={s.label} s={s} i={i} />
          ))}
          {coins > 0 && <Coins n={coins} label={coinsLabel} i={stats.length} />}
        </ul>
      )}
      {dare && outcome !== 'lost' && (
        <button type="button" className="gw-dare" onClick={dare}>
          <span aria-hidden="true">⚔️</span> {t('win.dare')}
          <small>{t('win.dareSub')}</small>
        </button>
      )}
      {children}
    </div>
  );
}
