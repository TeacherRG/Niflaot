import { useCallback, useEffect, useMemo, useState } from 'react';
import { useI18n } from '../i18n';
import { Sheet } from './ui';
import { isAdmin } from '../admin/github';
import { countryName, flag, formatHours, loadCommunity, MIN_HOURS_SHOWN, savedCommunity, type Community } from '../core/community';
import { LAND, LATLNG, MAP_H, MAP_W, project } from '../core/worldMap';

const TOP = 10;

/**
 * The world as one picture: land (Natural Earth, our own SVG — no tiles, nobody is tracked) and a gold dot in the middle of each
 * country where people learn with us; the dot grows with the number of devices (square root, so one big country doesn't hide the rest).
 * Decorative: the same numbers are in the list under it.
 */
function WorldMap({ countries, label }: { countries: Community['countries']; label: string }) {
  const max = Math.max(1, ...countries.map((c) => c.count));
  const dots = countries
    .filter((c) => LATLNG[c.id])
    .map((c) => {
      const [x, y] = project(...LATLNG[c.id]);
      return { id: c.id, x, y, r: 6 + Math.sqrt(c.count / max) * 16 };
    })
    // the small ones on top of the big ones
    .sort((a, b) => b.r - a.r);
  return (
    <svg className="cm-map" viewBox={`0 0 ${MAP_W} ${MAP_H}`} role="img" aria-label={label} preserveAspectRatio="xMidYMid meet">
      <path className="cm-land" d={LAND} />
      {dots.map((d) => (
        <g key={d.id}>
          <circle className="cm-halo" cx={d.x} cy={d.y} r={d.r * 1.9} />
          <circle className="cm-dot" cx={d.x} cy={d.y} r={d.r} />
        </g>
      ))}
    </svg>
  );
}

/**
 * «Наше сообщество» — the window from the button in the home feed: the world map, the ten biggest countries and the hours
 * learned together (today, this week, since the start). Everything is aggregated by the Worker (src/core/community.ts);
 * no names and no cities. Loaded only when the button is pressed.
 */
export default function CommunitySheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t, locale } = useI18n();
  const admin = isAdmin();
  const [data, setData] = useState<Community | null>(savedCommunity);
  const [state, setState] = useState<'loading' | 'ready' | 'offline'>(data ? 'ready' : 'loading');

  const load = useCallback(() => {
    let live = true;
    setState((s) => (s === 'ready' ? s : 'loading'));
    loadCommunity().then((d) => {
      if (!live) return;
      if (d) {
        setData(d);
        setState('ready');
      } else setState((s) => (s === 'ready' ? s : 'offline'));
    });
    return () => {
      live = false;
    };
  }, []);
  useEffect(() => (open ? load() : undefined), [open, load]);

  const top = useMemo(() => (data?.countries ?? []).slice(0, TOP), [data]);
  const biggest = top[0]?.count ?? 1;

  return (
    <Sheet open={open} onClose={onClose} title={t('community.title')} closeLabel={t('menu.close')}>
      <div className="cm">
        {!data ? (
          <p className="cm-state" role="status">
            {state === 'loading' ? t('community.loading') : t('community.soon')}
            {state === 'offline' && (
              <>
                {' '}
                <button type="button" className="a-tick-edit" onClick={load}>
                  {t('community.retry')}
                </button>
              </>
            )}
          </p>
        ) : (
          <>
            {data.visits && (
              <div className="cm-hero">
                <b>{formatHours(data.visits.all, locale)}</b>
                <span>{t('community.visitsAll')}</span>
              </div>
            )}
            <p className="cm-lead">{t('community.lead', { n: data.countriesTotal })}</p>
            <WorldMap countries={data.countries} label={t('community.mapAlt', { n: data.countriesTotal })} />
            {top.length > 0 && (
              <details className="cm-top">
                <summary>
                  <span>{t('community.top', { n: top.length })}</span>
                  <span className="cm-flags" aria-hidden="true">
                    {top.slice(0, 3).map((c) => (
                      <span key={c.id}>{flag(c.id)}</span>
                    ))}
                  </span>
                  <span className="cm-caret" aria-hidden="true">
                    ▾
                  </span>
                </summary>
                <ol className="cm-list">
                  {top.map((c) => (
                    <li key={c.id}>
                      <span className="cm-flag" aria-hidden="true">
                        {flag(c.id)}
                      </span>
                      <span className="cm-name">{countryName(c.id, locale)}</span>
                      <span className="cm-bar" aria-hidden="true">
                        <i style={{ width: `${Math.max(4, Math.round((c.count / biggest) * 100))}%` }} />
                      </span>
                      <span className="cm-n">{t('community.visitsN', { n: c.count })}</span>
                    </li>
                  ))}
                </ol>
                <p className="cm-note">{t('community.devices')}</p>
              </details>
            )}
            <h3 className="cm-together">{t('community.together')}</h3>
            <div className="cm-tiles">
              {data.visits &&
                // «сегодня» и часы учёбы — только админу (владелец, 16.12.2026)
                ((admin ? [['today', 'community.today'], ['week', 'community.week']] : [['week', 'community.week']]) as ['today' | 'week', 'community.today' | 'community.week'][]).map(([k, label]) => (
                  <div className="cm-tile" key={k}>
                    <b>{formatHours(data.visits![k], locale)}</b>
                    <span>{t('community.visitsUnit')}</span>
                    <small>{t(label)}</small>
                  </div>
                ))}
              {admin && data.hours.all >= MIN_HOURS_SHOWN && (
                <div className="cm-tile">
                  <b>{formatHours(Math.round(data.hours.all), locale)}</b>
                  <span>{t('community.hoursUnit')}</span>
                  <small>{t('community.hoursAll')}</small>
                </div>
              )}
            </div>
            {admin && data.hours.all >= MIN_HOURS_SHOWN && <p className="cm-note">{t('community.note')}</p>}
          </>
        )}
        <p className="cm-credit">{t('community.credit')}</p>
      </div>
    </Sheet>
  );
}
