import type { MessageKey } from '../i18n/locales/ru';
import { ListenBar } from './ListenBar';
import { AddCourse } from './AddCourse';
import { readKey, tanakhLang, tanakhNarration, tanakhSlug } from '../core/tanakhNarration';
import { Fragment, useCallback, useEffect, useRef, useState, useMemo } from 'react';
import { ChainInvite } from './ChainInvite';
import { storyOfVerses, useStories } from '../core/stories';
import { Icon, useDismiss } from './ui';
import { useI18n, uiLang } from '../i18n';
import { useMode } from '../core/mode';
import { useCourses } from '../core/courses';
import { TopBar } from './TopBar';
import { Colophon } from './Colophon';
import { BOOKS, rangeLabel, type Section } from '../core/tanakhCycle';
import { cycleDayFor, loadDay, localToday, readingPlan, readingMinutes, type Commentary, type DayContent, type ReadingPlan, type SectionDay, type DayVerse, type Tr } from '../core/tanakh';
import { civilDate, hebrewNumber, jewishDate } from '../core/hebrewDate';
import { TanakhMasthead } from './PrintBrand';
import { TanakhWords } from './TanakhWords';
import { TanakhAtlas } from './TanakhAtlas';
import { VersesGraph } from './PassageGraph';
import { Fold } from './Fold';
import { loadAtlasDay, type AtlasDay } from '../core/atlas';
import { BeaconButton, HeVerse, WordPop, type Beacon, type LivingMark } from './WordPop';
import { LivingBeacon, LivingPop } from './LivingPop';
import { LIVING_SITE, hasLiving, loadLiving, rememberLiving, type Living } from '../core/living';
import { verseWords } from '../core/atlasKeys';
import { KeyPop } from './KeyPop';
import { keyRange, loadAtlasKeys, type AtlasKeys } from '../core/atlasKeys';
import { loadDayWords, type DayWords } from '../core/words';
import { TanakhGrammar } from './TanakhGrammar';
import { InfoMenu } from './InfoMenu';
import { setOtherPage } from '../core/assistant';
import { tanakhContext } from '../core/assistantPages';
import { useDone, useDoneStore } from '../core/tanakhDone';
import { takeGoto, useNotes, verseKey, type VerseRef } from '../core/notes';
import { VerseNoteBox, VerseTools } from './VerseNote';
import { routeLink, SITE_HOST } from '../core/site';
import { isDone } from '../core/academy';

export const SECTION_HE: Record<Section, string> = { neviim: 'נביאים', ketuvim: 'כתובים' };

/**
 * The page's one language menu: which text to show — the Hebrew and a translation, only a translation, or only the Hebrew —
 * and which commentaries to show: Metzudat David (a plain explanation of the verse) and Rashi. It applies to the verse and
 * to the commentaries. Russian and German are the project's translations (src/tanakh/ru, src/tanakh/de), ready week by
 * week; where a day has none, English stands in.
 */
type TextLang = 'he-ru' | 'he-en' | 'he-de' | 'ru' | 'en' | 'de' | 'he';
const TEXT_LANGS: TextLang[] = ['he-ru', 'he-en', 'he-de', 'ru', 'en', 'de', 'he'];
/** the project's own translations (the rest is English) */
type OwnLang = 'ru' | 'de';
const trOf = (l: TextLang): Tr | null => (l === 'he' ? null : (l.replace('he-', '') as Tr));
interface View {
  text: TextLang;
  /** Metzudat David */
  md: boolean;
  rashi: boolean;
}
const VIEW_KEY = 'niflaot:tanakh-view';
/** the translation in the site's language, keeping the shape of the choice: with the Hebrew, alone or Hebrew only */
const inLocale = (text: TextLang, locale: string): TextLang => {
  const tr: Tr = locale === 'ru' || locale === 'de' ? locale : 'en';
  return text === 'he' ? 'he' : text.startsWith('he-') ? `he-${tr}` : tr;
};
/**
 * The choice is remembered with the site's language it was made in (`loc`): another language picked in the list stays
 * while the site's language is the same; a new site language brings the translation in it (owner, 27.10.2026).
 */
function useView(locale: string): [View, (v: View) => void] {
  const [saved, set] = useState<View & { loc?: string }>(() => {
    try {
      const v = JSON.parse(localStorage.getItem(VIEW_KEY) ?? 'null');
      if (v && TEXT_LANGS.includes(v.text)) {
        // a choice saved before the commentaries (`st`, a switch of earlier explanations) becomes Metzudat David's
        const md = typeof v.md === 'boolean' ? v.md : v.st !== false;
        return { text: v.text, md, rashi: v.rashi === true, loc: typeof v.loc === 'string' ? v.loc : undefined };
      }
    } catch {}
    // by default: the Hebrew with the translation in the site's language, with Metzudat David
    return { text: 'he-en', md: true, rashi: false };
  });
  const view: View = { text: saved.loc === locale ? saved.text : inLocale(saved.text, locale), md: saved.md, rashi: saved.rashi };
  return [
    view,
    (v) => {
      const next = { text: v.text, md: v.md, rashi: v.rashi, loc: locale };
      set(next);
      try {
        localStorage.setItem(VIEW_KEY, JSON.stringify(next));
      } catch {}
    },
  ];
}

/**
 * One button for the page's languages: it shows the current choice and opens a list — the text languages and,
 * below a line, the commentaries on/off: Metzudat David, Rashi.
 */
