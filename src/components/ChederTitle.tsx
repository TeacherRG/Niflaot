/**
 * «Паровозик» → «Ликутей амарим» — титульный лист Тании: нажми на любую букву — голубка называет её, внизу — её имя, звук и слово-картинка;
 * под крупными буквами заглавия — кружки огласовок (название и слог). Вкладка раздела «Буквы и огласовки» (ChederAbc.tsx).
 * Данные — src/core/chederTitle.ts. Всё на одном экране: лист — колонка с container queries, на телефоне боком — карточка сбоку.
 */
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { CH_LETTERS, DOVE, type Line, type Pron } from '../core/cheder';
import { LETTER_COLOR, RAINBOW, shownSound, TITLE_LINES, TITLE_WORDS, nikudOf, syllable, type Nikud } from '../core/chederTitle';
import { say } from '../core/chederSpeech';
import { letterName, letterSound } from '../core/letterNames';

type Lang = 'ru' | 'en' | 'de';
const TX = {
  colors: { ru: 'Цвета', en: 'Colours', de: 'Farben' },
  sound: { ru: 'Звук', en: 'Sound', de: 'Laut' },
  sign: { ru: 'огласовка', en: 'vowel sign', de: 'Vokalzeichen' },
  tav: { ru: 'т, без точки — с', en: 't, without the dot — s', de: 't, ohne Punkt — s' },
  repeat: { ru: 'Нажмите, чтобы послушать ещё раз', en: 'Tap to hear it again', de: 'Tippen, um es noch einmal zu hören' },
  mode: {
    ru: ['по буквам', 'радуга', 'чёрный'],
    en: ['by letter', 'rainbow', 'black'],
    de: ['nach Buchstaben', 'Regenbogen', 'schwarz'],
  },
} as const;

type Focus = { k: 'letter'; c: string; show: string } | { k: 'nikud'; n: Nikud; c: string };

let run = 0;
async function sayAll(texts: string[]) {
  const me = ++run;
  for (const t of texts) {
    if (me !== run) return;
    await say(t);
  }
}

