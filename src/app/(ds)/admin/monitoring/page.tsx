'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Activity, RefreshCcw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { DataTable, Empty, Loading, Notice, PageHeader, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { run, when } from '@/components/platform/shared';
import { useMonitoring, usePlatformMutation, useServiceAlerts } from '@/hooks/usePlatform';
import * as PA from '@/lib/api/platform';

// AD13: the health of the services the platform depends on, and the alerts raised when one fails.

const STATE_TEXT: Record<string, string> = { ok: 'Working', degraded: 'Having problems', down: 'Not working', not_configured: 'Not set up', off: 'Switched off' };

export default function MonitoringPage() {
  const { data, isLoading, error, refetch, isFetching } = useMonitoring();
  const [showResolved, setShowResolved] = useState(false);
  const resolved = useServiceAlerts(showResolved ? 'resolved' : undefined);
  const check = usePlatformMutation(() => PA.runChecks());

  return (
    <div className="space-y-6">
      <PageHeader
        title="Service health"
        description="Checks on the database, the AI service, email sending, clinical content and background jobs. When a check fails, admins get an email and an alert stays open here until it recovers."
        actions={
          <>
            <Button variant="outline" onClick={() => refetch()} disabled={isFetching}><RefreshCcw className={isFetching ? 'animate-spin' : ''} /> Refresh</Button>
            <Button disabled={check.isPending} onClick={async () => {
              const r = await run(check.mutateAsync(undefined), 'Checks finished');
              if (r) await refetch();
            }}>Run checks now</Button>
          </>
        }
      />
      {isLoading ? <Loading rows={4} /> : error || !data ? <Notice tone="error">{errorText(error, 'Service health could not be loaded.')}</Notice> : (
        <>
          <Notice tone={data.overall === 'ok' ? 'success' : data.overall === 'down' ? 'error' : 'warning'}>
            {data.overall === 'ok' ? 'Everything is working.' : data.overall === 'down' ? 'Something is not working. See below.' : 'Some services are having problems.'}{' '}
            Checked {when(data.checkedAt)}. {data.alertWorker.intervalSeconds > 0 ? `Checks run every ${Math.round(data.alertWorker.intervalSeconds / 60) || 1} min.` : 'Automatic checks are switched off on this server.'}
          </Notice>
          <Section flush title="Checks">
            <DataTable>
              <thead><tr><th>Service</th><th>State</th><th>Detail</th><th className="text-right">Response</th></tr></thead>
              <tbody>
                {data.checks.map((c) => (
                  <tr key={c.key}>
                    <td className="font-medium text-slate-900">{c.label}</td>
                    <td><StatusBadge value={c.state} /><span className="sr-only">{STATE_TEXT[c.state]}</span></td>
                    <td className="text-sm">
                      {c.detail}
                      {c.key === 'notifications' ? (
                        <Link href="/admin/notifications" className="ml-2 whitespace-nowrap font-medium text-brand-700 hover:underline">See messages</Link>
                      ) : null}
                    </td>
                    <td className="text-right tabular-nums text-xs">{c.latencyMs !== undefined ? `${c.latencyMs} ms` : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </DataTable>
          </Section>
          <Section flush title="Open alerts" description="An alert closes by itself when the check passes again.">
            {!data.firing.length ? <Empty icon={Activity}>No open alerts.</Empty> : (
              <DataTable>
                <thead><tr><th>Since</th><th>Problem</th><th className="text-right">Admins emailed</th></tr></thead>
                <tbody>
                  {data.firing.map((a) => (
                    <tr key={a.alertId}>
                      <td className="whitespace-nowrap text-xs">{when(a.startedAt)}</td>
                      <td>{a.detail ?? a.checkKey}</td>
                      <td className="text-right tabular-nums">{a.notifiedCount}</td>
                    </tr>
                  ))}
                </tbody>
              </DataTable>
            )}
          </Section>
          <Section flush title="Past alerts" action={<Button size="sm" variant="outline" onClick={() => setShowResolved((v) => !v)}>{showResolved ? 'Hide' : 'Show'}</Button>}>
            {!showResolved ? null : resolved.isLoading ? <div className="p-5"><Loading rows={2} /></div> : !resolved.data?.length ? <Empty>No past alerts.</Empty> : (
              <DataTable>
                <thead><tr><th>Started</th><th>Recovered</th><th>Problem</th></tr></thead>
                <tbody>
                  {resolved.data.map((a) => (
                    <tr key={a.alertId}>
                      <td className="whitespace-nowrap text-xs">{when(a.startedAt)}</td>
                      <td className="whitespace-nowrap text-xs">{when(a.resolvedAt)}</td>
                      <td>{a.detail ?? a.checkKey}</td>
                    </tr>
                  ))}
                </tbody>
              </DataTable>
            )}
          </Section>
        </>
      )}
    </div>
  );
}
