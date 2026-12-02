import { useMemo, useState } from 'react';
import { useI18n } from '../i18n';
import { uiLang } from '../i18n/uiLang';
import type { MessageKey } from '../i18n/locales/ru';
import { jewishDate } from '../core/hebrewDate';
import { todayIso } from '../core/habit';
import { monthReport, reportMonths, shiftMonth, type DayStatus, type MonthReport, type ReportCourse, type ReportDay, type ReportInput } from '../core/studyReport';

export const COL: Record<ReportCourse, MessageKey> = {
  turim: 'rep.col.turim',
  rebbe: 'rep.col.rebbe',
  neviim: 'rep.col.neviim',
  ketuvim: 'rep.col.ketuvim',
  hemshech: 'rep.col.hemshech',
  rambam: 'rep.col.rambam',
  tanya: 'rep.col.tanya',
};
const pct = (a: number, b: number) => (b ? Math.round((100 * a) / b) : 0);
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const at = (iso: string) => new Date(`${iso}T12:00:00Z`);

/** «ноябрь 2026» — `title`: с большой буквы, для заголовка. */
export function useMonthName() {
  const { locale } = useI18n();
  return (month: string, title = false) => {
    const s = new Intl.DateTimeFormat(uiLang(locale), {
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    })
      .format(at(`${month}-15`))
      .replace(/\s?г\.$/, '');
    return title ? cap(s) : s;
  };
}

/** The month in one sentence: congratulations, or how many study days were missed (`over` — the month has ended). */
export function MonthVerdict({ r, over }: { r: MonthReport; over: boolean }) {
  const { t } = useI18n();
  if (!r.learnDays || !r.studied) return null;
  const missed = r.learnDays - r.studied;
  if (!missed)
    return (
      <p className="rep-verdict perfect">
        <span aria-hidden="true">🏆</span> {t(over ? 'rep.v.perfect' : 'rep.v.soFar', { n: r.studied })}
      </p>
    );
  return (
    <p className="rep-verdict missed">
      {t('rep.v.line', { done: r.studied, all: r.learnDays })} <b>{t('rep.v.missedN', { n: missed })}</b>
    </p>
  );
}

function statusOf(d: ReportDay, today: string): DayStatus | 'today' {
  return d.date === today && d.status === 'future' ? 'today' : d.status;
}

