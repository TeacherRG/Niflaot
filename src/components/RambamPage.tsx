import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useFocus, useSlideSync } from './slideSync';
import { createPortal } from 'react-dom';
import { useI18n, uiLang } from '../i18n';
import { TopBar } from './TopBar';
import { Colophon } from './Colophon';
import { AddCourse } from './AddCourse';
import { Icon } from './ui';
import { civilDate, jewishDate } from '../core/hebrewDate';
import { localToday } from '../core/tanakh';
import { readHebrew, type ReadLang } from '../core/translit';
import { setOtherPage } from '../core/assistant';
import { HalachaButtons } from './HalachaWordsPage';
import { InTanakh } from './NoTanakh';
import { loadLexicon, type Lexicon } from '../core/halachaWords';
import { boxOf, KNOWN_BOX, loadDict as loadTanakhDict, markKnown, markLearn, unmark, useWordStore, type Dict } from '../core/words';
import {
  addDays,
  chapterOn,
  heNum,
  loadDict,
  loadTerms,
  rmLang,
  loadSlides,
  loadText,
  slideSrc,
  useRambamDone,
  entryKey,
  type RambamDay,
  type RambamDict,
  type RambamTerms,
  type RambamText,
  type Slide,
} from '../core/rambam';

const weekday = (iso: string, locale: string) => {
  const w = new Intl.DateTimeFormat(uiLang(locale), { weekday: 'long', timeZone: 'UTC' }).format(new Date(`${iso}T12:00:00Z`));
  return w.charAt(0).toUpperCase() + w.slice(1);
};
const shortDate = (iso: string, locale: string) =>
  new Intl.DateTimeFormat(uiLang(locale), { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${iso}T12:00:00Z`));
const readLang = (l: string): ReadLang => (l === 'en' || l === 'de' ? l : 'ru');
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
            <p className="rm-rotate no-print">
              <span aria-hidden="true">⟲</span> {t('rm.rotate')}
            </p>
            <div
              className={slides ? 'rm-split' : 'rm-split solo'}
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
                    <a className="rm-full rm-pdf" href={`#/rambam/${date}/slides`} aria-label={t('rm.deckOpen')} title={t('rm.deckOpen')}>
                      PDF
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

/** the word is in the Tanakh dictionary: «Учу» / «Знаю» put it into «Мои слова» (as the window over a word of the Prophets) */
function TanakhButtons({ id }: { id: string }) {
  const { t } = useI18n();
  const store = useWordStore();
  const box = boxOf(store, id);
  const known = box >= KNOWN_BOX;
  const learning = box > 0 && !known;
  return (
    <>
      <p className="wp-btns tk-w-btns">
        <button type="button" className="tk-w-learn" aria-pressed={learning} onClick={() => (learning ? unmark(id) : markLearn(id))}>
          {learning ? `● ${t('words.learn')}` : t('words.learn')}
        </button>
        <button type="button" className="tk-w-know" aria-pressed={known} onClick={() => (known ? unmark(id) : markKnown(id))}>
          {known ? `✓ ${t('words.know')}` : t('words.know')}
        </button>
      </p>
    </>
  );
}

interface Open {
  word: string;
  x: number;
  top: number;
  bottom: number;
}
/** the window over a tapped word: the word, how it is read, its translation here and the dictionary form */
function RambamWord({ dict, box }: { dict: RambamDict | null; box: React.RefObject<HTMLDivElement | null> }) {
  const { t, locale } = useI18n();
  const [open, setOpen] = useState<Open | null>(null);
  const pop = useRef<HTMLDivElement>(null);
  const [terms, setTerms] = useState<RambamTerms | null>(null);
  const [lex, setLex] = useState<Lexicon | null>(null);
  useEffect(() => {
    loadTerms(rmLang(locale)).then(setTerms);
    loadLexicon(rmLang(locale)).then(setLex);
  }, [locale]);
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest?.('.rm-w') as HTMLElement | null;
      if (el) {
        const r = el.getBoundingClientRect();
        setOpen({ word: el.textContent ?? '', x: r.left + r.width / 2 + scrollX, top: r.top + scrollY, bottom: r.bottom + scrollY });
      } else if (!pop.current?.contains(e.target as Node)) setOpen(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null);
    const close = () => setOpen(null);
    const col = box.current;
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    col?.addEventListener('scroll', close, { passive: true });
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey);
      col?.removeEventListener('scroll', close);
    };
  }, [box]);
  const [pos, setPos] = useState<CSSProperties>({ visibility: 'hidden' });
  useLayoutEffect(() => {
    if (!open || !pop.current) return;
    const b = pop.current.getBoundingClientRect();
    const left = Math.max(scrollX + 8, Math.min(open.x - b.width / 2, scrollX + document.documentElement.clientWidth - b.width - 8));
    const above = open.top - scrollY > b.height + 14;
    setPos({ left, top: above ? open.top - b.height - 8 : open.bottom + 8 });
  }, [open, dict]);
  // перевод основной формы: слово словаря Танаха — из словаря Танаха (на языке сайта), «Слово ґалахи» — из её словаря (ru / en)
  const tid = open ? dict?.[entryKey(dict, open.word)]?.[2] : undefined;
  const needDict = !!tid && !tid.startsWith('h:');
  const [tdict, setTdict] = useState<Dict | null>(null);
  useEffect(() => {
    if (needDict && !tdict) loadTanakhDict(readLang(locale) as 'ru' | 'en' | 'de').then(setTdict);
  }, [needDict, tdict, locale]);
  useEffect(() => setTdict(null), [locale]);
  if (!open) return null;
  const ek = entryKey(dict, open.word);
  const entry = dict?.[ek];
  const term = terms ? terms.t[terms.w[ek]] : undefined;
  const id = entry?.[2];
  // the word is in Tanakh in some form: the Tanakh dictionary, or a halachah word that OSHB finds in Tanakh
  const tanakh = !!id && (!id.startsWith('h:') || !!lex?.[id.slice(2)]?.[2]);
  const baseTr = !id ? undefined : entry?.[3] ? entry[3] : id.startsWith('h:') ? lex?.[id.slice(2)]?.[1] : tdict?.tr[id];
  /*
   * Карточка слова (владелец, 02.12.2026: «нет перевода основной формы — полностью переделаем карточку»): иврит пишется справа налево,
   * поэтому сверху справа — слово из текста, рядом мелко — как читается, слева напротив — его перевод; ниже справа — основная форма,
   * слева напротив — её перевод; дальше — термин и «Учу» / «Знаю».
   */
  return createPortal(
    <div className="wp rm-pop rmw" ref={pop} style={pos} role="dialog" aria-label={open.word} onClick={(e) => (e.target as HTMLElement).closest('.wp-btns button') && setTimeout(() => setOpen(null), 180)}>
      <button type="button" className="wp-x" aria-label={t('menu.close')} onClick={() => setOpen(null)}>
        ×
      </button>
      <div className="rmw-row rmw-top">
        <span className="he rmw-he" lang="he" dir="rtl">
          {open.word}
        </span>
        <span className="rmw-read">{readHebrew(open.word, readLang(locale))}</span>
        <span className="rmw-tr">{entry ? entry[0] : ''}</span>
      </div>
      {entry && entry[1] && (
        <div className="rmw-row rmw-base">
          <span className="he rmw-he2" lang="he" dir="rtl" title={t('rm.base')}>
            {entry[1]}
          </span>
          <span className="rmw-mid">
            <InTanakh show={tanakh} />
          </span>
          <span className="rmw-tr2">{baseTr ?? ''}</span>
        </div>
      )}
      <div className="wp-main">
        {!entry && <p className="wp-meta">{dict ? t('rm.noWord') : t('rm.loading')}</p>}
        {entry && locale === 'de' && <p className="wp-meta">{t('rm.onlyRu')}</p>}
        {term && (
          <p className="rm-term">
            <b>{term[0]}</b> — {term[1]}
          </p>
        )}
        {id && (id.startsWith('h:') ? <HalachaButtons id={id.slice(2)} /> : <TanakhButtons id={id} />)}
      </div>
    </div>,
    document.body,
  );
}
