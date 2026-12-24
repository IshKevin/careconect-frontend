'use client';

import Link from 'next/link';
import { ChevronRight, Database } from 'lucide-react';
import { ThemeChoice } from '@/components/ui/ThemeToggle';
import { useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/myData';
import navText from '@/i18n/messages/nav';

/** A link card to "My data", for the profile and privacy pages. */
export function MyDataLink() {
  const t = useT(text);
  return (
    <Link
      href="/patient/my-data"
      className="group flex items-center gap-4 rounded-2xl border border-brand-100 bg-gradient-to-r from-brand-50 to-sky-50 p-4 transition hover:shadow-[var(--shadow-raised)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-card text-brand-600 ring-1 ring-brand-100">
        <Database className="size-5" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold text-foreground">{t('profileLinkTitle')}</span>
        <span className="block text-sm text-muted-foreground">{t('profileLinkText')}</span>
      </span>
      <ChevronRight className="size-5 text-brand-600 transition group-hover:translate-x-0.5" aria-hidden />
    </Link>
  );
}

/** Light / dark / same as the device, with its heading (profile page). */
export function AppearanceCard() {
  const t = useT(navText);
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/70 bg-card p-4 shadow-[var(--shadow-card)]">
      <p className="font-semibold text-foreground">{t('themeLabel')}</p>
      <ThemeChoice />
    </div>
  );
}
