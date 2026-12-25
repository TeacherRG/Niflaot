import { useEffect, useMemo, useRef, useState } from 'react';
import { PROFESSIONS, shuffled, type MashalCard, type ProId } from '../core/mashalRules';
import { feedback } from '../core/fx';
import './mashalQuest.css';

/**
 * «Профессиональная притча» квестом (владелец, 25.12.2026: «в чём квест?» → «Да» на пробный день 2): читатель — сам главный
 * герой одной истории из своей работы. Четыре сцены, в каждой — решение; неверное не кончает игру, а показывает, к чему
 * привело, и опасность растёт. Из каждой сцены в «журнал» уходит находка. Потом находки кладут на мысли главы: то, что
 * читатель сейчас пережил, и есть образы притчи. Дальше — где сравнение кончается, вывод и место в саду (13 дней — 13 мест).
 * Истории — public/maamarim/<маамар>/quest/<NN>.json; всё о Торе — из карточки дня (…/mashal/<NN>.json).
 */
export interface QuestOption {
  x: string;
  a: string;
}
export interface QuestScene {
  t: string;
  q: string;
  /** первое — верное */
  o: QuestOption[];
  clue: string;
}
export interface QuestStory {
  role: string;
  gauge: string;
  scenes: QuestScene[];
}
export interface QuestDay {
  day: number;
  /** в истории есть дверь под печатью (день 2) */
  door?: boolean;
  /** находка сцены i — образ пары map[i] карточки дня */
  map: number[];
  pro: Record<ProId, QuestStory>;
}

