import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useI18n } from '../i18n';
import { useGameFocus } from '../core/gameFocus';
import { PROFESSIONS, shuffled, type MashalCard, type ProId } from '../core/mashalRules';
import { feedback } from '../core/fx';
import { clearQuestRun, type QuestDay, type QuestRun, type QuestStage } from '../core/mashalQuest';
import './mashalQuest.css';

/**
 * «Профессиональная притча» квестом (владелец, 25.12.2026: «в чём квест?» → «Да» на пробный день 2): читатель — сам главный
 * герой одной истории из своей работы. Четыре сцены, в каждой — решение; неверное не кончает игру, а показывает, к чему
 * привело, и опасность растёт. Из каждой сцены в «журнал» уходит находка. Потом находки кладут на мысли главы: то, что
 * читатель сейчас пережил, и есть образы притчи. Дальше — где сравнение кончается, вывод и место в саду (13 дней — 13 мест).
 * Истории — public/maamarim/<маамар>/quest/<NN>.json; всё о Торе — из карточки дня (…/mashal/<NN>.json).
 */
/** насколько высока опасность в сцене: пока решают и когда решили верно */
/** насколько высока опасность в сцене i из n; у последней сцены дня с дверью (день 2) уже утро */
const rise = (i: number, n: number, dawn: boolean) => (dawn && i === n - 1 ? 10 : 42 + Math.round((40 * i) / Math.max(1, n - 1)));
const calm = (i: number, n: number) => (i === n - 1 ? 0 : i === n - 2 ? 22 : 50);

/** Ночь, дом с огнями, подступающая опасность и дверь под печатью: одна картина на все профессии, меняется от решений */
function Picture({ level, door, dawn, open, label }: { level: number; door: boolean; dawn: boolean; open: boolean; label: string }) {
  const y = 132 - level * 0.92;
  return (
    <figure className={`mq-pic${dawn ? ' dawn' : ''}`}>
      <svg viewBox="0 0 360 140" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <circle className="mq-orb" cx="58" cy="32" r="13" />
        {!dawn && [[110, 18], [150, 34], [205, 14], [252, 30], [318, 20], [24, 62]].map(([x, z]) => <circle key={x} className="mq-star" cx={x} cy={z} r="1.3" />)}
        <path className="mq-hill" d="M0 118 Q90 70 180 74 T360 92 V140 H0Z" />
        <g className="mq-house">
          <path d="M150 76 V50 l22 -15 22 15 V76Z" />
          <rect className="mq-win" x="159" y="54" width="9" height="10" />
          <rect className="mq-win" x="176" y="54" width="9" height="10" />
        </g>
        <path className="mq-wave back" style={{ transform: `translateY(${y - 5}px)` }} d="M-60 8 q15 -9 30 0 t30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 V160 H-60Z" />
        <path className="mq-wave" style={{ transform: `translateY(${y}px)` }} d="M-80 8 q20 -10 40 0 t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 V160 H-80Z" />
        {door && (
          <g className={`mq-door${open ? ' open' : ''}`} transform="translate(246 44)">
            <path className="mq-glow" d="M-40 96 L4 6 H40 L84 96Z" />
            <rect className="mq-frame" x="0" y="0" width="44" height="60" rx="3" />
            <rect className="mq-leaf" x="4" y="4" width="36" height="56" />
            <circle className="mq-seal" cx="22" cy="31" r="9" />
          </g>
        )}
      </svg>
      <figcaption>
        <span>{label}</span>
        <i className="mq-meter" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(level)}>
          <b style={{ width: `${level}%` }} />
        </i>
      </figcaption>
    </figure>
  );
}

/** сад: 13 дней — 13 мест; пройденный день — место открыто */
function Garden({ days, open, now }: { days: number; open: number[]; now: number }) {
  const { t } = useI18n();
  return (
    <ol className="mq-garden" aria-label={t('pm.q.gardenA', { n: open.length, m: days })}>
      {Array.from({ length: days }, (_, k) => k + 1).map((d) => (
        <li key={d} className={open.includes(d) ? (d === now ? 'on now' : 'on') : ''}>
          <svg viewBox="0 0 40 46" aria-hidden="true">
            <path className="g" d="M4 42 h32" />
            <path className="s" d="M20 42 V22" />
            <path className="l" d={d % 3 === 0 ? 'M20 4 C34 14 32 28 20 28 C8 28 6 14 20 4Z' : d % 3 === 1 ? 'M20 5 a11 11 0 1 1 -.1 0Z' : 'M20 24 C6 24 4 12 10 7 C14 12 18 10 20 4 C22 10 26 12 30 7 C36 12 34 24 20 24Z'} />
          </svg>
          <small>{d}</small>
        </li>
      ))}
    </ol>
  );
}

