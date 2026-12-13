import { useEffect, useMemo, useState } from 'react';
import { useI18n } from '../i18n';
import { TopBar, usePageShareText } from './TopBar';
import { Colophon } from './Colophon';
import ru from '../mezuzah/ru';
import en from '../mezuzah/en';
import de from '../mezuzah/de';
import { MZ_BLESSING, MZ_VERSE, type MezuzahText } from '../mezuzah/types';
import { markStudied } from '../core/habit';

const TEXTS = { ru, en, de };

/**
 * Порядок — как ставят мезузу: что это, кто обязан, какую купить, где нужна; потом сторона, высота, футляр,
 * благословение; потом проверка, переезд, вопросы и сложные случаи. Плитки и разделы идут одинаково.
 */
const STAGES: string[][] = [
  ['mitzvah', 'who', 'buy', 'where'],
  ['side', 'height', 'case', 'blessing'],
  ['check', 'online', 'moving'],
  ['qa', 'cases'],
];
const ORDER = STAGES.flat();

/** Тема вопросов и ответов (номер в tx.qa) к разделу — «Вопросы по теме». */
const QA_OF: Record<string, number> = { who: 0, buy: 0, where: 1, side: 2, height: 2, blessing: 3, check: 4, moving: 5, case: 7 };

/** Буквы для поиска: без регистра, ё = е, без огласовок. */
const norm = (s: string) =>
  s
    .replace(/<[^>]+>/g, ' ')
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[֑-ׇ]/g, '');

/** Значки плиток — простые линии, 24 × 24. */
const ICONS: Record<string, React.ReactNode> = {
  mitzvah: <path d="M7 4h10v16H7zM5 4h4M15 20h4M10 8h4M10 11h4M10 14h3" />,
  who: (
    <>
      <path d="M4 11 12 4l8 7M6 10v10h12V10M9 19c.5-2 1.6-3 3-3s2.5 1 3 3" />
      <circle cx="12" cy="13" r="2" />
    </>
  ),
  buy: <path d="M8 3h8v18H8zM11 7h2M10.5 10h3m-4 5 2 2 3.5-4" />,
  where: <path d="M3 21V9l9-6 9 6v12M3 21h18M10 21v-6h4v6" />,
  side: <path d="M5 21V4h12v17M14 8v6M7 13h4m-1.5-1.5L11 13l-1.5 1.5" />,
  height: <path d="M6 21V3h12v18M15 6v5M21 3v18M20 3h2M20 9h2M20 21h2" />,
  case: <path d="M10 3h4a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 9h2v3" />,
  blessing: <path d="M12 3v3M5.6 5.6l2 2M18.4 5.6l-2 2M3 12h3M18 12h3M8 21c0-4 1.8-7 4-7s4 3 4 7" />,
  check: (
    <>
      <circle cx="10.5" cy="10.5" r="6" />
      <path d="m15 15 6 6m-13-10.5 2 2 3-3.5" />
    </>
  ),
  moving: (
    <>
      <path d="M3 7h11v10H3zM14 10h4l3 3v4h-7" />
      <circle cx="7" cy="18" r="1.6" />
      <circle cx="17" cy="18" r="1.6" />
    </>
  ),
  online: (
    <>
      <rect x="6" y="2.5" width="12" height="19" rx="2.5" />
      <path d="M10 18.5h4M9.5 10.5l2 2 3.5-4" />
    </>
  ),
  qa: <path d="M4 5h16v11H9l-5 4zM10 9a2 2 0 1 1 2.5 1.9c-.4.1-.5.4-.5.8V12M12 14.2v.1" />,
  cases: <path d="M12 3v18M5 7h14M5 7 2.5 13h5zM19 7l-2.5 6h5zM8 21h8" />,
};

const Icon = ({ id }: { id: string }) => (
  <svg className="mz-ico" viewBox="0 0 24 24" aria-hidden="true">
    {ICONS[id]}
  </svg>
);

