import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useBeaconPop } from './beaconPop';
import { useI18n } from '../i18n';
import type { MessageKey } from '../i18n/locales/ru';
import { livingItem, loadLivingRu, type LivingText } from '../core/living';

/** the beacon's thought (`data-l`) and the words of the verse as they stand on the page (Hebrew, with vowels) */
const readLiving = (el: HTMLElement) => ({ id: el.dataset.l ?? '', phrase: el.dataset.p ?? '' });

/** a pulsing gold light before the words of the verse; LivingPop listens to the page for `.tk-beacon[data-l]` */
export const LivingBeacon = ({ id, label, phrase }: { id: string; label: string; phrase: string }) => (
  <button type="button" className="tk-beacon rd-beacon no-print" data-l={id} data-p={phrase} dir="ltr" aria-label={label} title={label}>
    <span aria-hidden="true" />
  </button>
);

/**
 * «Мысль к стиху» (src/core/living.ts): the window over a beacon in Tehillim (one per page, like KeyPop in the Prophets) —
 * the words of the verse, their translation and the thought from «Living the Mizmor» (nafshi.org). No credit lines inside the window (the owner: they overload it) —
 * the credit and the link are under the text of the page and in «О проекте».
 * With a mouse — opens on hover; a tap pins it until a tap elsewhere or Esc.
 */
export function LivingPop() {
  const { t, locale } = useI18n();
  const { open, box, pos } = useBeaconPop('.tk-beacon[data-l]', readLiving, []);

  // the project's Russian translation of this chapter (Russian site only); until it loads — the English source
  const [ru, setRu] = useState<{ c: number; items: LivingText[] } | null>(null);
  const chapter = open && locale === 'ru' ? Number(open.id.split(':')[0]) : 0;
  useEffect(() => {
    if (!chapter) return;
    let alive = true;
    void loadLivingRu(chapter).then((items) => alive && items && setRu({ c: chapter, items }));
    return () => {
      alive = false;
    };
  }, [chapter]);

  const found = open && livingItem(open.id);
  if (!open || !found) return null;
  const { item } = found;
  const tr = ru && ru.c === chapter ? ru.items[Number(open.id.split(':')[1])] : undefined;
  const shown: LivingText = tr ?? item;
  const topic = item.topic ? t(`living.topic.${item.topic}` as MessageKey) : '';

  return createPortal(
    <div ref={box} className="wp kp lp no-print" role="dialog" aria-label={t('living.title')} style={pos}>
      <p className="kp-eyebrow">
        <span className="kp-dot" aria-hidden="true" /> {t(`living.kind.${item.kind}`)}
        {topic && <span className="lp-topic"> · {topic}</span>}
      </p>
      {open.phrase && (
        <p className="kp-phrase he" lang="he" dir="rtl">
          {open.phrase}
        </p>
      )}
      <div lang={tr ? 'ru' : 'en'} dir="ltr" className="lp-en">
        {shown.quote && <p className="lp-quote">{tr ? `«${shown.quote}»` : `“${shown.quote}”`}</p>}
        {shown.title && <p className="lp-t">{shown.title}</p>}
        {shown.text && <p className="gp-thought">{shown.text}</p>}
      </div>
    </div>,
    document.body,
  );
}
