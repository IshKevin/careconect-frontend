'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ClipboardList, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ErrorState, Hero, Loading } from '@/components/dashboard/common';
import { AiChip } from '@/components/ai/AiChip';
import { CallEmergencyButton } from '@/components/emergency/CallEmergency';
import { ResultBadge } from '@/components/patient/ScreeningBadges';
import { ScreeningReviewCard } from '@/components/patient/ScreeningReviewCard';
import { useScreeningReview } from '@/hooks/useScreening';
import { formatDateTime } from '@/i18n/format';
import { useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/screening';

/** A doctor's review of a result the engine flagged (from a talk with Isano or a programme). */
export default function ScreeningReviewPage() {
  const t = useT(text);
  const { reviewId } = useParams<{ reviewId: string }>();
  const review = useScreeningReview(reviewId);
  const r = review.data;
  return (
    <div className="space-y-6">
      {review.isLoading ? <Loading rows={2} /> : null}
      {review.isError ? <ErrorState error={review.error} onRetry={() => void review.refetch()} /> : null}
      {r ? (
        <>
          <Hero icon={ShieldCheck} eyebrow={formatDateTime(r.createdAt)} title={r.programme?.title ?? t('fromIsano')} description={t('reviewIntro')} />
          <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-50/60 via-card to-brand-50/60 p-5 shadow-[var(--shadow-card)]">
            <div className="space-y-1">
              <p className="text-sm font-medium text-foreground">{t('resultTitle')}</p>
              <AiChip />
            </div>
            <ResultBadge level={r.engineLevel} className="text-sm" />
          </section>
          {r.engineLevel === 'urgent' && !r.decision ? (
            <div role="alert" className="space-y-2 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-900">
              <p className="font-semibold">{t('urgentTitle')}</p>
              <p className="text-sm">{t('urgentText')}</p>
              <CallEmergencyButton className="h-11" />
            </div>
          ) : null}
          <ScreeningReviewCard review={r} />
          {r.programme ? (
            <Button asChild variant="outline" className="h-11">
              <Link href={`/patient/screening/programmes/${r.programme.programmeId}`}><ClipboardList aria-hidden /> {t('openProgramme')}</Link>
            </Button>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
