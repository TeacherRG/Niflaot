import { Fragment, useEffect, useMemo, useState, type CSSProperties } from 'react';
import { useI18n } from '../i18n';
import { TopBar } from './TopBar';
import { Colophon } from './Colophon';
import { setOtherPage } from '../core/assistant';
import { heNum, slideSrc, type Slide } from '../core/rambam';
import {
  doneKey,
  firstOpen,
  loadMaamarSlides,
  loadMaamarText,
  loadMaamarTr,
  MAAMAR_VIEWS,
  readMaamarDone,
  readMaamarView,
  saveMaamarView,
  slidesDir,
  type MaamarSlides,
  useMaamarDone,
  type MaamarText,
  type MaamarTr,
  type MaamarView,
} from '../core/maamar';
import { currentMaamar, maamarById, maamarLang, maamarTr, mashalIn, type Maamar, type MaamarDay } from '../maamarim';
import { useHebrewOnlyOk } from '../core/hebrewOnly';
import { useFocus, useSlideSync } from './slideSync';
import './maamarPage.css';

/** what a day is, in words: «Вступление», «Маамар Ребе Раяца, 5710», «Маамар Ребе, глава א» */
function dayKind(d: MaamarDay, t: ReturnType<typeof useI18n>['t']) {
  return d.kind === 'rebbe' ? t('maamar.kind.rebbe', { n: d.letter ?? '' }) : t(d.kind === 'ryz' ? 'maamar.kind.ryz' : 'maamar.kind.intro');
}

/**
 * `#/maamar[/<id>[/<day>]]` — «Маамар — глава в день» (src/maamarim, src/core/maamar.ts): a maamar cut into study days — its text
 * on the right, the slides explaining it on the left, following each other (slideSync; `data-h` — the part of the day's text),
 * as «Тания — урок в день». Without a day — the day of the common plan (before its start — day 1). All the days are open.
 * The text is Hebrew (the introduction — the project's own, in the language of the content); the slides — in the language of the content where the maamar
 * has them (`slides`), otherwise in Russian, and a line says so.
 * The explanation covers the whole day, slide after slide: the caption names the slide and its parts («слайд 1 из 3 · части א–ב»),
 * a line under the tools says how the slides turn, and where the text passes to the next slide a line names it and opens it
 * (owner, 24.12.2026: «перевод есть только для первых двух букв — почему дальше нет?» — «1 / 3 · часть א–ב» read as «only these»).
 * `part` (`#/maamar/<id>/<day>/<part>`) — a part of the day's text the reader was sent to (the game «Профессиональная притча»,
 * MashalPage.tsx, links to the words its question stands on): the page scrolls to it and marks it.
 * A day with a translation (src/maamarim: `tr`; the owner's working translation into Russian, 24.12.2026: «сделай параллельный
 * перевод в столбик») shows it beside the text, part by part — the translation on the left, the Hebrew on the right, as on
 * the Prophets' page; a switch above the text leaves only the Hebrew or only the translation (`niflaot:maamar-view`, this
 * device). One who doesn't read Hebrew yet (src/core/hebrewOnly.ts) gets the translation alone until he chooses otherwise.
 */
