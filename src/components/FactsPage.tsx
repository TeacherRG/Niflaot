import { Fragment, useEffect, useMemo, useState } from 'react';
import { SITE_HOST, routeLink } from '../core/site';
import { renderFactCard, shareOrSave, type FactAnswerPart } from '../core/shareCard';
import { useI18n } from '../i18n';
import { LESSONS, lessonsByNearness } from '../lessons';
import { TEACHERS, teacherOf } from '../lessons/teachers';
import { collectFacts, factMeaning, sidesOf, type Fact, type Side } from '../core/facts';
import { VALUES } from '../core/gematria';
import { HebrewRuns } from './Hebrew';
import { displayNames } from '../core/names';
import { TopBar } from './TopBar';
import { Colophon } from './Colophon';
import { DailyCard } from './DailyCard';
import { CardFeed } from './CardFeed';

/** Hebrew words in large type with their translations under them (each term of a sum separately); `mark` — the letters
 * a hint takes (the first or the last of every word) are lit. */
function Words({ he, gloss, mark }: { he: string; gloss: Record<string, string>; mark?: 'first' | 'last' }) {
  const terms = he.split(' + ');
  const lit = (w: string) => {
    if (!mark) return displayNames(w);
    return w.split(' ').map((x, i) => {
      const k = mark === 'first' ? 0 : x.length - 1;
      return (
        <Fragment key={i}>
          {i > 0 && ' '}
          {displayNames(x) !== x ? displayNames(x) : <>{x.slice(0, k)}<mark>{x[k]}</mark>{x.slice(k + 1)}</>}
        </Fragment>
      );
    });
  };
  return (
    <span className="fact-words">
      {terms.map((w, k) => (
        <span key={k} className="fact-term">
          {k > 0 && <span className="fact-op">+</span>}
          <span className="fact-w">
            <span className="he" lang="he">
              {lit(w)}
            </span>
            {gloss[w] && <small>{quoted(gloss[w])}</small>}
          </span>
        </span>
      ))}
    </span>
  );
}

/** A translation in «…» — once: some glossary entries already carry their own quotes. */
const quoted = (s: string) => `«${s.replace(/^[«"“„]+|[»"”“]+$/g, '')}»`;

/** One side of an equality: who says it («В Торе» / «Бааль ґа-Турим объясняет»), the Hebrew with its own translation right
 * under it, and the number of exactly these words — every box reads by itself (owner, 08.12.2026: a Hebrew phrase, «=», and
 * a translation of something else was unclear). */
function SideBox({ x, label, gloss, v }: { x: Side; label: string; gloss: Record<string, string>; v: number }) {
  const { t } = useI18n();
  return (
    <div className={`fact-side${x.torah ? ' torah' : ''}`}>
      <span className="fact-side-l">{label}</span>
      <Words he={x.he} gloss={gloss} />
      <span className="fact-side-n">
        {x.kolel && (
          <>
            <span className="num">{x.sum} + 1</span>{' '}
            <abbr className="fact-kolel" title={t('facts.kolelWhy')}>
              {t('facts.kolel')}
            </abbr>{' '}
            ={' '}
          </>
        )}
        <b className="num">{v}</b>
      </span>
    </div>
  );
}

/** «Как посчитать?»: every word letter by letter — the value of each letter and the sum; a Name of G-d only by its total. */
function Count({ sides, v }: { sides: Side[]; v: number }) {
  const { t } = useI18n();
  return (
    <details className="fact-count">
      <summary>{t('facts.count')}</summary>
      <p className="fact-count-how">{t('facts.countHow')}</p>
      {sides.map((x, i) => {
        const words = x.he.split(/ \+ | /).filter(Boolean);
        const sums = words.map((w) => [...w].reduce((a, c) => a + (VALUES[c] ?? 0), 0));
        return (
          <div key={i} className="fact-count-side">
            {words.map((w, k) => (
              <p key={k} className="fact-count-w">
                <span className="he" lang="he">
                  {displayNames(w)}
                </span>{' '}
                ={' '}
                {displayNames(w) === w
                  ? [...w]
                      .filter((c) => VALUES[c])
                      .map((c, j) => (
                        <Fragment key={j}>
                          {j > 0 && ' + '}
                          <span className="fact-letter">
                            <span className="he" lang="he">
                              {c}
                            </span>
                            {VALUES[c]}
                          </span>
                        </Fragment>
                      ))
                  : null}
                {displayNames(w) === w ? ' = ' : ''}
                <b>{sums[k]}</b>
              </p>
            ))}
            {(words.length > 1 || x.kolel) && (
              <p className="fact-count-sum">
                {words.length > 1 ? `${sums.join(' + ')} = ${x.sum}` : x.sum}
                {x.kolel ? ` + 1 (${t('facts.kolel')}) = ${v}` : ''}
              </p>
            )}
          </div>
        );
      })}
    </details>
  );
}

