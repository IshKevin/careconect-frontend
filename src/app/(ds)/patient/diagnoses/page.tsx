'use client';

import { Stethoscope } from 'lucide-react';
import { Empty, Loading, Notice, PageHeader, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { when } from '@/components/clinical/shared';
import { useMyAssessments } from '@/hooks/useClinical';

// CL10/CL11: what doctors concluded and planned, latest version only. A provisional diagnosis is a
// working idea the doctor may still change; it is marked clearly.

export default function MyDiagnosesPage() {
  const { data, isLoading, error } = useMyAssessments();
  return (
    <div className="space-y-6">
      <PageHeader title="Diagnoses and plans" description="Written by your doctors. Ask your doctor if anything is unclear." />
      {error ? <Notice tone="error">{errorText(error)}</Notice> : null}
      <Section title="From your doctors">
        {isLoading ? (
          <Loading rows={2} />
        ) : !data?.length ? (
          <Empty icon={Stethoscope}>Nothing recorded yet.</Empty>
        ) : (
          <ul className="divide-y divide-border text-sm">
            {data.map((a) => (
              <li key={a.assessmentId} className="space-y-2 py-3 first:pt-0 last:pb-0">
                <p className="text-xs text-muted-foreground">
                  {a.doctor ?? 'Your doctor'} · {when(a.createdAt)}{a.amended ? ' · updated by the doctor' : ''}
                </p>
                {a.diagnoses.length ? (
                  <ul className="space-y-1">
                    {a.diagnoses.map((d, i) => (
                      <li key={i} className="flex flex-wrap items-center gap-2">
                        <span className="font-medium text-slate-900">{d.label}</span>
                        <StatusBadge value={d.certainty} />
                        {d.certainty === 'provisional' ? <span className="text-xs text-amber-800">Not confirmed yet: your doctor may change it.</span> : null}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-muted-foreground">No diagnosis recorded.</p>
                )}
                {a.plan ? <p className="whitespace-pre-wrap text-slate-700"><span className="font-medium">Plan: </span>{a.plan}</p> : null}
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
}
