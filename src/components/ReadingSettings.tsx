/**
 * «⚙ Настройки чтения» — одно меню на все страницы «Святого чтения» (Теґилим, сидур, «Шнаим микра»; владелец, 26.11.2026: «настройки
 * одинаковы во всех разделах»): как показывать текст (иврит / транслит и иврит / только транслит), произношение, перевод, сидур
 * (миньян, вставки), вид текста (размер текста − / + — иврит и транслит вместе, фон, кантилляция) и в конце — помощь при чтении
 * (только где есть запись; владелец, 07.12.2026: сначала то, что меняют чаще).
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { useI18n } from '../i18n';
import { Icon, useDismiss } from './ui';
import { PLAY_MODES, READING_BGS, SIZE_MAX, SIZE_MIN, sizeScale, type GlossLang, type View } from '../core/reading';

const GLOSS_NAME: Record<GlossLang, string> = { de: 'Deutsch', uk: 'Українська', ru: 'Русский', en: 'English' };
import { PRONS, TR_MODES } from '../core/tehillimTranslit';

/** фон и размер текста страницы чтения: html[data-rbg], --rd-k (масштаб текста); уходя со страницы — снимаются */
export function useReadingLook(view: View) {
  useEffect(() => {
    const html = document.documentElement;
    if (view.bg === 'site') delete html.dataset.rbg;
    else html.dataset.rbg = view.bg;
    html.style.setProperty('--rd-k', String(sizeScale(view.size)));
  }, [view.bg, view.size]);
  useEffect(
    () => () => {
      delete document.documentElement.dataset.rbg;
      document.documentElement.style.removeProperty('--rd-k');
    },
    [],
  );
}

