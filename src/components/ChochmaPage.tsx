import { useEffect, useMemo, useState } from 'react';
import { useI18n } from '../i18n';
import { TopBar } from './TopBar';
import { Colophon } from './Colophon';
import { AddCourse } from './AddCourse';
import { useMode } from '../core/mode';
import { markStudied, todayIso } from '../core/habit';
import { earn } from '../core/coins';
import { celebrate, feedback } from '../core/fx';
import { setOtherPage } from '../core/assistant';
import {
  CH_KEY,
  MAX_LEVEL,
  PER_BLOCK,
  SKILL,
  TASKS,
  VALUE,
  ashreiRight,
  dayDone,
  daysTrained,
  emptyStore,
  finishBlock,
  levelOf,
  levelSum,
  maxLevelOf,
  TIERS,
  tierProgress,
  UP,
  DOWN,
  makeItem,
  normStore,
  relationOf,
  type AnalogyItem,
  type AshreiItem,
  type Cell,
  type ChStore,
  type Item,
  type Lang,
  type MatrixItem,
  type Task,
} from '../core/chochma';
import { COURSE_GAMES, CG_KEY, gameOfDay, gamesPlayed, notePractice, practiceDays, readPractice, type Practice } from '../core/chochmaGames';
import { useGames } from './GamesList';
import './chochmaPage.css';

type T = ReturnType<typeof useI18n>['t'];

function readStore(): ChStore {
  try {
    return normStore(JSON.parse(localStorage.getItem(CH_KEY) ?? 'null'));
  } catch {
    return emptyStore();
  }
}
function writeStore(s: ChStore) {
  try {
    localStorage.setItem(CH_KEY, JSON.stringify(s));
  } catch {}
}

const ICON: Record<Task, string> = { matrix: '▦', ashrei: '↺', analogy: '⇄' };

/**
 * `#/chochma[/<задание>]` — «Хохма плиа · חָכְמָה פְּלִיאָה», курс Академии: тренировка мышления на материале Торы
 * (src/core/chochma.ts): «Матрицы мудрецов», «Ашрей наоборот», «Аналогии»; уровень каждого подстраивается сам.
 */
export function ChochmaPage({ view }: { view?: string }) {
  const { t } = useI18n();
  const adults = useMode() === 'adults';
  const [store, setStore] = useState(readStore);
  const [practice, setPractice] = useState(readPractice);
  // игры, уже сыгранные сегодня (их плитки знают это и без markStudied на странице игры) — тоже практика курса
  const games = useGames();
  const playedNow = games.filter((g) => g.done && COURSE_GAMES.some((c) => c.href === g.href)).map((g) => g.href).join();
  useEffect(() => {
    let p = readPractice();
    const day = todayIso();
    for (const href of playedNow ? playedNow.split(',') : []) {
      const g = COURSE_GAMES.find((c) => c.href === href)!;
      p = notePractice(g.id, day, p) ?? p;
    }
    try {
      localStorage.setItem(CG_KEY, JSON.stringify(p));
    } catch {}
    setPractice(p);
  }, [playedNow]);
  const [run, setRun] = useState<{ task: Task; daily: boolean } | null>(() =>
    view && (TASKS as string[]).includes(view) ? { task: view as Task, daily: false } : null,
  );
  useEffect(() => {
    const on = (e: StorageEvent) => {
      if (e.key === CH_KEY) setStore(readStore());
      if (e.key === CG_KEY) setPractice(readPractice());
    };
    window.addEventListener('storage', on);
    return () => window.removeEventListener('storage', on);
  }, []);
  useEffect(() => {
    document.title = `${t('hp.title')} · ${t('app.title')}`;
  }, [t]);
  useEffect(() => {
    setOtherPage({
      kind: 'academy',
      context: () =>
        `Course «Chochmah Pli'ah» (an Academy course: thinking training on Torah material — wisdom matrices of Hebrew letters and gematria, Ashrei backwards (working memory), analogies). Levels: ${TASKS.map((x) => `${x} ${levelOf(store, x)}/${MAX_LEVEL}`).join(', ')}. Course games played (practice): ${[...gamesPlayed(practice)].join(', ') || 'none'}. Help with hints; do not give the answer.`,
    });
    return () => setOtherPage(null);
  }, [store, practice]);

  const today = todayIso();
  const done = (x: Task) => !!store.d[today]?.[x];
  const nextDaily = TASKS.find((x) => !done(x)) ?? null;

  const finish = (task: Task, right: number, total: number, daily: boolean) => {
    const r = finishBlock(readStore(), task, right, total, today);
    writeStore(r.store);
    setStore(r.store);
    markStudied();
    if (dayDone(r.store, today) && earn('answer', `hp:${today}`)) celebrate('big', adults);
    else if (right === total) celebrate('big', adults);
    else if (right / total >= 0.6) celebrate('small', adults);
    return { ...r, next: daily ? (TASKS.find((x) => !r.store.d[today]?.[x]) ?? null) : null };
  };

  return (
    <>
      <TopBar title={t('hp.title')} />
      <div className="wrap hp">
        {run ? (
          <Session
            key={`${run.task}-${run.daily}`}
            task={run.task}
            level={levelOf(store, run.task)}
            onFinish={(r, n) => finish(run.task, r, n, run.daily)}
            onNext={(task) => setRun(task ? { task, daily: true } : null)}
            onClose={() => setRun(null)}
          />
        ) : (
          <Home store={store} practice={practice} today={today} nextDaily={nextDaily} onRun={(task, daily) => setRun({ task, daily })} />
        )}
      </div>
      <Colophon />
    </>
  );
}

