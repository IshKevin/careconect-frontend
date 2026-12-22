'use client';

import { FlaskConical } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { DataTable, Empty, Loading, Notice, PageHeader, Section, errorText, formatRwf } from '@/components/dashboard/common';
import { ReasonAction } from '@/components/clinical/shared';
import { run, when } from '@/components/pharmacy-lab/shared';
import { usePendingLabTests, usePLMutation } from '@/hooks/usePharmacyLab';
import * as PL from '@/lib/api/pharmacy-lab';

// LAB02: a platform admin approves a laboratory's test before doctors can order it.

export default function AdminLabTestsPage() {
  const pending = usePendingLabTests();
  const review = usePLMutation(({ testId, decision, note }: { testId: string; decision: 'approve' | 'reject'; note?: string }) => PL.reviewLabTest(testId, { decision, note }));

  return (
    <div className="space-y-6">
      <PageHeader title="Lab test approvals" description="Tests laboratories want to offer. Doctors can order a test only after it is approved." />
      <Section flush title="Waiting for approval">
        {pending.isLoading ? <div className="p-5"><Loading /></div> : pending.error ? <div className="p-5"><Notice tone="error">{errorText(pending.error)}</Notice></div> : !pending.data?.length ? (
          <Empty icon={FlaskConical}>No tests are waiting.</Empty>
        ) : (
          <DataTable>
            <thead><tr><th>Laboratory</th><th>Test</th><th>Specimen</th><th>Unit / range</th><th>Turnaround</th><th>Price</th><th>Submitted</th><th><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>
              {pending.data.map(({ test: t, facilityName }) => (
                <tr key={t.testId}>
                  <td className="font-medium text-slate-900">{facilityName}</td>
                  <td>{t.name}<div className="font-mono text-xs text-muted-foreground">{t.code}</div></td>
                  <td className="capitalize">{t.specimenType}</td>
                  <td>{[t.unit, t.referenceRange].filter(Boolean).join(' · ') || '—'}</td>
                  <td>{t.turnaroundHours ? `${t.turnaroundHours} h` : '—'}</td>
                  <td className="whitespace-nowrap">{formatRwf(t.price)}</td>
                  <td className="whitespace-nowrap text-xs">{when(t.updatedAt)}</td>
                  <td className="text-right">
                    <span className="inline-flex items-start gap-2">
                      <Button size="sm" disabled={review.isPending} onClick={() => run(review.mutateAsync({ testId: t.testId, decision: 'approve' }), 'Approved')}>Approve</Button>
                      <ReasonAction label="Reject" prompt="What the laboratory must change" variant="outline"
                        onSubmit={(note) => run(review.mutateAsync({ testId: t.testId, decision: 'reject', note }), 'Rejected')} />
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
