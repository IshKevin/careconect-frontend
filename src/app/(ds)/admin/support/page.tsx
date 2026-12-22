'use client';

import Link from 'next/link';
import { useState } from 'react';
import { LifeBuoy } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { DataTable, Empty, Loading, Notice, PageHeader, Section, StatCard, StatusBadge, errorText } from '@/components/dashboard/common';
import { FIELD, when, words } from '@/components/platform/shared';
import { useTicketCounts, useTicketQueue } from '@/hooks/usePlatform';

// AD10: the support queue. Urgent requests come first, then the oldest.

const VIEWS = [
  { key: 'open_all', label: 'All open' },
  { key: 'unassigned', label: 'Unassigned' },
  { key: 'mine', label: 'Mine' },
  { key: 'waiting_on_requester', label: 'Waiting on the person' },
  { key: 'resolved', label: 'Resolved' },
  { key: 'closed', label: 'Closed' },
];

export default function SupportQueuePage() {
  const [view, setView] = useState('open_all');
  const params = view === 'unassigned' ? { status: 'open_all', unassigned: true } : view === 'mine' ? { status: 'open_all', mine: true } : { status: view };
  const queue = useTicketQueue(params);
  const counts = useTicketCounts();

  return (
    <div className="space-y-6">
      <PageHeader title="Support requests" description="Questions and problems sent by patients, clinicians and facility staff. Every request needs an owner before it can be resolved." />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Open" value={counts.data?.open ?? '—'} icon={LifeBuoy} />
        <StatCard label="Without an owner" value={counts.data?.unassigned ?? '—'} tone="amber" />
        <StatCard label="Urgent" value={counts.data?.urgent ?? '—'} tone="red" />
      </div>
      <Section flush title="Queue" action={
        <select className={`${FIELD} w-auto`} value={view} onChange={(e) => setView(e.target.value)} aria-label="Show">
          {VIEWS.map((v) => <option key={v.key} value={v.key}>{v.label}</option>)}
        </select>
      }>
        {queue.isLoading ? <div className="p-5"><Loading /></div> : queue.error ? <div className="p-5"><Notice tone="error">{errorText(queue.error)}</Notice></div> : !queue.data?.length ? (
          <Empty icon={LifeBuoy}>No requests here.</Empty>
        ) : (
          <DataTable>
            <thead><tr><th>#</th><th>Subject</th><th>From</th><th>Priority</th><th>Status</th><th>Owner</th><th>Updated</th><th><span className="sr-only">Open</span></th></tr></thead>
            <tbody>
              {queue.data.map((t) => (
                <tr key={t.ticketId}>
                  <td className="tabular-nums">{t.number}</td>
                  <td className="font-medium text-slate-900">{t.subject}<div className="text-xs capitalize text-muted-foreground">{words(t.category)}</div></td>
                  <td>{t.requester.name || t.requester.email}<div className="text-xs text-muted-foreground">{t.requester.email}</div></td>
                  <td><StatusBadge value={t.priority} /></td>
                  <td><StatusBadge value={t.status} /></td>
                  <td>{t.owner?.name ?? <span className="text-muted-foreground">Nobody</span>}</td>
                  <td className="whitespace-nowrap text-xs">{when(t.updatedAt)}</td>
                  <td className="text-right"><Button asChild size="sm" variant="outline"><Link href={`/admin/support/${t.ticketId}`}>Open</Link></Button></td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        )}
      </Section>
    </div>
  );
}
