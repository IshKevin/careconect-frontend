'use client';

import { cn } from '@/lib/utils';
import { RESULT_KEY, RESULT_TONE } from '@/lib/screening';
import type { PatientProgrammeListItem, PatientScreeningReview, ScreeningResultLevel, ScreeningVisit } from '@/lib/api/screening';
import { useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/screening';

// Status words for online check-ups (colour is never the only signal).

const pill = 'inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset';

export function ResultBadge({ level, className }: { level: ScreeningResultLevel; className?: string }) {
  const t = useT(text);
  return <span className={cn(pill, RESULT_TONE[level], className)}>{t(RESULT_KEY[level])}</span>;
}

export function ProgrammeBadge({ p }: { p: Pick<PatientProgrammeListItem, 'open' | 'enrolment'> }) {
  const t = useT(text);
  if (p.enrolment?.status === 'completed' && p.enrolment.resultLevel) return <ResultBadge level={p.enrolment.resultLevel} />;
  if (p.open) return <span className={cn(pill, 'bg-brand-50 text-brand-800 ring-brand-200')}>{t('toAnswer')}</span>;
  return <span className={cn(pill, 'bg-slate-100 text-slate-700 ring-slate-200')}>{t('closed')}</span>;
}

export function ReviewBadge({ review }: { review: Pick<PatientScreeningReview, 'decision'> }) {
  const t = useT(text);
  if (review.decision) return <span className={cn(pill, 'bg-slate-100 text-slate-700 ring-slate-200')}>{t(review.decision.kind === 'confirmed' ? 'reviewConfirmed' : 'reviewCorrected')}</span>;
  return <span className={cn(pill, 'bg-sky-50 text-sky-800 ring-sky-200')}>{t('reviewWaiting')}</span>;
}

const VISIT: Record<ScreeningVisit['status'], { key: 'statusWaiting' | 'statusInCall' | 'statusDone' | 'statusLeft'; tone: string }> = {
  waiting: { key: 'statusWaiting', tone: 'bg-sky-50 text-sky-800 ring-sky-200' },
  in_call: { key: 'statusInCall', tone: 'bg-amber-50 text-amber-900 ring-amber-200' },
  completed: { key: 'statusDone', tone: 'bg-emerald-50 text-emerald-800 ring-emerald-200' },
  left: { key: 'statusLeft', tone: 'bg-slate-100 text-slate-700 ring-slate-200' },
};

export function VisitBadge({ status }: { status: ScreeningVisit['status'] }) {
  const t = useT(text);
  const v = VISIT[status] ?? VISIT.left;
  return <span className={cn(pill, v.tone)}>{t(v.key)}</span>;
}
