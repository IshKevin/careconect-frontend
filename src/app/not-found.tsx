'use client';

import Link from 'next/link';
import { Home, LogIn, Mail } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Logo } from '@/components/layout/Logo';
import { useT } from '@/i18n/I18nProvider';
import site from '@/i18n/messages/site';
import common from '@/i18n/messages/common';
import auth from '@/i18n/messages/auth';

export default function NotFound() {
  const t = useT(site);
  const tc = useT(common);
  const ta = useT(auth);
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-[var(--shadow-raised)] sm:p-10">
        <div className="flex justify-center">
          <Logo />
        </div>

        <p className="mt-8 text-7xl font-semibold tracking-tight text-brand-600 tabular-nums sm:text-8xl">404</p>
        <h1 className="mt-3 text-xl font-semibold text-slate-900">{t('notFoundTitle')}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{t('notFoundText')}</p>

        <div className="mt-8 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Button asChild className="w-full sm:w-auto">
            <Link href="/">
              <Home className="size-4" aria-hidden />
              {ta('home')}
            </Link>
          </Button>
          <Button asChild variant="outline" className="w-full sm:w-auto">
            <Link href="/login">
              <LogIn className="size-4" aria-hidden />
              {tc('signIn')}
            </Link>
          </Button>
        </div>

        <p className="mt-8 border-t border-border pt-6 text-sm text-muted-foreground">
          {tc('needHelp')}{' '}
          <a href="mailto:support@isanomed.org" className="inline-flex items-center gap-1 py-2 font-medium text-brand-600 hover:underline">
            <Mail className="size-3.5" aria-hidden />
            support@isanomed.org
          </a>
        </p>
      </div>
    </main>
  );
}
