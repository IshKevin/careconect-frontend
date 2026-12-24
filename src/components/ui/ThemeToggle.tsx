'use client';

import { useEffect, useState } from 'react';
import { useTheme } from 'next-themes';
import { Monitor, Moon, Sun } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useT } from '@/i18n/I18nProvider';
import navText from '@/i18n/messages/nav';

// Light / dark. Follows the device until the person chooses; the choice is remembered on this device
// (next-themes keeps it in local storage under "isanomed.theme").

const useMounted = () => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
};

/** One tap: switch between light and dark. */
export function ThemeToggle({ className }: { className?: string }) {
  const t = useT(navText);
  const mounted = useMounted();
  const { resolvedTheme, setTheme } = useTheme();
  const dark = mounted && resolvedTheme === 'dark';
  const label = dark ? t('switchToLight') : t('switchToDark');
  return (
    <button
      type="button"
      onClick={() => setTheme(dark ? 'light' : 'dark')}
      aria-label={label}
      title={label}
      className={cn(
        'grid size-11 place-items-center rounded-full text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        className,
      )}
    >
      {dark ? <Sun className="size-5" aria-hidden /> : <Moon className="size-5" aria-hidden />}
    </button>
  );
}

/** Three choices (light, dark, same as the device), for menus and the profile page. */
export function ThemeChoice({ className }: { className?: string }) {
  const t = useT(navText);
  const mounted = useMounted();
  const { theme, setTheme } = useTheme();
  const options = [
    { value: 'light', label: t('themeLight'), icon: Sun },
    { value: 'dark', label: t('themeDark'), icon: Moon },
    { value: 'system', label: t('themeSystem'), icon: Monitor },
  ];
  return (
    <div role="radiogroup" aria-label={t('themeLabel')} className={cn('inline-flex flex-wrap gap-1 rounded-full bg-muted p-1', className)}>
      {options.map(({ value, label, icon: Icon }) => {
        const on = mounted && (theme ?? 'system') === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => setTheme(value)}
            className={cn(
              'inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              on ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <Icon className="size-3.5" aria-hidden /> {label}
          </button>
        );
      })}
    </div>
  );
}
