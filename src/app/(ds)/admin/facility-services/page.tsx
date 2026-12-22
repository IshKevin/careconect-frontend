'use client';

import { toast } from 'sonner';
import { Stethoscope } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { DataTable, Empty, Loading, Notice, PageHeader, Section, errorText, formatRwf } from '@/components/dashboard/common';
import { useAdminFacilityMutations, usePendingServices } from '@/hooks/useFacilityOps';
import type { FacilityService } from '@/types/facility';

// FA06: platform admins approve facility services before patients can book them.

const label = (v: string | null | undefined) => (v ?? '').replace(/_/g, ' ');

export default function FacilityServiceApprovalsPage() {
  const pending = usePendingServices();
  const m = useAdminFacilityMutations();

  const onReview = async (s: FacilityService, decision: 'approve' | 'reject') => {
    let note: string | undefined;
    if (decision === 'reject') {
      note = window.prompt(`Why is ${s.name} rejected? The facility sees this.`)?.trim();
      if (!note) return;
    }
    try {
      await m.reviewService.mutateAsync({ serviceId: s.serviceId, decision, note });
      toast.success(decision === 'approve' ? 'Approved. Patients can book it.' : 'Rejected.');
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Service approvals" description="New services, and approved services whose name, price, duration, mode, department or specialty changed." />
      <Section flush title="Waiting for approval">
        {pending.isLoading ? (
          <div className="p-5"><Loading /></div>
        ) : pending.error ? (
          <div className="p-5"><Notice tone="error">{errorText(pending.error, 'Services could not be loaded.')}</Notice></div>
        ) : !pending.data?.length ? (
          <Empty icon={Stethoscope}>Nothing waiting.</Empty>
        ) : (
          <DataTable>
            <thead>
              <tr><th>Service</th><th>Facility</th><th>Mode</th><th>Duration</th><th>Price</th><th><span className="sr-only">Actions</span></th></tr>
            </thead>
            <tbody>
              {pending.data.map((s) => (
                <tr key={s.serviceId}>
                  <td>
                    <div className="font-medium text-slate-900">{s.name}</div>
                    <div className="text-xs text-muted-foreground">{[s.specialty, s.departmentName].filter(Boolean).join(' · ')}</div>
                    {s.description ? <div className="mt-1 max-w-sm text-xs text-slate-600">{s.description}</div> : null}
                  </td>
                  <td>{s.facilityName ?? '—'}</td>
                  <td className="capitalize">{label(s.mode)}</td>
                  <td>{s.durationMinutes} min</td>
                  <td className="whitespace-nowrap">{formatRwf(s.price)}</td>
                  <td className="text-right">
                    <span className="inline-flex gap-2">
                      <Button size="sm" disabled={m.reviewService.isPending} onClick={() => onReview(s, 'approve')}>Approve</Button>
                      <Button size="sm" variant="outline" disabled={m.reviewService.isPending} onClick={() => onReview(s, 'reject')}>Reject</Button>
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
