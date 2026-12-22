'use client';

import { useState } from 'react';
import { ScrollText } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { DataTable, Empty, Loading, Notice, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { label, useWorkspace } from '@/components/facility/ops/shared';
import { useFacilityAudit } from '@/hooks/useFacilityOps';

// FA14: who did what at this facility, with the fields each change touched.

const show = (v: unknown) => (v === null || v === undefined || v === '' ? '—' : typeof v === 'object' ? JSON.stringify(v) : String(v));

export default function FacilityAuditPage() {
  const { facilityId } = useWorkspace();
  const [page, setPage] = useState(1);
  const audit = useFacilityAudit(facilityId, page);
  const d = audit.data;

  return (
    <Section
      flush
      title="Audit trail"
      action={
        <span className="flex items-center gap-2 text-sm">
          <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Newer</Button>
          <span className="tabular-nums text-muted-foreground">Page {page}{d ? ` of ${Math.max(1, Math.ceil(d.pagination.count / d.pagination.limit))}` : ''}</span>
          <Button size="sm" variant="outline" disabled={!d || page * d.pagination.limit >= d.pagination.count} onClick={() => setPage((p) => p + 1)}>Older</Button>
        </span>
      }
    >
      {audit.isLoading ? (
        <div className="p-5"><Loading /></div>
      ) : audit.error ? (
        <div className="p-5"><Notice tone="error">{errorText(audit.error, 'The audit trail could not be loaded.')}</Notice></div>
      ) : !d?.events.length ? (
        <Empty icon={ScrollText}>No events.</Empty>
      ) : (
        <DataTable>
          <thead>
            <tr><th>When</th><th>Who</th><th>Action</th><th>Outcome</th><th>Changes</th></tr>
          </thead>
          <tbody>
            {d.events.map((e) => (
              <tr key={e.id}>
                <td className="whitespace-nowrap text-xs">{new Date(e.timestamp).toLocaleString()}</td>
                <td>
                  <div>{e.actor.name ?? 'System'}</div>
                  <div className="text-xs capitalize text-muted-foreground">{label(e.actor.role)}</div>
                </td>
                <td className="text-xs">{e.action}</td>
                <td>
                  {e.outcome ? <StatusBadge value={e.outcome} /> : '—'}
                  {e.statusCode ? <span className="ml-1 text-xs text-muted-foreground">{e.statusCode}</span> : null}
                </td>
                <td className="text-xs">
                  {e.changes && Object.keys(e.changes).length ? (
                    <ul className="space-y-0.5">
                      {Object.entries(e.changes).map(([field, c]) => (
                        <li key={field}><span className="font-medium">{field}</span>: {show(c?.from)} → {show(c?.to)}</li>
                      ))}
                    </ul>
                  ) : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      )}
    </Section>
  );
}
