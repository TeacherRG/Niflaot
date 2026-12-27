import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useI18n } from '../i18n';
import { Icon } from './ui';
import { QrCode } from './QrCode';
import { heNum } from '../core/rambam';
import { NIFLAOT_LOGO, PRINT_PARTNERS } from '../core/partners';
import { SITE_HOST, routeLink } from '../core/site';
import { maamarLang, mashalIn, mashalLang, type Maamar, type MaamarDay } from '../maamarim';
import { PROFESSIONS, type MashalCard, type ProId } from '../core/mashalRules';
import { useGameDay, gameMaamar, loadMashalCard, useProfession } from '../core/mashal';
import { loadQuest, type QuestStory } from '../core/mashalQuest';
import { PAPER_SIZES, paperDay, paperFile, paperLetter, readPrintOptions, savePrintOptions } from '../core/mashalPrint';
import './mashalPrint.css';

type T = ReturnType<typeof useI18n>['t'];
/** что это за день, словами: «Вступление», «Маамар Ребе Раяца, 5710», «Маамар Ребе, глава א» */
const dayKind = (d: MaamarDay, t: T) => (d.kind === 'rebbe' ? t('maamar.kind.rebbe', { n: d.letter ?? '' }) : t(d.kind === 'ryz' ? 'maamar.kind.ryz' : 'maamar.kind.intro'));
/** язык текстов карточки: игра есть по-русски и по-немецки; на сайте другого языка (и справа налево) — русские абзацы */
const textIn = (locale: string) => ({ lang: mashalLang(locale), dir: 'ltr' }) as const;
/** мягкий перенос в названии профессии нужен плитке, а в заголовке окна и имени файла мешает */
const plain = (s: string) => s.replace(/\u00AD/g, '');

/**
 * `#/mashal/print[/<маамар>[/<день>]]` — «Профессиональная притча» на бумаге (владелец, 25.12.2026: «сделай возможность
 * печати. Человек выбирает свою профессию и печатает наш материал»). На экране — выбор: профессия (шесть готовых),
 * этот день или все дни игры, с ответами или без; ниже — сами листы. Лист дня — одна страница A4: притча маамара и
 * история профессии рядом («одна мысль — две притчи»), задания «соедините пары» и вопрос, под линией сгиба — ответы и
 * вывод (src/core/mashalPrint.ts). Печатается то же, что в игре, слово в слово: всё, что сказано о Торе, — из карточки дня.
 * Профессия листа начинается с профессии игры, но её не меняет: распечатать лист для другого — не значит сменить свою игру.
 * «Скачать PDF» — там, где печать браузера не работает (установленное приложение, браузеры мессенджеров): листы
 * снимает `elementsToPdf`; на время снимка у корня класс `mshp-pdf` — вид печати на любом экране.
 */
