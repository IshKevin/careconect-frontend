'use client';

import { toast } from 'sonner';
import { Building2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { DataTable, Empty, Loading, Notice, PageHeader, Section, errorText, formatDate } from '@/components/dashboard/common';
import { useAdminFacilityMutations, usePendingRegistrations } from '@/hooks/useFacilityOps';
import type { PendingRegistration } from '@/types/facility';

// FA01: platform admins check new facility registrations. You cannot review one you registered yourself.

const label = (v: string | null | undefined) => (v ?? '').replace(/_/g, ' ');

export default function FacilityRegistrationsPage() {
  const pending = usePendingRegistrations();
  const m = useAdminFacilityMutations();

  const onReview = async (r: PendingRegistration, decision: 'approve' | 'reject') => {
    let note: string | undefined;
    if (decision === 'reject') {
      note = window.prompt(`Why is ${r.name} rejected? The registrant sees this.`)?.trim();
      if (!note) return;
    } else if (!window.confirm(`Approve ${r.name}? Check the registration numbers first.`)) {
      return;
    }
    try {
      await m.reviewRegistration.mutateAsync({ facilityId: r.facilityId, decision, note });
      toast.success(decision === 'approve' ? 'Approved. The registrant is now its facility admin.' : 'Rejected.');
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Facility registrations" description="Check each registration number with the regulator before approving." />
      <Section flush title="Waiting for review">
        {pending.isLoading ? (
          <div className="p-5"><Loading /></div>
        ) : pending.error ? (
          <div className="p-5"><Notice tone="error">{errorText(pending.error, 'Registrations could not be loaded.')}</Notice></div>
        ) : !pending.data?.length ? (
          <Empty icon={Building2}>No registrations waiting.</Empty>
        ) : (
          <DataTable>
            <thead>
              <tr><th>Facility</th><th>Organization</th><th>Location</th><th>Registered by</th><th>Sent</th><th><span className="sr-only">Actions</span></th></tr>
            </thead>
            <tbody>
              {pending.data.map((r) => (
                <tr key={r.facilityId}>
                  <td>
                    <div className="font-medium text-slate-900">{r.name}</div>
                    <div className="text-xs capitalize text-muted-foreground">{label(r.facilityType)} · {r.registrationNumber}</div>
                  </td>
                  <td>
                    <div>{r.organizationName}</div>
                    <div className="text-xs text-muted-foreground">{r.organizationRegistrationNumber} · {r.organizationStatus}</div>
                  </td>
                  <td>{[r.district, r.address].filter(Boolean).join(' · ') || '—'}</td>
                  <td>
                    <div>{[r.registrantFirstName, r.registrantLastName].filter(Boolean).join(' ') || '—'}</div>
                    <div className="text-xs text-muted-foreground">{r.registrantEmail ?? ''}</div>
                  </td>
                  <td className="whitespace-nowrap">{formatDate(r.createdAt)}</td>
                  <td className="text-right">
                    <span className="inline-flex gap-2">
                      <Button size="sm" disabled={m.reviewRegistration.isPending} onClick={() => onReview(r, 'approve')}>Approve</Button>
                      <Button size="sm" variant="outline" disabled={m.reviewRegistration.isPending} onClick={() => onReview(r, 'reject')}>Reject</Button>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        )}
      </Section>
    </div>
  );
}
