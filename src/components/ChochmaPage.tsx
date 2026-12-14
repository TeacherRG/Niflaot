import { useEffect, useMemo, useRef, useState } from 'react';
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
  CONTROL_EVERY,
  CONTROL_PER,
  DOWN,
  MAX_LEVEL,
  PER_BLOCK,
  REVIEW_FROM,
  REVIEW_MAX,
  SKILL,
  SKILLS,
  TASKS,
  TIERS,
  UP,
  VALUE,
  addMistakes,
  ashreiRight,
  categoryOf,
  daysTrained,
  dropMistakes,
  emptyStore,
  finishBlock,
  heNum,
  isControl,
  levelOf,
  bestGain,
  LEVELS_GAIN,
  makeItem,
  maxLevelOf,
  normStore,
  placesRight,
  planOf,
  relationOf,
  startLesson,
  stepDone,
  tierProgress,
  type AnalogyItem,
  type AshreiItem,
  type Cell,
  type ChStore,
  type Item,
  type Lang,
  type MatrixItem,
  type Mistake,
  type OddItem,
  type PlacesItem,
  type SeriesItem,
  type Skill,
  type Step,
  type Task,
  BACK_FROM,
  TASK_ICON,
} from '../core/chochma';
import { CATEGORIES, HE, UK, type Term } from '../chochma/analogies';
import { BLOCK_LETTER, DIAG_MAX, diagStep, makeDQ, optId, type Block, type DAns, type DOpt, type DQ } from '../core/chochmaDiag';
import { KBLOCKS, setKnowledge, type KBlock } from '../core/chochmaStore';
import { readHebrew } from '../core/translit';
import { letterName } from '../core/letterNames';
import { CAT_SRC, PAIR_SRC, srcLabel } from '../chochma/sources';
import { RETURN_KEY } from './ChochmaReturn';
import { COURSE_GAMES, CG_KEY, gamesPlayed, notePractice, practiceDays, readPractice, type Practice } from '../core/chochmaGames';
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

const ICON = TASK_ICON;
const SKILL_ICON: Record<Skill, string> = { logic: '🧩', memory: '🧠', relations: '🔗' };
const TIER_HE = ['רֵאשִׁית חָכְמָה', 'דֶּרֶךְ חָכְמָה', 'חָכְמָה פְּלִיאָה'];
const gameOf = (id: string) => COURSE_GAMES.find((g) => g.id === id)!;

/** одно задание очереди: задание, уровень, зерно (по ним его можно показать снова — «работа над ошибками») */
/** вопрос: задание, уровень, зерно; в работе над ошибками — `orig`, ошибка, к которой он (задание того же вида и уровня, но с новыми данными) */
type Q = { task: Task; level: number; seed: number; orig?: Mistake };
type Outcome = { q: Q; ok: boolean };
const toMistake = (q: Q): Mistake => q.orig ?? [q.task, q.level, q.seed];
/** повторить ошибку — не тот же вопрос (ответ уже показан, его просто вспомнят), а того же вида и уровня с новым зерном */
const reviewQueue = (mk: Mistake[]): Q[] => {
  const now = Math.floor(Date.now() / 1000);
  return mk.slice(0, REVIEW_MAX).map((m, i) => ({ task: m[0], level: m[1], seed: (m[2] * 7 + now + i * 7919) % 1_000_000_007, orig: m }));
};
const newSeed = () => Math.floor(Math.random() * 1e9);
const block = (task: Task, level: number, n: number): Q[] => Array.from({ length: n }, () => ({ task, level, seed: newSeed() }));

/** что сейчас идёт: свободная тренировка задания, занятие программы или работа над ошибками */
type Run = { k: 'free'; task: Task } | { k: 'lesson' } | { k: 'mistakes' } | { k: 'diag'; b?: KBlock };

/**
 * `#/chochma[/<задание>]` — «Хохма плиа · חָכְמָה פְּלִיאָה», курс Академии: тренировка мышления на материале Торы
 * (src/core/chochma.ts): программа занятий (по заданию на каждую способность и игра сайта; работа над ошибками; каждое пятое —
 * контрольное), шесть заданий для свободной тренировки, игры сайта — практика, сертификат из трёх ступеней.
 */
const runOf = (view?: string, variant?: string): Run | null =>
  view === 'diag'
    ? { k: 'diag', b: (KBLOCKS as string[]).includes(variant ?? '') ? (variant as KBlock) : undefined }
    : view === 'lesson' ? { k: 'lesson' } : view === 'mistakes' ? { k: 'mistakes' } : view && (TASKS as string[]).includes(view) ? { k: 'free', task: view as Task } : null;

export function ChochmaPage({ view, variant }: { view?: string; variant?: string }) {
  const { t } = useI18n();
  const adults = useMode() === 'adults';
  const [store, setStore] = useState(readStore);
  const [practice, setPractice] = useState(readPractice);
  // занятие и задания — в адресе (#/chochma/lesson, /matrix, /mistakes): «Назад» с игры возвращает в занятие
  const run = runOf(view, variant);
  const pushed = useRef(false);
  const open = (r: Run) => {
    pushed.current = true;
    location.hash = `#/chochma/${r.k === 'free' ? r.task : r.k === 'diag' ? `diag${r.b ? '/' + r.b : ''}` : r.k}`;
  };
  // закрыть: открыли отсюда — шаг назад в истории; пришли по ссылке — на страницу курса
  const close = () => {
    if (pushed.current) {
      pushed.current = false;
      history.back();
    } else location.replace('#/chochma');
  };
  // игры, уже сыгранные сегодня (их плитки знают это и без markStudied на странице игры) — тоже практика курса
  const games = useGames();
  const playedNow = games.filter((g) => g.done && COURSE_GAMES.some((c) => c.href === g.href)).map((g) => g.href).join();
  useEffect(() => {
    let p = readPractice();
    const day = todayIso();
    let changed = false;
    for (const href of playedNow ? playedNow.split(',') : []) {
      const g = COURSE_GAMES.find((c) => c.href === href)!;
      const q = notePractice(g.id, day, p);
      if (q) {
        p = q;
        changed = true;
      }
    }
    if (changed)
      try {
        localStorage.setItem(CG_KEY, JSON.stringify(p));
      } catch {}
    setPractice(p);
  }, [playedNow]);
  useEffect(() => {
    const on = (e: StorageEvent) => {
      if (e.key === CH_KEY) setStore(readStore());
      if (e.key === CG_KEY) setPractice(readPractice());
    };
    // вернулись со страницы игры — шаг «игра» видит, что она сыграна
    const back = () => document.visibilityState === 'visible' && setPractice(readPractice());
    window.addEventListener('storage', on);
    document.addEventListener('visibilitychange', back);
    return () => {
      window.removeEventListener('storage', on);
      document.removeEventListener('visibilitychange', back);
    };
  }, []);
  useEffect(() => {
    document.title = `${t('hp.title')} · ${t('app.title')}`;
  }, [t]);
  useEffect(() => {
    setOtherPage({
      kind: 'academy',
      context: () =>
        `Course «Chochmah Pli'ah» (an Academy course: thinking training on Torah material — logic: matrices of Hebrew letters and gematria, series of numbers written in Hebrew letters; memory: Ashrei backwards, where were the letters; thinking: analogies, odd one out; a program of lessons with the site's games, review of mistakes, a test every ${CONTROL_EVERY}th lesson). Lessons done: ${store.n}. Levels: ${TASKS.map((x) => `${x} ${levelOf(store, x)}/${MAX_LEVEL}`).join(', ')}. Mistakes to review: ${store.mk.length}. Course games played: ${[...gamesPlayed(practice)].join(', ') || 'none'}. Help with hints; do not give the answer.`,
    });
    return () => setOtherPage(null);
  }, [store, practice]);

  const today = todayIso();
  const save = (s: ChStore) => {
    writeStore(s);
    setStore(s);
  };

  return (
    <>
      <TopBar title={t('hp.title')} />
      <div className="wrap hp">
        {run?.k === 'diag' ? (
          <DiagRun only={run.b} store={store} save={save} onClose={close} />
        ) : run?.k === 'free' ? (
          <FreeRun key={run.task} task={run.task} store={store} save={save} today={today} onClose={close} />
        ) : run?.k === 'mistakes' ? (
          <MistakesRun store={store} save={save} onClose={close} />
        ) : run?.k === 'lesson' ? (
          <LessonRun store={store} practice={practice} save={save} today={today} adults={adults} onClose={close} />
        ) : (
          <Home store={store} practice={practice} today={today} onRun={open} />
        )}
      </div>
      <Colophon />
    </>
  );
}

