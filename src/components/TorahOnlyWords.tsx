import { useEffect, useMemo, useState } from 'react';
import { useI18n } from '../i18n';
import { KNOWN_BOX } from '../core/words';
import { readHebrew } from '../core/translit';
import { loadTorahDict, tBox, tDue, tMarkKnown, tMarkLearn, tReview, tUnmark, useTorahStore, type TorahDict } from '../core/torahOnlyWords';

const dictLang = (l: string) => (l === 'en' || l === 'de' ? l : 'ru');

/** «Учу» / «Знаю» слова только из Торы (окошко над словом в Хумаше, список ниже) */
export function TorahOnlyButtons({ id }: { id: string }) {
  const { t } = useI18n();
  const store = useTorahStore();
  const box = tBox(store, id);
  const known = box >= KNOWN_BOX;
  const learning = box > 0 && !known;
  return (
    <p className="wp-btns tk-w-btns">
      <button type="button" className="tk-w-learn" aria-pressed={learning} onClick={() => (learning ? tUnmark(id) : tMarkLearn(id))}>
        {learning ? `● ${t('words.learn')}` : t('words.learn')}
      </button>
      <button type="button" className="tk-w-know" aria-pressed={known} onClick={() => (known ? tUnmark(id) : tMarkKnown(id))}>
        {known ? `✓ ${t('words.know')}` : t('words.know')}
      </button>
    </p>
  );
}

/**
 * В «Моих словах» — «Слова только из Торы» (отмеченные в Хумаше): повторение карточкой («Показать перевод» → «Помню» /
 * «Не помню») и списки «учу» / «знаю». Нет отмеченных — блока нет.
 */
export function TorahOnlyBlock() {
  const { t, locale } = useI18n();
  const store = useTorahStore();
  const [dict, setDict] = useState<TorahDict | null>(null);
  const [shown, setShown] = useState(false);
  const marked = Object.keys(store).filter((id) => tBox(store, id) > 0);
  useEffect(() => {
    if (!marked.length) return;
    let live = true;
    loadTorahDict(dictLang(locale)).then((d) => live && setDict(d));
    return () => {
      live = false;
    };
  }, [locale, marked.length > 0]); // eslint-disable-line react-hooks/exhaustive-deps
  const due = useMemo(() => (dict ? tDue(store).filter((id) => dict[id]) : []), [store, dict]);
  const card = due[0];
  useEffect(() => setShown(false), [card]);
  if (!marked.length || !dict) return null;
  const learning = marked.filter((id) => dict[id] && tBox(store, id) < KNOWN_BOX);
  const known = marked.filter((id) => dict[id] && tBox(store, id) >= KNOWN_BOX);
  const row = (id: string) => (
    <li key={id} className="hw-row">
      <span className="hw-head">
        <span className="he hw-he" lang="he">
          {dict[id][0]}
        </span>
      </span>
      <span className="hw-tr">{dict[id][1]}</span>
      <TorahOnlyButtons id={id} />
    </li>
  );
  return (
    <section className="ws-sec" aria-labelledby="ws-torah">
      <h2 id="ws-torah">{t('tow.h')}</h2>
      <p className="ws-note">
        {t('tow.lead')} <a href="#/reading/chumash">{t('chm.menu')} →</a>
      </p>
      {card ? (
        <div className="hw-card" aria-live="polite">
          <p className="hw-card-k">{t('hw.review', { n: due.length })}</p>
          <p className="he hw-card-he" lang="he">
            {dict[card][0]}
          </p>
          <p className="hw-card-read">{dict[card][0].split(' ').map((w) => readHebrew(w, dictLang(locale))).join(' ')}</p>
          {shown ? (
            <>
              <p className="hw-card-tr">{dict[card][1]}</p>
              <p className="hw-card-btns">
                <button type="button" className="btn" onClick={() => tReview(card, true)}>
                  {t('hw.remember')}
                </button>
                <button type="button" className="btn ghost" onClick={() => tReview(card, false)}>
                  {t('hw.forgot')}
                </button>
              </p>
            </>
          ) : (
            <button type="button" className="btn" onClick={() => setShown(true)}>
              {t('hw.show')}
            </button>
          )}
        </div>
      ) : (
        <p className="ws-note">{t('hw.noneDue')}</p>
      )}
      {learning.length > 0 && (
        <details className="hw-all">
          <summary>{t('hw.learning', { n: learning.length })}</summary>
          <ul className="hw-list">{learning.map(row)}</ul>
        </details>
      )}
      {known.length > 0 && (
        <details className="hw-all">
          <summary>{t('hw.known', { n: known.length })}</summary>
          <ul className="hw-list">{known.map(row)}</ul>
        </details>
      )}
    </section>
  );
}
