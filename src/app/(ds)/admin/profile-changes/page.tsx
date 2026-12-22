'use client';

import { useQuery } from '@tanstack/react-query';
import { UserCog } from 'lucide-react';
import { Empty, Loading, Notice, PageHeader, Section, errorText } from '@/components/dashboard/common';
import { ReasonAction, runWith, when } from '@/components/clinical/shared';
import { useClinicalMutation, useProfileChanges } from '@/hooks/useClinical';
import { reviewProfileChange } from '@/lib/api/clinical';
import { getFacilities } from '@/lib/api/admin';
import type { ProfileChangeForReview } from '@/types/clinical';

// CL03: doctors' specialty and facility changes wait here. Approving applies them.

export default function ProfileChangesPage() {
  const { data, isLoading, error } = useProfileChanges();
  const { data: facilities } = useQuery({ queryKey: ['admin', 'facilities'], queryFn: getFacilities });
  const facilityName = (id: string | null | undefined) => (id ? facilities?.find((f) => f.facilityId === id)?.name ?? id : 'none');

  return (
    <div className="space-y-6">
      <PageHeader title="Profile changes" description="Specialty and facility changes requested by doctors." />
      {error ? <Notice tone="error">{errorText(error)}</Notice> : null}
      <Section title="Waiting for review">
        {isLoading ? (
          <Loading rows={2} />
        ) : !data?.length ? (
          <Empty icon={UserCog}>No changes waiting.</Empty>
        ) : (
          <ul className="divide-y divide-border">
            {data.map((r) => <ChangeRow key={r.requestId} r={r} facilityName={facilityName} />)}
          </ul>
        )}
      </Section>
    </div>
  );
}

function ChangeRow({ r, facilityName }: { r: ProfileChangeForReview; facilityName: (id: string | null | undefined) => string }) {
  const review = useClinicalMutation((input: { decision: 'approved' | 'rejected'; notes?: string }) => reviewProfileChange(r.requestId, input));
  return (
    <li className="space-y-2 py-3 text-sm first:pt-0 last:pb-0">
      <p>
        <span className="font-medium text-slate-900">{r.name || r.email}</span>
        <span className="text-xs text-muted-foreground"> · {r.email} · asked {when(r.createdAt)}</span>
      </p>
      <ul className="list-disc pl-5">
        {'specialty' in r.changes ? <li>Specialty: {r.current.specialty ?? '—'} → <strong>{r.changes.specialty}</strong></li> : null}
        {'facilityId' in r.changes ? <li>Facility: {facilityName(r.current.facilityId)} → <strong>{facilityName(r.changes.facilityId)}</strong></li> : null}
      </ul>
      <div className="flex flex-wrap items-start gap-2">
        <ReasonAction label="Approve" prompt="Notes" optional variant="default" onSubmit={(n) => runWith(review.mutateAsync({ decision: 'approved', notes: n || undefined }), 'Change approved')} />
        <ReasonAction label="Reject" prompt="Why is it rejected?" variant="ghost" onSubmit={(n) => runWith(review.mutateAsync({ decision: 'rejected', notes: n }), 'Change rejected')} />
      </div>
    </li>
  );
}
