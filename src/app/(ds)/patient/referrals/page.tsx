'use client';

import { ArrowRightLeft } from 'lucide-react';
import { Empty, Loading, Notice, PageHeader, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { when } from '@/components/clinical/shared';
import { referralTarget } from '@/components/clinical/ReferralsSection';
import { useMyReferrals } from '@/hooks/useClinical';

// CL14: where the patient was referred, and whether it was accepted.

const STATUS_TEXT: Record<string, string> = {
  sent: 'Waiting for the other doctor or facility to accept.',
  accepted: 'Accepted. They will contact you or you can book with them.',
  declined: 'Declined. Your doctor will look for another option.',
  completed: 'Completed.',
  cancelled: 'Cancelled by your doctor.',
};

export default function MyReferralsPage() {
  const { data, isLoading, error } = useMyReferrals();
  return (
    <div className="space-y-6">
      <PageHeader title="Referrals" description="When your doctor sends you to another doctor, specialty or facility." />
      {error ? <Notice tone="error">{errorText(error)}</Notice> : null}
      <Section title="Your referrals">
        {isLoading ? (
          <Loading rows={2} />
        ) : !data?.length ? (
          <Empty icon={ArrowRightLeft}>You have no referrals.</Empty>
        ) : (
          <ul className="divide-y divide-border text-sm">
            {data.map((r) => (
              <li key={r.referralId} className="space-y-1 py-3 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge value={r.status} />
                  <span className="font-medium text-slate-900">To {referralTarget(r)}</span>
                  <span className="text-xs text-muted-foreground">by {r.from.name ?? 'your doctor'} · {when(r.createdAt)}</span>
                </div>
                <p className="text-slate-700">{r.reason}</p>
                <p className="text-xs text-muted-foreground">{STATUS_TEXT[r.status] ?? ''}{r.responseNote && r.status !== 'declined' ? ` ${r.responseNote}` : ''}</p>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
}
