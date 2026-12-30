import { Fragment, useEffect, useMemo, useState } from 'react';
import { SITE_HOST, routeLink } from '../core/site';
import { renderFactCard, shareOrSave, type FactAnswerPart } from '../core/shareCard';
import { shortGloss } from '../core/glossShort';
import { useI18n } from '../i18n';
import { LESSONS, lessonsByNearness } from '../lessons';
import { TEACHERS, teacherOf } from '../lessons/teachers';
import { collectFacts, factMeaning, factVerse, lessonBook, numberMeaning, sidesOf, withoutCalc, type Fact, type Side } from '../core/facts';
import type { TorahBook } from '../core/torahPlace';
import { PARSHIOT } from '../lessons/parshiot';
import { root } from '../core/reading';
import { VALUES } from '../core/gematria';
import { HebrewRuns } from './Hebrew';
import { displayNames } from '../core/names';
import { voc, vocText } from '../core/factNikud';
import { TopBar } from './TopBar';
import { Colophon } from './Colophon';
import { DailyCard } from './DailyCard';
import { CardFeed } from './CardFeed';

/** A word with vowels split into letters, each with its vowel marks. */
const clusters = (w: string) => w.match(/[^\u0591-\u05C7][\u0591-\u05C7]*/g) ?? [];

/** Hebrew words in large type, with vowels, and their translations under them (each term of a sum separately); `mark` —
 * the letters a hint takes (the first or the last of every word) are lit. */
function Words({ he, gloss, mark }: { he: string; gloss: Record<string, string>; mark?: 'first' | 'last' }) {
  const terms = he.split(' + ');
  const lit = (w: string) => {
    const v = voc(w);
    if (!mark) return v;
    const plain = w.split(' ');
    return v.split(' ').map((x, i) => {
      const cs = clusters(x);
      const k = mark === 'first' ? 0 : cs.length - 1;
      return (
        <Fragment key={i}>
          {i > 0 && ' '}
          {plain[i] && displayNames(plain[i]) !== plain[i] ? x : <>{cs.slice(0, k).join('')}<mark>{cs[k]}</mark>{cs.slice(k + 1).join('')}</>}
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
            {gloss[w] && <small>{quoted(shortGloss(gloss[w]))}</small>}
          </span>
        </span>
      ))}
    </span>
  );
}

/**
 * An equality as two equalities (owner, 08.12.2026: «ивритское равно ивритскому, русское — русскому»): the Hebrew sides,
 * with vowels, in one line right to left; their translations in one line of the site's language; then the numbers.
 * The Torah words are in the colour of «В Торе» in every line.
 */
