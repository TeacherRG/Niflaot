import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useI18n, uiLang } from '../i18n';
import { TopBar } from './TopBar';
import { Colophon } from './Colophon';
import { AddCourse } from './AddCourse';
import { civilDate, jewishDate } from '../core/hebrewDate';
import { localToday } from '../core/tanakh';
import { setOtherPage } from '../core/assistant';
import { addDays, heNum, slideSrc, type Slide } from '../core/rambam';
import { loadTanyaSlides, loadTanyaText, loadTanyaWords, portionsOn, tanyaPdf, tanyaWord, tanyaLang, tanyaWords, useTanyaDone, type TanyaText, type TanyaWords } from '../core/tanya';
import { RambamWord } from './RambamWord';
import { useFocus, useSlideSync } from './slideSync';
import { ListenBar } from './ListenBar';
import { slideKey, slideOfKey, tanyaSlidesSlug } from '../core/slidesNarration';

const weekday = (iso: string, locale: string) => {
  const w = new Intl.DateTimeFormat(uiLang(locale), { weekday: 'long', timeZone: 'UTC' }).format(new Date(`${iso}T12:00:00Z`));
  return w.charAt(0).toUpperCase() + w.slice(1);
};
const shortDate = (iso: string, locale: string) =>
  new Intl.DateTimeFormat(uiLang(locale), { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${iso}T12:00:00Z`));

/** each word — a target for the window with its translation (RambamWord) */
function Words({ text }: { text: string }) {
  return (
    <>
      {tanyaWords(text).map((x, i) =>
        x.w ? (
          <span key={i} className="rm-w">
            {x.s}
          </span>
        ) : (
          x.s
        ),
      )}
    </>
  );
}

/** the text keeps only <b> (scripts/fetch-tanya.py) — shown without innerHTML */
function Bold({ html }: { html: string }) {
  const out: ReactNode[] = [];
  html.split(/(<b>.*?<\/b>)/).forEach((p, i) => {
    if (!p) return;
    const m = /^<b>(.*)<\/b>$/.exec(p);
    out.push(m ? (
        <b key={i}>
          <Words text={m[1]} />
        </b>
      ) : (
        <Words key={i} text={p.replace(/<[^>]*>/g, '')} />
      ));
  });
  return <>{out}</>;
}

/**
 * `#/tanya[/<date>]` — «Тания — урок в день» (src/core/tanya.ts): the portion of the day of Chitas (from 19 Kislev; the Kehot
 * division into days), the Hebrew text on the right and the project's slides on the left — the layout and the two-way following
 * of «Мишне Тора — глава в день» (slideSync). A day without slides — the text alone. Slides — in Russian only for now.
 */
export function TanyaPage({ date: asked }: { date?: string }) {
  const { t, locale } = useI18n();
  const today = localToday();
  const date = asked ?? today;
  const [text, setText] = useState<TanyaText | null | undefined>(undefined);
  const [slides, setSlides] = useState<Slide[] | null>(null);
  const [ids, setIds] = useState<string[]>([]);
  const [done, mark] = useTanyaDone();
  const [dict, setDict] = useState<TanyaWords | null>(null);
  const find = useCallback((w: string) => (dict ? tanyaWord(dict, w) : undefined), [dict]);
  const focus = useFocus();
  const id = ids[0] ?? '';
  const { active, lit, textBox, track, aside, goSlide, onTrack, openUnit } = useSlideSync(slides, id);

  // «Слушать слайды»: the block the voice reads now — [slide, block]; the slide with it comes into view by itself
  const [said, setSaid] = useState<[number, number] | null>(null);
  const shown = useRef(active);
  shown.current = active;
  const onRead = useCallback(
    (key: string) => {
      const at = slideOfKey(key);
      setSaid(at);
      if (at && at[0] !== shown.current) goSlide(at[0]);
    },
    [goSlide],
  );
  const onIdle = useCallback(() => setSaid(null), []);
  useEffect(() => setSaid(null), [id]);
  const saidBox = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const el = saidBox.current;
    if (!said || !el) return;
    const r = el.getBoundingClientRect();
    if (r.top < 70 || r.bottom > innerHeight - 90) el.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, [said]);

  useEffect(() => {
    let live = true;
    setText(undefined);
    setSlides(null);
    setIds([]);
    portionsOn(date).then(async (ps) => {
      if (!live) return;
      setIds(ps);
      if (!ps.length) return setText(null);
      const texts = await Promise.all(ps.map(loadTanyaText));
      if (!live) return;
      const ok = texts.filter((x): x is TanyaText => !!x);
      if (!ok.length) return setText(null);
      let n = 0;
      setText({
        id: ok[0].id,
        where: ok[0].where,
        sections: ok.flatMap((x) => x.sections).map((s) => ({ ...s, n: ++n, letter: heNum(n) })),
      });
      loadTanyaSlides(ps[0]).then((x) => live && setSlides(x));
    });
    return () => {
      live = false;
    };
  }, [date]);

  useEffect(() => {
    let live = true;
    setDict(null);
    loadTanyaWords(tanyaLang(locale)).then((x) => live && setDict(x));
    return () => {
      live = false;
    };
  }, [locale]);
  useEffect(() => {
    document.title = `${t('tanya.title')} · ${jewishDate(date)} · ${t('app.title')}`;
  }, [date, t]);
  useEffect(() => {
    if (!text) return;
    setOtherPage({
      kind: 'hemshech',
      context: () =>
        `Page: Tanya of the Alter Rebbe — the daily portion (Chitas) for ${jewishDate(date)}: ${text.where}. Hebrew text (Kehot).\n\n` +
        text.sections.map((s) => `${s.letter}. ${s.title ? s.title + '\n' : ''}${s.paras.join('\n').replace(/<[^>]*>/g, '')}`).join('\n\n') +
        (slides ? `\n\nThe project's slides explaining it:\n${slides.map((s) => `[${s.hl ? s.hl.join('–') : '—'}] ${s.title}: ${s.text}`).join('\n')}` : ''),
    });
    return () => setOtherPage(null);
  }, [text, slides, date]);

  const imgOf = (img: string) => slideSrc(`tanya-${id}`, img);
  const unit = (hl: [number, number]) => (hl[0] === hl[1] ? heNum(hl[0]) : `${heNum(hl[0])}–${heNum(hl[1])}`);
  const isDone = (done[date] ?? 0) > 0;

  return (
    <>
      <TopBar title={t('tanya.title')} />
      <div className="wrap tk rm">
        <nav className="tk-dates no-print" aria-label={t('tanya.nav')}>
          <a className="tk-step prev" href={`#/tanya/${addDays(date, -1)}`} aria-label={t('tanya.prev')} title={t('tanya.prev')}>
            <span aria-hidden="true">‹</span>
            <small>{shortDate(addDays(date, -1), locale)}</small>
          </a>
          <div className="tk-date">
            <b>{date === today ? t('tanakh.today') : weekday(date, locale)}</b>
            <span>{civilDate(date, locale)}</span>
            <span className="tk-hdate he" lang="he">
              {jewishDate(date)}
            </span>
            {date !== today && (
              <a className="tk-today" href="#/tanya">
                {t('tanya.toToday')}
              </a>
            )}
          </div>
          <a className="tk-step next" href={`#/tanya/${addDays(date, 1)}`} aria-label={t('tanya.next')} title={t('tanya.next')}>
            <span aria-hidden="true">›</span>
            <small>{shortDate(addDays(date, 1), locale)}</small>
          </a>
        </nav>
        <header className="tk-head rm-head">
          <p className="tk-kicker">{t('tanya.kicker')}</p>
          <h1>{t('tanya.h1')}</h1>
          {text && (
            <p className="rm-he he" lang="he">
              {text.where}
            </p>
          )}
        </header>
        <AddCourse course="tanya" />
        {text === undefined ? (
          <p className="tk-note">{t('rm.loading')}</p>
        ) : text === null ? (
          <p className="tk-note">{t('tanya.notReady')}</p>
        ) : (
          <>
            {slides && !(slides[0]?.h > slides[0]?.w) && (
              <p className="rm-rotate no-print">
                <span aria-hidden="true">⟲</span> {t('rm.rotate')}
              </p>
            )}
            {slides && (
              <div className="rm-listen no-print">
                <ListenBar key={id} slug={tanyaSlidesSlug(id)} lang="ru" title={t('tanya.slides')} btn="tanya.listen" doneKey="tanya.listened" follow onRead={onRead} onIdle={onIdle} from={slideKey(active, 0)} />
              </div>
            )}
            <div className={slides ? `rm-split${slides[0]?.h > slides[0]?.w ? ' rm-book' : ''}` : 'rm-split solo'} style={slides?.[0] ? ({ '--rm-ar': `${slides[0].w} / ${slides[0].h}` } as CSSProperties) : undefined}>
              {slides && (
                <aside className="rm-slides" aria-label={t('tanya.slides')} ref={aside}>
                  <div className="rm-track" ref={track} onScroll={onTrack} dir="ltr">
                    {slides.map((s, k) => (
                      <figure key={s.img} className="rm-slide">
                        <div className="rm-shot">
                          <img src={imgOf(s.img)} width={s.w} height={s.h} alt={`${s.title}. ${s.text}`} loading={k < 2 ? 'eager' : 'lazy'} decoding="async" />
                          {said?.[0] === k &&
                            (() => {
                              const b = s.say?.[said[1]]?.b ?? [0, 0, 1, 1];
                              return <i className="rm-said" ref={saidBox} aria-hidden="true" style={{ left: `${b[0] * 100}%`, top: `${b[1] * 100}%`, width: `${b[2] * 100}%`, height: `${b[3] * 100}%` }} />;
                            })()}
                        </div>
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
                          {t('tanya.para')}{' '}
                          <bdi className="he" lang="he">
                            {unit(slides[active].hl!)}
                          </bdi>
                        </>
                      )}
                    </span>
                    <a className="rm-full rm-pdf" href={tanyaPdf(id)} target="_blank" rel="noopener" aria-label={t('tanya.pdf')} title={t('tanya.pdf')}>
                      <span>⬇&nbsp;PDF</span>
                    </a>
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
                    {text.where}
                  </span>
                  <span className="rm-tap">{t('rm.tapHint')}</span>
                  {slides && (
                    <button type="button" className="rm-focus-btn" onClick={focus.toggle} aria-pressed={focus.on} title={focus.on ? t('rm.focusExit') : t('rm.focus')}>
                      <span aria-hidden="true">{focus.on ? '✕' : '⛶'}</span>
                      <span className="rm-focus-l">{focus.on ? t('rm.focusExit') : t('rm.focus')}</span>
                    </button>
                  )}
                </div>
                {text.sections.map((s) => {
                  const on = lit && s.n >= lit[0] && s.n <= lit[1];
                  return (
                    <div key={s.n} className={on ? 'rm-h sc-sec on' : 'rm-h sc-sec'} data-h={s.n} lang="he" dir="rtl">
                      {s.title && <h2 className="sc-title he"><Words text={s.title} /></h2>}
                      {s.paras.map((p, i) => (
                        <p key={i} className="he">
                          {i === 0 && (
                            <>
                              <button type="button" className="rm-n" onClick={() => openUnit(s.n)} aria-label={t('tanya.paraN', { n: s.letter })}>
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
                <p className="rm-credit">{t('tanya.credit')}</p>
                <label className="tk-done rm-done">
                  <input type="checkbox" checked={isDone} onChange={(e) => mark(date, e.target.checked)} />
                  <span>{t('tanya.done')}</span>
                </label>
              </section>
            </div>
          </>
        )}
      </div>
      <RambamWord find={dict && find} box={textBox} />
      <Colophon />
    </>
  );
}
