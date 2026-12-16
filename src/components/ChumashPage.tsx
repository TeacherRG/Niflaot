import '@fontsource/noto-serif-hebrew/400.css';
import { Fragment, useEffect, useMemo, useState } from 'react';
import { useI18n, uiLang } from '../i18n';
import { TopBar } from './TopBar';
import { Colophon } from './Colophon';
import { ReadingSettings, useReadingLook } from './ReadingSettings';
import { ReadingMenu } from './ReadingMenu';
import { NotFound, PageLoading } from './PageStates';
import { hebrewNumber } from '../core/hebrewDate';
import { markStudied } from '../core/habit';
import { earn } from '../core/coins';
import { loadView, saveView, stripTaamim, todayISO, tokens, type View } from '../core/reading';
import { translitToken } from '../core/tehillimTranslit';
import { BOOK_NAME, inIsraelNow, loadBook, span } from '../core/torahReading';
import { dayOfWeek, loadComm, loadTorahWords, type TorahWords, PARSHA_COUNT, parshaIndex, parshaInfo, parshaName, parshaSlug, rashiTr, weekParshiot, type Aliyah, type CommBook } from '../core/chumash';
import type { TorahBook } from '../core/torahReading';
import { WordPop } from './WordPop';
import { ListenBar } from './ListenBar';
import { useHideChromeOnScroll } from '../core/readingChrome';
import { aliyahItems, chumashSlug, hebrewGroups, verseKey } from '../core/readingNarration';

/** воскресенье для названий дней недели */
const SUNDAY = '2026-11-01';
/** части главы, как в Хумаше: ראשון … שביעי */
const DAY_HE = ['רִאשׁוֹן', 'שֵׁנִי', 'שְׁלִישִׁי', 'רְבִיעִי', 'חֲמִישִׁי', 'שִׁשִּׁי', 'שְׁבִיעִי'];
const DONE_KEY = 'niflaot:chumash-done';
/** какие комментарии показывать — только на устройстве */
const COMM_KEY = 'niflaot:chumash-comm';
interface CommView {
  rashi: boolean;
  turim: boolean;
  /** перевод Раши рядом с оригиналом */
  tr: boolean;
}
function readComm(he: boolean): CommView {
  try {
    const v = JSON.parse(localStorage.getItem(COMM_KEY) ?? 'null') as Partial<CommView> | null;
    if (v) return { rashi: v.rashi !== false, turim: v.turim !== false, tr: v.tr !== false };
  } catch {
    /* нет хранилища */
  }
  return { rashi: true, turim: true, tr: !he };
}
/** комментарии одной книги: Раши на иврите, его перевод, «Кицур Бааль ґа-Турим» */
interface BookComm {
  rashi?: CommBook;
  rashiTr?: CommBook;
  trLang: 'en' | 'de';
  turim?: CommBook;
}

/** один комментарий к стиху: строками «перевод слева — иврит справа», как в Пророках (`tk-st cols`); без перевода — только иврит */
function CommBox({ by, note, he, tr, trLang }: { by: string; note?: string; he: string[]; tr?: string[]; trLang: string }) {
  const heP = (x: string, k: number) => <p key={`h${k}`} className="he" lang="he" dir="rtl" dangerouslySetInnerHTML={{ __html: x }} />;
  const trP = (x: string, k: number) => <p key={`t${k}`} lang={trLang} dangerouslySetInnerHTML={{ __html: x }} />;
  const pairs = !!tr?.length;
  return (
    <div className={`tk-st chm-comm${pairs ? ' cols' : ''}`} dir="ltr">
      <span className="tk-st-by">
        {by}
        {note && <small> · {note}</small>}
      </span>
      {pairs ? (
        <div className="tk-cols">
          {Array.from({ length: Math.max(he.length, tr.length) }, (_, k) => (
            <Fragment key={k}>
              {tr[k] !== undefined ? trP(tr[k], k) : <span />}
              {he[k] !== undefined ? heP(he[k], k) : <span />}
            </Fragment>
          ))}
        </div>
      ) : (
        he.map(heP)
      )}
    </div>
  );
}
/** главы, которые бывают сдвоенными */
const COMBOS: [number, number][] = [[21, 22], [26, 27], [28, 29], [31, 32], [38, 39], [41, 42], [50, 51]];