const NAMES: Record<ProId, string> = { dev: 'Программист', doctor: 'Врач', teacher: 'Учитель', engineer: 'Инженер', business: 'Предпри\u00ADниматель', home: 'Дом и семья' };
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
  return (
    <ol className="mq-garden" aria-label={`Сад: открыто ${open.length} из ${days}`}>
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

type Stage = 'start' | 'scene' | 'find' | 'limit' | 'end';

export function MashalQuest({ card, quest, total, done, where, onDone }: { card: MashalCard; quest: QuestDay; total: number; done: number[]; where: string; onDone?: () => void }) {
  const [pro, setPro] = useState<ProId | null>(null);
  const [stage, setStage] = useState<Stage>('start');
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
  const go = (s: Stage) => {
    moved.current = true;
    setStage(s);
    if (s === 'end') onDone?.();
  };
  const seals = (x: number) => (
    <p className="mq-seals" aria-label={`Находок: ${x} из ${n}`}>
      {card.pairs.map((_, k) => (
        <i key={k} className={k < x ? 'on' : ''} />
      ))}
      <span>
        Находки: {x} из {n}
      </span>
    </p>
  );

  if (stage === 'start' || !story || !scene)
    return (
      <div className="mq" ref={top}>
        <section className="mq-start">
          <Picture level={46} door={quest.door === true} dawn={false} open={false} label="Опасность" />
          <div className="mq-body">
            <h2 tabIndex={-1}>{quest.door ? 'Ночь. Дверь под печатью. Решать вам' : 'История началась. Решать вам'}</h2>
            <p>Вы окажетесь внутри одной истории из своей работы. В каждой сцене — ваше решение, и от него меняется то, что будет дальше. Находки соберёте в журнал — а потом увидите, что о них говорит глава.</p>
            <h3>Кто вы?</h3>
            <div className="mq-pros">
              {PROFESSIONS.map((p) => (
                <button key={p} type="button" onClick={() => start(p)}>
                  {NAMES[p]}
                </button>
              ))}
            </div>
            <p className="mq-small">{n} сцены · около 5 минут. Ошибиться можно: решение покажет, к чему привело, и вы решите заново.</p>
          </div>
        </section>
      </div>
    );

  return (
    <div className="mq" ref={top}>
      <div className="mq-bar">
        {stage === 'scene' ? seals(at + (ok ? 1 : 0)) : stage === 'find' ? seals(n) : <span />}
        <button type="button" className="mq-link" onClick={() => (setStage('start'), setPro(null))}>
          {NAMES[pro!]} · сменить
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
                  {last !== 0 && <p className="mq-small">Решите заново.</p>}
                </div>
              )}
              {ok && (
                <>
                  <p className="mq-clue">
                    <small>Находка в журнал</small>
                    {scene.clue}
                  </p>
                  <button type="button" className="mq-go" onClick={onward}>
                    {at < n - 1 ? 'Дальше' : 'Открыть главу'}
                  </button>
                </>
              )}
            </div>
          </div>
        </section>
      )}

      {stage === 'find' && (
        <section className="mq-card">
          <h2 tabIndex={-1}>{joined < n ? 'Глава говорит о том, что вы сейчас пережили' : 'Всё сошлось'}</h2>
          <figure className="mq-quote">
            <blockquote className="he" lang="he" dir="rtl">
              {card.mashal.he}
            </blockquote>
            <figcaption>
              {card.mashal.tr}
              <small>{where}</small>
            </figcaption>
          </figure>
          <p className="mq-t">{card.mashal.text}</p>
          <p className="mq-task">{joined < n ? 'Положите к каждой мысли главы свою находку.' : 'Каждая ваша находка — образ того, о чём говорит глава.'}</p>
          <ol className="mq-board">
            {card.pairs.map((p, k) => (
              <li key={k} className={k < joined ? 'done' : k === joined ? 'now' : ''}>
                <p>
                  <b>{p.m}</b>
                  <span>{p.n}</span>
                </p>
                {k < joined ? (
                  <p className="mq-slot got">
                    <small>В вашей истории</small>
                    {finds[k].text}
                  </p>
                ) : k === joined ? (
                  <p className="mq-slot">Какая находка — об этом?</p>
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
                  {bad.length ? 'Эта находка — о другой мысли. Попробуйте ещё.' : '\u00a0'}
                </p>
              </>
            ) : (
              <button type="button" className="mq-go" onClick={() => go('limit')}>
                {card.break.kind === 'said' ? 'Дальше — вопрос по главе' : 'Дальше — где сравнение кончается'}
              </button>
            )}
          </div>
        </section>
      )}

      {stage === 'limit' && (
        <section className="mq-card">
          <h2 tabIndex={-1}>{card.break.kind === 'said' ? 'Что сказано в главе?' : 'Где сравнение кончается?'}</h2>
          <p className="mq-t">{card.break.kind === 'said' ? 'Только одно из трёх сказано в главе. Какое?' : 'Всякое сравнение где-то кончается. Чего не хватает вашей истории рядом с тем, о чём говорит глава?'}</p>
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
                  <p className="mq-tr">{card.break.tr}</p>
                </div>
                <button type="button" className="mq-go" onClick={() => go('end')}>
                  Дальше — что взять с собой
                </button>
              </>
            ) : lim.no.length ? (
              <p className="mq-small">В главе этого нет. Подумайте ещё.</p>
            ) : null}
          </div>
        </section>
      )}

      {stage === 'end' && (
        <section className="mq-card">
          <h2 tabIndex={-1}>В саду открылось новое место</h2>
          <Garden days={total} open={[...new Set([...done, quest.day])]} now={quest.day} />
          <p className="mq-small">13 дней — 13 мест. «Я пришёл в Мой сад» — сад, в который возвращается его Хозяин.</p>
          <p className="mq-idea">{card.idea}</p>
          <h3>Шаг на сегодня</h3>
          <p className="mq-t">{card.life}</p>
          <p className="mq-small">
            {missed ? `Решений, которые пришлось менять: ${missed}. ` : 'Все решения — с первого раза. '}
            История и вывод — проекта Нифлаот, не слова маамара.
          </p>
          <h3>Прожить историю в другой роли</h3>
          <div className="mq-pros">
            {PROFESSIONS.filter((p) => p !== pro).map((p) => (
              <button key={p} type="button" onClick={() => start(p)}>
                {NAMES[p]}
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
