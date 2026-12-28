'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { BadgeCheck, IdCard, Phone, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ErrorState, Loading, Notice, PageHeader, Section, errorText, formatDate } from '@/components/dashboard/common';
import { ID_TYPE_KEY, SEX_KEY } from '@/components/identity/IdentityFields';
import { ID_TYPES } from '@/lib/billing';
import { myIdentity, updateMyIdDocument } from '@/lib/api/identity';
import type { IdentityDocumentType } from '@/contracts/generated/access/access.v1';
import { useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/identity';

// REG-1 / owner decision 2: the patient can see and edit their own identification. The full ID number is
// never shown again (only its last 4 characters); a number already on another account is refused (409).

const fieldClass =
  'h-11 w-full rounded-xl border border-input bg-card px-3.5 text-sm text-foreground shadow-xs outline-none transition focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/20';

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border py-3 last:border-0">
    <dt className="text-sm text-muted-foreground">{label}</dt>
    <dd className="text-sm font-medium text-foreground">{children}</dd>
  </div>
);

export default function MyIdentificationPage() {
  const t = useT(text);
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ['patient', 'identity'], queryFn: myIdentity });
  const [editing, setEditing] = useState(false);
  const [idType, setIdType] = useState<IdentityDocumentType>('national_id');
  const [idNumber, setIdNumber] = useState('');
  const save = useMutation({
    mutationFn: () => updateMyIdDocument({ idType, idNumber: idNumber.trim() }),
    onSuccess: (data) => {
      qc.setQueryData(['patient', 'identity'], data);
      setEditing(false);
      setIdNumber('');
      toast.success(t('idSaved'));
    },
  });

  if (q.isLoading) return <Loading rows={5} />;
  if (q.error || !q.data) return <ErrorState message={errorText(q.error, t('loadFailed'))} onRetry={() => q.refetch()} />;
  const p = q.data;

  return (
    <div className="space-y-6">
      <PageHeader title={t('pageTitle')} description={t('pageDescription')} />

      <Section title={t('detailsTitle')}>
        <dl>
          <Row label={t('fullName')}>{p.name ?? '—'}</Row>
          <Row label={t('dateOfBirth')}>{p.dateOfBirth ? formatDate(p.dateOfBirth) : '—'}{p.age != null ? ` · ${t('ageYears', { age: p.age })}` : ''}</Row>
          <Row label={t('sex')}>{p.sex && SEX_KEY[p.sex] ? t(SEX_KEY[p.sex]) : '—'}</Row>
          <Row label={t('idDocument')}>
            <span className="inline-flex items-center gap-1.5"><IdCard className="size-4 text-muted-foreground" aria-hidden />
              {p.idDocument ? t('idShown', { type: t(ID_TYPE_KEY[p.idDocument.type] ?? 'idNational'), last4: p.idDocument.last4 }) : t('idMissing')}
            </span>
          </Row>
          <Row label={t('phone')}>
            {p.phone ? (
              <span className="inline-flex items-center gap-2">
                <Phone className="size-4 text-muted-foreground" aria-hidden /> {p.phone.number}
                {p.phone.verified ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs text-emerald-700"><BadgeCheck className="size-3.5" aria-hidden /> {t('phoneConfirmed')}</span>
                ) : (
                  <Link href="/notifications/preferences" className="rounded-full bg-amber-50 px-2 py-0.5 text-xs text-amber-800 underline underline-offset-2">{t('phoneConfirmNow')}</Link>
                )}
              </span>
            ) : '—'}
          </Row>
          <Row label={t('email')}>{p.email ?? '—'}</Row>
          <Row label={t('dataUse')}>
            <span className="inline-flex items-center gap-1.5"><ShieldCheck className="size-4 text-muted-foreground" aria-hidden />
              {p.dataUseConsent ? t('dataUseGiven', { version: p.dataUseConsent.version, date: formatDate(p.dataUseConsent.recordedAt) }) : t('dataUseMissing')}
            </span>
          </Row>
        </dl>
        <p className="mt-3 text-xs text-muted-foreground">
          {t('nameChangeHint')} <Link href="/patient/profile" className="underline underline-offset-2">{t('openProfile')}</Link>
        </p>
      </Section>

      <Section title={t('changeIdTitle')} description={t('changeIdHint')}>
        {editing ? (
          <form
            className="grid gap-4 sm:grid-cols-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (idNumber.trim().length < 3) return toast.error(t('errIdNumber'));
              save.mutate();
            }}
          >
            <label className="grid gap-1.5">
              <span className="text-sm font-medium text-slate-700">{t('idType')}</span>
              <select className={fieldClass} value={idType} onChange={(e) => setIdType(e.target.value as IdentityDocumentType)}>
                {ID_TYPES.map((k) => <option key={k} value={k}>{t(ID_TYPE_KEY[k])}</option>)}
              </select>
            </label>
            <label className="grid gap-1.5">
              <span className="text-sm font-medium text-slate-700">{t('idNumber')}</span>
              <input className={fieldClass} value={idNumber} onChange={(e) => setIdNumber(e.target.value)} autoComplete="off" maxLength={40} required />
              <span className="text-xs text-muted-foreground">{idType === 'national_id' ? t('idNationalHint') : t('idUniqueHint')}</span>
            </label>
            {save.error ? <Notice tone="error" className="sm:col-span-2">{errorText(save.error, t('idSaveFailed'))}</Notice> : null}
            <div className="flex gap-2 sm:col-span-2">
              <Button type="submit" disabled={save.isPending}>{save.isPending ? t('saving') : t('save')}</Button>
              <Button type="button" variant="ghost" onClick={() => { setEditing(false); save.reset(); }}>{t('cancel')}</Button>
            </div>
          </form>
        ) : (
          <Button variant="outline" onClick={() => { setEditing(true); setIdType((p.idDocument?.type as IdentityDocumentType) ?? 'national_id'); }}>
            <IdCard aria-hidden /> {t('changeId')}
          </Button>
        )}
      </Section>
    </div>
  );
}