export function ReadingSettings({
  view,
  setV,
  audio,
  onBoth,
  living = true,
  layout = false,
  letter = false,
  translit = true,
  siddur,
}: {
  view: View;
  setV: (v: View) => void;
  audio: boolean;
  onBoth?: () => void;
  /** пункт «Маячки — мысль к стиху» (у Теґилим; в Шахарите маячков нет) */
  living?: boolean;
  /** с транслитом — направление строк и что крупнее (Шахарит) */
  layout?: boolean;
  /** письмо Рамбана: пословный перевод на всех четырёх языках */
  letter?: boolean;
  /** есть ли у страницы транслит («Шнаим микра» — только иврит и Таргум) */
  translit?: boolean;
  /** сидур: вставки — по календарю или все; части миньяна — свёрнуты или раскрыты (владелец, 30.11.2026: «показать все вставки — в настройки») */
  siddur?: { allInserts: boolean | null; setAllInserts: (all: boolean) => void; minyan: boolean | null; setMinyan: (open: boolean) => void };
}) {
  const { t, locale, ui } = useI18n();
  // the texts of the language groups: the Ukrainian interface has its own (01.12.2026)
  const L = (de: string, en: string, ru: string, uk: string) => (ui === 'uk' ? uk : locale === 'de' ? de : locale === 'en' ? en : ru);
  const [open, setOpen] = useState(false);
  // строки «слово над словом» — транслит или пословный перевод (сидур): им можно выбрать направление (владелец, 25.11.2026: «знающие
  // иврит читают справа налево, начинающие — слева направо»); под словом иврит — ещё и «что крупнее»
  const gloss = layout && view.glossLang !== 'none';
  const paired = view.tr !== 'he' || gloss;
  const withHebrew = view.tr === 'duo' || (gloss && view.tr === 'he');
  const root = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(open, root, close);
  const item = (on: boolean, code: string, name: string, desc: string, onClick: () => void, role = 'menuitemradio') => (
    <button key={name} type="button" role={role} aria-checked={on} onClick={onClick}>
      <span className="code">{code}</span>
      <span className="name">
        {name}
        <small className="rd-set-d">{desc}</small>
      </span>
      {on && <Icon name="check" size={16} />}
    </button>
  );
  return (
    <div className="tk-view rd-set no-print no-speak" ref={root}>
      <button type="button" className="lang-btn tk-view-btn" aria-haspopup="true" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span aria-hidden="true">⚙</span>
        <span>
          {t('reading.view')}
          <small>
            {' · '}
            {audio && <>{t(`reading.mode.${view.play}`)} · </>}
            {translit ? t(`reading.tr.${view.tr}`) : t('reading.tr.he')}
            {layout && view.glossLang !== 'none' && <> · {t('reading.sumGloss')} {GLOSS_NAME[view.glossLang]}</>}
            {translit && view.tr !== 'he' && <> · {t(`reading.pron.${view.pron}`)}</>}
            {` · ${Math.round(sizeScale(view.size) * 100)} %`}
          </small>
        </span>
        <Icon name="chevron" size={14} />
      </button>
      {open && (
        <div className="lang-list tk-view-list rd-set-list" role="menu" aria-label={t('reading.view')}>
          {/* порядок (владелец, 07.12.2026): как показывать текст → перевод → «Сидур» (миньян, вставки) → размер, фон, вид → звук */}
          {translit && (
            <>
              <div className="tk-view-head">{t('reading.tr')}</div>
              {TR_MODES.map((m) =>
                item(view.tr === m, m === 'he' ? 'אב' : m === 'duo' ? `${t('reading.tr.ab')}+אב` : t('reading.tr.ab'), t(`reading.tr.${m}`), t(`reading.tr.${m}.d`), () => setV({ ...view, tr: m })),
              )}
            </>
          )}
          {translit && view.tr !== 'he' && (
            <>
              <div className="tk-view-sep" />
              <div className="tk-view-head">{t('reading.pron')}</div>
              {PRONS.map((p) =>
                item(view.pron === p, p === 'ash' ? 'אָ=o' : 'אָ=a', t(`reading.pron.${p}`), t(`reading.pron.${p}.d`), () => setV({ ...view, pron: p })),
              )}
            </>
          )}
          {layout && (
            <>
              <div className="tk-view-sep" />
              <div className="tk-view-head">{L('Übersetzungssprache', 'Translation language', 'Язык перевода', 'Мова перекладу')}</div>
              {/* честно: русского и английского пословного перевода у сидура и Теґилим пока нет (владелец, 07.12.2026) */}
              {!letter && !siddur && ui !== 'de' && ui !== 'uk' && (
                <small className="rd-set-d rd-set-note">{L('', 'Word-by-word translation is so far only in German and Ukrainian.', 'Пословный перевод пока есть только на немецком и украинском.', '')}</small>
              )}
              {item(view.glossLang === 'none', 'אב', L('Keine Übersetzung', 'No translation', 'Без перевода', 'Без перекладу'), L('Nur Hebräisch und Transliteration', 'Hebrew and transliteration only', 'Только иврит и транслит', 'Лише іврит і транслітерація'), () => setV({ ...view, glossLang: 'none' }))}
              {letter
                ? (['ru', 'en', 'de', 'uk'] as const).map((g) =>
                    item(view.glossLang === g, g === 'uk' ? 'UA' : g.toUpperCase(), GLOSS_NAME[g], L('Wort für Wort unter jedem Wort', 'Word by word under each word', 'Пословно — под каждым словом', 'Слово за словом — під кожним словом'), () => setV({ ...view, glossLang: g })),
                  )
                : [item(view.glossLang === 'de', 'DE', 'Deutsch', L('Wort für Wort unter dem Text: alle 150 Kapitel Tehillim und der ganze Siddur — Schacharit mit Toralesung, Mincha, Maariw, Birkat ha-Mason, für Anfänger', 'Word by word under the text: all 150 chapters of Tehillim and the whole siddur — Shacharit with the Torah reading, Mincha, Maariv, Birkat HaMazon, for beginners', 'Пословно под текстом (транслит остаётся): все 150 глав Теґилим и весь сидур — Шахарит с чтением Торы, Минха, Маарив, Биркат ґа-мазон, для начинающих', 'Слово за словом під текстом (транслітерація лишається): усі 150 розділів Тегілім і весь сидур — Шахаріт, Мінха, Маарів, Біркат га-мазон, для початківців'), () => setV({ ...view, glossLang: 'de' })), item(view.glossLang === 'uk', 'UA', 'Українська', L('Wort für Wort unter dem Text: der ganze Siddur — Schacharit, Mincha, Maariw, Birkat ha-Mason, für Anfänger', 'Word by word under the text: the whole siddur — Shacharit, Mincha, Maariv, Birkat HaMazon, for beginners', 'Пословно под текстом: весь сидур — Шахарит, Минха, Маарив, Биркат ґа-мазон, для начинающих', 'Слово за словом під текстом: увесь сидур — Шахаріт, Мінха, Маарів, Біркат га-мазон, для початківців'), () => setV({ ...view, glossLang: 'uk' })),
                  // сидур: русский и английский пословный — пока только отрывки Торы (владелец, 11.12.2026: «показывать по выбору в настройках»)
                  ...(siddur
                    ? (['ru', 'en'] as const).map((g) =>
                        item(view.glossLang === g, g.toUpperCase(), GLOSS_NAME[g], L('Wort für Wort — vorerst nur die Toralesung (Montag, Donnerstag, Rosch Chodesch, Feste)', 'Word by word — so far only the Torah reading (Monday, Thursday, Rosh Chodesh, festivals)', 'Пословно — пока только чтение Торы (понедельник, четверг, Рош ходеш, праздники)', 'Слово за словом — поки лише читання Тори (понеділок, четвер, Рош ходеш, свята)'), () => setV({ ...view, glossLang: g })),
                      )
                    : [])]}
            </>
          )}
          {layout && paired && withHebrew && (
            <>
              <div className="tk-view-sep" />
              <div className="tk-view-head">{t('reading.cols')}</div>
              {item(!view.cols, 'אב/ab', t('reading.cols.no'), t('reading.cols.no.d'), () => setV({ ...view, cols: false }))}
              {item(view.cols, 'ab|אב', t('reading.cols.yes'), t('reading.cols.yes.d'), () => setV({ ...view, cols: true }))}
            </>
          )}
          {layout && paired && !(withHebrew && view.cols) && (
            <>
              <div className="tk-view-sep" />
              <div className="tk-view-head">{t('reading.trDir')}</div>
              {(['rtl', 'ltr'] as const).map((d) =>
                item(view.trDir === d, d === 'rtl' ? '←' : '→', t(`reading.trDir.${d}`), t(`reading.trDir.${d}.d`), () => setV({ ...view, trDir: d })),
              )}
              {withHebrew && (
                <>
                  <div className="tk-view-sep" />
                  <div className="tk-view-head">{t('reading.trBig')}</div>
                  {(['tr', 'he'] as const).map((b) =>
                    item(view.trBig === b, b === 'tr' ? `${t('reading.tr.ab')}+` : 'אב+', t(`reading.trBig.${b}`), t(`reading.trBig.${b}.d`), () => setV({ ...view, trBig: b })),
                  )}
                </>
              )}
            </>
          )}
          {siddur && (siddur.allInserts !== null || siddur.minyan !== null) && (
            <>
              <div className="tk-view-sep" />
              <div className="tk-view-head">{t('siddur.set.h')}</div>
              {siddur.allInserts !== null && (
                <>
                  {item(!siddur.allInserts, '📅', t('siddur.showToday'), t('siddur.auto'), () => siddur.setAllInserts(false))}
                  {item(siddur.allInserts, '＋', t('siddur.showAll'), t('siddur.allNote'), () => siddur.setAllInserts(true))}
                </>
              )}
              {siddur.minyan !== null &&
                item(siddur.minyan, '10', t('siddur.mn.set'), t('siddur.mn.set.d'), () => siddur.setMinyan(!siddur.minyan), 'menuitemcheckbox')}
            </>
          )}
          {(translit || layout || !!siddur) && <div className="tk-view-sep" />}
          <div className="tk-view-head">{t('reading.size')}</div>
          <div className="rd-size" role="group" aria-label={t('reading.size')}>
            <button type="button" className="rd-size-btn" disabled={view.size <= SIZE_MIN} aria-label={t('reading.sizeDown')} title={t('reading.sizeDown')} onClick={() => setV({ ...view, size: view.size - 1 })}>
              <span aria-hidden="true">A−</span>
            </button>
            <button type="button" className="rd-size-now" title={t('reading.sizeReset')} aria-label={`${t('reading.sizeReset')} · ${Math.round(sizeScale(view.size) * 100)} %`} onClick={() => setV({ ...view, size: 0 })}>
              {Math.round(sizeScale(view.size) * 100)} %
            </button>
            <button type="button" className="rd-size-btn rd-size-up" disabled={view.size >= SIZE_MAX} aria-label={t('reading.sizeUp')} title={t('reading.sizeUp')} onClick={() => setV({ ...view, size: view.size + 1 })}>
              <span aria-hidden="true">A+</span>
            </button>
          </div>
          <small className="rd-set-d rd-size-d">{t('reading.size.d')}</small>
          <div className="tk-view-sep" />
          <div className="tk-view-head">{t('reading.bg')}</div>
          <div className="rd-bgs" role="group" aria-label={t('reading.bg')}>
            {READING_BGS.map((b) => (
              <button key={b} type="button" role="menuitemradio" aria-checked={view.bg === b} className={`rd-bg-chip rd-bg-${b}`} onClick={() => setV({ ...view, bg: b })}>
                <span className="rd-bg-sw" aria-hidden="true" />
                <span>{t(`reading.bg.${b}`)}</span>
              </button>
            ))}
          </div>
          <div className="tk-view-sep" />
          <div className="tk-view-head">{t('reading.look')}</div>
          {item(view.taamim, '♫', t('reading.v.taamim'), t('reading.v.taamim.d'), () => setV({ ...view, taamim: !view.taamim }), 'menuitemcheckbox')}
          {living && item(view.living, '●', t('living.set'), t('living.set.d'), () => setV({ ...view, living: !view.living }), 'menuitemcheckbox')}
          {audio && (
            <>
              <div className="tk-view-sep" />
              <div className="tk-view-head">{t('reading.help')}</div>
              {PLAY_MODES.map((m) =>
                item(view.play === m, m === 'both' ? '♪✦' : m === 'voice' ? '♪' : '✦', t(`reading.mode.${m}`), t(`reading.mode.${m}.d`), () => {
                  setV({ ...view, play: m });
                  if (m === 'both') {
                    onBoth?.();
                    close();
                  }
                }),
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
