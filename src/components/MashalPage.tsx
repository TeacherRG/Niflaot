import { useEffect, useState } from 'react';
import { useI18n } from '../i18n';
import { TopBar } from './TopBar';
import { Colophon } from './Colophon';
import { AllGamesLink } from './GamesList';
import { MashalQuest } from './MashalQuest';
import { heNum } from '../core/rambam';
import { setOtherPage } from '../core/assistant';
import { useHebrewOnlyOk } from '../core/hebrewOnly';
import { maamarLang, maamarTr, mashalIn, mashalLang, type MaamarDay } from '../maamarim';
import type { MashalCard } from '../core/mashalRules';
import { useGameDay, gameMaamar, loadMashalCard, mashalKey, saveProfession, useMashalDone } from '../core/mashal';
import { loadQuest, readQuestRun, saveQuestRun, type QuestDay, type QuestStage } from '../core/mashalQuest';
import './mashalPage.css';

type T = ReturnType<typeof useI18n>['t'];
/** what a day is, in words: «Вступление», «Маамар Ребе Раяца, 5710», «Маамар Ребе, глава א» */
const dayKind = (d: MaamarDay, t: T) => (d.kind === 'rebbe' ? t('maamar.kind.rebbe', { n: d.letter ?? '' }) : t(d.kind === 'ryz' ? 'maamar.kind.ryz' : 'maamar.kind.intro'));

/**
 * `#/mashal[/<маамар>[/<день>]]` — «Профессиональная притча»: квест к главе дня маамара (MashalQuest.tsx, с 26.12.2026;
 * до него — пять шагов с историей для чтения). Всё, что сказано о Торе, — из карточки дня (…/mashal/<NN>.json), истории
 * шести профессий — …/quest/<NN>.json. Без дня — день общего плана (до начала — первый). Игра идёт на переводе, поэтому
 * уровень иврита её не закрывает; ссылки на саму главу видит тот, кому глава открыта.
 */
export function MashalPage({ id, day: asked }: { id?: string; day?: number }) {
  const { t, locale } = useI18n();
  const lang = maamarLang(locale);
  const m = gameMaamar(id);
  const days = m.mashal ?? [];
  const total = m.days.length;
  const day = useGameDay(m, asked);
  const meta = m.days[day - 1];
  const next = days.find((d) => d > day);
  const heOk = useHebrewOnlyOk();
  const canRead = heOk || !!maamarTr(m, locale);
  const [done, mark] = useMashalDone();
  const key = mashalKey(m.id, day);
  // тексты игры: сменился язык сайта — грузятся заново, начатая игра продолжается с того же места
  const text = mashalLang(locale);
  const load = `${key}:${text}`;
  const [data, setData] = useState<{ key: string; card: MashalCard; quest: QuestDay } | { key: string; card: null } | null>(null);
  const [stage, setStage] = useState<QuestStage | 'start'>('start');
  const now = data?.key === load ? data : null;
  const playing = !!now?.card && stage !== 'start' && stage !== 'end';

  useEffect(() => {
    let live = true;
    setStage('start');
    (days.includes(day) ? Promise.all([loadMashalCard(m.id, day, text), loadQuest(m.id, day, text)]) : Promise.resolve([null, null] as const)).then(
      ([card, quest]) => live && setData(card && quest ? { key: load, card, quest } : { key: load, card: null }),
    );
    return () => {
      live = false;
    };
  }, [load]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    document.title = `${t('pm.title')} · ${m.title[lang]}, ${t('maamar.dayShort', { n: day })} · ${t('app.title')}`;
  }, [m, day, lang, t]);
  useEffect(() => {
    const card = now?.card;
    if (!card) return;
    setOtherPage({
      kind: 'hemshech',
      context: () =>
        `Page: the quest «Профессиональная притча» for day ${day} of the maamar «${m.title.en}» — ${meta.title.en}. The reader decides in a story from his own work; ` +
        `then finds in the chapter what the story was an image of. The story is the project's, not the maamar's.\n` +
        `The idea of the day: ${card.idea}\nThe chapter's own parable: ${card.mashal.tr} — ${card.mashal.text}\n` +
        card.pairs.map((p) => `· ${p.m} ↔ ${p.n}`).join('\n') +
        (stage === 'end' ? `\nThe question of the day: ${card.break.right} ${card.break.why}` : '\nThe quest is not finished yet — do not give its answers.') +
        `\nThe project's conclusion: ${card.life}`,
    });
    return () => setOtherPage(null);
  }, [now, stage]); // eslint-disable-line react-hooks/exhaustive-deps

  const chapter = (part?: number) => `#/maamar/${m.id}/${day}${part ? `/${part}` : ''}`;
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
      text
    );
  };
  const isDone = (n: number) => (done[mashalKey(m.id, n)] ?? 0) > 0;
  const paper = (
    <a className="msh-more-link" href={`#/mashal/print/${m.id}/${day}`}>
      {t('pm.print.go')}
    </a>
  );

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
          {!playing && <p className="msh-kicker">{t('pm.kicker')}</p>}
          <h1 className={playing ? 'sr-only' : undefined}>{t('pm.title')}</h1>
          <p className="msh-sub">
            {t('pm.dayOf', { n: day, m: total })} · <b>{dayKind(meta, t)}.</b> {meta.title[lang]}
            {isDone(day) && stage !== 'end' && <span className="msh-chip">✓ {t('pm.done')}</span>}
          </p>
          {!mashalIn(locale) && <p className="msh-note">{t('pm.ruOnly')}</p>}
        </header>

        {!now ? (
          <p className="msh-note" role="status">
            {t('pm.loading')}
          </p>
        ) : now.card === null ? (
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
        ) : (
          <>
            <MashalQuest
              key={load}
              card={now.card}
              quest={now.quest}
              total={total}
              done={days.filter(isDone)}
              where={where}
              saved={readQuestRun(key, now.card.pairs.length)}
              onRun={(r) => {
                saveQuestRun({ k: key, ...r });
                saveProfession({ id: r.pro });
              }}
              onDone={() => mark(m.id, day)}
              onStage={setStage}
              links={
                <>
                  <div className="msh-act">
                    {next ? (
                      <a className="btn" href={`#/mashal/${m.id}/${next}`}>
                        {t('pm.nextDay', { n: next })}
                        {'\u00a0→'}
                      </a>
                    ) : canRead ? (
                      <a className="btn" href={chapter()}>
                        {t('pm.read')}
                      </a>
                    ) : null}
                  </div>
                  <div className="msh-alt">
                    {next && canRead && (
                      <a className="msh-more-link" href={chapter()}>
                        {t('pm.read')}
                      </a>
                    )}
                    {paper}
                  </div>
                </>
              }
            />
            {stage === 'start' && <div className="msh-alt start">{paper}</div>}
            {stage !== 'start' && <p className="msh-credit">{t(meta.kind === 'rebbe' ? 'pm.credit.rebbe' : meta.kind === 'ryz' ? 'pm.credit.ryz' : 'pm.credit.intro')}</p>}
          </>
        )}

        {days.length > 1 && !playing && (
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
      <Colophon review={stage === 'end'} />
    </>
  );
}
