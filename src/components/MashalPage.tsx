import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { useI18n } from '../i18n';
import { TopBar } from './TopBar';
import { Colophon } from './Colophon';
import { AllGamesLink } from './GamesList';
import { localToday } from '../core/tanakh';
import { heNum } from '../core/rambam';
import { setOtherPage } from '../core/assistant';
import { feedback } from '../core/fx';
import { useHebrewOnlyOk } from '../core/hebrewOnly';
import { dayOn } from '../core/maamar';
import { MAAMARIM, maamarById, maamarLang, type Maamar, type MaamarDay } from '../maamarim';
import { PROFESSIONS, cleanProfession, shuffled, type MashalCard, type ProParable } from '../core/mashalRules';
import { askParable, loadMashalCard, mashalKey, saveProfession, useAiReady, useMashalDone, useProfession, type Profession } from '../core/mashal';
import './mashalPage.css';

type T = ReturnType<typeof useI18n>['t'];
type Step = 1 | 2 | 3 | 4 | 5;
const STEPS: Step[] = [1, 2, 3, 4, 5];

/** what a day is, in words: «Вступление», «Маамар Ребе Раяца, 5710», «Маамар Ребе, глава א» */
const dayKind = (d: MaamarDay, t: T) => (d.kind === 'rebbe' ? t('maamar.kind.rebbe', { n: d.letter ?? '' }) : t(d.kind === 'ryz' ? 'maamar.kind.ryz' : 'maamar.kind.intro'));
/** the maamar the game is played on, when the address names none: the latest one that has cards */
const withGame = (): Maamar => [...MAAMARIM].reverse().find((m) => m.mashal?.length) ?? MAAMARIM[MAAMARIM.length - 1];
const nameOf = (p: Profession, t: T) => ('id' in p ? t(`pm.pro.${p.id}`) : p.own);

/** The profession: six ready ones as tiles and — while the server says it composes parables — any other one, in a word or two. */
function ProPicker({ current, onPick }: { current: Profession | null; onPick: (p: Profession) => void }) {
  const { t } = useI18n();
  const ai = useAiReady();
  const [own, setOwn] = useState(current && 'own' in current ? current.own : '');
  const [bad, setBad] = useState(false);
  const send = (e: FormEvent) => {
    e.preventDefault();
    const x = cleanProfession(own);
    if (!x) return setBad(true);
    onPick({ own: x });
  };
  return (
    <div className="msh-pick">
      <div className="msh-tiles">
        {PROFESSIONS.map((id) => (
          <button key={id} type="button" className="msh-tile" aria-pressed={!!current && 'id' in current && current.id === id} onClick={() => onPick({ id })}>
            {t(`pm.pro.${id}`)}
          </button>
        ))}
      </div>
      {ai && (
        <details className="msh-other" open={!!current && 'own' in current}>
          <summary>
            {t('pm.pro.other')} <span aria-hidden="true">▾</span>
          </summary>
          <form className="msh-own" onSubmit={send} noValidate>
            <input
              type="text"
              value={own}
              onChange={(e) => (setOwn(e.target.value), setBad(false))}
              placeholder={t('pm.pro.otherPh')}
              maxLength={40}
              autoComplete="off"
              enterKeyHint="go"
              aria-label={t('pm.pro.other')}
              aria-invalid={bad}
            />
            <button type="submit" className="btn ghost">
              {t('pm.pro.otherGo')}
            </button>
          </form>
          {bad && (
            <p className="msh-err" role="alert">
              {t('pm.pro.otherBad')}
            </p>
          )}
          <p className="msh-note">{t('pm.pro.otherNote')}</p>
        </details>
      )}
    </div>
  );
}

/**
 * `#/mashal[/<маамар>[/<день>]]` — «Профессиональная притча»: игра к главе дня маамара (src/core/mashalRules.ts, mashal.ts).
 * Один шаг на экране: притча самой главы (короткая цитата и перевод) → та же мысль на языке профессии читателя → «соедините»
 * (что в вашей притче отвечает словам маамара) → вопрос «где притча кончается?» со словами главы → вывод и отметка.
 * Всё, что сказано о Торе, — из карточки дня (public/maamarim/<маамар>/mashal/<NN>.json); притча профессии — готовая или
 * составленная ИИ по этой карточке — только подбирает образы. Без дня — день общего плана (до начала — первый).
 * Игра идёт на переводе, поэтому уровень иврита её не закрывает; ссылки на саму главу видит тот, кому глава открыта.
 */