export function MashalPrint({ id, day: asked }: { id?: string; day?: number }) {
  const { t, locale } = useI18n();
  const lang = maamarLang(locale);
  const m = gameMaamar(id);
  const days = useMemo(() => m.mashal ?? [], [m]);
  const day = useGameDay(m, asked);
  const game = useProfession();
  const [picked, setPicked] = useState<ProId | null>(null);
  const pro: ProId | null = picked ?? (game && 'id' in game ? game.id : null);
  const [all, setAll] = useState(false);
  const [opt, setOpt] = useState(readPrintOptions);
  const [cards, setCards] = useState<Record<string, { card: MashalCard; pro: Record<ProId, QuestStory> } | null>>({});
  const [pdf, setPdf] = useState<{ state: 'idle' | 'error' } | { state: 'busy'; n: number; of: number } | { state: 'ready'; file: File }>({ state: 'idle' });
  const text = mashalLang(locale);
  /** карточка дня на языке листа */
  const slot = (d: number) => `${text}:${d}`;
  const root = useRef<HTMLDivElement>(null);
  const list = useMemo(() => (all ? days : days.includes(day) ? [day] : []), [all, days, day]);

  useEffect(() => {
    let live = true;
    const need = list.filter((d) => !(slot(d) in cards));
    if (need.length)
      void Promise.all(need.map((d) => Promise.all([loadMashalCard(m.id, d, text), loadQuest(m.id, d, text)]).then(([card, q]) => [slot(d), card && q ? { card, pro: q.pro } : null] as const))).then((got) => {
        if (live) setCards((x) => ({ ...x, ...Object.fromEntries(got) }));
      });
    return () => {
      live = false;
    };
  }, [m.id, list, text]); // eslint-disable-line react-hooks/exhaustive-deps

  const loaded = list.every((d) => slot(d) in cards);
  const sheets = list.filter((d) => cards[slot(d)]);
  const ready = !!pro && loaded && sheets.length > 0;
  const scope = all ? t('pm.print.all', { n: days.length }) : t('pm.dayOf', { n: day, m: m.days.length });

  useEffect(() => {
    // браузер берёт заголовок окна именем файла, когда печатают «в PDF»
    document.title = plain([t('pm.title'), m.title[lang], scope, pro ? t(`pm.eyes.${pro}`) : t('print.button')].join(' · '));
  }, [t, m, lang, scope, pro]);

  useEffect(() => {
    // печать (кнопкой или из меню браузера) не ждёт очереди подбора: недобранные листы набираются сейчас
    addEventListener('beforeprint', fitNow);
    return () => removeEventListener('beforeprint', fitNow);
  }, []);

  const setAnswers = (answers: boolean) => {
    const o = { ...opt, answers };
    setOpt(o);
    savePrintOptions(o);
  };
  const change = (f: () => void) => {
    // прежний файл уже не тот лист, что на экране
    setPdf({ state: 'idle' });
    f();
  };

  const makePdf = async () => {
    const el = root.current;
    if (!el || !pro || pdf.state === 'busy') return;
    setPdf({ state: 'busy', n: 0, of: sheets.length });
    el.classList.add('mshp-pdf');
    try {
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      fitNow();
      const parts = [...el.querySelectorAll<HTMLElement>('.mshp')];
      const { elementsToPdf, saveFile } = await import('../core/domPdf');
      const blob = await elementsToPdf(parts, (n, of) => setPdf({ state: 'busy', n, of }));
      el.classList.remove('mshp-pdf');
      const file = new File([blob], paperFile(m.id, all ? null : day, pro), { type: 'application/pdf' });
      // «Отправить…» телефона открывается только по нажатию: если листы снимались дольше, чем живёт нажатие, —
      // файл ждёт второй кнопки «Сохранить PDF» (свежее нажатие), а не теряется
      const tap = navigator.userActivation;
      if (tap && !tap.isActive && navigator.canShare?.({ files: [file] })) return setPdf({ state: 'ready', file });
      await saveFile(file);
      setPdf({ state: 'idle' });
    } catch {
      el.classList.remove('mshp-pdf');
      setPdf({ state: 'error' });
    }
  };
  const savePdf = async (file: File) => {
    const { saveFile } = await import('../core/domPdf');
    await saveFile(file);
    setPdf({ state: 'idle' });
  };

  return (
    <div className="print-view mshp-view" ref={root}>
      <nav className="mshp-nav no-print">
        <a className="mshp-back" href={`#/mashal/${m.id}/${day}`}>
          {t('print.back')}
        </a>
      </nav>

      <section className="mshp-setup no-print" aria-labelledby="mshp-h">
        <p className="mshp-eyebrow">
          {t('pm.title')} · {m.title[lang]}
        </p>
        <h1 id="mshp-h">{t('pm.print.h')}</h1>
        <p className="mshp-intro">{t('pm.print.lead')}</p>
        {!mashalIn(locale) && <p className="mshp-hint">{t('pm.ruOnly')}</p>}

        <h2 id="mshp-pro">{t('pm.pro.h')}</h2>
        <div className="mshp-tiles" role="group" aria-labelledby="mshp-pro">
          {PROFESSIONS.map((p) => (
            <button key={p} type="button" className="mshp-tile" aria-pressed={pro === p} onClick={() => change(() => setPicked(p))}>
              {t(`pm.pro.${p}`)}
            </button>
          ))}
        </div>

        <h2 id="mshp-scope">{t('pm.print.scope')}</h2>
        <div className="mshp-tiles two" role="group" aria-labelledby="mshp-scope">
          <button type="button" className="mshp-tile" aria-pressed={!all} onClick={() => change(() => setAll(false))}>
            {t('pm.print.one', { n: day })}
          </button>
          <button type="button" className="mshp-tile" aria-pressed={all} onClick={() => change(() => setAll(true))}>
            {t('pm.print.all', { n: days.length })}
          </button>
        </div>
        <label className="mshp-check">
          <input type="checkbox" checked={opt.answers} onChange={() => change(() => setAnswers(!opt.answers))} />
          <span>{t('pm.print.answers')}</span>
        </label>

        {!pro ? (
          <p className="mshp-hint" role="status">
            {t('pm.print.choose')}
          </p>
        ) : !loaded ? (
          <p className="mshp-hint" role="status">
            {t('pm.loading')}
          </p>
        ) : !sheets.length ? (
          <p className="mshp-hint" role="status">
            {t('pm.none')}
          </p>
        ) : (
          <>
            <p className="mshp-hint" role="status">
              {pdf.state === 'ready' ? t('pm.print.ready') : t('pm.print.sheets', { n: sheets.length })}
            </p>
            <div className="mshp-act">
              {pdf.state === 'ready' ? (
                <button type="button" className="btn" onClick={() => void savePdf(pdf.file)}>
                  {t('pm.print.save')}
                </button>
              ) : (
                <button type="button" className="btn" onClick={() => void makePdf()} disabled={pdf.state === 'busy'}>
                  {pdf.state === 'busy' ? t('qt.pdfBusy') : t('qt.pdf')}
                </button>
              )}
              <button type="button" className="btn ghost" onClick={() => window.print()}>
                <Icon name="print" size={18} />
                {t('print.print')}
              </button>
            </div>
            {pdf.state === 'error' && (
              <p className="mshp-err" role="alert">
                {t('qt.pdfErr')}
              </p>
            )}
          </>
        )}
      </section>
      {pdf.state === 'busy' && (
        <div className="mshp-wait" role="status">
          {pdf.of > 1 && pdf.n < pdf.of ? t('pm.print.pdfN', { n: pdf.n + 1, m: pdf.of }) : t('qt.pdfBusy')}
        </div>
      )}

      {ready && sheets.map((d, i) => <Sheet key={`${slot(d)}:${pro}`} m={m} day={d} card={cards[slot(d)]!.card} story={cards[slot(d)]!.pro[pro!]} pro={pro!} answers={opt.answers} first={i === 0} />)}
    </div>
  );
}