export function ChederTitle({ lang, pron, dove, print }: { lang: Lang; pron: Pron; dove: (d: Line, he: string) => void; print?: boolean }) {
  const a = pron === 'a';
  const [mode, setMode] = useState(0);
  const [focus, setFocus] = useState<Focus>({ k: 'letter', c: 'ל', show: 'ל' });
  const [pop, setPop] = useState<string | null>(null);
  const idx = useRef(0);
  // ушли со страницы — недосказанное не договариваем
  useEffect(
    () => () => {
      run++;
    },
    [],
  );

  const colorOf = (c: string, i: number) => (mode === 2 ? undefined : mode === 1 ? RAINBOW[i % RAINBOW.length] : LETTER_COLOR[c]);
  const bounce = (key: string) => {
    setPop(null);
    requestAnimationFrame(() => setPop(key));
  };
  const letterInfo = (c: string) => CH_LETTERS.find((l) => l.he === c);

  const tapLetter = (c: string, show: string, key: string) => {
    const l = letterInfo(c);
    if (!l) return;
    bounce(key);
    setFocus({ k: 'letter', c, show });
    dove(DOVE.letter, l.name);
    void sayAll([l.name]);
  };
  const tapNikud = (n: Nikud, c: string, key: string) => {
    bounce(key);
    setFocus({ k: 'nikud', n, c });
    dove(DOVE.sign, n.he);
    void sayAll([n.he, syllable(c, n)]);
  };
  const again = () => {
    if (focus.k === 'letter') tapLetter(focus.c, focus.show, 'focus');
    else tapNikud(focus.n, focus.c, 'focus');
  };

  // буквы строк: нажатие — через один обработчик на листе
  const onPage = (e: MouseEvent) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('[data-c]');
    if (el) tapLetter(el.dataset.c!, el.dataset.c!, el.dataset.k!);
  };
  idx.current = 0;
  const line = (text: string, k: string) =>
    [...text].map((ch, i) => {
      if (!LETTER_COLOR[ch]) return ch;
      const key = `${k}-${i}`;
      const n = idx.current++;
      return (
        <span key={key} data-c={ch} data-k={key} className={`tp-ch${pop === key ? ' pop' : ''}`} style={{ color: colorOf(ch, n) }}>
          {ch}
        </span>
      );
    });

  const cur = focus.k === 'letter' ? letterInfo(focus.c) : null;
  return (
    <div className="tp">
      <div className="tp-page he" lang="he" dir="rtl" onClick={onPage}>
        <div className="tp-top">{line(TITLE_LINES.top, 'top')}</div>
        <div className="tp-row">
          <div className="tp-side">
            {TITLE_LINES.right.map((t, i) => (
              <div key={i}>{line(t, `r${i}`)}</div>
            ))}
          </div>
          <div className="tp-center">
            {TITLE_LINES.center.map((t, i) => (
              <div key={i}>{line(t, `c${i}`)}</div>
            ))}
          </div>
          <div className="tp-side">
            {TITLE_LINES.left.map((t, i) => (
              <div key={i}>{line(t, `l${i}`)}</div>
            ))}
          </div>
        </div>
        <div className="tp-sefer">{line(TITLE_LINES.sefer, 'sefer')}</div>
        <div className="tp-title">
          {TITLE_WORDS.map((w, wi) => (
            <span key={wi} className="tp-word">
              {w.map((x, i) => {
                const key = `t${wi}-${i}`;
                const n = x.nk ? nikudOf(x.nk) : null;
                return (
                  <span key={i} className="tp-unit">
                    <button
                      type="button"
                      className={`tp-big${pop === key ? ' pop' : ''}`}
                      style={{ color: colorOf(x.c, idx.current++) }}
                      onClick={(e) => {
                        e.stopPropagation();
                        tapLetter(x.c, x.show, key);
                      }}
                      aria-label={letterName(x.c, lang)}
                    >
                      {x.show}
                    </button>
                    {n ? (
                      <button
                        type="button"
                        className={`tp-nk${pop === key + 'n' ? ' pop' : ''}`}
                        style={{ color: n.color }}
                        onClick={(e) => {
                          e.stopPropagation();
                          tapNikud(n, x.c, key + 'n');
                        }}
                        aria-label={`${n.name[lang]} — ${shownSound(n, a)[lang]}`}
                      >
                        <span>{n.id === 'shuruk' ? 'וּ' : `◌${n.mark}`}</span>
                      </button>
                    ) : (
                      <span className="tp-nk-sp" />
                    )}
                  </span>
                );
              })}
            </span>
          ))}
        </div>
        <div className="tp-chelek">{line(TITLE_LINES.chelek, 'chelek')}</div>
        <div className="tp-small">{line(TITLE_LINES.hanikra, 'hanikra')}</div>
        <div className="tp-beinonim">{line(TITLE_LINES.beinonim, 'bein')}</div>
        <div className="tp-para">
          {TITLE_LINES.para.map((t, i) => (
            <div key={i}>{line(t, `p${i}`)}</div>
          ))}
        </div>
      </div>

      {!print && <div className="tp-panel">
        <div className="tp-focus">
          <button type="button" className={`tp-glyph he${pop === 'focus' ? ' pop' : ''}`} lang="he" dir="rtl" onClick={again} title={TX.repeat[lang]}>
            <span style={{ color: focus.k === 'letter' ? LETTER_COLOR[focus.c] : focus.n.color }}>{focus.k === 'letter' ? focus.show : syllable(focus.c, focus.n)}</span>
          </button>
          <div className="tp-info">
            {focus.k === 'letter' ? (
              <>
                <b>{letterName(focus.c, lang)}</b>{' '}
                <span className="he" lang="he" dir="rtl">
                  {cur?.name}
                </span>
                <div>
                  {TX.sound[lang]}: {a && focus.c === 'ת' ? TX.tav[lang] : letterSound(focus.c, lang)}
                </div>
                {cur && (
                  <div>
                    <span aria-hidden="true">{cur.emoji}</span>{' '}
                    <span className="he" lang="he" dir="rtl">
                      {cur.word}
                    </span>{' '}
                    — {cur.tr[lang]}
                  </div>
                )}
              </>
            ) : (
              <>
                <b>{focus.n.name[lang]}</b>{' '}
                <span className="he" lang="he" dir="rtl">
                  {focus.n.he}
                </span>
                <div>
                  {TX.sign[lang]} · {TX.sound[lang]}: {shownSound(focus.n, a)[lang]}
                </div>
              </>
            )}
          </div>
          <button type="button" className="btn ghost tp-mode" onClick={() => setMode((m) => (m + 1) % 3)} aria-label={`${TX.colors[lang]}: ${TX.mode[lang][mode]}`}>
            🎨 <small>{TX.mode[lang][mode]}</small>
          </button>
        </div>
      </div>}
    </div>
  );
}
