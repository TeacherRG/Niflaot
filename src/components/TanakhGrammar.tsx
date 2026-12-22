/**
 * «Грамматический разбор» отрывка дня Пророков и Писаний (владелец, 01.12.2026: «в Невиим — вкладка вместо перевода: слова с переводом
 * слова, грамматический разбор глагола и так далее»). Разбор — Open Scriptures Hebrew Bible (public/tanakh/morph/<дата>.json,
 * src/core/morph.ts), основная форма — по номеру слова из public/tanakh/words/<дата>.json.
 *
 * Вид для телефона (замечания владельца, 02.11.2026: «взгляд мечется между правым краем и левым, строки рвутся — „ед. / ч.“, части слова не
 * связаны с разбором»): два режима — «Нажать на слово» (по умолчанию: стих целиком и его перевод, нажатое слово — карточкой в шторке внизу,
 * ‹ › — соседние слова) и «Все слова» (карточки списком под стихом). Карточка — сверху вниз, без двух краёв: слово крупно, раскрашенное по
 * частям (приставки — синие, окончание — оранжевое), чтение и 🔊; основная форма, перевод и корень; разбор — плашками, которые не рвутся;
 * приставки и окончание — плашками тех же цветов, что в слове.
 */
import { InfoMenu } from './InfoMenu';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useI18n } from '../i18n';
import { analyze, holyName, loadMorph, type Analysis, type DayMorph, type NameNote } from '../core/morph';
import { headOf, loadDict, loadLex, type Dict, type DayWords, type WordLang } from '../core/words';
import { readHebrew } from '../core/translit';
import { speakHe, useHeVoice } from '../core/heSpeech';
import type { DayVerse, Tr } from '../core/tanakh';
import type { Section } from '../core/tanakhCycle';

// знаки кантилляции, метег, пасек и соф пасук — без огласовок
const CANT = /[\u0591-\u05AF\u05BD\u05C0\u05C3]/g;
type Mode = 'tap' | 'all';
const MODE_KEY = 'niflaot:gr-mode';

/** всё, что карточка знает о слове */
interface WordInfo {
  key: string;
  n: number;
  word: string;
  a: Analysis | null;
  holy: boolean;
  name: boolean;
  note: NameNote | null;
  base?: { he: string; tr?: string; root?: string };
  kq?: 'qere' | 'ketiv';
}

/** слово по частям: приставки, основа, окончание — по числу букв из разбора; не сошлось — целиком */
function colored(word: string, split?: [number, number, number]): ReactNode {
  const cl = word.match(/[א-ת][^א-ת]*/g);
  if (!split || !cl || split[0] + split[1] + split[2] !== cl.length || (!split[0] && !split[2])) return word;
  const pre = cl.slice(0, split[0]).join('');
  const base = cl.slice(split[0], split[0] + split[1]).join('');
  const suf = cl.slice(split[0] + split[1]).join('');
  return (
    <>
      {pre && <span className="gm-pre">{pre}</span>}
      {base}
      {suf && <span className="gm-suf">{suf}</span>}
    </>
  );
}

const rootOf = (r?: string) => (r ? [...r.replace(/[^א-ת]/g, '')].join('-') : '');

