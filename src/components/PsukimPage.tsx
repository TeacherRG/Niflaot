/**
 * «12 псуким» — `#/psukim[/<1–12>]`: the twelve verses and sayings the Rebbe asked every child to know by heart.
 * Two courses in one place — the kids' (a puzzle «assemble the pasuk right to left», the idea, pictures from life, stories,
 * games and experiments, questions, a mission of the day, a chant) and the adults' (word by word with roots, where it comes from,
 * the classical sources — each checked against its text, what the Rebbe taught, practice). The view follows the site mode;
 * the reader may switch it here (a parent learning with a child). Data — src/psukim (index.ts, content/NN.json).
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { useI18n } from '../i18n';
import { useMode } from '../core/mode';
import { PSUKIM, pasuk as metaOf } from '../psukim';
import { loadPasuk } from '../psukim/load';
import type { PasukContent, PasukText } from '../psukim/types';
import { countDone, isDone, savedView, saveView, usePsukimDone, type PsukimView } from '../core/psukim';
import { celebrate, feedback, flash } from '../core/fx';
import { sanitizeHtml } from '../core/sanitize';
import { AddCourse } from './AddCourse';
import { Learned } from './Learned';
import './psukimPage.css';

const html = (s: string) => ({ __html: sanitizeHtml(s) });

/** a stable shuffle of the pieces: never already in order */
function shuffled(n: number, seed: number): number[] {
  const a = Array.from({ length: n }, (_, i) => i);
  let s = seed * 9301 + 49297;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let k = 0; k < 4; k++) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    if (a.some((x, i) => x !== i)) break;
  }
  return a;
}

function Puzzle({ n, text, solved, onSolved }: { n: number; text: PasukText; solved: boolean; onSolved: () => void }) {
  const { t } = useI18n();
  const pieces = text.words.map((w) => w.he);
  const [round, setRound] = useState(0);
  const [placed, setPlaced] = useState<number[]>(solved ? pieces.map((_, i) => i) : []);
  const [streak, setStreak] = useState(0);
  const pool = useMemo(() => shuffled(pieces.length, n * 31 + round), [pieces.length, n, round]);
  const done = placed.length === pieces.length;
  const boardRef = useRef<HTMLDivElement>(null);
  const put = (i: number, el?: Element | null) => {
    if (done || placed.includes(i)) return;
    if (i !== placed.length) {
      setStreak(0);
      feedback('wrong', 0, el ?? null);
      return;
    }
    const next = [...placed, i];
    setPlaced(next);
    setStreak(streak + 1);
    feedback('right', streak + 1, el ?? null);
    if (next.length === pieces.length) {
      onSolved();
      celebrate('big');
      setTimeout(() => flash(boardRef.current, 'pop'), 30);
    }
  };
  const reset = () => (setPlaced([]), setStreak(0), setRound(round + 1));
  return (
    <section className="p12-card p12-puzzle" aria-labelledby="p12-pz">
      <h3 id="p12-pz">{t('ps.puzzle')}</h3>
      <p className="p12-muted">{done ? t('ps.puzzleDone') : t('ps.puzzleHow')}</p>
      <div className="p12-board he" dir="rtl" lang="he" ref={boardRef}>
        {placed.length ? placed.map((i) => <span key={i}>{pieces[i]}</span>) : <em className="p12-muted">{t('ps.puzzleEmpty')}</em>}
      </div>
      {!done && (
        <div className="p12-pool" dir="rtl">
          {pool.map((i) => (
            <button key={i} type="button" className="p12-piece he" lang="he" disabled={placed.includes(i)} onClick={(e) => put(i, e.currentTarget)}>
              {pieces[i]}
            </button>
          ))}
        </div>
      )}
      <div className="p12-row">
        {!done && (
          <button type="button" className="btn ghost" onClick={() => put(placed.length, document.querySelector(`.p12-pool button:not(:disabled)`))}>
            💡 {t('ps.hint')}
          </button>
        )}
        <button type="button" className="btn ghost" onClick={reset}>
          🔄 {done ? t('ps.again') : t('ps.shuffle')}
        </button>
      </div>
    </section>
  );
}