/** высота текста страницы A4 (297 − 2 × 14 мм полей = 269 мм) без запаса на то, что печать переносит строки чуть иначе, чем экран */
const PAGE_FIT_MM = 264;
/** размер набора, при котором меряется копия листа (он же стоит в mashalPrint.css) */
const BASE_PT = 10;
/** пары колонок листа: чья переменная делит ширину и в каких пределах (проценты ширины первой колонки) */
const SPLITS = [
  ['--two', '.mshp-top', 26, 60],
  ['--match', '.mshp-match', 34, 66],
  ['--end', '.mshp-end.with', 38, 62],
] as const;
type Split = (typeof SPLITS)[number][0];

/**
 * Набор листа по мерке: колонки каждой пары делят ширину так, чтобы кончаться вровень (лист не тратит место на пустой
 * низ короткой колонки), а размер шрифта — самый крупный, при котором лист дня помещается на одну страницу A4.
 * Меряется не то, что видит читатель (на телефоне лист в одну колонку), а невидимая копия шириной в текст страницы —
 * той же вёрсткой, что у печати и у PDF. Копия стоит рядом с `<body>`, не внутри: «Крупный текст» сайта увеличивает
 * `body` (zoom), а бумага от него не зависит.
 *
 * Все размеры листа считаются от размера набора (mashalPrint.css: em и `--mm`), поэтому лист в 9 пт подобен листу в 10 пт,
 * набранному в ширине 10/9: искать размер можно, меняя одну ширину копии, — это вёрстка без новых шрифтов, раз в двадцать
 * дешевле (смена размера заставляет браузер заново набрать весь текст; тринадцать листов «всех дней» на телефоне так
 * подбирались девять секунд). Настоящим размером копия набирается один раз, в конце: проверить, что найденный помещается.
 * Итог — переменные листа: `--mp` и доли колонок; `data-fit` — лист подобран.
 */
