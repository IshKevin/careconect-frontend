'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Plus } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/Button';
import { Empty, Loading, Notice, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { useClinicalMutation, usePatientReferrals, useSpecialties } from '@/hooks/useClinical';
import { createReferral } from '@/lib/api/clinical';
import { getMyMemberships } from '@/lib/api/facilities';
import { URGENCIES, type Referral, type ReferralInput, type Urgency } from '@/types/clinical';
import { ClinicianSelect, field, runWith, when } from './shared';

// CL14: refer the patient to a named doctor, a facility, or any doctor of a specialty.

export const referralTarget = (r: Pick<Referral, 'to'>) =>
  [r.to.name, r.to.facility, r.to.specialty].filter(Boolean).join(' · ') || '—';

export default function ReferralsSection({ patientUserId, caseId, canWrite }: { patientUserId: string; caseId?: string; canWrite: boolean }) {
  const { data, isLoading, error } = usePatientReferrals(patientUserId);
  const [adding, setAdding] = useState(false);
  return (
    <Section
      title="Referrals"
      action={canWrite && !adding ? <Button size="sm" onClick={() => setAdding(true)}><Plus className="size-4" /> Refer</Button> : null}
    >
      <div className="space-y-4">
        {adding ? <ReferralForm patientUserId={patientUserId} caseId={caseId} onDone={() => setAdding(false)} /> : null}
        {error ? <Notice tone="error">{errorText(error)}</Notice> : null}
        {isLoading ? (
          <Loading rows={2} />
        ) : !data?.length ? (
          <Empty>No referrals.</Empty>
        ) : (
          <ul className="divide-y divide-border text-sm">
            {data.map((r) => (
              <li key={r.referralId} className="space-y-1 py-3 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge value={r.status} />
                  <StatusBadge value={r.urgency} />
                  <span className="font-medium text-slate-900">To {referralTarget(r)}</span>
                  <span className="text-xs text-muted-foreground">from {r.from.name ?? '—'} · {when(r.createdAt)}</span>
                </div>
                <p className="whitespace-pre-wrap text-slate-700">{r.reason}</p>
                {r.responseNote ? <p className="text-xs text-muted-foreground">{r.respondedBy?.name ?? 'Response'}: {r.responseNote}</p> : null}
              </li>
            ))}
          </ul>
        )}
      </div>
    </Section>
  );
}

type Target = 'doctor' | 'facility' | 'specialty';

function ReferralForm({ patientUserId, caseId, onDone }: { patientUserId: string; caseId?: string; onDone: () => void }) {
  const [target, setTarget] = useState<Target>('specialty');
  const [toUserId, setToUserId] = useState('');
  const [toFacilityId, setToFacilityId] = useState('');
  const [toSpecialty, setToSpecialty] = useState('');
  const [reason, setReason] = useState('');
  const [urgency, setUrgency] = useState<Urgency>('routine');
  const { data: specialties } = useSpecialties(target !== 'doctor');
  // There is no facility directory for clinicians yet: offer the facilities the doctor belongs to.
  const { data: memberships } = useQuery({ queryKey: ['facilities', 'memberships', 'mine'], queryFn: getMyMemberships, enabled: target === 'facility' });
  const facilities = (memberships ?? []).filter((m) => m.givesAccess);
  const create = useClinicalMutation((input: ReferralInput) => createReferral(patientUserId, input));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) return toast.error('Write the reason for the referral');
    const input: ReferralInput = { reason: reason.trim(), urgency, caseId };
    if (target === 'doctor') {
      if (!toUserId) return toast.error('Choose a doctor');
      input.toUserId = toUserId;
    } else if (target === 'facility') {
      if (!toFacilityId) return toast.error('Choose a facility');
      input.toFacilityId = toFacilityId;
      if (toSpecialty) input.toSpecialty = toSpecialty;
    } else {
      if (!toSpecialty) return toast.error('Choose a specialty');
      input.toSpecialty = toSpecialty;
    }
    await runWith(create.mutateAsync(input), 'Referral sent', onDone);
  };

  return (
    <form onSubmit={submit} className="space-y-3 rounded-lg border border-border bg-slate-50/60 p-4 text-sm">
      <div className="flex flex-wrap gap-4" role="radiogroup" aria-label="Refer to">
        {(['specialty', 'doctor', 'facility'] as Target[]).map((t) => (
          <label key={t} className="inline-flex items-center gap-2">
            <input type="radio" name="target" checked={target === t} onChange={() => setTarget(t)} />
            {t === 'doctor' ? 'A named doctor' : t === 'facility' ? 'A facility' : 'Any doctor of a specialty'}
          </label>
        ))}
      </div>
      {target === 'doctor' ? <ClinicianSelect profession="doctor" label="Doctor" value={toUserId} onChange={setToUserId} /> : null}
      {target === 'facility' ? (
        <label className="block space-y-1">
          <span className="font-medium text-slate-700">Facility</span>
          <select className={field} value={toFacilityId} onChange={(e) => setToFacilityId(e.target.value)}>
            <option value="">{facilities.length ? 'Choose…' : 'You are not a member of any facility'}</option>
            {facilities.map((f) => <option key={f.facilityId} value={f.facilityId}>{f.facilityName}</option>)}
          </select>
          <span className="text-xs text-muted-foreground">Only facilities you belong to are listed.</span>
        </label>
      ) : null}
      {target !== 'doctor' ? (
        <label className="block space-y-1">
          <span className="font-medium text-slate-700">Specialty{target === 'facility' ? ' (optional)' : ''}</span>
          <select className={field} value={toSpecialty} onChange={(e) => setToSpecialty(e.target.value)}>
            <option value="">{target === 'facility' ? 'Any' : 'Choose…'}</option>
            {(specialties ?? []).map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
      ) : null}
      <label className="block space-y-1">
        <span className="font-medium text-slate-700">Urgency</span>
        <select className={field} value={urgency} onChange={(e) => setUrgency(e.target.value as Urgency)}>
          {URGENCIES.map((u) => <option key={u} value={u}>{u}</option>)}
        </select>
      </label>
      <label className="block space-y-1">
        <span className="font-medium text-slate-700">Reason and what you are asking for</span>
        <textarea className={`${field} min-h-20`} value={reason} onChange={(e) => setReason(e.target.value)} maxLength={5000} />
      </label>
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={create.isPending}>Send referral</Button>
        <Button type="button" size="sm" variant="ghost" onClick={onDone}>Cancel</Button>
      </div>
    </form>
  );
}