/** Номер-метка на схеме. */
const Mark = ({ x, y, n }: { x: number; y: number; n: number }) => (
  <g className="mz-f-mark">
    <circle cx={x} cy={y} r="10" />
    <text x={x} y={y + 4.5}>
      {n}
    </text>
  </g>
);

/** Схема с подписями списком под ней (текст не в картинке — не вылезает и переводится). */
function Figure({ title, legend, children }: { title: string; legend: string[]; children: React.ReactNode }) {
  return (
    <figure className="mz-fig">
      <svg viewBox="0 0 300 250" role="img" aria-label={`${title}: ${legend.join('; ')}`}>
        {children}
      </svg>
      <figcaption>
        <b>{title}</b>
        <ol>
          {legend.map((l, i) => (
            <li key={i}>{l}</li>
          ))}
        </ol>
      </figcaption>
    </figure>
  );
}

/** Вид снаружи: верхняя треть проёма, тефах от перекладины, правый косяк, наклон верхом внутрь. */
function FrontFigure({ f }: { f: MezuzahText['ui']['fig'] }) {
  return (
    <Figure title={f.front} legend={[f.third, f.tefach, f.right, f.tilt]}>
      <rect x="0" y="0" width="300" height="250" className="mz-f-wall" />
      <rect x="70" y="20" width="120" height="230" className="mz-f-open" />
      <path d="M58 250V8h144v242" className="mz-f-frame" />
      <path d="M70 93h120" className="mz-f-guide" />
      {/* верхняя треть проёма */}
      <path d="M240 20v73M234 20h12M234 93h12" className="mz-f-dim" />
      <Mark x={262} y={56} n={1} />
      {/* тефах от перекладины */}
      <path d="M181 20v28M176 20h10M176 48h10" className="mz-f-dim" />
      <Mark x={160} y={34} n={2} />
      {/* мезуза: верх — к проёму, то есть внутрь */}
      <g transform="rotate(-12 195.5 71)">
        <rect x="191" y="49" width="9" height="44" rx="3" className="mz-f-mz" />
      </g>
      <path d="M144 76h40" className="mz-f-lead" />
      <Mark x={132} y={76} n={3} />
      <path d="M218 108l-17-17" className="mz-f-lead" />
      <Mark x={226} y={116} n={4} />
      {/* входящий */}
      <path d="M130 238v-40m-8 10 8-10 8 10" className="mz-f-arrow" />
    </Figure>
  );
}

/** Вид сверху (ґекер цир): дверь открывается в верхнюю комнату — мезуза справа от входящего в неё. */
function PlanFigure({ f }: { f: MezuzahText['ui']['fig'] }) {
  return (
    <Figure title={f.plan} legend={[f.inner, f.outer, f.hinge, f.enter, f.right]}>
      <rect x="0" y="0" width="300" height="121" className="mz-f-in" />
      <rect x="0" y="129" width="300" height="121" className="mz-f-wall" />
      <path d="M0 125h95M205 125h95" className="mz-f-wallline" />
      <path d="M95 125V18" className="mz-f-door" />
      <path d="M95 18a107 107 0 0 1 107 107" className="mz-f-swing" />
      <circle cx="95" cy="125" r="4.5" className="mz-f-hinge" />
      <rect x="203" y="114" width="9" height="22" rx="3" className="mz-f-mz" />
      <circle cx="150" cy="200" r="10" className="mz-f-man" />
      <path d="M150 184v-44m-8 10 8-10 8 10" className="mz-f-arrow" />
      <Mark x={36} y={40} n={1} />
      <Mark x={36} y={214} n={2} />
      <Mark x={72} y={150} n={3} />
      <Mark x={176} y={206} n={4} />
      <path d="M232 101l-17 13" className="mz-f-lead" />
      <Mark x={242} y={94} n={5} />
    </Figure>
  );
}

