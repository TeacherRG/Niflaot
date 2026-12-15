/**
 * «Паровозик» → «Загрузки» (владелец, 15.12.2026): лист для печати — `#/cheder/print/<memo | tanya | abc>`.
 * memo — памятка «Ахнасат ле-хедер» (картинка владельца, public/cheder/), tanya — цветной титульный лист «Ликутей амарим»,
 * abc — цветной алеф-бет с огласовками. Лист A4, внизу — подпись; «Распечатать / сохранить PDF» — окно печати браузера.
 */
import { useEffect } from 'react';
import { useI18n } from '../i18n';
import { normStore, type Pron } from '../core/cheder';
import { ChederTitle } from './ChederTitle';
import { ChederAbc } from './ChederAbc';
import './chederPage.css';

export type PrintKind = 'memo' | 'tanya' | 'abc';
export const PRINT_KINDS: PrintKind[] = ['memo', 'tanya', 'abc'];
export const MEMO_FILE = 'cheder/ahnasat-le-cheder.jpg';
/** подпись внизу каждого листа */
export const PRINT_SIGN = '© niflaot.app';

type Lang = 'ru' | 'en' | 'de';
const TX = {
  back: { ru: '← Назад', en: '← Back', de: '← Zurück' },
  print: { ru: '🖨 Распечатать / сохранить PDF', en: '🖨 Print / save as PDF', de: '🖨 Drucken / als PDF speichern' },
  memo: { ru: 'Памятка «Ахнасат ле-хедер»', en: 'Leaflet «Hachnasat le-Cheder»', de: 'Merkblatt «Hachnasat le-Cheder»' },
  tanya: { ru: 'Титульный лист Тании — в цвете', en: 'The Tanya title page — in colour', de: 'Titelblatt des Tanja — in Farbe' },
  abc: { ru: 'Алеф-бет и огласовки — в цвете', en: 'Alef-bet and vowel signs — in colour', de: 'Alef-Bet und Vokalzeichen — in Farbe' },
} as const;

function pron(): Pron {
  try {
    return normStore(JSON.parse(localStorage.getItem('niflaot:cheder') || 'null')).o.pron;
  } catch {
    return 'a';
  }
}

export function ChederPrint({ kind }: { kind: PrintKind }) {
  const { locale } = useI18n();
  const lang: Lang = locale === 'en' || locale === 'de' ? locale : 'ru';
  useEffect(() => {
    const was = document.title;
    document.title = TX[kind][lang];
    return () => void (document.title = was);
  }, [kind, lang]);
  const p = pron();
  return (
    <div className="chp">
      <style>{'@page{size:A4 portrait;margin:8mm}'}</style>
      <div className="chp-bar no-print">
        <a className="btn ghost" href="#/cheder">
          {TX.back[lang]}
        </a>
        <button type="button" className="btn" onClick={() => window.print()}>
          {TX.print[lang]}
        </button>
      </div>
      <div className={`chp-sheet chp-${kind}`}>
        <div className="chp-body">
          {kind === 'memo' ? (
            <img src={`/${MEMO_FILE}`} alt={TX.memo[lang]} />
          ) : kind === 'tanya' ? (
            <ChederTitle lang={lang} pron={p} dove={() => {}} print />
          ) : (
            <ChederAbc lang={lang} pron={p} dove={() => {}} print />
          )}
        </div>
        <div className="chp-sign">{PRINT_SIGN}</div>
      </div>
    </div>
  );
}
