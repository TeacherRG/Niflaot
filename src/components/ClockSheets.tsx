import { useEffect, useMemo, useState } from 'react';
import { useI18n, uiLang } from '../i18n';
import type { MessageKey } from '../i18n/locales/ru';
import { Icon } from './ui';
import { addDays, candleMinutes, isoIn, nextRing, restAt, shabbatSpan, timesOf, type Spot, type TimeId } from '../core/clock';
import { CANDLE_CHOICES, EARLY_CHOICES, MINHAGIM, loadClockSettings, saveClockSettings, type ClockSettings } from '../core/clockSettings';
import { calDay, candleTransition, eventName, monthName, monthOf, nextMonth, prevMonth, seventhHour, upcoming, type CalDay, type CalEvent, type CalKind, type Mevarchim } from '../core/jewishCal';
import { compassName, jerusalemBearing, klNow, klWindow, moonPosition, type KlNow, type MoonPosition } from '../core/moon';
import { hasCompass, startCompass, type Heading } from '../core/compass';
import { dayTimes, hebrewDateText, hebrewDayMonth, isErevPesach } from '../core/hebcal';
import { addCustom, clearKashrutDeferred, kashrutDeferred, loadAlarm, saveAlarm, startKashrut, stopKashrut } from '../core/alarm';
import { customIds, kashrutAt, ALARM_EVENT } from '../core/alarmStore';
import { currentPlace } from '../core/places';
import { COLOR } from './ClockFace';

/*
 * The windows of «Часы» that came from the app «Пеле Шаон» (synced 01.12.2026; owner: «перенеси всё, что есть в часах»):
 * the settings (community, candles, early quiet, the two times on the face), the Jewish calendar, the compass (Kiddush
 * Levana and the way to Jerusalem), Shabbat Mevarchim, the seventh hour, one's own alarms and the meat → dairy timer.
 */