/** Почта и Telegram-бот для онлайн-проверки мезуз. */
const MAIL = 'office@niflaot.app';
const BOT = 'Ashgaha_bot';
function Contacts({ o }: { o: MezuzahText['ui']['online'] }) {
  return (
    <div className="mz-contacts">
      <div className="mz-contacts-row">
        <a className="mz-cbtn mail" href={`mailto:${MAIL}?subject=${encodeURIComponent(o.h)}`}>
          ✉ {o.mail}
          <small>{MAIL}</small>
        </a>
        <a className="mz-cbtn tg" href={`https://t.me/${BOT}`} target="_blank" rel="noopener noreferrer">
          ✈ {o.bot}
          <small>@{BOT}</small>
        </a>
      </div>
      <p className="mz-phone">{o.phone}</p>
    </div>
  );
}

/** «Где нужна мезуза»: текст раздела — три карточки: нужна / без благословения / не нужна. */
function WhereCols({ html }: { html: string }) {
  const parts = [...html.matchAll(/<p><b>(.*?)<\/b>(.*?)<\/p>(<ul>.*?<\/ul>)/g)];
  if (parts.length !== 3) return <div dangerouslySetInnerHTML={{ __html: html }} />;
  const kinds = ['yes', 'maybe', 'no'];
  const marks = ['✓', '?', '✕'];
  return (
    <div className="mz-where">
      {parts.map(([, h, rest, list], i) => (
        <div key={i} className={`mz-where-c ${kinds[i]}`}>
          <h3>
            <span className="mz-where-m" aria-hidden="true">
              {marks[i]}
            </span>
            {h.replace(/:$/, '')}
          </h3>
          {rest.replace(/^\s*[—–-]\s*/, '').replace(/:$/, '').trim() && (
            <p className="mz-where-note">{rest.replace(/^\s*[—–-]\s*/, '').replace(/:$/, '')}</p>
          )}
          <div dangerouslySetInnerHTML={{ __html: list }} />
        </div>
      ))}
    </div>
  );
}

