import { useEffect, useMemo, useState } from 'react';
import { useI18n } from '../i18n';
import type { Lesson, MemoData, MemoItem, MemoItemText } from '../lessons/types';
import { gematriaLines, lettersLine, memoHasColor, memoImages } from '../core/memo';
import { displayNames } from '../core/names';
import { cardHe } from '../core/cardNikud';
import { SITE_HOST } from '../core/site';
import { Icon } from './ui';
import { PrintMasthead } from './PrintBrand';
import { SOURCES, sourceLabel } from '../sources';
import { HebrewRuns } from './Hebrew';

const OPTS_KEY = 'niflaot:print-memo-options';
/** pics — the pictures of the cards and of the explanations: line art to colour or the colour set (if the lesson has one) */
type Options = { cards: boolean; info: boolean; color: boolean; pics: 'line' | 'color' };

function loadOptions(): Options {
  try {
    return { cards: true, info: true, color: false, pics: 'line', ...JSON.parse(localStorage.getItem(OPTS_KEY) ?? '{}') };
  } catch {
    return { cards: true, info: true, color: false, pics: 'line' };
  }
}

/** The cards to cut out: 4 in a row, dashed cut lines; on paper they start a page of their own (nothing to cut through on the back). */
function CardPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="pm-page">
      <div className="pm-page-h">✂ {title}</div>
      <div className="pm-cards">{children}</div>
    </section>
  );
}

/**
 * One pair explained for paper — dense, like a reference column: a small picture, the number, the title (and what is on the
 * picture), the Torah words; then run-in paragraphs: the commentary (Hebrew and its translation), «Знаете ли вы?», the
 * numbers, «Чему это учит?». Fits a column of half the page; never cut between columns or pages.
 */
