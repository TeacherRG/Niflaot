import { createPortal } from 'react-dom';
import { useBeaconPop } from './beaconPop';
import { useI18n } from '../i18n';
import { PARSHIOT } from '../lessons';
import { factQ, hebrewParts } from '../core/facts';
import { allEqFacts, gemLine, gemThought, phraseRange, sameNumber, type EqFact } from '../core/turimGems';
import { BeaconButton } from './WordPop';
import { voc } from '../core/factNikud';

/** a verse of the day with the words of its equalities underlined and a beacon before them (src/core/turimGems.ts) */
export function GemVerse({ text, marks }: { text: string; marks: { f: EqFact; range: [number, number] }[] }) {
  const { t } = useI18n();
  const parts = text.split(/([ ־]+)/);
  let w = 0;
  return (
    <>
      {parts.map((p, i) => {
        if (!p || /^[ ־]+$/.test(p)) return p;
        const n = w++;
        const m = marks.find((x) => n >= x.range[0] && n <= x.range[1]);
        if (!m) return p;
        return (
          <span key={i}>
            {n === m.range[0] && <BeaconButton g k={m.f.id} label={`${t('gem.title')}: ${factQ(m.f)} = ${m.f.v}`} />}
            <span className="tk-key" data-g={m.f.id}>
              {p}
            </span>
          </span>
        );
      })}
    </>
  );
}

/** the verse's equalities: which stand in the verse (their words) — the rest go to the row over the commentator's words */
export function placeGems(verse: string | null, facts: EqFact[]) {
  const marks: { f: EqFact; range: [number, number] }[] = [];
  const rest: EqFact[] = [];
  for (const f of facts) {
    const r = verse ? phraseRange(verse, f.q.split(' + ')[0]) : null;
    // overlapping words («סלם» inside «והנה סלם») — the second one to the row
    if (r && !marks.some((m) => r[0] <= m.range[1] && m.range[0] <= r[1])) marks.push({ f, range: r });
    else rest.push(f);
  }
  return { marks, rest };
}

/** the beacons of equalities that are not in the verse: in a row over the commentator's words */
export function GemRow({ facts }: { facts: EqFact[] }) {
  const { t } = useI18n();
  if (!facts.length) return null;
  return (
    <p className="gp-row no-print">
      {facts.map((f) => (
        <span key={f.id} className="gp-chip">
          <BeaconButton g k={f.id} label={`${t('gem.title')}: ${factQ(f)} = ${f.v}`} />
          <span className="he tk-key" lang="he" data-g={f.id}>
            {voc(f.q.split(' + ')[0])}
          </span>
        </span>
      ))}
    </p>
  );
}

/** the beacon's equality (`data-g` — its id in «Знаете ли вы?») */
const readGem = (el: HTMLElement) => ({ id: el.dataset.g ?? '' });

/**
 * The window over a gematria beacon `.tk-beacon[data-g]` (one per page, like KeyPop in the Prophets): the equality with its
 * words translated, the thought behind it in one sentence, and the same number in the other lessons — each with its thought.
 */
export function GemPop() {
  const { t, locale } = useI18n();
  const { open, box, pos } = useBeaconPop('.tk-beacon[data-g], .tk-key[data-g], .gr-gem[data-g]', readGem, []);

  const f = open && allEqFacts().find((x) => x.id === open.id);
  if (!open || !f) return null;
  const text = (x: EqFact) => x.lesson.texts[locale] ?? x.lesson.texts.ru;
  const thought = gemThought(f, text(f));
  const gloss = hebrewParts(f)
    .map((w) => [w, text(f)?.glossary[w]] as const)
    .filter(([, g]) => g);
  const others = sameNumber(f).slice(0, 5);
  const parsha = (x: EqFact) => {
    const p = PARSHIOT[x.lesson.parsha];
    return p ? ((p.name as Record<string, string>)[locale] ?? p.name.ru) : '';
  };

  return createPortal(
    <div ref={box} className="wp kp gp no-print" role="dialog" aria-label={t('gem.title')} style={pos}>
      <p className="kp-eyebrow">
        <span className="kp-dot" aria-hidden="true" /> {t('gem.title')}
      </p>
      <p className="kp-phrase he" lang="he" dir="rtl">
        {gemLine(f)}
      </p>
      {gloss.length > 0 && (
        <ul className="gp-gloss">
          {gloss.map(([w, g]) => (
            <li key={w}>
              <span className="he" lang="he">
                {voc(w)}
              </span>{' '}
              — {g}
            </li>
          ))}
        </ul>
      )}
      {thought && (
        <p className="gp-thought">
          <b>{t('gem.thought')}</b> {thought}
        </p>
      )}
      {others.length > 0 && (
        <div className="gp-same">
          <p className="gp-same-h">{t('gem.same', { n: f.v })}</p>
          <ul>
            {others.map((o) => (
              <li key={o.id}>
                <a href={`#/facts/${o.id}`}>
                  <span className="he" lang="he" dir="rtl">
                    {gemLine(o)}
                  </span>
                </a>{' '}
                <small className="gp-parsha">· {parsha(o)}</small>
                {gemThought(o, text(o)) && <span className="gp-o-thought">{gemThought(o, text(o))}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}
      <p className="kp-more">
        <a href={`#/facts/${f.id}`}>{t('gem.more')} →</a>
      </p>
    </div>,
    document.body,
  );
}
