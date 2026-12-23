'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { ErrorState, Loading, Notice, PageHeader, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { Field, fieldProps, when, type FieldErrors } from '@/components/coordination/shared';
import { Facts } from '@/components/platform/shared';
import { useCoordinationMutation, useMySponsorProfile } from '@/hooks/useCoordination';
import * as CC from '@/lib/api/coordination';
import { SPONSOR_STATUS_TEXT, type SponsorProfileInput, type SponsorStatus, type SponsorType } from '@/types/coordination';
import { useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/sponsor';

type Key = keyof typeof text.en;

// CC04: the sponsor says who they are, and IsanoMed verifies it. Patients can give medical access
// only to verified sponsors, and an organization sponsors nobody until it is verified.

const STATUS_HELP: Record<SponsorStatus, Key> = {
  unverified: 'helpUnverified',
  pending: 'helpPending',
  verified: 'helpVerified',
  rejected: 'helpRejected',
  suspended: 'helpSuspended',
};
const STATUS_LABEL: Record<SponsorStatus, Key> = {
  unverified: 'spStatusUnverified',
  pending: 'spStatusPending',
  verified: 'spStatusVerified',
  rejected: 'spStatusRejected',
  suspended: 'spStatusSuspended',
};

type Form = { sponsorType: SponsorType; organizationName: string; registrationNumber: string; country: string; evidenceReference: string };

export default function SponsorProfilePage() {
  const t = useT(text);
  const { data, isLoading, error, refetch } = useMySponsorProfile();
  const [form, setForm] = useState<Form>({ sponsorType: 'individual', organizationName: '', registrationNumber: '', country: 'RW', evidenceReference: '' });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saveError, setSaveError] = useState<string | null>(null);
  const submit = useCoordinationMutation((body: SponsorProfileInput) => CC.submitSponsorProfile(body));
  const set = (patch: Partial<Form>) => setForm((s) => ({ ...s, ...patch }));

  useEffect(() => {
    if (!data) return;
    setForm({
      sponsorType: data.sponsorType,
      organizationName: data.organizationName ?? '',
      registrationNumber: data.registrationNumber ?? '',
      country: data.country ?? 'RW',
      evidenceReference: data.evidenceReference ?? '',
    });
  }, [data]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: FieldErrors = {};
    const org = form.sponsorType === 'organization';
    if (org && !form.organizationName.trim()) errs.organizationName = t('orgNameMissing');
    if (org && !form.registrationNumber.trim()) errs.registrationNumber = t('regNumberMissing');
    if (form.country.trim() && !/^[A-Za-z]{2}$/.test(form.country.trim())) errs.country = t('countryInvalid');
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSaveError(null);
    try {
      await submit.mutateAsync({
        sponsorType: form.sponsorType,
        organizationName: org ? form.organizationName.trim() : undefined,
        registrationNumber: org ? form.registrationNumber.trim() : undefined,
        country: form.country.trim() ? form.country.trim().toUpperCase() : undefined,
        evidenceReference: form.evidenceReference.trim() || undefined,
      });
      toast.success(t('sentForVerification'));
    } catch (err) {
      setSaveError(errorText(err));
    }
  };

  if (isLoading) return <Loading rows={4} />;
  if (error || !data) return <ErrorState error={error} message={errorText(error, t('profileLoadFailed'))} onRetry={() => refetch()} />;
  const suspended = data.status === 'suspended';

  return (
    <div className="space-y-6">
      <PageHeader title={t('verificationTitle')} description={t('verificationDescription')} />

      <Section title={t('status')}>
        <div className="space-y-3 text-sm">
          <p className="flex items-center gap-2"><StatusBadge value={data.status} label={STATUS_LABEL[data.status] ? t(STATUS_LABEL[data.status]) : SPONSOR_STATUS_TEXT[data.status]} /></p>
          <p>{STATUS_HELP[data.status] ? t(STATUS_HELP[data.status]) : null}</p>
          <Facts
            rows={[
              [t('sent'), when(data.submittedAt)],
              [t('decided'), when(data.decidedAt)],
              ...(data.decisionNote ? [[t('noteFromIsanoMed'), data.decisionNote] as [string, string]] : []),
            ]}
          />
        </div>
      </Section>

      <Section title={t('yourDetails')} description={data.status === 'verified' ? t('changesReverify') : undefined}>
        {suspended ? (
          <Notice tone="warning">{t('cannotChangeSuspended')}</Notice>
        ) : (
          <form noValidate onSubmit={send} className="space-y-4">
            {data.status === 'verified' ? (
              <Notice tone="warning">{t('verifiedChangeWarning')}</Notice>
            ) : null}
            <fieldset className="space-y-1 text-sm">
              <legend className="font-medium text-slate-700">{t('sponsoringAs')}</legend>
              <div className="flex flex-wrap gap-4">
                <label className="flex min-h-11 cursor-pointer items-center gap-2"><input type="radio" className="size-4" name="sp-type" checked={form.sponsorType === 'individual'} onChange={() => set({ sponsorType: 'individual' })} /> {t('aPerson')}</label>
                <label className="flex min-h-11 cursor-pointer items-center gap-2"><input type="radio" className="size-4" name="sp-type" checked={form.sponsorType === 'organization'} onChange={() => set({ sponsorType: 'organization' })} /> {t('anOrganization')}</label>
              </div>
            </fieldset>
            {form.sponsorType === 'organization' ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <Field id="sp-org" label={t('organizationName')} error={errors.organizationName}>
                  <Input className="h-11" {...fieldProps('sp-org', errors.organizationName)} maxLength={200} value={form.organizationName} onChange={(e) => set({ organizationName: e.target.value })} />
                </Field>
                <Field id="sp-reg" label={t('registrationNumber')} hint={t('registrationHint')} error={errors.registrationNumber}>
                  <Input className="h-11" {...fieldProps('sp-reg', errors.registrationNumber, true)} maxLength={100} value={form.registrationNumber} onChange={(e) => set({ registrationNumber: e.target.value })} />
                </Field>
              </div>
            ) : null}
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="sp-country" label={t('countryOptional')} hint={t('countryHint')} error={errors.country}>
                <Input className="h-11" {...fieldProps('sp-country', errors.country, true)} maxLength={2} value={form.country} onChange={(e) => set({ country: e.target.value.toUpperCase() })} />
              </Field>
              <Field id="sp-evidence" label={t('evidenceOptional')} hint={t('evidenceHint')}>
                <Input className="h-11" {...fieldProps('sp-evidence', undefined, true)} maxLength={300} value={form.evidenceReference} onChange={(e) => set({ evidenceReference: e.target.value })} />
              </Field>
            </div>
            {saveError ? <Notice tone="error">{saveError}</Notice> : null}
            <Button type="submit" className="h-11" disabled={submit.isPending}>{submit.isPending ? t('sending') : t('sendForVerification')}</Button>
          </form>
        )}
      </Section>
    </div>
  );
}