function fitSheet(el: HTMLElement) {
  const ruler = document.createElement('div');
  ruler.className = 'mshp-view mshp-pdf mshp-ruler';
  ruler.setAttribute('aria-hidden', 'true');
  const copy = el.cloneNode(true) as HTMLElement;
  copy.style.cssText = 'min-height:0';
  // мерка страницы — той же линейкой: её высота в тех же единицах, что и высота копии, как бы браузер их ни считал
  const page = document.createElement('i');
  page.style.cssText = `display:block;width:1px;height:${PAGE_FIT_MM}mm`;
  ruler.append(copy, page);
  document.documentElement.appendChild(ruler);
  const limit = page.getBoundingClientRect().height;
  const width = copy.getBoundingClientRect().width;
  const tall = () => copy.getBoundingClientRect().height;
  const last = PAPER_SIZES.length - 1;
  /** лист размера k «в модели»: набран базовым размером в ширине, уменьшенной во столько же раз; помещается ли настоящий */
  const model = (k: number) => {
    copy.style.width = `${(width * BASE_PT) / PAPER_SIZES[k]}px`;
  };
  const fits = (k: number) => (tall() * PAPER_SIZES[k]) / BASE_PT <= limit;

  const pairs = SPLITS.map(([name, where, min, max]) => ({ name, min, max, cols: [...(copy.querySelector(where)?.children ?? [])] })).filter((p) => p.cols.length === 2);
  const split = {} as Record<Split, number>;
  const set = (name: Split, value: number) => {
    split[name] = value;
    copy.style.setProperty(name, String(value));
  };
  for (const [name] of SPLITS) set(name, 50);
  const cols = (p: (typeof pairs)[number]) => p.cols.map((c) => c.getBoundingClientRect().height);
  /**
   * Доля первой колонки, при которой пара кончается вровень: с шириной первая колонка короче, вторая длиннее —
   * ищем место, где они меняются местами. Пары друг от друга не зависят, поэтому меряются за одну вёрстку все сразу.
   */
  const balance = () => {
    const lo: number[] = pairs.map((p) => p.min);
    const hi: number[] = pairs.map((p) => p.max);
    while (pairs.some((_, i) => hi[i] - lo[i] > 1)) {
      const mid = pairs.map((_, i) => (lo[i] + hi[i]) >> 1);
      pairs.forEach((p, i) => set(p.name, mid[i]));
      pairs.forEach((p, i) => {
        if (hi[i] - lo[i] <= 1) return;
        const [a, b] = cols(p);
        if (a > b) lo[i] = mid[i];
        else hi[i] = mid[i];
      });
    }
    pairs.forEach((p, i) => set(p.name, lo[i]));
    const low = pairs.map((p) => Math.max(...cols(p)));
    pairs.forEach((p, i) => set(p.name, hi[i]));
    const high = pairs.map((p) => Math.max(...cols(p)));
    pairs.forEach((p, i) => set(p.name, low[i] <= high[i] ? lo[i] : hi[i]));
  };

  model(PAPER_SIZES.indexOf(BASE_PT));
  balance();
  // самый крупный размер, при котором лист помещается: высота растёт вместе с размером
  let k = 0;
  for (let hi = last; k < hi; ) {
    const mid = (k + hi) >> 1;
    model(mid);
    if (fits(mid)) hi = mid;
    else k = mid + 1;
  }
  let best = { k, split: { ...split } };
  // Колонки выровнены при другом размере: выровнять при найденном и попробовать ещё два размера покрупнее —
  // высота от размера растёт не ровно (строка то переносится, то нет), и с колонками по мерке лист может поместиться.
  for (let n = k; n >= Math.max(0, k - 2); n--) {
    model(n);
    balance();
    if (fits(n)) best = { k: n, split: { ...split } };
    else if (n < k) break;
  }
  // проверка настоящим размером: модель считает буквы подобными, а браузер округляет их по-своему
  for (const [name] of SPLITS) set(name, best.split[name]);
  copy.style.width = '';
  for (k = best.k; ; k++) {
    copy.style.setProperty('--mp', `${PAPER_SIZES[k]}pt`);
    if (k === last || tall() <= limit) break;
  }
  ruler.remove();
  el.style.setProperty('--mp', `${PAPER_SIZES[k]}pt`);
  for (const [name] of SPLITS) el.style.setProperty(name, String(best.split[name]));
  el.dataset.fit = String(PAPER_SIZES[k]);
}

