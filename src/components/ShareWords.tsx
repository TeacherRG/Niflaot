import { useMemo, useState } from 'react';
import { useI18n } from '../i18n';
import { LESSONS, PARSHIOT, weekParsha, type ParshaId } from '../lessons';
import { torahWords, type TorahWord } from '../core/torahWords';
import { readHebrew } from '../core/translit';
import { routeLink, SITE_HOST } from '../core/site';
import { track } from '../core/analytics';

/**
 * «3 слова недели» (owner, 01.12.2026: «вечнозелёный контент для соцсетей — 3 слова на иврите из недельной главы за
 * 30 секунд, потренируйся по ссылке»): a vertical 1080×1920 picture for Stories / Reels / Shorts / a WhatsApp status —
 * three words of the lessons of the week's chapter (Hebrew, how it reads, the meaning), a QR code and `#/lashon?ref=share`.
 * «Другие слова» — the next three. Words — the Torah words of the lessons (src/core/torahWords.ts).
 */
export function ShareWords() {
  const { t, locale, ui } = useI18n();
  const [shift, setShift] = useState(0);
  const [state, setState] = useState<'idle' | 'busy' | 'saved'>('idle');
  const { parsha, pool } = useMemo(() => {
    // single words with vowels (how it reads is shown) — not the riddles' phrases
    const all = torahWords(LESSONS, locale).filter((w) => w.tr && w.tr.length <= 42 && !/[-־\s]/.test(w.he.trim()) && (w.translit || /[\u05B0-\u05BC]/.test(w.he)));
    // the week's chapter; too few words there — the last chapter with enough
    const order = [weekParsha(), ...(Object.keys(PARSHIOT) as ParshaId[]).reverse()];
    for (const p of order) {
      const ws = all.filter((w) => w.parsha === p);
      if (p && ws.length >= 3) return { parsha: p, pool: ws };
    }
    return { parsha: undefined, pool: [] as TorahWord[] };
  }, [locale]);
  if (!parsha || pool.length < 3) return null;
  const pick = [0, 1, 2].map((i) => pool[(shift * 3 + i) % pool.length]);
  const name = PARSHIOT[parsha].name[locale];
  const link = routeLink('lashon', 'share', ui);

  const go = async () => {
    setState('busy');
    try {
      const { renderWordsCard, shareOrSave } = await import('../core/shareCard');
      const words = pick.map((w) => ({ he: w.he, read: w.translit ?? readHebrew(w.he, locale), tr: w.tr }));
      const blob = await renderWordsCard({ eyebrow: t('share.w.eyebrow'), title: t('share.w.title', { parsha: name }), words, link, site: SITE_HOST, cta: t('share.w.cta') });
      track('share_words');
      const text = `${t('share.w.text', { parsha: name })}\n${words.map((w) => `${w.he} — ${w.tr}`).join('\n')}\n${t('share.w.try')} ${link}`;
      setState((await shareOrSave(blob, `niflaot-3-words-${parsha}.png`, text)) === 'saved' ? 'saved' : 'idle');
    } catch {
      setState('idle');
    }
  };

  return (
    <section className="share-words" aria-label={t('share.w.eyebrow')}>
      <p className="share-words-k">{t('share.w.title', { parsha: name })}</p>
      <ul>
        {pick.map((w) => (
          <li key={w.key}>
            <span className="he" lang="he">
              {w.he}
            </span>{' '}
            <span>— {w.tr}</span>
          </li>
        ))}
      </ul>
      <div className="share-words-btns">
        <button className="btn" onClick={go} disabled={state === 'busy'}>
          📤 {t('share.w.button')}
        </button>
        <button className="btn ghost" onClick={() => setShift((s) => s + 1)}>
          {t('share.w.more')}
        </button>
      </div>
      {state === 'saved' && <p className="share-words-note">{t('share.s.saved')}</p>}
    </section>
  );
}
