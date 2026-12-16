import { useEffect, useMemo, useState } from 'react';
import { useI18n } from '../i18n';
import { TopBar } from './TopBar';
import { Colophon } from './Colophon';
import { InTanakh, NoTanakh } from './NoTanakh';
import { HalachaButtons } from './HalachaWordsPage';
import { boxOf, KNOWN_BOX, loadDict, markKnown, markLearn, notInTanakh, unmark, useWordStore, type Dict, type Word, type WordLang } from '../core/words';
import { loadLexicon, type Lexicon } from '../core/halachaWords';
import { loadDict as loadRambamDict, rmLang } from '../core/rambam';
import { root } from '../core/tanakh';

/** one entry of the common dictionary: a word of the Tanakh dictionary or of «Слова ґалахи» */
interface Entry {
  /** Strong number, or `h:<letters>` for a halachah word */
  id: string;
  he: string;
  tr: string;
  /** the Tanakh word, with its infinitive */
  w?: Word;
  /** a halachah or Шореш-Лаб verb — its infinitive */
  inf?: string;
  /** a word of Шореш-Лаб — its root letters */
  root?: string;
  /** in Tanakh in some form */
  tanakh: boolean;
  /** in the chapters of the Mishneh Torah prepared so far */
  halacha: boolean;
  /** letters without vowels, final = ordinary — for sorting and search */
  key: string;
}
type Filter = 'all' | 'tanakh' | 'halacha' | 'only' | 'roots';
const FILTERS: Filter[] = ['all', 'tanakh', 'halacha', 'only', 'roots'];
/** {letters: [word, infinitive | "", root, 1 — in Tanakh in this form, ru, en, de]} — scripts/shoresh-lexicon.ts */
type Shoresh = Record<string, [string, string, string, 0 | 1, string, string, string]>;
let shoreshP: Promise<Shoresh> | undefined;
const loadShoresh = () =>
  (shoreshP ??= fetch(`${root()}lexicon/shoresh.json`)
    .then((r) => (r.ok ? (r.json() as Promise<Shoresh>) : {}))
    .catch(() => ({})));
const LETTERS = 'אבגדהוזחטיכלמנסעפצקרשת'.split('');
const PAGE = 100;
const fin = (s: string) => s.replace(/ך/g, 'כ').replace(/ם/g, 'מ').replace(/ן/g, 'נ').replace(/ף/g, 'פ').replace(/ץ/g, 'צ');
const letters = (s: string) => fin(s.replace(/[֑-ׇ]/g, '').replace(/[^א-ת ]/g, ''));

/**
 * `#/dictionary` — «Словарь иврита — Танах и ґалаха» (владелец, 29.11.2026: «словарь общий — и Танах, и ґалаха; возле
 * слова книжечка, если оно есть в Танахе в любой форме»). Все слова словаря Танаха (`src/tanakh/words.json`, перевод на
 * языке сайта) и «Слова ґалахи» (`public/rambam/words/lexicon-<ru|en>.json`: по-русски и по-английски, на немецком сайте — по-английски) — по алфавиту или поиском;
 * книжка — слово есть в Танахе (у ґалахи — по разбору всего Танаха, `in_tanakh` в scripts/fetch-rambam.py), пометка
 * «Мишне Тора» — слово встречается в подготовленных главах. «Учу» / «Знаю» — в общую колоду `niflaot:words`.
 * Третий источник — слова «Шореш-Лаб» (вкладка «Шорашим» «Святого языка»), которых нет ни в словаре Танаха, ни в «Словах ґалахи»
 * (`public/lexicon/shoresh.json`, `scripts/shoresh-lexicon.ts`): у слова — корень. Книжки у них нет: совпадение букв с формой
 * Танаха — не то же слово (מַחְשֵׁב «компьютер» и מְחַשֵּׁב в стихе).
 */
