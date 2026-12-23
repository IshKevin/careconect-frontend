import { currentLang } from './runtime';
import type { Lang } from './types';

// Dates, times, numbers and money in the chosen language, always in Rwanda time (Africa/Kigali).
// Browsers do not all have Kinyarwanda date names, so Kinyarwanda uses the small built-in tables below.

export const TIME_ZONE = 'Africa/Kigali';

const RW_MONTHS = ['Mutarama', 'Gashyantare', 'Werurwe', 'Mata', 'Gicurasi', 'Kamena', 'Nyakanga', 'Kanama', 'Nzeri', 'Ukwakira', 'Ugushyingo', 'Ukuboza'];
const RW_MONTHS_SHORT = ['Mut', 'Gas', 'Wer', 'Mat', 'Gic', 'Kam', 'Nya', 'Kan', 'Nze', 'Ukw', 'Ugu', 'Uku'];
const RW_DAYS = ['Ku cyumweru', 'Kuwa mbere', 'Kuwa kabiri', 'Kuwa gatatu', 'Kuwa kane', 'Kuwa gatanu', 'Kuwa gatandatu'];
const RW_DAYS_SHORT = ['Cyu', 'Mbe', 'Kab', 'Gtu', 'Kan', 'Gnu', 'Gnd'];

const INTL_LOCALE: Record<Exclude<Lang, 'rw'>, string> = { en: 'en-GB', fr: 'fr-FR' };

/** A date-only value ("2027-01-05") is a calendar day: read it as noon so no time zone moves it to another day. */
const toDate = (value: string | number | Date | null | undefined): Date | null => {
  if (value === null || value === undefined || value === '') return null;
  const d = value instanceof Date ? value : typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T12:00:00+02:00`) : new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
};

/** Year, month (0-11), day, weekday (0 = Sunday), hour and minute of a moment in Kigali. */
const kigaliParts = (d: Date) => {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(d);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  const weekday = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
  return { year: Number(get('year')), month: Number(get('month')) - 1, day: Number(get('day')), weekday, hour: get('hour'), minute: get('minute') };
};

export type DateStyle = 'short' | 'medium' | 'long' | 'weekday';

const rwDate = (d: Date, style: DateStyle) => {
  const p = kigaliParts(d);
  switch (style) {
    case 'short':
      return `${p.day}/${String(p.month + 1).padStart(2, '0')}/${p.year}`;
    case 'medium':
      return `${p.day} ${RW_MONTHS_SHORT[p.month]} ${p.year}`;
    case 'long':
      return `${p.day} ${RW_MONTHS[p.month]} ${p.year}`;
    case 'weekday':
      return `${RW_DAYS[p.weekday]}, ${p.day} ${RW_MONTHS[p.month]} ${p.year}`;
  }
};

const INTL_DATE: Record<DateStyle, Intl.DateTimeFormatOptions> = {
  short: { day: '2-digit', month: '2-digit', year: 'numeric' },
  medium: { day: 'numeric', month: 'short', year: 'numeric' },
  long: { day: 'numeric', month: 'long', year: 'numeric' },
  weekday: { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' },
};

/** A calendar date, e.g. "5 Jan 2027" / "5 janv. 2027" / "5 Mut 2027". "—" when there is none. */
export const formatDate = (value: string | number | Date | null | undefined, style: DateStyle = 'medium', lang: Lang = currentLang()): string => {
  const d = toDate(value);
  if (!d) return typeof value === 'string' && value ? value : '—';
  if (lang === 'rw') return rwDate(d, style);
  return new Intl.DateTimeFormat(INTL_LOCALE[lang], { ...INTL_DATE[style], timeZone: TIME_ZONE }).format(d);
};

/** A time of day on the 24-hour clock, e.g. "14:30" (Rwanda uses the 24-hour clock in all three languages). */
export const formatTime = (value: string | number | Date | null | undefined): string => {
  const d = toDate(value);
  if (!d) return '—';
  const p = kigaliParts(d);
  return `${p.hour}:${p.minute}`;
};

/** Date and time, e.g. "5 Jan 2027, 14:30". */
export const formatDateTime = (value: string | number | Date | null | undefined, style: DateStyle = 'medium', lang: Lang = currentLang()): string => {
  const d = toDate(value);
  if (!d) return '—';
  return `${formatDate(d, style, lang)}, ${formatTime(d)}`;
};

/** Short month name and day number, for date tiles. */
export const monthAndDay = (value: string | number | Date | null | undefined, lang: Lang = currentLang()): { month: string; day: string } => {
  const d = toDate(value);
  if (!d) return { month: '—', day: '—' };
  const p = kigaliParts(d);
  const month = lang === 'rw' ? RW_MONTHS_SHORT[p.month] : new Intl.DateTimeFormat(INTL_LOCALE[lang], { month: 'short', timeZone: TIME_ZONE }).format(d);
  return { month, day: String(p.day) };
};

/** Short weekday name, e.g. "Mon" / "lun." / "Mbe". */
export const weekdayShort = (value: string | number | Date | null | undefined, lang: Lang = currentLang()): string => {
  const d = toDate(value);
  if (!d) return '—';
  if (lang === 'rw') return RW_DAYS_SHORT[kigaliParts(d).weekday];
  return new Intl.DateTimeFormat(INTL_LOCALE[lang], { weekday: 'short', timeZone: TIME_ZONE }).format(d);
};

/** Whole numbers and decimals with the language's grouping: 12,500 (en, rw) or 12 500 (fr). */
export const formatNumber = (value: number | string | null | undefined, maximumFractionDigits = 2, lang: Lang = currentLang()): string => {
  const n = Number(value ?? 0);
  if (!Number.isFinite(n)) return '0';
  return n.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-GB', { maximumFractionDigits });
};

/** Rwandan francs: "RWF 12,500" (en, rw) or "12 500 RWF" (fr). Amounts often arrive as strings. */
export const formatRwf = (amount: string | number | null | undefined, lang: Lang = currentLang()): string => {
  const text = formatNumber(amount, 2, lang);
  return lang === 'fr' ? `${text} RWF` : `RWF ${text}`;
};
