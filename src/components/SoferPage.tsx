import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { useI18n } from '../i18n';
import { TopBar } from './TopBar';
import { Colophon } from './Colophon';
import { AddCourse } from './AddCourse';
import { civilDate, jewishDate } from '../core/hebrewDate';
import { localToday } from '../core/tanakh';
import { setOtherPage } from '../core/assistant';
import { heNum, slideSrc, type Slide } from '../core/rambam';
import { SOFER_TRACKS, dateOfDay, dayOn, loadPlan, loadSoferSlides, loadUnit, slice, useSoferDone, useSoferTracks, type SoferDay, type SoferPlan, type SoferTrack, type SoferUnit } from '../core/sofer';
import { useFocus, useSlideSync } from './slideSync';

/** the text keeps only <b> (scripts/fetch-sofer.py) — shown without innerHTML */
function Bold({ html }: { html: string }) {
  const out: ReactNode[] = [];
  html.split(/(<b>.*?<\/b>)/).forEach((p, i) => {
    if (!p) return;
    const m = /^<b>(.*)<\/b>$/.exec(p);
    out.push(m ? <b key={i}>{m[1]}</b> : p.replace(/<[^>]*>/g, ''));
  });
  return <>{out}</>;
}

const h1Of = (u: SoferUnit) => (u.src === 'mb' ? 'sofer.h1Mb' : u.src === 'sah' ? (u.id === 'ar36' ? 'sofer.h1Sah' : 'sofer.h1Tef') : 'sofer.h1');
const creditOf = (u: SoferUnit) => (u.src === 'mb' ? 'sofer.creditMb' : u.src === 'sah' ? 'sofer.creditSah' : 'sofer.credit');
const TRACK_LABEL = { ar: 'sofer.trackAr', mb: 'sofer.trackMb' } as const;

