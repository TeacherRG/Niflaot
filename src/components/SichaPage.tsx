import { useEffect, useState, type CSSProperties } from 'react';
import { useI18n } from '../i18n';
import { TopBar } from './TopBar';
import { Colophon } from './Colophon';
import { localToday, root } from '../core/tanakh';
import { setOtherPage } from '../core/assistant';
import { heNum, slideSrc, type Slide } from '../core/rambam';
import { currentSicha, sichaById, SICHOT } from '../sichot';
import { useFocus, useSlideSync } from './slideSync';

export interface SichaText {
  id: string;
  src: { he: string; note?: string };
  sections: { n: number; letter: string; title: string; paras: string[] }[];
}
const load = <T,>(path: string): Promise<T | null> =>
  fetch(root() + path).then(
    (r) => (r.ok ? r.json().catch(() => null) : null),
    () => null,
  );
/** the slide images: in R2 under `sicha-<id>/` (as the Rambam's chapters) */
const imgOf = (id: string, img: string) => slideSrc(`sicha-${id}`, img);

/**
 * `#/sicha[/<id>]` — «Сиха Ребе — текст и слайды» (src/sichot): the talk as the owner sent it — the Hebrew text on the right,
 * by its sections (א, ב…), — and the project's slides explaining it on the left, as «Мишне Тора — глава в день» (the same
 * layout, the same two-way following: slideSync). The slides are in Russian only for now.
 */
export function SichaPage({ id }: { id?: string }) {
  const { t } = useI18n();
  const meta = sichaById(id) ?? currentSicha(localToday());
  const [text, setText] = useState<SichaText | null | undefined>(undefined);
  const [slides, setSlides] = useState<Slide[] | null>(null);
  const focus = useFocus();
  const { active, lit, textBox, track, aside, goSlide, onTrack, openUnit } = useSlideSync(slides, meta.id);

  useEffect(() => {
    let live = true;
    setText(undefined);
    setSlides(null);
    load<SichaText>(`sichot/${meta.id}/text.json`).then((x) => live && setText(x));
    load<{ slides: Slide[] }>(`sichot/${meta.id}/slides.json`).then((x) => live && setSlides(x?.slides ?? null));
    return () => {
      live = false;
    };
  }, [meta.id]);

  useEffect(() => {
    document.title = `${meta.title.ru} · ${t('sicha.title')} · ${t('app.title')}`;
  }, [meta, t]);
  useEffect(() => {
    if (!text) return;
    setOtherPage({
      kind: 'hemshech',
      context: () =>
        `Page: a talk of the Lubavitcher Rebbe — ${meta.src.ru} (${text.src.he}), in Hebrew, with the project's slides.\n\n` +
        text.sections.map((s) => `${s.letter}. ${s.title}\n${s.paras.join('\n')}`).join('\n\n') +
        (slides ? `\n\nThe project's slides explaining it:\n${slides.map((s) => `[${s.hl ? s.hl.join('–') : '—'}] ${s.title}: ${s.text}`).join('\n')}` : ''),
    });
    return () => setOtherPage(null);
  }, [text, slides, meta]);

  const unit = (hl: [number, number]) => {
    const a = text?.sections[hl[0] - 1]?.letter ?? heNum(hl[0]);
    const b = text?.sections[hl[1] - 1]?.letter ?? heNum(hl[1]);
    return a === b ? a : `${a}–${b}`;
  };

  return (
    <>
      <TopBar title={t('sicha.title')} />
      <div className="wrap tk rm">
        <header className="tk-head rm-head">
          <p className="tk-kicker">{t('sicha.kicker')}</p>
          <h1>{meta.title.ru}</h1>
          <p className="rm-he he" lang="he">
            {meta.title.he}
          </p>
          <p className="sc-src">
            {meta.src.ru}
            {meta.lesson && (
              <>
                {' · '}
                <a href={`#/${meta.lesson}/read`}>{t('sicha.lesson')}</a>
              </>
            )}
          </p>
        </header>
        {text === undefined ? (
          <p className="tk-note">{t('rm.loading')}</p>
        ) : text === null ? (
          <p className="tk-note">{t('sicha.notReady')}</p>
        ) : (
          <>
            <p className="rm-rotate no-print">
              <span aria-hidden="true">⟲</span> {t('rm.rotate')}
            </p>
            <div className={slides ? 'rm-split' : 'rm-split solo'} style={slides?.[0] ? ({ '--rm-ar': `${slides[0].w} / ${slides[0].h}` } as CSSProperties) : undefined}>
              {slides && (
                <aside className="rm-slides" aria-label={t('rm.slides')} ref={aside}>
                  <div className="rm-track" ref={track} onScroll={onTrack} dir="ltr">
                    {slides.map((s, k) => (
                      <figure key={s.img} className="rm-slide">
                        <img src={imgOf(meta.id, s.img)} width={s.w} height={s.h} alt={`${s.title}. ${s.text}`} loading={k < 2 ? 'eager' : 'lazy'} decoding="async" />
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
                          {t('sicha.section')}{' '}
                          <bdi className="he" lang="he">
                            {unit(slides[active].hl!)}
                          </bdi>
                        </>
                      )}
                    </span>
                    <a className="rm-full" href={imgOf(meta.id, slides[active]?.img ?? '')} target="_blank" rel="noopener" aria-label={t('rm.full')} title={t('rm.full')}>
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
                    {text.src.he}
                  </span>
                  <button type="button" className="rm-focus-btn" onClick={focus.toggle} aria-pressed={focus.on} title={focus.on ? t('rm.focusExit') : t('rm.focus')}>
                    <span aria-hidden="true">{focus.on ? '✕' : '⛶'}</span>
                    <span className="rm-focus-l">{focus.on ? t('rm.focusExit') : t('rm.focus')}</span>
                  </button>
                </div>
                {text.sections.map((s) => {
                  const on = lit && s.n >= lit[0] && s.n <= lit[1];
                  return (
                    <div key={s.n} className={on ? 'rm-h sc-sec on' : 'rm-h sc-sec'} data-h={s.n} lang="he" dir="rtl">
                      <h2 className="sc-title he">
                        <button type="button" className="rm-n" onClick={() => openUnit(s.n)} aria-label={t('sicha.sectionN', { n: s.letter })}>
                          {s.letter}
                        </button>{' '}
                        {s.title}
                      </h2>
                      {s.paras.map((p, i) => (
                        <p key={i} className="he">
                          {p}
                        </p>
                      ))}
                    </div>
                  );
                })}
                {text.src.note && (
                  <p className="he sc-note" lang="he" dir="rtl">
                    {text.src.note}
                  </p>
                )}
              </section>
            </div>
          </>
        )}
        {SICHOT.length > 1 && (
          <nav className="tk-pager no-print" aria-label={t('sicha.title')}>
            {SICHOT.filter((s) => s.id !== meta.id).map((s) => (
              <a key={s.id} href={`#/sicha/${s.id}`}>
                <b>{s.title.ru}</b>
                <span>{s.src.ru}</span>
              </a>
            ))}
          </nav>
        )}
      </div>
      <Colophon />
    </>
  );
}