/**
 * Очередь подбора. Лист меряется, когда браузер свободен, по одному: «все дни» — тринадцать листов, и мерить их разом
 * значит подвесить страницу. Печать и PDF очереди не ждут: всё, что ещё не подобрано, подбирается перед ними (`fitNow`).
 */
const waiting = new Set<() => void>();
let planned = false;
const turn = () => {
  planned = false;
  const next = waiting.values().next();
  if (next.done) return;
  next.value();
  plan();
};
const plan = () => {
  if (planned || !waiting.size) return;
  planned = true;
  if (typeof requestIdleCallback === 'function') requestIdleCallback(turn, { timeout: 500 });
  else setTimeout(turn, 60);
};
const fitNow = () => {
  for (const fit of [...waiting]) fit();
};
/** экран, на котором лист виден как бумага (mashalPrint.css): там первый лист подбирается до показа — без скачка */
const asPaper = () => typeof matchMedia === 'function' && matchMedia('(min-width:860px)').matches;

/** Лист `ref` набирается по мерке (`fitSheet`): сразу или в свою очередь; заново — когда изменилось содержание или пришли шрифты. */
function usePaperFit(deps: unknown[], first: boolean) {
  const box = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => {
      waiting.delete(fit);
      fitSheet(el);
    };
    const ask = () => {
      delete el.dataset.fit;
      waiting.add(fit);
      plan();
    };
    if (first && asPaper()) fit();
    else ask();
    // шрифты пришли позже текста — строки легли иначе: меряем ещё раз
    const fonts = document.fonts;
    fonts?.addEventListener?.('loadingdone', ask);
    return () => {
      waiting.delete(fit);
      fonts?.removeEventListener?.('loadingdone', ask);
    };
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps
  return box;
}

