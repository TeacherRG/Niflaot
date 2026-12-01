import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useBeaconPop } from './beaconPop';
import { useI18n } from '../i18n';
import { atlasName, bce, loadAtlasAll, loadAtlasTexts, loadTimeline, type AtlasAll, type AtlasLang, type AtlasTexts, type Timeline } from '../core/atlas';
import { loadAtlasKeys, type AtlasKeys } from '../core/atlasKeys';
import { AtlasMap } from './AtlasMap';

/** the beacon's key place (`data-k`) and the words of the phrase as they stand in the verse (with vowels), '' — Hebrew isn't shown */
const readKey = (el: HTMLElement) => {
  const k = el.dataset.k ?? '';
  const phrase = [...document.querySelectorAll<HTMLElement>(`.tk-key[data-k="${CSS.escape(k)}"]`)].map((w) => w.textContent).join(' ');
  return { k, phrase };
};

/**
 * «Ключевое место» (src/core/atlasKeys.ts): the window over a beacon `.tk-beacon` (one per page, like WordPop) —
 * שָׁנָה time — when (the year from Creation, the era of the timeline, the day), נֶפֶשׁ soul — who and עוֹלָם space — where (notes of «Кто и где»,
 * the map), and how the verse ties them together. With a mouse — opens on hover; a tap pins it until a tap elsewhere or Esc.
 */
export function KeyPop() {
  const { t, locale } = useI18n();
  const lang: AtlasLang = locale === 'en' || locale === 'de' ? locale : 'ru';
  const [keys, setKeys] = useState<AtlasKeys | null>(null);
  const [all, setAll] = useState<AtlasAll | null>(null);
  const [tx, setTx] = useState<AtlasTexts | null>(null);
  const [tl, setTl] = useState<Timeline | null>(null);
  const { open, box, pos } = useBeaconPop('.tk-beacon[data-k]', readKey, [keys, all, tx, tl]);
  const asked = useRef(false);

  // the notes, the entities and the timeline load only when a beacon is opened for the first time
  useEffect(() => {
    if (!open || asked.current) return;
    asked.current = true;
    loadAtlasKeys().then(setKeys);
    loadAtlasAll().then(setAll);
    loadTimeline().then(setTl);
  }, [open]);
  useEffect(() => {
    if (!open) return;
    let live = true;
    loadAtlasTexts(lang).then((x) => live && setTx(x));
    return () => {
      live = false;
    };
  }, [lang, open]);

  if (!open) return null;
  const key = keys?.[open.k];
  const name = (id: string) => atlasName(id, all?.e[id], tx, lang);
  const link = (id: string) =>
    tx?.[id]?.d ? (
      <a key={id} href={`#/atlas/${id}`}>
        {name(id)}
      </a>
    ) : (
      <span key={id}>{name(id)}</span>
    );
  const list = (ids: string[]) => ids.flatMap((id, i) => (i ? [', ', link(id)] : [link(id)]));
  const era = key && tl?.eras.find((e) => key.y >= e.from && key.y < e.to);
  const points = key?.where.flatMap((id) => {
    const e = all?.e[id];
    return e?.ll ? [{ id, ll: e.ll, a: e.a, label: name(id) }] : [];
  });

  return createPortal(
    <div ref={box} className="wp kp no-print" role="dialog" aria-label={t('keys.title')} style={pos}>
      <p className="kp-eyebrow">
        <span className="kp-dot" aria-hidden="true" /> {t('keys.title')}
      </p>
      {open.phrase && (
        <p className="kp-phrase he" lang="he" dir="rtl">
          {open.phrase}
        </p>
      )}
      {!key ? (
        <p className="wp-note">{t('keys.loading')}</p>
      ) : (
        <>
          <p className="kp-t">{key.t[lang]}</p>
          <dl className="kp-rows">
            <div className="kp-row kp-shana">
              <dt>
                <span className="he" lang="he">
                  שָׁנָה
                </span>{' '}
                {t('keys.when')}
              </dt>
              <dd>
                {key.when && <b>{key.when[lang]} · </b>}
                {key.y2 ? t('atlas.years', { a: key.y, b: key.y2 }) : key.y} {t('keys.am')} <small>({t('atlas.bce', { n: bce(key.y) })})</small>
                {era && <span className="kp-era"> · {era.t[lang]}</span>}
              </dd>
            </div>
            {key.who.length > 0 && (
              <div className="kp-row kp-nefesh">
                <dt>
                  <span className="he" lang="he">
                    נֶפֶשׁ
                  </span>{' '}
                  {t('keys.who')}
                </dt>
                <dd>{list(key.who)}</dd>
              </div>
            )}
            {key.where.length > 0 && (
              <div className="kp-row kp-olam">
                <dt>
                  <span className="he" lang="he">
                    עוֹלָם
                  </span>{' '}
                  {t('keys.where')}
                </dt>
                <dd>{list(key.where)}</dd>
              </div>
            )}
          </dl>
          {points && points.length > 0 && (
            <div className="wp-a-map">
              <AtlasMap label={t('atlas.mapLabel')} ratio={0.5} points={points} />
            </div>
          )}
          <p className="kp-d">{key.d[lang]}</p>
          <p className="kp-more">
            <a href="#/atlas/timeline">{t('keys.timeline')} →</a>
          </p>
        </>
      )}
    </div>,
    document.body,
  );
}
