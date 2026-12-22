'use client';

import { useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { DataTable, Empty, Loading, Notice, PageHeader, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { run, when, words } from '@/components/platform/shared';
import { IncidentForm } from '@/components/platform/IncidentForm';
import { useMyIncidents, usePlatformMutation } from '@/hooks/usePlatform';
import * as PA from '@/lib/api/platform';
import type { IncidentInput } from '@/types/platform';

// AD11: clinicians and facility staff report safety incidents and follow their progress.

const STATUS_TEXT: Record<string, string> = {
  reported: 'Received',
  investigating: 'Being investigated',
  actions_pending: 'Actions under way',
  resolved: 'Resolved',
  closed: 'Closed',
};

export default function ReportIncidentPage() {
  const mine = useMyIncidents();
  const [reporting, setReporting] = useState(false);
  const report = usePlatformMutation((input: IncidentInput) => PA.reportIncident(input));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Safety incidents"
        description="Report anything that harmed a patient or nearly did: a wrong dose, a missed alert, a wrong result, an AI suggestion that was unsafe. The platform safety team investigates every report."
        actions={!reporting ? <Button onClick={() => setReporting(true)}>Report a safety incident</Button> : undefined}
      />
      <Notice>If a patient needs help now, look after them first and use the emergency number. Report the incident afterwards.</Notice>
      {reporting ? (
        <Section title="Report a safety incident">
          <IncidentForm onCancel={() => setReporting(false)} onSubmit={async (input) => {
            const r = await run(report.mutateAsync(input), 'Thank you. The safety team has your report.');
            if (r) setReporting(false);
            return r;
          }} />
        </Section>
      ) : null}
      <Section flush title="My reports">
        {mine.isLoading ? <div className="p-5"><Loading /></div> : mine.error ? <div className="p-5"><Notice tone="error">{errorText(mine.error)}</Notice></div> : !mine.data?.length ? (
          <Empty icon={ShieldAlert}>You have not reported any incidents.</Empty>
        ) : (
          <DataTable>
            <thead><tr><th>#</th><th>Incident</th><th>Severity</th><th>Progress</th><th>Reported</th></tr></thead>
            <tbody>
              {mine.data.map((i) => (
                <tr key={i.incidentId}>
                  <td className="tabular-nums">{i.number}</td>
                  <td className="font-medium text-slate-900">{i.title}<div className="text-xs capitalize text-muted-foreground">{words(i.category)}</div></td>
                  <td><StatusBadge value={i.severity} /></td>
                  <td>{STATUS_TEXT[i.status] ?? words(i.status)}{i.resolvedAt ? <div className="text-xs text-muted-foreground">{when(i.resolvedAt)}</div> : null}</td>
                  <td className="whitespace-nowrap text-xs">{when(i.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        )}
      </Section>
    </div>
  );
}
