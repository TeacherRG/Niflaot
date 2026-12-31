import { useState } from 'react';
import { useI18n } from '../i18n';
import { canVibe, setSound, setVibe, soundOn, vibeOn } from '../core/fx';
import type { MeltView } from '../core/melt';

/**
 * «⚙ Настройки» of the memory games — «Тающий стих» and «Цепочка» (one setting for both, `niflaot:melt-view`, this device only):
 * how to answer (tiles / the first letters), the transliteration, the vowels, the translation, large print, sound and vibration.
 */
export function MemorySettings({ view, set, plain, noTr }: { view: MeltView; set: (v: Partial<MeltView>) => void; plain?: boolean; noTr?: boolean }) {
  const { t } = useI18n();
  const [sound, setSnd] = useState(soundOn);
  const [vibe, setVb] = useState(vibeOn);
  const box = (on: boolean, change: (on: boolean) => void, label: string, hint?: string) => (
    <label className="ml-set-row">
      <input type="checkbox" checked={on} onChange={(e) => change(e.target.checked)} />
      <span>
        {label}
        {hint && <small>{hint}</small>}
      </span>
    </label>
  );
  const body = (
      <div className="ml-set-body">
        <fieldset>
          <legend>{t('ml.setInput')}</legend>
          {(['tiles', 'letters'] as const).map((m) => (
            <label key={m} className="ml-set-row">
              <input type="radio" name="ml-input" checked={view.input === m} onChange={() => set({ input: m })} />
              <span>
                {t(m === 'tiles' ? 'ml.inTiles' : 'ml.inLetters')}
                <small>{t(m === 'tiles' ? 'ml.inTilesD' : 'ml.inLettersD')}</small>
              </span>
            </label>
          ))}
        </fieldset>
        <fieldset>
          <legend>{t('ml.setText')}</legend>
          {!noTr && box(view.tr, (on) => set({ tr: on }), t('ml.translit'), t('ml.setTrD'))}
          {box(view.nikud, (on) => set({ nikud: on }), t('ml.setNikud'), t('ml.setNikudD'))}
          {box(view.trans, (on) => set({ trans: on }), t('ml.setTrans'), t('ml.setTransD'))}
          {box(view.big, (on) => set({ big: on }), t('ml.setBig'))}
        </fieldset>
        <fieldset>
          <legend>{t('ml.setFx')}</legend>
          {box(sound, (on) => (setSound(on), setSnd(on)), t('ml.setSound'))}
          {canVibe() && box(vibe, (on) => (setVibe(on), setVb(on)), t('ml.setVibe'))}
        </fieldset>
      </div>
  );
  // in a window (the game's ⚙) — the settings themselves, without the fold
  if (plain) return body;
  return (
    <details className="ml-set">
      <summary>⚙ {t('ml.set')}</summary>
      {body}
    </details>
  );
}

