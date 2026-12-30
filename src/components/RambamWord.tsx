import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { useI18n } from '../i18n';
import type { MessageKey } from '../i18n/locales/ru';
import { readHebrew, type ReadLang } from '../core/translit';
import { HalachaButtons } from './HalachaWordsPage';
import { InTanakh } from './NoTanakh';
import { loadLexicon, type Lexicon } from '../core/halachaWords';
import { boxOf, KNOWN_BOX, loadDict as loadTanakhDict, markKnown, markLearn, unmark, useWordStore, type Dict } from '../core/words';
import { entryKey, loadTerms, rmLang, vocKey, wordKey, type RambamDict, type RambamTerms } from '../core/rambam';

const readLang = (l: string): ReadLang => (l === 'en' || l === 'de' ? l : 'ru');
const PREFIX: Record<string, string> = { b: 'ב', c: 'ו', d: 'ה', i: 'ה', k: 'כ', l: 'ל', m: 'מ', s: 'ש' };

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
/** what the window shows of a word when the text has its own dictionary (the Tanya — `tanyaWord` in src/core/tanya.ts) */
export interface FoundWord {
  /** the translation in this place; '' — only the dictionary meaning is known */
  tr: string;
  base?: string;
  /** the word in «Мои слова» (Strong's number) or «Слова ґалахи» (h:<word>) */
  id?: string;
  baseTr?: string;
  /** prefix letters (b c d k l m s — `wp.pre.*`) and the pronoun ending (`wp.suf.*`) */
  pre?: string;
  suf?: string;
}

/**
 * The window over a tapped word (`.rm-w`): the word, how it is read, its translation here and the dictionary form. «Мишне Тора» gives
 * its `dict`, the Tanya — `find` (null — still loading).
 */
export function RambamWord({ dict, box, find }: { dict?: RambamDict | null; box: RefObject<HTMLDivElement | null>; find?: ((word: string) => FoundWord | undefined) | null }) {
  const { t, locale } = useI18n();
  const [open, setOpen] = useState<Open | null>(null);
  const pop = useRef<HTMLDivElement>(null);
  const [tdict, setTdict] = useState<Dict | null>(null);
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
    const left = Math.max(scrollX + 8, Math.min(open.x - b.width / 2, scrollX + document.documentElement.clientWidth - b.width - 16)); // the × stands out of the window by 14 px
    const above = open.top - scrollY > b.height + 14;
    setPos({ left, top: above ? open.top - b.height - 8 : open.bottom + 8 });
  }, [open, dict, find, tdict]);
  // перевод основной формы: слово словаря Танаха — из словаря Танаха (на языке сайта), «Слово ґалахи» — из её словаря (ru / en)
  const found = open && find ? find(open.word) : undefined;
  const tid = open ? (find !== undefined ? found?.id : dict?.[entryKey(dict, open.word)]?.[2]) : undefined;
  const needDict = !!tid && !tid.startsWith('h:');
  useEffect(() => {
    if (needDict && !tdict) loadTanakhDict(readLang(locale) as 'ru' | 'en' | 'de').then(setTdict);
  }, [needDict, tdict, locale]);
  useEffect(() => setTdict(null), [locale]);
  if (!open) return null;
  const own = find !== undefined;
  const ek = entryKey(dict, open.word);
  const entry = own ? found && ([found.tr, found.base, found.id, found.baseTr] as RambamDict[string]) : dict?.[ek];
  const ready = own ? !!find : !!dict;
  const term = terms && !own ? terms.t[terms.w[ek]] : undefined;
  const id = entry?.[2];
  // the word is in Tanakh in some form: the Tanakh dictionary, or a halachah word that OSHB finds in Tanakh
  const tanakh = !!id && (!id.startsWith('h:') || !!lex?.[id.slice(2)]?.[2]);
  // a word of the Tanya's own lines has its meaning without any dictionary id (הָאֱלֹהִית → אֱלֹהִי «Б-жественный»)
  const baseTr = entry?.[3] ? entry[3] : !id ? undefined : id.startsWith('h:') ? lex?.[id.slice(2)]?.[1] : tdict?.tr[id];
  // only the dictionary meaning is known, and the word stands in its dictionary form: one row, not the same word twice
  const plain = !!entry && !entry[0] && !!entry[1] && !found?.pre && vocKey(entry[1]) === vocKey(open.word);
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
        <span className="rmw-read">{/[\u05B0-\u05BB\u05C7]/.test(open.word) ? readHebrew(open.word, readLang(locale)) : ''}</span>
        <span className="rmw-tr">{plain ? baseTr : entry ? entry[0] : ''}</span>
      </div>
      {entry && entry[1] && !plain && (baseTr || !found || wordKey(entry[1]) !== wordKey(open.word)) && (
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
        {found?.pre && (
          <p className="wp-meta">
            {[...found.pre].map((p, i) => (
              <span key={i}>
                {i > 0 && ' + '}
                <b className="he" lang="he">
                  {PREFIX[p]}
                </b>{' '}
                {t(`wp.pre.${p}` as MessageKey)}
              </span>
            ))}
          </p>
        )}
        {found?.suf && (
          <p className="wp-meta">
            {t('wp.suffix')}: {t(`wp.suf.${found.suf}` as MessageKey)}
          </p>
        )}
        {!entry && <p className="wp-meta">{ready ? t('rm.noWord') : t('rm.loading')}</p>}
        {entry && locale === 'de' && !own && <p className="wp-meta">{t('rm.onlyRu')}</p>}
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
