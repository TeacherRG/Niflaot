import { Fragment, Suspense, lazy, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { useI18n } from '../i18n';
import type { MessageKey } from '../i18n/locales/ru';
import { ASSISTANT_URL, askAssistant, pageKind, subscribePageState, type ChatTurn, type PageKind } from '../core/assistant';
import { HebrewRuns } from './Hebrew';
import { Icon, Sheet, useUI } from './ui';
import { PageLoading } from './PageStates';
import { resolveCite } from '../core/citations';

/** The offline helper (with all the primary sources) loads when it is first opened, not with the site. */
const Helper = lazy(() => import('./Helper').then((m) => ({ default: m.Helper })));

/** The suggested first questions — for the page on screen (a lesson, a passage, its quiz, «Академия», anything else). */
const SUGGEST: Record<PageKind | 'site', MessageKey[]> = {
  lesson: ['ai.s.lesson', 'ai.s.hint', 'ai.s.math', 'ai.s.source'],
  tanakh: ['ai.s.passage', 'ai.s.who', 'ai.s.commentary', 'ai.s.lessonLife'],
  quiz: ['ai.s.quizHint', 'ai.s.quizWhy', 'ai.s.passage'],
  academy: ['ai.s.cert', 'ai.s.start', 'ai.s.plan'],
  hemshech: ['ai.s.hsExplain', 'ai.s.hsTerms', 'ai.s.lessonLife'],
  rambam: ['ai.s.hsExplain', 'ai.s.hsTerms', 'ai.s.lessonLife'],
  words: ['ai.s.wordsQuiz', 'ai.s.wordsRoot', 'ai.s.wordsTip'],
  site: ['ai.s.start', 'ai.s.cert', 'ai.s.math'],
};
const MAX_TURNS = 20;

/** a turn of the chat on screen; an answer cut off by an error is marked and not sent back to the model */
type Turn = ChatTurn & { incomplete?: boolean };

/** The conversation for the next request: a cut-off answer goes, with the question it answered. */
function forModel(turns: Turn[]): ChatTurn[] {
  const out: ChatTurn[] = [];
  for (const m of turns) {
    if (m.incomplete) {
      if (out[out.length - 1]?.role === 'user') out.pop();
      continue;
    }
    out.push({ role: m.role, content: m.content });
  }
  return out;
}

/** «[[Joshua 1:8]]» — a source the teacher cites (src/core/citations.ts): a link to the verse; anything else stays text */
function Cites({ text, locale }: { text: string; locale: string }) {
  const { open } = useUI();
  const parts = text.split(/(\[\[[^\]\n]{2,60}\]\])/g);
  return (
    <>
      {parts.map((p, i) => {
        const ref = p.startsWith('[[') && p.endsWith(']]') ? p.slice(2, -2) : null;
        const c = ref ? resolveCite(ref, locale) : null;
        if (ref && c)
          return (
            <a key={i} className="ai-cite" href={c.href} {...(c.external ? { target: '_blank', rel: 'noopener' } : { onClick: () => open(null) })}>
              {c.label}
            </a>
          );
        return <HebrewRuns key={i} text={ref ?? p} />;
      })}
    </>
  );
}

/** **bold** inside a line; Hebrew runs are isolated so "ש = 300" keeps its order. */
function inline(s: string, locale: string): ReactNode[] {
  return s.split(/(\*\*[^*]+\*\*)/g).map((p, i) =>
    p.startsWith('**') && p.endsWith('**') ? (
      <b key={i}>
        <Cites text={p.slice(2, -2)} locale={locale} />
      </b>
    ) : (
      <Cites key={i} text={p} locale={locale} />
    ),
  );
}

/** Minimal, safe rendering of the assistant's plain-text answer: paragraphs, "-" lists and bold. */
function Answer({ text }: { text: string }) {
  const { locale } = useI18n();
  const blocks = text.trim().split(/\n{2,}/);
  return (
    <>
      {blocks.map((b, i) => {
        const lines = b.split('\n');
        if (lines.every((l) => /^\s*[-•*]\s/.test(l)))
          return (
            <ul key={i}>
              {lines.map((l, k) => (
                <li key={k}>{inline(l.replace(/^\s*[-•*]\s/, ''), locale)}</li>
              ))}
            </ul>
          );
        return (
          <p key={i}>
            {lines.map((l, k) => (
              <Fragment key={k}>
                {k > 0 && <br />}
                {inline(l, locale)}
              </Fragment>
            ))}
          </p>
        );
      })}
    </>
  );
}

/**
 * On a phone the floating ✦ covers text and buttons under it (QA, 10.11.2026): it steps aside while the reader scrolls down
 * and at the very end of the page, and comes back as soon as they scroll up — the usual «hide on scroll» of mobile apps.
 */
function useFabAway() {
  const [away, setAway] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    const on = () => {
      if (window.innerWidth > 640) return setAway(false);
      const y = window.scrollY;
      const end = y + window.innerHeight >= document.documentElement.scrollHeight - 48;
      if (end && y > 80) setAway(true);
      else if (y > last + 6 && y > 120) setAway(true);
      else if (y < last - 6 || y < 120) setAway(false);
      last = y;
    };
    window.addEventListener('scroll', on, { passive: true });
    const off = () => setAway(false);
    window.addEventListener('hashchange', off);
    return () => {
      window.removeEventListener('scroll', on);
      window.removeEventListener('hashchange', off);
    };
  }, []);
  return away;
}

