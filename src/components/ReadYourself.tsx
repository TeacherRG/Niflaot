import { useEffect, useMemo, useState } from 'react';
import { useI18n } from '../i18n';
import { markStudied } from '../core/habit';
import { earn } from '../core/coins';
import { celebrate, feedback } from '../core/fx';
import { meaningOptions, readableVerses, READ_SESSION, type ReadVerse, type ReadWord } from '../core/readYourself';
import type { Dict } from '../core/words';

const PRE = ['c', 'i', 'b', 'k', 'l', 'm', 's', 'd'] as const;

/**
 * «Прочитай сам» (линия «Текст» курса «Святой язык»): до 5 стихов отрывков дня, где все слова знакомы. Стих — без перевода;
 * нажатие на слово — его разбор; потом «Что значит этот стих?» — три перевода; в конце — итог, день серии.
 */
export function ReadYourself({ dict, known, onClose }: { dict: Dict; known: (id: string) => boolean; onClose: () => void }) {
  const { t, locale } = useI18n();
  const [all, setAll] = useState<ReadVerse[] | null>(null);
  const [k, setK] = useState(0);
  const [word, setWord] = useState<number | null>(null);
  const [sel, setSel] = useState<string | null>(null);
  const [right, setRight] = useState(0);
  useEffect(() => {
    let live = true;
    readableVerses(known, locale).then((v) => live && setAll(v));
    return () => {
      live = false;
    };
    // the deck is read once, at the start of the sitting
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);
  const session = useMemo(() => (all ? [...all].sort(() => Math.random() - 0.5).slice(0, READ_SESSION) : []), [all]);
  const v = session[k];
  const options = useMemo(() => (v && all ? meaningOptions(v, all.map((x) => x.tr)) : []), [v, all]);

  if (!all) return <p className="ln-group">{t('ln.loading')}</p>;
  if (!session.length)
    return (
      <div className="ry">
        <p className="ln-hint">{t('ry.none')}</p>
        <button type="button" className="btn ghost" onClick={onClose}>
          {t('ry.back')}
        </button>
      </div>
    );
  if (!v) {
    return (
      <div className="ry ry-end">
        <h3>{t('ry.done', { n: right, m: session.length })}</h3>
        <p>{t('ry.doneSub')}</p>
        <button type="button" className="btn" onClick={onClose}>
          {t('ry.back')}
        </button>
      </div>
    );
  }
  const answer = (o: string) => {
    if (sel) return;
    setSel(o);
    const ok = o === v.tr;
    feedback(ok ? 'right' : 'wrong');
    if (ok) {
      setRight((n) => n + 1);
      earn('answer', `ry:${v.key}`);
    }
    markStudied();
  };
  const next = () => {
    if (k + 1 >= session.length) celebrate(right * 2 >= session.length ? 'big' : 'small', true);
    setK(k + 1);
    setWord(null);
    setSel(null);
  };
  return (
    <div className="ry">
      <p className="ln-ask">
        {t('ry.ask')} <small>{t('ry.step', { n: k + 1, m: session.length })}</small>
      </p>
      <div className="ry-verse he" lang="he" dir="rtl">
        {v.words.map((w, i) => (
          <button key={i} type="button" className={`ry-w${word === i ? ' on' : ''}`} onClick={() => setWord(word === i ? null : i)}>
            {w.he}
          </button>
        ))}
      </div>
      <p className="ry-help" aria-live="polite">
        {word != null ? <WordHelp w={v.words[word]} dict={dict} /> : t('ry.tap')}
      </p>
      <p className="ln-ask">{t('ry.meaning')}</p>
      <div className="ln-opts ry-opts">
        {options.map((o) => {
          const mark = !sel ? '' : o === v.tr ? ' right' : o === sel ? ' wrong' : ' gone';
          return (
            <button key={o} type="button" className={`ln-opt${mark}`} disabled={!!sel} onClick={() => answer(o)}>
              {o}
            </button>
          );
        })}
      </div>
      {sel && (
        <p className="ry-ref">
          {v.ref} ·{' '}
          <a href={`#/${v.sec}/${v.date}`}>{t('ry.day')}</a>
        </p>
      )}
      <div className="ry-bar">
        <button type="button" className="btn ghost" onClick={onClose}>
          {t('ry.back')}
        </button>
        {sel && (
          <button type="button" className="btn" onClick={next}>
            {t('ry.next')}
          </button>
        )}
      </div>
    </div>
  );
}

/** the parse of a word: prefixes, the word, its translation, the ending */
function WordHelp({ w, dict }: { w: ReadWord; dict: Dict }) {
  const { t } = useI18n();
  const pre = PRE.filter((p) => w.pre.includes(p)).map((p) => t(`wp.pre.${p}`));
  if (w.n === 'n') return <>{t('wp.name')}</>;
  const word = dict.words[(dict.rank.get(w.n) ?? 0) - 1];
  const suf = w.suf && ['1cs', '2ms', '2fs', '3ms', '3fs', '1cp', '2mp', '2fp', '3mp', '3fp'].includes(w.suf) ? t(`wp.suf.${w.suf as '1cs'}`) : '';
  return (
    <>
      {pre.length > 0 && <>{pre.join(' + ')} + </>}
      {word && (
        <span className="he" lang="he">
          {word.infinitive ?? word.inf ?? word.he}
        </span>
      )}{' '}
      — {dict.tr[w.n] ?? '…'}
      {suf && <> + {suf}</>}
    </>
  );
}
