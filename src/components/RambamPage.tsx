import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { useFocus, useSlideSync } from './slideSync';
import { useI18n, uiLang } from '../i18n';
import { TopBar } from './TopBar';
import { Colophon } from './Colophon';
import { AddCourse } from './AddCourse';
import { Icon } from './ui';
import { civilDate, jewishDate } from '../core/hebrewDate';
import { localToday } from '../core/tanakh';
import { setOtherPage } from '../core/assistant';
import { RambamWord } from './RambamWord';
import {
  addDays,
  chapterOn,
  heNum,
  loadDict,
  rmLang,
  loadSlides,
  loadText,
  rambamPdf,
  slideSrc,
  useRambamDone,
  type RambamDay,
  type RambamDict,
  type RambamText,
  type Slide,
} from '../core/rambam';

const weekday = (iso: string, locale: string) => {
  const w = new Intl.DateTimeFormat(uiLang(locale), { weekday: 'long', timeZone: 'UTC' }).format(new Date(`${iso}T12:00:00Z`));
  return w.charAt(0).toUpperCase() + w.slice(1);
};
const shortDate = (iso: string, locale: string) =>
  new Intl.DateTimeFormat(uiLang(locale), { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${iso}T12:00:00Z`));
/** «Маахалот асурот, глава 13» — the part's Russian name before « — » */
const partName = (d: RambamDay, locale: string) => (locale === 'ru' && d.book.ru ? d.book.ru.split(' — ')[0] : d.book.en);

/**
 * `#/rambam[/<date>]` — «Мишне Тора — глава в день» (src/core/rambam.ts): the chapter of the day of the one-chapter cycle.
 * Two halves side by side (a phone turned sideways, a computer): the slides of the explanation on the left, the text
 * of the Rambam in Hebrew on the right; on a phone held upright — the slide above the text. Turning a slide lights its
 * halachot and scrolls to them; a tap on a halacha's number opens its slide. A tap on a word — how it is read and the
 * project's translation (WordPop-like, RambamWord); the English of E. Touger by a switch.
 */
export function RambamPage({ date: asked }: { date?: string }) {
  const { t, locale } = useI18n();
  const today = localToday();
  const date = asked ?? today;
  const day = useMemo(() => chapterOn(date), [date]);
  const [text, setText] = useState<RambamText | null | undefined>(undefined);
  const [slides, setSlides] = useState<Slide[] | null>(null);
  const [dict, setDict] = useState<RambamDict | null>(null);
  const [en, setEn] = useState(false);
  const [done, mark] = useRambamDone();
  const focus = useFocus();
  const { active, lit, textBox, track, aside, goSlide, onTrack, openUnit: openHalacha } = useSlideSync(slides, day.id);

  useEffect(() => {
    let live = true;
    setText(undefined);
    setSlides(null);
    loadText(day.id).then((x) => live && setText(x));
    loadSlides(day.id).then((x) => live && setSlides(x));
    loadDict(rmLang(locale)).then((x) => live && setDict(x));
    return () => {
      live = false;
    };
  }, [day.id, locale]);

  const name = partName(day, locale);
  useEffect(() => {
    document.title = `${name} ${day.perek} · ${t('rm.title')} · ${t('app.title')}`;
  }, [name, day.perek, t]);
  useEffect(() => {
    if (!text) return;
    setOtherPage({
      kind: 'rambam',
      context: () =>
        `Page: Rambam, Mishneh Torah, Hilchot ${day.book.en}, chapter ${day.perek} (the one-chapter-a-day cycle).\n\n` +
        text.he.map((h, i) => `${i + 1}. ${h}\n${text.en[i] ?? ''}`).join('\n\n') +
        (slides ? `\n\nThe project's slides explaining it:\n${slides.map((s) => `[${s.hl ? s.hl.join('–') : '—'}] ${s.title}: ${s.text}`).join('\n')}` : ''),
    });
    return () => setOtherPage(null);
  }, [text, slides, day]);

  const isDone = (done[day.id] ?? 0) > 0;
  const bar = (
    <nav className="tk-dates no-print" aria-label={t('rm.nav')}>
      <a className="tk-step prev" href={`#/rambam/${addDays(date, -1)}`} aria-label={t('rm.prev')} title={t('rm.prev')}>
        <Icon name="chevron" size={20} />
        <small>{shortDate(addDays(date, -1), locale)}</small>
      </a>
      <div className="tk-date">
        <b>{date === today ? t('tanakh.today') : weekday(date, locale)}</b>
        <span>{civilDate(date, locale)}</span>
        <span className="he" lang="he">
          {jewishDate(date)}
        </span>
        {date !== today && (
          <a className="tk-to-today" href="#/rambam">
            {t('rm.toToday')}
          </a>
        )}
      </div>
      <a className="tk-step next" href={`#/rambam/${addDays(date, 1)}`} aria-label={t('rm.next')} title={t('rm.next')}>
        <Icon name="chevron" size={20} />
        <small>{shortDate(addDays(date, 1), locale)}</small>
      </a>
    </nav>
  );

  return (
    <>
      <TopBar title={t('rm.title')} />
      <div className="wrap tk rm">
        {bar}
        <header className="tk-head rm-head">
          <p className="tk-kicker">{t('rm.kicker')}</p>
          <h1>{t('rm.h1', { part: name, n: day.perek })}</h1>
          <p className="rm-he he" lang="he">
            {day.book.he ?? text?.title.he} · פרק {heNum(day.perek)}
          </p>
          <AddCourse course="rambam" />
        </header>
        {text === undefined ? (
          <p className="tk-note">{t('rm.loading')}</p>
        ) : text === null ? (
          <p className="tk-note">{t('rm.notReady')}</p>
        ) : (
          <>
            {!(slides && slides[0]?.h > slides[0]?.w) && (
              <p className="rm-rotate no-print">
                <span aria-hidden="true">⟲</span> {t('rm.rotate')}
              </p>
            )}
            <div
              className={slides ? `rm-split${slides[0]?.h > slides[0]?.w ? ' rm-book' : ''}` : 'rm-split solo'}
              style={slides?.[0] ? ({ '--rm-ar': `${slides[0].w} / ${slides[0].h}` } as CSSProperties) : undefined}
            >
              {slides && (
                <aside className="rm-slides" aria-label={t('rm.slides')} ref={aside}>
                  <div className="rm-track" ref={track} onScroll={onTrack} dir="ltr">
                    {slides.map((s, k) => (
                      <figure key={s.img} className="rm-slide">
                        <img src={slideSrc(day.id, s.img)} width={s.w} height={s.h} alt={`${s.title}. ${s.text}`} loading={k < 2 ? 'eager' : 'lazy'} decoding="async" />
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
                          {t('rm.halachot')}{' '}
                          <bdi className="he" lang="he">
                            {heNum(slides[active].hl![0])}
                            {slides[active].hl![1] !== slides[active].hl![0] ? '–' + heNum(slides[active].hl![1]) : ''}
                          </bdi>
                        </>
                      )}
                    </span>
                    <button type="button" className="rm-en-btn" onClick={() => setEn(!en)} aria-pressed={en} title={t('rm.showEn')} lang="en">
                      EN
                    </button>
                    <a className="rm-full rm-pdf" href={rambamPdf(day.id)} target="_blank" rel="noopener" aria-label={t('rm.pdf')} title={t('rm.pdf')}>
                      <span>⬇&nbsp;PDF</span>
                    </a>
                    <a className="rm-full" href={`#/rambam/${date}/slides`} aria-label={t('rm.print')} title={t('rm.print')}>
                      <Icon name="print" size={18} />
                    </a>
                    <a className="rm-full" href={slideSrc(day.id, slides[active]?.img ?? '')} target="_blank" rel="noopener" aria-label={t('rm.full')} title={t('rm.full')}>
                      ⤢
                    </a>
                    <button type="button" className="rm-arrow" onClick={() => goSlide(Math.min(slides.length - 1, active + 1))} disabled={active === slides.length - 1} aria-label={t('rm.slideNext')}>
                      ›
                    </button>
                  </div>
                </aside>
              )}
              <section className="rm-text" ref={textBox}>
                <div className="rm-tools no-print">
                  <span className="rm-where">
                    {name} {day.perek}
                  </span>
                  <label>
                    <input type="checkbox" checked={en} onChange={(e) => setEn(e.target.checked)} /> {t('rm.showEn')}
                  </label>
                  <span className="rm-tap">{t('rm.tapHint')}</span>
                  <button type="button" className="rm-focus-btn" onClick={focus.toggle} aria-pressed={focus.on} title={focus.on ? t('rm.focusExit') : t('rm.focus')}>
                    <span aria-hidden="true">{focus.on ? '✕' : '⛶'}</span>
                    <span className="rm-focus-l">{focus.on ? t('rm.focusExit') : t('rm.focus')}</span>
                  </button>
                </div>
                {text.he.map((h, i) => {
                  const n = i + 1;
                  const on = lit && n >= lit[0] && n <= lit[1];
                  return (
                    <div key={i} className={on ? 'rm-h on' : 'rm-h'} data-h={n}>
                      <p className="he" lang="he" dir="rtl">
                        <button type="button" className="rm-n" onClick={() => openHalacha(n)} aria-label={t('rm.halachaN', { n })}>
                          {heNum(n)}
                        </button>{' '}
                        <Words text={h} />
                      </p>
                      {en && text.en[i] && (
                        <p className="rm-en" lang="en" dir="ltr">
                          {text.en[i]}
                        </p>
                      )}
                    </div>
                  );
                })}
                <p className="rm-credit">{t('rm.credit')}</p>
                <label className="tk-done rm-done">
                  <input type="checkbox" checked={isDone} onChange={(e) => mark(day.id, e.target.checked)} />
                  <span>{t('rm.done')}</span>
                </label>
              </section>
            </div>
          </>
        )}
        <nav className="tk-pager no-print" aria-label={t('rm.nav')}>
          <a className="prev" href={`#/rambam/${addDays(date, -1)}`}>
            <small>← {t('rm.prev')}</small>
            <b>{t('rm.h1', { part: partName(chapterOn(addDays(date, -1)), locale), n: chapterOn(addDays(date, -1)).perek })}</b>
            <span>{civilDate(addDays(date, -1), locale)}</span>
          </a>
          <a className="next" href={`#/rambam/${addDays(date, 1)}`}>
            <small>{t('rm.next')} →</small>
            <b>{t('rm.h1', { part: partName(chapterOn(addDays(date, 1)), locale), n: chapterOn(addDays(date, 1)).perek })}</b>
            <span>{civilDate(addDays(date, 1), locale)}</span>
          </a>
        </nav>
      </div>
      <RambamWord dict={dict} box={textBox} />
      <Colophon />
    </>
  );
}

/** the words of a halacha — each a target for RambamWord (punctuation stays outside) */
function Words({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\s+)/).map((p, i) => {
        if (!p.trim()) return p;
        const m = p.match(/^(.*?)([.:,;]*)$/)!;
        return (
          <span key={i}>
            <span className="rm-w">{m[1]}</span>
            {m[2]}
          </span>
        );
      })}
    </>
  );
}
