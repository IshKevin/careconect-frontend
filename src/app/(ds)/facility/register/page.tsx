'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Building2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { DataTable, Empty, Loading, Notice, PageHeader, Section, StatusBadge, errorText, formatDate } from '@/components/dashboard/common';
import { LABEL, SELECT, label } from '@/components/facility/ops/shared';
import { useMyRegistrations, useRegisterFacility } from '@/hooks/useFacilityOps';
import type { FacilityType, OrganizationType } from '@/types/admin-ops';
import type { RegistrationInput } from '@/types/facility';

// FA01: register a facility. A platform admin checks the registration numbers before the facility can be used;
// the person who registers becomes its first facility admin once approved.

const ORG_TYPES: OrganizationType[] = ['public', 'private', 'faith_based', 'ngo', 'other'];
const FACILITY_TYPES: FacilityType[] = ['hospital', 'clinic', 'private_practice', 'health_center', 'pharmacy', 'laboratory'];

const EMPTY = {
  organizationName: '',
  organizationRegistrationNumber: '',
  organizationType: 'private' as OrganizationType,
  facilityName: '',
  facilityType: 'clinic' as FacilityType,
  facilityRegistrationNumber: '',
  district: '',
  address: '',
  contactEmail: '',
  contactPhone: '',
  description: '',
  licenceNumber: '',
  licenceIssuer: '',
  licenceExpiresOn: '',
  licenceDocumentRef: '',
};

// PH01/LAB01: pharmacies and laboratories register with their operating licence.
const needsLicence = (t: FacilityType) => t === 'pharmacy' || t === 'laboratory';

