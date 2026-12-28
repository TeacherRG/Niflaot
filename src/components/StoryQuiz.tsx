import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../i18n';
import { optionOrder } from '../core/quiz';
import { deckOfStory, loadStoryQuiz, useStoryQuiz, type StoryQuestion } from '../core/storyQuiz';
import type { StoriesIndex, StoryLang } from '../core/stories';
import { useMode } from '../core/mode';
import { saveDuelSet } from '../core/liveDuel';
import { feedback } from '../core/fx';

/** «Проверьте себя» в конце рассказа: вопросы по одному, после ответа — почему; в конце — счёт и игры по этой книге. */
export function StoryQuiz({ n, x, lang }: { n: number; x: StoriesIndex; lang: StoryLang }) {
  const { t } = useI18n();
  const [qs, set] = useState<StoryQuestion[] | null>(null);
  useEffect(() => {
    let live = true;
    loadStoryQuiz(n).then((v) => live && set(v));
    return () => {
      live = false;
    };
  }, [n]);
  if (!qs) return null;
  return (
    <details className="sto-quiz no-print">
      <summary>
        <b>{t('stories.quiz')}</b>
        <small>{t('stories.quizN')}</small>
      </summary>
      <Questions key={n} n={n} qs={qs} x={x} lang={lang} />
    </details>
  );
}

function Questions({ n, qs, x, lang }: { n: number; qs: StoryQuestion[]; x: StoriesIndex; lang: StoryLang }) {
  const { t } = useI18n();
  const adults = useMode() === 'adults';
  const { r, answer, restart } = useStoryQuiz(n, qs.length);
  const first = r.p.findIndex((x) => x < 0);
  const [i, go] = useState(first < 0 ? qs.length : first);
  const next = useRef<HTMLButtonElement>(null);
  const picked = i < qs.length ? r.p[i] : -1;
  useEffect(() => {
    if (picked >= 0) next.current?.focus({ preventScroll: true });
  }, [picked]);
  const right = r.p.filter((x) => x === 0).length;
  if (i >= qs.length) {
    const deck = deckOfStory(x, n, adults);
    return (
      <div className="qz-result ok" role="status">
        <p className="qz-score">{right === qs.length ? t('stories.quizAll') : t('quiz.score', { n: right, total: qs.length })}</p>
        <div className="qz-actions">
          <button type="button" className="btn ghost" onClick={() => (restart(), go(0))}>
            {t('quiz.again')}
          </button>
        </div>
        <p>{t('stories.quizPlay')}</p>
        <div className="qz-actions">
          {/* the start page of the game with this book chosen: alone, two on one phone, with friends */}
          <a className="btn" href="#/duel" onClick={() => saveDuelSet({ deck })}>
            {t('duel.title')}
          </a>
          <a className="btn ghost" href="#/quiz">
            {t('lq.title')}
          </a>
        </div>
      </div>
    );
  }
  const q = qs[i];
  return (
    <div className="sto-quiz-q">
      <p className="sto-quiz-n">{t('stories.quizOf', { n: i + 1, total: qs.length })}</p>
      <p className="qz-text">{q.q[lang]}</p>
      <div className="qz-opts" role="group" aria-label={q.q[lang]}>
        {optionOrder(q.o.length, `story:${n}:${i}`).map((k) => (
          <button
            key={k}
            type="button"
            className={`qz-opt${picked >= 0 && k === 0 ? ' ok' : ''}${picked === k && k !== 0 ? ' bad' : ''}`}
            disabled={picked >= 0}
            onClick={() => (feedback(k === 0 ? 'right' : 'wrong', right + 1), answer(i, k))}
          >
            {picked >= 0 && (k === 0 ? '✓ ' : k === picked ? '✗ ' : '')}
            {q.o[k][lang]}
          </button>
        ))}
      </div>
      {picked >= 0 && (
        <>
          <p className={`qz-fb ${picked === 0 ? 'ok' : 'bad'}`} role="status">
            {picked === 0 ? t('quiz.right') : t('quiz.wrong', { a: q.o[0][lang] })}
          </p>
          <p className="sto-quiz-e">{q.e[lang]}</p>
          <button ref={next} type="button" className="btn" onClick={() => go(i + 1)}>
            {i + 1 < qs.length ? t('stories.quizNext') : t('stories.quizEnd')} →
          </button>
        </>
      )}
    </div>
  );
}