function ViewMenu({ view, setView, soon }: { view: View; setView: (v: View) => void; soon: Record<OwnLang, boolean> }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(open, root, close);
  const label = (l: TextLang) => {
    const tr = trOf(l);
    return `${t(`tanakh.view.${l}`)}${tr && tr !== 'en' && soon[tr] ? ` — ${t('tanakh.ruSoon')}` : ''}`;
  };
  return (
    <div className="tk-view no-speak" ref={root}>
      <button type="button" className="lang-btn tk-view-btn" aria-haspopup="true" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <Icon name="globe" size={17} />
        <span>
          {t(`tanakh.view.${view.text}`)}
          {view.md && <small> · {t('tanakh.md')}</small>}
          {view.rashi && <small> · {t('tanakh.rashi')}</small>}
          {!view.md && !view.rashi && <small> · {t('tanakh.noComm')}</small>}
        </span>
        <Icon name="chevron" size={14} />
      </button>
      {open && (
        <div className="lang-list tk-view-list" role="menu" aria-label={t('tanakh.viewLabel')}>
          <div className="tk-view-head">{t('tanakh.viewLabel')}</div>
          {TEXT_LANGS.map((l) => (
            <button
              key={l}
              type="button"
              role="menuitemradio"
              aria-checked={view.text === l}
              onClick={() => {
                setView({ ...view, text: l });
                close();
              }}
            >
              <span className="code">{l === 'he' ? 'עב' : trOf(l)!.toUpperCase()}</span>
              <span className="name">{label(l)}</span>
              {view.text === l && <Icon name="check" size={16} />}
            </button>
          ))}
          <div className="tk-view-sep" />
          <div className="tk-view-head">{t('tanakh.commLabel')}</div>
          <button type="button" role="menuitemcheckbox" aria-checked={!view.md && !view.rashi} onClick={() => setView({ ...view, md: false, rashi: false })}>
            <span className="code">—</span>
            <span className="name">{t('tanakh.noCommLong')}</span>
            {!view.md && !view.rashi && <Icon name="check" size={16} />}
          </button>
          <button type="button" role="menuitemcheckbox" aria-checked={view.md} onClick={() => setView({ ...view, md: !view.md })}>
            <span className="code">✦</span>
            <span className="name">{t('tanakh.mdLong')}</span>
            {view.md && <Icon name="check" size={16} />}
          </button>
          <button type="button" role="menuitemcheckbox" aria-checked={view.rashi} onClick={() => setView({ ...view, rashi: !view.rashi })}>
            <span className="code">✦</span>
            <span className="name">{t('tanakh.rashi')}</span>
            {view.rashi && <Icon name="check" size={16} />}
          </button>
        </div>
      )}
    </div>
  );
}


/** The sources and licenses under a section, and its link to Sefaria (the link only on screen). */
function Sources({ sec, tr, cycle }: { sec: SectionDay; tr: Tr | null; cycle?: string }) {
  const { t } = useI18n();
  const v = sec.versions;
  const text = (
    <>
      {t('tanakh.sourceHe')} — {v.he?.title} ({v.he?.license}), Sefaria.{' '}
      {t('tanakh.sourceEn')} — {v.en?.title} ({v.en?.license}), Sefaria.{' '}
      {(v.md || v.rashi) && <>{t('tanakh.sourceComm', { title: (v.md ?? v.rashi)!.title ?? '' })} </>}
      {v.rashiEn && <>{t('tanakh.sourceRashiEn', { title: v.rashiEn.title ?? '' })} </>}
      {tr === 'en' && <>{t('tanakh.sourceEnMd')} </>}
      {tr === 'ru' && <>{t('tanakh.sourceRu')} </>}
      {tr === 'de' && <>{t('tanakh.sourceDe')} </>}
    </>
  );
  // источники и лицензии — в «ⓘ» (владелец, 22.12.2026); в печати — строкой, как было
  return (
    <footer className="tk-sources">
      <p className="print-only">{text}</p>
      <div className="tk-src-row no-print">
        <InfoMenu label="tanakh.sourcesInfo">
          {cycle && <p>{cycle}</p>}
          <p>{text}</p>
        </InfoMenu>
        {sec.refs.map((r) => (
          <a key={r.url} href={r.url} target="_blank" rel="noopener">
            {t('tanakh.onSefaria')} ↗
          </a>
        ))}
      </div>
    </footer>
  );
}

/** «Распечатать»: the page as it is shown (the chosen languages and commentaries); optionally both sections of the day. */
const BOTH_KEY = 'niflaot:tanakh-print-both';
function usePrintBoth(): [boolean, (v: boolean) => void] {
  const [v, set] = useState(() => {
    try {
      return localStorage.getItem(BOTH_KEY) === '1';
    } catch {
      return false;
    }
  });
  return [
    v,
    (x) => {
      set(x);
      try {
        localStorage.setItem(BOTH_KEY, x ? '1' : '0');
      } catch {}
    },
  ];
}

const bookOf = (slug: string) => BOOKS.find((b) => b.slug === slug)!;
const labelLang = (locale: string) => (locale === 'en' || locale === 'de' ? locale : 'ru');

/**
 * «Поделиться стихом»: картинка (стих, перевод, QR-код на день) и текст со ссылкой на день — через «Отправить…» телефона;
 * где делиться файлом нельзя (компьютер), картинка сохраняется, а текст копируется в буфер обмена. Код картинки
 * грузится только по нажатию.
 */
