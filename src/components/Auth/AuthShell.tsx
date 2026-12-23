'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { CalendarCheck, ShieldCheck, Video } from 'lucide-react';
import { Logo } from '@/components/layout/Logo';
import MaintenanceBanner from '@/components/layout/MaintenanceBanner';
import { LanguageSwitch } from '@/components/ui/LanguageSwitch';
import { useT } from '@/i18n/I18nProvider';
import site from '@/i18n/messages/site';
import common from '@/i18n/messages/common';

// Shared layout for sign-in, registration and password pages: a brand panel on large screens, the form on the right.
export function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle?: ReactNode; children: ReactNode; footer?: ReactNode }) {
  const t = useT(site);
  const tc = useT(common);
  const points = [
    { icon: CalendarCheck, title: t('panel1Title'), text: t('panel1Text') },
    { icon: Video, title: t('panel2Title'), text: t('panel2Text') },
    { icon: ShieldCheck, title: t('panel3Title'), text: t('panel3Text') },
  ];
  return (
    <div className="grid min-h-dvh bg-white lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-brand-800 via-brand-700 to-sky-800 p-10 text-white lg:flex lg:flex-col">
        <div aria-hidden className="absolute -right-24 -top-24 size-96 rounded-full bg-white/10 blur-3xl" />
        <div aria-hidden className="absolute -bottom-32 -left-20 size-96 rounded-full bg-sky-400/20 blur-3xl" />
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_right,rgb(255_255_255/0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgb(255_255_255/0.05)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />

        <Link href="/" className="relative flex items-center gap-2.5 text-lg font-semibold">
          <span className="grid size-9 place-items-center rounded-xl bg-white/15 ring-1 ring-white/25" aria-hidden>
            <svg viewBox="0 0 24 24" className="size-5"><path d="M3 12h3l2-4 3 8 2-5h2l1.5 1H21" stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </span>
          IsanoMed
        </Link>

        <div className="relative mt-auto max-w-md">
          <h2 className="text-3xl font-semibold leading-tight tracking-tight">{t('panelTitle')}</h2>
          <p className="mt-3 text-brand-50/80">{t('panelText')}</p>
          <ul className="mt-10 space-y-5">
            {points.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/10 ring-1 ring-white/20"><Icon className="size-5" aria-hidden /></span>
                <span>
                  <span className="block text-sm font-semibold">{title}</span>
                  <span className="block text-sm text-brand-50/70">{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <p className="relative mt-12 text-xs text-brand-50/70">{tc('emergencyCall')}</p>
      </aside>

      <main className="flex flex-col">
        <MaintenanceBanner />
        <div className="flex flex-1 flex-col px-4 py-6 sm:px-8">
        <div className="flex items-center justify-between gap-3">
          <div className="lg:invisible">
            <Logo />
          </div>
          <LanguageSwitch />
        </div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">{title}</h1>
          {subtitle ? <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p> : null}
          <div className="mt-8">{children}</div>
          {footer ? <div className="mt-8">{footer}</div> : null}
        </div>
        <p className="text-center text-xs text-slate-500 lg:hidden">{tc('emergencyCall')}</p>
        <p className="mt-2 text-center text-xs text-slate-500">
          <Link href="/terms" className="inline-block py-2 hover:text-slate-700">{tc('terms')}</Link>
          <span className="mx-2" aria-hidden>·</span>
          <Link href="/privacy" className="inline-block py-2 hover:text-slate-700">{tc('privacy')}</Link>
          <span className="mx-2" aria-hidden>·</span>
          <a href="mailto:support@isanomed.org" className="inline-block py-2 hover:text-slate-700">support@isanomed.org</a>
        </p>
        </div>
      </main>
    </div>
  );
}

/** Text input styled for the auth pages (plain inputs, not react-hook-form). */
export const authInputClass =
  'block h-11 w-full rounded-xl border border-input bg-white px-3.5 text-sm text-slate-900 shadow-xs transition placeholder:text-slate-400 focus:border-ring focus:outline-none focus:ring-4 focus:ring-ring/15';
