import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { ar, en, type MessageKey } from './dictionaries';

export type Lang = 'ar' | 'en';
export type Direction = 'rtl' | 'ltr';

interface I18nValue {
  lang: Lang;
  dir: Direction;
  t: (key: MessageKey, vars?: Record<string, string | number>) => string;
  toggleLang: () => void;
}

const LANG_KEY = 'todo.lang';
const dictionaries: Record<Lang, Record<MessageKey, string>> = { ar, en };

const I18nContext = createContext<I18nValue | null>(null);

function readInitialLang(): Lang {
  try {
    const stored = window.localStorage.getItem(LANG_KEY);
    if (stored === 'ar' || stored === 'en') return stored;
  } catch {
    // storage unavailable: fall through to the browser language
  }
  const browser = typeof navigator === 'undefined' ? '' : navigator.language;
  return browser.toLowerCase().startsWith('ar') ? 'ar' : 'en';
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(readInitialLang);
  const dir: Direction = lang === 'ar' ? 'rtl' : 'ltr';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    try {
      window.localStorage.setItem(LANG_KEY, lang);
    } catch {
      // storage unavailable: keep the in-memory choice
    }
  }, [lang, dir]);

  const t = useCallback(
    (key: MessageKey, vars?: Record<string, string | number>): string => {
      const template = dictionaries[lang][key];
      if (vars === undefined) return template;
      return template.replace(/\{(\w+)\}/g, (_match, name: string) =>
        name in vars ? String(vars[name]) : `{${name}}`,
      );
    },
    [lang],
  );

  const value = useMemo<I18nValue>(
    () => ({
      lang,
      dir,
      t,
      toggleLang: () => setLang((current) => (current === 'ar' ? 'en' : 'ar')),
    }),
    [lang, dir, t],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const value = useContext(I18nContext);
  if (value === null) throw new Error('useI18n must be used inside I18nProvider');
  return value;
}