/**
 * Floating button + helper sheet. With the AI endpoint configured — a chat with Claude;
 * without it — the offline helper (gematria step by step, sources, answers to common questions).
 */
export function Assistant({ fab = true }: { fab?: boolean }) {
  const { t } = useI18n();
  const { panel, open } = useUI();
  const opened = useRef(false);
  if (panel === 'assistant') opened.current = true;
  const title = t(ASSISTANT_URL ? 'ai.title' : 'helper.title');
  const away = useFabAway();
  return (
    <>
      {fab && (
      <button className={`ai-fab${away ? ' away' : ''}`} onClick={() => open('assistant')} aria-label={title} title={title}>
        <Icon name="spark" size={20} />
      </button>
      )}
      {ASSISTANT_URL ? (
        <AiChat />
      ) : (
        opened.current && (
          <Suspense fallback={<PageLoading />}>
            <Helper />
          </Suspense>
        )
      )}
    </>
  );
}

/** Chat with the AI assistant; its state lives here, so closing the sheet keeps the conversation. */
function AiChat() {
  const { t, locale } = useI18n();
  const { panel, open } = useUI();
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const abort = useRef<AbortController | null>(null);
  const log = useRef<HTMLDivElement>(null);

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight });
  }, [turns, panel]);

  const send = async (q: string) => {
    q = q.trim();
    if (!q || busy) return;
    const shown: Turn[] = [...turns, { role: 'user' as const, content: q }];
    const history = forModel(shown).slice(-MAX_TURNS);
    if (history[0].role !== 'user') history.shift();
    setTurns([...shown, { role: 'assistant', content: '' }]);
    setDraft('');
    setError('');
    setBusy(true);
    const ctrl = new AbortController();
    abort.current = ctrl;
    let answer = '';
    try {
      await askAssistant(
        history,
        locale,
        (chunk) => {
          answer += chunk;
          setTurns([...shown, { role: 'assistant', content: answer }]);
        },
        ctrl.signal,
      );
    } catch (e) {
      if (!ctrl.signal.aborted) {
        const m = String((e as Error).message);
        setError(m === 'busy' ? t('ai.busy') : m === 'limit' ? t('ai.limit') : t('ai.error'));
        // part of the answer came, then an error: it stays on screen, marked, and is not sent back to the model
        if (answer.trim()) setTurns([...shown, { role: 'assistant', content: answer, incomplete: true }]);
      }
    } finally {
      // a failed or stopped exchange without any text is dropped so the next request stays valid
      if (!answer.trim()) setTurns(shown.slice(0, -1));
      if (!answer.trim() && !ctrl.signal.aborted) setDraft(q);
      setBusy(false);
      abort.current = null;
    }
  };

  const kind = useSyncExternalStore(subscribePageState, pageKind);
  const clear = () => {
    abort.current?.abort();
    setTurns([]);
    setError('');
  };

  return (
    <Sheet open={panel === 'assistant'} onClose={() => open(null)} title={t('ai.title')} closeLabel={t('menu.close')}>
      <div className="ai">
        <div className="ai-log" ref={log} aria-live="polite">
          {!turns.length && (
            <div className="ai-hello">
              <p>{t('ai.hello')}</p>
              <div className="ai-suggest">
                {SUGGEST[kind ?? 'site'].map((k) => (
                  <button key={k} className="chip" onClick={() => send(t(k))}>
                    {t(k)}
                  </button>
                ))}
              </div>
            </div>
          )}
          {turns.map((m, i) =>
            m.role === 'user' ? (
              <div key={i} className="ai-msg ai-user">
                <HebrewRuns text={m.content} />
              </div>
            ) : (
              <div key={i} className="ai-msg ai-bot">
                {m.content ? <Answer text={m.content} /> : <span className="ai-dots" aria-label={t('ai.thinking')} />}
                {m.incomplete && <p className="ai-cut">{t('ai.incomplete')}</p>}
              </div>
            ),
          )}
          {error && <div className="ai-error">{error}</div>}
        </div>
        <form
          className="ai-form"
          onSubmit={(e) => {
            e.preventDefault();
            send(draft);
          }}
        >
          <textarea
            data-autofocus
            value={draft}
            rows={2}
            maxLength={2000}
            placeholder={t('ai.placeholder')}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                send(draft);
              }
            }}
          />
          {busy ? (
            <button type="button" className="btn ghost" onClick={() => abort.current?.abort()}>
              {t('ai.stop')}
            </button>
          ) : (
            <button type="submit" className="btn" disabled={!draft.trim()}>
              {t('ai.send')}
            </button>
          )}
        </form>
        <div className="ai-foot">
          <span>{t('ai.note')}</span>
          <button className="link-btn" onClick={() => open('help')}>
            {t('ai.faq')}
          </button>
          {turns.length > 0 && (
            <button className="link-btn" onClick={clear}>
              {t('ai.clear')}
            </button>
          )}
        </div>
      </div>
    </Sheet>
  );
}