/** «Установка мезузы» (`#/mezuzah`, меню «Ґалаха»): главные вопросы плитками, памятка, разделы по этапам, 60 вопросов, сложные случаи. */
export function MezuzahPage() {
  const { t, locale } = useI18n();
  const tx: MezuzahText = TEXTS[locale] ?? ru;
  const ui = tx.ui;
  const [q, setQ] = useState('');

  useEffect(() => {
    document.title = `${t('mz.title')} · ${t('app.title')}`;
  }, [t]);
  usePageShareText(t('mz.shareText'));

  // в печать идут и свёрнутые ответы
  useEffect(() => {
    const open = () => document.querySelectorAll<HTMLDetailsElement>('.mz-qa').forEach((d) => (d.open = true));
    window.addEventListener('beforeprint', open);
    return () => window.removeEventListener('beforeprint', open);
  }, []);

  const found = useMemo(() => {
    const n = norm(q.trim());
    if (!n) return null;
    const words = n.split(/\s+/);
    return tx.qa.flatMap(([, items]) => items).filter(([num, qq, a]) => {
      const hay = norm(`${num} ${qq} ${a}`);
      return words.every((w) => hay.includes(w));
    });
  }, [q, tx]);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    if (id.startsWith('qa-')) setQ('');
    requestAnimationFrame(() => document.getElementById(`mz-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };
  const no = (id: string) => ORDER.indexOf(id) + 1;

  const qaItem = ([num, qq, a]: [number, string, string]) => (
    <details key={num} className="mz-qa" onToggle={(e) => (e.currentTarget as HTMLDetailsElement).open && markStudied()}>
      <summary>
        <span className="mz-qn">{num}</span> {qq}
      </summary>
      <div dangerouslySetInnerHTML={{ __html: a }} />
    </details>
  );

  /** Шапка раздела: значок и номер плитки, заголовок, иврит; ниже — «Коротко» (ответ с плитки). */
  const head = (id: string, h: string, he?: string) => (
    <>
      <h2>
        <span className="mz-sec-no" aria-hidden="true">
          <Icon id={id} />
          <b>{no(id)}</b>
        </span>
        <span>{h}</span>
        {he && (
          <span className="mz-sec-he he" lang="he">
            {he}
          </span>
        )}
      </h2>
      {id !== 'qa' && id !== 'cases' && id !== 'online' && (
        <p className="mz-short">
          <b>{ui.short}.</b> {ui.tiles[id][1]}
        </p>
      )}
    </>
  );

  /** Низ раздела: вопросы по теме и «к главным вопросам». */
  const foot = (id: string) => {
    const k = QA_OF[id];
    const n = k === undefined ? 0 : tx.qa[k][1].length;
    return (
      <p className="mz-foot no-print">
        {n > 0 && (
          <a href="#" onClick={go(`qa-${k}`)}>
            {ui.related}: {n} ↓
          </a>
        )}
        <a href="#" onClick={go('tiles')}>
          {ui.top}
        </a>
      </p>
    );
  };

  const section = (id: string) => {
    if (id === 'online') {
      const o = ui.online;
      return (
        <section key={id} id="mz-online" className="mz-sec mz-online">
          {head(id, o.h)}
          <p className="mz-free">🎁 {o.free}</p>
          <Contacts o={o} />
          <h3>{o.whyH}</h3>
          <ul className="mz-why">
            {o.why.map((w, i) => (
              <li key={i}>{w}</li>
            ))}
          </ul>
          <p className="mz-warn">{o.warn}</p>
          <h3>{o.howH}</h3>
          <p>{o.howLead}</p>
          <ol className="mz-how">
            {o.steps.map(([h, body], i) => (
              <li key={i}>
                <span className="mz-sn" aria-hidden="true">
                  {i + 1}
                </span>
                <div>
                  <b className="mz-how-h">{h}</b>
                  <div dangerouslySetInnerHTML={{ __html: body }} />
                </div>
              </li>
            ))}
          </ol>
          <p className="mz-after">{o.after}</p>
          <Contacts o={o} />
          {foot(id)}
        </section>
      );
    }
    if (id === 'blessing')
      return (
        <section key={id} id="mz-blessing" className="mz-sec">
          {head(id, tx.blessing.h)}
          <div className="mz-bless">
            <p className="he" lang="he" dir="rtl">
              {MZ_BLESSING}
            </p>
            <p className="mz-bless-tr">{tx.blessing.translit}</p>
            <p className="mz-bless-en">{tx.blessing.tr}</p>
          </div>
          <p>{tx.blessing.how}</p>
          <p>{tx.blessing.after}</p>
          {foot(id)}
        </section>
      );
    if (id === 'qa')
      return (
        <section key={id} id="mz-qa" className="mz-sec">
          {head(id, tx.qaH)}
          <p>{tx.qaLead}</p>
          <input
            className="mz-search no-print"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t('mz.search')}
            aria-label={t('mz.search')}
          />
          {found ? (
            found.length ? (
              <div className="mz-qa-list">{found.map(qaItem)}</div>
            ) : (
              <p className="mz-none">{t('mz.none')}</p>
            )
          ) : (
            <>
              <nav className="mz-chips no-print" aria-label={tx.qaH}>
                {tx.qa.map(([topic, items], k) => (
                  <a key={k} href="#" onClick={go(`qa-${k}`)}>
                    {topic} <small>{items.length}</small>
                  </a>
                ))}
              </nav>
              {tx.qa.map(([topic, items], k) => (
                <div key={topic} id={`mz-qa-${k}`} className="mz-qa-topic">
                  <h3>{topic}</h3>
                  <div className="mz-qa-list">{items.map(qaItem)}</div>
                </div>
              ))}
            </>
          )}
          {foot(id)}
        </section>
      );
    if (id === 'cases')
      return (
        <section key={id} id="mz-cases" className="mz-sec">
          {head(id, tx.cases.h)}
          <p>{tx.cases.lead}</p>
          <div className="mz-qa-list">
            {tx.cases.items.map(([cid, h, body]) => (
              <details key={cid} className="mz-qa mz-case" onToggle={(e) => (e.currentTarget as HTMLDetailsElement).open && markStudied()}>
                <summary>{h}</summary>
                <div dangerouslySetInnerHTML={{ __html: body }} />
              </details>
            ))}
          </div>
          {foot(id)}
        </section>
      );
    const s = tx.sections.find((x) => x.id === id);
    if (!s) return null;
    return (
      <section key={id} id={`mz-${id}`} className="mz-sec">
        {head(id, s.h, s.he)}
        {id === 'side' && <PlanFigure f={ui.fig} />}
        {id === 'height' && <FrontFigure f={ui.fig} />}
        {id === 'where' ? <WhereCols html={s.body} /> : <div dangerouslySetInnerHTML={{ __html: s.body }} />}
        {foot(id)}
      </section>
    );
  };

  return (
    <>
      <TopBar title={t('mz.title')} />
      <article className="wrap mz">
        <header className="mz-head">
          <p className="mz-he he" lang="he">
            קְבִיעַת מְזוּזָה
          </p>
          <h1>{t('mz.title')}</h1>
          <p className="mz-verse">
            <span className="he" lang="he" dir="rtl">
              {MZ_VERSE}
            </span>
          </p>
          <p className="mz-lead">{tx.lead}</p>
          <a className="mz-banner no-print" href="#mz-online" onClick={go('online')}>
            <span className="mz-banner-ico" aria-hidden="true">
              <Icon id="online" />
            </span>
            <span className="mz-banner-t">{ui.online.banner}</span>
            <span className="mz-banner-btn">{ui.online.bannerBtn} ↓</span>
          </a>
        </header>

        <section id="mz-tiles" className="mz-tiles" aria-label={ui.tilesH}>
          <div className="mz-tiles-top">
            <h2>{ui.tilesH}</h2>
            <button type="button" className="btn ghost no-print" onClick={() => window.print()}>
              {t('mz.print')}
            </button>
          </div>
          {STAGES.map((ids, k) => (
            <div key={k} className={`mz-stage s${k + 1}`}>
              <h3>
                <span>{k + 1}</span> {ui.stages[k]}
              </h3>
              <div className="mz-grid">
                {ids.map((id) => (
                  <a key={id} href={`#mz-${id}`} className="mz-tile" onClick={go(id)}>
                    <span className="mz-tile-top">
                      <Icon id={id} />
                      <b>{no(id)}</b>
                    </span>
                    <strong>{ui.tiles[id][0]}</strong>
                    <span className="mz-tile-a">{ui.tiles[id][1]}</span>
                  </a>
                ))}
              </div>
            </div>
          ))}
          <p className="mz-note">{tx.note}</p>
        </section>

        <section id="mz-steps" className="mz-sec mz-steps-sec">
          <h2>{t('mz.steps')}</h2>
          <p className="mz-steps-lead">{ui.stepsLead}</p>
          <ol className="mz-steps">
            {tx.steps.map(([h, body, to], i) => (
              <li key={i}>
                <span className="mz-sn" aria-hidden="true">
                  {i + 1}
                </span>
                <div>
                  <b>{h}</b>
                  <span>{body}</span>
                  {to && (
                    <a className="mz-more no-print" href="#" onClick={go(to)}>
                      {t('mz.more')} ↓
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </section>

        {STAGES.map((ids, k) => (
          <div key={k} className={`mz-part s${k + 1}`}>
            <p className="mz-part-h">
              <span>{k + 1}</span> {ui.stages[k]}
            </p>
            {ids.map(section)}
          </div>
        ))}

        <p className="mz-sources">{tx.sources}</p>
      </article>
      <Colophon />
    </>
  );
}