/** the portions of the chosen parallel tracks on a day (owner, 17.12.2026: «параллельно и выбрать по желанию») — text alone */
function useExtras(plan: SoferPlan | null | undefined, chosen: SoferTrack[], day: number) {
  const parts = (plan?.tracks ?? []).filter((tr) => chosen.includes(tr.id)).flatMap((tr) => (tr.days[day - 1] ?? []).map((d) => ({ track: tr.id, d })));
  const key = parts.map((p) => p.d.u).join();
  const [units, setUnits] = useState<Record<string, SoferUnit | null>>({});
  useEffect(() => {
    let live = true;
    for (const id of new Set(parts.map((p) => p.d.u)))
      if (!(id in units)) loadUnit(id).then((u) => live && setUnits((x) => ({ ...x, [id]: u })));
    return () => {
      live = false;
    };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return parts.map((p) => ({ ...p, unit: units[p.d.u] }));
}

function Extra({ unit, d }: { unit: SoferUnit; d: SoferDay }) {
  const { t } = useI18n();
  const sections = slice(unit, d);
  return (
    <section className="sofer-extra">
      <h2 className="sofer-extra-h">{t(h1Of(unit))}</h2>
      <p className="rm-he he" lang="he">
        {unit.where} · {unit.title}
      </p>
      {sections.map((s) => (
        <div key={s.n} className="sc-sec" lang="he" dir="rtl">
          {s.parts.map((p, i) => (
            <p key={i} className="he">
              {i === 0 && (
                <>
                  <b className="rm-n sofer-n">{s.letter}</b>{' '}
                </>
              )}
              <Bold html={p} />
            </p>
          ))}
        </div>
      ))}
      <p className="rm-credit">{t(creditOf(unit), { n: unit.id.replace(/\D/g, '') })}</p>
    </section>
  );
}

/**
 * `#/sofer[/<day>]` — «Курс сойфера» (src/core/sofer.ts): «Кесет ґа-Софер» and the Alter Rebbe's forms of the letters in
 * 77 study days; by choice, in parallel — the Alter Rebbe 32 and the Mishnah Berurah 36 and 32 (tracks, 17.12.2026). The layout of «Мишне Тора — глава в день»: the Hebrew text on the right, the slides of the siman on the left,
 * following each other (slideSync, `data-h` — the se'if). A unit without slides yet — the text alone.
 */
export function SoferPage({ day: asked }: { day?: number }) {
  const { t, locale } = useI18n();
  const today = localToday();
  const [plan, setPlan] = useState<SoferPlan | null | undefined>(undefined);
  const [unit, setUnit] = useState<SoferUnit | null | undefined>(undefined);
  const [slides, setSlides] = useState<Slide[] | null>(null);
  const [done, mark] = useSoferDone();
  const [chosen, choose] = useSoferTracks();
  const focus = useFocus();
  const total = plan?.days.length ?? 0;
  const day = Math.max(1, Math.min(total || 1, asked ?? dayOn(today)));
  const entry = plan?.days[day - 1];
  const { active, lit, textBox, track, aside, goSlide, onTrack, openUnit } = useSlideSync(slides, `${entry?.u}:${day}`);

  useEffect(() => {
    loadPlan().then(setPlan);
  }, []);
  useEffect(() => {
    if (!entry) return;
    let live = true;
    setUnit(undefined);
    setSlides(null);
    loadUnit(entry.u).then((u) => live && setUnit(u));
    loadSoferSlides(entry.u).then((s) => live && setSlides(s));
    return () => {
      live = false;
    };
  }, [entry?.u]);

  const sections = unit && entry ? slice(unit, entry) : [];
  const extras = useExtras(plan, chosen, day);
  const hasTracks = !!plan?.tracks?.length;
  const date = total ? dateOfDay(day) : today;
  useEffect(() => {
    document.title = `${t('sofer.title')} · ${t('sofer.dayOf', { n: day, m: total || 77 })} · ${t('app.title')}`;
  }, [day, total, t]);
  useEffect(() => {
    if (!unit || !sections.length) return;
    setOtherPage({
      kind: 'hemshech',
      context: () =>
        `Page: «Курс сойфера» — the laws of a sofer, day ${day} of ${total}: ${unit.where} — ${unit.title}. Hebrew text (${unit.src === 'sah' ? 'Shulchan Arukh HaRav of the Alter Rebbe, Kehot' : unit.src === 'mb' ? 'Mishnah Berurah of the Chafetz Chaim' : 'Keset HaSofer, R. Shlomo Ganzfried, 1871'}).\n\n` +
        sections.map((s) => `${s.letter}. ${s.title ? s.title + '\n' : ''}${s.parts.join(' ').replace(/<[^>]*>/g, '')}`).join('\n\n') +
        extras.map((x) => (x.unit ? `\n\nAlso today (a parallel track): ${x.unit.where} — ${x.unit.title}\n` + slice(x.unit, x.d).map((s) => `${s.letter}. ${s.parts.join(' ').replace(/<[^>]*>/g, '')}`).join('\n\n') : '')).join('') +
        (slides ? `\n\nThe project's slides explaining it:\n${slides.map((s) => `[${s.hl ? s.hl.join('–') : '—'}] ${s.title}: ${s.text}`).join('\n')}` : ''),
    });
    return () => setOtherPage(null);
  }, [unit, slides, day, extras.map((x) => x.d.u + !!x.unit).join()]); // eslint-disable-line react-hooks/exhaustive-deps

  const imgOf = (img: string) => slideSrc(`sofer-${entry?.u}`, img);
  const labelOf = (n: number) => unit?.sections.find((s) => s.n === n)?.letter ?? heNum(n);
  const unitLabel = (hl: [number, number]) => (hl[0] === hl[1] ? labelOf(hl[0]) : `${labelOf(hl[0])}–${labelOf(hl[1])}`);
  const isDone = (done[day] ?? 0) > 0;
  const todayDay = dayOn(today);

  return (
    <>
      <TopBar title={t('sofer.title')} />
      <div className="wrap tk rm">
        {total > 0 && (
          <nav className="tk-dates no-print" aria-label={t('sofer.nav')}>
            {day > 1 ? (
              <a className="tk-step prev" href={`#/sofer/${day - 1}`} aria-label={t('sofer.prev')} title={t('sofer.prev')}>
                <span aria-hidden="true">‹</span>
                <small>{t('sofer.dayShort', { n: day - 1 })}</small>
              </a>
            ) : (
              <span className="tk-step prev" />
            )}
            <div className="tk-date">
              <b>{t('sofer.dayOf', { n: day, m: total })}</b>
              <span>{civilDate(date, locale)}</span>
              <span className="tk-hdate he" lang="he">
                {jewishDate(date)}
              </span>
              {day !== todayDay && (
                <a className="tk-today" href="#/sofer">
                  {t('sofer.toToday')}
                </a>
              )}
            </div>
            {day < total ? (
              <a className="tk-step next" href={`#/sofer/${day + 1}`} aria-label={t('sofer.next')} title={t('sofer.next')}>
                <span aria-hidden="true">›</span>
                <small>{t('sofer.dayShort', { n: day + 1 })}</small>
              </a>
            ) : (
              <span className="tk-step next" />
            )}
          </nav>
        )}
        <header className="tk-head rm-head">
          <p className="tk-kicker">{t('sofer.kicker')}</p>
          <h1>{t(unit ? h1Of(unit) : 'sofer.h1')}</h1>
          {unit && (
            <p className="rm-he he" lang="he">
              {unit.where} · {unit.title}
            </p>
          )}
        </header>
        <AddCourse course="sofer" />
        {hasTracks && (
          <fieldset className="sofer-tracks no-print">
            <legend>{t('sofer.tracks')}</legend>
            {SOFER_TRACKS.map((id) => (
              <label key={id} className={chosen.includes(id) ? 'sofer-track on' : 'sofer-track'}>
                <input type="checkbox" checked={chosen.includes(id)} onChange={(e) => choose(id, e.target.checked)} />
                <span>{t(TRACK_LABEL[id])}</span>
              </label>
            ))}
            <small>{t('sofer.tracksNote')}</small>
          </fieldset>
        )}
        {plan === null || unit === null ? (
          <p className="tk-note">{t('sofer.notReady')}</p>
        ) : !unit || !entry ? (
          <p className="tk-note">{t('rm.loading')}</p>
        ) : (
          <>
            {slides && (
              <p className="rm-rotate no-print">
                <span aria-hidden="true">⟲</span> {t('rm.rotate')}
              </p>
            )}
            <div className={slides ? 'rm-split' : 'rm-split solo'} style={slides?.[0] ? ({ '--rm-ar': `${slides[0].w} / ${slides[0].h}` } as CSSProperties) : undefined}>
              {slides && (
                <aside className="rm-slides" aria-label={t('sofer.slides')} ref={aside}>
                  <div className="rm-track" ref={track} onScroll={onTrack} dir="ltr">
                    {slides.map((s, k) => (
                      <figure key={s.img} className="rm-slide">
                        <img src={imgOf(s.img)} width={s.w} height={s.h} alt={`${s.title}. ${s.text}`} loading={k < 2 ? 'eager' : 'lazy'} decoding="async" />
                      </figure>
                    ))}
                  </div>
                  <div className="rm-ctl">
                    <button type="button" className="rm-arrow" onClick={() => goSlide(Math.max(0, active - 1))} disabled={active === 0} aria-label={t('rm.slidePrev')}>
                      ‹
                    </button>
                    <span className="rm-cap">
                      <b>
                        {active + 1} / {slides.length}
                      </b>
                      {slides[active]?.hl && (
                        <>
                          {' · '}
                          {t('sofer.seif')}{' '}
                          <bdi className="he" lang="he">
                            {unitLabel(slides[active].hl!)}
                          </bdi>
                        </>
                      )}
                    </span>
                    <a className="rm-full" href={imgOf(slides[active]?.img ?? '')} target="_blank" rel="noopener" aria-label={t('rm.full')} title={t('rm.full')}>
                      ⤢
                    </a>
                    <button type="button" className="rm-arrow" onClick={() => goSlide(Math.min(slides.length - 1, active + 1))} disabled={active === slides.length - 1} aria-label={t('rm.slideNext')}>
                      ›
                    </button>
                  </div>
                </aside>
              )}
              <section className="rm-text sc-text" ref={textBox}>
                <div className="rm-tools no-print">
                  <span className="rm-where he" lang="he">
                    {unit.where}
                  </span>
                  {slides && (
                    <button type="button" className="rm-focus-btn" onClick={focus.toggle} aria-pressed={focus.on} title={focus.on ? t('rm.focusExit') : t('rm.focus')}>
                      <span aria-hidden="true">{focus.on ? '✕' : '⛶'}</span>
                      <span className="rm-focus-l">{focus.on ? t('rm.focusExit') : t('rm.focus')}</span>
                    </button>
                  )}
                </div>
                {sections.map((s) => {
                  const on = lit && s.n >= lit[0] && s.n <= lit[1];
                  return (
                    <div key={s.n} className={on ? 'rm-h sc-sec on' : 'rm-h sc-sec'} data-h={s.n} lang="he" dir="rtl">
                      {s.title && <h2 className="sc-title he">{s.title}</h2>}
                      {s.parts.map((p, i) => (
                        <p key={i} className="he">
                          {i === 0 && (
                            <>
                              <button type="button" className="rm-n" onClick={() => openUnit(s.n)} aria-label={t('sofer.seifN', { n: s.letter })}>
                                {s.letter}
                              </button>{' '}
                            </>
                          )}
                          <Bold html={p} />
                        </p>
                      ))}
                    </div>
                  );
                })}
                <p className="rm-credit">{t(creditOf(unit), { n: unit.id.replace(/\D/g, '') })}</p>
                {extras.map((x) => (x.unit ? <Extra key={x.track + x.d.u} unit={x.unit} d={x.d} /> : null))}
                <label className="tk-done rm-done">
                  <input type="checkbox" checked={isDone} onChange={(e) => mark(day, e.target.checked)} />
                  <span>{t('sofer.done')}</span>
                </label>
                {day < total && (
                  <p className="sofer-next no-print">
                    <a href={`#/sofer/${day + 1}`}>{t('sofer.nextDay', { n: day + 1 })} →</a>
                  </p>
                )}
              </section>
            </div>
          </>
        )}
      </div>
      <Colophon />
    </>
  );
}
