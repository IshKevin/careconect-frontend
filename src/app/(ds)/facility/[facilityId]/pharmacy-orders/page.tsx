'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Pill } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { DataTable, Empty, Loading, Notice, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { SELECT, useWorkspace } from '@/components/facility/ops/shared';
import { VERDICT_TEXT, when, words } from '@/components/pharmacy-lab/shared';
import { usePharmacyInbox } from '@/hooks/usePharmacyLab';
import { PHARMACY_ORDER_STATUSES } from '@/types/pharmacy-lab';

// PH03: prescriptions patients sent to this pharmacy. Open orders first, oldest first.

export default function PharmacyInboxPage() {
  const { facilityId } = useWorkspace();
  const [status, setStatus] = useState('open');
  const inbox = usePharmacyInbox(facilityId, status);

  return (
    <Section
      flush
      title="Prescriptions"
      description="Signed prescriptions sent by patients. Verify each one before accepting it."
      action={
        <select className={`${SELECT} h-8 w-48`} value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status">
          <option value="open">Open orders</option>
          {PHARMACY_ORDER_STATUSES.map((s) => <option key={s} value={s}>{words(s)}</option>)}
        </select>
      }
    >
      {inbox.isLoading ? (
        <div className="p-5"><Loading /></div>
      ) : inbox.error ? (
        <div className="p-5"><Notice tone="error">{errorText(inbox.error, 'Orders could not be loaded.')}</Notice></div>
      ) : !inbox.data?.length ? (
        <Empty icon={Pill}>No orders here.</Empty>
      ) : (
        <DataTable>
          <thead>
            <tr><th>Patient</th><th>Received</th><th>Handover</th><th>Check</th><th>Status</th><th><span className="sr-only">Open</span></th></tr>
          </thead>
          <tbody>
            {inbox.data.map((o) => (
              <tr key={o.orderId}>
                <td className="font-medium text-slate-900">{o.patientName || '—'}</td>
                <td className="whitespace-nowrap">{when(o.createdAt)}</td>
                <td className="capitalize">{o.fulfilment}</td>
                <td>
                  {o.verdict ? (
                    <span className={o.verdict === 'valid' ? 'text-emerald-700' : 'font-medium text-rose-700'}>{VERDICT_TEXT[o.verdict] ?? words(o.verdict)}</span>
                  ) : (
                    <span className="text-muted-foreground">Not verified</span>
                  )}
                </td>
                <td><StatusBadge value={o.status} /></td>
                <td className="text-right">
                  <Button asChild size="sm" variant="outline"><Link href={`/facility/${facilityId}/pharmacy-orders/${o.orderId}`}>Open</Link></Button>
                </td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      )}
    </Section>
  );
}