function EqLines({ sides, gloss, v, labels, what }: { sides: Side[]; gloss: Record<string, string>; v: number; labels: string[]; what?: string }) {
  const { t } = useI18n();
  const tr = (h: string) =>
    h
      .split(' + ')
      .map((w) => (gloss[w] ? quoted(shortGloss(gloss[w])) : ''))
      .join(' + ');
  return (
    <div className="fact-ans fact-lines">
      <p className="fact-legend">
        {sides.map((x, k) =>
          // both sides from the same place («Бааль ґа-Турим объясняет» twice) — one label
          labels.indexOf(labels[k]) === k ? (
            <span key={k} className={x.torah ? 'torah' : ''}>
              {labels[k]}
            </span>
          ) : null,
        )}
      </p>
      <p className="fact-line fact-line-he he" lang="he" dir="rtl">
        {sides.map((x, k) => (
          <Fragment key={k}>
            {k > 0 && <span className="fact-line-eq"> = </span>}
            {/* atbash: the Torah word, then what it becomes (שָׂרָה ← א״ת ב״ש ← בגץ) */}
            {x.atbash && (
              <>
                <span className={x.torah ? 'torah' : ''}>{voc(x.atbash)}</span>
                <small className="fact-atb"> ← {ATBASH} ← </small>
              </>
            )}
            <span className={x.atbash ? 'fact-atb-w' : x.torah ? 'torah' : ''}>
              {x.he
                .split(' + ')
                .map(voc)
                .join(' + ')}
            </span>
          </Fragment>
        ))}
      </p>
      <p className="fact-line fact-line-tr">
        {sides.map((x, k) => (
          <Fragment key={k}>
            {k > 0 && <span className="fact-line-eq"> = </span>}
            {x.atbash && (
              <>
                <span className={x.torah ? 'torah' : ''}>{tr(x.atbash)}</span>
                <small className="fact-atb"> → {t('facts.atbash')} → </small>
              </>
            )}
            <span className={x.atbash ? 'fact-atb-w' : x.torah ? 'torah' : ''}>{tr(x.he)}</span>
          </Fragment>
        ))}
      </p>
      {/* the number once (owner, 08.12.2026: «130 = 130 не смотрится»); «с колелем» — how the Torah side reaches it */}
      <p className="fact-line fact-line-n">
        {sides
          .filter((x) => x.kolel)
          .map((x, k) => (
            <span key={k} className="fact-line-k">
              {x.sum} + {x.kolel}{' '}
              <abbr className="fact-kolel" title={t(x.kolel > 1 ? 'facts.kolelWordsWhy' : 'facts.kolelWhy')}>
                {t(x.kolel > 1 ? 'facts.kolelWords' : 'facts.kolel')}
              </abbr>{' '}
              ={' '}
            </span>
          ))}
        <b>{v}</b>
      </p>
      {/* one side only: what the number itself means («440 = 480 − 40: столько лет прошло…») */}
      {what && <p className="fact-line fact-line-what">{what}</p>}
    </div>
  );
}

/** The translation itself, without the note after «—» outside quotes: «Синай — гора, где была дана Тора» → «Синай»;
 * «шаве» — «равный» → «равный» (the reading first, then the translation). */
const ATBASH = 'א״ת ב״ש';

/** A translation in «…» — once: a glossary entry that carries its own quotes stays as it is («плен» («швия») got a stray
 * closing quote when only its first one was taken off). */
