import { useEffect, useMemo, useState } from 'react';
import { useI18n } from '../i18n';
import { markStudied } from '../core/habit';
import { earn } from '../core/coins';
import { celebrate, feedback } from '../core/fx';
import { levelFor, meaningOptions, readableVerses, READ_LEVELS, READ_SESSION, type ReadVerse, type ReadWord } from '../core/readYourself';
import { inDeck, markLearn, useWordStore, type Dict } from '../core/words';

const LEVEL_KEY = 'niflaot:ry-level';
const savedLevel = () => {
  try {
    const n = Number(localStorage.getItem(LEVEL_KEY));
    return (READ_LEVELS as readonly number[]).includes(n) ? n : null;
  } catch {
    return null;
  }
};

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
  // the level: chosen by the learner, else the hardest with a whole sitting (`levelFor`)
  const [level, setLevel] = useState<number | null>(savedLevel);
  const [started, setStarted] = useState(false);
  useEffect(() => {
    let live = true;
    readableVerses(known, locale, undefined, READ_LEVELS.at(-1)).then((v) => live && setAll(v));
    return () => {
      live = false;
    };
    // the deck is read once, at the start of the sitting
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);
  const lv = level ?? (all ? levelFor(all) : READ_LEVELS[0]);
  const fit = useMemo(() => (all ? all.filter((v) => v.share >= lv) : []), [all, lv]);
  // the easier verses of the level first: the closer to the level, the more new words to meet
  const session = useMemo(() => [...fit].sort(() => Math.random() - 0.5).slice(0, READ_SESSION), [fit]);
  const pick = (l: number) => {
    setLevel(l);
    try {
      localStorage.setItem(LEVEL_KEY, String(l));
    } catch {
      /* private mode */
    }
  };
  const v = session[k];
  const options = useMemo(() => (v && all ? meaningOptions(v, all.map((x) => x.tr)) : []), [v, all]);

  if (!all) return <p className="ln-group">{t('ln.loading')}</p>;
  // before the sitting: the level («все слова знакомы · ≥ 80 % · ≥ 60 %») and how many verses each has
  if (!started)
    return (
      <div className="ry">
        <p className="ln-ask">{t('ry.levelH')}</p>
        <div className="ry-levels" role="radiogroup" aria-label={t('ry.levelH')}>
          {READ_LEVELS.map((l) => {
            const n = all.filter((v) => v.share >= l).length;
            return (
              <button key={l} type="button" role="radio" aria-checked={lv === l} className={lv === l ? 'on' : ''} onClick={() => pick(l)}>
                <b>{t(l === 1 ? 'ry.level1' : 'ry.levelP', { p: Math.round(l * 100) })}</b>
                <small>{t('ry.levelN', { n })}</small>
              </button>
            );
          })}
        </div>
        <p className="ln-hint">{t('ry.levelP2')}</p>
        <div className="ry-bar">
          <button type="button" className="btn ghost" onClick={onClose}>
            {t('ry.back')}
          </button>
          <button type="button" className="btn" disabled={!session.length} onClick={() => setStarted(true)}>
            {t('ry.go')}
          </button>
        </div>
        {!session.length && <p className="ln-hint">{t('ry.none')}</p>}
      </div>
    );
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
          <button key={i} type="button" className={`ry-w ${w.k ? 'known' : 'new'}${word === i ? ' on' : ''}`} onClick={() => setWord(word === i ? null : i)}>
            {w.he}
          </button>
        ))}
      </div>
      {v.words.some((w) => !w.k) && (
        <p className="ry-legend">
          <span className="ry-w known">{t('ry.known')}</span> <span className="ry-w new">{t('ry.new')}</span>
        </p>
      )}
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

/** the parse of a word: prefixes, the word, its translation, the ending; a new word — «Учу» puts it into «Мои слова» */
function WordHelp({ w, dict }: { w: ReadWord; dict: Dict }) {
  const { t } = useI18n();
  const deck = useWordStore();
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
      {!w.k && word && dict.tr[w.n] && (
        <>
          {' '}
          {inDeck(deck, w.n) ? (
            <small className="ry-added">✓ {t('ry.added')}</small>
          ) : (
            <button type="button" className="btn ghost ry-learn" onClick={() => markLearn(w.n)}>
              ＋ {t('ry.learn')}
            </button>
          )}
        </>
      )}
    </>
  );
}
