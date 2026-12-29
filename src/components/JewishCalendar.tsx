import { useState } from 'react';
import { useI18n, uiLang } from '../i18n';
import type { MessageKey } from '../i18n/locales/ru';
import { addDays, inIsrael, shabbatSpan, timesOf, type Spot, type TimeId } from '../core/clock';
import { dayTimes, hebrewDateText, hebrewDayMonth, isErevPesach } from '../core/hebcal';
import { calDay, candlesOf, eventName, monthOf, upcoming, type CalDay, type CalEvent, type CalKind } from '../core/jewishCal';
import { monthTitle, type CalLang } from '../core/jewishCalNames';
import './jewishCalendar.css';

const MIN = 60_000;
/** события без точки в клетке: они есть почти каждый день или каждый Шабат */
const QUIET: CalKind[] = ['parsha', 'omer', 'special'];
const noon = (iso: string) => new Date(`${iso}T12:00:00Z`);
/** гражданская дата; без «г.» / «р.» после года */
const civil = (lang: string, o: Intl.DateTimeFormatOptions, iso: string) => new Intl.DateTimeFormat(lang, { timeZone: 'UTC', ...o }).format(noon(iso)).replace(/(\d{4})\s[гр]\.$/, '$1');

/**
 * Еврейский календарь «Часов», как в «Пеле Шаон» (src/core/jewishCal.ts): еврейский месяц сеткой, воскресенье … Шабат; в клетке —
 * еврейский день крупно, гражданский мелко, точки праздников. Нажатие на день — события, свечи, исход и времена дня. Ниже —
 * ближайшие даты. `today` — день, который идёт сейчас (после заката — уже завтрашний).
 */
