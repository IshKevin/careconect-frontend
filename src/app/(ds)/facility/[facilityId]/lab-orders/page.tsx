'use client';

import Link from 'next/link';
import { useState } from 'react';
import { FlaskConical } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { DataTable, Empty, Loading, Notice, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { SELECT, useWorkspace } from '@/components/facility/ops/shared';
import { when } from '@/components/pharmacy-lab/shared';
import { useLabInbox } from '@/hooks/usePharmacyLab';

// LAB03: test orders from clinicians. Urgent orders first, then oldest first.

const STATUSES = ['open', 'sent', 'accepted', 'in_progress', 'completed', 'rejected', 'cancelled'];

export default function LabInboxPage() {
  const { facilityId } = useWorkspace();
  const [status, setStatus] = useState('open');
  const inbox = useLabInbox(facilityId, status);

  return (
    <Section
      flush
      title="Lab orders"
      description="Orders from verified doctors for their patients."
      action={
        <select className={`${SELECT} h-8 w-44`} value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status">
          {STATUSES.map((s) => <option key={s} value={s}>{s === 'open' ? 'Open orders' : s.replace(/_/g, ' ')}</option>)}
        </select>
      }
    >
      {inbox.isLoading ? (
        <div className="p-5"><Loading /></div>
      ) : inbox.error ? (
        <div className="p-5"><Notice tone="error">{errorText(inbox.error, 'Orders could not be loaded.')}</Notice></div>
      ) : !inbox.data?.length ? (
        <Empty icon={FlaskConical}>No orders here.</Empty>
      ) : (
        <DataTable>
          <thead><tr><th>Patient</th><th>Tests</th><th>Priority</th><th>Received</th><th>Status</th><th><span className="sr-only">Open</span></th></tr></thead>
          <tbody>
            {inbox.data.map((o) => (
              <tr key={o.orderId}>
                <td className="font-medium text-slate-900">{o.patientName || '—'}</td>
                <td>{o.tests.map((t) => t.name).join(', ')}</td>
                <td>{o.priority === 'urgent' ? <span className="font-semibold text-rose-700">Urgent</span> : 'Routine'}</td>
                <td className="whitespace-nowrap">{when(o.createdAt)}</td>
                <td><StatusBadge value={o.status} /></td>
                <td className="text-right"><Button asChild size="sm" variant="outline"><Link href={`/facility/${facilityId}/lab-orders/${o.orderId}`}>Open</Link></Button></td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      )}
    </Section>
  );
}