const quoted = (s: string) => (/[«»"“”„]/.test(s) ? s.trim() : `«${s.trim()}»`);

/** One side of an equality: who says it («В Торе» / «Бааль ґа-Турим объясняет»), the Hebrew with its own translation right
 * under it, and the number of exactly these words — every box reads by itself (owner, 08.12.2026: a Hebrew phrase, «=», and
 * a translation of something else was unclear). */
/** «Как посчитать?»: every word letter by letter — the value of each letter and the sum; a Name of G-d only by its total. */
function Count({ sides, v }: { sides: Side[]; v: number }) {
  const { t } = useI18n();
  return (
    <details className="fact-count">
      <summary>{t('facts.count')}</summary>
      <p className="fact-count-how">{t('facts.countHow')}</p>
      {sides.map((x, i) => {
        const words = x.he.split(/ \+ | /).filter(Boolean);
        const vw = x.he.split(' + ').map(voc).join(' ').split(' ');
        const shown = (w: string, k: number) => (vw.length === words.length ? vw[k] : displayNames(w));
        const sums = words.map((w) => [...w].reduce((a, c) => a + (VALUES[c] ?? 0), 0));
        return (
          <div key={i} className="fact-count-side">
            {words.map((w, k) => (
              <p key={k} className="fact-count-w">
                <span className="he" lang="he">
                  {shown(w, k)}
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
                {x.kolel ? ` + ${x.kolel} (${t(x.kolel > 1 ? 'facts.kolelWords' : 'facts.kolel')}) = ${v}` : ''}
              </p>
            )}
          </div>
        );
      })}
    </details>
  );
}

/** Книги Торы уроков целиком — найти стих загадки по её словам (`factVerse`); пока не загружены — место по источникам урока */
type TorahTexts = Partial<Record<TorahBook, Record<string, string>>>;
const torahText = new Map<TorahBook, Promise<Record<string, string>>>();
const loadTorah = (book: TorahBook) => {
  let p = torahText.get(book);
  if (!p) {
    p = fetch(`${root()}reading/torah/text/${book}.json`).then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.json() as Promise<Record<string, string>>;
    });
    p.catch(() => torahText.delete(book));
    torahText.set(book, p);
  }
  return p;
};
/** The texts of the books these facts are in (each loaded once), as they arrive. */
function useTorahTexts(facts: readonly Fact[]): TorahTexts {
  const books = useMemo(() => [...new Set(facts.map((f) => lessonBook(f.lesson)))].sort().join(','), [facts]);
  const [texts, setTexts] = useState<TorahTexts>({});
  useEffect(() => {
    let live = true;
    for (const b of books.split(',').filter(Boolean) as TorahBook[])
      loadTorah(b).then((x) => live && setTexts((t) => (t[b] ? t : { ...t, [b]: x })), () => {});
    return () => {
      live = false;
    };
  }, [books]);
  return texts;
}

function FactCard({ f, here, torah, inline }: { f: Fact; here?: boolean; torah?: TorahTexts; inline?: boolean }) {
  const { t, pick, locale } = useI18n();
  // глава и стих в скобках у «В Торе» (владелец, 17.12.2026: «подписать каждую гематрию, какая глава в скобочках — (Ноах 6:9)»)
  const place = useMemo(() => {
    const at = factVerse(f, torah?.[lessonBook(f.lesson)]);
    if (!at) return '';
    const p = PARSHIOT[at.parsha];
    const name = p.name[locale] ?? p.name.ru;
    return ` (${name} ${at.c}${locale === 'de' ? ',' : ':'}${at.v})`;
  }, [f, torah, locale]);
  const text = pick(f.lesson.texts).value;
  const who = teacherOf(f.lesson);
  const base = `#/${f.lesson.slug}`;
  const [card, setCard] = useState<'idle' | 'making' | 'saved'>('idle');
  // what the answer means — not just the number: the pair's explanation and «Чему это учит?» (owner, 01.11.2026)
  const meaning = factMeaning(f, text);
  const sides = f.kind === 'eq' ? sidesOf(f) : undefined;
  // подпись стороны: место — у «В Торе», а нет её — у «Бааль ґа-Турим объясняет»
  const sideLabel = (x: Side) =>
    (x.torah ? t('facts.inTorah') : t('facts.explains', { who: t(`teacher.${who}.short`) })) + (x.torah || !sides!.some((y) => y.torah) ? place : '');
  // the number stands just above — the line starts with what follows it: «480 − 40: столько лет…»
  const what = numberMeaning(f, text)
    ?.replace(new RegExp(`^${f.kind === 'eq' ? f.v : ''}\\s*(?:=|:|—)\\s*`), '')
    .replace(/^./, (c) => c.toLocaleUpperCase());
  const low = (x: string) => x.toLocaleLowerCase().replace(/[.!\s]+$/, '');
  // the number's meaning already says this sentence
  if (what && meaning.text && low(what).includes(low(meaning.text))) meaning.text = undefined;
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
                label: sideLabel(x),
                he: (x.atbash ? `${voc(x.atbash)} ← ${ATBASH} ← ` : '') + x.he.split(' + ').map(voc).join(' + '),
                gloss: x.atbash ? `${gloss(x.atbash)} → ${t('facts.atbash')} → ${gloss(x.he)}` : gloss(x.he),
                num: x.kolel ? `${x.sum} + ${x.kolel} (${t(x.kolel > 1 ? 'facts.kolelWords' : 'facts.kolel')}) = ${f.v}` : String(f.v),
              }),
            )
          : [
              { label: t('facts.inTorah') + place, he: voc(f.from), gloss: gloss(f.from) },
              { op: '↓', label: t(`facts.from.${f.take}`), he: voc(f.word), gloss: gloss(f.word) },
            ];
      // plain text; each run of Hebrew words isolated right-to-left (U+2067…U+2069), as <HebrewRuns> on the screen —
      // else the canvas reorders «ם, ש, ה — משה» together with the punctuation around it
      const plain = (h?: string) =>
        h &&
        displayNames(h.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()).replace(
          /[א-ת][א-ת\u0591-\u05C7׳״־]*(?:\s[א-ת][א-ת\u0591-\u05C7׳״־]*)*/g,
          (m) => `\u2067${m}\u2069`,
        );
      const moralLabel = meaning.moral ? (meaning.moralLabel ?? t('memo.learn')) : undefined;
      const blob = await renderFactCard({
        eyebrow: `${t('app.title')} · ${t('facts.title')}`,
        // «Бааль ґа-Турим · Бааль ґа-Турим: Берешит» — the teacher only when the title doesn't name him
        source: text.title.includes(t(`teacher.${who}.short`)) ? text.title : `${t(`teacher.${who}.short`)} · ${text.title}`,
        answer,
        title: meaning.title,
        text: plain(meaning.text && vocText(withoutCalc(meaning.text)!)),
        moralLabel,
        moral: plain(meaning.moral && vocText(meaning.moral)),
        why: t('facts.cardLesson'),
        site: SITE_HOST,
        tagline: t('facts.cardTagline'),
      });
      const said =
        f.kind === 'eq'
          ? `${sides!.map((x) => (x.atbash ? `${voc(x.atbash)} ← ${ATBASH} ← ` : '') + x.he.split(' + ').map(voc).join(' + ') + (x.kolel ? ` + ${x.kolel}` : '')).join(' = ')} = ${f.v}`
          : `${t(`facts.from.${f.take}`)} ${voc(f.from)} → ${voc(f.word)}`;
      const res = await shareOrSave(
        blob,
        `niflaot-${f.id}.png`,
        [place ? `${text.title}${place}` : undefined, said, meaning.title, moralLabel && `${moralLabel} ${plain(meaning.moral)}`, `${t('facts.shareText')} 👉 ${routeLink(`facts/${f.id}`, 'card', locale)}`]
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
      {/* the answer at once — a question card was unclear and dull (owner, 02.11.2026); since 08.12.2026 — the Hebrew equality
          with vowels, under it the same equality in the site's language, then the numbers; «Как посчитать?» letter by letter */}
      {f.kind === 'eq' ? (
        <EqLines
          sides={sides!}
          gloss={text.glossary}
          v={f.v}
          labels={sides!.map(sideLabel)}
          what={what}
        />
      ) : (
        <div className="fact-ans fact-sides">
          <div className="fact-side torah">
            <span className="fact-side-l">{t('facts.inTorah') + place}</span>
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
          <HebrewRuns text={vocText(withoutCalc(meaning.text)!)} />
        </p>
      )}
      {meaning.moral && (
        <p className="fact-moral">
          <b>{meaning.moralLabel ?? t('memo.learn')}</b> <HebrewRuns text={vocText(meaning.moral)} />
        </p>
      )}
      {sides && <Count sides={sides} v={f.kind === 'eq' ? f.v : 0} />}
      <div className="fact-foot">
        {!inline && <a href={why}>{t('facts.why')} →</a>}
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
/**
 * Одна карточка ленты внутри окна — для игр (владелец, 17.12.2026: «нажимаю «Почему так?», потом «назад» — игра начинается
 * заново»): игра остаётся на месте, а ссылки «Почему так?» на урок в карточке нет — она увела бы из игры.
 */
export function FactOne({ id }: { id: string }) {
  const f = useMemo(() => collectFacts(LESSONS).find((x) => x.id === id), [id]);
  const torah = useTorahTexts(useMemo(() => (f ? [f] : []), [f]));
  if (!f) return null;
  return (
    <div className="facts facts-one">
      <FactCard f={f} torah={torah} inline />
    </div>
  );
}

export function FactsPage({ at }: { at?: string }) {
  const { t } = useI18n();
  const lessons = useMemo(() => lessonsByNearness(), []);
  // the facts of the lessons nearest to today first (collectFacts itself keeps its order: «Гематрия дня» draws on it)
  const facts = useMemo(() => {
    const all = collectFacts(LESSONS);
    return lessons.flatMap((l) => all.filter((f) => f.lesson === l));
  }, [lessons]);
  const showCards = at === 'cards';
  const torah = useTorahTexts(facts);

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
                <FactCard key={f.id} f={f} here={f.id === at} torah={torah} />
              ))}
            </main>
          </>
        )}
      </div>
      <Colophon />
    </>
  );
}