export function TanakhGrammar({ verses, date, section, parse, tr }: { verses: DayVerse[]; date: string; section: Section; parse?: DayWords[Section]['v']; tr: Tr | null }) {
  const { t, locale } = useI18n();
  const [morph, setMorph] = useState<DayMorph | null | undefined>(undefined);
  const [dict, setDict] = useState<Dict | null>(null);
  const [lex, setLex] = useState<Record<string, string>>({});
  const [mode, setModeState] = useState<Mode>(() => {
    try {
      return localStorage.getItem(MODE_KEY) === 'all' ? 'all' : 'tap';
    } catch {
      return 'tap';
    }
  });
  const setMode = (m: Mode) => {
    setModeState(m);
    try {
      localStorage.setItem(MODE_KEY, m);
    } catch {}
  };
  useEffect(() => {
    let live = true;
    setMorph(undefined);
    loadMorph(date).then((m) => live && setMorph(m));
    return () => {
      live = false;
    };
  }, [date]);
  useEffect(() => {
    let live = true;
    const lang = (locale === 'en' || locale === 'de' ? locale : 'ru') as WordLang;
    loadDict(lang).then((d) => live && setDict(d));
    loadLex().then((l) => live && setLex(l));
    return () => {
      live = false;
    };
  }, [locale]);
  // выбранное слово: «стих#номер» — подсвечено и в стихе, и в разборе
  const [act, setAct] = useState('');
  const byId = useMemo(() => new Map(dict?.words.map((w) => [w.id, w]) ?? []), [dict]);
  const idOf = (key: string) => key.replace(/[ :]/g, '-');

  // слова дня по порядку — для ‹ › в шторке
  const order = useMemo(() => {
    const out: { key: string; n: number }[] = [];
    for (const v of verses) {
      const key = `${v.b} ${v.c}:${v.v}`;
      v.he.replace(/׃/g, '').split(/[ ־]+/).filter(Boolean).forEach((w, n) => /[א-ת]/.test(w) && out.push({ key, n }));
    }
    return out;
  }, [verses]);

  // Esc закрывает шторку
  useEffect(() => {
    if (!act || mode !== 'tap') return;
    const on = (e: KeyboardEvent) => e.key === 'Escape' && setAct('');
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [act, mode]);

  if (morph === undefined) return <p className="tk-note">{t('tanakh.loading')}</p>;
  if (!morph) return <p className="tk-note">{t('gr.none')}</p>;
  const rows = morph[section] ?? {};

  const info = (key: string, n: number): WordInfo | null => {
    const v = verses.find((x) => `${x.b} ${x.c}:${x.v}` === key);
    if (!v) return null;
    const words = v.he.replace(/׃/g, '').split(/[ ־]+/).filter(Boolean);
    const w = words[n];
    if (!w || !/[א-ת]/.test(w)) return null;
    const ms = rows[key] ?? [];
    const codes = parse?.[key] ?? [];
    const a = typeof ms[n] === 'string' ? analyze(ms[n] as string, locale) : null;
    const code = codes[n];
    const num = typeof code === 'string' ? code.split('|')[1] ?? '' : '';
    const prevCode = n > 0 ? codes[n - 1] : 0;
    const prevNum = typeof prevCode === 'string' ? prevCode.split('|')[1] ?? '' : '';
    // Имена (замечания раввина, 01.12.2026): ה׳ и Адни — без грамматического разбора; у אֱלֹהִים, אֵל, שַׁדַּי… — пояснение
    const { holy, note } = holyName(num, prevNum, w, ms[n]);
    // אֲדֹנִי с хириком — «господин мой», словарная запись — אָדוֹן (113), не Имя
    const dictNum = num === '136' && !holy ? '113' : num;
    const entry = byId.get(dictNum);
    // кетив (без огласовок, за ним — кри в скобках) и кри: что пишется и что читается
    const qere = w.startsWith('[') || (n > 0 && words[n - 1].startsWith('[') && !words[n - 1].endsWith(']'));
    const ketiv = !qere && !/[ְ-ֻ]/.test(w) && (words[n + 1] ?? '').startsWith('[');
    const base =
      holy || num === 'n' ? undefined
      : a?.pronoun ? { he: w.replace(/[֑-ֽ֯׀׃[\]]/g, ''), tr: a.pronoun }
      : entry ? { he: headOf(entry), tr: dict?.tr[dictNum], root: entry.root }
      : a?.prep ? { he: a.prep.he, tr: a.prep.t }
      : lex[num] ? { he: lex[num] }
      : undefined;
    return { key, n, word: w.replace(CANT, '').replace(/[[\]]/g, ''), a, holy, name: num === 'n', note, base, kq: qere ? 'qere' : ketiv ? 'ketiv' : undefined };
  };

  const at = order.findIndex((x) => `${x.key}#${x.n}` === act);
  const open = (key: string, n: number) => {
    setAct(`${key}#${n}`);
    if (mode === 'all') document.getElementById(`gw-${idOf(key)}-${n}`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
  const step = (d: number) => {
    const x = order[at + d];
    if (!x) return;
    setAct(`${x.key}#${x.n}`);
    // слово в стихе — на виду над шторкой
    document.getElementById(`gh-${idOf(x.key)}-${x.n}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  };
  const sheet = mode === 'tap' && at >= 0 ? info(order[at].key, order[at].n) : null;

  return (
    <div className={`gr-day gm-${mode}`}>
      <div className="gm-bar no-print">
        <div className="gm-modes" role="tablist" aria-label={t('gm.modeLabel')}>
          {(['tap', 'all'] as const).map((m) => (
            <button key={m} type="button" role="tab" aria-selected={mode === m} className={mode === m ? 'on' : ''} onClick={() => setMode(m)}>
              {t(m === 'tap' ? 'gm.modeTap' : 'gm.modeAll')}
            </button>
          ))}
        </div>
        {/* что в разборе и откуда — в «ⓘ», не на экране (владелец, 22.12.2026) */}
        <InfoMenu hints={[{ key: 'gr.hint' }]} />
        {mode === 'tap' && <p className="tk-hint">{t('gm.hintTap')}</p>}
      </div>
      {verses.map((v) => {
        const key = `${v.b} ${v.c}:${v.v}`;
        const words = v.he.replace(/׃/g, '').split(/[ ־]+/).filter(Boolean);
        return (
          <section key={key} className="gv" id={`v-${v.b}-${v.c}-${v.v}`}>
            <div className="gv-text">
              <div className="gv-he he" lang="he" dir="rtl">
                <b className="gv-num">
                  {v.c}:{v.v}
                </b>{' '}
                {(() => {
                  let n = -1;
                  return v.he.split(/([ ־]+)/).map((part, k) => {
                    if (!part) return null;
                    if (/^[ ־]+$/.test(part)) return <span key={k}>{part}</span>;
                    n += 1;
                    const i = n;
                    if (!/[א-ת]/.test(part)) return <span key={k}>{part}</span>;
                    return (
                      <span
                        key={k}
                        id={`gh-${idOf(key)}-${i}`}
                        className={`gv-w${act === `${key}#${i}` ? ' on' : ''}`}
                        role="button"
                        tabIndex={0}
                        onClick={() => open(key, i)}
                        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), open(key, i))}
                      >
                        {part}
                      </span>
                    );
                  });
                })()}
              </div>
              {tr && v[tr] && <p className="gr-tr">{v[tr]}</p>}
            </div>
            {mode === 'all' && (
              <ol className="gw-list">
                {words.map((_, n) => {
                  const x = info(key, n);
                  if (!x) return null;
                  return (
                    <li key={n} id={`gw-${idOf(key)}-${n}`} className={`gw-row${act === `${key}#${n}` ? ' on' : ''}`} onClick={() => setAct(`${key}#${n}`)}>
                      <WordCard x={x} />
                    </li>
                  );
                })}
              </ol>
            )}
          </section>
        );
      })}
      {sheet && (
        <div className="gm-sheet no-print" role="dialog" aria-label={sheet.word}>
          <div className="gm-sheet-bar">
            <button type="button" className="gm-nav" onClick={() => step(-1)} disabled={at <= 0} aria-label={t('gm.prev')}>
              ‹
            </button>
            <span className="gm-where">{sheet.key.replace(/^\S+ /, '')}</span>
            <button type="button" className="gm-nav" onClick={() => step(1)} disabled={at >= order.length - 1} aria-label={t('gm.next')}>
              ›
            </button>
            <button type="button" className="gm-close" onClick={() => setAct('')} aria-label={t('menu.close')}>
              ×
            </button>
          </div>
          <WordCard x={sheet} />
        </div>
      )}
    </div>
  );
}