export function DictionaryPage() {
  const { t, locale } = useI18n();
  const lang: WordLang = locale === 'en' || locale === 'de' ? locale : 'ru';
  const [data, setData] = useState<{ dict: Dict; lex: Lexicon; inMT: Set<string>; sh: Shoresh } | null>(null);
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [letter, setLetter] = useState('א');
  const [shown, setShown] = useState(PAGE);
  const store = useWordStore();

  useEffect(() => {
    document.title = `${t('dict.title')} · ${t('app.title')}`;
  }, [t]);
  useEffect(() => {
    let live = true;
    Promise.all([loadDict(lang), loadLexicon(rmLang(lang)), loadRambamDict(), loadShoresh()]).then(([dict, lex, rd, sh]) => {
      if (!live) return;
      const inMT = new Set<string>();
      for (const v of Object.values(rd ?? {})) if (v[2] && !v[2].startsWith('h:')) inMT.add(v[2]);
      setData({ dict, lex, inMT, sh });
    });
    return () => {
      live = false;
    };
  }, [lang]);

  const entries = useMemo<Entry[]>(() => {
    if (!data) return [];
    const out: Entry[] = [];
    for (const w of data.dict.words)
      if (data.dict.tr[w.id]) out.push({ id: w.id, he: w.he, tr: data.dict.tr[w.id], w, tanakh: true, halacha: data.inMT.has(w.id), key: letters(w.he) });
    for (const [k, [he, tr, tk, inf]] of Object.entries(data.lex)) out.push({ id: 'h:' + k, he, tr, inf, tanakh: !!tk, halacha: true, key: letters(he) });
    const col = lang === 'en' ? 5 : lang === 'de' ? 6 : 4;
    for (const [k, e] of Object.entries(data.sh))
      out.push({ id: 's:' + k, he: e[0], tr: e[col], inf: e[1] || undefined, root: e[2], tanakh: false, halacha: false, key: letters(e[0]) });
    return out.sort((a, b) => a.key.localeCompare(b.key, 'he') || a.he.localeCompare(b.he, 'he'));
  }, [data]);

  const count = (f: Filter) => entries.filter((e) => pass(e, f)).length;
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    const he = letters(s).replace(/ /g, '');
    const by = entries.filter((e) => pass(e, filter));
    if (!s) return by.filter((e) => e.key.startsWith(letter));
    return by
      .filter((e) => (he ? e.key.replace(/ /g, '').includes(he) : e.tr.toLowerCase().split(/[\s,;()«»]+/).some((x) => x.startsWith(s))))
      .sort((a, b) => Number(!a.key.startsWith(he)) - Number(!b.key.startsWith(he)));
  }, [entries, filter, q, letter]);
  useEffect(() => setShown(PAGE), [filter, q, letter]);

  return (
    <>
      <TopBar title={t('dict.title')} />
      <div className="wrap dict">
        <header className="tk-head">
          <p className="tk-kicker">{t('academy.fac.lashon')}</p>
          <h1>
            {t('dict.title')}{' '}
            <span className="he" lang="he">
              מִלּוֹן
            </span>
          </h1>
          <p className="tk-day">{t('dict.lead')}</p>
          <p className="hw-legend">
            <InTanakh /> {t('dict.inTanakh')} · <span className="dict-mt">{t('dict.mt')}</span> {t('dict.mtLegend')} · <span className="dict-mt dict-root">√</span>{' '}
            {t('dict.rootsLegend')}
          </p>
          {lang === 'de' && <p className="tk-note">{t('dict.onlyRu')}</p>}
        </header>
        {!data ? (
          <p className="tk-note">{t('rm.loading')}</p>
        ) : (
          <>
            <div className="dict-filters" role="group" aria-label={t('dict.filter')}>
              {FILTERS.filter((f) => lang === 'ru' || f === 'all' || f === 'tanakh' || f === 'roots').map((f) => (
                <button key={f} type="button" className={`chip${filter === f ? ' on' : ''}`} aria-pressed={filter === f} onClick={() => setFilter(f)}>
                  {t(`dict.f.${f}`)} · {count(f)}
                </button>
              ))}
            </div>
            <input className="hw-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('dict.search')} aria-label={t('dict.search')} />
            {!q.trim() && (
              <nav className="dict-abc" aria-label={t('dict.abc')}>
                {LETTERS.map((l) => (
                  <button key={l} type="button" className={`he${letter === l ? ' on' : ''}`} lang="he" aria-pressed={letter === l} onClick={() => setLetter(l)}>
                    {l}
                  </button>
                ))}
              </nav>
            )}
            {list.length ? (
              <ul className="hw-list">
                {list.slice(0, shown).map((e) => (
                  <Row key={e.id} e={e} box={e.w ? boxOf(store, e.id) : 0} />
                ))}
              </ul>
            ) : (
              <p className="tk-note">{t('dict.none')}</p>
            )}
            {list.length > shown && (
              <button type="button" className="btn ghost" onClick={() => setShown((n) => n + PAGE)}>
                {t('dict.more', { n: list.length - shown })}
              </button>
            )}
          </>
        )}
        <p className="rm-credit">{t('dict.credit')}</p>
        <p className="tk-words-more">
          <a href="#/words">{t('words.mine')} →</a> · <a href="#/halacha-words">{t('hw.title')} →</a> · <a href="#/lashon">{t('ln.tab.roots')} →</a>
        </p>
      </div>
      <Colophon />
    </>
  );
}

function pass(e: Entry, f: Filter) {
  if (f === 'roots') return !!e.root;
  return f === 'all' || (f === 'tanakh' ? !!e.w : f === 'halacha' ? e.halacha : f === 'only' ? e.halacha && !e.tanakh : false);
}

function Row({ e, box }: { e: Entry; box: number }) {
  const { t } = useI18n();
  const known = box >= KNOWN_BOX;
  const learning = box > 0 && !known;
  const inf = e.w?.infinitive ?? e.w?.inf ?? e.inf;
  return (
    <li className="hw-row">
      <span className="hw-head">
        <span className="he hw-he" lang="he">
          {e.he}
        </span>
        <InTanakh show={e.tanakh} />
        {inf && (
          <small className="dict-inf">
            <span className="he" lang="he">
              {inf}
            </span>
            <NoTanakh show={!!e.w && notInTanakh(e.w)} />
          </small>
        )}
      </span>
      <span className="hw-tr">
        {e.tr}
        {e.halacha && <span className="dict-mt">{t('dict.mt')}</span>}
        {e.root && (
          <span className="dict-mt dict-root" title={t('dict.rootsLegend')}>
            √{' '}
            <span className="he" lang="he" dir="rtl">
              {e.root.split('').join('-')}
            </span>
          </span>
        )}
      </span>
      {e.root ? null : e.w ? (
        <p className="wp-btns tk-w-btns">
          <button type="button" className="tk-w-learn" aria-pressed={learning} onClick={() => (learning ? unmark(e.id) : markLearn(e.id))}>
            {learning ? `● ${t('words.learn')}` : t('words.learn')}
          </button>
          <button type="button" className="tk-w-know" aria-pressed={known} onClick={() => (known ? unmark(e.id) : markKnown(e.id))}>
            {known ? `✓ ${t('words.know')}` : t('words.know')}
          </button>
        </p>
      ) : (
        <HalachaButtons id={e.id.slice(2)} />
      )}
    </li>
  );
}
