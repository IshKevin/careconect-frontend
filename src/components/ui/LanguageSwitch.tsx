'use client';

import { Globe } from 'lucide-react';
import { useId } from 'react';
import { useT } from '@/i18n/I18nProvider';
import { useChangeLanguage } from '@/i18n/useLanguage';
import { LANGS, LANG_NAMES, LANG_SHORT, isLang } from '@/i18n/types';
import common from '@/i18n/messages/common';
import { cn } from '@/lib/utils';

/**
 * Kinyarwanda · Français · English. A native select: works with a keyboard, a screen reader and on any phone.
 * compact: shows the short code (RW) on small screens.
 */
export function LanguageSwitch({ className, compact = false, tone = 'light' }: { className?: string; compact?: boolean; tone?: 'light' | 'dark' }) {
  const id = useId();
  const tc = useT(common);
  const { lang, change } = useChangeLanguage();
  return (
    <div className={cn('relative inline-flex items-center', className)}>
      <label htmlFor={id} className="sr-only">
        {tc('chooseLanguage')}
      </label>
      <Globe className={cn('pointer-events-none absolute left-3 size-4', tone === 'dark' ? 'text-white/80' : 'text-slate-500')} aria-hidden />
      <select
        id={id}
        value={lang}
        onChange={(e) => isLang(e.target.value) && change(e.target.value)}
        className={cn(
          'h-11 cursor-pointer appearance-none rounded-full border py-0 pl-9 pr-8 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          tone === 'dark' ? 'border-white/25 bg-white/10 text-white hover:bg-white/15' : 'border-border bg-white text-slate-700 hover:bg-slate-50',
        )}
      >
        {LANGS.map((l) => (
          <option key={l} value={l} lang={l} className="text-slate-900">
            {compact ? LANG_SHORT[l] : LANG_NAMES[l]}
          </option>
        ))}
      </select>
      <svg className={cn('pointer-events-none absolute right-2.5 size-4', tone === 'dark' ? 'text-white/80' : 'text-slate-400')} viewBox="0 0 20 20" fill="currentColor" aria-hidden>
        <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.17l3.71-3.94a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z" clipRule="evenodd" />
      </svg>
    </div>
  );
}