async function shareVerse(d: import('../core/shareCard').VerseCardData & { file: string }): Promise<'shared' | 'saved'> {
  const { renderVerseCard, shareOrSave } = await import('../core/shareCard');
  const blob = await renderVerseCard(d);
  const text = [d.source, d.hebrew, d.translation, `${d.cta} 👉 ${d.link}`].filter(Boolean).join('\n');
  const r = await shareOrSave(blob, d.file, text);
  if (r === 'saved') await navigator.clipboard?.writeText(text).catch(() => undefined);
  return r;
}

/** the translation with the Names' hyphen unbroken on screen (Б‑г / Г‑сподь / G‑tt: a non-breaking hyphen) */
const nb = (tr: Tr | null, x?: string) =>
  x && (tr === 'ru' ? x.replace(/([БГ])-(?=г|спод)/g, '$1\u2011') : tr === 'de' ? x.replace(/([Gg])-(?=tt)/g, '$1\u2011') : x);

/**
 * One commentary on a verse: its comments in Hebrew (when the Hebrew is shown) and in the chosen translation. Without a
 * translation in that language: Rashi — in English, marked; Metzudat David — in Hebrew, with a note (when only the
 * translation is shown, the Hebrew stands in).
 */
function Comm({ c, by, he, tr, read }: { c: Commentary; by: string; he: boolean; tr: Tr | null; read?: (k: number) => string }) {
  const { t } = useI18n();
  const own = tr ? c[tr] : undefined;
  const en = !own && tr && tr !== 'en' ? c.en : undefined;
  const showHe = !!c.he && (he || (!!tr && !own && !en));
  const pending = !!tr && !own && !en && !!c.he;
  if (!showHe && !own && !en) return null;
  const heP = (x: string, k: number) => <p key={`h${k}`} className="he" lang="he" dir="rtl" dangerouslySetInnerHTML={{ __html: x }} />;
  // `data-read` — «Слушать» lights the heard word here (Metzudat David's comments in the translation that is read)
  const trP = (x: string, k: number) => <p key={`t${k}`} lang={own ? tr! : 'en'} data-read={own && read ? read(k) : undefined} dangerouslySetInnerHTML={{ __html: nb(own ? tr : 'en', x)! }} />;
  const trs = own ?? en;
  // side by side: comment by comment in rows — the translation on the left, the Hebrew on the right
  const pairs = showHe && trs;
  return (
    <div className={`tk-st${pairs ? ' cols' : ''}`}>
      <span className="tk-st-by">
        {by}
        {en && <small> · {t('tanakh.commEnOnly')}</small>}
        {pending && <small className="no-print"> · {t('tanakh.commTr')}</small>}
      </span>
      {pairs ? (
        <div className="tk-cols">
          {Array.from({ length: Math.max(c.he!.length, trs.length) }, (_, k) => (
            <Fragment key={k}>
              {trs[k] !== undefined ? trP(trs[k], k) : <span />}
              {c.he![k] !== undefined ? heP(c.he![k], k) : <span />}
            </Fragment>
          ))}
        </div>
      ) : (
        <>
          {showHe && c.he!.map(heP)}
          {trs?.map(trP)}
        </>
      )}
    </div>
  );
}

/**
 * The verses of one section of one day: a heading at each new chapter, then verse by verse with the chosen commentaries.
 * `parse` — the words of the verses parsed (public/tanakh/words/<date>.json): each Hebrew word opens WordPop.
 */
