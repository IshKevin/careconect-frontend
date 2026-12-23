'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Plus } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/Button';
import { Empty, ErrorState, Loading, Section, StatusBadge } from '@/components/dashboard/common';
import { useClinicalMutation, usePatientReferrals, useSpecialties } from '@/hooks/useClinical';
import { createReferral } from '@/lib/api/clinical';
import { getMyMemberships } from '@/lib/api/facilities';
import { URGENCIES, type Referral, type ReferralInput, type Urgency } from '@/types/clinical';
import { ClinicianSelect, field, runWith, when } from './shared';
import { useT } from '@/i18n/I18nProvider';
import common from '@/i18n/messages/common';
import statusText from '@/i18n/messages/status';
import text from '@/i18n/messages/careRecords';

// CL14: refer the patient to a named doctor, a facility, or any doctor of a specialty.

export const referralTarget = (r: Pick<Referral, 'to'>) =>
  [r.to.name, r.to.facility, r.to.specialty].filter(Boolean).join(' · ') || '—';

export default function ReferralsSection({ patientUserId, caseId, canWrite }: { patientUserId: string; caseId?: string; canWrite: boolean }) {
  const t = useT(text);
  const { data, isLoading, error, refetch } = usePatientReferrals(patientUserId);
  const [adding, setAdding] = useState(false);
  return (
    <Section
      title={t('refTitle')}
      action={canWrite && !adding ? <Button className="h-11" onClick={() => setAdding(true)}><Plus className="size-4" aria-hidden /> {t('refer')}</Button> : null}
    >
      <div className="space-y-4">
        {adding ? <ReferralForm patientUserId={patientUserId} caseId={caseId} onDone={() => setAdding(false)} /> : null}
        {isLoading ? (
          <Loading rows={2} />
        ) : error ? (
          <ErrorState error={error} onRetry={() => refetch()} />
        ) : !data?.length ? (
          <Empty>{t('refNone')}</Empty>
        ) : (
          <ul className="divide-y divide-border text-sm">
            {data.map((r) => (
              <li key={r.referralId} className="space-y-1 py-3 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge value={r.status} />
                  <StatusBadge value={r.urgency} />
                  <span className="font-medium text-slate-900">{t('refTo', { target: referralTarget(r) })}</span>
                  <span className="text-xs text-muted-foreground">{t('refFrom', { name: r.from.name ?? '—', date: when(r.createdAt) })}</span>
                </div>
                <p className="whitespace-pre-wrap text-slate-700">{r.reason}</p>
                {r.responseNote ? <p className="text-xs text-muted-foreground">{r.respondedBy?.name ?? t('refResponse')}: {r.responseNote}</p> : null}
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
  const t = useT(text);
  const tc = useT(common);
  const ts = useT(statusText);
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
    if (!reason.trim()) return toast.error(t('refErrReason'));
    const input: ReferralInput = { reason: reason.trim(), urgency, caseId };
    if (target === 'doctor') {
      if (!toUserId) return toast.error(t('refErrDoctor'));
      input.toUserId = toUserId;
    } else if (target === 'facility') {
      if (!toFacilityId) return toast.error(t('refErrFacility'));
      input.toFacilityId = toFacilityId;
      if (toSpecialty) input.toSpecialty = toSpecialty;
    } else {
      if (!toSpecialty) return toast.error(t('refErrSpecialty'));
      input.toSpecialty = toSpecialty;
    }
    await runWith(create.mutateAsync(input), t('refSent'), onDone);
  };

  return (
    <form onSubmit={submit} className="space-y-3 rounded-lg border border-border bg-slate-50/60 p-4 text-sm">
      <div className="flex flex-wrap gap-x-4" role="radiogroup" aria-label={t('refReferTo')}>
        {(['specialty', 'doctor', 'facility'] as Target[]).map((option) => (
          <label key={option} className="inline-flex min-h-11 items-center gap-2">
            <input type="radio" name="target" className="size-4" checked={target === option} onChange={() => setTarget(option)} />
            {option === 'doctor' ? t('refTargetDoctor') : option === 'facility' ? t('refTargetFacility') : t('refTargetSpecialty')}
          </label>
        ))}
      </div>
      {target === 'doctor' ? <ClinicianSelect profession="doctor" label={tc('doctor')} value={toUserId} onChange={setToUserId} /> : null}
      {target === 'facility' ? (
        <label className="block space-y-1">
          <span className="font-medium text-slate-700">{t('refFacility')}</span>
          <select className={field} value={toFacilityId} onChange={(e) => setToFacilityId(e.target.value)}>
            <option value="">{facilities.length ? t('refChoose') : t('refNotMember')}</option>
            {facilities.map((f) => <option key={f.facilityId} value={f.facilityId}>{f.facilityName}</option>)}
          </select>
          <span className="text-xs text-muted-foreground">{t('refOnlyYours')}</span>
        </label>
      ) : null}
      {target !== 'doctor' ? (
        <label className="block space-y-1">
          <span className="font-medium text-slate-700">{target === 'facility' ? t('refSpecialtyOptional') : t('refSpecialty')}</span>
          <select className={field} value={toSpecialty} onChange={(e) => setToSpecialty(e.target.value)}>
            <option value="">{target === 'facility' ? t('refAnySpecialty') : t('refChoose')}</option>
            {(specialties ?? []).map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
      ) : null}
      <label className="block space-y-1">
        <span className="font-medium text-slate-700">{t('refUrgency')}</span>
        <select className={field} value={urgency} onChange={(e) => setUrgency(e.target.value as Urgency)}>
          {URGENCIES.map((u) => <option key={u} value={u}>{u in statusText.en ? ts(u as keyof typeof statusText.en) : u}</option>)}
        </select>
      </label>
      <label className="block space-y-1">
        <span className="font-medium text-slate-700">{t('refReasonLabel')}</span>
        <textarea className={`${field} min-h-20`} value={reason} onChange={(e) => setReason(e.target.value)} maxLength={5000} />
      </label>
      <div className="flex gap-2">
        <Button type="submit" className="h-11" disabled={create.isPending}>{t('refSend')}</Button>
        <Button type="button" className="h-11" variant="ghost" onClick={onDone}>{tc('cancel')}</Button>
      </div>
    </form>
  );
}
