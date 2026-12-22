'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { DataTable, Empty, Loading, Notice, PageHeader, Section, StatCard, StatusBadge, errorText } from '@/components/dashboard/common';
import { FIELD, run, when, words } from '@/components/platform/shared';
import { IncidentForm } from '@/components/platform/IncidentForm';
import { useIncidentCounts, useIncidents, usePlatformMutation } from '@/hooks/usePlatform';
import * as PA from '@/lib/api/platform';
import { INCIDENT_SEVERITIES, type IncidentInput } from '@/types/platform';

// AD11: the safety incident register. The list leaves out descriptions and patients; open an incident to read them.

const STATUSES = [
  { key: 'open', label: 'All open' },
  { key: 'reported', label: 'New (no owner yet)' },
  { key: 'investigating', label: 'Investigating' },
  { key: 'actions_pending', label: 'Waiting on actions' },
  { key: 'resolved', label: 'Resolved' },
  { key: 'closed', label: 'Closed' },
];

export default function IncidentsPage() {
  const [status, setStatus] = useState('open');
  const [severity, setSeverity] = useState('');
  const [mine, setMine] = useState(false);
  const [reporting, setReporting] = useState(false);
  const list = useIncidents({ status, severity: severity || undefined, mine });
  const counts = useIncidentCounts();
  const report = usePlatformMutation((input: IncidentInput) => PA.reportIncidentAsAdmin(input));
  const open = counts.data?.open ?? {};

  return (
    <div className="space-y-6">
      <PageHeader
        title="Safety incidents"
        description="Reports of harm or near misses, from clinicians, facility staff and admins. Each one gets an owner, an investigation, and a recorded root cause and resolution."
        actions={!reporting ? <Button onClick={() => setReporting(true)}>Report an incident</Button> : undefined}
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="New, without an owner" value={counts.data?.untriaged ?? '—'} tone="amber" icon={ShieldAlert} />
        <StatCard label="Open: critical or major" value={(open.critical ?? 0) + (open.major ?? 0)} tone="red" />
        <StatCard label="Open: moderate or low" value={(open.moderate ?? 0) + (open.low ?? 0)} />
      </div>
      {reporting ? (
        <Section title="Report an incident">
          <IncidentForm onCancel={() => setReporting(false)} onSubmit={async (input) => {
            const r = await run(report.mutateAsync(input), 'Incident recorded');
            if (r) setReporting(false);
            return r;
          }} />
        </Section>
      ) : null}
      <Section flush title="Register" action={
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <select className={`${FIELD} w-auto`} value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status">
            {STATUSES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
          </select>
          <select className={`${FIELD} w-auto`} value={severity} onChange={(e) => setSeverity(e.target.value)} aria-label="Severity">
            <option value="">Any severity</option>
            {INCIDENT_SEVERITIES.map((s) => <option key={s} value={s} className="capitalize">{s}</option>)}
          </select>
          <label className="flex items-center gap-1.5"><input type="checkbox" checked={mine} onChange={(e) => setMine(e.target.checked)} /> Mine</label>
        </div>
      }>
        {list.isLoading ? <div className="p-5"><Loading /></div> : list.error ? <div className="p-5"><Notice tone="error">{errorText(list.error)}</Notice></div> : !list.data?.length ? (
          <Empty icon={ShieldAlert}>No incidents here.</Empty>
        ) : (
          <DataTable>
            <thead><tr><th>#</th><th>Incident</th><th>Severity</th><th>Status</th><th>Owner</th><th>Reported</th><th><span className="sr-only">Open</span></th></tr></thead>
            <tbody>
              {list.data.map((i) => (
                <tr key={i.incidentId}>
                  <td className="tabular-nums">{i.number}</td>
                  <td className="font-medium text-slate-900">{i.title}<div className="text-xs capitalize text-muted-foreground">{words(i.category)}{i.hasPatient ? ' · patient involved' : ''}</div></td>
                  <td><StatusBadge value={i.severity} /></td>
                  <td><StatusBadge value={i.status} /></td>
                  <td>{i.owner?.name ?? <span className="text-muted-foreground">Nobody</span>}</td>
                  <td className="whitespace-nowrap text-xs">{when(i.createdAt)}<div className="text-muted-foreground">{i.reportedBy?.name ?? ''}</div></td>
                  <td className="text-right"><Button asChild size="sm" variant="outline"><Link href={`/admin/incidents/${i.incidentId}`}>Open</Link></Button></td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        )}
      </Section>
    </div>
  );
}
