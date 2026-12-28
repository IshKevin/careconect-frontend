'use client';

import Link from 'next/link';
import { CalendarPlus, Stethoscope } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ResultBadge, ReviewBadge } from '@/components/patient/ScreeningBadges';
import type { PatientScreeningReview } from '@/lib/api/screening';
import { formatDateTime } from '@/i18n/format';
import { useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/screening';

/** A doctor's review of a screening result: the doctor's result and note, or "a doctor will look at it". */
export function ScreeningReviewCard({ review }: { review: PatientScreeningReview }) {
  const t = useT(text);
  const d = review.decision;
  return (
    <section aria-labelledby={`review-${review.reviewId}`} className="space-y-3 rounded-2xl border border-border/70 bg-card p-5 shadow-[var(--shadow-card)]">
      <h2 id={`review-${review.reviewId}`} className="flex items-center gap-2 text-base font-semibold text-foreground">
        <Stethoscope className="size-5 text-brand-600" aria-hidden /> {t('reviewTitle')}
      </h2>
      {d ? (
        <>
          <div className="flex flex-wrap gap-2">
            <ResultBadge level={d.result} />
            <ReviewBadge review={review} />
          </div>
          {d.note ? <p className="whitespace-pre-wrap text-sm text-slate-800">{d.note}</p> : null}
          <p className="text-xs text-muted-foreground">{`${d.doctor.name ?? t('theDoctor')} · ${formatDateTime(d.at)}`}</p>
          {d.nextStep === 'book_visit' ? (
            <Button asChild className="h-11">
              <Link href="/patient/search"><CalendarPlus aria-hidden /> {t('bookVisit')}</Link>
            </Button>
          ) : null}
        </>
      ) : (
        <p className="text-sm text-slate-700">{review.notice ?? t('reviewPending')}</p>
      )}
    </section>
  );
}