function Verses({ verses, he, tr, md, rashi, parse, atlas, keys, living, notes }: { verses: DayVerse[]; he: boolean; tr: Tr | null; md: boolean; rashi: boolean; parse?: DayWords[Section]['v']; atlas?: AtlasDay['v']; keys?: AtlasKeys | null; living?: Map<number, Living>; notes?: { section: Section; date: string } }) {
  const { t, locale } = useI18n();
  // «Мои закладки»: закладка и заметка у каждого стиха (только у раздела на экране, не у второго раздела для печати)
  const store = useNotes();
  const [editing, setEditing] = useState<string | null>(null);
  return (
    <>
      {verses.map((v, i) => {
        const prev = verses[i - 1];
        const book = bookOf(v.b);
        const newChapter = !prev || prev.b !== v.b || prev.c !== v.c;
        const text = tr ? nb(tr, v[tr]) : undefined;
        const key = verseKey(v.b, v.c, v.v);
        // «Ключевое место» (src/core/atlasKeys.ts): the beacon — in the Hebrew phrase, or by the verse number when Hebrew isn't shown
        const ak = notes ? keys?.[`${v.b} ${v.c}:${v.v}`] : undefined;
        const range = ak && keyRange(v.he, ak.w);
        const beacon: Beacon | undefined = ak && range ? { k: `${v.b} ${v.c}:${v.v}`, range, label: `${t('keys.title')}: ${ak.t[labelLang(locale)]}` } : undefined;
        const inHebrew = he && !!parse;
        // «Мысль к стиху» (Теґилим, Living the Mizmor): маячок перед словами стиха; слов не нашлось или иврит не показан — у номера стиха
        const lv = notes && v.b === 'psalms' ? living?.get(Number(v.c)) : undefined;
        const marks: LivingMark[] = [];
        const loose: LivingMark[] = [];
        lv?.items.forEach((item, n) => {
          if (item.v !== Number(v.v)) return;
          const r = inHebrew && item.w ? keyRange(v.he, item.w) : null;
          const m = { id: `${lv.c}:${n}`, label: `${t('living.title')}${item.title ? `: ${item.title}` : ''}`, at: r ? r[0] : -1, phrase: '' };
          if (r) marks.push({ ...m, phrase: verseWords(v.he).slice(r[0], r[1] + 1).join(' ').replace(/׃$/, '') });
          else loose.push(m);
        });
        const vref: VerseRef | null = notes ? { key, date: notes.date, section: notes.section, text: text ?? v.en ?? '' } : null;
        return (
          <Fragment key={`${v.b}-${v.c}-${v.v}`}>
            {newChapter && (
              <h2 className="tk-chapter">
                {book.name[labelLang(locale)]} · {t('tanakh.chapter', { n: v.c })}{' '}
                <span className="he" lang="he">
                  {book.he} {hebrewNumber(v.c).replace(/[׳״]/g, '')}
                </span>
              </h2>
            )}
            <section className={`tk-verse${he && text ? ' cols' : ''}`} id={`v-${v.b}-${v.c}-${v.v}`}>
              {text && (
                <span className="tk-num num" aria-label={`${v.c}:${v.v}`} title={`${v.c}:${v.v}`}>
                  {v.v}
                </span>
              )}
              {beacon && !inHebrew && <BeaconButton k={beacon.k} label={beacon.label} />}
              {loose.map((m) => (
                <LivingBeacon key={m.id} id={m.id} label={m.label} phrase={m.phrase} />
              ))}
              {vref && (
                <VerseTools
                  vref={vref}
                  entry={store[key]}
                  onNote={() => setEditing(editing === key ? null : key)}
                  onShare={() =>
                    shareVerse({
                      eyebrow: `${t('app.title')} · ${t(`tanakh.${notes!.section}`)}`,
                      source: `${book.name[labelLang(locale)]} ${v.c}:${v.v} · ${book.he}`,
                      hebrew: he ? v.he : undefined,
                      translation: text,
                      cta: t('notes.cardCta'),
                      site: SITE_HOST,
                      tagline: t('facts.cardTagline'),
                      file: `niflaot-${v.b}-${v.c}-${v.v}.png`,
                      link: routeLink(`${notes!.section}/${notes!.date}`, 'card', locale),
                    })
                  }
                />
              )}
              {he && (
                <p className="tk-he he" lang="he" dir="rtl" data-read={notes ? readKey(v, 'he') : undefined}>
                  <span className="tk-vn no-speak" aria-label={`${v.c}:${v.v}`} title={`${v.c}:${v.v}`}>
                    {hebrewNumber(Number(v.v)).replace(/[׳״]/g, '')}
                  </span>
                  {parse ? <HeVerse text={v.he} parse={parse[`${v.b} ${v.c}:${v.v}`]} atlas={atlas?.[`${v.b} ${v.c}:${v.v}`]} beacon={beacon} marks={marks} /> : v.he}
                </p>
              )}
              {text && (
                <p className="tk-en" lang={tr!} data-read={notes ? readKey(v, 't') : undefined}>
                  {text}
                  {tr === 'en' && v.enFrom && <small className="fn"> ({v.enFrom})</small>}
                </p>
              )}
              {vref && <VerseNoteBox key={`${key}-${editing === key}`} vref={vref} entry={store[key]} editing={editing === key} onDone={(edit) => setEditing(edit ? key : null)} />}
              {md && v.md && <Comm c={v.md} by={t('tanakh.md')} he={he} tr={tr} read={notes ? (k) => readKey(v, `md${k}`) : undefined} />}
              {rashi && v.rashi && <Comm c={v.rashi} by={t('tanakh.rashi')} he={he} tr={tr} />}
            </section>
          </Fragment>
        );
      })}
    </>
  );
}

/**
 * «Я прочитал(а)» under the passage, and the reader's tracker of this section: how many passages of the cycle are read,
 * and the first earlier day left unread. The marks make the certificates of «Академия» (100 % of a book's passages).
 */
function DoneCheck({ section, date, today, plan }: { section: Section; date: string; today: string; plan: ReadingPlan }) {
  const { t, locale } = useI18n();
  const [done, setDone] = useDone(date, section, plan.id);
  const store = useDoneStore(plan.id);
  let read = 0;
  let missed = 0;
  let first: string | undefined;
  for (const d of plan.days) {
    if (isDone(store, d.date, section)) read++;
    else if (d.date < today) {
      missed++;
      first ??= d.date;
    }
  }
  return (
    <div className={`tk-done no-print${done ? ' on' : ''}`}>
      <label>
        <input type="checkbox" checked={done} onChange={(e) => setDone(e.target.checked)} />
        <span>{t('tanakh.doneCheck')}</span>
      </label>
      <p>
        {t('tanakh.doneStat', { n: read, total: plan.days.length, section: t(`tanakh.${section}`) })}
        {first && first !== date && (
          <>
            {' · '}
            <a href={`#/${section}/${first}`}>{t('tanakh.doneMissed', { n: missed, date: civilDate(first, locale) })}</a>
          </>
        )}
      </p>
    </div>
  );
}