/** карточка слова: сверху вниз, без двух краёв */
function WordCard({ x }: { x: WordInfo }) {
  const { t, locale } = useI18n();
  const voice = useHeVoice();
  const lang = locale === 'en' || locale === 'de' ? locale : 'ru';
  const a = x.a;
  // Имена не произносятся и не читаются по буквам
  const read = !x.holy && !x.kq ? readHebrew(x.word, lang) : '';
  return (
    <div className="gm-card">
      <div className="gm-top">
        <span className="he gm-word" lang="he" dir="rtl">
          {x.holy ? x.word : colored(x.word, a?.split)}
        </span>
        {read && <span className="gm-read">{read}</span>}
        {voice && !x.holy && (
          <button
            type="button"
            className="gm-say"
            aria-label={t('gm.say')}
            onClick={(e) => {
              e.stopPropagation();
              speakHe(x.word);
            }}
          >
            🔊
          </button>
        )}
        {x.kq && <small className="gr-kq">{t(x.kq === 'qere' ? 'gr.qere' : 'gr.ketiv')}</small>}
      </div>
      <div className="gm-base">
        {x.holy ? (
          <b>{t('gr.holy')}</b>
        ) : x.name ? (
          <span className="gr-muted">{t('gr.name')}</span>
        ) : x.base ? (
          <>
            <span className="he gm-head" lang="he">
              {x.base.he}
            </span>
            {x.base.tr && <span className="gm-mean"> — {x.base.tr}</span>}
            {x.base.root && rootOf(x.base.root).length > 1 && (
              <span className="gm-root" title={t('gm.root')}>
                √{' '}
                <span className="he" lang="he">
                  {rootOf(x.base.root)}
                </span>
              </span>
            )}
          </>
        ) : (
          <span className="gr-muted">—</span>
        )}
      </div>
      {a && !x.holy && !x.name && (
        <div className="gm-tags">
          {a.pos && <span className="gm-tag gm-pos">{a.pos}</span>}
          {a.tags.map((d, k) => (
            <span key={k} className="gm-tag">
              {/* короткая плашка — одной строкой («ед. ч.» не рвётся), длинная переносится по словам */}
              {d.length <= 28 ? d.replace(/ /g, '\u00a0') : d}
            </span>
          ))}
          {a.aramaic && <span className="gm-tag gm-aram">{t('gr.aram')}</span>}
        </div>
      )}
      {a && (a.prefixes.length > 0 || a.suffix) && (
        <div className="gm-parts">
          {a.prefixes.map((p, k) => (
            <span key={k} className="gm-part gm-p-pre">
              <span className="he" lang="he">
                {p.he}
              </span>{' '}
              {p.t}
            </span>
          ))}
          {a.suffix && !x.holy && (
            <span className="gm-part gm-p-suf">
              <span className="he" lang="he">
                {a.suffix.he}
              </span>{' '}
              {a.suffix.t}
            </span>
          )}
        </div>
      )}
      {x.note && <small className="gr-note">{t(x.note)}</small>}
    </div>
  );
}