export function MaamarPage({ id, day: asked, part }: { id?: string; day?: number; part?: number }) {
  const { t, locale, ui } = useI18n();
  const lang = maamarLang(locale);
  const m: Maamar = maamarById(id) ?? currentMaamar();
  const total = m.days.length;
  // without a day in the address — the first one not read yet, as it was when the page opened: a tick at the end of the day doesn't turn the page
  const first = useMemo(() => {
    const read = readMaamarDone();
    return firstOpen(m.days.map((_, k) => k + 1), (n) => (read[doneKey(m.id, n)] ?? 0) > 0);
  }, [m, asked]);
  const day = Math.max(1, Math.min(total, asked ?? first));
  const meta = m.days[day - 1];
  const [text, setText] = useState<MaamarText | null | undefined>(undefined);
  const [deck, setDeck] = useState<MaamarSlides | null>(null);
  const slides: Slide[] | null = deck?.slides ?? null;
  // the translation of the day's Hebrew text, where the maamar has one in the reader's language (the introduction is the project's own text)
  const trLang = meta.kind === 'intro' ? null : maamarTr(m, locale);
  const [tr, setTr] = useState<MaamarTr | null>(null);
  const [chosen, setChosen] = useState<MaamarView | null>(readMaamarView);
  const heOk = useHebrewOnlyOk();
  const [done, mark] = useMaamarDone();
  const focus = useFocus();
  const { active, lit, textBox, track, aside, goSlide, onTrack, openUnit } = useSlideSync(slides, `${m.id}:${day}`);

  useEffect(() => {
    let live = true;
    setText(undefined);
    setDeck(null);
    setTr(null);
    loadMaamarText(m.id, day, lang).then((x) => live && setText(x));
    loadMaamarSlides(m, day, lang).then((x) => live && setDeck(x));
    if (trLang) loadMaamarTr(m.id, day, trLang).then((x) => live && setTr(x));
    return () => {
      live = false;
    };
  }, [m.id, day, lang, trLang]);

  // the part the address names: once the text (and then the slides) is on screen, it comes under the slide — or to the top of the text column
  useEffect(() => {
    if (!part || !text) return;
    const id = window.setTimeout(() => {
      const box = textBox.current;
      const el = box?.querySelector<HTMLElement>(`[data-h="${part}"]`);
      if (!box || !el) return;
      const own = box.scrollHeight > box.clientHeight + 4;
      const a = aside.current;
      const under = own ? box.getBoundingClientRect().top : a ? (parseFloat(getComputedStyle(a).top) || 0) + a.offsetHeight : 60;
      const by = el.getBoundingClientRect().top - under - 8;
      if (Math.abs(by) < 3) return;
      if (own) box.scrollBy({ top: by });
      else scrollBy({ top: by });
    }, 400);
    return () => clearTimeout(id);
  }, [part, text, slides]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    document.title = `${m.title[lang]} · ${t('maamar.dayOf', { n: day, m: total })} · ${t('app.title')}`;
  }, [m, day, total, lang, t]);
  useEffect(() => {
    if (!text) return;
    const kindEn =
      meta.kind === 'rebbe' ? `the Rebbe's maamar, section ${meta.letter}` : meta.kind === 'ryz' ? 'chapter 17 of the maamar of the Rebbe Rayatz (5710)' : 'an introduction';
    setOtherPage({
      kind: 'hemshech',
      context: () =>
        `Page: «${m.title.en}» — ${m.said.en}; day ${day} of ${total}: ${kindEn} — ${meta.title.en}. ${text.lang === 'he' ? `Hebrew text (${text.where}).` : "The project's own introduction."}\n\n` +
        text.sections.map((s) => `${s.letter}. ${s.title ? s.title + '\n' : ''}${s.paras.join('\n')}`).join('\n\n') +
        (text.lang === 'he' && tr
          ? `\n\nA working translation of it (${tr.lang}), part by part — the Hebrew is the text, the translation only helps to follow it:\n` +
            text.sections.map((s) => `${s.letter}. ${(tr.parts[s.n] ?? []).join(' ')}`).join('\n')
          : '') +
        (slides ? `\n\nThe slides explaining it:\n${slides.map((s) => `[${s.hl ? s.hl.join('–') : '—'}] ${s.title}: ${s.text}`).join('\n')}` : ''),
    });
    return () => setOtherPage(null);
  }, [text, slides, tr, day]); // eslint-disable-line react-hooks/exhaustive-deps

  /** the slides are in Russian and the reader's site is not */
  const slidesNote = deck?.lang === 'ru' && ui !== 'ru';
  const imgOf = (img: string) => slideSrc(slidesDir(m.id, day, deck?.lang), img);
  const unit = (hl: [number, number]) => (hl[0] === hl[1] ? heNum(hl[0]) : `${heNum(hl[0])}–${heNum(hl[1])}`);
  /** the first slide that explains a part of the text (−1 — none) */
  const slideOfPart = (n: number) => slides?.findIndex((x) => x.hl && n >= x.hl[0] && n <= x.hl[1]) ?? -1;
  /** the last slide that goes on about the parts slide `k` opens (two slides on one part: «слайды 4–5 из 5») */
  const opens = new Set(text ? text.sections.map((x) => slideOfPart(x.n)) : []);
  const lastOf = (k: number) => {
    let j = k;
    while (slides && j + 1 < slides.length && !opens.has(j + 1)) j++;
    return j;
  };
  const isDone = (n: number) => (done[doneKey(m.id, n)] ?? 0) > 0;
  const href = (n: number) => `#/maamar/${m.id}/${n}`;
  // where the reader goes on: the first day he hasn't read — once he has begun, and until he has read them all
  const all = m.days.map((_, k) => k + 1);
  const goOn = all.some(isDone) && !all.every(isDone) ? firstOpen(all, isDone) : null;
  const he = text?.lang === 'he';
  // how the text is shown: with a translation — the reader's choice (side by side until he chose; one who doesn't read Hebrew — the translation)
  const hasTr = he && !!tr;
  const view: MaamarView = !hasTr ? 'he' : (chosen ?? (heOk ? 'cols' : 'tr'));
  const pick = (v: MaamarView) => {
    setChosen(v);
    saveMaamarView(v);
  };

  return (
    <>
      <TopBar title={t('maamar.title')} />
      <div className="wrap tk rm mm">
        <nav className="tk-dates no-print" aria-label={t('maamar.nav')}>
          {day > 1 ? (
            <a className="tk-step prev" href={href(day - 1)} aria-label={t('maamar.prev')} title={t('maamar.prev')}>
              <span aria-hidden="true">‹</span>
              <small>{t('maamar.dayShort', { n: day - 1 })}</small>
            </a>
          ) : (
            <span className="tk-step prev" />
          )}
          <div className="tk-date">
            <b>{t('maamar.dayOf', { n: day, m: total })}</b>
            {goOn && goOn !== day && (
              <a className="tk-today" href={href(goOn)}>
                {t('maamar.goOn', { n: goOn })}
              </a>
            )}
          </div>
          {day < total ? (
            <a className="tk-step next" href={href(day + 1)} aria-label={t('maamar.next')} title={t('maamar.next')}>
              <span aria-hidden="true">›</span>
              <small>{t('maamar.dayShort', { n: day + 1 })}</small>
            </a>
          ) : (
            <span className="tk-step next" />
          )}
        </nav>
        <header className="tk-head rm-head">
          <p className="tk-kicker">{t('maamar.kicker')}</p>
          <h1>{m.title[lang]}</h1>
          <p className="rm-he he" lang="he">
            {m.he}
          </p>
          <p className="sc-src mm-sub">
            <b>{dayKind(meta, t)}.</b> {meta.title[lang]}
          </p>
        </header>
        {text === undefined ? (
          <p className="tk-note">{t('rm.loading')}</p>
        ) : text === null ? (
          <p className="tk-note">{t('maamar.notReady')}</p>
        ) : (
          <>
            {slides && (
              <p className="rm-rotate no-print">
                <span aria-hidden="true">⟲</span> {t('rm.rotate')}
              </p>
            )}
            <div className={slides ? 'rm-split' : 'rm-split solo'} style={slides?.[0] ? ({ '--rm-ar': `${slides[0].w} / ${slides[0].h}` } as CSSProperties) : undefined}>
              {slides && (
                <aside className="rm-slides" aria-label={t('maamar.slides')} ref={aside}>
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
                      <b>{t('maamar.slideOf', { n: active + 1, m: slides.length })}</b>
                      {slides[active]?.hl && (
                        <>
                          {' · '}
                          <span className="mm-cap-p">
                            {t(slides[active].hl![0] === slides[active].hl![1] ? 'maamar.part' : 'maamar.parts')}{' '}
                            <bdi className="he" lang="he">
                              {unit(slides[active].hl!)}
                            </bdi>
                          </span>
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
                {slides && (slides.length > 1 || slidesNote) && (
                  <p className="mm-hint no-print">
                    {[slides.length > 1 && t('maamar.hint', { m: slides.length }), slidesNote && t('maamar.slidesRu')].filter(Boolean).join(' ')}
                  </p>
                )}
                <div className="rm-tools no-print">
                  <span className="rm-where he" lang="he">
                    {text.where}
                  </span>
                  {hasTr && (
                    <div className="tk-mode mm-view" role="group" aria-label={t('maamar.view')}>
                      {MAAMAR_VIEWS.map((v) => (
                        <button key={v} type="button" className={view === v ? 'on' : undefined} aria-pressed={view === v} onClick={() => pick(v)}>
                          {t(`maamar.view.${v}`)}
                        </button>
                      ))}
                    </div>
                  )}
                  {slides && (
                    <button type="button" className="rm-focus-btn" onClick={focus.toggle} aria-pressed={focus.on} title={focus.on ? t('rm.focusExit') : t('rm.focus')}>
                      <span aria-hidden="true">{focus.on ? '✕' : '⛶'}</span>
                      <span className="rm-focus-l">{focus.on ? t('rm.focusExit') : t('rm.focus')}</span>
                    </button>
                  )}
                </div>
                {text.sections.map((s, i) => {
                  const on = lit && s.n >= lit[0] && s.n <= lit[1];
                  // where the text passes to the next slide of the explanation, a line says so and opens it
                  const k = slideOfPart(s.n);
                  const next = k > 0 && (i === 0 || slideOfPart(text.sections[i - 1].n) !== k) ? slides![k] : null;
                  // this part's translation; a part without one is shown as the text alone
                  const ru = hasTr ? tr!.parts[s.n] : undefined;
                  const mode: MaamarView = ru ? view : 'he';
                  const state = `${on ? ' on' : ''}${s.n === part ? ' mm-go' : ''}`;
                  const num = (
                    <>
                      <button type="button" className="rm-n" onClick={() => openUnit(s.n)} aria-label={t('maamar.partN', { n: s.letter })}>
                        {s.letter}
                      </button>{' '}
                    </>
                  );
                  const own = (
                    <>
                      {s.title && <h2 className={he ? 'sc-title he' : 'sc-title'}>{s.title}</h2>}
                      {s.paras.map((p, i) => (
                        <p key={i} className={he ? 'he' : undefined}>
                          {i === 0 && num}
                          {p}
                        </p>
                      ))}
                    </>
                  );
                  return (
                    <Fragment key={s.n}>
                      {next?.hl && (
                        <button type="button" className={`mm-more no-print${active === k ? ' on' : ''}`} onClick={() => goSlide(k, true)} dir={ui === 'he' ? 'rtl' : 'ltr'}>
                          <span>
                            {t(next.hl[0] === next.hl[1] ? 'maamar.moreOne' : 'maamar.moreMany')}{' '}
                            <bdi className="he" lang="he">
                              {unit(next.hl)}
                            </bdi>
                            {' — '}
                            {lastOf(k) > k ? t('maamar.slidesOf', { a: k + 1, b: lastOf(k) + 1, m: slides!.length }) : t('maamar.slideOf', { n: k + 1, m: slides!.length })}
                          </span>
                          <span aria-hidden="true" dir="ltr">
                            {active === k ? '▴' : ui === 'he' ? '‹' : '›'}
                          </span>
                        </button>
                      )}
                      {mode === 'cols' ? (
                        // side by side: the translation on the left, the Hebrew on the right — whatever the direction of the interface
                        <div className={`rm-h sc-sec mm-cols${state}`} data-h={s.n}>
                          <div className="mm-col-l" lang={tr!.lang} dir="ltr">
                            {ru!.map((p, i) => (
                              <p key={i}>{p}</p>
                            ))}
                          </div>
                          <div className="mm-col-he" lang="he" dir="rtl">
                            {own}
                          </div>
                        </div>
                      ) : mode === 'tr' ? (
                        <div className={`rm-h sc-sec mm-own mm-tr${state}`} data-h={s.n} lang={tr!.lang} dir="ltr">
                          {ru!.map((p, i) => (
                            <p key={i}>
                              {i === 0 && num}
                              {p}
                            </p>
                          ))}
                        </div>
                      ) : (
                        <div className={`rm-h sc-sec${he ? '' : ' mm-own'}${state}`} data-h={s.n} lang={text.lang} dir={he ? 'rtl' : 'ltr'}>
                          {own}
                        </div>
                      )}
                    </Fragment>
                  );
                })}
                <p className="rm-credit">
                  {t(text.src === 'rebbe' ? 'maamar.credit.rebbe' : text.src === 'ryz' ? 'maamar.credit.ryz' : 'maamar.credit.intro')}
                  {hasTr && ` ${t('maamar.tr.credit')}`}
                </p>
                <label className="tk-done rm-done">
                  <input type="checkbox" checked={isDone(day)} onChange={(e) => mark(m.id, day, e.target.checked)} />
                  <span>{t('maamar.done')}</span>
                </label>
                {m.mashal?.includes(day) && (
                  <a className="mm-game no-print" href={`#/mashal/${m.id}/${day}`} dir={ui === 'he' ? 'rtl' : 'ltr'}>
                    <b>{t('pm.card.t')}</b>
                    <small>
                      {t('pm.card.p')}
                      {!mashalIn(locale) && ` ${t('pm.ruOnly')}`}
                    </small>
                    <span>{t('pm.card.go')} →</span>
                  </a>
                )}
                {day < total && (
                  <p className="mm-next no-print">
                    <a href={href(day + 1)}>{t('maamar.nextDay', { n: day + 1 })} →</a>
                  </p>
                )}
              </section>
            </div>
          </>
        )}
        <details className="mm-days no-print">
          <summary>
            {t('maamar.allDays', { m: total })} <span aria-hidden="true">▾</span>
          </summary>
          <ol>
            {m.days.map((d, k) => (
              <li key={k}>
                <a href={href(k + 1)} aria-current={k + 1 === day ? 'page' : undefined}>
                  <span className="mm-n">{isDone(k + 1) ? '✓' : k + 1}</span>
                  <span className="mm-t">
                    <b>{d.title[lang]}</b>
                    <small>{dayKind(d, t)}</small>
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </details>
      </div>
      <Colophon />
    </>
  );
}
