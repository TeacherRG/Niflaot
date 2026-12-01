/**
 * «Грамматический разбор» отрывка дня Пророков и Писаний (владелец, 01.12.2026: «в Невиим — вкладка вместо перевода: слова с переводом
 * слова, грамматический разбор глагола и так далее»): под каждым стихом — его слова таблицей: слово, приставки и что они значат,
 * основная форма и её перевод (словарь проекта), часть речи и разбор (у глагола — биньян, время, лицо, род, число), окончание-местоимение.
 * Разбор — Open Scriptures Hebrew Bible (public/tanakh/morph/<дата>.json, src/core/morph.ts), основная форма — по номеру слова из
 * public/tanakh/words/<дата>.json.
 */
import { useEffect, useMemo, useState } from 'react';
import { useI18n } from '../i18n';
import { analyze, loadMorph, type DayMorph } from '../core/morph';
import { headOf, loadDict, loadLex, type Dict, type DayWords, type WordLang } from '../core/words';
import type { DayVerse, Tr } from '../core/tanakh';
import type { Section } from '../core/tanakhCycle';

const CANT = /[֑-ֽ֯׀׃]/g;

export function TanakhGrammar({ verses, date, section, parse, tr }: { verses: DayVerse[]; date: string; section: Section; parse?: DayWords[Section]['v']; tr: Tr | null }) {
  const { t, locale } = useI18n();
  const [morph, setMorph] = useState<DayMorph | null | undefined>(undefined);
  const [dict, setDict] = useState<Dict | null>(null);
  const [lex, setLex] = useState<Record<string, string>>({});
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
  const pick = (key: string, n: number, scrollTo: 'row' | 'word') => {
    setAct(`${key}#${n}`);
    const el = document.getElementById(`${scrollTo === 'row' ? 'gw' : 'gh'}-${key.replace(/[ :]/g, '-')}-${n}`);
    el?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
  const byId = useMemo(() => new Map(dict?.words.map((w) => [w.id, w]) ?? []), [dict]);

  if (morph === undefined) return <p className="tk-note">{t('tanakh.loading')}</p>;
  if (!morph) return <p className="tk-note">{t('gr.none')}</p>;
  const rows = morph[section] ?? {};

  return (
    <div className="gr-day">
      <p className="tk-hint no-print">{t('gr.hint')}</p>
      {verses.map((v) => {
        const key = `${v.b} ${v.c}:${v.v}`;
        const words = v.he.replace(/׃/g, '').split(/[ ־]+/).filter(Boolean);
        const codes = parse?.[key] ?? [];
        const ms = rows[key] ?? [];
        return (
          <section key={key} className="gv" id={`v-${v.b}-${v.c}-${v.v}`}>
            <div className="gv-text">
              <div className="gv-he he" lang="he" dir="rtl">
                <b className="gv-num">{v.c}:{v.v}</b>{' '}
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
                        id={`gh-${key.replace(/[ :]/g, '-')}-${i}`}
                        className={`gv-w${act === `${key}#${i}` ? ' on' : ''}`}
                        role="button"
                        tabIndex={0}
                        onClick={() => pick(key, i, 'row')}
                        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), pick(key, i, 'row'))}
                      >
                        {part}
                      </span>
                    );
                  });
                })()}
              </div>
              {tr && v[tr] && <p className="gr-tr">{v[tr]}</p>}
            </div>
            <ol className="gw-list">
                {words.map((w, n) => {
                  // «]» и другие куски без букв (кри в скобках через макаф) — не слово
                  if (!/[א-ת]/.test(w)) return null;
                  const a = typeof ms[n] === 'string' ? analyze(ms[n] as string, locale) : null;
                  const code = codes[n];
                  const num = typeof code === 'string' ? code.split('|')[1] ?? '' : '';
                  const entry = byId.get(num);
                  const name = num === 'n';
                  // Имена (замечания раввина, 01.12.2026): ה׳ и Адни — без грамматического разбора, как «мои господа» Имя не разбирают;
                  // у אֱלֹהִים, אֵל, אֱלוֹהַּ, שַׁדַּי и צְבָאוֹת в «ה׳ צב-אות» — пояснение
                  const holy = num === 'H' || num === '136';
                  const prevCode = n > 0 ? codes[n - 1] : 0;
                  const prevNum = typeof prevCode === 'string' ? prevCode.split('|')[1] ?? '' : '';
                  const note =
                    num === 'H' ? 'gr.noteTetra'
                    : num === '136' ? 'gr.noteAdni'
                    : num === '430' ? 'gr.noteElokim'
                    : num === '410' || num === '433' || num === '7706' ? 'gr.noteEl'
                    : num === '6635' && (prevNum === 'H' || prevNum === '430') ? 'gr.noteTzvaot'
                    : null;
                  // кетив (без огласовок, за ним — кри в скобках) и кри: что пишется и что читается
                  const qere = w.startsWith('[') || (n > 0 && words[n - 1].startsWith('[') && !words[n - 1].endsWith(']'));
                  const ketiv = !qere && !/[\u05B0-\u05BB]/.test(w) && (words[n + 1] ?? '').startsWith('[');
                  return (
                    <li
                      key={n}
                      id={`gw-${key.replace(/[ :]/g, '-')}-${n}`}
                      className={`gw-row${act === `${key}#${n}` ? ' on' : ''}`}
                      onClick={() => pick(key, n, 'word')}
                    >
                      <span className="he gw-w" lang="he" dir="rtl">
                        {w.replace(CANT, '').replace(/[[\]]/g, '')}
                        {(qere || ketiv) && <small className="gr-kq">{t(qere ? 'gr.qere' : 'gr.ketiv')}</small>}
                      </span>
                      <div className="gw-base">
                        {num === 'H' ? (
                          <span className="gr-muted">{t('gr.holy')}</span>
                        ) : name ? (
                          <span className="gr-muted">{t('gr.name')}</span>
                        ) : a?.pronoun ? (
                          <>
                            <span className="he gr-base" lang="he">
                              {w.replace(/[\u0591-\u05AF\u05BD\u05C0\u05C3[\]]/g, '')}
                            </span>{' '}
                            <span className="gr-mean">{a.pronoun}</span>
                          </>
                        ) : entry ? (
                          <>
                            <span className="he gr-base" lang="he">
                              {headOf(entry)}
                            </span>{' '}
                            {dict?.tr[num] && <span className="gr-mean">{dict.tr[num]}</span>}
                          </>
                        ) : a?.prep ? (
                          <>
                            <span className="he gr-base" lang="he">
                              {a.prep.he}
                            </span>{' '}
                            <span className="gr-mean">{a.prep.t}</span>
                          </>
                        ) : lex[num] ? (
                          <span className="he gr-base" lang="he">
                            {lex[num]}
                          </span>
                        ) : (
                          <span className="gr-muted">—</span>
                        )}
                      </div>
                      <div className="gw-an">
                        {holy ? (
                          <>
                            {a?.prefixes.map((p, k) => (
                              <span key={k} className="gr-chip">
                                <span className="he" lang="he">
                                  {p.he}
                                </span>{' '}
                                {p.t}
                              </span>
                            ))}
                            <b>{t('gr.holy')}</b>
                          </>
                        ) : a ? (
                          <>
                            {a.prefixes.map((p, k) => (
                              <span key={k} className="gr-chip">
                                <span className="he" lang="he">
                                  {p.he}
                                </span>{' '}
                                {p.t}
                              </span>
                            ))}
                            <b>{a.pos}</b>
                            {a.aramaic && <span className="gr-muted"> · {t('gr.aram')}</span>}
                            {a.details.length > 0 && <span className="gr-det"> · {a.details.join(' · ')}</span>}
                            {a.suffix && (
                              <span className="gr-chip gr-suf">
                                {t('gr.suffix')}{' '}
                                <span className="he" lang="he">
                                  {a.suffix.he}
                                </span>{' '}
                                {a.suffix.t}
                              </span>
                            )}
                          </>
                        ) : (
                          <span className="gr-muted">—</span>
                        )}
                        {note && <small className="gr-note">{t(note)}</small>}
                      </div>
                    </li>
                  );
                })}
            </ol>
          </section>
        );
      })}
    </div>
  );
}