export function JewishCalendar({ today, spot, zone }: { today: string; spot: Spot | null; zone: string }) {
  const { t, locale, ui } = useI18n();
  const lang: CalLang = ui;
  const il = spot?.il ?? inIsrael(zone);
  const [sel, setSel] = useState(today);
  const [anchor, setAnchor] = useState(today);
  const fmt = (o: Intl.DateTimeFormatOptions, iso: string) => civil(uiLang(locale), o, iso);
  const month = monthOf(anchor, il);
  const first = month[0];
  const last = month[month.length - 1];
  const range = () => {
    const [a, b] = [first.iso, last.iso];
    const full = { month: 'long', year: 'numeric' } as const;
    if (a.slice(0, 7) === b.slice(0, 7)) return fmt(full, a);
    return `${fmt(a.slice(0, 4) === b.slice(0, 4) ? { month: 'long' } : full, a)} — ${fmt(full, b)}`;
  };
  const show = (iso: string) => {
    setAnchor(iso);
    setSel(iso);
  };
  const day = calDay(sel, il);
  const label = (d: CalDay) => [`${d.day} ${hebrewDayMonth(d.iso, ui).month}`, fmt({ weekday: 'long', day: 'numeric', month: 'long' }, d.iso), ...d.events.map((e) => eventName(e, lang))].join(', ');
  return (
    <div className="jcal">
      <div className="jcal-head">
        <button type="button" onClick={() => setAnchor(addDays(first.iso, -1))} aria-label={t('calendar.prevMonth')}>
          ‹
        </button>
        <p>
          <b>
            {monthTitle(first.month, first.leap, lang)} {first.year}
          </b>
          <span>{range()}</span>
        </p>
        <button type="button" onClick={() => setAnchor(addDays(last.iso, 1))} aria-label={t('calendar.nextMonth')}>
          ›
        </button>
      </div>
      {(sel !== today || !month.some((d) => d.iso === today)) && (
        <button type="button" className="jcal-today" onClick={() => show(today)}>
          {t('calendar.toToday')}
        </button>
      )}
      <div className="jcal-grid jcal-week" aria-hidden="true">
        {Array.from({ length: 7 }, (_, k) => (
          <span key={k}>{fmt({ weekday: lang === 'he' ? 'narrow' : 'short' }, addDays('2026-11-15', k))}</span>
        ))}
      </div>
      <div className="jcal-grid">
        {month.map((d, k) => (
          <button
            key={d.iso}
            type="button"
            style={k ? undefined : { gridColumnStart: d.wd + 1 }}
            className={`${d.wd === 6 ? 'shabbat' : d.holy ? 'holy' : ''}${d.iso === today ? ' now' : ''}`}
            aria-pressed={d.iso === sel}
            aria-current={d.iso === today ? 'date' : undefined}
            aria-label={label(d)}
            onClick={() => setSel(d.iso)}
          >
            <b>{d.day}</b>
            <small>{d.iso.endsWith('-01') ? fmt({ day: 'numeric', month: 'short' }, d.iso) : Number(d.iso.slice(8))}</small>
            <span className="jcal-dots">
              {[...new Set(d.events.filter((e) => !QUIET.includes(e.kind)).map((e) => e.kind))].slice(0, 3).map((k) => (
                <i key={k} className={`k-${k}`} />
              ))}
            </span>
          </button>
        ))}
      </div>

      <DayInfo d={day} il={il} spot={spot} />

      <h3>{t('calendar.upcoming')}</h3>
      <ul className="jcal-next">
        {upcoming(today, il).map(([iso, e]) => {
          const n = Math.round((noon(iso).getTime() - noon(today).getTime()) / 86_400_000);
          const h = hebrewDayMonth(iso, ui);
          return (
            <li key={iso + e.key}>
              <button type="button" onClick={() => show(iso)}>
                <i className={`k-${e.kind}`} aria-hidden="true" />
                <span>
                  <b>{eventName(e, lang, true)}</b>
                  <small>
                    {h.day} {h.month} · {fmt({ weekday: 'short', day: 'numeric', month: 'short' }, iso)}
                  </small>
                </span>
                <em>{n === 0 ? t('calendar.todayWord') : n === 1 ? t('calendar.tomorrowWord') : t('calendar.inDays', { n })}</em>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const ROWS: TimeId[] = ['misheyakir', 'sunrise', 'shma', 'tefila', 'minchaKetana', 'mincha', 'tzeit'];
function DayInfo({ d, il, spot }: { d: CalDay; il: boolean; spot: Spot | null }) {
  const { t, locale, ui } = useI18n();
  const h = hebrewDayMonth(d.iso, ui);
  const hm = (at: Date) => new Intl.DateTimeFormat(uiLang(locale), { timeZone: spot!.zone, hour: '2-digit', minute: '2-digit' }).format(at);
  const name = (e: CalEvent) => (e.kind === 'parsha' ? t('calendar.parsha', { name: eventName(e, ui) }) : eventName(e, ui));
  const candles = candlesOf(d.iso, il);
  const rows: { key: string; label: string; at: Date | null; gold?: boolean }[] = [];
  if (spot) {
    const day = dayTimes(d.iso, spot.lat, spot.lon, spot.zone);
    const end = day.shabbatEnd && new Date(Math.ceil(day.shabbatEnd.getTime() / MIN) * MIN);
    if (candles) rows.push({ key: 'candles', gold: true, label: t(candles === 'before' ? 'calendar.lighting' : 'calendar.candlesAfter'), at: candles === 'before' ? shabbatSpan(d.iso, addDays(d.iso, 1), spot).candles : end });
    if (d.holy && !calDay(addDays(d.iso, 1), il).holy) rows.push({ key: 'end', gold: true, label: t('calendar.havdalah'), at: end });
    const times = timesOf(d.iso, spot);
    const ids: TimeId[] = d.events.some((e) => e.kind === 'fast') ? ['alot', ...ROWS] : ROWS;
    const list = ids.map((id) => ({ key: id as string, label: t(`clock.t.${id}` as MessageKey), at: times[id] }));
    if (isErevPesach(d.iso) && day.biurChametz) list.push({ key: 'chametz', label: t('clock.t.biurChametz'), at: new Date(Math.floor(day.biurChametz.getTime() / MIN) * MIN) });
    rows.push(...list.sort((a, b) => (a.at?.getTime() ?? 0) - (b.at?.getTime() ?? 0)));
  }
  return (
    <section className="jcal-day" aria-live="polite">
      <p className="jcal-date">
        <b>{h.day}</b> {h.month} {h.year}
      </p>
      <p className="jcal-sub">
        <span className="he" lang="he" dir="rtl">
          {hebrewDateText(d.iso).replace(/[֑-ׇ]/g, '')}
        </span>{' '}
        · {civil(uiLang(locale), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }, d.iso)}
      </p>
      {d.events.length > 0 && (
        <ul className="jcal-ev">
          {d.events.map((e) => (
            <li key={e.key}>
              <i className={`k-${e.kind}`} aria-hidden="true" />
              {name(e)}
            </li>
          ))}
        </ul>
      )}
      {spot ? (
        <ul className="jcal-times">
          {rows.map((r) => (
            <li key={r.key} className={r.gold ? 'gold' : undefined}>
              <span>{r.label}</span>
              <time>{r.at ? hm(r.at) : t('calendar.noSun')}</time>
            </li>
          ))}
        </ul>
      ) : (
        <p className="clk-note">{t('clock.noCity')}</p>
      )}
    </section>
  );
}