export function MashalPage({ id, day: asked }: { id?: string; day?: number }) {
  const { t, locale } = useI18n();
  const lang = maamarLang(locale);
  const m = maamarById(id) ?? withGame();
  const days = m.mashal ?? [];
  const total = m.days.length;
  const plan = dayOn(m, localToday());
  const day = Math.max(1, Math.min(total, asked ?? [...days].reverse().find((d) => d <= plan) ?? days[0] ?? 1));
  const meta = m.days[day - 1];
  const next = days.find((d) => d > day);
  const canRead = useHebrewOnlyOk();
  const profession = useProfession();
  const [done, mark] = useMashalDone();
  const [card, setCard] = useState<MashalCard | null | undefined>(undefined);
  const [step, setStep] = useState<Step>(1);
  const [far, setFar] = useState<Step>(1);
  const [picking, setPicking] = useState(false);
  const [matched, setMatched] = useState(0);
  const [miss, setMiss] = useState<number | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [ai, setAi] = useState<{ key: string; state: 'wait' | 'not' | 'busy' | 'off' | 'fail' } | { key: string; state: 'ok'; parable: ProParable } | null>(null);
  const box = useRef<HTMLElement>(null);
  const moved = useRef(false);

  useEffect(() => {
    let live = true;
    setCard(undefined);
    (days.includes(day) ? loadMashalCard(m.id, day) : Promise.resolve(null)).then((x) => live && setCard(x));
    return () => {
      live = false;
    };
  }, [m.id, day]); // eslint-disable-line react-hooks/exhaustive-deps

  // a profession of the reader's own: the server composes its parable from the day's card (while the first step is being read)
  const own = profession && 'own' in profession ? profession.own : null;
  const pairs = card?.pairs.length ?? 0;
  useEffect(() => {
    if (!own || !card || !pairs) return;
    let live = true;
    setAi({ key: own, state: 'wait' });
    askParable(m.id, day, own, card).then((r) => live && setAi(r.ok ? { key: own, state: 'ok', parable: r.parable } : { key: own, state: r.why }));
    return () => {
      live = false;
    };
  }, [own, card, pairs, m.id, day]);
  const aiState = own ? (ai?.key === own ? ai.state : 'wait') : null;
  const parable: ProParable | null = !card || !profession ? null : 'id' in profession ? (card.pro[profession.id] ?? null) : ai?.key === own && ai.state === 'ok' ? ai.parable : null;

  useEffect(() => {
    document.title = `${t('pm.title')} · ${m.title[lang]}, ${t('maamar.dayShort', { n: day })} · ${t('app.title')}`;
  }, [m, day, lang, t]);
  useEffect(() => {
    if (!card) return;
    setOtherPage({
      kind: 'hemshech',
      context: () =>
        `Page: the game «Профессиональная притча» (a parable from the reader's profession) for day ${day} of the maamar «${m.title.en}» — ${meta.title.en}. ` +
        `Everything said about the Torah here comes from the day's card, written from the chapter's own text; the professional parable only finds images for it.\n` +
        `The idea of the day: ${card.idea}\nThe chapter's own parable: ${card.mashal.tr} — ${card.mashal.text}\n` +
        card.pairs.map((p) => `· ${p.m} ↔ ${p.n}`).join('\n') +
        (parable ? `\nThe reader's parable (${profession ? nameOf(profession, t) : ''}): ${parable.text}` : '') +
        (picked !== null ? `\nWhere the parable ends: ${card.break.right} ${card.break.why}` : '\nThe question «where does the parable end?» is not answered yet — do not give its answer.') +
        `\nThe project's conclusion: ${card.life}`,
    });
    return () => setOtherPage(null);
  }, [card, parable, picked]); // eslint-disable-line react-hooks/exhaustive-deps

  // the answer to the question: the words of the chapter it stands on come into view
  useEffect(() => {
    if (picked === null || !moved.current) return;
    const el = box.current?.querySelector<HTMLElement>('.msh-why');
    if (!el) return;
    const b = el.getBoundingClientRect();
    if (b.top < 70 || b.bottom > innerHeight - 140) el.scrollIntoView({ block: b.height > innerHeight - 220 ? 'start' : 'center' });
  }, [picked]);

  // a new step: its heading comes to the top of the screen and takes the focus (not on opening the page)
  useEffect(() => {
    if (!moved.current) return;
    const el = box.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top;
    if (top < 0 || top > 110) el.scrollIntoView({ block: 'start' });
    el.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
  }, [step, picking]);

  const go = (s: Step) => {
    moved.current = true;
    setStep(s);
    setFar((x) => (s > x ? s : x));
    if (s === 5) mark(m.id, day);
  };
  const pick = (p: Profession) => {
    moved.current = true;
    saveProfession(p);
    setPicking(false);
    setMatched(0);
    setMiss(null);
    if (step > 2) setStep(2);
  };
  const change = () => {
    moved.current = true;
    setPicking(true);
  };

  const order = useMemo(() => shuffled(Array.from({ length: pairs }, (_, k) => k), `${m.id}:${day}:${parable?.pairs.join('|') ?? ''}`), [pairs, m.id, day, parable]);
  const options = useMemo(
    () => (card ? shuffled([{ text: card.break.right, ok: true }, ...card.break.wrong.map((text) => ({ text, ok: false }))], `${m.id}:${day}:${card.break.right}`) : []),
    [card, m.id, day],
  );
  const chapter = (part?: number) => `#/maamar/${m.id}/${day}${part ? `/${part}` : ''}`;
  /** where the words stand — «Маамар Ребе, глава ב · часть ה»; for a reader the chapter is open to — a link to that part */
  const where = (n: number) => {
    const text = (
      <>
        {dayKind(meta, t)} · {t('maamar.part')}{' '}
        <bdi className="he" lang="he">
          {heNum(n)}
        </bdi>
      </>
    );
    return canRead ? (
      <a className="msh-where" href={chapter(n)} title={t('pm.openChapter')}>
        {text} <span aria-hidden="true">→</span>
      </a>
    ) : (
      <span className="msh-where">{text}</span>
    );
  };
  const choosing = picking || !profession;
  const isDone = (n: number) => (done[mashalKey(m.id, n)] ?? 0) > 0;

  return (
    <>
      <TopBar title={t('pm.title')} />
      <div className="wrap msh">
        <header className="msh-head">
          <nav className="msh-nav no-print">
            <AllGamesLink />
            {canRead && (
              <a className="msh-back" href={chapter()}>
                {t('pm.back', { title: m.title[lang], n: day })}
              </a>
            )}
          </nav>
          <p className="msh-kicker">{t('pm.kicker')}</p>
          <h1>{t('pm.title')}</h1>
          <p className="msh-sub">
            {t('pm.dayOf', { n: day, m: total })} · <b>{dayKind(meta, t)}.</b> {meta.title[lang]}
            {isDone(day) && step !== 5 && <span className="msh-chip">✓ {t('pm.done')}</span>}
          </p>
          {locale !== 'ru' && <p className="msh-note">{t('pm.ruOnly')}</p>}
        </header>

        {card === undefined ? (
          <p className="msh-note" role="status">
            {t('pm.loading')}
          </p>
        ) : card === null ? (
          <section className="msh-card">
            <p className="msh-text">{t('pm.none')}</p>
            <div className="msh-act">
              {days.length > 0 && (
                <a className="btn" href={`#/mashal/${m.id}/${[...days].reverse().find((d) => d < day) ?? days[0]}`}>
                  {t('pm.noneGo', { n: [...days].reverse().find((d) => d < day) ?? days[0] })}
                </a>
              )}
              {canRead && (
                <a className="btn ghost" href={chapter()}>
                  {t('pm.read')}
                </a>
              )}
            </div>
          </section>
        ) : choosing ? (
          <section className="msh-card" ref={box} aria-labelledby="msh-h">
            <h2 id="msh-h" tabIndex={-1}>
              {t('pm.pro.h')}
            </h2>
            <p className="msh-lead">{t('pm.pro.p')}</p>
            <ProPicker current={profession} onPick={pick} />
          </section>
        ) : (
          <>
            <section className="msh-card" ref={box} aria-labelledby="msh-h">
            <ol className="msh-steps" aria-label={t('pm.steps')}>
              {STEPS.map((s) => (
                <li key={s}>
                  <button
                    type="button"
                    className={`msh-dot${s === step ? ' on' : s <= far ? ' was' : ''}`}
                    disabled={s > far}
                    aria-current={s === step ? 'step' : undefined}
                    aria-label={`${s}. ${t(`pm.step.${s}`)}`}
                    title={t(`pm.step.${s}`)}
                    onClick={() => go(s)}
                  >
                    <i aria-hidden="true">{s < step || (s <= far && s !== step) ? '✓' : s}</i>
                  </button>
                </li>
              ))}
            </ol>
              {step === 1 ? (
                <>
                  <h2 id="msh-h" tabIndex={-1}>
                    {t('pm.step.1')}
                  </h2>
                  <p className="msh-lead">{t('pm.s1.lead')}</p>
                  <figure className="msh-quote">
                    <blockquote className="he" lang="he" dir="rtl">
                      {card.mashal.he}
                    </blockquote>
                    <figcaption>
                      <span className="msh-tr" lang="ru" dir="ltr">
                        {card.mashal.tr}
                      </span>
                      {where(card.mashal.part)}
                    </figcaption>
                  </figure>
                  <p className="msh-text" lang="ru" dir="ltr">
                    {card.mashal.text}
                  </p>
                  <div className="msh-act">
                    <button type="button" className="btn" onClick={() => go(2)}>
                      {t('pm.go.yours')} →
                    </button>
                  </div>
                </>
              ) : step === 2 ? (
                <>
                  <h2 id="msh-h" tabIndex={-1}>
                    {t('pm.step.2')}
                  </h2>
                  <p className="msh-pro">
                    <b>{nameOf(profession, t)}</b>
                    <button type="button" className="msh-link" onClick={change}>
                      {t('pm.pro.change')}
                    </button>
                  </p>
                  {parable ? (
                    <>
                      <p className="msh-text msh-yours" lang="ru" dir="ltr">
                        {parable.text}
                      </p>
                      <p className="msh-note">{own ? t('pm.ai') : t('pm.ours')}</p>
                      <div className="msh-act">
                        <button type="button" className="btn" onClick={() => go(3)}>
                          {t('pm.go.match')} →
                        </button>
                      </div>
                    </>
                  ) : aiState === 'wait' ? (
                    <p className="msh-wait" role="status">
                      <span className="msh-spin" aria-hidden="true" /> {t('pm.ai.wait')}
                    </p>
                  ) : (
                    <>
                      <p className="msh-err" role="alert">
                        {t(aiState === 'not' ? 'pm.ai.not' : aiState === 'busy' ? 'pm.ai.busy' : aiState === 'off' ? 'pm.ai.off' : 'pm.ai.fail')}
                      </p>
                      <ProPicker current={aiState === 'not' ? profession : null} onPick={pick} />
                    </>
                  )}
                </>
              ) : step === 3 ? (
                <>
                  <h2 id="msh-h" tabIndex={-1}>
                    {t('pm.step.3')}
                  </h2>
                  {!parable ? (
                    <div className="msh-act">
                      <button type="button" className="btn" onClick={() => go(2)}>
                        {t('pm.step.2')} →
                      </button>
                    </div>
                  ) : matched < pairs ? (
                    <>
                      <div className="msh-n">
                        <small>
                          {t('pm.match.in')} · {t('pm.match.of', { n: matched + 1, m: pairs })}
                        </small>
                        <p lang="ru" dir="ltr">
                          {card.pairs[matched].n}
                        </p>
                      </div>
                      <p className="msh-ask">{t('pm.match.yours')}</p>
                      <div className="msh-opts">
                        {order
                          .filter((k) => k >= matched)
                          .map((k) => (
                            <button
                              key={k}
                              type="button"
                              className={`msh-opt${miss === k ? ' no' : ''}`}
                              lang="ru"
                              dir="ltr"
                              onClick={(e) => {
                                if (k === matched) {
                                  feedback(matched + 1 === pairs ? 'pair' : 'right', matched + 1, e.currentTarget);
                                  setMiss(null);
                                  setMatched(matched + 1);
                                } else {
                                  feedback('wrong', 0, e.currentTarget);
                                  setMiss(k);
                                }
                              }}
                            >
                              {miss === k && <span aria-hidden="true">✗ </span>}
                              {parable.pairs[k]}
                            </button>
                          ))}
                      </div>
                      <p className="msh-hint" role="status">
                        {miss !== null ? t('pm.match.no') : '\u00a0'}
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="msh-ok" role="status">
                        ✓ {t('pm.match.done')}
                      </p>
                      <ul className="msh-rows">
                        {card.pairs.map((p, k) => (
                          <li key={k} lang="ru" dir="ltr">
                            <b>{p.n}</b>
                            <span className="msh-row y">
                              <small>{t('pm.match.thYours')}</small> {parable.pairs[k]}
                            </span>
                            <span className="msh-row m">
                              <small>{t('pm.match.thMashal')}</small> {p.m}
                            </span>
                          </li>
                        ))}
                      </ul>
                      <div className="msh-act">
                        <button type="button" className="btn" onClick={() => go(4)}>
                          {t('pm.go.break')} →
                        </button>
                      </div>
                    </>
                  )}
                </>
              ) : step === 4 ? (
                <>
                  <h2 id="msh-h" tabIndex={-1}>
                    {t(card.break.kind === 'limit' ? 'pm.step.4' : 'pm.break.h.said')}
                  </h2>
                  <p className="msh-lead">{t(card.break.kind === 'limit' ? 'pm.break.lead.limit' : 'pm.break.lead.said')}</p>
                  <div className="msh-opts">
                    {options.map((o, k) => (
                      <button
                        key={k}
                        type="button"
                        className={`msh-opt${picked === null ? '' : o.ok ? ' yes' : k === picked ? ' no' : ' off'}`}
                        lang="ru"
                        dir="ltr"
                        aria-disabled={picked !== null}
                        onClick={(e) => {
                          if (picked !== null) return;
                          feedback(o.ok ? 'right' : 'wrong', 1, e.currentTarget);
                          setPicked(k);
                          moved.current = true;
                        }}
                      >
                        {picked !== null && o.ok && <span aria-hidden="true">✓ </span>}
                        {picked === k && !o.ok && <span aria-hidden="true">✗ </span>}
                        {o.text}
                      </button>
                    ))}
                  </div>
                  {picked !== null && (
                    <>
                      <div className="msh-why" role="status">
                        <p lang="ru" dir="ltr">
                          <b>{t(options[picked].ok ? 'pm.break.right' : 'pm.break.wrong')}</b> {card.break.why}
                        </p>
                        <p className="msh-src">{t('pm.break.src')}</p>
                        <blockquote className="he" lang="he" dir="rtl">
                          {card.break.he}
                        </blockquote>
                        {where(card.break.part)}
                      </div>
                      <div className="msh-act">
                        <button type="button" className="btn" onClick={() => go(5)}>
                          {t('pm.go.life')} →
                        </button>
                      </div>
                    </>
                  )}
                </>
              ) : (
                <>
                  <h2 id="msh-h" tabIndex={-1}>
                    {t('pm.step.5')}
                  </h2>
                  <p className="msh-idea" lang="ru" dir="ltr">
                    {card.idea}
                  </p>
                  <p className="msh-text" lang="ru" dir="ltr">
                    {card.life}
                  </p>
                  <p className="msh-note">{t('pm.life.note')}</p>
                  <p className="msh-ok" role="status">
                    ✓ {t('pm.done')}
                  </p>
                  <div className="msh-alt">
                    {next && canRead && (
                      <a className="msh-more" href={chapter()}>
                        {t('pm.read')}
                      </a>
                    )}
                    <button type="button" className="msh-link" onClick={change}>
                      {t('pm.again')}
                    </button>
                  </div>
                  {(next || canRead) && (
                    <div className="msh-act">
                      {next ? (
                        <a className="btn" href={`#/mashal/${m.id}/${next}`}>
                          {t('pm.nextDay', { n: next })} →
                        </a>
                      ) : (
                        <a className="btn" href={chapter()}>
                          {t('pm.read')}
                        </a>
                      )}
                    </div>
                  )}
                </>
              )}
            </section>
            <p className="msh-credit">{t(meta.kind === 'rebbe' ? 'pm.credit.rebbe' : meta.kind === 'ryz' ? 'pm.credit.ryz' : 'pm.credit.intro')}</p>
          </>
        )}

        {days.length > 1 && (
          <details className="msh-days">
            <summary>
              {t('pm.days')} <span aria-hidden="true">▾</span>
            </summary>
            <ol>
              {days.map((n) => (
                <li key={n}>
                  <a href={`#/mashal/${m.id}/${n}`} aria-current={n === day ? 'page' : undefined}>
                    <span className="msh-dn">{isDone(n) ? '✓' : n}</span>
                    <span className="msh-dt">
                      <b>{m.days[n - 1].title[lang]}</b>
                      <small>{dayKind(m.days[n - 1], t)}</small>
                    </span>
                  </a>
                </li>
              ))}
            </ol>
          </details>
        )}
      </div>
      <Colophon review={!!card && !choosing && step === 5} />
    </>
  );
}