const TIER_HE = ['רֵאשִׁית חָכְמָה', 'דֶּרֶךְ חָכְמָה', 'חָכְמָה פְּלִיאָה'];

function Home({
  store,
  practice,
  today,
  nextDaily,
  onRun,
}: {
  store: ChStore;
  practice: Practice;
  today: string;
  nextDaily: Task | null;
  onRun: (t: Task, daily: boolean) => void;
}) {
  const { t } = useI18n();
  const all = dayDone(store, today);
  const game = gameOfDay(today);
  const playedToday = practice[today] ?? [];
  const played = gamesPlayed(practice);
  const dayOf = (id: string) => Object.values(practice).filter((x) => x.includes(id)).length;
  const tiers = TIERS.map((x) => ({ x, p: tierProgress(store, practice, x) }));
  const next = tiers.find((x) => !x.p.earned);
  return (
    <>
      <header className="hp-head">
        <p className="tk-kicker">🎓 {t('hp.kicker')}</p>
        <h1>
          {t('hp.title')}{' '}
          <span className="he" lang="he">
            חָכְמָה פְּלִיאָה
          </span>
        </h1>
        <p className="hp-motto">
          <span className="he" lang="he">
            פְּלִיאָה דַעַת מִמֶּנִּי
          </span>{' '}
          <span className="hp-motto-tr">
            {t('hp.motto')} <small>({t('hp.mottoRef')})</small>
          </span>
        </p>
        <p className="hp-lead">{t('hp.lead')}</p>
        <AddCourse course="chochma" />
      </header>

      <section className={`hp-daily${all ? ' done' : ''}`}>
        <h2>{all ? `✓ ${t('hp.dailyDone')}` : t('hp.daily')}</h2>
        <p>{all ? t('hp.dailyDoneP') : t('hp.dailyP', { n: PER_BLOCK })}</p>
        <ol className="hp-daily-steps">
          {TASKS.map((x) => (
            <li key={x} className={store.d[today]?.[x] ? 'on' : ''}>
              <span aria-hidden="true">{store.d[today]?.[x] ? '✓' : ICON[x]}</span> {t(`hp.task.${x}`)}
            </li>
          ))}
          <li className={`hp-daily-game${playedToday.includes(game.id) ? ' on' : ''}`}>
            <a href={game.href}>
              <span aria-hidden="true">{playedToday.includes(game.id) ? '✓' : game.icon}</span> {t('hp.gameOfDay', { name: t(game.name) })}
            </a>
          </li>
        </ol>
        {nextDaily && (
          <button type="button" className="hp-btn" onClick={() => onRun(nextDaily, true)}>
            {TASKS.some((x) => store.d[today]?.[x]) ? t('hp.continue') : t('hp.start')} →
          </button>
        )}
      </section>

      <h2 className="hp-h2">{t('hp.tasks')}</h2>
      <div className="hp-tasks">
        {TASKS.map((x) => {
          const lv = levelOf(store, x);
          const games = COURSE_GAMES.filter((g) => g.skill === SKILL[x]);
          return (
            <article key={x} className={`hp-task hp-t-${x}`}>
              <p className="hp-task-skill">
                <span aria-hidden="true">{ICON[x]}</span> {t(`hp.skill.${SKILL[x]}`)}
              </p>
              <h3>{t(`hp.task.${x}`)}</h3>
              <p className="hp-task-p">{t(`hp.task.${x}.p`)}</p>
              <p className="hp-level">
                {t('hp.level', { n: lv, max: MAX_LEVEL })}
                {maxLevelOf(store, x) > lv ? <small> · {t('hp.best', { n: maxLevelOf(store, x) })}</small> : null}
                <span className="hp-bar" aria-hidden="true">
                  <span style={{ width: `${(lv / MAX_LEVEL) * 100}%` }} />
                </span>
              </p>
              <button type="button" className="hp-btn ghost" onClick={() => onRun(x, false)}>
                {t('hp.train')}
              </button>
              <div className="hp-games">
                <p className="hp-games-h">{t('hp.practiceH')}</p>
                <ul>
                  {games.map((g) => (
                    <li key={g.id}>
                      <a href={g.href} className={playedToday.includes(g.id) ? 'on' : ''}>
                        <span aria-hidden="true">{playedToday.includes(g.id) ? '✓' : g.icon}</span>
                        <span>{t(g.name)}</span>
                        <small>{dayOf(g.id) ? t('hp.gameDays', { n: dayOf(g.id) }) : t('hp.gameNew')}</small>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          );
        })}
      </div>

      <section className="hp-cert" id="hp-cert">
        <h2 className="hp-h2">{t('hp.certH')}</h2>
        <p className="hp-cert-p">{t('hp.certP')}</p>
        <ol className="hp-tiers">
          {tiers.map(({ x, p }) => (
            <li key={x.n} className={`hp-tier${p.earned ? ' earned' : ''}${next?.x.n === x.n ? ' now' : ''}`}>
              <div className="hp-tier-top">
                <span className="hp-tier-n" aria-hidden="true">
                  {p.earned ? '🎓' : x.n}
                </span>
                <div>
                  <h3>
                    {t(`hp.tier${x.n}`)}{' '}
                    <span className="he" lang="he">
                      {TIER_HE[x.n - 1]}
                    </span>
                  </h3>
                  <span className="hp-bar" aria-hidden="true">
                    <span style={{ width: `${Math.round(p.share * 100)}%` }} />
                  </span>
                </div>
              </div>
              <ul className="hp-need">
                {p.parts.map((q, i) => (
                  <li key={i} className={q.have >= q.need ? 'ok' : ''}>
                    <span aria-hidden="true">{q.have >= q.need ? '✓' : '○'}</span>{' '}
                    {q.k === 'level'
                      ? t('hp.need.level', { name: t(`hp.task.${q.task!}`), n: q.need, have: Math.min(q.have, q.need) })
                      : t(`hp.need.${q.k}`, { n: q.need, have: Math.min(q.have, q.need) })}
                  </li>
                ))}
              </ul>
              <p className="hp-tier-act">
                <a className={`hp-btn${p.earned ? '' : ' ghost'}`} href={`#/academy/hp-${x.n}${p.earned ? '' : '?sample'}`}>
                  {p.earned ? t('hp.certOpen') : t('academy.sample')}
                </a>
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section className="hp-profile">
        <h2>{t('hp.profile')}</h2>
        <ul className="hp-stats">
          <li>
            <b>{daysTrained(store)}</b>
            <span>{t('hp.stat.days')}</span>
          </li>
          <li>
            <b>{practiceDays(practice)}</b>
            <span>{t('hp.stat.play')}</span>
          </li>
          <li>
            <b>
              {played.size}
              <small>/{COURSE_GAMES.length}</small>
            </b>
            <span>{t('hp.stat.games')}</span>
          </li>
          <li>
            <b>
              {levelSum(store)}
              <small>/{TASKS.length * MAX_LEVEL}</small>
            </b>
            <span>{t('hp.stat.levels')}</span>
          </li>
        </ul>
      </section>

      <section className="hp-about">
        <h2 className="hp-h2">{t('hp.aboutH')}</h2>
        <h3>{t('hp.about.whatH')}</h3>
        <p>{t('hp.about.what')}</p>
        <h3>{t('hp.about.skillsH')}</h3>
        <ul>
          {TASKS.map((x) => (
            <li key={x}>
              <b>{t(`hp.skill.${SKILL[x]}`)}</b> — {t(`hp.about.skill.${SKILL[x]}`)}
            </li>
          ))}
        </ul>
        <h3>{t('hp.about.dayH')}</h3>
        <p>{t('hp.about.day', { n: PER_BLOCK })}</p>
        <h3>{t('hp.about.levelsH')}</h3>
        <p>{t('hp.about.levels', { up: Math.round(UP * 100), down: Math.round(DOWN * 100), max: MAX_LEVEL })}</p>
        <h3>{t('hp.about.gamesH')}</h3>
        <p>{t('hp.about.games')}</p>
        <h3>{t('hp.about.certH')}</h3>
        <p>
          {t('hp.about.cert', {
            l1: TIERS[0].level,
            d1: TIERS[0].days,
            g1: TIERS[0].games,
            p1: TIERS[0].play,
            l2: TIERS[1].level,
            d2: TIERS[1].days,
            g2: TIERS[1].games,
            p2: TIERS[1].play,
            l3: TIERS[2].level,
            d3: TIERS[2].days,
            p3: TIERS[2].play,
          })}
        </p>
        <h3>{t('hp.about.whoH')}</h3>
        <p>{t('hp.about.who')}</p>
        <p className="hp-honest">{t('hp.honest')}</p>
      </section>
    </>
  );
}

type Result = { right: boolean } | null;

function Session({
  task,
  level,
  onFinish,
  onNext,
  onClose,
}: {
  task: Task;
  level: number;
  onFinish: (right: number, total: number) => { from: number; to: number; next: Task | null };
  onNext: (t: Task | null) => void;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const adults = useMode() === 'adults';
  const seed = useMemo(() => Math.floor(Math.random() * 1e9), []);
  const [k, setK] = useState(0);
  const [right, setRight] = useState(0);
  const [streak, setStreak] = useState(0);
  const [res, setRes] = useState<Result>(null);
  const [end, setEnd] = useState<{ from: number; to: number; next: Task | null } | null>(null);
  const item = useMemo(() => makeItem(task, level, seed + k), [task, level, seed, k]);

  const answer = (ok: boolean) => {
    if (res) return;
    setRes({ right: ok });
    if (ok) setRight((n) => n + 1);
    const s = ok ? streak + 1 : 0;
    setStreak(s);
    feedback(ok ? (s && s % 5 === 0 ? 'combo' : 'right') : 'wrong', s);
  };
  const next = () => {
    if (k + 1 >= PER_BLOCK) {
      setEnd(onFinish(right, PER_BLOCK));
      feedback('finish');
      return;
    }
    setK(k + 1);
    setRes(null);
  };

  if (end)
    return (
      <section className="hp-end">
        <h2>{t('hp.endH', { n: right, total: PER_BLOCK })}</h2>
        <p className="hp-end-lv">
          {end.to > end.from ? t('hp.up', { n: end.to }) : end.to < end.from ? t('hp.down', { n: end.to }) : t('hp.same', { n: end.to })}
        </p>
        <div className="hp-end-btns">
          {end.next ? (
            <button type="button" className="hp-btn" onClick={() => onNext(end.next)}>
              {t('hp.nextTask', { name: t(`hp.task.${end.next}`) })} →
            </button>
          ) : null}
          <button type="button" className={`hp-btn${end.next ? ' ghost' : ''}`} onClick={onClose}>
            {t('hp.toCourse')}
          </button>
        </div>
        {!adults && right === PER_BLOCK ? <p className="hp-end-p">{t('hp.perfect')}</p> : null}
      </section>
    );

  return (
    <section className="hp-run">
      <div className="hp-run-top">
        <button type="button" className="hp-x" onClick={onClose} aria-label={t('hp.close')}>
          ✕
        </button>
        <span className="hp-run-name">
          {t(`hp.task.${task}`)} · {t('hp.level', { n: level, max: MAX_LEVEL })}
        </span>
        <span className="hp-dots" aria-label={t('hp.of', { n: k + 1, total: PER_BLOCK })}>
          {Array.from({ length: PER_BLOCK }, (_, i) => (
            <span key={i} className={i < k ? 'd' : i === k ? 'c' : ''} />
          ))}
        </span>
      </div>
      {item.kind === 'matrix' ? (
        <Matrix item={item} res={res} onAnswer={answer} />
      ) : item.kind === 'ashrei' ? (
        <Ashrei key={k} item={item} res={res} onAnswer={answer} />
      ) : (
        <Analogy item={item} res={res} onAnswer={answer} />
      )}
      {res && (
        <div className={`hp-res ${res.right ? 'ok' : 'bad'}`}>
          <p className="hp-res-h">{res.right ? t('hp.right') : t('hp.wrong')}</p>
          <Explain item={item} t={t} />
          <button type="button" className="hp-btn" onClick={next} autoFocus>
            {k + 1 >= PER_BLOCK ? t('hp.finish') : t('hp.next')} →
          </button>
        </div>
      )}
    </section>
  );
}

function CellView({ c }: { c: Cell }) {
  return (
    <span className={`hp-cell-l n${c.n}`} lang="he">
      {c.l.repeat(c.n)}
    </span>
  );
}

function Matrix({ item, res, onAnswer }: { item: MatrixItem; res: Result; onAnswer: (ok: boolean) => void }) {
  const { t } = useI18n();
  const [chose, setChose] = useState<number | null>(null);
  return (
    <>
      <p className="hp-q">{t('hp.q.matrix')}</p>
      <div className="hp-grid" dir="rtl">
        {item.cells.map((c, i) => (
          <div key={i} className={`hp-cell${i === 8 ? ' miss' : ''}${i === 8 && res ? ' shown' : ''}`}>
            {i === 8 && !res ? <span className="hp-qm">?</span> : <CellView c={c} />}
          </div>
        ))}
      </div>
      <div className="hp-opts six" dir="rtl">
        {item.options.map((c, i) => (
          <button
            key={i}
            type="button"
            disabled={!!res}
            className={`hp-opt${res && i === item.answer ? ' ok' : ''}${res && i === chose && i !== item.answer ? ' bad' : ''}`}
            onClick={() => {
              setChose(i);
              onAnswer(i === item.answer);
            }}
          >
            <CellView c={c} />
          </button>
        ))}
      </div>
    </>
  );
}

function Ashrei({ item, res, onAnswer }: { item: AshreiItem; res: Result; onAnswer: (ok: boolean) => void }) {
  const { t } = useI18n();
  const [phase, setPhase] = useState<'ready' | 'show' | 'tap'>('ready');
  const [shown, setShown] = useState(0);
  const [said, setSaid] = useState<number[]>([]);
  const tiles = useMemo(() => {
    const idx = item.words.map((_, i) => i);
    for (let i = idx.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [idx[i], idx[j]] = [idx[j], idx[i]];
    }
    return idx;
  }, [item]);
  useEffect(() => {
    if (phase !== 'show') return;
    if (shown >= item.words.length) {
      const id = setTimeout(() => setPhase('tap'), 350);
      return () => clearTimeout(id);
    }
    const id = setTimeout(() => setShown((n) => n + 1), item.ms);
    return () => clearTimeout(id);
  }, [phase, shown, item]);
  const tap = (i: number) => {
    if (res || said.includes(i)) return;
    const s = [...said, i];
    setSaid(s);
    if (s.length === item.words.length) onAnswer(ashreiRight(item, s.map((x) => item.words[x])));
  };
  return (
    <>
      <p className="hp-q">{t('hp.q.ashrei', { n: item.words.length })}</p>
      {phase === 'ready' ? (
        <div className="hp-ash-ready">
          <p>{t('hp.ash.ready', { n: item.words.length })}</p>
          <button type="button" className="hp-btn" onClick={() => setPhase('show')} autoFocus>
            {t('hp.ash.go')}
          </button>
        </div>
      ) : phase === 'show' ? (
        <div className="hp-ash-show" aria-live="polite">
          {shown < item.words.length ? (
            <span key={shown} className="hp-ash-word he" lang="he">
              {item.words[shown]}
            </span>
          ) : null}
          <span className="hp-ash-count">
            {Math.min(shown + 1, item.words.length)} / {item.words.length}
          </span>
        </div>
      ) : (
        <>
          <p className="hp-ash-hint">{t('hp.ash.tap')}</p>
          <ol className="hp-ash-said" dir="rtl">
            {item.words.map((_, k) => (
              <li key={k} className={said[k] !== undefined ? 'on' : ''}>
                <span className="he" lang="he">
                  {said[k] !== undefined ? item.words[said[k]] : '·'}
                </span>
              </li>
            ))}
          </ol>
          <div className="hp-ash-tiles" dir="rtl">
            {tiles.map((i) => (
              <button key={i} type="button" className="hp-tile he" lang="he" disabled={!!res || said.includes(i)} onClick={() => tap(i)}>
                {item.words[i]}
              </button>
            ))}
          </div>
          {!res && said.length > 0 && (
            <button type="button" className="hp-undo" onClick={() => setSaid(said.slice(0, -1))}>
              ↶ {t('hp.ash.undo')}
            </button>
          )}
        </>
      )}
    </>
  );
}

function Analogy({ item, res, onAnswer }: { item: AnalogyItem; res: Result; onAnswer: (ok: boolean) => void }) {
  const { t, locale } = useI18n();
  const lang = locale as Lang;
  const [chose, setChose] = useState<number | null>(null);
  const term = (x: AnalogyItem['a']) => (
    <span className="hp-term">
      <span className="he" lang="he">
        {x.he}
      </span>
      <small>{x[lang]}</small>
    </span>
  );
  return (
    <>
      <p className="hp-q">{t('hp.q.analogy')}</p>
      <div className="hp-an">
        <div className="hp-an-pair">
          {term(item.a)}
          <span className="hp-an-arrow" aria-hidden="true">
            →
          </span>
          {term(item.b)}
        </div>
        <p className="hp-an-as">{t('hp.an.as')}</p>
        <div className="hp-an-pair">
          {term(item.c)}
          <span className="hp-an-arrow" aria-hidden="true">
            →
          </span>
          {res ? term(item.options[item.answer]) : <span className="hp-term hp-qm">?</span>}
        </div>
      </div>
      <div className="hp-opts">
        {item.options.map((x, i) => (
          <button
            key={x.id}
            type="button"
            disabled={!!res}
            className={`hp-opt wide${res && i === item.answer ? ' ok' : ''}${res && i === chose && i !== item.answer ? ' bad' : ''}`}
            onClick={() => {
              setChose(i);
              onAnswer(i === item.answer);
            }}
          >
            {term(x)}
          </button>
        ))}
      </div>
    </>
  );
}

function Explain({ item, t }: { item: Item; t: T }) {
  const { locale } = useI18n();
  const lang = locale as Lang;
  if (item.kind === 'matrix') {
    const row = item.cells.slice(6);
    const v = row.map((c) => VALUE[c.l]);
    const sum = `${v[0]} ${item.rule === 'sum' ? '+' : '−'} ${v[1]} = ${v[2]}`;
    return (
      <p className="hp-expl">
        {t(`hp.rule.${item.rule}`, { a: item.a ?? 0, b: item.b ?? 0, sum })}
        {item.cells.some((c) => c.n > 1) && item.rule !== 'latin' && item.rule !== 'latin2' ? ` ${t('hp.rule.counts')}` : ''}
      </p>
    );
  }
  if (item.kind === 'ashrei') {
    return (
      <div className="hp-expl">
        <p>{t('hp.ash.answer')}</p>
        <p className="hp-ash-line he" lang="he" dir="rtl">
          {[...item.words].reverse().join(' ')}
        </p>
        <p>{t('hp.ash.orig', { ref: item.ref })}</p>
        <p className="hp-ash-line he" lang="he" dir="rtl">
          {item.words.join(' ')}
        </p>
      </div>
    );
  }
  const rel = relationOf(item.rel);
  const d = item.options[item.answer];
  return (
    <p className="hp-expl">
      {t('hp.an.rel', { rel: rel.t[lang] })}
      {item.back ? ` ${t('hp.an.back')}` : ''} {item.a[lang]} → {item.b[lang]}; {item.c[lang]} → {d[lang]}.
    </p>
  );
}
