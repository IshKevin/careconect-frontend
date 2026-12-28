'use client';

import Link from 'next/link';
import { ChevronRight, ClipboardList, Stethoscope, Video } from 'lucide-react';
import { AllCaughtUp, ErrorState, Hero, Loading, Section } from '@/components/dashboard/common';
import { SeeDoctorNow } from '@/components/patient/SeeDoctorNow';
import { ProgrammeBadge, ResultBadge, ReviewBadge, VisitBadge } from '@/components/patient/ScreeningBadges';
import { useScreeningProgrammes, useScreeningReviews, useScreeningVisits } from '@/hooks/useScreening';
import { isActiveVisit, sortProgrammes } from '@/lib/screening';
import { formatDate, formatDateTime } from '@/i18n/format';
import { useI18n, useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/screening';

// Online check-ups (engine.md "online screening by doctors"): see a doctor now by video, health
// check-up programmes (the engine's first result at once, a doctor reviews when needed), and the
// history of video checks and reviews.

const rowClass =
  'flex items-center gap-3 rounded-2xl border border-border/70 p-4 transition hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

export default function ScreeningHubPage() {
  const t = useT(text);
  const { lang } = useI18n();
  const programmes = useScreeningProgrammes(lang);
  const visits = useScreeningVisits();
  const reviews = useScreeningReviews();
  const list = programmes.data ? sortProgrammes(programmes.data) : [];
  const past = (visits.data ?? []).filter((v) => !isActiveVisit(v));
  const isanoReviews = (reviews.data ?? []).filter((r) => r.source === 'isano');

  return (
    <div className="space-y-6">
      <Hero icon={Stethoscope} title={t('hubTitle')} description={t('hubText')} />
      <SeeDoctorNow />

      <Section
        title={t('programmesTitle')}
        description={t('programmesText')}
        action={<Link href="/patient/screening/programmes" className="text-sm font-semibold text-brand-700 hover:underline">{t('seeAll')}</Link>}
      >
        {programmes.isLoading ? (
          <Loading rows={2} />
        ) : programmes.isError ? (
          <ErrorState error={programmes.error} onRetry={() => void programmes.refetch()} />
        ) : !list.length ? (
          <AllCaughtUp title={t('programmesNone')}>{t('programmesNoneHint')}</AllCaughtUp>
        ) : (
          <ul className="space-y-3">
            {list.slice(0, 4).map((p) => (
              <li key={p.programmeId}>
                <Link href={`/patient/screening/programmes/${p.programmeId}`} className={rowClass}>
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-700"><ClipboardList className="size-5" aria-hidden /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-foreground">{p.title}</span>
                    <span className="block text-xs text-muted-foreground">{t('openUntil', { date: formatDate(p.endsOn, 'medium') })}</span>
                  </span>
                  <ProgrammeBadge p={p} />
                  <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Section>

      {isanoReviews.length ? (
        <Section title={t('reviewsTitle')} description={t('reviewsText')}>
          <ul className="space-y-3">
            {isanoReviews.map((r) => (
              <li key={r.reviewId}>
                <Link href={`/patient/screening/reviews/${r.reviewId}`} className={rowClass}>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-foreground">{r.programme?.title ?? t('fromIsano')}</span>
                    <span className="block text-xs text-muted-foreground">{formatDateTime(r.createdAt)}</span>
                  </span>
                  {r.decision ? <ResultBadge level={r.decision.result} /> : <ReviewBadge review={r} />}
                  <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {past.length ? (
        <Section title={t('historyTitle')}>
          <ul className="space-y-3">
            {past.map((v) => (
              <li key={v.visitId}>
                <Link href={`/patient/screening/visits/${v.visitId}`} className={rowClass}>
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-sky-50 text-sky-700"><Video className="size-5" aria-hidden /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold text-foreground">{v.reason || t('visitUntitled')}</span>
                    <span className="block text-xs text-muted-foreground">
                      {formatDateTime(v.createdAt)}
                      {v.doctor?.name ? ` · ${v.doctor.name}` : ''}
                    </span>
                    {v.outcome ? <span className="mt-1 block text-sm text-slate-700">{v.outcome.message}</span> : null}
                  </span>
                  <VisitBadge status={v.status} />
                  <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}
      {visits.isError ? <ErrorState error={visits.error} onRetry={() => void visits.refetch()} /> : null}
    </div>
  );
}
