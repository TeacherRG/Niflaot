import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { CONTENT_OF, DEFAULT_LOCALE, FALLBACK_LOCALE, LOCALES, UI_LOCALES, isLocale, isUiLocale, type Locale, type UiLocale } from './config';
import ru, { type MessageKey, type Messages, type PluralForms } from './locales/ru';
import en from './locales/en';
import de from './locales/de';
import he from './locales/he';
import uk from './locales/uk';
import { STATIC_PAGES } from '../core/site';
import { appSection, manifestHref } from '../core/sections';
import { setUiLang } from './uiLang';
import { storyPage } from '../core/pageHash';
import { pushLanguage } from '../core/push';

export { LOCALES, UI_LOCALES, FALLBACK_LOCALE, isLocale, isUiLocale, type Locale, type UiLocale };

const MESSAGES: Record<UiLocale, Partial<Messages>> = { ru, en, de, uk, he };
/** Where a missing string comes from: Hebrew — English, the rest (Ukrainian too) — Russian (texts are written in Russian first). */
const UI_FALLBACK: Record<UiLocale, UiLocale[]> = { ru: [], en: ['ru'], de: ['ru'], uk: ['ru'], he: ['en', 'ru'] };
const STORAGE_KEY = 'niflaot:lang';

type Vars = Record<string, string | number>;

const interpolate = (s: string, vars?: Vars) =>
  vars ? s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m)) : s;

/** Игры и приглашения в них (владелец, 16.12.2026: «приглашение не должно влиять на язык — брать язык пользователя»):
 * язык из адреса (`?lang=`, `/en/zip/`) — того, кто прислал ссылку; человеку — его выбранный язык, потом язык браузера.
 * Машинам (прочитать вслух, PDF постов, поисковики) — по-прежнему язык из адреса. */
const GAME = /^#\/(?:games|duel|chain-duel|memo-duel|count|race|dreidel|quiz|word-day|groups|book-groups|tribe-groups|zip|patches|ladder|melt|chain|daily|pics|torah-words)(?:\/|$)/;
const GAME_PAGE = new Set(['games', 'word-day', 'groups', 'zip', 'daily', 'dreidel', 'quiz']);
const machine = () =>
  typeof navigator !== 'undefined' && (navigator.webdriver || /Google-Read-Aloud|bot\b|crawler|spider|Headless|Lighthouse|Google-InspectionTool/i.test(navigator.userAgent));

function browserLocale(): UiLocale | null {
  for (const l of navigator.languages ?? [navigator.language]) {
    let code = l?.slice(0, 2).toLowerCase();
    if (code === 'iw') code = 'he';
    if (isUiLocale(code)) return code;
  }
  return null;
}

function savedLocale(): UiLocale | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (isUiLocale(saved)) return saved;
  } catch {}
  return null;
}

function detectLocale(): UiLocale {
  try {
    const parts = location.pathname.split('/').filter(Boolean);
    const game = GAME.test(location.hash) || GAME_PAGE.has(parts[parts.length - 1] ?? '');
    if (game && !machine()) {
      const own = savedLocale() ?? browserLocale();
      if (own) return own;
    }
    const q = new URLSearchParams(location.search).get('lang');
    if (isUiLocale(q)) return q;
    // the static pages of other languages: /en/mental-math/, /de/daily/
    const dir = parts[0];
    if (isLocale(dir)) return dir;
    // the whole stories: /stories/<n>/, /uk/stories/<n>/ (src/core/stories.ts)
    if (/^\/(?:uk\/)?stories\/\d/.test(location.pathname)) return dir === 'uk' ? 'uk' : 'ru';
    // …and their Russian versions at the root (/daily/, /letters/): hreflang promises Russian there
    if (dir && dir in STATIC_PAGES) return 'ru';
  } catch {}
  return savedLocale() ?? browserLocale() ?? DEFAULT_LOCALE;
}

