'use client';

import Link from 'next/link';
import { ChevronRight, ClipboardList } from 'lucide-react';
import { AllCaughtUp, ErrorState, Loading, PageHeader, Section } from '@/components/dashboard/common';
import { ProgrammeBadge } from '@/components/patient/ScreeningBadges';
import { useScreeningProgrammes } from '@/hooks/useScreening';
import { sortProgrammes } from '@/lib/screening';
import { formatDate } from '@/i18n/format';
import { useI18n, useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/screening';

/** The health check-up programmes open to this patient, and the ones they answered. */
export default function ScreeningProgrammesPage() {
  const t = useT(text);
  const { lang } = useI18n();
  const programmes = useScreeningProgrammes(lang);
  const list = programmes.data ? sortProgrammes(programmes.data) : [];
  return (
    <div className="space-y-6">
      <PageHeader title={t('programmesTitle')} description={t('programmesText')} actions={<Link href="/patient/screening" className="text-sm font-semibold text-brand-700 hover:underline">{t('backToCheckups')}</Link>} />
      <Section title={t('programmesListTitle')}>
        {programmes.isLoading ? (
          <Loading rows={3} />
        ) : programmes.isError ? (
          <ErrorState error={programmes.error} onRetry={() => void programmes.refetch()} />
        ) : !list.length ? (
          <AllCaughtUp title={t('programmesNone')}>{t('programmesNoneHint')}</AllCaughtUp>
        ) : (
          <ul className="space-y-3">
            {list.map((p) => (
              <li key={p.programmeId}>
                <Link
                  href={`/patient/screening/programmes/${p.programmeId}`}
                  className="flex items-center gap-3 rounded-2xl border border-border/70 p-4 transition hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-700"><ClipboardList className="size-5" aria-hidden /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-foreground">{p.title}</span>
                    {p.description ? <span className="block text-sm text-muted-foreground">{p.description}</span> : null}
                    <span className="block text-xs text-muted-foreground">{t('period', { from: formatDate(p.startsOn, 'medium'), to: formatDate(p.endsOn, 'medium') })}</span>
                  </span>
                  <ProgrammeBadge p={p} />
                  <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
}
