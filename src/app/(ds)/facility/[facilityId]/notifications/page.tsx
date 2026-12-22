'use client';

import { Bell } from 'lucide-react';
import { DataTable, Empty, Loading, Notice, Section, StatCard, StatusBadge, errorText, formatDate } from '@/components/dashboard/common';
import { label, useWorkspace } from '@/components/facility/ops/shared';
import { useSentNotices } from '@/hooks/useFacilityOps';

// FA12: notices this facility sent to its staff, and whether the emails arrived.

const STATES = ['pending', 'accepted', 'delivered', 'failed', 'skipped'] as const;

export default function FacilityNoticesSentPage() {
  const { facilityId } = useWorkspace();
  const notices = useSentNotices(facilityId);
  const d = notices.data;

  if (notices.isLoading) return <Loading />;
  if (notices.error || !d) return <Notice tone="error">{errorText(notices.error, 'Notices could not be loaded.')}</Notice>;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-5">
        {STATES.map((s) => <StatCard key={s} label={label(s)} value={d.summary[s] ?? 0} />)}
      </div>
      {d.summary.failed ? <Notice tone="warning">Some emails failed. Those staff still see the notice in the workspace.</Notice> : null}
      <Section flush title="Sent notices">
        {!d.notifications.length ? (
          <Empty icon={Bell}>No notices sent yet.</Empty>
        ) : (
          <DataTable>
            <thead>
              <tr><th>When</th><th>Notice</th><th>To</th><th>Email</th><th>Read</th></tr>
            </thead>
            <tbody>
              {d.notifications.map((n) => (
                <tr key={n.notificationId}>
                  <td className="whitespace-nowrap">{formatDate(n.createdAt)}</td>
                  <td>
                    <div className="font-medium text-slate-900">{n.title}</div>
                    <div className="text-xs capitalize text-muted-foreground">{label(n.kind)}</div>
                  </td>
                  <td>{n.recipientEmail}</td>
                  <td>
                    <StatusBadge value={n.emailStatus} />
                    {n.emailDetail ? <div className="mt-1 max-w-56 text-xs text-muted-foreground">{n.emailDetail}</div> : null}
                  </td>
                  <td>{n.readAt ? formatDate(n.readAt) : '—'}</td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        )}
      </Section>
    </div>
  );
}