function Kids({ n, text, done, mark }: { n: number; text: PasukText; done: Record<string, number>; mark: (n: number, m: 'p' | 'm' | 'k', on: boolean) => void }) {
  const { t } = useI18n();
  const k = text.kids;
  const [tab, setTab] = useState<'idea' | 'stories' | 'play' | 'ask'>('idea');
  const tabs: [typeof tab, string][] = [
    ['idea', t('ps.k.idea')],
    ['stories', t('ps.k.stories')],
    ['play', t('ps.k.play')],
    ['ask', t('ps.k.ask')],
  ];
  return (
    <>
      <Puzzle key={n} n={n} text={text} solved={isDone(done, n, 'p')} onSolved={() => mark(n, 'p', true)} />
      <section className="p12-card">
        <div className="seg p12-tabs" role="tablist">
          {tabs.map(([id, label]) => (
            <button key={id} type="button" role="tab" aria-selected={tab === id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>
              {label}
            </button>
          ))}
        </div>
        {tab === 'idea' && (
          <div className="p12-pane">
            <div className="p12-idea" dangerouslySetInnerHTML={html(k.idea)} />
            {k.images.length > 0 && (
              <>
                <h4>{t('ps.k.images')}</h4>
                <ul className="p12-list">
                  {k.images.map((x, i) => (
                    <li key={i} dangerouslySetInnerHTML={html(x)} />
                  ))}
                </ul>
              </>
            )}
            {k.chant && (
              <>
                <h4>{t('ps.k.chant')}</h4>
                <p className="p12-chant">{k.chant}</p>
              </>
            )}
          </div>
        )}
        {tab === 'stories' && (
          <div className="p12-pane">
            {k.stories.map((s, i) => (
              <article key={i} className="p12-story">
                <h4>{s.title}</h4>
                <div dangerouslySetInnerHTML={html(s.text)} />
              </article>
            ))}
          </div>
        )}
        {tab === 'play' && (
          <div className="p12-pane">
            {k.activities.map((s, i) => (
              <article key={i} className="p12-story">
                <h4>{s.title}</h4>
                <div dangerouslySetInnerHTML={html(s.text)} />
              </article>
            ))}
          </div>
        )}
        {tab === 'ask' && (
          <div className="p12-pane">
            <ol className="p12-list">
              {k.questions.map((q, i) => (
                <li key={i} dangerouslySetInnerHTML={html(q)} />
              ))}
            </ol>
          </div>
        )}
      </section>
      <section className="p12-card p12-mission">
        <h3>🎯 {t('ps.mission')}</h3>
        <p dangerouslySetInnerHTML={html(k.mission)} />
        <label className="p12-check">
          <input type="checkbox" checked={isDone(done, n, 'm')} onChange={(e) => mark(n, 'm', e.target.checked)} />
          <span>{t('ps.missionDone')}</span>
        </label>
      </section>
    </>
  );
}

function Adults({ text }: { text: PasukText }) {
  const { t } = useI18n();
  const a = text.adults;
  return (
    <>
      <section className="p12-card">
        <h3>{t('ps.a.words')}</h3>
        <div className="p12-words">
          {text.words.map((w, i) => (
            <div key={i} className="p12-word">
              <b className="he" lang="he" dir="rtl">
                {w.he}
              </b>
              <span className="p12-tr">{w.tr}</span>
              <span>{w.t}</span>
              {w.root && (
                <small>
                  {t('ps.a.root')}: <span className="he" lang="he">{w.root}</span>
                </small>
              )}
              {w.note && <small dangerouslySetInnerHTML={html(w.note)} />}
            </div>
          ))}
        </div>
      </section>
      <section className="p12-card">
        <h3>{t('ps.a.context')}</h3>
        <div dangerouslySetInnerHTML={html(a.context)} />
        <h3>{t('ps.a.meaning')}</h3>
        <div dangerouslySetInnerHTML={html(a.meaning)} />
      </section>
      <section className="p12-card">
        <h3>{t('ps.a.sources')}</h3>
        <div className="p12-sources">
          {a.sources.map((s, i) => (
            <article key={i} className="p12-src">
              <header>
                <b>{s.who}</b>
                <small>{s.ref}</small>
              </header>
              {s.he && (
                <p className="he p12-src-he" lang="he" dir="rtl">
                  {s.he}
                </p>
              )}
              <div dangerouslySetInnerHTML={html(s.text)} />
            </article>
          ))}
        </div>
      </section>
      <section className="p12-card p12-rebbe">
        <h3>{t('ps.a.rebbe')}</h3>
        <div dangerouslySetInnerHTML={html(a.rebbe)} />
      </section>
      <section className="p12-card p12-mission">
        <h3>{t('ps.a.practice')}</h3>
        <div dangerouslySetInnerHTML={html(a.practice)} />
        {a.questions.length > 0 && (
          <>
            <h4>{t('ps.a.questions')}</h4>
            <ol className="p12-list">
              {a.questions.map((q, i) => (
                <li key={i} dangerouslySetInnerHTML={html(q)} />
              ))}
            </ol>
          </>
        )}
      </section>
    </>
  );
}

export function PsukimPage({ n: open }: { n?: number }) {
  const { t, locale } = useI18n();
  const mode = useMode();
  const [view, setView] = useState<PsukimView>(() => savedView() ?? (mode === 'adults' ? 'adults' : 'kids'));
  const [done, mark] = usePsukimDone();
  const n = open && metaOf(open) ? open : (PSUKIM.find((p) => !isDone(done, p.n, 'k'))?.n ?? 1);
  const meta = metaOf(n)!;
  const [content, setContent] = useState<PasukContent | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    let live = true;
    setContent(null);
    setError(false);
    const p = loadPasuk(n);
    if (!p) setError(true);
    else p.then((c) => live && setContent(c)).catch(() => live && setError(true));
    return () => {
      live = false;
    };
  }, [n]);
  const text = content?.[locale];
  useEffect(() => {
    document.title = `${t('ps.title')}${text ? ` · ${n}. ${text.name}` : ''} · ${t('app.title')}`;
  }, [t, text, n]);
  const choose = (v: PsukimView) => (setView(v), saveView(v));
  const learned = countDone(done, 'k');

  return (
    <main className={`wrap p12 p12-${view}`}>
      <header className="p12-head">
        <p className="p12-eyebrow">{t('ps.eyebrow')}</p>
        <h1>
          {t('ps.title')} <span className="he" lang="he">· י״ב פְּסוּקִים</span>
        </h1>
        <p className="p12-lead">{view === 'kids' ? t('ps.leadKids') : t('ps.leadAdults')}</p>
        <div className="p12-row">
          <div className="seg" role="group" aria-label={t('ps.viewLabel')}>
            <button type="button" className={view === 'kids' ? 'on' : ''} aria-pressed={view === 'kids'} onClick={() => choose('kids')}>
              🧩 {t('ps.viewKids')}
            </button>
            <button type="button" className={view === 'adults' ? 'on' : ''} aria-pressed={view === 'adults'} onClick={() => choose('adults')}>
              📜 {t('ps.viewAdults')}
            </button>
          </div>
          <span className="p12-progress">
            {learned >= 12 ? <Learned>{t('ps.allLearned')}</Learned> : t('ps.progress', { k: learned, p: countDone(done, 'p'), m: countDone(done, 'm') })}
          </span>
        </div>
        <AddCourse course="psukim" />
      </header>

      <nav className="p12-nav" aria-label={t('ps.navLabel')}>
        {PSUKIM.map((p) => (
          <a key={p.n} href={`#/psukim/${p.n}`} className={`p12-chip${p.n === n ? ' on' : ''}${isDone(done, p.n, 'k') ? ' learned' : isDone(done, p.n, 'p') ? ' part' : ''}`} aria-current={p.n === n ? 'page' : undefined}>
            {isDone(done, p.n, 'k') ? '🏆' : p.n}
          </a>
        ))}
      </nav>

      <section className="p12-card p12-text">
        <div className="p12-meta">
          <span className="p12-pill gold">{t('ps.numOf', { n, total: 12 })}</span>
          {text && <span className="p12-pill">{text.ref}</span>}
          <span className="p12-pill">{t(`ps.part.${meta.part}`)}</span>
          <span className="p12-pill">{t('ps.month', { m: t(`ps.m.${meta.month}`) })}</span>
          {text && <span className="p12-pill green">{text.value}</span>}
        </div>
        {text && <h2>{text.title}</h2>}
        <p className="p12-he he" lang="he" dir="rtl">
          {meta.he}
        </p>
        {text && (
          <>
            <p className="p12-translit">{text.translit}</p>
            <p className="p12-translation">{text.translation}</p>
          </>
        )}
        <div className="p12-row">
          {meta.melt && (
            <a className="btn ghost" href={`#/melt/${meta.melt}`}>
              🧠 {t('ps.byHeart')}
            </a>
          )}
          <label className="p12-check">
            <input type="checkbox" checked={isDone(done, n, 'k')} onChange={(e) => mark(n, 'k', e.target.checked)} />
            <span>{t('ps.known')}</span>
          </label>
        </div>
      </section>

      {error ? (
        <p className="p12-muted">{t('ps.loadError')}</p>
      ) : !text ? (
        <p className="p12-muted">…</p>
      ) : view === 'kids' ? (
        <Kids n={n} text={text} done={done} mark={mark} />
      ) : (
        <Adults text={text} />
      )}

      <details className="p12-card p12-how" open={view === 'adults' && !open}>
        <summary>
          <b>👨‍👩‍👧 {t('ps.howT')}</b>
        </summary>
        <div dangerouslySetInnerHTML={html(t('ps.howBody'))} />
      </details>

      <details className="p12-card p12-how">
        <summary>
          <b>{t('ps.songT')}</b>
        </summary>
        <p className="p12-muted">{t('ps.songLead')}</p>
        <p className="p12-chant" lang="en">{t('ps.songChorus')}</p>
        <p className="p12-chant" lang="en">{t('ps.songVerses')}</p>
        {t('ps.songMeaning') && <p>{t('ps.songMeaning')}</p>}
      </details>

      <nav className="p12-pager">
        {n > 1 ? <a href={`#/psukim/${n - 1}`}>← {t('ps.prev')}</a> : <span />}
        {n < 12 ? <a href={`#/psukim/${n + 1}`}>{t('ps.next')} →</a> : <span />}
      </nav>
      <p className="p12-note">{t('ps.credit')}</p>
      <p className="p12-note">{t('ps.note')}</p>
    </main>
  );
}