/** «Отчёт по дням»: календарь месяца, итог по курсам и таблица «дата × курс». */
export function AcademyReport({ month, input }: { month: string; input: ReportInput }) {
  const { t, locale } = useI18n();
  const lang = uiLang(locale);
  const monthName = useMonthName();
  const today = input.today ?? todayIso();
  const months = useMemo(() => reportMonths(today), [today]);
  const r = useMemo(() => monthReport(month, input), [month, input]);
  const [pick, setPick] = useState<string | null>(null);
  const sel = r.days.find((d) => d.date === (pick ?? (r.days.some((d) => d.date === today) ? today : null)));
  const prev = shiftMonth(month, -1);
  const next = shiftMonth(month, 1);
  const weekday = new Intl.DateTimeFormat(lang, {
    weekday: 'short',
    timeZone: 'UTC',
  });
  const dayLong = new Intl.DateTimeFormat(lang, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  });
  const dayShort = new Intl.DateTimeFormat(lang, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });
  // the week starts on Sunday, as the Jewish week
  const lead = at(r.days[0].date).getUTCDay();
  const rows = r.days.filter((d) => d.date <= today && d.status !== 'before');
  const label = (s: DayStatus | 'today') => t(`rep.s.${s}` as MessageKey);

  return (
    <section className="rep" aria-label={t('rep.title', { month: monthName(month) })}>
      <div className="rep-month">
        {months.includes(prev) ? (
          <a className="rep-nav" href={`#/academy/report/${prev}`} aria-label={t('rep.prev')}>
            ‹
          </a>
        ) : (
          <span className="rep-nav off" aria-hidden="true">
            ‹
          </span>
        )}
        <h2>{t('rep.title', { month: monthName(month, true) })}</h2>
        {months.includes(next) ? (
          <a className="rep-nav" href={`#/academy/report/${next}`} aria-label={t('rep.next')}>
            ›
          </a>
        ) : (
          <span className="rep-nav off" aria-hidden="true">
            ›
          </span>
        )}
      </div>

      <MonthVerdict r={r} over={month < today.slice(0, 7)} />

      <div className="rep-sum">
        <div className="rep-big">
          <b>
            {r.studied}
            <small> / {r.learnDays}</small>
          </b>
          <span>{t('rep.studied')}</span>
          <span className="ac-bar" aria-hidden="true">
            <span style={{ width: `${pct(r.studied, r.learnDays)}%` }} />
          </span>
        </div>
        <div className="rep-big">
          <b>{r.bestRun}</b>
          <span>{t('rep.bestRun')}</span>
        </div>
        {r.courses.map((c) => {
          const x = r.perCourse[c];
          if (!x?.total) return null;
          return (
            <div key={c} className={`rep-c rc-${c}`}>
              <span>{t(COL[c])}</span>
              <b>{t('rep.ofCourse', { done: x.done, total: x.total })}</b>
              <span className="ac-bar" aria-hidden="true">
                <span style={{ width: `${pct(x.done, x.total)}%` }} />
              </span>
            </div>
          );
        })}
      </div>

      <h3 className="rep-h3">{t('rep.calendar')}</h3>
      <div className="rep-calwrap">
        <div>
          <div className="rep-cal" role="grid">
            {Array.from({ length: 7 }, (_, k) => (
              <span key={`w${k}`} className="rep-wd" role="columnheader">
                {weekday.format(at(`2026-11-${String(k + 1).padStart(2, '0')}`))}
              </span>
            ))}
            {Array.from({ length: lead }, (_, k) => (
              <span key={`e${k}`} aria-hidden="true" />
            ))}
            {r.days.map((d) => {
              const s = statusOf(d, today);
              const done = d.items.filter((x) => x.done).length;
              return (
                <button
                  key={d.date}
                  type="button"
                  role="gridcell"
                  className={`rep-day s-${s}${d.rest ? ' rest' : ''}${sel?.date === d.date ? ' on' : ''}`}
                  aria-pressed={sel?.date === d.date}
                  aria-label={`${dayLong.format(at(d.date))} — ${label(s)}`}
                  onClick={() => setPick(d.date)}
                >
                  <b>{Number(d.date.slice(8))}</b>
                  {d.items.length > 0 && s !== 'future' && s !== 'before' && (
                    <small>
                      {done}/{d.items.length}
                    </small>
                  )}
                </button>
              );
            })}
          </div>
          <ul className="rep-legend">
            {(['studied', 'repaired', 'missed', 'rest', 'today'] as const).map((s) => (
              <li key={s}>
                <i className={`s-${s}`} aria-hidden="true" /> {label(s)}
              </li>
            ))}
          </ul>
        </div>

        {sel ? (
          <div className="rep-detail">
            <h4>
              {cap(dayLong.format(at(sel.date)))} <small>· {jewishDate(sel.date)}</small>
            </h4>
            <p className={`rep-st s-${statusOf(sel, today)}`}>{label(statusOf(sel, today))}</p>
            {sel.items.length ? (
              <ul>
                {sel.items.map((it) => (
                  <li key={it.course} className={it.done ? 'ok' : ''}>
                    <span>{it.done ? '✓' : sel.date > today ? '·' : '✗'}</span> {t(COL[it.course])}
                    <a href={it.href}>{it.done || sel.date > today ? t('rep.open') : t('rep.read')} →</a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="ac-note">{t('rep.nothing')}</p>
            )}
          </div>
        ) : (
          <p className="rep-detail rep-hint">{t('rep.pick')}</p>
        )}
      </div>

      {rows.length > 0 && r.courses.length > 0 && (
        <details className="rep-tablebox" open>
          <summary>{t('rep.table')}</summary>
          <div className="rep-scroll">
            <table className="rep-table">
              <thead>
                <tr>
                  <th scope="col">{t('rep.date')}</th>
                  <th scope="col">{t('rep.learned')}</th>
                  {r.courses.map((c) => (
                    <th key={c} scope="col">
                      {t(COL[c])}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((d) => {
                  const s = statusOf(d, today);
                  return (
                    <tr key={d.date} className={d.rest ? 'rest' : ''}>
                      <th scope="row">{dayShort.format(at(d.date))}</th>
                      <td className={`s-${s}`}>{s === 'studied' || s === 'repaired' ? '✓' : s === 'missed' ? '✗' : s === 'rest' ? '—' : ''}</td>
                      {r.courses.map((c) => {
                        const it = d.items.find((x) => x.course === c);
                        return (
                          <td key={c} className={it ? (it.done ? 'ok' : 'no') : ''}>
                            {it ? (
                              it.done ? (
                                '✓'
                              ) : (
                                <a href={it.href} aria-label={`${t(COL[c])}: ${t('rep.read')}`}>
                                  ✗
                                </a>
                              )
                            ) : (
                              ''
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </details>
      )}

      <p className="ac-note rep-note">{t('rep.note')}</p>
      <p className="no-print">
        <button type="button" className="btn ghost" onClick={() => window.print()}>
          🖨 {t('rep.print')}
        </button>
      </p>
    </section>
  );
}