interface I18n {
  /** The content language: lessons, translations, transliteration (Hebrew interface — English content). */
  locale: Locale;
  /** The interface language (ru, en, de, uk or he). */
  ui: UiLocale;
  setLocale: (l: UiLocale) => void;
  /** Translate a UI key. Pass `n` in vars to select a plural form. */
  t: (key: MessageKey, vars?: Vars) => string;
  /** Pick a value from a per-locale map, falling back to FALLBACK_LOCALE. */
  pick: <T>(map: Partial<Record<Locale, T>>) => { value: T; locale: Locale };
}

const Ctx = createContext<I18n | null>(null);

export { uiLang } from './uiLang';

export function I18nProvider({ children }: { children: ReactNode }) {
  const [ui, setLocaleState] = useState<UiLocale>(detectLocale);
  const locale = CONTENT_OF[ui];
  setUiLang(ui);

  const setLocale = useCallback((l: UiLocale) => {
    setLocaleState(l);
    try {
      localStorage.setItem(STORAGE_KEY, l);
    } catch {}
  }, []);

  useEffect(() => {
    document.documentElement.lang = ui;
    document.documentElement.dir = UI_LOCALES[ui].dir;
    // «install on the phone»: the app's name and shortcuts in the same language (manifests — scripts/prerender.ts)
    // the daily reminder in the same language (src/core/push.ts)
    pushLanguage(locale);
    // a section's shortcut (`?app=siddur`, src/core/sections.ts) — that section's manifest and name: «Установить» puts «Сидур» on the phone
    document.querySelector('link[rel="manifest"]')?.setAttribute('href', manifestHref(locale));
    const sec = appSection();
    if (sec) document.querySelector('meta[name="apple-mobile-web-app-title"]')?.setAttribute('content', String(MESSAGES[ui][`sec.${sec.id}` as MessageKey] ?? ru[`sec.${sec.id}` as MessageKey]));
    // the language goes into the address (?lang=ru): the browser's «listen to this page» and a shared link open the
    // page anew, without this browser's settings — and must get it in the same language
    try {
      const url = new URL(location.href);
      // …but not on the page of a whole story: its path names the language, and its address must stay as it was (src/core/pageHash.ts)
      if (storyPage() && ui === detectLocale()) return;
      if (url.searchParams.get('lang') !== ui) {
        url.searchParams.set('lang', ui);
        history.replaceState(history.state, '', url);
      }
    } catch {}
  }, [ui, locale]);

  const value = useMemo<I18n>(() => {
    const chain = [ui, ...UI_FALLBACK[ui]];
    const t: I18n['t'] = (key, vars) => {
      let msg: string | PluralForms | undefined;
      let from: UiLocale = ui;
      for (const l of chain) {
        msg = MESSAGES[l][key];
        if (msg !== undefined) {
          from = l;
          break;
        }
      }
      if (msg === undefined) return key;
      if (typeof msg === 'string') return interpolate(msg, vars);
      const forms = msg as PluralForms;
      const n = Number(vars?.n ?? 0);
      return interpolate(forms[new Intl.PluralRules(from).select(n)] ?? forms.other, vars);
    };
    const pick: I18n['pick'] = (map) => {
      const own = map[locale];
      if (own !== undefined) return { value: own, locale };
      const fb = map[FALLBACK_LOCALE] ?? Object.values(map)[0];
      if (fb === undefined) throw new Error('pick(): empty locale map');
      return { value: fb as never, locale: map[FALLBACK_LOCALE] !== undefined ? FALLBACK_LOCALE : (Object.keys(map)[0] as Locale) };
    };
    return { locale, ui, setLocale, t, pick };
  }, [locale, ui, setLocale]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useI18n() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useI18n must be used inside <I18nProvider>');
  return ctx;
}

/** Renders a trusted, static translation string that contains inline HTML. */
export function Html({ html, as: Tag = 'span', className }: { html: string; as?: 'span' | 'div' | 'p' | 'h1' | 'h3' | 'li' | 'main'; className?: string }) {
  return <Tag className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}
