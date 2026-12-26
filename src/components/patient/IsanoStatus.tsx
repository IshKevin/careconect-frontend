'use client';

import { cn } from '@/lib/utils';
import { useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/isano';
import type { TreatmentRequestStatus } from '@/lib/api/isano';

const TONE: Record<TreatmentRequestStatus, string> = {
  pending: 'bg-amber-50 text-amber-800 ring-amber-200',
  in_review: 'bg-brand-50 text-brand-800 ring-brand-200',
  waiting_for_patient: 'bg-violet-50 text-violet-800 ring-violet-200',
  prescribed: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  visit_booked: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  declined: 'bg-slate-100 text-slate-700 ring-slate-200',
  withdrawn: 'bg-slate-100 text-slate-700 ring-slate-200',
};

const KEY = {
  pending: 'statusPending',
  in_review: 'statusInReview',
  waiting_for_patient: 'statusWaiting',
  prescribed: 'statusPrescribed',
  visit_booked: 'statusVisit',
  declined: 'statusDeclined',
  withdrawn: 'statusWithdrawn',
} as const;

/** The status of one treatment request, in words (colour is never the only signal). */
export function RequestStatus({ status }: { status: TreatmentRequestStatus }) {
  const t = useT(text);
  return (
    <span className={cn('inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset', TONE[status] ?? TONE.declined)}>
      {KEY[status] ? t(KEY[status]) : status.replace(/_/g, ' ')}
    </span>
  );
}
