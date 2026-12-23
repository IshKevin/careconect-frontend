'use client';

import Link from 'next/link';
import { Smartphone } from 'lucide-react';
import { Notice, PageHeader, Section } from '@/components/dashboard/common';
import { useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/inMobileApp';

// Some patient features are only in the IsanoMed mobile app. Notices sent by email can still link
// here, so these pages say where to find the feature instead of showing "page not found".
// Callers pass text that is already translated.

export function InMobileApp({ title, description, items, related }: {
  title: string;
  description: string;
  items: string[];
  related?: { href: string; label: string }[];
}) {
  const t = useT(text);
  return (
    <div className="space-y-6">
      <PageHeader title={title} description={description} />
      <Section title={t('openMobileApp')}>
        <div className="space-y-3 text-sm text-slate-700">
          <p className="flex items-center gap-2">
            <Smartphone className="h-4 w-4 shrink-0 text-brand-600" aria-hidden />
            {t('inMobileApp')}
          </p>
          <ul className="list-disc space-y-1 pl-5">
            {items.map((i) => <li key={i}>{i}</li>)}
          </ul>
        </div>
      </Section>
      {related?.length ? (
        <Notice tone="info">
          <p>{t('stillOnWebsite')}</p>
          <ul className="mt-1 flex flex-wrap gap-x-4">
            {related.map((r) => (
              <li key={r.href}>
                <Link href={r.href} className="inline-flex min-h-11 items-center font-medium text-brand-600 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  {r.label}
                </Link>
              </li>
            ))}
          </ul>
        </Notice>
      ) : null}
    </div>
  );
}