function PrintPair({ item, text, n, img, caption, slug }: { item: MemoItem; text: MemoItemText; n: number; img?: string; caption: boolean; slug: string }) {
  const { t, locale } = useI18n();
  const src = SOURCES[item.source];
  // слова Торы пары и стороны её равенств — с огласовками урока; слова комментатора — как в издании
  const he = (s: string) => cardHe(slug, s);
  return (
    <div className="pp">
      <div className="pp-top">
        {img && <img className="pp-img" src={img} alt="" />}
        <div className="pp-head">
          <h3>
            <span className="pp-n">{n}</span>
            {text.title}
          </h3>
          {caption && <div className="pp-cap">{text.caption}</div>}
          <div className="pp-verse he">{he(item.verse)}</div>
          <div className="pp-verse-tr">{text.verse}</div>
        </div>
      </div>
      <div className="pp-quote">
        <p className="he" dir="rtl">
          {displayNames(item.quote)}
        </p>
        <p>
          <b className="pp-k">{t('memo.commentary')}:</b> {text.quote}
          {src && <span className="pp-src"> — {sourceLabel(src, locale).title}</span>}
        </p>
      </div>
      <p>
        <b className="pp-k">{t('memo.know')}</b> <HebrewRuns text={text.explain} />
      </p>
      {item.gematria && (
        <div className="pp-calc">
          <b className="pp-k">{t('memo.gematria')}</b>
          {item.gematria.map((g, k) => (
            <div key={k}>
              {gematriaLines(g, he).map((l, j) => (
                <div key={j} className="pp-eq">
                  <HebrewRuns text={l} />
                </div>
              ))}
              {!g.b && text.note && (
                <div className="pp-note">
                  {g.v} = <HebrewRuns text={text.note} />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      {item.letters && (
        <div className="pp-calc">
          <b className="pp-k">{t('memo.lettersTitle')}</b>
          {item.letters.map((l, k) => (
            <div key={k} className="pp-eq">
              <span className="pp-kind">
                <HebrewRuns text={t(`memo.kind.${l.kind}`)} />
              </span>{' '}
              <HebrewRuns text={lettersLine(l, he)} />
            </div>
          ))}
        </div>
      )}
      <p className="pp-moral">
        <b className="pp-k">{t('memo.learn')}</b> {text.moral}
      </p>
    </div>
  );
}

/** The Memo on paper — a separate print variant: cards to cut out, the explanations of the pairs, colouring pages. */
export function PrintMemo({ lesson, memo }: { lesson: Lesson; memo: MemoData }) {
  const { t, pick } = useI18n();
  const text = pick(lesson.texts).value;
  const mt = text.memo;
  const [opt, setOpt] = useState(loadOptions);
  const hasColor = useMemo(() => memoHasColor(lesson), [lesson]);
  const line = useMemo(() => memoImages(lesson, true), [lesson]);
  const colored = useMemo(() => (hasColor ? memoImages(lesson) : line), [lesson, hasColor, line]);
  // the cards and the explanations — as chosen; the full-page colouring pages are always line art
  const images = hasColor && opt.pics === 'color' ? colored : line;

  useEffect(() => {
    document.title = `${t('memo.tabMemo')} · ${text.title} · ${t('print.button')}`;
  }, [text.title, t]);

  const toggle = (k: 'cards' | 'info' | 'color') => change({ [k]: !opt[k] });
  const change = (part: Partial<Options>) =>
    setOpt((o) => {
      const n = { ...o, ...part };
      try {
        localStorage.setItem(OPTS_KEY, JSON.stringify(n));
      } catch {}
      return n;
    });

  if (!mt) return null;
  return (
    <div className="print-view">
      <div className="print-bar no-print">
        <a className="btn ghost" href={`#/${lesson.slug}/memo`}>
          {t('print.back')}
        </a>
        <div className="print-variant" role="group">
          <a className="btn ghost" href={`#/${lesson.slug}/print`}>
            {t('print.worksheet')}
          </a>
          <span className="btn gold" aria-current="page">
            {t('print.memo')}
          </span>
        </div>
        <div className="print-opts" role="group" aria-label={t('print.options')}>
          {(
            [
              ['cards', 'print.memoCards'],
              ['info', 'print.memoInfo'],
              ['color', 'print.memoColor'],
            ] as const
          ).map(([k, label]) => (
            <label key={k}>
              <input type="checkbox" checked={opt[k]} onChange={() => toggle(k)} />
              {t(label)}
            </label>
          ))}
        </div>
        {hasColor && (
          <div className="print-opts" role="radiogroup" aria-label={t('print.memoPics')}>
            <span>{t('print.memoPics')}:</span>
            {(
              [
                ['line', 'print.memoPicsLine'],
                ['color', 'print.memoPicsColor'],
              ] as const
            ).map(([k, label]) => (
              <label key={k}>
                <input type="radio" name="pm-pics" checked={opt.pics === k} onChange={() => change({ pics: k })} />
                {t(label)}
              </label>
            ))}
          </div>
        )}
        <button className="btn" onClick={() => window.print()}>
          <Icon name="print" size={18} />
          {t('print.print')}
        </button>
      </div>

      <article className="sheet-paper pm">
        <PrintMasthead lesson={lesson} />
        <header className="pm-head">
          <div className="p-heb he">{lesson.hebrewTitle}</div>
          <h1>
            {t('memo.title')} · {text.title}
          </h1>
          <p>{t('memo.printIntro')}</p>
        </header>

        {/* the reading part first: the explanations in two columns (with what is on each picture) — or, without them, only
            the short legend for the cards; then the cards on pages of their own */}
        {opt.info ? (
          <section className="pm-info">
            <h2>{t('memo.explanations')}</h2>
            <div className="pm-cols">
              {memo.items.map((it, k) => (
                <PrintPair key={k} item={it} text={mt.items[k]} n={k + 1} img={images[k]} caption={opt.cards} slug={lesson.slug} />
              ))}
            </div>
          </section>
        ) : (
          opt.cards && (
            <section className="pm-legend">
              <h2>{t('memo.legend')}</h2>
              <ol>
                {mt.items.map((it, k) => (
                  <li key={k}>
                    <b>{it.title}.</b> {it.caption}
                  </li>
                ))}
              </ol>
            </section>
          )
        )}

        {opt.cards &&
          /* on paper a pair is two equal pictures: each set — a page of its own (4 × 3), so one page may also be printed twice;
             the small number on a card is the number of its explanation */
          [1, 2].map((set) => (
            <CardPage key={set} title={`${t('memo.picCards')} · ${t('memo.printSet', { n: set })}`}>
              {memo.items.map((_, i) => (
                <div key={i} className="pm-card pm-pic">
                  <img src={images[i]} alt="" />
                  <span className="pm-num">{i + 1}</span>
                </div>
              ))}
            </CardPage>
          ))}

        {opt.color &&
          memo.items.map((it, k) => (
            <section key={k} className="pm-color">
              <img src={line[k]} alt={mt.items[k].caption} />
              <p>
                {k + 1}. {mt.items[k].title} — <span className="he">{cardHe(lesson.slug, it.verse)}</span>
              </p>
            </section>
          ))}

        <footer className="p-foot">
          <p className="p-holy">{t('print.holy')}</p>
          {SITE_HOST} · {t('memo.shabbat')} · © 5787
        </footer>
      </article>
    </div>
  );
}
