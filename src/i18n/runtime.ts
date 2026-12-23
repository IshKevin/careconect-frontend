import { DEFAULT_LANG, type Lang, type Messages } from './types';
import { interpolate } from './interpolate';

// The language in use, for plain functions outside React (formatters, error text). The I18nProvider sets
// it before its children render; components that show text read the language through useT/useI18n, so
// they re-render (and call these functions again) when it changes. Nothing is remounted, so a video call
// or a half-filled form survives a language change.
let current: Lang = DEFAULT_LANG;

export const currentLang = (): Lang => current;
export const setCurrentLang = (lang: Lang) => {
  current = lang;
};

/** Text from a namespace in the current language (for code outside components). Falls back to English. */
export const translate = <T extends Record<string, string>>(
  messages: Messages<T>,
  key: keyof T & string,
  vars?: Record<string, string | number | null | undefined>,
  lang: Lang = current,
): string => interpolate((messages[lang] as Record<string, string>)[key] ?? messages.en[key] ?? key, vars);
