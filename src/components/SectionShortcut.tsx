import { useEffect, useState, useSyncExternalStore } from 'react';
import { useI18n } from '../i18n';
import type { MessageKey } from '../i18n/locales/ru';
import { canInstall, install, subscribeInstall } from '../core/install';
import { appSection, sectionLink, type Section } from '../core/sections';

const standalone = () =>
  typeof window !== 'undefined' && (matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true);
const ios = () => /iPhone|iPad|iPod/.test(navigator.userAgent);
const HIDE = 'niflaot:sec-bar-hide';
const OPEN_KEY = 'niflaot:sec-bar-open';

/**
 * «Поставить значок раздела на телефон»: открыт ярлык этого раздела — сразу «Установить»; нет — страница открывается заново
 * по ярлыку (`?app=<id>`, с манифестом раздела), и плашка внизу (SectionBar) предлагает установку.
 */
export function installSection(sec: Section, route = sec.route) {
  if (appSection()?.id === sec.id && canInstall()) {
    void install();
    return;
  }
  try {
    sessionStorage.setItem(OPEN_KEY, sec.id);
    sessionStorage.removeItem(HIDE);
  } catch {}
  // the same site (localhost while testing), this tab: the address of the shortcut, keeping the language
  const url = new URL(sectionLink(sec, undefined, route.startsWith(sec.route) ? route : sec.route));
  const lang = new URLSearchParams(location.search).get('lang');
  if (lang) url.searchParams.set('lang', lang);
  location.assign(location.origin + '/' + url.search + url.hash);
}

/**
 * Плашка внизу страницы, открытой по ярлыку раздела: «Поставьте «Сидур» отдельным значком» + «Установить» (браузер умеет —
 * Chrome, Edge, Samsung) или подсказка для iPhone («Поделиться» → «На экран Домой»). В установленном приложении и после × — нет.
 */
export function SectionBar() {
  const { t } = useI18n();
  const sec = appSection();
  const can = useSyncExternalStore(subscribeInstall, canInstall, () => false);
  const [hidden, setHidden] = useState(() => {
    try {
      return sessionStorage.getItem(HIDE) === '1';
    } catch {
      return false;
    }
  });
  // открыт по кнопке «значком на экран» — сразу и диалог браузера, как только он готов
  useEffect(() => {
    if (!sec || !can) return;
    try {
      if (sessionStorage.getItem(OPEN_KEY) !== sec.id) return;
      sessionStorage.removeItem(OPEN_KEY);
    } catch {
      return;
    }
    void install();
  }, [sec, can]);
  if (!sec || hidden || standalone() || (!can && !ios())) return null;
  const name = t(`sec.${sec.id}` as MessageKey);
  const close = () => {
    try {
      sessionStorage.setItem(HIDE, '1');
    } catch {}
    setHidden(true);
  };
  return (
    <div className="sec-bar" role="region" aria-label={t('my.iconOf', { name })}>
      <span className="sec-bar-i" aria-hidden="true">
        {sec.icon}
      </span>
      <span className="sec-bar-t">
        <b>{t('my.barT', { name })}</b>
        <small>{can ? t('my.barP') : t('my.barIos')}</small>
      </span>
      {can && (
        <button className="btn" onClick={() => void install()}>
          {t('my.install')}
        </button>
      )}
      <button className="icon-btn sec-bar-x" aria-label={t('my.close')} onClick={close}>
        ×
      </button>
    </div>
  );
}
