'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Loading, Notice, PageHeader, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { Field, fieldProps, when, type FieldErrors } from '@/components/coordination/shared';
import { Facts } from '@/components/platform/shared';
import { useCoordinationMutation, useMySponsorProfile } from '@/hooks/useCoordination';
import * as CC from '@/lib/api/coordination';
import { SPONSOR_STATUS_TEXT, type SponsorProfileInput, type SponsorStatus, type SponsorType } from '@/types/coordination';

// CC04: the sponsor says who they are, and IsanoMed verifies it. Patients can give medical access
// only to verified sponsors, and an organization sponsors nobody until it is verified.

const STATUS_HELP: Record<SponsorStatus, string> = {
  unverified: 'Send your details below so IsanoMed can verify you. Until then patients cannot give you access to their medical records.',
  pending: 'IsanoMed is checking your details. Until then patients cannot give you access to their medical records.',
  verified: 'You are verified. Patients can give you access to their medical records.',
  rejected: 'IsanoMed could not verify your details. Correct them and send them again.',
  suspended: 'Your sponsor account is suspended. Medical access patients gave you does not work. Contact IsanoMed support.',
};

type Form = { sponsorType: SponsorType; organizationName: string; registrationNumber: string; country: string; evidenceReference: string };

export default function SponsorProfilePage() {
  const { data, isLoading, error } = useMySponsorProfile();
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
    if (org && !form.organizationName.trim()) errs.organizationName = 'Give the organization’s name.';
    if (org && !form.registrationNumber.trim()) errs.registrationNumber = 'Give the registration number.';
    if (form.country.trim() && !/^[A-Za-z]{2}$/.test(form.country.trim())) errs.country = 'Use the two-letter country code, e.g. RW.';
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
      toast.success('Sent for verification');
    } catch (err) {
      setSaveError(errorText(err));
    }
  };

  if (isLoading) return <Loading rows={4} />;
  if (error || !data) return <Notice tone="error">{errorText(error, 'Your sponsor details could not be loaded.')}</Notice>;
  const suspended = data.status === 'suspended';

  return (
    <div className="space-y-6">
      <PageHeader title="Sponsor verification" description="Tell IsanoMed who you are. Medical access only works once you are verified." />

      <Section title="Status">
        <div className="space-y-3 text-sm">
          <p className="flex items-center gap-2"><StatusBadge value={data.status} label={SPONSOR_STATUS_TEXT[data.status]} /></p>
          <p>{STATUS_HELP[data.status]}</p>
          <Facts
            rows={[
              ['Sent', when(data.submittedAt)],
              ['Decided', when(data.decidedAt)],
              ...(data.decisionNote ? [['Note from IsanoMed', data.decisionNote] as [string, string]] : []),
            ]}
          />
        </div>
      </Section>

      <Section title="Your details" description={data.status === 'verified' ? 'Changing your details asks for verification again.' : undefined}>
        {suspended ? (
          <Notice tone="warning">Your details cannot be changed while your account is suspended.</Notice>
        ) : (
          <form noValidate onSubmit={send} className="space-y-4">
            {data.status === 'verified' ? (
              <Notice tone="warning">If you send changes, you go back to “waiting for review” and medical access stops working until IsanoMed verifies you again.</Notice>
            ) : null}
            <fieldset className="space-y-1 text-sm">
              <legend className="font-medium text-slate-700">I am sponsoring as</legend>
              <div className="flex flex-wrap gap-4">
                <label className="flex items-center gap-2"><input type="radio" name="sp-type" checked={form.sponsorType === 'individual'} onChange={() => set({ sponsorType: 'individual' })} /> A person</label>
                <label className="flex items-center gap-2"><input type="radio" name="sp-type" checked={form.sponsorType === 'organization'} onChange={() => set({ sponsorType: 'organization' })} /> An organization</label>
              </div>
            </fieldset>
            {form.sponsorType === 'organization' ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <Field id="sp-org" label="Organization name" error={errors.organizationName}>
                  <Input {...fieldProps('sp-org', errors.organizationName)} maxLength={200} value={form.organizationName} onChange={(e) => set({ organizationName: e.target.value })} />
                </Field>
                <Field id="sp-reg" label="Registration number" hint="As issued by RDB or the registering body." error={errors.registrationNumber}>
                  <Input {...fieldProps('sp-reg', errors.registrationNumber, true)} maxLength={100} value={form.registrationNumber} onChange={(e) => set({ registrationNumber: e.target.value })} />
                </Field>
              </div>
            ) : null}
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="sp-country" label="Country (optional)" hint="Two-letter code, e.g. RW." error={errors.country}>
                <Input {...fieldProps('sp-country', errors.country, true)} maxLength={2} value={form.country} onChange={(e) => set({ country: e.target.value.toUpperCase() })} />
              </Field>
              <Field id="sp-evidence" label="Supporting document (optional)" hint="A reference to a document you sent IsanoMed, e.g. an email date or file name.">
                <Input {...fieldProps('sp-evidence', undefined, true)} maxLength={300} value={form.evidenceReference} onChange={(e) => set({ evidenceReference: e.target.value })} />
              </Field>
            </div>
            {saveError ? <Notice tone="error">{saveError}</Notice> : null}
            <Button type="submit" disabled={submit.isPending}>{submit.isPending ? 'Sending…' : 'Send for verification'}</Button>
          </form>
        )}
      </Section>
    </div>
  );
}
