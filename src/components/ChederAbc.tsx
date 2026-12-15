/**
 * «Паровозик» → «Буквы и огласовки» (владелец, 14.12.2026: прислал две страницы — «здесь алфавит Тании, здесь алфавит в таблице»,
 * «организуй эргономично, понятно для пользователя»). Две вкладки: «Таблица» — весь Алеф-Бет рядами, как в учебнике (конечные — рядом,
 * פּ / פ, שׁ / שׂ, תּ / ת отдельно), и 12 огласовок; нажал — буква на весь экран, голос называет её; «Тания» — титульный лист
 * «Ликутей амарим» (ChederTitle.tsx). Данные — src/core/chederTitle.ts. Выбранная вкладка помнится на устройстве.
 */
import { useEffect, useState } from 'react';
import { DOVE, type Line } from '../core/cheder';
import { ABC_TABLE, NIKUD_TABLE, nikudExample, nikudOf, shownName, shownSound, type Nikud, type TableLetter } from '../core/chederTitle';
import type { Pron } from '../core/cheder';
import { say, stopCheder } from '../core/chederSpeech';
import { ChederTitle } from './ChederTitle';
import { PaintLetter } from './ChederPaint';

type Lang = 'ru' | 'en' | 'de';
const TX = {
  table: { ru: 'Таблица', en: 'Table', de: 'Tabelle' },
  tanya: { ru: 'Тания', en: 'Tanya', de: 'Tanja' },
  letters: { ru: 'Буквы', en: 'Letters', de: 'Buchstaben' },
  nikud: { ru: 'Огласовки', en: 'Vowel signs', de: 'Vokalzeichen' },
  sound: { ru: 'Звук', en: 'Sound', de: 'Laut' },
  again: { ru: 'Ещё раз', en: 'Again', de: 'Nochmal' },
  close: { ru: 'Назад к таблице', en: 'Back to the table', de: 'Zurück zur Tabelle' },
  paint: { ru: 'Разукрасить', en: 'Colour it', de: 'Ausmalen' },
  paintIt: { ru: 'Разукрась букву пальчиком', en: 'Colour the letter with your finger', de: 'Mal den Buchstaben mit dem Finger an' },
  done: { ru: 'Готово!', en: 'Done!', de: 'Fertig!' },
} as const;
const KEY = 'niflaot:cheder-abc';

type Big = { k: 'l'; l: TableLetter } | { k: 'n'; n: Nikud };

let run = 0;
async function sayAll(texts: string[]) {
  const me = ++run;
  for (const t of texts) {
    if (me !== run) return;
    await say(t);
  }
}

export function ChederAbc({ lang, pron, dove, print }: { lang: Lang; pron: Pron; dove: (d: Line, he: string) => void; print?: boolean }) {
  const a = pron === 'a';
  const [tab, setTab] = useState<'table' | 'tanya'>(() => {
    try {
      return localStorage.getItem(KEY) === 'tanya' ? 'tanya' : 'table';
    } catch {
      return 'table';
    }
  });
  const [big, setBig] = useState<Big | null>(null);
  const [painting, setPainting] = useState(false);
  useEffect(
    () => () => {
      run++;
    },
    [],
  );
  const pick = (t: 'table' | 'tanya') => {
    run++;
    stopCheder();
    setBig(null);
    setPainting(false);
    setTab(t);
    try {
      localStorage.setItem(KEY, t);
    } catch {}
  };
  const voice = (b: Big) => (b.k === 'l' ? [b.l.he] : b.n.id === 'shva' ? [b.n.he] : [b.n.he, nikudExample(b.n)]);
  const open = (b: Big) => {
    setBig(b);
    if (b.k === 'l') dove(DOVE.letter, b.l.he);
    else dove(DOVE.sign, b.n.he);
    void sayAll(voice(b));
  };
  const close = () => {
    run++;
    stopCheder();
    setBig(null);
    setPainting(false);
  };

  return (
    <div className="abc">
      {!print && <div className="abc-tabs" role="tablist">
        {(['table', 'tanya'] as const).map((t) => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} className={`abc-tab${tab === t ? ' on' : ''}`} onClick={() => pick(t)}>
            {t === 'table' ? '🔤' : '📖'} {TX[t][lang]}
          </button>
        ))}
      </div>}

      {tab === 'tanya' && !print ? (
        <ChederTitle lang={lang} pron={pron} dove={dove} />
      ) : (
        <div className="abc-table">
          <section className="abc-letters" aria-label={TX.letters[lang]}>
            <h2 className="abc-h he" lang="he" dir="rtl">
              אָלֶף־בֵּית
            </h2>
            <div className="abc-rows" dir="rtl">
              {ABC_TABLE.map((row, ri) => (
                <div key={ri} className="abc-row" style={{ gridTemplateColumns: `repeat(${row.length}, minmax(0, 1fr))` }}>
                  {row.map((l) => (
                    <button key={l.g} type="button" className="abc-cell he" lang="he" onClick={() => open({ k: 'l', l })} aria-label={shownName(l, a)[lang]} style={{ color: l.color }}>
                      {l.g}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </section>
          <section className="abc-nikud" aria-label={TX.nikud[lang]}>
            <h2 className="abc-h he" lang="he" dir="rtl">
              הַנְּקֻדּוֹת
            </h2>
            <div className="abc-ngrid" dir="rtl">
              {NIKUD_TABLE.flat().map((id) => {
                const n = nikudOf(id);
                return (
                  <button key={id} type="button" className="abc-ncell" onClick={() => open({ k: 'n', n })} aria-label={`${n.name[lang]} — ${shownSound(n, a)[lang]}`}>
                    <span className="he" lang="he" style={{ color: n.color }}>
                      {nikudExample(n)}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {big && painting && big.k === 'l' && (
            <div className="abc-big abc-paint" role="dialog" aria-modal="true">
              <div className="abc-paint-area">
                <PaintLetter key={big.l.g} he={big.l.g} label={TX.paintIt[lang]} onDone={() => {}} />
              </div>
              <div className="abc-big-btns">
                <button type="button" className="btn chd-btn" onClick={() => setPainting(false)}>
                  ✓ {TX.done[lang]}
                </button>
              </div>
            </div>
          )}
          {big && !painting && (
            <div className="abc-big" role="dialog" aria-modal="true" onClick={close}>
              <div className="abc-big-glyph he" lang="he" dir="rtl" style={{ color: big.k === 'l' ? big.l.color : big.n.color }}>
                {big.k === 'l' ? big.l.g : nikudExample(big.n)}
              </div>
              <div className="abc-big-he he" lang="he" dir="rtl">
                {big.k === 'l' ? big.l.he : big.n.he}
              </div>
              <div className="abc-big-name">
                <b>{big.k === 'l' ? shownName(big.l, a)[lang] : big.n.name[lang]}</b> · {TX.sound[lang]}: {shownSound(big.k === 'l' ? big.l : big.n, a)[lang]}
              </div>
              <div className="abc-big-btns">
                <button
                  type="button"
                  className="btn ghost chd-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    void sayAll(voice(big));
                  }}
                >
                  🔊 {TX.again[lang]}
                </button>
                {big.k === 'l' && (
                  <button
                    type="button"
                    className="btn ghost chd-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      stopCheder();
                      setPainting(true);
                    }}
                  >
                    🎨 {TX.paint[lang]}
                  </button>
                )}
                <button type="button" className="btn chd-btn" onClick={close}>
                  ↩ {TX.close[lang]}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
