'use client';

import type { ReactNode } from 'react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { useI18n, useT } from '@/i18n/I18nProvider';
import auth from '@/i18n/messages/auth';
import common from '@/i18n/messages/common';

// Shared layout for the terms and privacy pages. The legal text itself is in English until the
// reviewed translations exist (it needs legal review, not only language review).
export function LegalPage({ title, children }: { title: 'privacy' | 'terms'; children: ReactNode }) {
  const t = useT(auth);
  const tc = useT(common);
  const { lang } = useI18n();
  return (
    <div className="flex min-h-dvh flex-col bg-white">
    <Header />
    <main id="main" className="mx-auto w-full max-w-3xl flex-1 px-4 py-14 text-slate-700 sm:px-6">
      <p className="text-sm font-semibold text-brand-600">{t('legal')}</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight text-slate-900">{title === 'privacy' ? t('privacyTitle') : t('termsTitle')}</h1>
      <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
        {t('legalDraft')} <a className="underline" href="mailto:support@isanomed.org">support@isanomed.org</a>
      </p>
      {lang !== 'en' ? <p className="mt-3 text-sm text-muted-foreground">{tc('onlyInEnglish')}</p> : null}
      <div lang="en" className="mt-10 space-y-8 text-[15px] leading-7 [&_h2]:mb-2 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-slate-900 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5 [&_ul]:marker:text-brand-400">
        {children}
      </div>
    </main>
    <Footer />
    </div>
  );
}