function FactCard({ f, here }: { f: Fact; here?: boolean }) {
  const { t, pick, locale } = useI18n();
  const text = pick(f.lesson.texts).value;
  const who = teacherOf(f.lesson);
  const base = `#/${f.lesson.slug}`;
  const [card, setCard] = useState<'idle' | 'making' | 'saved'>('idle');
  // what the answer means — not just the number: the pair's explanation and «Чему это учит?» (owner, 01.11.2026)
  const meaning = factMeaning(f, text);
  const sides = f.kind === 'eq' ? sidesOf(f) : undefined;
  const why = f.ri !== undefined ? `${base}/read/${f.ri + 1}` : f.mi !== undefined ? `${base}/memo/${f.mi + 1}` : base;

  /** «Поделиться загадкой»: the riddle and its answer as a picture signed with the site; why it is so — behind the link. */
  const share = async () => {
    setCard('making');
    try {
      const gloss = (h: string) =>
        h
          .split(' + ')
          .map((w) => text.glossary[w])
          .filter(Boolean)
          .map(quoted)
          .join(' + ');
      const answer: FactAnswerPart[] =
        f.kind === 'eq'
          ? sides!.map(
              (x, k): FactAnswerPart => ({
                op: k ? '=' : undefined,
                label: x.torah ? t('facts.inTorah') : t('facts.explains', { who: t(`teacher.${who}.short`) }),
                he: displayNames(x.he),
                gloss: gloss(x.he),
                num: x.kolel ? `${x.sum} + 1 (${t('facts.kolel')}) = ${f.v}` : String(f.v),
              }),
            )
          : [
              { label: t('facts.inTorah'), he: displayNames(f.from), gloss: gloss(f.from) },
              { op: '↓', label: t(`facts.from.${f.take}`), he: displayNames(f.word), gloss: gloss(f.word) },
            ];
      // plain text; each run of Hebrew words isolated right-to-left (U+2067…U+2069), as <HebrewRuns> on the screen —
      // else the canvas reorders «ם, ש, ה — משה» together with the punctuation around it
      const plain = (h?: string) =>
        h &&
        displayNames(h.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()).replace(
          /[א-ת][א-ת׳״־]*(?:\s[א-ת][א-ת׳״־]*)*/g,
          (m) => `\u2067${m}\u2069`,
        );
      const moralLabel = meaning.moral ? (meaning.moralLabel ?? t('memo.learn')) : undefined;
      const blob = await renderFactCard({
        eyebrow: `${t('app.title')} · ${t('facts.title')}`,
        // «Бааль ґа-Турим · Бааль ґа-Турим: Берешит» — the teacher only when the title doesn't name him
        source: text.title.includes(t(`teacher.${who}.short`)) ? text.title : `${t(`teacher.${who}.short`)} · ${text.title}`,
        answer,
        title: meaning.title,
        text: plain(meaning.text),
        moralLabel,
        moral: plain(meaning.moral),
        why: t('facts.cardLesson'),
        site: SITE_HOST,
        tagline: t('facts.cardTagline'),
      });
      const said =
        f.kind === 'eq'
          ? `${sides!.map((x) => displayNames(x.he) + (x.kolel ? ' + 1' : '')).join(' = ')} = ${f.v}`
          : `${t(`facts.from.${f.take}`)} ${displayNames(f.from)} → ${displayNames(f.word)}`;
      const res = await shareOrSave(
        blob,
        `niflaot-${f.id}.png`,
        [said, meaning.title, moralLabel && `${moralLabel} ${plain(meaning.moral)}`, `${t('facts.shareText')} 👉 ${routeLink(`facts/${f.id}`, 'card', locale)}`]
          .filter(Boolean)
          .join('\n'),
      );
      setCard(res === 'saved' ? 'saved' : 'idle');
      if (res === 'saved') setTimeout(() => setCard('idle'), 2500);
    } catch {
      setCard('idle');
    }
  };

  return (
    <article className={`fact t-${TEACHERS[who].color}${here ? ' here' : ''}`} id={f.id}>
      {/* the answer at once — a question card was unclear and dull (owner, 02.11.2026); since 08.12.2026 — two boxes, each
          with its own translation and number, «=» between them, and «Как посчитать?» letter by letter */}
      {f.kind === 'eq' ? (
        <div className="fact-ans fact-sides">
          {sides!.map((x, k) => (
            <Fragment key={k}>
              {k > 0 && (
                <span className="fact-eq" aria-label={t('facts.equal')}>
                  =
                </span>
              )}
              <SideBox x={x} gloss={text.glossary} v={f.v} label={x.torah ? t('facts.inTorah') : t('facts.explains', { who: t(`teacher.${who}.short`) })} />
            </Fragment>
          ))}
        </div>
      ) : (
        <div className="fact-ans fact-sides">
          <div className="fact-side torah">
            <span className="fact-side-l">{t('facts.inTorah')}</span>
            <Words he={f.from} gloss={text.glossary} mark={f.take === 'all' ? undefined : f.take} />
          </div>
          <span className="fact-take">↓ {t(`facts.from.${f.take}`)}</span>
          <div className="fact-side">
            <span className="fact-side-l">{t('facts.hidden')}</span>
            <Words he={f.word} gloss={text.glossary} />
          </div>
        </div>
      )}
      {meaning.title && <h3 className="fact-point">{meaning.title}</h3>}
      {meaning.text && (
        <p className="fact-mean">
          <HebrewRuns text={meaning.text} />
        </p>
      )}
      {meaning.moral && (
        <p className="fact-moral">
          <b>{meaning.moralLabel ?? t('memo.learn')}</b> <HebrewRuns text={meaning.moral} />
        </p>
      )}
      {sides && <Count sides={sides} v={f.kind === 'eq' ? f.v : 0} />}
      <div className="fact-foot">
        <a href={why}>{t('facts.why')} →</a>
        <span className="fact-src">{text.title}</span>
        <button
          className="btn ghost fact-share"
          onClick={share}
          disabled={card === 'making'}
          aria-label={t('facts.share')}
          title={t('facts.share')}
        >
          📤{card === 'making' ? ` ${t('final.cardMaking')}` : card === 'saved' ? ` ${t('final.cardSaved')}` : ''}
        </button>
      </div>
    </article>
  );
}