export default function RegisterFacilityPage() {
  const mine = useMyRegistrations();
  const register = useRegisterFacility();
  const [form, setForm] = useState(EMPTY);

  const set = (key: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((s) => ({ ...s, [key]: e.target.value }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const opt = (v: string) => v.trim() || undefined;
    const body: RegistrationInput = {
      organizationName: form.organizationName.trim(),
      organizationRegistrationNumber: form.organizationRegistrationNumber.trim(),
      organizationType: form.organizationType,
      facilityName: form.facilityName.trim(),
      facilityType: form.facilityType,
      facilityRegistrationNumber: form.facilityRegistrationNumber.trim(),
      district: opt(form.district),
      address: opt(form.address),
      contactEmail: opt(form.contactEmail),
      contactPhone: opt(form.contactPhone),
      description: opt(form.description),
      ...(needsLicence(form.facilityType)
        ? {
            licenceNumber: opt(form.licenceNumber),
            licenceIssuer: opt(form.licenceIssuer),
            licenceExpiresOn: opt(form.licenceExpiresOn),
            licenceDocumentRef: opt(form.licenceDocumentRef),
          }
        : {}),
    };
    try {
      await register.mutateAsync(body);
      toast.success('Registration sent. A platform admin will review it.');
      setForm(EMPTY);
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Register a facility" description="A platform admin checks the registration numbers. Once approved, you become the facility's first administrator." />

      <Section flush title="My registrations">
        {mine.isLoading ? (
          <div className="p-5"><Loading /></div>
        ) : mine.error ? (
          <div className="p-5"><Notice tone="error">{errorText(mine.error, 'Your registrations could not be loaded.')}</Notice></div>
        ) : !mine.data?.length ? (
          <Empty icon={Building2}>You have not registered a facility.</Empty>
        ) : (
          <DataTable>
            <thead>
              <tr><th>Facility</th><th>Type</th><th>Sent</th><th>Status</th><th>Review note</th></tr>
            </thead>
            <tbody>
              {mine.data.map((r) => (
                <tr key={r.facilityId}>
                  <td>
                    <div className="font-medium text-slate-900">{r.name}</div>
                    <div className="text-xs text-muted-foreground">{r.organizationName} · {r.registrationNumber}</div>
                  </td>
                  <td className="capitalize">{label(r.facilityType)}</td>
                  <td className="whitespace-nowrap">{formatDate(r.createdAt)}</td>
                  <td><StatusBadge value={r.verificationStatus} /></td>
                  <td className="max-w-xs text-sm">{r.reviewNote ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        )}
      </Section>

      <Section title="New registration">
        <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
          <h4 className="text-sm font-semibold text-slate-900 sm:col-span-2">Organization</h4>
          <label className="space-y-1.5"><span className={LABEL}>Name</span><Input value={form.organizationName} onChange={set('organizationName')} required minLength={2} maxLength={255} /></label>
          <label className="space-y-1.5"><span className={LABEL}>Registration number</span><Input value={form.organizationRegistrationNumber} onChange={set('organizationRegistrationNumber')} required minLength={3} maxLength={100} /></label>
          <label className="space-y-1.5">
            <span className={LABEL}>Type</span>
            <select className={SELECT} value={form.organizationType} onChange={set('organizationType')}>
              {ORG_TYPES.map((t) => <option key={t} value={t}>{label(t)}</option>)}
            </select>
          </label>

          <h4 className="pt-2 text-sm font-semibold text-slate-900 sm:col-span-2">Facility</h4>
          <label className="space-y-1.5"><span className={LABEL}>Name</span><Input value={form.facilityName} onChange={set('facilityName')} required minLength={2} maxLength={255} /></label>
          <label className="space-y-1.5"><span className={LABEL}>Registration number</span><Input value={form.facilityRegistrationNumber} onChange={set('facilityRegistrationNumber')} required minLength={3} maxLength={100} /></label>
          <label className="space-y-1.5">
            <span className={LABEL}>Type</span>
            <select className={SELECT} value={form.facilityType} onChange={set('facilityType')}>
              {FACILITY_TYPES.map((t) => <option key={t} value={t}>{label(t)}</option>)}
            </select>
          </label>
          <label className="space-y-1.5"><span className={LABEL}>District</span><Input value={form.district} onChange={set('district')} maxLength={100} /></label>
          <label className="space-y-1.5"><span className={LABEL}>Address</span><Input value={form.address} onChange={set('address')} maxLength={500} /></label>
          <label className="space-y-1.5"><span className={LABEL}>Contact email</span><Input type="email" value={form.contactEmail} onChange={set('contactEmail')} /></label>
          <label className="space-y-1.5"><span className={LABEL}>Contact phone</span><Input value={form.contactPhone} onChange={set('contactPhone')} maxLength={20} /></label>
          {needsLicence(form.facilityType) ? (
            <>
              <h4 className="pt-2 text-sm font-semibold text-slate-900 sm:col-span-2">Operating licence</h4>
              <p className="-mt-2 text-xs text-muted-foreground sm:col-span-2">
                A {label(form.facilityType)} needs a valid operating licence. Only approved, licensed {form.facilityType === 'pharmacy' ? 'pharmacies receive prescriptions' : 'laboratories receive test orders'}, and an expired licence stops new orders.
              </p>
              <label className="space-y-1.5"><span className={LABEL}>Licence number</span><Input value={form.licenceNumber} onChange={set('licenceNumber')} required maxLength={100} /></label>
              <label className="space-y-1.5"><span className={LABEL}>Issued by</span><Input value={form.licenceIssuer} onChange={set('licenceIssuer')} required maxLength={200} placeholder="e.g. Rwanda FDA" /></label>
              <label className="space-y-1.5"><span className={LABEL}>Expires on</span><Input type="date" value={form.licenceExpiresOn} onChange={set('licenceExpiresOn')} required /></label>
              <label className="space-y-1.5"><span className={LABEL}>Document reference (optional)</span><Input value={form.licenceDocumentRef} onChange={set('licenceDocumentRef')} maxLength={300} placeholder="Where the reviewer can find the licence" /></label>
            </>
          ) : null}
          <label className="space-y-1.5 sm:col-span-2"><span className={LABEL}>Description</span><Textarea rows={2} value={form.description} onChange={set('description')} maxLength={1000} /></label>
          <p className="text-xs text-muted-foreground sm:col-span-2">You need a verified email address to register.</p>
          <div className="flex justify-end sm:col-span-2">
            <Button type="submit" disabled={register.isPending}>{register.isPending ? 'Sending…' : 'Send registration'}</Button>
          </div>
        </form>
      </Section>
    </div>
  );
}