const weekday = (iso: string, locale: string) => {
  const w = new Intl.DateTimeFormat(uiLang(locale), { weekday: 'long', timeZone: 'UTC' }).format(new Date(`${iso}T12:00:00Z`));
  return w.charAt(0).toUpperCase() + w.slice(1);
};
const shortDate = (iso: string, locale: string) =>
  new Intl.DateTimeFormat(uiLang(locale), { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${iso}T12:00:00Z`));

/** ‹ / › at the corners of the date bar: the previous / next study day of the cycle (a day off is skipped). */
function DayStep({ to, section, dir }: { to?: string; section: Section; dir: 'prev' | 'next' }) {
  const { t, locale } = useI18n();
  if (!to) return <span className={`tk-step ${dir}`} aria-hidden="true" />;
  const label = t(dir === 'prev' ? 'tanakh.prevDay' : 'tanakh.nextDay');
  return (
    <a className={`tk-step ${dir}`} href={`#/${section}/${to}`} aria-label={`${label}: ${civilDate(to, locale)}`} title={label}>
      <Icon name="chevron" size={20} />
      <small>{shortDate(to, locale)}</small>
    </a>
  );
}

/** «Распечатать»: a small menu — print this section, or both sections of the day (`niflaot:tanakh-print-both`). */
function PrintMenu({ other, both, setBoth }: { other: Section; both: boolean; setBoth: (v: boolean) => void }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(open, root, close);
  return (
    <div className="tk-print tk-print-menu" ref={root}>
      <button type="button" className="lang-btn tk-print-btn" aria-label={t('print.button')} aria-haspopup="true" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <Icon name="print" size={17} />
        <span>{t('print.button')}</span>
      </button>
      {open && (
        <div className="lang-list tk-print-list" role="dialog" aria-label={t('print.button')}>
          <label>
            <input type="checkbox" checked={both} onChange={(e) => setBoth(e.target.checked)} />
            {t('tanakh.printBoth', { other: t(`tanakh.${other}`) })}
          </label>
          <button
            type="button"
            className="btn"
            onClick={() => {
              close();
              window.print();
            }}
          >
            <Icon name="print" size={16} /> {t('print.button')}
          </button>
        </div>
      )}
    </div>
  );
}