/**
 * «Знаете ли вы?» — every equality and letter hint of the lessons as a feed: the answer at once (the word or the equality),
 * what it means and «Чему это учит?»; «Почему так?» leads to the lesson where it is explained.
 */
/** `at` — the fact a shared link points to (`#/facts/<id>`), or `daily` («Гематрия дня», `#/daily`): the feed opens on it. */
export function FactsPage({ at }: { at?: string }) {
  const { t } = useI18n();
  const lessons = useMemo(() => lessonsByNearness(), []);
  // the facts of the lessons nearest to today first (collectFacts itself keeps its order: «Гематрия дня» draws on it)
  const facts = useMemo(() => {
    const all = collectFacts(LESSONS);
    return lessons.flatMap((l) => all.filter((f) => f.lesson === l));
  }, [lessons]);
  const showCards = at === 'cards';

  useEffect(() => {
    document.title = `${t('facts.title')} · ${t('app.title')}`;
  }, [t]);

  useEffect(() => {
    if (!at || showCards) return;
    const id = requestAnimationFrame(() => document.getElementById(at)?.scrollIntoView({ block: at === 'daily' ? 'start' : 'center' }));
    return () => cancelAnimationFrame(id);
  }, [at, showCards]);

  return (
    <>
      <TopBar title={t('facts.title')} />
      <div className="wrap">
        <header className="facts-head">
          <h1>{t('facts.title')}</h1>
          <p>{showCards ? t('facts.cardsIntro') : t('facts.intro', { n: facts.length })}</p>
          {!showCards && <p className="facts-gem">{t('facts.gemHow')}</p>}
        </header>
        <nav className="facts-tabs" aria-label={t('facts.feedSwitch')}>
          <a href="#/facts" aria-current={!showCards ? 'page' : undefined}>{t('facts.riddlesTab')}</a>
          <a href="#/facts/cards" aria-current={showCards ? 'page' : undefined}>{t('facts.cardsTab')}</a>
        </nav>
        {showCards ? (
          <CardFeed lessons={lessons} />
        ) : (
          <>
            <DailyCard />
            <main className="facts">
              {facts.map((f) => (
                <FactCard key={f.id} f={f} here={f.id === at} />
              ))}
            </main>
          </>
        )}
      </div>
      <Colophon />
    </>
  );
}