export function MashalQuest({
  card,
  quest,
  total,
  done,
  where,
  saved,
  onRun,
  onDone,
  onStage,
  links,
}: {
  card: MashalCard;
  quest: QuestDay;
  total: number;
  /** пройденные дни маамара — открытые места сада */
  done: number[];
  /** откуда слова главы: подпись под цитатой */
  where: (part: number) => ReactNode;
  /** начатая и не законченная игра этого дня */
  saved?: Omit<QuestRun, 'k'> | null;
  onRun?: (r: Omit<QuestRun, 'k'>) => void;
  onDone?: () => void;
  onStage?: (s: QuestStage | 'start') => void;
  /** куда дальше: следующий день, глава, лист для печати */
  links?: ReactNode;
}) {
  const { t } = useI18n();
  const nameOf = (p: ProId) => t(`pm.pro.${p}`);
  const [pro, setPro] = useState<ProId | null>(null);
  const [stage, setStage] = useState<QuestStage | 'start'>('start');
  const [left, setLeft] = useState(saved ?? null);
  const [at, setAt] = useState(0);
  const [no, setNo] = useState<number[]>([]);
  const [last, setLast] = useState<number | null>(null);
  const [ok, setOk] = useState(false);
  const [missed, setMissed] = useState(0);
  const [joined, setJoined] = useState(0);
  const [bad, setBad] = useState<number[]>([]);
  const [lim, setLim] = useState<{ no: number[]; ok: boolean }>({ no: [], ok: false });
  const top = useRef<HTMLDivElement>(null);
  const answer = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  const story = pro ? quest.pro[pro] : null;
  const scene = story?.scenes[at];
  const opts = useMemo(() => (scene && pro ? shuffled(scene.o.map((o, k) => ({ ...o, k })), `${quest.day}:${pro}:${at}:q`) : []), [scene, pro, at, quest.day]);
  /** находки в порядке мыслей главы */
  const finds = story ? card.pairs.map((_, k) => ({ k, text: story.scenes[quest.map.indexOf(k)].clue, scene: quest.map.indexOf(k) })) : [];
  const hand = useMemo(() => shuffled(card.pairs.map((_, k) => k), `${quest.day}:hand`), [card, quest.day]);
  const limits = useMemo(() => shuffled([{ x: card.break.right, ok: true }, ...card.break.wrong.map((x) => ({ x, ok: false }))], `${quest.day}:limit`), [card, quest.day]);
  const n = card.pairs.length;
  const level = ok ? calm(at, n) : Math.min(97, rise(at, n, quest.door === true) + no.length * 7);

  useGameFocus(stage !== 'start' && stage !== 'end');
  useEffect(() => onStage?.(stage), [stage]); // eslint-disable-line react-hooks/exhaustive-deps
  // где остановились — на устройстве; законченную игру продолжать нечего
  useEffect(() => {
    if (pro && stage !== 'start' && stage !== 'end') onRun?.({ q: 1, pro, stage, at, ok, missed, joined, lim: lim.ok });
  }, [pro, stage, at, ok, missed, joined, lim.ok]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!moved.current) return;
    top.current?.scrollIntoView({ block: 'start' });
    top.current?.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
  }, [stage, at, pro]);
  // решение принято: его последствие видно на экране
  useEffect(() => {
    const el = answer.current;
    if (!el) return;
    const b = el.getBoundingClientRect();
    if (b.bottom > innerHeight - 12) el.scrollIntoView({ block: 'end', behavior: 'smooth' });
  }, [last, ok, lim, joined, bad]);

  const start = (p: ProId) => {
    moved.current = true;
    setPro(p);
    setStage('scene');
    setAt(0);
    setNo([]);
    setLast(null);
    setOk(false);
    setMissed(0);
    setJoined(0);
    setBad([]);
    setLim({ no: [], ok: false });
  };
  const resume = () => {
    if (!left) return;
    start(left.pro);
    setStage(left.stage);
    setAt(left.at);
    setOk(left.ok);
    setLast(left.ok ? 0 : null);
    setMissed(left.missed);
    setJoined(left.joined);
    setLim({ no: [], ok: left.lim });
  };
  /** «сменить»: к выбору роли; начатую историю можно продолжить оттуда же */
  const swap = () => {
    moved.current = true;
    if (pro && stage !== 'end' && stage !== 'start') setLeft({ q: 1, pro, stage, at, ok, missed, joined, lim: lim.ok });
    setStage('start');
    setPro(null);
  };
  const choose = (k: number) => {
    if (ok || no.includes(k)) return;
    setLast(k);
    if (k === 0) setOk(true);
    else {
      setNo([...no, k]);
      setMissed((x) => x + 1);
    }
    feedback(k === 0 ? 'right' : 'wrong', at + 1);
  };
  const onward = () => {
    if (at < n - 1) setAt(at + 1);
    else setStage('find');
    setNo([]);
    setLast(null);
    setOk(false);
  };
  const put = (k: number) => {
    if (k === joined) {
      setJoined(joined + 1);
      setBad([]);
      feedback(joined + 1 === card.pairs.length ? 'pair' : 'right', joined + 1);
    } else {
      setBad((x) => (x.includes(k) ? x : [...x, k]));
      feedback('wrong');
    }
  };
  const go = (s: QuestStage) => {
    moved.current = true;
    setStage(s);
    if (s === 'end') {
      clearQuestRun();
      setLeft(null);
      onDone?.();
    }
  };
  const seals = (x: number) => (
    <p className="mq-seals" aria-label={t('pm.q.finds', { n: x, m: n })}>
      {card.pairs.map((_, k) => (
        <i key={k} className={k < x ? 'on' : ''} />
      ))}
      <span>{t('pm.q.finds', { n: x, m: n })}</span>
    </p>
  );

  if (stage === 'start' || !story || !scene)
    return (
      <div className="mq" ref={top}>
        <section className="mq-start">
          <Picture level={46} door={quest.door === true} dawn={false} open={false} label={t('pm.q.danger')} />
          <div className="mq-body">
            <h2 tabIndex={-1}>{t(quest.door ? 'pm.q.hDoor' : 'pm.q.h')}</h2>
            <p>{t('pm.q.p')}</p>
            {left && (
              <button type="button" className="mq-go" onClick={resume}>
                {t('pm.q.resume', { name: nameOf(left.pro) })}
              </button>
            )}
            <h3>{t(left ? 'pm.q.orNew' : 'pm.q.who')}</h3>
            <div className="mq-pros">
              {PROFESSIONS.map((p) => (
                <button key={p} type="button" onClick={() => start(p)}>
                  {nameOf(p)}
                </button>
              ))}
            </div>
            <p className="mq-small">{t('pm.q.len', { n })}</p>
          </div>
        </section>
      </div>
    );

  return (
    <div className="mq" ref={top}>
      <div className="mq-bar">
        {stage === 'scene' ? seals(at + (ok ? 1 : 0)) : stage === 'find' ? seals(n) : <span />}
        <button type="button" className="mq-link" onClick={swap}>
          {nameOf(pro!)} · {t('pm.pro.swap')}
        </button>
      </div>

      {stage === 'scene' && (
        <section className="mq-scene" key={at}>
          <Picture level={level} door={quest.door === true && at >= 2} dawn={at === n - 1 && (quest.door === true || ok)} open={at === 2 && ok} label={story.gauge} />
          <div className="mq-body">
            {at === 0 && <p className="mq-role">{story.role}</p>}
            <p className="mq-t">{scene.t}</p>
            <h2 tabIndex={-1}>{scene.q}</h2>
            <div className="mq-opts">
              {opts.map((o) => (
                <button key={o.k} type="button" className={ok ? (o.k === 0 ? 'yes' : 'off') : no.includes(o.k) ? 'tried' : ''} aria-disabled={ok || no.includes(o.k)} onClick={() => choose(o.k)}>
                  {o.x}
                </button>
              ))}
            </div>
            <div ref={answer} role="status">
              {last !== null && (
                <div className={`mq-after${last === 0 ? ' ok' : ''}`} key={last}>
                  <p>{scene.o[last].a}</p>
                  {last !== 0 && <p className="mq-small">{t('pm.q.again')}</p>}
                </div>
              )}
              {ok && (
                <>
                  <p className="mq-clue">
                    <small>{t('pm.q.find')}</small>
                    {scene.clue}
                  </p>
                  <button type="button" className="mq-go" onClick={onward}>
                    {t(at < n - 1 ? 'pm.q.next' : 'pm.q.open')}
                  </button>
                </>
              )}
            </div>
          </div>
        </section>
      )}

      {stage === 'find' && (
        <section className="mq-card">
          <h2 tabIndex={-1}>{t(joined < n ? 'pm.q.findH' : 'pm.q.findDoneH')}</h2>
          <figure className="mq-quote">
            <blockquote className="he" lang="he" dir="rtl">
              {card.mashal.he}
            </blockquote>
            <figcaption>
              {card.mashal.tr}
              <small>{where(card.mashal.part)}</small>
            </figcaption>
          </figure>
          <p className="mq-t">{card.mashal.text}</p>
          <p className="mq-task">{t(joined < n ? 'pm.q.task' : 'pm.q.taskDone')}</p>
          <ol className="mq-board">
            {card.pairs.map((p, k) => (
              <li key={k} className={k < joined ? 'done' : k === joined ? 'now' : ''}>
                <p>
                  <b>{p.m}</b>
                  <span>{p.n}</span>
                </p>
                {k < joined ? (
                  <p className="mq-slot got">
                    <small>{t('pm.q.yours')}</small>
                    {finds[k].text}
                  </p>
                ) : k === joined ? (
                  <p className="mq-slot">{t('pm.q.slot')}</p>
                ) : null}
              </li>
            ))}
          </ol>
          <div ref={answer}>
            {joined < n ? (
              <>
                <div className="mq-opts hand">
                  {hand
                    .filter((k) => k >= joined)
                    .map((k) => (
                      <button key={k} type="button" className={bad.includes(k) ? 'tried' : ''} onClick={() => put(k)}>
                        {finds[k].text}
                      </button>
                    ))}
                </div>
                <p className="mq-small" role="status">
                  {bad.length ? t('pm.q.no') : '\u00a0'}
                </p>
              </>
            ) : (
              <button type="button" className="mq-go" onClick={() => go('limit')}>
                {t('pm.go.break')}
              </button>
            )}
          </div>
        </section>
      )}

      {stage === 'limit' && (
        <section className="mq-card">
          <h2 tabIndex={-1}>{t(card.break.kind === 'said' ? 'pm.break.h.said' : 'pm.step.4')}</h2>
          <p className="mq-t">{t(card.break.kind === 'said' ? 'pm.break.lead.said' : 'pm.q.limit')}</p>
          <div className="mq-opts">
            {limits.map((o, k) => (
              <button
                key={k}
                type="button"
                className={lim.ok ? (o.ok ? 'yes' : 'off') : lim.no.includes(k) ? 'tried' : ''}
                aria-disabled={lim.ok || lim.no.includes(k)}
                onClick={() => {
                  if (lim.ok || lim.no.includes(k)) return;
                  feedback(o.ok ? 'right' : 'wrong');
                  setLim(o.ok ? { ...lim, ok: true } : { ...lim, no: [...lim.no, k] });
                }}
              >
                {o.x}
              </button>
            ))}
          </div>
          <div ref={answer} role="status">
            {lim.ok ? (
              <>
                <div className="mq-quote">
                  <p>{card.break.why}</p>
                  <blockquote className="he" lang="he" dir="rtl">
                    {card.break.he}
                  </blockquote>
                  <p className="mq-tr">
                    {card.break.tr}
                    <small>{where(card.break.part)}</small>
                  </p>
                </div>
                <button type="button" className="mq-go" onClick={() => go('end')}>
                  {t('pm.go.life')}
                </button>
              </>
            ) : lim.no.length ? (
              <p className="mq-small">{t('pm.break.no')}</p>
            ) : null}
          </div>
        </section>
      )}

      {stage === 'end' && (
        <section className="mq-card">
          <h2 tabIndex={-1}>{t('pm.q.gardenH')}</h2>
          <Garden days={total} open={[...new Set([...done, quest.day])]} now={quest.day} />
          <p className="mq-small">{t('pm.q.gardenP', { m: total })}</p>
          <p className="mq-idea">{card.idea}</p>
          <h3>{t('pm.life.step')}</h3>
          <p className="mq-t">{card.life}</p>
          <p className="mq-small">
            {missed ? t('pm.q.missed', { n: missed }) : t('pm.q.clean')} {t('pm.q.note')}
          </p>
          {links}
          <h3>{t('pm.q.other')}</h3>
          <div className="mq-pros">
            {PROFESSIONS.filter((p) => p !== pro).map((p) => (
              <button key={p} type="button" onClick={() => start(p)}>
                {nameOf(p)}
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