/** «Слушать отрывок»: на каком языке — одной кнопкой со списком (владелец, 16.12.2026: «всё в одну строчку») */
function ListenLangMenu({ lang, setLang }: { lang: 'tr' | 'he'; setLang: (l: 'tr' | 'he') => void }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(open, root, close);
  const name = (l: 'tr' | 'he') => (l === 'he' ? <span lang="he">עברית</span> : t('listen.langTr'));
  return (
    <div className="tk-print" ref={root}>
      <button type="button" className="lang-btn tk-print-btn tk-listen-btn" aria-label={t('listen.langLabel')} title={t('listen.langLabel')} aria-haspopup="true" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <Icon name="globe" size={16} />
        <span>{name(lang)}</span>
        <span aria-hidden="true">▾</span>
      </button>
      {open && (
        <ul className="lang-list tk-listen-list" role="listbox" aria-label={t('listen.langLabel')}>
          {(['tr', 'he'] as const).map((l) => (
            <li key={l}>
              <button
                type="button"
                role="option"
                aria-selected={lang === l}
                className={lang === l ? 'on' : ''}
                onClick={() => {
                  setLang(l);
                  close();
                }}
              >
                {name(l)}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** «ⓘ» рядом со «Слушать отрывок»: подсказки к тексту (слова на иврите, маячки) — вместо строк над стихами */
/**
 * `#/neviim[/<date>]`, `#/ketuvim[/<date>]` — «Пророки» / «Писания»: the passage of the day of the three-year cycle
 * (src/core/tanakhCycle.ts): the Hebrew verse, its translation and the commentaries — Metzudat David and Rashi.
 * Without a date — today, or the next study day when today has no reading.
 */
export function TanakhPage({ section, date }: { section: Section; date?: string }) {
  const { t, locale } = useI18n();
  const choice = useCourses(useMode());
  const plan = readingPlan(choice);
  const cycle = plan.days;
  const marks = useDoneStore(plan.id);
  const [view, setView] = useView(locale);
  // «Текст и перевод» | «Грамматический разбор» (владелец, 01.12.2026); выбор помнится на устройстве
  const [mode, setModeState] = useState<'text' | 'grammar'>(() => {
    try {
      return localStorage.getItem('niflaot:tanakh-mode') === 'grammar' ? 'grammar' : 'text';
    } catch {
      return 'text';
    }
  });
  const setMode = (m: 'text' | 'grammar') => {
    setModeState(m);
    try {
      localStorage.setItem('niflaot:tanakh-mode', m);
    } catch {}
  };
  // «Слушать»: the translation with Metzudat David, or the Hebrew verses (owner, 02.12.2026); remembered on the device
  const [listenLang, setListenLangState] = useState<'tr' | 'he'>(() => {
    try {
      return localStorage.getItem('niflaot:listen-lang') === 'he' ? 'he' : 'tr';
    } catch {
      return 'tr';
    }
  });
  const setListenLang = (l: 'tr' | 'he') => {
    setListenLangState(l);
    try {
      localStorage.setItem('niflaot:listen-lang', l);
    } catch {}
  };
  const [printBoth, setPrintBoth] = usePrintBoth();
  const today = localToday();
  const firstUnread = choice.pace === 'own' ? cycle.findIndex((d) => !isDone(marks, d.date, section)) : -1;
  const { index, exact } = date
    ? cycleDayFor(date, cycle)
    : choice.pace === 'own'
      ? { index: firstUnread >= 0 ? firstUnread : cycle.length - 1, exact: firstUnread >= 0 && cycle[firstUnread].date === today }
      : cycleDayFor(today, cycle);
  const day = cycle[index];
  const lang = labelLang(locale);
  const title = t(`tanakh.${section}`);
  const range = rangeLabel(section, day[section], lang);
  const [content, setContent] = useState<DayContent | null | undefined>(undefined);
  // the words of the verses parsed — for the window over a Hebrew word (WordPop)
  const [parsed, setParsed] = useState<DayWords | null>(null);
  useEffect(() => {
    let live = true;
    setParsed(null);
    if (!plan.annual) loadDayWords(day.date).then((w) => live && setParsed(w));
    else setParsed(null);
    return () => {
      live = false;
    };
  }, [day.date, plan.annual]);
  // «Ключевые места» — маячки шана · нефеш · олам (src/tanakh/atlas/keys.json, грузятся отдельно от бандла страницы)
  const [keys, setKeys] = useState<AtlasKeys | null>(null);
  useEffect(() => {
    let live = true;
    loadAtlasKeys().then((k) => live && setKeys(k));
    return () => {
      live = false;
    };
  }, []);
  // «Мысль к стиху» — маячки Living the Mizmor (nafshi.org) у глав Теґилим этого отрывка (src/core/living.ts)
  const [livings, setLivings] = useState<Map<number, Living>>(new Map());
  const psalms = content?.[section] ? [...new Set(content[section].verses.filter((v) => v.b === 'psalms').map((v) => Number(v.c)))].filter(hasLiving).join(',') : '';
  useEffect(() => {
    let live = true;
    setLivings(new Map());
    if (!psalms) return;
    Promise.all(psalms.split(',').map((n) => loadLiving(Number(n)).catch(() => null))).then((all) => {
      if (!live) return;
      const m = new Map<number, Living>();
      for (const l of all) {
        if (!l) continue;
        rememberLiving(l);
        m.set(l.c, l);
      }
      setLivings(m);
    });
    return () => {
      live = false;
    };
  }, [psalms]);
  // who and where: the people and places the words of the verses name (public/tanakh/atlas/<date>.json)
  const [atlas, setAtlas] = useState<AtlasDay | null>(null);
  useEffect(() => {
    let live = true;
    setAtlas(null);
    if (!plan.annual) loadAtlasDay(day.date).then((a) => live && setAtlas(a));
    return () => {
      live = false;
    };
  }, [day.date, plan.annual]);

  useEffect(() => {
    let live = true;
    setContent(undefined);
    loadDay(day.date, plan).then((c) => live && setContent(c));
    // the day didn't load without network: when the network is back, it loads by itself
    const retry = () => loadDay(day.date, plan).then((c) => live && c && setContent(c));
    addEventListener('online', retry);
    return () => {
      live = false;
      removeEventListener('online', retry);
    };
  }, [day.date, plan]);

  useEffect(() => {
    document.title = `${title}: ${range} · ${t('app.title')}`;
  }, [title, range, t]);

  // the AI assistant (✦) knows the passage on screen
  useEffect(() => {
    const lang = locale === 'en' || locale === 'de' ? locale : 'ru';
    setOtherPage({ kind: 'tanakh', context: () => tanakhContext(section, day.date, lang, plan) });
    return () => setOtherPage(null);
  }, [section, day.date, locale, plan]);

  const other: Section = section === 'neviim' ? 'ketuvim' : 'neviim';
  const prev = cycle[index - 1];
  const next = cycle[index + 1];
  const sec = content?.[section];
  const stories = useStories(locale);
  const story = useMemo(() => (stories && sec ? storyOfVerses(stories, sec.verses) : undefined), [stories, sec]);
  // из «Моих закладок»: к стиху, когда текст дня загрузился
  useEffect(() => {
    if (!sec) return;
    const id = takeGoto();
    // переход к стиху (поиск, закладки, ссылки ИИ-учителя): прокрутка и золотая подсветка стиха на несколько секунд
    if (id)
      requestAnimationFrame(() => {
        const el = document.getElementById(id);
        el?.scrollIntoView({ block: 'start' });
        el?.classList.add('tk-goto');
        setTimeout(() => el?.classList.remove('tk-goto'), 4000);
      });
  }, [sec]);
  // the project's translation is shown where the whole day is translated (both sections); otherwise English stands in, with a note
  const ready = (l: OwnLang) => !!content && (['neviim', 'ketuvim'] as const).every((s) => content[s].verses.every((v) => v[l]));
  const soon = { ru: !!content && !ready('ru'), de: !!content && !ready('de') };
  const he = view.text.startsWith('he');
  const want = trOf(view.text);
  const missing = want === 'ru' || want === 'de' ? soon[want] : false;
  const tr = missing ? 'en' : want;
  // «Слушать» reads the translation shown on the page (owner, 02.12.2026: «выбрал немецкий — озвучка на русском»); only Hebrew
  // shown — the site's language
  const spoken = content ? tanakhLang(content, want ?? locale) : 'en';
  const isToday = day.date === today;
  // подсказки к тексту — в кнопке «ⓘ» рядом со «Слушать отрывок» (владелец, 16.12.2026: «убери это в кнопку информация»)
  // о трёхлетнем цикле — в «ⓘ» внизу, рядом с источниками (владелец, 22.12.2026)
  const cycleText = t(plan.annual ? 'tanakh.personalCycle' : 'tanakh.cycle', { start: civilDate(cycle[0].date, locale), end: civilDate(cycle[cycle.length - 1].date, locale), days: cycle.length });
  const hints: { key: MessageKey; dot?: boolean }[] =
    !sec || mode === 'grammar'
      ? []
      : [
          ...(he && parsed?.[section].v ? [{ key: (touchOnly() ? 'wp.hintTouch' : 'wp.hint') as MessageKey }] : []),
          ...(keys && sec.verses.some((v) => keys[`${v.b} ${v.c}:${v.v}`]) ? [{ key: 'keys.hint' as MessageKey, dot: true }] : []),
          ...(livings.size > 0 ? [{ key: 'living.hintDay' as MessageKey, dot: true }] : []),
        ];

  return (
    <>
      <TopBar title={title} />
      <div className={`wrap tk${mode === 'grammar' ? ' tk-gr' : ''}`}>
        <article>
          <TanakhMasthead title={title} he={SECTION_HE[section]} route={`${section}/${day.date}`} date={day.date} />
          <nav className="tk-tabs no-print" aria-label={t('tanakh.sectionsLabel')}>
            {(['neviim', 'ketuvim'] as const).map((s) => (
              <a key={s} href={`#/${s}/${day.date}`} className={s === section ? 'on' : undefined} aria-current={s === section ? 'page' : undefined}>
                <span className="tk-tab-name">
                  {t(`tanakh.${s}`)}{' '}
                  <span className="he" lang="he">
                    {SECTION_HE[s]}
                  </span>
                </span>
                <small>{rangeLabel(s, day[s], lang)}</small>
              </a>
            ))}
          </nav>

          <nav className="tk-dates no-print" aria-label={t('tanakh.navLabel')}>
            <DayStep to={prev?.date} section={section} dir="prev" />
            <div className="tk-date">
              <b>{isToday ? t('tanakh.today') : !date && !exact ? t('tanakh.nextReading') : weekday(day.date, locale)}</b>
              <span>{civilDate(day.date, locale)}</span>
              <span className="he" lang="he">
                {jewishDate(day.date)}
              </span>
              {!isToday && (date || exact) && (
                <a className="tk-to-today" href={`#/${section}`}>
                  {t('tanakh.toToday')}
                </a>
              )}
            </div>
            <DayStep to={next?.date} section={section} dir="next" />
          </nav>

          <header className="tk-head">
            {/* раздел и стихи — уже на вкладках выше: на экране заголовок только для экранного чтения и печати (владелец, 16.12.2026: «лишние слова») */}
            <h1 className="tk-h1">
              {title}{' '}
              <span className="he" lang="he">
                {SECTION_HE[section]}
              </span>
            </h1>
            <p className="tk-range tk-h1">{range}</p>
            {/* день цикла и «В моих курсах» — одной строкой */}
            <div className="tk-dayrow">
              <p className="tk-day" title={sec ? t('tanakh.readingTime', { n: readingMinutes(sec.verses, he, tr, view) }) : undefined}>
                {t('tanakh.day', { n: index + 1, total: cycle.length })}
                {sec && <> · {t('tanakh.readingShort', { n: readingMinutes(sec.verses, he, tr, view) })}</>}
              </p>
              <AddCourse course={section} />
            </div>
            {!date && !exact && <p className="tk-note">{t('tanakh.restToday')}</p>}
          </header>

          <div className="tk-mode no-print" role="tablist" aria-label={t('tanakh.modeLabel')}>
            {(['text', 'grammar'] as const).map((m) => (
              <button key={m} type="button" role="tab" aria-selected={mode === m} className={mode === m ? 'on' : ''} onClick={() => setMode(m)}>
                {t(m === 'text' ? 'tanakh.modeText' : 'tanakh.modeGrammar')}
              </button>
            ))}
          </div>
          {/* в грамматическом разборе — только сам разбор: без вида текста, прослушивания и блоков внизу (владелец, 16.12.2026: «мешает») */}
          {mode !== 'grammar' && (
          <div className="tk-tools no-print">
            <ViewMenu view={view} setView={setView} soon={soon} />
            <a className="lang-btn tk-print-btn tk-search-btn" href="#/search" aria-label={t('search.title')} title={t('search.title')}>
              <Icon name="search" size={17} />
              <span>{t('search.short')}</span>
            </a>
            {/* на телефоне «Печать» — в нижней панели (владелец, 16.12.2026: «она и так есть внизу») */}
            {sec && <PrintMenu other={other} both={printBoth} setBoth={setPrintBoth} />}
          </div>
          )}
          {missing && <p className="tk-note">{t(want === 'de' ? 'tanakh.deMissing' : 'tanakh.ruMissing')}</p>}
          {/* «Слушать»: the translation and Metzudat David read aloud (src/core/tanakhNarration.ts) */}
          {sec && content && mode !== 'grammar' && (
            <>
              <ListenBar
                key={`${section}-${day.date}-${spoken}-${listenLang}`}
                slug={tanakhSlug(section, day.date)}
                lang={listenLang === 'he' ? 'he' : spoken}
                title={title}
                passage
                follow
                load={() => tanakhNarration(content, section, listenLang === 'he' ? 'he' : spoken)}
                extra={
                  <>
                    <ListenLangMenu lang={listenLang} setLang={setListenLang} />
                    {hints.length > 0 && <InfoMenu hints={hints} />}
                  </>
                }
              />
            </>
          )}

          {/* тот же отрывок простыми словами — «Рассказы Танаха» */}
          {story && mode !== 'grammar' && (
            <a className="tk-story no-print" href={`#/stories/${story.n}`}>
              <Icon name="book" size={18} />
              <span>
                {t('stories.ofDay')} <b>{locale === 'en' ? `“${story.t.replace(/[“”]/g, (q) => (q === '“' ? '‘' : '’'))}”` : locale === 'de' ? `„${story.t.replace(/[„“]/g, (q) => (q === '„' ? '‚' : '‘'))}“` : `«${story.t.replace(/[«»]/g, (q) => (q === '«' ? '„' : '“'))}»`}</b>
              </span>
              <span aria-hidden="true">→</span>
            </a>
          )}

          {content === undefined ? (
            <p className="tk-note">{t('tanakh.loading')}</p>
          ) : !sec ? (
            <p className="tk-note">{t('tanakh.notReady')}</p>
          ) : mode === 'grammar' ? (
            <TanakhGrammar verses={sec.verses} date={day.date} section={section} parse={parsed?.[section].v} tr={tr} />
          ) : (
            <>
              <Verses verses={sec.verses} he={he} tr={tr} md={view.md} rashi={view.rashi} parse={parsed?.[section].v} atlas={atlas?.v} keys={keys} living={livings} notes={{ section, date: day.date }} />
              {livings.size > 0 && <LivingPop />}
              {he && parsed?.[section].v && <WordPop />}
              {keys && <KeyPop />}
            </>
          )}

          {sec && <DoneCheck section={section} date={day.date} today={today} plan={plan} />}
          {sec && mode !== 'grammar' && <ChainInvite refs={[...new Set(sec.verses.map((v) => `${v.b} ${v.c}`))].map((x) => ({ b: x.split(' ')[0], from: +x.split(' ')[1], to: +x.split(' ')[1] }))} />}
          {/* под отрывком — блоки, которые раскрываются по нажатию: граф раскрыт, остальное свёрнуто (выбор помнится) */}
          {sec && !plan.annual && mode !== 'grammar' && (
            <div className="tk-folds">
              {/* граф — только в Невиим (владелец, 14.12.2026: «убери граф с Ктувим») */}
              {section === 'neviim' && (
                <Fold id="graph" title={t('graph.title')} open>
                  <VersesGraph verses={sec.verses} atlas={atlas} keys={keys} />
                </Fold>
              )}
              {/* в Теґилим «Кто и где» не нужен (владелец, 06.12.2026) */}
              {!sec.verses.every((v) => v.b === 'psalms') && (
                <Fold id="atlas" title={t('atlas.title')} he="מִי וְאֵיפֹה" open={false}>
                  <TanakhAtlas section={section} date={day.date} />
                </Fold>
              )}
              <Fold id="words" title={t('words.title')} he="מִלִּים" open={false}>
                <TanakhWords section={section} date={day.date} />
              </Fold>
              <Fold id="quiz" title={t('fold.quiz')} open={false}>
                <p className="tk-quiz">
                  <span>{t('fold.quizLead')}</span>
                  <a className="btn" href={`#/${section}/${day.date}/quiz`}>
                    ✓ {t('quiz.cta')}
                  </a>
                </p>
              </Fold>
            </div>
          )}
          <nav className="tk-pager no-print" aria-label={t('tanakh.navLabel')}>
            {prev ? (
              <a className="prev" href={`#/${section}/${prev.date}`}>
                <small>← {t('tanakh.prevDay')}</small>
                <b>{rangeLabel(section, prev[section], lang)}</b>
                <span>{civilDate(prev.date, locale)}</span>
              </a>
            ) : (
              <span />
            )}
            {next && (
              <a className="next" href={`#/${section}/${next.date}`}>
                <small>{t('tanakh.nextDay')} →</small>
                <b>{rangeLabel(section, next[section], lang)}</b>
                <span>{civilDate(next.date, locale)}</span>
              </a>
            )}
          </nav>
          {livings.size > 0 && mode !== 'grammar' && (
            <p className="tk-note no-print">
              {t('living.credit')}{' '}
              <a href={LIVING_SITE} target="_blank" rel="noopener">
                nafshi.org
              </a>
            </p>
          )}
          {sec && <Sources sec={sec} tr={tr} cycle={cycleText} />}
          {printBoth && content?.[other] && (
            <section className="tk-print-other print-only">
              <header className="tk-head">
                <h1>
                  {t(`tanakh.${other}`)}{' '}
                  <span className="he" lang="he">
                    {SECTION_HE[other]}
                  </span>
                </h1>
                <p className="tk-range">{rangeLabel(other, day[other], lang)}</p>
              </header>
              <Verses verses={content[other].verses} he={he} tr={tr} md={view.md} rashi={view.rashi} />
              <Sources sec={content[other]} tr={tr} />
            </section>
          )}
        </article>
      </div>
      <Colophon />
    </>
  );
}

/** a phone or tablet without a mouse — «наведите» means nothing there (QA, 10.11.2026) */
function touchOnly() {
  try {
    return matchMedia('(hover: none)').matches;
  } catch {
    return false;
  }
}