/** Лист дня: одна страница A4 (в печати и в PDF — 184 мм текста; на телефоне — та же вёрстка в одну колонку). */
function Sheet({ m, day, card, story, pro, answers, first }: { m: Maamar; day: number; card: MashalCard; story: QuestStory; pro: ProId; answers: boolean; first: boolean }) {
  const { t, locale, ui } = useI18n();
  const lang = maamarLang(locale);
  const meta = m.days[day - 1];
  const TXT = textIn(locale);
  const paper = useMemo(() => paperDay(card, m.id, day), [card, m.id, day]);
  const letter = (k: number) => paperLetter(k, ui);
  const question = card.break.kind === 'said' ? t('pm.break.h.said') : t('pm.step.4');
  const where = (part: number) => (
    <>
      {dayKind(meta, t)} · {t('maamar.part')}{' '}
      <bdi className="he" lang="he">
        {heNum(part)}
      </bdi>
    </>
  );
  const head = (n: number, text: string) => (
    <h2>
      <i aria-hidden="true">{n}</i>
      <span>{text}</span>
    </h2>
  );
  const box = usePaperFit([card, pro, answers, ui], first);
  return (
    <article className="mshp" ref={box} data-day={day} data-pro={pro}>
      <header className="mshp-head">
        <img className="mshp-logo" src={NIFLAOT_LOGO} alt="Niflaot" />
        <div className="mshp-title">
          <p className="mshp-kicker">
            {t('pm.title')} · {m.title[lang]}
          </p>
          <h1>{meta.title[lang]}</h1>
          <p className="mshp-sub">
            {t('pm.dayOf', { n: day, m: m.days.length })} · {dayKind(meta, t)} <b className="mshp-eyes">{plain(t(`pm.eyes.${pro}`))}</b>
          </p>
        </div>
        <div className="mshp-qr">
          <QrCode value={routeLink(`mashal/${m.id}/${day}`, 'qr', locale)} size={62} title={t('print.qr')} />
          <span>{t('print.qr')}</span>
        </div>
      </header>

      <div className="mshp-two mshp-top">
        <section className="mshp-sec gold">
          {head(1, t('pm.step.1'))}
          <p className="mshp-cap with">
            <span>{t(meta.kind === 'intro' ? 'pm.s1.verse' : 'pm.s1.he')}</span>
            <span className="mshp-where">{where(card.mashal.part)}</span>
          </p>
          <blockquote className="he" lang="he" dir="rtl">
            {card.mashal.he}
          </blockquote>
          <p className="mshp-tr" {...TXT}>
            {card.mashal.tr}
          </p>
          <p className="mshp-cap">{t('pm.s1.what')}</p>
          <p {...TXT}>{card.mashal.text}</p>
        </section>
        <section className="mshp-sec blue">
          {head(2, plain(t(`pm.eyes.${pro}`)))}
          {/* история квеста — уже с решениями: каждая сцена абзацем, решение выделено */}
          {story.scenes.map((x, i) => (
            <p key={i} {...TXT}>
              {i === 0 && `${story.role}. `}
              {x.t} <b>{x.o[0].x}</b>
              {/[.?!…»]$/.test(x.o[0].x) ? ' ' : '. '}
              {x.o[0].a}
            </p>
          ))}
          <p className="mshp-note">{t('pm.ours')}</p>
        </section>
      </div>

      <section className="mshp-sec">
        {head(3, t('pm.step.3'))}
        <p className="mshp-lead">{t('pm.print.match')}</p>
        <div className="mshp-match">
          <div>
            <h3>{t('pm.match.ideas')}</h3>
            <ol>
              {card.pairs.map((p, k) => (
                <li key={k}>
                  <span className="mshp-box" aria-hidden="true" />
                  <b>{k + 1}.</b>
                  <span {...TXT}>{p.n}</span>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h3>{t('pm.match.images')}</h3>
            <ol>
              {paper.images.map((x, k) => (
                <li key={k}>
                  <b className="mshp-letter">{letter(k)}</b>
                  <span {...TXT}>{x.text}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="mshp-sec">
        {head(4, question)}
        <p className="mshp-lead">
          {t(`pm.break.lead.${card.break.kind}`)} {t('pm.print.mark')}
        </p>
        <ol className="mshp-opts">
          {paper.options.map((o, k) => (
            <li key={k}>
              <span className="mshp-box round" aria-hidden="true" />
              <b className="mshp-letter">{letter(k)}</b>
              <span {...TXT}>{o.text}</span>
            </li>
          ))}
        </ol>
      </section>

      {answers && (
        <p className="mshp-fold">
          <span>{t('pm.print.fold')}</span>
        </p>
      )}
      {/* под линией сгиба ответы и вывод стоят рядом; без ответов вывод занимает всю ширину — мысль дня и шаг на сегодня рядом */}
      <div className={`mshp-end${answers ? ' with' : ''}`}>
        {answers && (
          <section className="mshp-answers">
            <h2>{t('print.answers')}</h2>
            <p>
              <b>{t('pm.chain.3')}:</b>{' '}
              {paper.key.map((x, k) => (
                <span key={k} className="mshp-pair">
                  {k + 1} — {letter(x)}
                </span>
              ))}
            </p>
            <p>
              <b>
                {t('pm.chain.4')}: {letter(paper.right)}.
              </b>{' '}
              <span {...TXT}>{card.break.why}</span>
            </p>
            <p className="mshp-cap with">
              <span>{t('pm.break.src')}</span>
              <span className="mshp-where">{where(card.break.part)}</span>
            </p>
            <blockquote className="he" lang="he" dir="rtl">
              {card.break.he}
            </blockquote>
            <p className="mshp-tr" {...TXT}>
              {card.break.tr}
            </p>
          </section>
        )}
        <section className="mshp-sec mshp-life">
          {head(5, t('pm.step.5'))}
          <div className="mshp-two">
            <div>
              <p className="mshp-cap">{t('pm.life.idea')}</p>
              <p className="mshp-idea" {...TXT}>
                {card.idea}
              </p>
            </div>
            <div>
              <p className="mshp-cap">{t('pm.life.step')}</p>
              <p {...TXT}>{card.life}</p>
            </div>
          </div>
        </section>
      </div>

      <footer className="mshp-foot">
        <div>
          <p>{t(meta.kind === 'rebbe' ? 'pm.credit.rebbe' : meta.kind === 'ryz' ? 'pm.credit.ryz' : 'pm.credit.intro')}</p>
          <p>
            {t('pm.print.holy')} <span className="mshp-site">{SITE_HOST} · © 5787</span>
          </p>
        </div>
        <span className="mshp-partners">
          {PRINT_PARTNERS.map((p) => (
            <img key={p.id} src={p.logo} alt={p.name} />
          ))}
        </span>
      </footer>
    </article>
  );
}
