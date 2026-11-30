/**
 * «Святой язык» → тренажёр «Алеф-бет» (src/core/alefBet.ts; владелец, 30.11.2026): все 31 плитка на одном экране, цветные;
 * нажатие — карточка буквы (крупно, название, звук, слог) и голос (src/core/heSpeech.ts): название на иврите и слог.
 */
import { useEffect, useMemo, useState } from 'react';
import { useI18n } from '../i18n';
import { alefBet } from '../core/alefBet';
import { sayItem, useCanSay } from '../core/heSpeech';

const COLORS = ['#e53935', '#1e88e5', '#d81b60', '#c13ce0', '#43a047', '#c0ca33', '#fb8c00', '#6d4c41', '#3949ab', '#00897b'];

export function AlefBet({ onClose }: { onClose: () => void }) {
  const { t, locale } = useI18n();
  const letters = useMemo(() => alefBet(locale), [locale]);
  const [open, setOpen] = useState<number | null>(null);
  const can = useCanSay();
  const show = (i: number) => {
    setOpen(i);
    const x = letters[i];
    sayItem({ key: x.key, he: x.he, tr: x.name });
  };
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') (open === null ? onClose() : setOpen(null));
      if (open !== null && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
        // справа налево: ← — следующая буква
        const step = e.key === 'ArrowLeft' ? 1 : -1;
        show((open + step + letters.length) % letters.length);
      }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });
  const x = open === null ? null : letters[open];
  return (
    <div className="ab" role="dialog" aria-modal="true" aria-label={t('ab.title')}>
      <header className="ab-top">
        <button type="button" className="ab-icon" onClick={onClose} aria-label={t('ab.back')}>
          ←
        </button>
        <b className="he" lang="he">
          אבג
        </b>
        <small>{t('ab.hint')}</small>
      </header>
      <div className="ab-grid" dir="rtl">
        {letters.map((l, i) => (
          <button key={l.key} type="button" className="ab-tile" style={{ ['--c' as string]: COLORS[i % COLORS.length] }} onClick={() => show(i)} aria-label={`${l.name} — ${l.sound}`}>
            <span className="he" lang="he">
              {l.he}
            </span>
          </button>
        ))}
      </div>
      {x && open !== null && (
        <div className="ab-shade" onClick={() => setOpen(null)}>
          <div className="ab-card" onClick={(e) => e.stopPropagation()} style={{ ['--c' as string]: COLORS[open % COLORS.length] }}>
            <button type="button" className="ab-icon ab-x" onClick={() => setOpen(null)} aria-label={t('ab.close')}>
              ×
            </button>
            <span className="he ab-big" lang="he">
              {x.he}
            </span>
            <p className="ab-name">{x.name}</p>
            <p className="ab-sound">{t('ab.sound', { s: x.sound })}</p>
            <p className="ab-syl">
              <span className="he" lang="he">
                {x.syl}
              </span>{' '}
              — {x.sylRead}
            </p>
            <div className="ab-nav">
              <button type="button" className="ab-icon" onClick={() => show((open + 1) % letters.length)} aria-label={t('ab.next')}>
                ‹
              </button>
              {can && (
                <button type="button" className="ab-icon ab-say" onClick={() => sayItem({ key: x.key, he: x.he, tr: x.name })} aria-label={t('ln.say')}>
                  🔊
                </button>
              )}
              <button type="button" className="ab-icon" onClick={() => show((open - 1 + letters.length) % letters.length)} aria-label={t('ab.prev')}>
                ›
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
