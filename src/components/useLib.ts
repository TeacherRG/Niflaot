import { useCallback } from 'react';
import { useI18n } from '../i18n';
import { libLang, type Library } from '../core/library';
import { LM_KEYS } from '../core/lmKeys';

export type LibT = ReturnType<typeof useI18n>['t'];

const OWN = new Set<string>(LM_KEYS.map((k) => `lib.${k}`));

/** язык и слова курса-библиотеки */
export function useLib(lib: Library) {
  const { t: t0, locale, ui } = useI18n();
  const people = !!lib.people;
  const t = useCallback<LibT>((key, vars) => t0(people && OWN.has(key) ? (`lm.${key.slice(4)}` as typeof key) : key, vars), [t0, people]);
  return { t, lang: libLang(ui, locale) };
}
