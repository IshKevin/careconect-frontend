'use client';

import { createContext, Fragment, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { interpolate } from './interpolate';
import { setCurrentLang } from './runtime';
import { LANG_COOKIE, type Lang, type Messages } from './types';

interface I18nContextValue {
  lang: Lang;
  /** true when this browser chose the language itself (cookie set); false when it was guessed. */
  chosen: boolean;
  setLang: (lang: Lang, opts?: { remember?: boolean }) => void;
}

const I18nContext = createContext<I18nContextValue | null>(null);

const ONE_YEAR = 60 * 60 * 24 * 365;

/**
 * Holds the language. The server picks the first one (cookie, then the browser's language when it is
 * Kinyarwanda or French, then Kinyarwanda) so the first page is already in the right language.
 */
export function I18nProvider({ initialLang, chosen: initiallyChosen, children }: { initialLang: Lang; chosen: boolean; children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);
  const [chosen, setChosen] = useState(initiallyChosen);
  // Plain functions (date formatting, error text) read the language from here; set it before children render.
  setCurrentLang(lang);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next: Lang, opts?: { remember?: boolean }) => {
    setCurrentLang(next);
    setLangState(next);
    if (opts?.remember !== false) {
      document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=${ONE_YEAR}; SameSite=Lax`;
      setChosen(true);
    }
  }, []);

  const value = useMemo(() => ({ lang, chosen, setLang }), [lang, chosen, setLang]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export const useI18n = (): I18nContextValue => {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider');
  return ctx;
};

export type TFunction<T> = (key: keyof T & string, vars?: Record<string, string | number | null | undefined>) => string;

/** Text from one namespace in the current language: const t = useT(homeText); t('title', { name }). */
export const useT = <T extends Record<string, string>>(messages: Messages<T>): TFunction<T> => {
  const { lang } = useI18n();
  return useCallback(
    (key, vars) => interpolate((messages[lang] as Record<string, string>)[key] ?? messages.en[key] ?? key, vars),
    [lang, messages],
  );
};

/** Re-mounts the page when the language changes, so text from plain functions (dates, money) updates too. */
export function LangBoundary({ children }: { children: ReactNode }) {
  const { lang } = useI18n();
  return <Fragment key={lang}>{children}</Fragment>;
}
