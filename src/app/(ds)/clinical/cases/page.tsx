'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { Stethoscope } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { DataTable, Empty, Loading, Notice, PageHeader, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { useRole, when, words } from '@/components/clinical/shared';
import { useCases, useClinicalMutation } from '@/hooks/useClinical';
import { claimCase } from '@/lib/api/clinical';
import type { CaseListItem, CaseScope } from '@/types/clinical';

// CL05/CL06: my cases, the shared queue (doctors), and every case (admins). The queue shows only
// age band and sex until a doctor takes the case. Two doctors claiming at once: one gets it, the
// other sees who did.

export default function CasesPage() {
  return (
    <Suspense fallback={<Loading rows={4} />}>
      <Cases />
    </Suspense>
  );
}

function Cases() {
  const { isDoctor, isAdmin } = useRole();
  const params = useSearchParams();
  const router = useRouter();
  const tabs: { scope: CaseScope; label: string }[] = [
    ...(isAdmin ? [] : [{ scope: 'mine' as const, label: 'My cases' }]),
    ...(isDoctor ? [{ scope: 'unassigned' as const, label: 'Queue' }] : []),
    ...(isAdmin ? [{ scope: 'all' as const, label: 'All cases' }] : []),
  ];
  const requested = params.get('scope') as CaseScope | null;
  const scope: CaseScope = tabs.some((t) => t.scope === requested) ? requested! : tabs[0]?.scope ?? 'mine';
  const [includeClosed, setIncludeClosed] = useState(false);
  const { data, isLoading, error } = useCases(scope, includeClosed, tabs.length > 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Cases"
        description={isDoctor ? 'Open a new case from a patient’s record. Intakes and accepted referrals open cases by themselves.' : undefined}
      />
      <div className="flex flex-wrap items-center gap-2" role="tablist">
        {tabs.map((t) => (
          <Button key={t.scope} role="tab" aria-selected={scope === t.scope} size="sm" variant={scope === t.scope ? 'default' : 'outline'} onClick={() => router.replace(`/clinical/cases?scope=${t.scope}`)}>
            {t.label}
          </Button>
        ))}
        {scope !== 'unassigned' ? (
          <label className="ml-auto inline-flex items-center gap-2 text-sm text-muted-foreground">
            <input type="checkbox" checked={includeClosed} onChange={(e) => setIncludeClosed(e.target.checked)} /> Show closed
          </label>
        ) : null}
      </div>
      {error ? <Notice tone="error">{errorText(error)}</Notice> : null}
      <Section title={tabs.find((t) => t.scope === scope)?.label ?? 'Cases'} flush>
        {isLoading ? (
          <div className="p-5"><Loading rows={3} /></div>
        ) : !data?.length ? (
          <Empty icon={Stethoscope}>{scope === 'unassigned' ? 'The queue is empty.' : 'No cases.'}</Empty>
        ) : (
          <DataTable>
            <thead>
              <tr>
                <th>Patient</th>
                <th>Case</th>
                <th>Urgency</th>
                <th>Status</th>
                {scope === 'all' ? <th>Held by</th> : null}
                <th>Opened</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {data.map((c) => <CaseRow key={c.caseId} c={c} scope={scope} />)}
            </tbody>
          </DataTable>
        )}
      </Section>
    </div>
  );
}

function CaseRow({ c, scope }: { c: CaseListItem; scope: CaseScope }) {
  const router = useRouter();
  const claim = useClinicalMutation(() => claimCase(c.caseId));
  const take = async () => {
    try {
      await claim.mutateAsync(undefined);
      toast.success('The case is yours');
      router.push(`/clinical/cases/${c.caseId}`);
    } catch (err) {
      // 409: someone else took it first; the message names them.
      toast.error(errorText(err));
    }
  };
  return (
    <tr>
      <td className="whitespace-nowrap">
        {c.patient.name ? <span className="font-medium text-slate-900">{c.patient.name}</span> : <span className="text-muted-foreground">Not shown until taken</span>}
        <span className="block text-xs capitalize text-muted-foreground">{[c.patient.ageBand, c.patient.sex].filter(Boolean).join(' · ') || '—'}</span>
      </td>
      <td>
        <span className="font-medium">{c.title}</span>
        <span className="block text-xs capitalize text-muted-foreground">from {words(c.source)}{c.escalated ? ' · escalated' : ''}</span>
      </td>
      <td><StatusBadge value={c.urgency} /></td>
      <td><StatusBadge value={c.status} /></td>
      {scope === 'all' ? <td className="whitespace-nowrap">{c.assignedTo?.name ?? '—'}</td> : null}
      <td className="whitespace-nowrap text-xs text-muted-foreground">{when(c.createdAt)}</td>
      <td className="text-right">
        {scope === 'unassigned' ? (
          <Button size="sm" onClick={take} disabled={claim.isPending}>Take case</Button>
        ) : (
          <Button asChild size="sm" variant="outline"><Link href={`/clinical/cases/${c.caseId}`}>Open</Link></Button>
        )}
      </td>
    </tr>
  );
}
