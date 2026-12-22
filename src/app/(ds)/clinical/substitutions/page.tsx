'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Replace } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { DataTable, Empty, Loading, Notice, PageHeader, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { ReasonAction } from '@/components/clinical/shared';
import { run, when } from '@/components/pharmacy-lab/shared';
import { useMySubstitutions, usePLMutation } from '@/hooks/usePharmacyLab';
import * as PL from '@/lib/api/pharmacy-lab';

// PH04: a pharmacy asks the prescriber to approve another medicine. Nothing is substituted
// without the prescriber's decision.

export default function SubstitutionsPage() {
  const [status, setStatus] = useState<'pending' | 'all'>('pending');
  const list = useMySubstitutions(status);
  const decide = usePLMutation(({ requestId, decision, note }: { requestId: string; decision: 'approved' | 'declined'; note?: string }) =>
    PL.decideSubstitution(requestId, { decision, note }));

  return (
    <div className="space-y-6">
      <PageHeader title="Substitution requests" description="Pharmacies ask before they give a different medicine from the one you prescribed." />
      <Section
        flush
        title={status === 'pending' ? 'Waiting for you' : 'All requests'}
        action={<Button size="sm" variant="outline" onClick={() => setStatus(status === 'pending' ? 'all' : 'pending')}>{status === 'pending' ? 'Show all' : 'Show waiting'}</Button>}
      >
        {list.isLoading ? <div className="p-5"><Loading /></div> : list.error ? <div className="p-5"><Notice tone="error">{errorText(list.error)}</Notice></div> : !list.data?.length ? (
          <Empty icon={Replace}>No substitution requests.</Empty>
        ) : (
          <DataTable>
            <thead><tr><th>Patient</th><th>Prescribed</th><th>Proposed</th><th>Pharmacy’s reason</th><th>Pharmacy</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>
              {list.data.map((r) => (
                <tr key={r.requestId}>
                  <td><Link href={`/doctor/patients/${r.patientUserId}`} className="font-medium hover:underline">{r.patientName}</Link><div className="text-xs text-muted-foreground">{when(r.createdAt)}</div></td>
                  <td>{r.original}<div className="font-mono text-xs text-muted-foreground">{r.originalCode}</div></td>
                  <td className="font-medium">{r.proposed}<div className="font-mono text-xs font-normal text-muted-foreground">{r.proposedCode}</div></td>
                  <td className="max-w-56">{r.reason}</td>
                  <td>{r.pharmacyName}</td>
                  <td><StatusBadge value={r.status} />{r.decisionNote ? <div className="text-xs text-muted-foreground">{r.decisionNote}</div> : null}</td>
                  <td className="text-right">
                    {r.status === 'pending' ? (
                      <span className="inline-flex items-start gap-2">
                        <Button size="sm" disabled={decide.isPending}
                          onClick={() => window.confirm(`Approve ${r.proposed} in place of ${r.original}?`) && run(decide.mutateAsync({ requestId: r.requestId, decision: 'approved' }), 'Approved. The pharmacy can dispense it.')}>Approve</Button>
                        <ReasonAction label="Decline" prompt="Note for the pharmacy" variant="outline"
                          onSubmit={(note) => run(decide.mutateAsync({ requestId: r.requestId, decision: 'declined', note }), 'Declined')} />
                      </span>
                    ) : null}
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
