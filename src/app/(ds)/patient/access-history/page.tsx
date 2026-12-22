'use client';

import { Eye } from 'lucide-react';
import { DataTable, Empty, Loading, Notice, PageHeader, Section, errorText } from '@/components/dashboard/common';
import { useAccessHistory } from '@/hooks/usePatientHealth';

// PA07: every time someone other than you opened or changed your health record, including
// attempts that were refused.

export default function AccessHistoryPage() {
  const { data, isLoading, error } = useAccessHistory();

  return (
    <div className="space-y-6">
      <PageHeader title="Who viewed my record" description="Each time a doctor, sponsor or administrator opened or changed your health record. Your own views are not listed." />
      <Notice tone="info">If you see access you do not expect, change your sponsor permissions or contact support.</Notice>
      {error ? <Notice tone="error">{errorText(error)}</Notice> : null}
      <Section title="Access log" description="Most recent first, up to 100 entries." flush>
        {isLoading ? (
          <div className="p-5"><Loading rows={4} /></div>
        ) : !data?.length ? (
          <Empty icon={Eye}>Nobody else has opened your record yet.</Empty>
        ) : (
          <DataTable>
            <thead>
              <tr><th>When</th><th>Who</th><th>What</th><th>Result</th></tr>
            </thead>
            <tbody>
              {data.map((e) => (
                <tr key={e.id}>
                  <td className="whitespace-nowrap">{new Date(e.at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}</td>
                  <td>
                    <span className="font-medium text-slate-900">{e.who}</span>
                    <span className="block text-xs capitalize text-muted-foreground">{e.role.replace('_', ' ')}</span>
                  </td>
                  <td>{e.what}</td>
                  <td className={e.outcome === 'refused' ? 'font-medium text-rose-700' : e.outcome === 'allowed' ? 'text-emerald-700' : 'text-amber-700'}>
                    {e.outcome === 'allowed' ? 'Allowed' : e.outcome === 'refused' ? 'Refused' : 'In progress'}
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