/** свободная тренировка одного задания: блок, уровень меняется, ошибки — в работу над ошибками */
function FreeRun({ task, store, save, today, onClose }: { task: Task; store: ChStore; save: (s: ChStore) => void; today: string; onClose: () => void }) {
  const { t } = useI18n();
  const level = levelOf(store, task);
  const queue = useMemo(() => block(task, level, PER_BLOCK), [task]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Session
      title={`${t(`hp.task.${task}`)} · ${t('hp.level', { n: level, max: MAX_LEVEL })}`}
      queue={queue}
      onFinish={(out) => {
        const right = out.filter((x) => x.ok).length;
        let s = readStore();
        const r = finishBlock(s, task, right, out.length, today);
        s = addMistakes(r.store, out.filter((x) => !x.ok).map((x) => toMistake(x.q)));
        save(s);
        markStudied();
        return { right, total: out.length, lines: [levelLine(t, r.from, r.to)] };
      }}
      onClose={onClose}
    />
  );
}

/** работа над ошибками вне занятия */
function MistakesRun({ store, save, onClose }: { store: ChStore; save: (s: ChStore) => void; onClose: () => void }) {
  const { t } = useI18n();
  const queue = useMemo(() => reviewQueue(store.mk), []); // eslint-disable-line react-hooks/exhaustive-deps
  if (!queue.length) return <EmptyMistakes onClose={onClose} />;
  return (
    <Session
      title={t('hp.mistakes')}
      queue={queue}
      onFinish={(out) => {
        const s = dropMistakes(readStore(), out.filter((x) => x.ok).map((x) => toMistake(x.q)));
        save(s);
        markStudied();
        const right = out.filter((x) => x.ok).length;
        return { right, total: out.length, lines: [t('hp.mkLeft', { n: s.mk.length })] };
      }}
      onClose={onClose}
    />
  );
}
function EmptyMistakes({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  return (
    <section className="hp-end">
      <h2>{t('hp.mkNone')}</h2>
      <p>{t('hp.mkHow')}</p>
      <button type="button" className="hp-btn" onClick={onClose}>
        {t('hp.toCourse')}
      </button>
    </section>
  );
}

function levelLine(t: T, from: number, to: number) {
  return to > from ? t('hp.up', { n: to }) : to < from ? t('hp.down', { n: to }) : t('hp.same', { n: to });
}
const stepName = (t: T, s: Step) =>
  s.k === 'task' ? t(`hp.task.${s.task}`) : s.k === 'review' ? t('hp.mistakes') : s.k === 'control' ? t('hp.control') : t('hp.step.game', { name: t(gameOf(s.id).name) });
const stepIcon = (s: Step) => (s.k === 'task' ? ICON[s.task] : s.k === 'review' ? '↻' : s.k === 'control' ? '✎' : gameOf(s.id).icon);

/**
 * Занятие программы: шаги по порядку (план — `planOf`, хранится, пока занятие не пройдено: можно уйти в игру и вернуться).
 */
function LessonRun({ store, practice, save, today, adults, onClose }: { store: ChStore; practice: Practice; save: (s: ChStore) => void; today: string; adults: boolean; onClose: () => void }) {
  const { t } = useI18n();
  const [finished, setFinished] = useState<number | null>(null);
  // шаг, итог которого на экране: он уже записан (закрыли на итоге — шаг не повторится), «Дальше» только переходит
  const [hold, setHold] = useState<number | null>(null);
  const shown = useRef<{ n: number; plan: Step[]; done: number[] } | null>(null);
  const ended = useRef<number | null>(null);
  // итог занятия по шагам (на этом экране; после перезагрузки — только «пройдено»)
  const [got, setGot] = useState<{ step: Step; right: number; total: number }[]>([]);
  // начать занятие, если оно ещё не начато
  useEffect(() => {
    if (!readStore().cur && finished === null) save(startLesson(readStore()));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  if (store.cur && hold === null) shown.current = { n: store.n + 1, plan: store.cur.plan, done: store.cur.done };
  const record = (i: number, score?: { right: number; total: number }) => {
    if (score && shown.current) setGot((g) => [...g, { step: shown.current!.plan[i], ...score }]);
    const r = stepDone(readStore(), i);
    save(r.store);
    setHold(i);
    if (r.finished) {
      ended.current = r.store.n;
      markStudied();
      earn('answer', `hp:${today}`);
    }
  };
  const next = () => {
    setHold(null);
    window.scrollTo({ top: 0 }); // следующий шаг (или итог) — с начала, не с места кнопки «Дальше»
    if (ended.current !== null) {
      setFinished(ended.current);
      // праздник — по результату: занятие пройдено всегда, но конфетти — за хорошую работу
      const right = got.reduce((n, x) => n + x.right, 0);
      const total = got.reduce((n, x) => n + x.total, 0);
      const acc = total ? right / total : 1;
      feedback(acc >= 0.6 ? 'perfect' : 'finish');
      celebrate(acc >= 0.8 ? 'grand' : acc >= 0.6 ? 'big' : 'small', adults);
    }
  };
  const step1 = (i: number) => {
    record(i);
    next();
  };

  if (finished !== null)
    return (
      <section className="hp-end">
        <p className="hp-end-ico" aria-hidden="true">
          🎓
        </p>
        <h2>{t('hp.lessonDone', { n: finished })}</h2>
        {got.length ? (
          <ul className="hp-sum">
            {got.map((x, k) => (
              <li key={k} className={x.right === x.total ? 'ok' : x.right / x.total < 0.5 ? 'low' : ''}>
                <span aria-hidden="true">{stepIcon(x.step)}</span> {stepName(t, x.step)}
                <b>
                  {x.right}/{x.total}
                </b>
              </li>
            ))}
          </ul>
        ) : null}
        {store.mk.length ? <p className="hp-note">{t('hp.sumMistakes', { n: store.mk.length })}</p> : null}
        <p>{isControl(finished + 1) ? t('hp.nextControl') : t('hp.nextLesson', { n: finished + 1 })}</p>
        <div className="hp-end-btns">
          <button type="button" className="hp-btn" onClick={onClose}>
            {t('hp.toCourse')}
          </button>
          {store.mk.length ? (
            <a className="hp-btn ghost" href="#/chochma/mistakes">
              {t('hp.mkNow')}
            </a>
          ) : null}
        </div>
      </section>
    );
  const cur = shown.current;
  if (!cur) return null;
  const { n, plan } = cur;
  const i = hold ?? plan.findIndex((_, k) => !cur.done.includes(k));
  const step = plan[i];
  if (!step) return null;
  const isDone = (k: number) => cur.done.includes(k) || k === hold;
  const isLast = plan.every((_, k) => k === i || cur.done.includes(k));
  const top = (
    <div className="hp-lesson-top">
      <button type="button" className="hp-x" onClick={onClose} aria-label={t('hp.close')}>
        ✕
      </button>
      <span className="hp-lesson-name">{isControl(n) ? t('hp.controlN', { n }) : t('hp.lessonN', { n })}</span>
      <ol className="hp-lesson-steps" aria-label={t('hp.stepOf', { n: i + 1, total: plan.length })}>
        {plan.map((s, k) => (
          <li key={k} className={isDone(k) ? 'd' : k === i ? 'c' : ''} title={stepName(t, s)}>
            <span aria-hidden="true">{isDone(k) ? '✓' : stepIcon(s)}</span>
          </li>
        ))}
      </ol>
      <p className="hp-lesson-now">
        {t('hp.stepOf', { n: i + 1, total: plan.length })} · {stepName(t, step)}
      </p>
    </div>
  );
  if (step.k === 'game')
    return (
      <>
        {top}
        <GameStep id={step.id} played={!!practice[today]?.includes(step.id)} last={isLast} onDone={() => step1(i)} />
      </>
    );
  return (
    <>
      {top}
      <StepRun key={`${n}-${i}`} step={step} store={store} n={n} today={today} save={save} onRecord={(sc) => record(i, sc)} onNext={next} onSkip={() => step1(i)} onClose={onClose} last={isLast} />
    </>
  );
}

/** шаг-задание занятия: блок задания, работа над ошибками или контрольная */
function StepRun({
  step,
  store,
  n,
  today,
  save,
  onRecord,
  onNext,
  onSkip,
  onClose,
  last,
}: {
  step: Exclude<Step, { k: 'game' }>;
  store: ChStore;
  n: number;
  today: string;
  save: (s: ChStore) => void;
  onRecord: (score: { right: number; total: number }) => void;
  onNext: () => void;
  onSkip: () => void;
  onClose: () => void;
  last: boolean;
}) {
  const { t } = useI18n();
  const queue = useMemo(() => {
    if (step.k === 'task') return block(step.task, levelOf(store, step.task), PER_BLOCK);
    if (step.k === 'review') return reviewQueue(store.mk);
    return TASKS.flatMap((x) => block(x, levelOf(store, x), CONTROL_PER));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // ошибок уже нет (решены вне занятия или на другом устройстве) — шаг засчитан
  useEffect(() => {
    if (!queue.length) onSkip();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  if (!queue.length) return null;
  return (
    <Session
      title={step.k === 'task' ? `${t(`hp.task.${step.task}`)} · ${t('hp.level', { n: queue[0].level, max: MAX_LEVEL })}` : step.k === 'review' ? t('hp.mistakes') : t('hp.controlN', { n })}
      intro={step.k === 'review' ? t('hp.mkIntro') : step.k === 'control' ? t('hp.controlIntro', { n: CONTROL_PER }) : undefined}
      queue={queue}
      onFinish={(out) => {
        const right = out.filter((x) => x.ok).length;
        let s = readStore();
        const lines: string[] = [];
        if (step.k === 'task') {
          const r = finishBlock(s, step.task, right, out.length, today);
          s = addMistakes(r.store, out.filter((x) => !x.ok).map((x) => toMistake(x.q)));
          lines.push(levelLine(t, r.from, r.to));
        } else if (step.k === 'review') {
          s = dropMistakes(s, out.filter((x) => x.ok).map((x) => toMistake(x.q)));
          lines.push(t('hp.mkLeft', { n: s.mk.length }));
        } else {
          for (const x of TASKS) {
            const mine = out.filter((o) => o.q.task === x);
            const r = finishBlock(s, x, mine.filter((o) => o.ok).length, mine.length, today);
            s = r.store;
            lines.push(`${t(`hp.task.${x}`)}: ${mine.filter((o) => o.ok).length}/${mine.length} · ${t('hp.level', { n: r.to, max: MAX_LEVEL })}`);
          }
          s = addMistakes(s, out.filter((x) => !x.ok).map((x) => toMistake(x.q)));
          s = { ...s, ctl: { ...s.ctl, [String(n)]: Math.round((100 * right) / out.length) } };
        }
        save(s);
        markStudied();
        onRecord({ right, total: out.length });
        return { right, total: out.length, lines, next: t('hp.nextStep') };
      }}
      onContinue={onNext}
      inLesson
      last={last}
      onClose={onClose}
    />
  );
}

/** шаг «игра»: открыть игру курса; сыграна сегодня — дальше; можно пропустить */
function GameStep({ id, played, last, onDone }: { id: string; played: boolean; last: boolean; onDone: () => void }) {
  const { t } = useI18n();
  const g = gameOf(id);
  return (
    <section className="hp-game-step">
      <p className="hp-task-skill">
        {SKILL_ICON[g.skill]} {t(`hp.skill.${g.skill}`)}
      </p>
      <h2>
        <span aria-hidden="true">{g.icon}</span> {t(g.name)}{' '}
        <span className="he" lang="he">
          {g.he}
        </span>
      </h2>
      <p>{t(`hp.game.${g.id.replace('-', '')}` as 'hp.game.zip')}</p>
      {played ? <p className="hp-ok">✓ {t('hp.gamePlayed')}</p> : <p className="hp-note">{t('hp.gameHow')}</p>}
      <div className="hp-end-btns">
        {played ? (
          <button type="button" className="hp-btn" onClick={onDone}>
            {last ? t('hp.finishLesson') : t('hp.nextStep')} <Arr />
          </button>
        ) : (
          <>
            <a className="hp-btn" href={g.href} onClick={markReturn}>
              {t('hp.gameOpen')} <Arr />
            </a>
            <button type="button" className="hp-btn ghost" onClick={onDone}>
              {t('hp.gameSkip')}
            </button>
          </>
        )}
      </div>
    </section>
  );
}

/** со страницы игры — плашка «Вернуться к занятию» (ChochmaReturn.tsx) */
const markReturn = () => {
  try {
    sessionStorage.setItem(RETURN_KEY, '#/chochma/lesson');
  } catch {}
};

type EndInfo = { right: number; total: number; lines: string[]; next?: string };
type Result = { right: boolean } | null;

/** стрелка «дальше»: на иврите (справа налево) смотрит влево */
const Arr = () => (
  <span className="hp-arr" aria-hidden="true">
    →
  </span>
);

/** очередь заданий: по одному, ответ — объяснение — «Дальше»; в конце — итог от родителя */
function Session({
  title,
  intro,
  queue,
  onFinish,
  onContinue,
  onClose,
  inLesson,
  last,
}: {
  title: string;
  intro?: string;
  queue: Q[];
  onFinish: (out: Outcome[]) => EndInfo;
  onContinue?: () => void;
  onClose: () => void;
  /** шаг занятия: крестик — один, у занятия; `last` — последний шаг («Завершить занятие») */
  inLesson?: boolean;
  last?: boolean;
}) {
  const { t } = useI18n();
  const adults = useMode() === 'adults';
  const [k, setK] = useState(0);
  const [out, setOut] = useState<Outcome[]>([]);
  const [streak, setStreak] = useState(0);
  const [res, setRes] = useState<Result>(null);
  const [end, setEnd] = useState<EndInfo | null>(null);
  const q = queue[k];
  const item = useMemo(() => makeItem(q.task, q.level, q.seed), [q]);

  const answer = (ok: boolean) => {
    if (res) return;
    setRes({ right: ok });
    setOut((o) => [...o, { q, ok }]);
    const s = ok ? streak + 1 : 0;
    setStreak(s);
    feedback(ok ? (s && s % 5 === 0 ? 'combo' : 'right') : 'wrong', s);
  };
  const next = () => {
    if (k + 1 >= queue.length) {
      const e = onFinish(out);
      setEnd(e);
      feedback('finish');
      if (e.right === e.total) celebrate('big', adults);
      else if (e.right / e.total >= 0.6) celebrate('small', adults);
      return;
    }
    setK(k + 1);
    setRes(null);
  };

  if (end)
    return (
      <section className="hp-end">
        <h2>{t('hp.endH', { n: end.right, total: end.total })}</h2>
        {end.lines.map((l, i) => (
          <p key={i} className="hp-end-lv">
            {l}
          </p>
        ))}
        {end.right === end.total ? <p className="hp-end-p">{t('hp.perfect')}</p> : null}
        <div className="hp-end-btns">
          {onContinue ? (
            <button type="button" className="hp-btn" onClick={onContinue} autoFocus>
              {last ? t('hp.finishLesson') : (end.next ?? t('hp.nextStep'))} <Arr />
            </button>
          ) : null}
          <button type="button" className={`hp-btn${onContinue ? ' ghost' : ''}`} onClick={onClose}>
            {t('hp.toCourse')}
          </button>
        </div>
      </section>
    );

  return (
    <section className="hp-run">
      <div className="hp-run-top">
        {inLesson ? null : (
          <button type="button" className="hp-x" onClick={onClose} aria-label={t('hp.close')}>
            ✕
          </button>
        )}
        <span className="hp-run-name">{title}</span>
        <span className="hp-dots" role="img" aria-label={t('hp.of', { n: k + 1, total: queue.length })}>
          {queue.map((_, i) => (
            <span key={i} className={i < k ? (out[i]?.ok ? 'd' : 'x') : i === k ? 'c' : ''} />
          ))}
        </span>
      </div>
      {intro && k === 0 && !res ? <p className="hp-intro">{intro}</p> : null}
      {new Set(queue.map((x) => x.task)).size > 1 && <p className="hp-run-task">{t(`hp.task.${q.task}`)}</p>}
      {item.kind === 'matrix' ? (
        <Matrix key={k} item={item} res={res} onAnswer={answer} />
      ) : item.kind === 'series' ? (
        <Series key={k} item={item} res={res} onAnswer={answer} />
      ) : item.kind === 'ashrei' ? (
        <Ashrei key={k} item={item} res={res} onAnswer={answer} />
      ) : item.kind === 'places' ? (
        <Places key={k} item={item} res={res} onAnswer={answer} />
      ) : item.kind === 'analogy' ? (
        <Analogy key={k} item={item} res={res} onAnswer={answer} />
      ) : (
        <Odd key={k} item={item} res={res} onAnswer={answer} />
      )}
      {res && (
        <div className={`hp-res ${res.right ? 'ok' : 'bad'}`} role="status">
          <p className="hp-res-h">{res.right ? t('hp.right') : t('hp.wrong')}</p>
          <Explain item={item} t={t} />
          <button type="button" className="hp-btn" onClick={next} autoFocus>
            {k + 1 >= queue.length ? t('hp.finish') : t('hp.next')} <Arr />
          </button>
        </div>
      )}
    </section>
  );
}

function Home({ store, practice, today, onRun }: { store: ChStore; practice: Practice; today: string; onRun: (r: Run) => void }) {
  const { t, ui } = useI18n();
  const adults = useMode() === 'adults';
  const n = store.n + 1;
  const plan = store.cur?.plan ?? planOf(n, store.mk.length);
  const doneSteps = store.cur?.done ?? [];
  const playedToday = practice[today] ?? [];
  const played = gamesPlayed(practice);
  const dayOf = (id: string) => Object.values(practice).filter((x) => x.includes(id)).length;
  const tiers = TIERS.map((x) => ({ x, p: tierProgress(store, practice, x) }));
  const next = tiers.find((x) => !x.p.earned);
  const ctl = Object.entries(store.ctl).sort((a, b) => Number(a[0]) - Number(b[0])).slice(-6);
  const trainedToday = TASKS.some((x) => store.d[today]?.[x]);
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
            {ui === 'he' ? null : t('hp.motto')} <small>({t('hp.mottoRef')})</small>
          </span>
        </p>
        <p className="hp-lead">{adults ? t('hp.lead', { every: CONTROL_EVERY }) : t('hp.leadKids')}</p>
        <AddCourse course="chochma" />
      </header>

      {!store.kp && (
        <section className="hp-dg-offer">
          <h2>{t('hp.dg.offerH')}</h2>
          <p>{t('hp.dg.offerP')}</p>
          <button type="button" className="hp-btn" onClick={() => onRun({ k: 'diag' })}>
            {t('hp.dg.start')} <Arr />
          </button>
          <p className="hp-dg-note">{t('hp.dg.offerLater')}</p>
        </section>
      )}

      <section className={`hp-daily${isControl(n) ? ' control' : ''}`}>
        <p className="hp-daily-kicker">
          {t('hp.program')} · {t('hp.lessonsDone', { n: store.n })}
          {trainedToday ? ` · ✓ ${t('hp.today')}` : ''}
        </p>
        <h2>{isControl(n) ? t('hp.controlN', { n }) : t('hp.lessonN', { n })}</h2>
        <p>{isControl(n) ? t('hp.controlP', { n: CONTROL_PER }) : t('hp.lessonP')}</p>
        <ol className="hp-daily-steps">
          {plan.map((s, k) => (
            <li key={k} className={doneSteps.includes(k) ? 'on' : s.k === 'game' ? 'hp-daily-game' : ''}>
              <span aria-hidden="true">{doneSteps.includes(k) ? '✓' : stepIcon(s)}</span> {stepName(t, s)}
              {s.k === 'game' && playedToday.includes(s.id) && !doneSteps.includes(k) ? ' ✓' : ''}
            </li>
          ))}
        </ol>
        <button type="button" className="hp-btn" onClick={() => onRun({ k: 'lesson' })}>
          {store.cur ? t('hp.continue') : t('hp.start')} <Arr />
        </button>
      </section>

      {store.mk.length > 0 && (
        <section className="hp-mk">
          <p>
            <b>↻ {t('hp.mistakes')}</b> — {t('hp.mkCount', { n: store.mk.length })}
            {store.mk.length < REVIEW_FROM ? ` ${t('hp.mkSoon', { n: REVIEW_FROM })}` : ''}
          </p>
          <button type="button" className="hp-btn ghost" onClick={() => onRun({ k: 'mistakes' })}>
            {t('hp.mkGo')}
          </button>
        </section>
      )}

      {store.kp && (
        <section className="hp-kp-sec">
          <h2 className="hp-h2">{t('hp.dg.myKnow')}</h2>
          <p className="hp-sub">{t('hp.dg.myKnowP')}</p>
          <KnowledgeList store={store} t={t} onRetake={(b) => onRun({ k: 'diag', b })} />
          {KBLOCKS.some((b) => !store.kp?.[b]) ? (
            <button type="button" className="hp-btn ghost" onClick={() => onRun({ k: 'diag' })}>
              {t('hp.dg.continue')}
            </button>
          ) : null}
        </section>
      )}

      <h2 className="hp-h2">{t('hp.dg.myAbil')}</h2>
      <p className="hp-sub">
        {t('hp.skillsP')} {t('hp.dg.myAbilP')}
      </p>
      <div className="hp-skills">
        {SKILLS.map((sk) => (
          <section key={sk} className={`hp-skill hp-s-${sk}`}>
            <h3>
              <span aria-hidden="true">{SKILL_ICON[sk]}</span> {t(`hp.skill.${sk}`)}
            </h3>
            <p className="hp-skill-p">{t(`hp.about.skill.${sk}`)}</p>
            {TASKS.filter((x) => SKILL[x] === sk).map((x) => {
              const lv = levelOf(store, x);
              return (
                <article key={x} className="hp-task">
                  <div className="hp-task-head">
                    <span className="hp-task-ico" aria-hidden="true">
                      {ICON[x]}
                    </span>
                    <div>
                      <h4>{t(`hp.task.${x}`)}</h4>
                      <p className="hp-task-p">{t(`hp.task.${x}.p`)}</p>
                    </div>
                  </div>
                  <p className="hp-level">
                    {t('hp.level', { n: lv, max: MAX_LEVEL })}
                    {maxLevelOf(store, x) > lv ? <small> · {t('hp.best', { n: maxLevelOf(store, x) })}</small> : null}
                    <span className="hp-bar" aria-hidden="true">
                      <span style={{ width: `${(lv / MAX_LEVEL) * 100}%` }} />
                    </span>
                  </p>
                  <button type="button" className="hp-btn ghost" onClick={() => onRun({ k: 'free', task: x })}>
                    {t('hp.train')}
                  </button>
                </article>
              );
            })}
            <div className="hp-games">
              <p className="hp-games-h">{t('hp.practiceH')}</p>
              <ul>
                {COURSE_GAMES.filter((g) => g.skill === sk).map((g) => (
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
          </section>
        ))}
      </div>

      {ctl.length > 0 && (
        <section className="hp-ctl">
          <h2 className="hp-h2">{t('hp.ctlH')}</h2>
          <ol className="hp-ctl-list">
            {ctl.map(([k, v]) => (
              <li key={k}>
                <span className="hp-ctl-bar" style={{ height: `${Math.max(6, v)}%` }} aria-hidden="true" />
                <b>{v}%</b>
                <small>{t('hp.ctlN', { n: k })}</small>
              </li>
            ))}
          </ol>
        </section>
      )}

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
                <li className={p.parts.filter((q) => q.k === 'level').every((q) => q.have >= q.need) ? 'ok' : ''}>
                  <span aria-hidden="true">{p.parts.filter((q) => q.k === 'level').every((q) => q.have >= q.need) ? '✓' : '○'}</span>{' '}
                  {t(x.memory === x.level ? 'hp.need.levels' : 'hp.need.levelsM', { n: x.level, m: x.memory, have: p.parts.filter((q) => q.k === 'level' && q.have >= q.need).length, total: TASKS.length })}
                </li>
                {p.parts
                  .filter((q) => q.k !== 'level')
                  .map((q, i) => (
                    <li key={i} className={q.have >= q.need ? 'ok' : ''}>
                      <span aria-hidden="true">{q.have >= q.need ? '✓' : '○'}</span> {t(`hp.need.${q.k as 'lessons'}`, { n: q.need, have: Math.min(q.have, q.need) })}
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
            <b>{store.n}</b>
            <span>{t('hp.stat.lessons')}</span>
          </li>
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
              {bestGain(store)}
              <small>/{LEVELS_GAIN}</small>
            </b>
            <span>{t('hp.stat.levels')}</span>
          </li>
        </ul>
      </section>

      <details className="hp-about" open={store.n === 0}>
        <summary className="hp-h2">{t('hp.aboutH')}</summary>
        <h3>{t('hp.about.whatH')}</h3>
        <p>{t('hp.about.what')}</p>
        <h3>{t('hp.about.skillsH')}</h3>
        <ul>
          {SKILLS.map((x) => (
            <li key={x}>
              <b>{t(`hp.skill.${x}`)}</b> — {t(`hp.about.skill.${x}`)}
            </li>
          ))}
        </ul>
        <h3>{t('hp.about.programH')}</h3>
        <p>{t('hp.about.program', { n: PER_BLOCK, every: CONTROL_EVERY, per: CONTROL_PER, from: REVIEW_FROM })}</p>
        <h3>{t('hp.about.levelsH')}</h3>
        <p>{t('hp.about.levels', { up: Math.round(UP * 100), down: Math.round(DOWN * 100), max: MAX_LEVEL, n: PER_BLOCK, back: BACK_FROM })}</p>
        <h3>{t('hp.about.gamesH')}</h3>
        <p>{t('hp.about.games')}</p>
        <h3>{t('hp.about.certH')}</h3>
        <p>
          {t('hp.about.cert', {
            l1: TIERS[0].level,
            d1: TIERS[0].lessons,
            g1: TIERS[0].games,
            p1: TIERS[0].play,
            l2: TIERS[1].level,
            d2: TIERS[1].lessons,
            g2: TIERS[1].games,
            p2: TIERS[1].play,
            m2: TIERS[1].memory,
            l3: TIERS[2].level,
            d3: TIERS[2].lessons,
            g3: TIERS[2].games,
            p3: TIERS[2].play,
            m3: TIERS[2].memory,
          })}
        </p>
        <h3>{t('hp.about.whoH')}</h3>
        <p>{t('hp.about.who')}</p>
        <p className="hp-honest">{t('hp.honest')}</p>
      </details>
    </>
  );
}

/** число под буквой: значения букв (гематрия) — подсказка */
function Val({ l }: { l: string }) {
  return <small className="hp-val">{VALUE[l]}</small>;
}
function CellView({ c, vals }: { c: Cell; vals?: boolean }) {
  return (
    <span className="hp-cell-in">
      <span className={`hp-cell-l n${c.n}`} lang="he">
        {c.l.repeat(c.n)}
      </span>
      {vals ? <Val l={c.l} /> : null}
    </span>
  );
}
/** «Значения букв»: таблица гематрии по нажатию */
function ValuesHelp() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  return (
    <div className="hp-vals">
      <button type="button" className="hp-link" onClick={() => setOpen(!open)} aria-expanded={open}>
        {open ? '▾' : '▸'} {t('hp.values')}
      </button>
      {open && (
        <ul className="hp-vals-list" dir="rtl">
          {Object.entries(VALUE).map(([l, v]) => (
            <li key={l}>
              <span lang="he">{l}</span>
              <small>{v}</small>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** после ответа — прокрутить к объяснению и кнопке «Дальше» (на телефоне они под нижней панелью) */
function useShowResult(res: Result) {
  useEffect(() => {
    if (!res) return;
    const el = document.querySelector('.hp-res');
    el?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [res]);
}

function Matrix({ item, res, onAnswer }: { item: MatrixItem; res: Result; onAnswer: (ok: boolean) => void }) {
  const { t } = useI18n();
  const [chose, setChose] = useState<number | null>(null);
  useShowResult(res);
  // гематрия: числа под буквами на первых уровнях этих правил (дальше — «Значения букв» по нажатию)
  const vals = (item.rule === 'sum' || item.rule === 'diff') && item.level <= 7;
  // сложность — по уровню, не по возрасту (владелец, 14.12.2026): у всех одинаково 6 вариантов
  const shown = item.options.map((_, i) => i);
  return (
    <div className="hp-mx">
      <div>
        <p className="hp-q">{t('hp.q.matrix')}</p>
        <p className="hp-rtl-hint">
          <span aria-hidden="true">←</span> {t('hp.rtl')}
        </p>
        <div className="hp-grid" dir="rtl">
          {item.cells.map((c, i) => (
            <div key={i} className={`hp-cell${i === 8 ? ' miss' : ''}${i === 8 && res ? ' shown' : ''}${res && i >= 6 ? ' row' : ''}`}>
              {i === 8 && !res ? <span className="hp-qm">?</span> : <CellView c={c} vals={vals} />}
            </div>
          ))}
        </div>
      </div>
      <div>
        <div className={`hp-opts${shown.length > 4 ? ' six' : ''}`} dir="rtl">
          {shown.map((i) => (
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
              <CellView c={item.options[i]} vals={vals} />
            </button>
          ))}
        </div>
        {(item.rule === 'sum' || item.rule === 'diff') && <ValuesHelp />}
      </div>
    </div>
  );
}

function Series({ item, res, onAnswer }: { item: SeriesItem; res: Result; onAnswer: (ok: boolean) => void }) {
  const { t } = useI18n();
  const [chose, setChose] = useState<number | null>(null);
  useShowResult(res);
  return (
    <>
      <p className="hp-q">{t('hp.q.series')}</p>
      <p className="hp-rtl-hint">
        <span aria-hidden="true">←</span> {t('hp.rtl')}
      </p>
      <ol className="hp-series" dir="rtl">
        {item.shown.map((v, i) => (
          <li key={i}>
            <span className="he" lang="he">
              {heNum(v)}
            </span>
            {item.hint || res ? <small>{v}</small> : null}
          </li>
        ))}
        <li className={`miss${res ? ' shown' : ''}`}>
          {res ? (
            <>
              <span className="he" lang="he">
                {heNum(item.options[item.answer])}
              </span>
              <small>{item.options[item.answer]}</small>
            </>
          ) : (
            <span className="hp-qm">?</span>
          )}
        </li>
      </ol>
      <div className="hp-opts" dir="rtl">
        {item.options.map((v, i) => (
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
            <span className="hp-cell-in">
              <span className="hp-cell-l" lang="he">
                {heNum(v)}
              </span>
              {item.hint ? <small className="hp-val">{v}</small> : null}
            </span>
          </button>
        ))}
      </div>
      {!item.hint && <ValuesHelp />}
    </>
  );
}

function Ashrei({ item, res, onAnswer }: { item: AshreiItem; res: Result; onAnswer: (ok: boolean) => void }) {
  const { t } = useI18n();
  const [phase, setPhase] = useState<'ready' | 'show' | 'gap' | 'tap'>('ready');
  useTopOn(phase === 'tap');
  const [shown, setShown] = useState(0);
  const [said, setSaid] = useState<number[]>([]);
  useShowResult(res);
  const ms = item.ms;
  // плитки — не в порядке ответа и не в порядке показа
  const tiles = useMemo(() => {
    const n = item.words.length;
    const idx = item.words.map((_, i) => i);
    for (let tries = 0; tries < 20; tries++) {
      for (let i = n - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [idx[i], idx[j]] = [idx[j], idx[i]];
      }
      const words = idx.map((i) => item.words[i]).join(' ');
      if (n < 3 || (words !== item.words.join(' ') && words !== [...item.words].reverse().join(' '))) break;
    }
    // из двух слов — любой порядок (как показывали — тоже): иначе ответ всегда «сначала левая»
    return idx;
  }, [item]);
  // слово — ms, потом пустое мгновение (новое слово видно как новое)
  useEffect(() => {
    if (phase === 'show') {
      const id = setTimeout(() => (shown + 1 >= item.words.length ? setPhase('tap') : setPhase('gap')), ms);
      return () => clearTimeout(id);
    }
    if (phase === 'gap') {
      const id = setTimeout(() => {
        setShown((n) => n + 1);
        setPhase('show');
      }, 250);
      return () => clearTimeout(id);
    }
  }, [phase, shown, item, ms]);
  const tap = (i: number) => {
    if (res || said.includes(i)) return;
    const s = [...said, i];
    setSaid(s);
    if (s.length === item.words.length) onAnswer(ashreiRight(item, s.map((x) => item.words[x])));
  };
  const want = (k: number) => item.words[item.words.length - 1 - k];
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
      ) : phase === 'show' || phase === 'gap' ? (
        <div className="hp-ash-show" aria-live="polite">
          {phase === 'show' ? (
            <span key={shown} className="hp-ash-word he" lang="he">
              {item.words[shown]}
            </span>
          ) : (
            <span className="hp-ash-word" aria-hidden="true">
              {' '}
            </span>
          )}
          <span className="hp-ash-count">
            {shown + 1} / {item.words.length}
          </span>
        </div>
      ) : (
        <>
          <p className="hp-ash-hint">{t('hp.ash.tap')}</p>
          <ol className="hp-ash-said" dir="rtl">
            {item.words.map((_, k) => (
              <li key={k} className={said[k] !== undefined ? (res ? (item.words[said[k]] === want(k) ? 'ok' : 'bad') : 'on') : ''}>
                {k === 0 && <small className="hp-ash-first">1</small>}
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

function Places({ item, res, onAnswer }: { item: PlacesItem; res: Result; onAnswer: (ok: boolean) => void }) {
  const { t } = useI18n();
  const [phase, setPhase] = useState<'ready' | 'show' | 'ask'>('ready');
  useTopOn(phase === 'ask' || phase === 'show');
  const [taps, setTaps] = useState<Record<string, number>>({});
  useShowResult(res);
  useEffect(() => {
    if (phase !== 'show') return;
    const id = setTimeout(() => setPhase('ask'), item.ms);
    return () => clearTimeout(id);
  }, [phase, item]);
  const asked = item.ask.filter((l) => taps[l] === undefined);
  const now = asked[0];
  const at = (i: number) => item.cells.find((c) => c.i === i);
  const tap = (i: number) => {
    if (phase !== 'ask' || res || !now || Object.values(taps).includes(i)) return;
    const next = { ...taps, [now]: i };
    setTaps(next);
    if (Object.keys(next).length === item.cells.length) onAnswer(placesRight(item, next));
  };
  const guess = (i: number) => Object.entries(taps).find(([, v]) => v === i)?.[0];
  return (
    <>
      <p className="hp-q">{t('hp.q.places', { n: item.cells.length })}</p>
      {phase === 'ready' ? (
        <div className="hp-ash-ready">
          <p>{t('hp.pl.ready', { n: item.cells.length })}</p>
          <button type="button" className="hp-btn" onClick={() => setPhase('show')} autoFocus>
            {t('hp.pl.go')}
          </button>
        </div>
      ) : (
        <>
          <p className="hp-pl-ask" aria-live="polite">
            {phase === 'show' ? (
              t('hp.pl.look')
            ) : now && !res ? (
              <>
                {t('hp.pl.where')}{' '}
                <span className="he hp-pl-letter" lang="he">
                  {now}
                </span>
              </>
            ) : null}
          </p>
          <div className={`hp-pl-grid g${item.g}`} style={{ gridTemplateColumns: `repeat(${item.g}, 1fr)` }}>
            {Array.from({ length: item.g * item.g }, (_, i) => {
              const c = at(i);
              const g = guess(i);
              const showReal = phase === 'show' || !!res;
              const cls = res ? (c && taps[c.l] === i ? 'ok' : g ? 'bad' : c ? 'miss' : '') : g ? 'on' : '';
              return (
                <button key={i} type="button" className={`hp-pl-cell ${cls}`} disabled={phase !== 'ask' || !!res || !!g} onClick={() => tap(i)} aria-label={String(i + 1)}>
                  <span lang="he">{showReal ? (c?.l ?? '') : (g ?? '')}</span>
                  {res && g && g !== c?.l ? <small>{g}</small> : null}
                </button>
              );
            })}
          </div>
          {phase === 'ask' && !res && Object.keys(taps).length > 0 && (
            <button
              type="button"
              className="hp-undo"
              onClick={() => {
                const last = item.ask.filter((l) => taps[l] !== undefined).pop();
                if (!last) return;
                const n = { ...taps };
                delete n[last];
                setTaps(n);
              }}
            >
              ↶ {t('hp.ash.undo')}
            </button>
          )}
        </>
      )}
    </>
  );
}

function TermView({ x }: { x: { id: string; he: string; ru: string; en: string; de: string }; lang?: Lang }) {
  const { term } = useName();
  const name = term(x);
  return (
    <span className="hp-term">
      <span className="he" lang="he">
        {x.he}
      </span>
      {name !== x.he ? <small>{name}</small> : null}
    </span>
  );
}

function Analogy({ item, res, onAnswer }: { item: AnalogyItem; res: Result; onAnswer: (ok: boolean) => void }) {
  const { t, locale } = useI18n();
  const lang = locale as Lang;
  const [chose, setChose] = useState<number | null>(null);
  useShowResult(res);
  return (
    <>
      <p className="hp-q">{t('hp.q.analogy')}</p>
      <div className="hp-an">
        <div className="hp-an-pair">
          <TermView x={item.a} lang={lang} />
          <span className="hp-an-arrow" aria-hidden="true">
            <Arr />
          </span>
          <TermView x={item.b} lang={lang} />
        </div>
        <p className="hp-an-as">{t('hp.an.as')}</p>
        <div className="hp-an-pair">
          <TermView x={item.c} lang={lang} />
          <span className="hp-an-arrow" aria-hidden="true">
            <Arr />
          </span>
          {res ? <TermView x={item.options[item.answer]} lang={lang} /> : <span className="hp-term hp-qm">?</span>}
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
            <TermView x={x} lang={lang} />
          </button>
        ))}
      </div>
    </>
  );
}

function Odd({ item, res, onAnswer }: { item: OddItem; res: Result; onAnswer: (ok: boolean) => void }) {
  const { t, locale } = useI18n();
  const lang = locale as Lang;
  const [chose, setChose] = useState<number | null>(null);
  useShowResult(res);
  return (
    <>
      <p className="hp-q">{t('hp.q.odd')}</p>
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
            <TermView x={x} lang={lang} />
          </button>
        ))}
      </div>
    </>
  );
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** название термина на языке страницы: украинскому — свои (`UK`), иначе — язык контента */
/** фаза задания на память началась — шапка и поле на экране (страница могла остаться прокрученной вниз) */
function useTopOn(on: boolean) {
  useEffect(() => {
    if (on) document.querySelector('.hp-run')?.scrollIntoView({ block: 'start' });
  }, [on]);
}

function useName() {
  const { locale, ui } = useI18n();
  const lang = locale as Lang;
  return {
    // на иврите название — само слово (перевода под ним нет)
    term: (x: { id?: string; he?: string; ru: string; en: string; de: string }) => (ui === 'he' && x.he) || (ui === 'uk' && x.id && UK[x.id]) || x[lang],
    label: (key: string, t: { ru: string; en: string; de: string }) => (ui === 'he' && HE[key]) || (ui === 'uk' && UK[key]) || t[lang],
  };
}

function Explain({ item, t }: { item: Item; t: T }) {
  const name = useName();
  if (item.kind === 'matrix') {
    const rows = [0, 1, 2].map((r) => item.cells.slice(r * 3, r * 3 + 3));
    const gem = item.rule === 'sum' || item.rule === 'diff';
    const op = item.rule === 'sum' ? '+' : '−';
    return (
      <div className="hp-expl">
        <p>
          {t(`hp.rule.${item.rule}`, { a: item.a ?? 0, b: item.b ?? 0 })}
          {item.cells.some((c) => c.n > 1) && item.rule !== 'latin' && item.rule !== 'latin2' ? ` ${t('hp.rule.counts')}` : ''}
        </p>
        <ol className="hp-expl-rows">
          {rows.map((r, i) => (
            <li key={i} className={i === 2 ? 'last' : ''}>
              <bdi className="he" lang="he" dir="rtl">
                {r.map((c) => c.l.repeat(c.n)).join(gem ? ' ' : ' ← ')}
              </bdi>
              {gem ? (
                <bdi className="hp-expl-sum" dir="ltr">
                  {VALUE[r[0].l]} {op} {VALUE[r[1].l]} = {VALUE[r[2].l]}
                </bdi>
              ) : null}
            </li>
          ))}
        </ol>
      </div>
    );
  }
  if (item.kind === 'series') {
    const ans = item.options[item.answer];
    return (
      <div className="hp-expl">
        <p>{t(`hp.rule.s.${item.rule}`, { a: item.a, b: item.b })}</p>
        <p dir="ltr" className="hp-expl-sum">
          {[...item.shown, ans].join(' → ')}
        </p>
      </div>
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
  if (item.kind === 'places') return <p className="hp-expl">{t('hp.pl.expl')}</p>;
  if (item.kind === 'odd') {
    const x = item.options[item.answer];
    const catOfTerm = (id: string) => CATEGORIES.find((c) => c.terms.some((y) => y.id === id));
    return (
      <div className="hp-expl">
        <p>
          {t('hp.odd.expl', { odd: name.term(x), other: name.label(`cat:${item.other}`, categoryOf(item.other).t), cat: name.label(`cat:${item.cat}`, categoryOf(item.cat).t) })}
        </p>
        <p className="hp-why-h">{t('hp.why.odd')}</p>
        <ul className="hp-why">
          {item.options.map((o) => {
            const c = catOfTerm(o.id)!;
            return (
              <li key={o.id} className={o.id === x.id ? 'on' : ''}>
                <bdi>{cap(name.term(o))}</bdi> — {name.label(`cat:${c.id}`, c.t)}
              </li>
            );
          })}
        </ul>
        <Sources refs={[...(CAT_SRC[item.cat] ?? []), ...(CAT_SRC[item.other] ?? [])]} t={t} />
      </div>
    );
  }
  const rel = relationOf(item.rel);
  const d = item.options[item.answer];
  // пара связи с этими терминами (в задании «обратно» — переставлены)
  const pairWith = (u: string, v?: string) => rel.pairs.find((p) => p.some((z) => z.id === u) && (!v || p.some((z) => z.id === v)));
  const srcOf = (u: string, v: string) => {
    const p = pairWith(u, v);
    return p ? PAIR_SRC[`${rel.id}:${p[0].id}`] ?? [] : [];
  };
  const why = item.options
    .filter((o) => o.id !== d.id)
    .map((o) => {
      // в обратную сторону: «Авраґам → Ицхак», а спрашивали «Ицхак → ?»
      if (pairWith(o.id, item.c.id)) return t('hp.an.wrongRev', { o: cap(name.term(o)), c: name.term(item.c) });
      const p = pairWith(o.id);
      if (!p) return t('hp.an.wrongNone', { o: cap(name.term(o)), c: name.term(item.c) });
      const other = p[0].id === o.id ? p[1] : p[0];
      return t('hp.an.wrong', { o: cap(name.term(o)), x: name.term(other), c: name.term(item.c) });
    });
  return (
    <div className="hp-expl">
      <p>
        {t('hp.an.rel', { rel: name.label(`rel:${rel.id}`, rel.t) })}
        {item.back ? ` ${t('hp.an.back')}` : ''}
      </p>
      <ul className="hp-expl-rows">
        <li>
          <bdi>{cap(name.term(item.a))}</bdi> <Arr /> <bdi>{name.term(item.b)}</bdi>
        </li>
        <li className="last">
          <bdi>{cap(name.term(item.c))}</bdi> <Arr /> <bdi>{name.term(d)}</bdi>
        </li>
      </ul>
      <p className="hp-why-h">{t('hp.why.an')}</p>
      <ul className="hp-why">
        {why.map((w, i) => (
          <li key={i}>{w}</li>
        ))}
      </ul>
      <Sources refs={[...srcOf(item.a.id, item.b.id), ...srcOf(item.c.id, d.id)]} t={t} />
    </div>
  );
}

/** источники ответа (src/chochma/sources.ts) — ссылками; и честно: раввином пока не проверено */
function Sources({ refs, t }: { refs: string[]; t: T }) {
  const { locale } = useI18n();
  const uniq = [...new Set(refs)];
  if (!uniq.length) return null;
  return (
    <p className="hp-src">
      <b>{t(uniq.length > 1 ? 'hp.srcs' : 'hp.src')}:</b>{' '}
      {uniq.map((r, i) => {
        const x = srcLabel(r, locale);
        return (
          <span key={r}>
            {i ? ' · ' : ''}
            <a href={x.href} target={x.href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer">
              {x.label}
            </a>
          </span>
        );
      })}
      <small> · {t('hp.unchecked')}</small>
    </p>
  );
}

// ——— входная диагностика знаний (src/core/chochmaDiag.ts) ———
const LEVEL_KEY = ['hp.dg.lv0', 'hp.dg.lv1', 'hp.dg.lv2', 'hp.dg.lv3'] as const;

/** вариант ответа диагностики */
function DOptView({ o }: { o: DOpt }) {
  const { locale } = useI18n();
  if (o.k === 'term') return <TermView x={o.x} />;
  if (o.k === 'n') return <b className="hp-dg-n">{o.n}</b>;
  if (o.k === 'read') return <span className="hp-dg-read">{readHebrew(o.w, (locale === 'en' || locale === 'de' ? locale : 'ru') as Lang)}</span>;
  return (
    <span className="he hp-dg-he" lang="he" dir="rtl">
      {o.s}
    </span>
  );
}

/** подпись вопроса: что спрашивают */
function DPrompt({ q, t }: { q: DQ; t: T }) {
  const { locale } = useI18n();
  const name = useName();
  const term = (x: Term) => name.term(x);
  const ln = (l?: string) => letterName(l ?? '', locale as Lang);
  const line = (q.line ?? []).map((w, i) => (i === q.blank ? '＿＿' : w)).join(' ');
  switch (q.kind) {
    case 'letterName':
      return <p className="hp-q">{t('hp.dg.q.letterName', { name: ln(q.a) })}</p>;
    case 'letterValue':
    case 'heNum':
      return (
        <>
          <p className="hp-q">{t(`hp.dg.q.${q.kind}`)}</p>
          <p className="hp-dg-show he" lang="he" dir="rtl">
            {q.show}
          </p>
        </>
      );
    case 'month':
    case 'symbol':
    case 'nextMonth':
      return <p className="hp-q">{t(`hp.dg.q.${q.kind}`, { x: term(q.x!) })}</p>;
    case 'group':
      return <p className="hp-q">{t('hp.dg.q.group', { cat: name.label(`cat:${q.cat}`, categoryOf(q.cat!).t) })}</p>;
    case 'rel':
      return (
        <>
          <p className="hp-q">{t('hp.dg.q.rel', { rel: name.label(`rel:${q.rel}`, relationOf(q.rel!).t) })}</p>
          <div className="hp-an-pair">
            <TermView x={q.x!} />
            <span className="hp-an-arrow" aria-hidden="true">
              <Arr />
            </span>
            <span className="hp-term hp-qm">?</span>
          </div>
        </>
      );
    case 'nextWord':
    case 'missing':
    case 'nextLine':
      return (
        <>
          <p className="hp-q">{t(`hp.dg.q.${q.kind}`)}</p>
          <p className="hp-ash-line he" lang="he" dir="rtl">
            {line}
            {q.kind === 'nextWord' ? ' …' : ''}
          </p>
          <p className="hp-dg-ref">{t('hp.dg.ref', { ref: q.ref ?? '' })}</p>
        </>
      );
    case 'nth':
      return (
        <>
          <p className="hp-q">{t('hp.dg.q.nth', { n: q.n ?? 2 })}</p>
          <p className="hp-dg-show he" lang="he" dir="rtl">
            {q.show}
          </p>
        </>
      );
    case 'read':
      return (
        <>
          <p className="hp-q">{t('hp.dg.q.read')}</p>
          <p className="hp-dg-show he" lang="he" dir="rtl">
            {q.show}
          </p>
        </>
      );
    case 'has':
      return <p className="hp-q">{t('hp.dg.q.has', { a: `${q.a} (${ln(q.a)})`, b: `${q.b} (${ln(q.b)})` })}</p>;
  }
}

/**
 * `#/chochma/diag[/<блок>]` — входная диагностика: блоки по очереди (можно частями — итог блока сохраняется сразу) или один
 * блок (пересдать). Уровень знаний — отдельно от уровней заданий.
 */
function DiagRun({ only, store, save, onClose }: { only?: KBlock; store: ChStore; save: (s: ChStore) => void; onClose: () => void }) {
  const { t } = useI18n();
  // по очереди — блоки без итога; один блок — его
  // список — на весь заход: сохранённый итог блока не сдвигает очередь
  const [todo] = useState(() => (only ? [only] : KBLOCKS.filter((b) => !store.kp?.[b])));
  const [bi, setBi] = useState(0);
  const [ans, setAns] = useState<DAns[]>([]);
  const [seen, setSeen] = useState<string[]>([]);
  const [chose, setChose] = useState<number | null>(null);
  const [done, setDone] = useState<number | null>(null);
  const [seed] = useState(newSeed);
  const block = todo[bi] as Block | undefined;
  const step = diagStep(ans);
  const q = useMemo(() => (block && 'level' in step ? makeDQ(block, step.level, seed + ans.length * 31 + bi * 1009, seen) : null), [block, ans.length, bi]);

  if (!block)
    return (
      <section className="hp-end">
        <h2>{t('hp.dg.allDone')}</h2>
        <KnowledgeList store={store} t={t} />
        <div className="hp-end-btns">
          <button type="button" className="hp-btn" onClick={onClose} autoFocus>
            {t('hp.toCourse')} <Arr />
          </button>
        </div>
      </section>
    );

  if (done !== null)
    return (
      <section className="hp-end">
        <p className="tk-kicker">{t('hp.dg.blockOf', { n: bi + 1, total: todo.length })}</p>
        <h2>
          {t(`hp.dg.b.${block}`)} — {t(LEVEL_KEY[done])}
        </h2>
        <p className="hp-end-p">{t(`hp.dg.res.${block}.${done as 0 | 1 | 2 | 3}`)}</p>
        <div className="hp-end-btns">
          {bi + 1 < todo.length ? (
            <button
              type="button"
              className="hp-btn"
              autoFocus
              onClick={() => {
                setBi(bi + 1);
                setAns([]);
                setSeen([]);
                setDone(null);
              }}
            >
              {t('hp.dg.nextBlock', { b: t(`hp.dg.b.${todo[bi + 1]}`) })} <Arr />
            </button>
          ) : null}
          <button type="button" className={`hp-btn${bi + 1 < todo.length ? ' ghost' : ''}`} onClick={onClose}>
            {bi + 1 < todo.length ? t('hp.dg.later') : t('hp.toCourse')}
          </button>
        </div>
      </section>
    );

  if (!q) return null;
  const answered = chose !== null;
  const right = chose === q.answer;
  const next = () => {
    const a: DAns[] = [...ans, [q.level, right]];
    const s = diagStep(a);
    setChose(null);
    if ('result' in s) {
      save(setKnowledge(store, block, s.result));
      setDone(s.result);
      feedback('finish');
      return;
    }
    setSeen([...seen, q.key]);
    setAns(a);
  };
  return (
    <section className="hp-run hp-dg">
      <div className="hp-run-top">
        <button type="button" className="hp-x" onClick={onClose} aria-label={t('hp.close')}>
          ✕
        </button>
        <span className="hp-run-name">
          {BLOCK_LETTER[block]} · {t(`hp.dg.b.${block}`)}
        </span>
        <span className="hp-dg-step">{t('hp.dg.blockOf', { n: bi + 1, total: todo.length })}</span>
      </div>
      {ans.length === 0 && !answered ? <p className="hp-intro">{t(`hp.dg.intro.${block}`)}</p> : null}
      <DPrompt q={q} t={t} />
      <div className="hp-opts">
        {q.opts.map((o, i) => (
          <button
            key={optId(o)}
            type="button"
            disabled={answered}
            className={`hp-opt wide${answered && i === q.answer ? ' ok' : ''}${answered && i === chose && i !== q.answer ? ' bad' : ''}`}
            onClick={() => {
              setChose(i);
              feedback(i === q.answer ? 'right' : 'wrong', 0);
            }}
          >
            <DOptView o={o} />
          </button>
        ))}
      </div>
      {answered && (
        <div className={`hp-res ${right ? 'ok' : 'bad'}`} role="status">
          <p className="hp-res-h">{right ? t('hp.right') : t('hp.dg.wrong')}</p>
          <button type="button" className="hp-btn" onClick={next} autoFocus>
            {t('hp.next')} <Arr />
          </button>
        </div>
      )}
    </section>
  );
}

/** «Мои знания Торы»: блоки и их уровни */
function KnowledgeList({ store, t, onRetake }: { store: ChStore; t: T; onRetake?: (b: KBlock) => void }) {
  return (
    <ul className="hp-kp">
      {KBLOCKS.map((b) => {
        const e = store.kp?.[b];
        return (
          <li key={b} className={e ? '' : 'none'}>
            <span className="hp-kp-l he" lang="he" aria-hidden="true">
              {BLOCK_LETTER[b]}
            </span>
            <span className="hp-kp-name">{t(`hp.dg.b.${b}`)}</span>
            <span className="hp-kp-lv">{e ? t(LEVEL_KEY[e[0]]) : t('hp.dg.notYet')}</span>
            <span className="hp-bar" aria-hidden="true">
              <span style={{ width: `${e ? (e[0] / DIAG_MAX) * 100 : 0}%` }} />
            </span>
            {onRetake ? (
              <button type="button" className="hp-kp-btn" onClick={() => onRetake(b)}>
                {e ? t('hp.dg.retake') : t('hp.dg.take')}
              </button>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