function readDone(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(DONE_KEY) ?? '{}') as Record<string, number>;
  } catch {
    return {};
  }
}

/**
 * «Хумаш — глава недели по дням» (`#/reading/chumash[/<глава>[/<1–7 | all>]]`): вся Тора по недельным главам, глава — по семи алиёт,
 * как в Хитасе (воскресенье — 1-я … Шабат — 7-я), или целиком. Сдвоенная неделя — обе главы (`vayakhel+pekudei`). Логика — `src/core/chumash.ts`.
 */
export function ChumashPage({ parsha, day }: { parsha?: string; day?: string }) {
  const { t, locale, ui } = useI18n();
  const today = todayISO();
  const il = inIsraelNow();
  const thisWeek = useMemo(() => weekParshiot(today, il), [today, il]);
  const list = parsha ? parsha.split('+').map(parshaIndex) : thisWeek;
  const isWeek = list.join('+') === thisWeek.join('+');
  const todayDay = dayOfWeek(today);
  const n = day === 'all' ? 0 : day ? Number(day) : isWeek ? todayDay : 1;
  const valid = list.length > 0 && list.every((i) => i >= 0) && Number.isInteger(n) && n >= 0 && n <= 7;
  const key = list.map(parshaSlug).join('+');
  const thisKey = thisWeek.map(parshaSlug).join('+');

  const [view, setView] = useState<View>(loadView);
  useReadingLook(view);
  const setV = (v: View) => {
    setView(v);
    saveView(v);
  };

  /** что читать: алия дня каждой главы недели или вся глава */
  const parts = useMemo<{ p: number; a: Aliyah }[]>(
    () => (valid ? list.flatMap((p) => parshaInfo(p).aliyot.filter((a) => n === 0 || a.n === n).map((a) => ({ p, a }))) : []),
    [valid, key, n], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const [text, setText] = useState<{ p: number; a: Aliyah; verses: [string, string][] }[] | null>(null);
  const [failed, setFailed] = useState(false);
  useHideChromeOnScroll();
  useEffect(() => {
    let live = true;
    setText(null);
    Promise.all(
      parts.map(async ({ p, a }) => {
        const book = await loadBook(a.k);
        const keys = Object.keys(book);
        const from = keys.indexOf(a.b);
        const to = keys.indexOf(a.e);
        return { p, a, verses: keys.slice(from, to + 1).map((r) => [r, book[r]] as [string, string]) };
      }),
    )
      .then((x) => live && setText(x))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [parts]);

  // разбор слов — для окошка над словом (перевод, словарная форма, «Учу» / «Знаю»)
  const [words, setWords] = useState<Partial<Record<TorahBook, TorahWords>>>({});
  const wordBooks = [...new Set(parts.map(({ a }) => a.k))].join(',');
  useEffect(() => {
    let live = true;
    const books = wordBooks.split(',').filter(Boolean) as TorahBook[];
    Promise.all(books.map(async (k) => [k, await loadTorahWords(k)] as const))
      .then((x) => live && setWords(Object.fromEntries(x)))
      .catch(() => {
        /* без окошка над словом */
      });
    return () => {
      live = false;
    };
  }, [wordBooks]);

  const [comm, setCommState] = useState<CommView>(() => readComm(ui === 'he'));
  const setComm = (c: CommView) => {
    setCommState(c);
    try {
      localStorage.setItem(COMM_KEY, JSON.stringify(c));
    } catch {
      /* нет хранилища */
    }
  };
  const [cm, setCm] = useState<Partial<Record<TorahBook, BookComm>>>({});
  const booksKey = [...new Set(parts.map(({ a }) => a.k))].join(',');
  useEffect(() => {
    if (!comm.rashi && !comm.turim) return;
    let live = true;
    const books = booksKey.split(',').filter(Boolean) as TorahBook[];
    Promise.all(
      books.map(async (k) => {
        const trLang = rashiTr(locale, k);
        const [rashi, rashiTr_, turim] = await Promise.all([
          comm.rashi ? loadComm('rashi-he', k) : undefined,
          comm.rashi && comm.tr ? loadComm(trLang === 'de' ? 'rashi-de' : 'rashi-en', k) : undefined,
          comm.turim ? loadComm('turim-he', k) : undefined,
        ]);
        return [k, { rashi, rashiTr: rashiTr_, trLang, turim }] as const;
      }),
    )
      .then((x) => live && setCm(Object.fromEntries(x)))
      .catch(() => {
        /* без комментариев */
      });
    return () => {
      live = false;
    };
  }, [booksKey, comm.rashi, comm.turim, comm.tr, locale]);

  const trLang = ui === 'uk' ? 'uk' : locale === 'en' || locale === 'de' ? locale : 'ru';
  const trOn = view.tr !== 'he';
  const nameLang = ui === 'he' ? 'he' : locale;
  const title = list.filter((i) => i >= 0).map((i) => parshaName(i, nameLang)).join(' – ');
  const titleHe = list.filter((i) => i >= 0).map((i) => parshaInfo(i).he).join(' – ');
  const dayName = (k: number, short = false) =>
    k === 7 ? t('shn.shabbat') : new Intl.DateTimeFormat(uiLang(locale), { weekday: short ? 'short' : 'long', timeZone: 'UTC' }).format(Date.parse(`${SUNDAY}T12:00:00Z`) + (k - 1) * 86_400_000);

  useEffect(() => {
    document.title = `${t('chm.title')} · ${title} · ${t('app.title')}`;
  }, [t, title]);

  const doneId = `${key}:${n}`;
  const [done, setDone] = useState(() => !!readDone()[doneId]);
  useEffect(() => setDone(!!readDone()[doneId]), [doneId]);
  const markDone = () => {
    const all = readDone();
    if (all[doneId]) delete all[doneId];
    else {
      all[doneId] = Math.floor(Date.now() / 1000);
      markStudied();
      earn('read', `ch:${doneId}:${today}`);
    }
    try {
      localStorage.setItem(DONE_KEY, JSON.stringify(all));
    } catch {
      /* нет хранилища */
    }
    setDone(!done);
  };

  if (!valid) return <NotFound />;
  const go = (slug: string, d: number | 'all') => {
    location.hash = `#/reading/chumash/${slug}/${d}`;
  };

  return (
    <>
      <TopBar title={t('reading.title')} />
      <div className="wrap rd">
        <div className="rd-corner no-print">
          <ReadingMenu />
          <ReadingSettings view={view} setV={setV} audio={false} living={false} layout />
        </div>
        <header className="tk-head">
          <p className="tk-kicker">
            📖 {t('reading.title')} · <span className="he">חֻמָּשׁ</span>
          </p>
          <h1>
            {title} {ui !== 'he' && <span className="he">{titleHe}</span>}
          </h1>
          <p className="ac-lead">{t('chm.lead')}</p>
          <p className="ac-lead">
            {n === 0 ? t('chm.whole') : t('chm.dayHeader', { n, day: dayName(n) })}
            {(!isWeek || n !== todayDay) && (
              <>
                {' · '}
                <a href="#/reading/chumash">{t('chm.toToday')}</a>
              </>
            )}
          </p>
        </header>

        <nav className="rd-nav chm-nav" aria-label={t('chm.pick')}>
          <label className="rd-pick">
            <span className="sr-only">{t('chm.pickParsha')}</span>
            <select value={key} onChange={(e) => go(e.target.value, 1)}>
              {Array.from({ length: PARSHA_COUNT }, (_, i) => {
                const pair = COMBOS.find(([, b]) => b === i);
                const slug = pair ? pair.map(parshaSlug).join('+') : '';
                const mark = (s: string) => (s === thisKey ? ` · ${t('chm.thisWeek')}` : '');
                return (
                  <Fragment key={i}>
                    <option value={parshaSlug(i)}>
                      {i + 1}. {parshaName(i, nameLang)}
                      {mark(parshaSlug(i))}
                    </option>
                    {pair && (
                      <option value={slug}>
                        {pair[0] + 1}–{i + 1}. {pair.map((x) => parshaName(x, nameLang)).join(' – ')}
                        {mark(slug)}
                      </option>
                    )}
                  </Fragment>
                );
              })}
            </select>
          </label>
        </nav>
        <nav className="chm-days no-print" aria-label={t('chm.pick')}>
          {[1, 2, 3, 4, 5, 6, 7].map((k) => (
            <a key={k} href={`#/reading/chumash/${key}/${k}`} aria-current={k === n ? 'page' : undefined} className={isWeek && k === todayDay ? 'today' : undefined}>
              <b>{k}</b>
              <small>{dayName(k, true)}</small>
            </a>
          ))}
          <a href={`#/reading/chumash/${key}/all`} aria-current={n === 0 ? 'page' : undefined}>
            <b>1–7</b>
            <small>{t('chm.all')}</small>
          </a>
        </nav>

        <div className="chm-comm-pick no-print" role="group" aria-label={t('chm.comm')}>
          <span>{t('chm.comm')}:</span>
          <button type="button" aria-pressed={comm.rashi} onClick={() => setComm({ ...comm, rashi: !comm.rashi })}>
            {comm.rashi ? '✓ ' : ''}
            {t('tanakh.rashi')}
          </button>
          <button type="button" aria-pressed={comm.turim} onClick={() => setComm({ ...comm, turim: !comm.turim })}>
            {comm.turim ? '✓ ' : ''}
            {t('chm.turim')}
          </button>
          {comm.rashi && (
            <button type="button" aria-pressed={comm.tr} onClick={() => setComm({ ...comm, tr: !comm.tr })}>
              {comm.tr ? '✓ ' : ''}
              {t('chm.commTr')}
            </button>
          )}
        </div>

        {view.tr !== 'tr' && Object.keys(words).length > 0 && (
          <p className="tk-hint no-print">{t(matchMedia('(hover: hover) and (pointer: fine)').matches ? 'wp.hint' : 'wp.hintTouch')}</p>
        )}
        {view.tr !== 'tr' && <WordPop torah />}
        {/* «Слушать»: the Hebrew of the day's aliyah read aloud, the Names as in learning (src/core/readingNarration.ts; owner, 10.12.2026) */}
        {text && text.length > 0 && (
          <div className="rd-listen no-print">
            <ListenBar
              key={`${key}-${n}`}
              slug={chumashSlug(text[0].a.k)}
              lang="he"
              title={title}
              passage
              follow
              load={() => hebrewGroups(text.map(({ p, a, verses }) => ({ label: `${parshaInfo(p).he} · ${DAY_HE[a.n - 1]}`, items: aliyahItems(a.k, verses) })))}
            />
          </div>
        )}
        {failed ? (
          <p className="rd-note">{t('reading.failed')}</p>
        ) : !text ? (
          <PageLoading />
        ) : (
          <article
            className={trOn ? `rd-text rd-tr rd-tr-${view.tr}${view.tr === 'duo' && view.trBig === 'he' ? ' rd-hebig' : ''}` : 'rd-text he chm'}
            lang={trOn ? locale : 'he'}
            dir={trOn ? view.trDir : 'rtl'}
          >
            {text.map(({ p, a, verses }, pi) => (
              <section key={`${p}-${a.n}`} className="chm-part">
                {(pi === 0 || text[pi - 1].p !== p) && list.length > 1 && <h2 className="chm-parsha he" lang="he" dir="rtl">פָּרָשַׁת {parshaInfo(p).he}</h2>}
                <h2 className="rd-ch chm-aliyah" dir={ui === 'he' ? 'rtl' : 'ltr'}>
                  {ui !== 'he' && `${t('chm.aliyah', { n: a.n })} · ${BOOK_NAME[a.k][locale]} ${span(a.b, a.e)} · `}
                  <span className="he" lang="he">{DAY_HE[a.n - 1]}</span>
                </h2>
                {verses.map(([r, v], vi) => {
                  const [c, vn] = r.split(':').map(Number);
                  const chapter = vi === 0 || verses[vi - 1][0].split(':')[0] !== String(c);
                  const toks = tokens(v);
                  const codes = words[a.k]?.[r];
                  let wi = 0;
                  /** кусок между пробелами — слова через макаф, каждое открывает окошко (WordPop) */
                  const heWords = (shown: string) =>
                    !codes
                      ? shown
                      : shown.split('־').map((part, j, all) => {
                          const m = part.match(/^(.*?)(׃?)$/)!;
                          const code = m[1] ? codes[wi++] : 0;
                          return (
                            <Fragment key={j}>
                              {m[1] && (
                                <span className="tk-hw" data-c={code || ''}>
                                  {m[1]}
                                </span>
                              )}
                              {m[2]}
                              {j < all.length - 1 && '־'}
                            </Fragment>
                          );
                        });
                  return (
                    <Fragment key={r}>
                      {chapter && vi > 0 && <h3 className="rd-ch chm-perek he" lang="he">פֶּרֶק {hebrewNumber(c)}</h3>}
                      <p className="rd-v">
                        <span className="rd-vn" aria-hidden="true">
                          {trOn ? (vn === 1 || vi === 0 ? `${c}:${vn}` : vn) : hebrewNumber(vn).replace(/[׳״]/g, '')}
                        </span>{' '}
                        <span data-read={verseKey(a.k, r)} lang={trOn ? undefined : 'he'}>
                        {toks.map((x, i) => {
                          const he = view.taamim ? x.s : stripTaamim(x.s);
                          if (!trOn) return <Fragment key={i}>{heWords(he)} </Fragment>;
                          let tr = translitToken(x.s, trLang, view.pron);
                          if (i === 0 && tr) tr = tr.charAt(0).toUpperCase() + tr.slice(1);
                          return (
                            <Fragment key={i}>
                              <span className="rd-w">
                                {view.tr === 'tr' ? (
                                  tr
                                ) : (
                                  <>
                                    <span className="rd-tr-w">{tr}</span>
                                    <span className="rd-tr-h he" lang="he" dir="rtl">
                                      {heWords(he)}
                                    </span>
                                  </>
                                )}
                              </span>{' '}
                            </Fragment>
                          );
                        })}
                        </span>
                      </p>
                      {comm.rashi && cm[a.k]?.rashi?.[r] && (
                        <CommBox
                          by={t('tanakh.rashi')}
                          note={cm[a.k]!.rashiTr && (cm[a.k]!.trLang === 'en' && locale !== 'en') ? t('tanakh.commEnOnly') : undefined}
                          he={cm[a.k]!.rashi![r]}
                          tr={cm[a.k]!.rashiTr?.[r]}
                          trLang={cm[a.k]!.trLang}
                        />
                      )}
                      {comm.turim && cm[a.k]?.turim?.[r] && (
                        <CommBox by={t('chm.turim')} note={ui === 'he' ? undefined : t('chm.heOnly')} he={cm[a.k]!.turim![r]} trLang="he" />
                      )}
                    </Fragment>
                  );
                })}
              </section>
            ))}
          </article>
        )}

        {text && (
          <div className={`tk-done rd-done no-print${done ? ' on' : ''}`}>
            <label>
              <input type="checkbox" checked={done} onChange={markDone} />
              <span>{t('reading.doneCheck')}</span>
            </label>
          </div>
        )}
        {text && n > 0 && (
          <nav className="chm-next no-print">
            {n > 1 && <a href={`#/reading/chumash/${key}/${n - 1}`}>‹ {dayName(n - 1)}</a>}
            {n < 7 && <a href={`#/reading/chumash/${key}/${n + 1}`}>{dayName(n + 1)} ›</a>}
          </nav>
        )}
        <p className="rd-credit">{t('torah.source')}</p>
        {(comm.rashi || comm.turim) && <p className="rd-credit">{t('chm.commSource')}</p>}
      </div>
      <Colophon />
    </>
  );
}