const MIN = 60_000;
const fmtIn = (lang: string, zone: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(lang, { timeZone: zone, ...o });
const noon = (iso: string) => new Date(`${iso}T12:00:00Z`);

function Chips<T extends string | number | null>({ value, options, label, onPick }: { value: T; options: readonly T[]; label: (v: T) => string; onPick: (v: T) => void }) {
  return (
    <div className="clk-chips" role="group">
      {options.map((o) => (
        <button key={String(o)} type="button" className={o === value ? 'on' : ''} aria-pressed={o === value} onClick={() => onPick(o)}>
          {label(o)}
        </button>
      ))}
    </div>
  );
}

// ——— settings ———

export function SettingsPanel({ onChange }: { onChange: () => void }) {
  const { t } = useI18n();
  const [s, setS] = useState<ClockSettings>(loadClockSettings);
  const set = (patch: Partial<ClockSettings>) => {
    setS(saveClockSettings(patch));
    onChange();
  };
  const { place, auto } = currentPlace();
  const local = candleMinutes(place?.id);
  return (
    <div className="clk-set">
      {auto && <p className="clk-warn">{t('clock.cityGuess')}</p>}

      <h3>{t('clock.dual.t')}</h3>
      <p className="clk-set-l">{t('clock.dual.main')}</p>
      <Chips value={s.main} options={['civil', 'halachic'] as const} label={(v) => t(`clock.dual.${v}` as MessageKey)} onPick={(main) => set({ main })} />
      <p className="clk-set-l">{t('clock.dual.style')}</p>
      <Chips value={s.style} options={['digital', 'analog'] as const} label={(v) => t(`clock.dual.${v}` as MessageKey)} onPick={(style) => set({ style })} />
      <label className="clk2-pop-toggle">
        <input type="checkbox" checked={s.sub} onChange={(e) => set({ sub: e.target.checked })} /> {t('clock.dual.sub')} · {t(s.main === 'civil' ? 'clock.dual.halachic' : 'clock.dual.civil')}
      </label>
      {s.sub && (
        <>
          <p className="clk-set-l">{t('clock.dual.style')}</p>
          <Chips value={s.subStyle} options={['digital', 'analog'] as const} label={(v) => t(`clock.dual.${v}` as MessageKey)} onPick={(subStyle) => set({ subStyle })} />
        </>
      )}

      {place && (
        <>
          <h3>{t('clock.candle.t')}</h3>
          <Chips value={s.candle} options={[null, ...CANDLE_CHOICES]} label={(v) => (v === null ? `${t('clock.candle.local')} · ${t('clock.candle.min', { n: local })}` : t('clock.candle.min', { n: v }))} onPick={(candle) => set({ candle })} />
          <p className="clk-note">{t('clock.candle.note')}</p>
          {s.candle !== null && s.candle < local && <p className="clk-warn">{t('clock.candle.warn')}</p>}

          <h3>{t('clock.early.t')}</h3>
          <Chips value={s.early} options={EARLY_CHOICES} label={(v) => t('clock.early.min', { n: v })} onPick={(early) => set({ early })} />
          <p className="clk-note">{t('clock.early.note')}</p>
        </>
      )}

      <h3>{t('clock.minhag.t')}</h3>
      <div className="clk-minhag" role="radiogroup" aria-label={t('clock.minhag.t')}>
        {MINHAGIM.map((m) => (
          <button key={m} type="button" role="radio" aria-checked={s.minhag === m} className={s.minhag === m ? 'on' : ''} onClick={() => set({ minhag: m })}>
            <b>{t(`clock.minhag.${m}` as MessageKey)}</b>
            <small>{t(`clock.minhag.d.${m}` as MessageKey)}</small>
          </button>
        ))}
      </div>
      <p className="clk-note">{t('clock.minhag.note')}</p>
    </div>
  );
}

/** «Как считаем» by the community: for Chabad — the full note, for the others — their rule and the accuracy. */
export function minhagNote(t: ReturnType<typeof useI18n>['t'], minhag: ClockSettings['minhag']) {
  return minhag === 'chabad' ? t('clock.note') : `${t(`clock.minhag.d.${minhag}` as MessageKey)} ${t('clock.noteAcc')}`;
}

export function ClockLegend() {
  const { t } = useI18n();
  return (
    <>
      <h3>{t('clock.legend.t')}</h3>
      <ul className="clk-legend">
        {(['l1', 'l2', 'l3', 'l4', 'l5'] as const).map((k) => (
          <li key={k}>{t(`clock.legend.${k}` as MessageKey)}</li>
        ))}
      </ul>
      <p className="clk-note">📅 {t('clock.cal.hint')}</p>
      <p className="clk-note">{t('clock.kl.help')}</p>
    </>
  );
}

// ——— Shabbat: Mevarchim and the seventh hour ———

function moladText(m: Mevarchim, t: ReturnType<typeof useI18n>['t'], lang: string) {
  const day = noon(isoOfHdate(m));
  const dayText = new Intl.DateTimeFormat(lang, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(day);
  return t('clock.mev.molad', { day: dayText, time: `${m.molad.hour}:${String(m.molad.minutes).padStart(2, '0')}`, parts: t('clock.mev.parts', { n: m.molad.chalakim }) });
}
const isoOfHdate = (m: Mevarchim) => {
  const g = m.molad.hdate.greg();
  return `${g.getFullYear()}-${String(g.getMonth() + 1).padStart(2, '0')}-${String(g.getDate()).padStart(2, '0')}`;
};

export function MevarchimPill({ m, onClick }: { m: Mevarchim; onClick: () => void }) {
  const { t, locale, ui } = useI18n();
  return (
    <button type="button" className="clk2-pill" onClick={onClick}>
      <span aria-hidden="true">🌒</span>
      <span>
        <b>
          {t('clock.mev.t')} · {monthName(m.month, m.year, ui)}
        </b>
        <small>{moladText(m, t, uiLang(locale))}</small>
      </span>
      <Icon name="chevron" size={16} />
    </button>
  );
}

export function MevarchimBlock({ m, minhag }: { m: Mevarchim; minhag: ClockSettings['minhag'] }) {
  const { t, locale, ui } = useI18n();
  const lang = uiLang(locale);
  const days = m.roshChodesh.map((d) => new Intl.DateTimeFormat(lang, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(noon(d))).join(' · ');
  return (
    <div className="clk-mev">
      <h3>🌒 {t('clock.mev.t')}</h3>
      <p>{t('clock.mev.bless', { month: monthName(m.month, m.year, ui) })}</p>
      <p className="clk-mev-molad">{moladText(m, t, lang)}</p>
      <p>{t('clock.mev.rc', { days })}</p>
      <p className="clk-note">{t('clock.mev.note')}</p>
      {minhag === 'chabad' && <p className="clk-note">{t('clock.mev.tehillim')}</p>}
    </div>
  );
}

/** The seventh hour of the night of Shabbat: from … to … (Chabad only; until it is over). */
export function SeventhHour({ friday, spot, now }: { friday: string; spot: Spot; now: Date }) {
  const { t, locale } = useI18n();
  if ((spot.minhag ?? 'chabad') !== 'chabad') return null;
  const h = seventhHour(friday, spot);
  if (now >= h.to) return null;
  const hm = (d: Date) => fmtIn(uiLang(locale), spot.zone, { hour: '2-digit', minute: '2-digit' }).format(d);
  return (
    <div className="clk-h7">
      <span aria-hidden="true">🍷</span>
      <span>
        <b>{t('clock.h7.t')}</b>
        <small>{t('clock.h7.note')}</small>
      </span>
      <time>
        {hm(h.from)}–{hm(h.to)}
      </time>
    </div>
  );
}

// ——— one's own alarms and the meat → dairy timer ———

export function MoreAlarms({ spot, now, onOpen }: { spot: Spot | null; now: Date; onOpen: (id: `c${number}`) => void }) {
  const { t, locale } = useI18n();
  const [, redraw] = useState(0);
  useEffect(() => {
    const on = () => redraw((n) => n + 1);
    window.addEventListener(ALARM_EVENT, on);
    return () => window.removeEventListener(ALARM_EVENT, on);
  }, []);
  const ids = customIds();
  const lang = uiLang(locale);
  return (
    <section className="clk-more">
      <h3>{t('clock.more')}</h3>
      {ids.map((id) => {
        const a = loadAlarm(id);
        const next = a.on && spot ? nextRing(a, now, spot) : null;
        return (
          <div key={id} className="clk-more-row">
            <button type="button" onClick={() => onOpen(id)}>
              <small>{t('clock.alarmN', { n: Number(id.slice(1)) + 1 })}</small>
              <b>{a.mode === 'shma' ? t('clock.beforeMin', { n: a.before }) : `${String(a.h).padStart(2, '0')}:${String(a.m).padStart(2, '0')}`}</b>
              {next && <small>{fmtIn(lang, spot!.zone, { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(next.at)}</small>}
            </button>
            <label className="clk-switch">
              <input type="checkbox" checked={a.on} disabled={!spot} onChange={(e) => saveAlarm({ ...a, on: e.target.checked }, id)} aria-label={t('clock.alarmN', { n: Number(id.slice(1)) + 1 })} />
              <span aria-hidden="true" />
            </label>
          </div>
        );
      })}
      {ids.length < 10 && (
        <button
          type="button"
          className="btn ghost"
          onClick={() => {
            const id = addCustom();
            if (id) onOpen(id);
          }}
        >
          ＋ {t('clock.add')}
        </button>
      )}
    </section>
  );
}

export function KashrutCard({ spot }: { spot: Spot | null }) {
  const { t, locale } = useI18n();
  const [at, setAt] = useState(kashrutAt);
  useEffect(() => {
    const on = () => setAt(kashrutAt());
    window.addEventListener(ALARM_EVENT, on);
    return () => window.removeEventListener(ALARM_EVENT, on);
  }, []);
  const running = at > Date.now();
  const deferred = kashrutDeferred() && !(spot && restAt(new Date(), spot));
  const hm = (d: Date) => fmtIn(uiLang(locale), spot?.zone ?? 'UTC', { hour: '2-digit', minute: '2-digit' }).format(d);
  return (
    <section className="clk-kash">
      <h3>🍖 → 🥛 {t('clock.kash.t')}</h3>
      <p className="clk-set-l">{t('clock.kash.interval')}</p>
      {deferred && (
        <p className="clk-warn" onClick={clearKashrutDeferred}>
          {t('clock.kash.deferred')}
        </p>
      )}
      {running ? (
        <>
          <p className="clk-kash-until">{t('clock.kash.until', { time: hm(new Date(at)) })}</p>
          <button type="button" className="btn ghost" onClick={() => (stopKashrut(), setAt(0))}>
            {t('clock.kash.cancel')}
          </button>
        </>
      ) : (
        <button type="button" className="btn" onClick={() => (startKashrut(), setAt(kashrutAt()))}>
          {t('clock.kash.start')}
        </button>
      )}
      <p className="clk-note">{t('clock.kash.note')}</p>
    </section>
  );
}

// ——— the Jewish calendar ———

const KIND_COLOR: Record<CalKind, string> = {
  holiday: 'var(--gold)',
  erev: 'var(--gold-deep)',
  fast: 'var(--bad)',
  minor: 'var(--tchelet-deep)',
  roshChodesh: 'var(--tchelet)',
  chabad: 'var(--plum-deep)',
  chanukah: 'var(--gold)',
  omer: 'var(--muted)',
  parsha: 'var(--ink-2)',
  special: 'var(--ink-2)',
};
const marked = (e: CalEvent) => e.kind !== 'parsha' && e.kind !== 'omer' && e.kind !== 'special';

export function CalendarPanel({ spot, now }: { spot: Spot | null; now: Date }) {
  const { t, locale, ui } = useI18n();
  const lang = uiLang(locale);
  const zone = spot?.zone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
  const il = spot?.il ?? false;
  const minhag = spot?.minhag ?? 'chabad';
  // after sunset — already tomorrow's Jewish day
  const civil = isoIn(now, zone);
  const sunset = spot ? timesOf(civil, spot).sunset : null;
  const today = sunset && now >= sunset ? addDays(civil, 1) : civil;
  const [anchor, setAnchor] = useState(today);
  const [sel, setSel] = useState(today);
  const month = useMemo(() => monthOf(anchor, il, minhag), [anchor, il, minhag]);
  const first = month[0];
  const last = month[month.length - 1];
  const day = useMemo(() => calDay(sel, il, minhag), [sel, il, minhag]);
  const coming = useMemo(() => upcoming(today, il, minhag), [today, il, minhag]);
  const lead = noon(first.iso).getUTCDay();
  const cells: (CalDay | null)[] = [...Array<null>(lead).fill(null), ...month];
  const civilMonth = (iso: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(lang, { timeZone: 'UTC', ...o }).format(noon(iso));
  const range =
    civilMonth(first.iso, { month: 'long', year: 'numeric' }) === civilMonth(last.iso, { month: 'long', year: 'numeric' })
      ? civilMonth(first.iso, { month: 'long', year: 'numeric' })
      : `${civilMonth(first.iso, { month: 'long' })} — ${civilMonth(last.iso, { month: 'long', year: 'numeric' })}`;
  const weekNames = Array.from({ length: 7 }, (_, d) => new Intl.DateTimeFormat(lang, { weekday: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(2026, 10, 15 + d))));
  const days = (iso: string) => Math.round((noon(iso).getTime() - noon(today).getTime()) / 86_400_000);
  return (
    <div className="clk-cal">
      <div className="clk-cal-head">
        <button type="button" className="clk-cal-nav" aria-label={t('clock.cal.prev')} onClick={() => setAnchor(prevMonth(anchor))}>
          ‹
        </button>
        <div>
          <b>
            {monthName(first.hd.getMonth(), first.hd.getFullYear(), ui)} {first.hd.getFullYear()}
          </b>
          <small>{range}</small>
        </div>
        <button type="button" className="clk-cal-nav" aria-label={t('clock.cal.next')} onClick={() => setAnchor(nextMonth(anchor))}>
          ›
        </button>
      </div>
      {(sel !== today || !month.some((d) => d.iso === today)) && (
        <button type="button" className="clk-cal-today" onClick={() => (setAnchor(today), setSel(today))}>
          ⟲ {t('clock.cal.today')}
        </button>
      )}
      <div className="clk-cal-grid" role="grid">
        {weekNames.map((w, i) => (
          <span key={w} className={`clk-cal-wd${i === 6 ? ' sh' : ''}`}>
            {w}
          </span>
        ))}
        {cells.map((d, i) =>
          d ? (
            <button
              key={d.iso}
              type="button"
              className={`clk-cal-day${d.iso === today ? ' today' : ''}${d.iso === sel ? ' sel' : ''}${d.holy ? (noon(d.iso).getUTCDay() === 6 ? ' sh' : ' hol') : ''}`}
              onClick={() => setSel(d.iso)}
              aria-pressed={d.iso === sel}
            >
              <b>{d.hd.getDate()}</b>
              <small>{noon(d.iso).getUTCDate() === 1 ? civilMonth(d.iso, { day: 'numeric', month: 'short' }) : noon(d.iso).getUTCDate()}</small>
              <span className="dots">
                {[...new Set(d.events.filter(marked).map((e) => KIND_COLOR[e.kind]))].slice(0, 3).map((c) => (
                  <i key={c} style={{ background: c }} />
                ))}
              </span>
            </button>
          ) : (
            <span key={`x${i}`} />
          ),
        )}
      </div>
      <DayDetails day={day} spot={spot} />
      <h3>{t('clock.cal.upcoming')}</h3>
      <ul className="clk-cal-list">
        {coming.map(([iso, e]) => {
          const n = days(iso);
          const hd = hebrewDayMonth(iso, ui);
          return (
            <li key={iso + e.key}>
              <button type="button" onClick={() => (setAnchor(iso), setSel(iso))}>
                <i style={{ background: KIND_COLOR[e.kind] }} />
                <span>
                  <b>{eventName(e, ui, true)}</b>
                  <small>
                    {hd.day} {hd.month} · {civilMonth(iso, { weekday: 'short', day: 'numeric', month: 'short' })}
                  </small>
                </span>
                <em>{n === 0 ? t('clock.cal.todayWord') : n === 1 ? t('clock.cal.tomorrow') : t('clock.cal.inDays', { n })}</em>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function DayDetails({ day, spot }: { day: ReturnType<typeof calDay>; spot: Spot | null }) {
  const { t, locale, ui } = useI18n();
  const lang = uiLang(locale);
  const hd = hebrewDayMonth(day.iso, ui);
  const rows: { label: string; at: Date | null; color: string; icon?: string }[] = [];
  let note: string | null = null;
  if (spot) {
    const times = timesOf(day.iso, spot);
    const ids: TimeId[] = ['alot', 'misheyakir', 'sunrise', 'shma', 'tefila', 'chatzot', 'minchaKetana', 'mincha', 'tzeit'];
    for (const id of ids) if (times[id]) rows.push({ label: t(`clock.t.${id}` as MessageKey), at: times[id], color: COLOR[id] });
    if (isErevPesach(day.iso) && (spot.minhag ?? 'chabad') === 'chabad') {
      const b = dayTimes(day.iso, spot.lat, spot.lon, spot.zone).biurChametz;
      if (b) rows.push({ label: t('clock.t.biurChametz'), at: new Date(Math.floor(b.getTime() / MIN) * MIN), color: 'var(--bad-deep)' });
    }
    const tr = candleTransition(day.iso, spot.il);
    if (tr === 'beforeSunset') {
      const c = shabbatSpan(day.iso, addDays(day.iso, 1), spot).candles;
      if (c) rows.push({ label: t('calendar.lighting'), at: c, color: 'var(--gold-deep)', icon: '🕯️' });
    } else if (tr === 'afterNightfall') {
      const prevEnd = shabbatSpan(addDays(day.iso, -1), day.iso, spot).end;
      if (prevEnd) rows.push({ label: t('clock.cal.candlesAfter'), at: prevEnd, color: 'var(--gold-deep)', icon: '🕯️' });
      else note = t('clock.polarShabbat');
    }
    if (day.holy && !calDay(addDays(day.iso, 1), spot.il).holy) {
      const end = shabbatSpan(addDays(day.iso, -1), day.iso, spot).end;
      if (end) rows.push({ label: t('calendar.havdalah'), at: end, color: 'var(--gold-deep)', icon: '✨' });
      else note = t('clock.polarShabbat');
    }
    rows.sort((a, b) => (a.at?.getTime() ?? 0) - (b.at?.getTime() ?? 0));
    if (!times.sunrise || !times.mincha) note = t('clock.polar');
    else if (!times.tzeit) note = note ?? t('clock.polarNight');
  }
  const hm = (d: Date) => fmtIn(lang, spot?.zone ?? 'UTC', { hour: '2-digit', minute: '2-digit' }).format(d);
  return (
    <div className="clk-cal-det">
      <p className="clk-cal-big">
        <b>{hd.day}</b> {hd.month} {hd.year}
      </p>
      <p className="clk-cal-sub">
        <span className="he" lang="he" dir="rtl">
          {hebrewDateText(day.iso).replace(/[֑-ׇ]/g, '')}
        </span>{' '}
        · {new Intl.DateTimeFormat(lang, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(noon(day.iso))}
      </p>
      {day.events.map((e) => (
        <p key={e.key + (e.n ?? '')} className={`clk-cal-ev${e.kind === 'holiday' || e.kind === 'parsha' ? ' b' : ''}`}>
          <i style={{ background: KIND_COLOR[e.kind] }} />
          {e.kind === 'parsha' ? t('clock.cal.parsha', { name: eventName(e, ui) }) : eventName(e, ui)}
        </p>
      ))}
      {rows.length > 0 && (
        <ul className="clk-cal-times">
          {rows.map((r) => (
            <li key={r.label}>
              <span className="ic">{r.icon ?? <i style={{ background: r.color }} />}</span>
              <span>{r.label}</span>
              <time style={{ color: r.color }}>{r.at ? hm(r.at) : ''}</time>
            </li>
          ))}
        </ul>
      )}
      {note && <p className="clk-warn">{note}</p>}
    </div>
  );
}

// ——— the compass: Kiddush Levana and the way to Jerusalem ———

export function MoonPill({ kl, onClick }: { kl: KlNow; onClick: () => void }) {
  const { t, ui } = useI18n();
  const hd = hebrewDayMonth(kl.iso, ui);
  return (
    <button type="button" className="clk2-pill moon" onClick={onClick}>
      <span aria-hidden="true">🌙</span>
      <span>
        <b>
          {t('clock.kl.t')} · {hd.day} {hd.month}
        </b>
        <small>{moonLine(kl.moon, t, ui)}</small>
      </span>
      <Icon name="chevron" size={16} />
    </button>
  );
}

function moonLine(m: MoonPosition, t: ReturnType<typeof useI18n>['t'], ui: string) {
  return m.altitude <= 0 ? t('clock.kl.below') : t('clock.kl.moon', { dir: compassName(m.azimuth, ui), az: Math.round(m.azimuth) % 360, alt: Math.round(m.altitude) });
}

export function CompassPanel({ spot, startMoon }: { spot: Spot; startMoon: boolean }) {
  const { t, locale, ui } = useI18n();
  const [moonMode, setMoonMode] = useState(startMoon);
  const [now, setNow] = useState(() => new Date());
  const [heading, setHeading] = useState<Heading | null>(null);
  const [state, setState] = useState<'off' | 'on' | 'none'>('off');
  const [stop, setStop] = useState<(() => void) | null>(null);
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 5000);
    return () => clearInterval(id);
  }, []);
  useEffect(() => () => stop?.(), [stop]);
  const turnOn = async () => {
    const s = await startCompass((h) => {
      if (h) setHeading(h), setState('on');
      else setState((x) => (x === 'on' ? x : 'none'));
    });
    setStop(() => s);
    setState((x) => (x === 'off' ? 'on' : x));
  };
  const moon = moonPosition(now, spot.lat, spot.lon);
  const kl = klNow(now, spot);
  const jer = jerusalemBearing(spot.lat, spot.lon);
  const target = moonMode ? moon.azimuth : jer.azimuth;
  const delta = heading ? Math.round(((target - heading.deg + 540) % 360) - 180) : null;
  const near = moonMode ? 8 : 5;
  const big = moonMode && moon.altitude <= 0
    ? t('clock.kl.below')
    : delta === null
      ? t('clock.kl.face', { dir: compassName(target, ui), az: Math.round(target) % 360 })
      : Math.abs(delta) <= near
        ? moonMode ? t('clock.kl.ahead', { alt: Math.round(moon.altitude) }) : t('clock.jer.ahead')
        : delta < 0 ? t('clock.kl.left', { n: -delta }) : t('clock.kl.right', { n: delta });
  const rot = heading?.deg ?? 0;
  const card = ui === 'ru' ? ['С', 'В', 'Ю', 'З'] : ui === 'uk' ? ['Пн', 'Сх', 'Пд', 'Зх'] : ui === 'de' ? ['N', 'O', 'S', 'W'] : ui === 'he' ? ['צ', 'מז', 'ד', 'מע'] : ['N', 'E', 'S', 'W'];
  const polar = (a: number, r: number) => [100 + r * Math.sin((a * Math.PI) / 180), 100 - r * Math.cos((a * Math.PI) / 180)];
  const [tx, ty] = polar(target - rot, 70);
  const end = moonMode ? (kl ? kl.end : klWindow(isoIn(now, spot.zone), spot.minhag).end) : null;
  const untilText = (d: Date) => fmtIn(uiLang(locale), spot.zone, { weekday: 'short', day: 'numeric', month: '2-digit', hour: '2-digit', minute: '2-digit' }).format(d);
  return (
    <div className="clk-compass">
      <div className="clk-chips" role="tablist">
        <button type="button" role="tab" aria-selected={!moonMode} className={!moonMode ? 'on' : ''} onClick={() => setMoonMode(false)}>
          🕍 {t('clock.compass.jer')}
        </button>
        <button type="button" role="tab" aria-selected={moonMode} className={moonMode ? 'on' : ''} onClick={() => setMoonMode(true)}>
          🌙 {t('clock.compass.moon')}
        </button>
      </div>
      <p className={`clk-compass-big${delta !== null && Math.abs(delta) <= near ? ' ok' : ''}`}>{big}</p>
      <svg className="clk-rose" viewBox="0 0 200 200" role="img" aria-label={big} direction="ltr">
        <circle cx="100" cy="100" r="88" className="rim" />
        <g transform={`rotate(${-rot} 100 100)`}>
          {Array.from({ length: 72 }, (_, i) => {
            const [x1, y1] = polar(i * 5, i % 18 === 0 ? 76 : i % 2 ? 84 : 80);
            const [x2, y2] = polar(i * 5, 88);
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} className="tick" />;
          })}
          {card.map((c, i) => {
            const [x, y] = polar(i * 90, 64);
            return (
              <text key={c} x={x} y={y} textAnchor="middle" dominantBaseline="central" className={i === 0 ? 'n' : ''} transform={`rotate(${rot} ${x} ${y})`}>
                {c}
              </text>
            );
          })}
        </g>
        <line x1="100" y1="100" x2={tx} y2={ty} className={`arrow${moonMode ? ' moon' : ''}`} />
        <circle cx={tx} cy={ty} r="7" className={`tip${moonMode ? ' moon' : ''}`} />
        <path d="M100 6 l-5 9 h10 z" className="top" />
      </svg>
      {moonMode ? (
        <>
          <p>
            {moonLine(moon, t, ui)} · {t('clock.kl.illum', { n: Math.round(moon.illumination * 100) })}
          </p>
          <p className={kl ? 'clk-gold' : 'clk-note'}>{kl && end ? t('clock.kl.until', { time: untilText(end) }) : t('clock.kl.notTonight')}</p>
        </>
      ) : (
        <p>{t('clock.jer.dir', { dir: compassName(jer.azimuth, ui), az: Math.round(jer.azimuth) % 360, km: Math.round(jer.km).toLocaleString(uiLang(locale)) })}</p>
      )}
      {state === 'off' && hasCompass() && (
        <button type="button" className="btn" onClick={() => void turnOn()}>
          <Icon name="compass" size={18} /> {t('clock.compassOn')}
        </button>
      )}
      {state === 'off' && <p className="clk-note">{t('clock.compassNote')}</p>}
      {(state === 'none' || !hasCompass()) && <p className="clk-note">{t('clock.kl.nosensor')}</p>}
      {state === 'on' && <p className="clk-note">{t(moonMode ? 'clock.kl.hold' : 'clock.jer.hold')}</p>}
      {heading?.low && <p className="clk-warn">{t('clock.kl.calibrate')}</p>}
      <p className="clk-note">
        {moonMode ? t(spot.minhag === 'litvish' ? 'clock.kl.noteLitvish' : spot.minhag === 'sefardi' ? 'clock.kl.noteSefardi' : 'clock.kl.note') : t('clock.jer.note')}
      </p>
    </div>
  );
}
