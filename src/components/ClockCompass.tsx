import { useMemo, useState } from 'react';
import { useI18n, uiLang } from '../i18n';
import type { MessageKey } from '../i18n/locales/ru';
import { compassPoint, jerusalemBearing, moonPosition, nextKiddushLevana } from '../core/moon';
import { useHeading } from '../core/compass';
import { isAdmin } from '../admin/github';
import { halfOf, type Spot } from '../core/clock';

/**
 * Компас «Часов» — из «Пеле Шаон» (`MoonCompass.kt`; владелец, 16.12.2026): «🕍 Йерушалаим» — куда стоять лицом в молитве
 * (Брахот 30а; Шулхан арух, Орах хаим 94:1), «🌙 Луна» — где Луна, её фаза и высота, и можно ли сегодня сказать Кидуш Левана.
 * Роза поворачивается за телефоном (src/core/compass.ts); без датчика — та же роза севером вверх и направление словами.
 */
const POINTS = ['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw'] as const;
const CARD = ['N', 'E', 'S', 'W'];

export function ClockCompass({ open, spot, now, start = 'jer', klLink = true }: { open: boolean; spot: Spot | null; now: Date; start?: 'jer' | 'moon'; klLink?: boolean }) {
  const { t, ui } = useI18n();
  const [mode, setMode] = useState<'jer' | 'moon'>(start);
  // пояснения — в кнопке «ⓘ», не на экране (владелец, 17.12.2026: «убери это в кнопку информации»)
  const [info, setInfo] = useState(false);
  const { heading, state, enable, diag } = useHeading(open && !!spot);
  const tick = Math.floor(now.getTime() / 10_000);
  const moon = useMemo(() => (spot ? moonPosition(new Date(tick * 10_000), spot.lat, spot.lon) : null), [spot, tick]);
  const jer = useMemo(() => (spot ? jerusalemBearing(spot.lat, spot.lon) : null), [spot]);
  if (!spot || !moon || !jer) return <p className="clk-note">{t('clock.noCity')}</p>;

  const target = mode === 'jer' ? jer.azimuth : moon.azimuth;
  const dir = (az: number) => t(`cmp.p.${POINTS[compassPoint(az)]}` as MessageKey);
  const deg = (az: number) => Math.round(az) % 360;
  const delta = heading == null ? null : Math.round(((target - heading + 540) % 360) - 180);
  const near = mode === 'jer' ? 5 : 8;
  const below = mode === 'moon' && moon.altitude <= 0;
  const big = below
    ? t('cmp.below')
    : delta == null
      ? t('cmp.face', { dir: dir(target), deg: deg(target) })
      : Math.abs(delta) <= near
        ? mode === 'jer'
          ? t('cmp.jerAhead')
          : t('cmp.moonAhead', { alt: Math.round(moon.altitude) })
        : delta < 0
          ? t('cmp.left', { n: -delta })
          : t('cmp.right', { n: delta });
  const ok = delta != null && Math.abs(delta) <= near && !below;

  // Кидуш Левана: окно месяца; «сейчас» — ночью после выхода звёзд
  const kl = nextKiddushLevana(now);
  const half = halfOf(now, spot);
  const night = !!half && !half.day && (!half.tzeit || now >= half.tzeit);
  const when = (d: Date) =>
    new Intl.DateTimeFormat(uiLang(ui), { weekday: 'short', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: spot.zone }).format(d);
  const klLine = now < kl.start ? t('cmp.klFrom', { date: when(kl.start) }) : night ? t('cmp.klNow', { date: when(kl.end) }) : t('cmp.klDay', { date: when(kl.end) });

  const rot = heading ?? 0;
  const at = (a: number, r: number) => [150 + r * Math.sin((a * Math.PI) / 180), 150 - r * Math.cos((a * Math.PI) / 180)];
  const arrow = target - rot;
  const [hx, hy] = at(arrow, 92);
  const [tx, ty] = at(arrow + 180, 22);
  const [mx, my] = at(arrow, 112);
  const lit = moon.illumination;
  return (
    <div className="cmp">
      <div className="cmp-modes" role="tablist">
        <button type="button" role="tab" aria-selected={mode === 'jer'} className={mode === 'jer' ? 'on' : ''} onClick={() => setMode('jer')}>
          🕍 {t('cmp.jer')}
        </button>
        <button type="button" role="tab" aria-selected={mode === 'moon'} className={mode === 'moon' ? 'on' : ''} onClick={() => setMode('moon')}>
          🌙 {t('cmp.moon')}
        </button>
        <button type="button" className={`cmp-info-btn${info ? ' on' : ''}`} aria-expanded={info} aria-label={t('tanakh.info')} title={t('tanakh.info')} onClick={() => setInfo((v) => !v)}>
          ⓘ
        </button>
      </div>
      {info && (
        <div className="cmp-info">
          <p className="clk-note">{mode === 'jer' ? t('cmp.jerNote') : t('cmp.klNote')}</p>
          <p className="clk-note">{t('cmp.hold')}</p>
            </div>
      )}
      <p className={`cmp-big${ok ? ' ok' : ''}`} aria-live="polite">
        {big}
      </p>
      <svg className={`cmp-rose ${mode}`} viewBox="0 0 300 300" role="img" aria-label={t('cmp.face', { dir: dir(target), deg: deg(target) })}>
        <circle cx="150" cy="150" r="132" className="cmp-face" />
        {Array.from({ length: 72 }, (_, k) => {
          const a = k * 5 - rot;
          const long = k % 6 === 0;
          const [x1, y1] = at(a, long ? 112 : 120);
          const [x2, y2] = at(a, 128);
          return <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} className={long ? 'cmp-tick l' : 'cmp-tick'} />;
        })}
        {CARD.map((c, i) => {
          const [x, y] = at(i * 90 - rot, 94);
          return (
            <text key={c} x={x} y={y} className={i === 0 ? 'cmp-card n' : 'cmp-card'} dominantBaseline="central" textAnchor="middle">
              {t(`cmp.c.${c}` as MessageKey)}
            </text>
          );
        })}
        {/* куда смотрит телефон — треугольник над ободом */}
        <path d="M141 2 L159 2 L150 16 Z" className="cmp-me" />
        <line x1={tx} y1={ty} x2={hx} y2={hy} className={`cmp-arrow${below ? ' dim' : ''}`} />
        <circle cx="150" cy="150" r="6" className="cmp-hub" />
        {mode === 'jer' ? (
          <g>
            <circle cx={mx} cy={my} r="13" className="cmp-jer" />
            <circle cx={mx} cy={my} r="6" className="cmp-jer-in" />
          </g>
        ) : (
          <g className={below ? 'cmp-moon dim' : 'cmp-moon'}>
            <defs>
              <clipPath id="cmp-moon-clip">
                <circle cx={mx} cy={my} r="13" />
              </clipPath>
            </defs>
            <circle cx={mx} cy={my} r="13" className="cmp-moon-lit" />
            <circle cx={mx + (moon.waxing ? -1 : 1) * 26 * lit} cy={my} r="13" className="cmp-moon-dark" clipPath="url(#cmp-moon-clip)" />
            <circle cx={mx} cy={my} r="13" className="cmp-moon-rim" />
          </g>
        )}
      </svg>
      {mode === 'jer' ? (
        <>
          <p className="cmp-line">{t('cmp.jerDir', { dir: dir(jer.azimuth), deg: deg(jer.azimuth), km: Math.round(jer.km).toLocaleString(uiLang(ui)) })}</p>
        </>
      ) : (
        <>
          <p className="cmp-line">
            {below ? t('cmp.below') : t('cmp.moonLine', { dir: dir(moon.azimuth), deg: deg(moon.azimuth), alt: Math.round(moon.altitude) })} ·{' '}
            {t('cmp.illum', { n: Math.round(lit * 100) })}
          </p>
          <p className="cmp-kl">
            {klLine} {klLink && <a href="#/reading/siddur/kiddush-levana">{t('reading.kiddushLevana')} →</a>}
          </p>
        </>
      )}
      {state === 'denied' && <p className="cmp-kl">{t('cmp.denied')}</p>}
      {state === 'none' && <p className="cmp-kl">{t('cmp.off')}</p>}
      {(state === 'ask' || state === 'none' || state === 'denied' || state === 'relative') && (
        <button type="button" className="btn" onClick={enable}>
          🧭 {t('cmp.enable')}
        </button>
      )}
      {state === 'relative' && <p className="cmp-kl">{t('cmp.relative')}</p>}
      {isAdmin() && state !== 'on' && state !== 'idle' && diag && <p className="cmp-diag">{diag}</p>}
      {state === 'on' && heading != null && <p className="cmp-live">{t('cmp.live', { deg: Math.round(heading) % 360 })}</p>}
    </div>
  );
}
