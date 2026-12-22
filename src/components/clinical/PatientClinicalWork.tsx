'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Notice, Section } from '@/components/dashboard/common';
import { useClinicalMutation, useMyProfessional } from '@/hooks/useClinical';
import { createCase } from '@/lib/api/clinical';
import { URGENCIES, type Urgency } from '@/types/clinical';
import AssessmentsSection from './AssessmentsSection';
import PrescriptionsSection from './PrescriptionsSection';
import ReferralsSection from './ReferralsSection';
import { field, runWith } from './shared';

// Section 8 on a doctor's patient record: open a case, and the patient's assessments,
// prescriptions and referrals. Writing needs a verified registration; the server checks it.

export default function PatientClinicalWork({ patientUserId }: { patientUserId: string }) {
  const { data: me } = useMyProfessional();
  const verified = Boolean(me?.verified);
  return (
    <>
      {me && !verified ? <Notice tone="warning">Clinical records are read-only until your registration is verified.</Notice> : null}
      {verified ? <OpenCase patientUserId={patientUserId} /> : null}
      <AssessmentsSection patientUserId={patientUserId} canWrite={verified} />
      <PrescriptionsSection patientUserId={patientUserId} canWrite={verified} />
      <ReferralsSection patientUserId={patientUserId} canWrite={verified} />
    </>
  );
}

function OpenCase({ patientUserId }: { patientUserId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [urgency, setUrgency] = useState<Urgency>('routine');
  const create = useClinicalMutation(() => createCase({ patientUserId, title: title.trim(), urgency }));
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return toast.error('Give the case a title');
    await runWith(create.mutateAsync(undefined), 'Case opened', (c) => router.push(`/clinical/cases/${c.caseId}`));
  };
  return (
    <Section title="Case" description="A case keeps the work about one problem together: tasks, assessments, prescriptions, referrals.">
      {open ? (
        <form onSubmit={submit} className="flex flex-wrap items-end gap-2 text-sm">
          <label className="min-w-64 flex-1 space-y-1">
            <span className="font-medium text-slate-700">Title</span>
            <input className={field} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={300} placeholder="e.g. Follow-up of high blood pressure" />
          </label>
          <label className="space-y-1">
            <span className="font-medium text-slate-700">Urgency</span>
            <select className={field} value={urgency} onChange={(e) => setUrgency(e.target.value as Urgency)}>
              {URGENCIES.map((u) => <option key={u} value={u}>{u}</option>)}
            </select>
          </label>
          <Button type="submit" size="sm" disabled={create.isPending}>Open case</Button>
          <Button type="button" size="sm" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
        </form>
      ) : (
        <Button size="sm" onClick={() => setOpen(true)}>Open a case for this patient</Button>
      )}
    </Section>
  );
}
