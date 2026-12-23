import { DEFAULT_LANG, type Lang, type Messages } from './types';
import { interpolate } from './interpolate';

// The language in use, for plain functions outside React (formatters, error text). The I18nProvider sets
// it before its children render and remounts them when it changes, so everything re-reads it.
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
