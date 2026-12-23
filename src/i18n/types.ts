// The three languages of IsanoMed. Kinyarwanda first: it is the default for patients and sponsors.
export type Lang = 'rw' | 'fr' | 'en';
export const LANGS: readonly Lang[] = ['rw', 'fr', 'en'];
export const DEFAULT_LANG: Lang = 'rw';

/** Each language's name, written in that language (what the language switch shows). */
export const LANG_NAMES: Record<Lang, string> = { rw: 'Kinyarwanda', fr: 'Français', en: 'English' };
/** Short codes for small screens. */
export const LANG_SHORT: Record<Lang, string> = { rw: 'RW', fr: 'FR', en: 'EN' };

export const isLang = (value: unknown): value is Lang => value === 'rw' || value === 'fr' || value === 'en';

/** A translation of an English dictionary: the same keys, every value a string. */
export type Dict<T> = { readonly [K in keyof T]: string };

/** One namespace of text in all three languages (see messages/README.md). */
export interface Messages<T extends Record<string, string>> {
  en: T;
  rw: Dict<T>;
  fr: Dict<T>;
}

/** Cookie that holds the language a person chose on this browser (read by the server for <html lang>). */
export const LANG_COOKIE = 'isanomed_lang';
