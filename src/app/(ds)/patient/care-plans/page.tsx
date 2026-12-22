'use client';

import { useState } from 'react';
import { ClipboardCheck, History } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Empty, Loading, Notice, PageHeader, Section, StatusBadge, errorText, formatDate } from '@/components/dashboard/common';
import { useCarePlanVersions, useCarePlans } from '@/hooks/usePatientHealth';
import type { CarePlan } from '@/types/patient-health';

// PB08: what is shown is the current version your doctor approved, with its version number,
// who approved it and when. Earlier versions are kept and can be opened.

const doctorName = (p: CarePlan) => (p.doctorFirstName ? `Dr. ${p.doctorFirstName} ${p.doctorLastName ?? ''}`.trim() : 'Your doctor');

function Versions({ planId }: { planId: string }) {
  const { data, isLoading } = useCarePlanVersions(planId);
  if (isLoading) return <Loading rows={2} />;
  return (
    <ol className="space-y-3 border-l-2 border-slate-200 pl-4">
      {data?.map((v) => (
        <li key={v.version} className="text-sm">
          <p className="font-medium text-slate-900">Version {v.version} · {formatDate(v.approvedAt)}</p>
          {v.changeNote ? <p className="text-muted-foreground">Change: {v.changeNote}</p> : null}
          <p className="mt-1 whitespace-pre-line text-slate-700">{v.instructions}</p>
        </li>
      ))}
    </ol>
  );
}

export default function CarePlansPage() {
  const { data: plans, isLoading, error } = useCarePlans();
  const [open, setOpen] = useState<string | null>(null);
  const active = plans?.filter((p) => p.status === 'active') ?? [];
  const closed = plans?.filter((p) => p.status !== 'active') ?? [];

  const render = (p: CarePlan) => (
    <Section
      key={p.planId}
      title={p.title}
      description={`${doctorName(p)}${p.doctorSpecialty ? ` · ${p.doctorSpecialty}` : ''} · version ${p.version}, approved ${formatDate(p.approvedAt)}`}
      action={<StatusBadge value={p.status} />}
    >
      <div className="space-y-4 text-sm">
        {p.goals.length ? (
          <div>
            <h4 className="font-medium text-slate-900">Goals</h4>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-slate-700">{p.goals.map((g) => <li key={g}>{g}</li>)}</ul>
          </div>
        ) : null}
        <div>
          <h4 className="font-medium text-slate-900">Instructions</h4>
          <p className="mt-1 whitespace-pre-line text-slate-700">{p.instructions}</p>
        </div>
        {p.reviewDate ? <p className="text-muted-foreground">Next review: {formatDate(p.reviewDate)}</p> : null}
        {p.version > 1 ? (
          <div>
            <Button size="sm" variant="outline" onClick={() => setOpen(open === p.planId ? null : p.planId)}>
              <History className="size-4" /> {open === p.planId ? 'Hide earlier versions' : 'Show all versions'}
            </Button>
            {open === p.planId ? <div className="mt-3"><Versions planId={p.planId} /></div> : null}
          </div>
        ) : null}
      </div>
    </Section>
  );

  return (
    <div className="space-y-6">
      <PageHeader title="Care plans" description="Goals and instructions from your doctor. Ask your doctor if anything is unclear." />
      {error ? <Notice tone="error">{errorText(error)}</Notice> : null}
      {isLoading ? (
        <Loading rows={3} />
      ) : !plans?.length ? (
        <Section title="No care plans"><Empty icon={ClipboardCheck}>Your doctor has not written a care plan for you yet.</Empty></Section>
      ) : (
        <>
          {active.map(render)}
          {closed.length ? <h3 className="pt-2 text-sm font-semibold text-slate-500">Finished plans</h3> : null}
          {closed.map(render)}
        </>
      )}
    </div>
  );
}
