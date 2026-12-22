'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { useQuery } from '@tanstack/react-query';
import { BadgeCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { DataTable, Empty, Loading, Notice, PageHeader, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { day, field, runWith, useRole, when } from '@/components/clinical/shared';
import { useClinicalMutation, useMyProfessional, useSpecialties } from '@/hooks/useClinical';
import { registerAsDoctor, submitCredential, updateProfessionalProfile, withdrawProfileChange } from '@/lib/api/clinical';
import { getMyMemberships } from '@/lib/api/facilities';
import { CREDENTIAL_LABEL, type CredentialInput, type CredentialKind, type ProfessionalProfile } from '@/types/clinical';

// CL01-CL03: professional registration, credentials and profile changes. An administrator checks
// each licence with the issuing council. Specialty and facility changes wait for review; a phone
// number change applies at once.

export default function ProfessionalProfilePage() {
  const { isClinician } = useRole();
  const { data, isLoading, error } = useMyProfessional(isClinician);

  if (!isClinician) return <Notice tone="info">This page is for doctors and nurses.</Notice>;
  return (
    <div className="space-y-6">
      <PageHeader title="Professional registration" description="Your licence and professional details." />
      {error ? <Notice tone="error">{errorText(error)}</Notice> : null}
      {isLoading || !data ? (
        <Loading rows={3} />
      ) : (
        <>
          <Status p={data} />
          {data.profession === 'doctor' && !data.doctor ? <Registration /> : null}
          <Credentials p={data} />
          <ProfileDetails p={data} />
        </>
      )}
    </div>
  );
}

function Status({ p }: { p: ProfessionalProfile }) {
  return (
    <Section title="Status">
      <div className="space-y-2 text-sm">
        <p className="flex items-center gap-2">
          <StatusBadge value={p.verified ? 'verified' : 'pending'} />
          <span className="capitalize">{p.profession}</span>
          {p.verified ? <BadgeCheck className="size-4 text-emerald-600" /> : null}
        </p>
        {!p.verified && p.reason ? <p className="text-amber-800">{p.reason}.</p> : null}
        {p.licence ? (
          <p className="text-muted-foreground">
            Licence {p.licence.number} from {p.licence.issuer}{p.licence.expiresOn ? `, expires ${day(p.licence.expiresOn)}` : ''} ({p.licence.status})
          </p>
        ) : null}
        {p.doctor ? <p className="text-muted-foreground">Specialty: {p.doctor.specialty}</p> : null}
      </div>
    </Section>
  );
}

function LicenceFields({ value, onChange }: { value: Omit<CredentialInput, 'kind'>; onChange: (v: Omit<CredentialInput, 'kind'>) => void }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="block space-y-1">
        <span className="font-medium text-slate-700">Issued by</span>
        <input className={field} value={value.issuer} onChange={(e) => onChange({ ...value, issuer: e.target.value })} maxLength={200} placeholder="e.g. Rwanda Medical and Dental Council" />
      </label>
      <label className="block space-y-1">
        <span className="font-medium text-slate-700">Number</span>
        <input className={field} value={value.number} onChange={(e) => onChange({ ...value, number: e.target.value })} maxLength={100} />
      </label>
      <label className="block space-y-1">
        <span className="font-medium text-slate-700">Issued on (optional)</span>
        <input type="date" className={field} value={value.issuedOn ?? ''} onChange={(e) => onChange({ ...value, issuedOn: e.target.value || undefined })} />
      </label>
      <label className="block space-y-1">
        <span className="font-medium text-slate-700">Expires on</span>
        <input type="date" className={field} value={value.expiresOn ?? ''} onChange={(e) => onChange({ ...value, expiresOn: e.target.value || undefined })} />
      </label>
      <label className="block space-y-1 sm:col-span-2">
        <span className="font-medium text-slate-700">Details (optional)</span>
        <input className={field} value={value.details ?? ''} onChange={(e) => onChange({ ...value, details: e.target.value || undefined })} maxLength={1000} />
      </label>
    </div>
  );
}

const emptyLicence = { issuer: '', number: '' };

function Registration() {
  const [specialty, setSpecialty] = useState('');
  const [licence, setLicence] = useState<Omit<CredentialInput, 'kind'>>(emptyLicence);
  const register = useClinicalMutation(() => registerAsDoctor({ specialty: specialty.trim(), licence }));
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!specialty.trim() || !licence.issuer.trim() || !licence.number.trim()) return toast.error('Fill in your specialty and licence');
    if (!licence.expiresOn) return toast.error('Enter the licence expiry date');
    await runWith(register.mutateAsync(undefined), 'Registration sent for review');
  };
  return (
    <Section title="Register as a doctor" description="Your doctor profile is switched on once an administrator verifies your licence.">
      <form onSubmit={submit} className="space-y-3 text-sm">
        <label className="block space-y-1">
          <span className="font-medium text-slate-700">Specialty</span>
          <input className={field} value={specialty} onChange={(e) => setSpecialty(e.target.value)} maxLength={100} placeholder="e.g. General Practice" />
        </label>
        <LicenceFields value={licence} onChange={setLicence} />
        <Button type="submit" size="sm" disabled={register.isPending}>Send registration</Button>
      </form>
    </Section>
  );
}

function Credentials({ p }: { p: ProfessionalProfile }) {
  const allowed: CredentialKind[] = [p.profession === 'nurse' ? 'nursing_licence' : 'medical_licence', 'qualification', 'identity'];
  const [adding, setAdding] = useState(false);
  const [kind, setKind] = useState<CredentialKind>(allowed[0]);
  const [value, setValue] = useState<Omit<CredentialInput, 'kind'>>(emptyLicence);
  const submitM = useClinicalMutation((input: CredentialInput) => submitCredential(input));
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!value.issuer.trim() || !value.number.trim()) return toast.error('Fill in who issued it and its number');
    if (kind.endsWith('licence') && !value.expiresOn) return toast.error('Enter the licence expiry date');
    await runWith(submitM.mutateAsync({ ...value, kind }), 'Sent for review', () => {
      setAdding(false);
      setValue(emptyLicence);
    });
  };
  // A doctor without a profile registers first (the form above sends the licence).
  const canAdd = !(p.profession === 'doctor' && !p.doctor);
  return (
    <Section title="Credentials" action={canAdd && !adding ? <Button size="sm" onClick={() => setAdding(true)}>Submit a credential</Button> : null} flush>
      {adding ? (
        <form onSubmit={submit} className="space-y-3 border-b border-border p-5 text-sm">
          <label className="block space-y-1">
            <span className="font-medium text-slate-700">Kind</span>
            <select className={field} value={kind} onChange={(e) => setKind(e.target.value as CredentialKind)}>
              {allowed.map((k) => <option key={k} value={k}>{CREDENTIAL_LABEL[k]}</option>)}
            </select>
          </label>
          <LicenceFields value={value} onChange={setValue} />
          <div className="flex gap-2">
            <Button type="submit" size="sm" disabled={submitM.isPending}>Send for review</Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => setAdding(false)}>Cancel</Button>
          </div>
        </form>
      ) : null}
      {!p.credentials.length ? (
        <Empty>Nothing submitted yet.</Empty>
      ) : (
        <DataTable>
          <thead>
            <tr><th>Kind</th><th>Number</th><th>Issued by</th><th>Expires</th><th>Status</th><th>Review</th></tr>
          </thead>
          <tbody>
            {p.credentials.map((c) => (
              <tr key={c.credentialId}>
                <td className="whitespace-nowrap">{CREDENTIAL_LABEL[c.kind]}</td>
                <td className="font-mono text-xs">{c.number}</td>
                <td>{c.issuer}</td>
                <td className="whitespace-nowrap">{day(c.expiresOn)}</td>
                <td><StatusBadge value={c.status} /></td>
                <td className="text-xs text-muted-foreground">{c.reviewedAt ? `${when(c.reviewedAt)}${c.reviewNotes ? `: ${c.reviewNotes}` : ''}` : 'Waiting'}</td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      )}
    </Section>
  );
}

function ProfileDetails({ p }: { p: ProfessionalProfile }) {
  const [phone, setPhone] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [facilityId, setFacilityId] = useState('');
  const { data: specialties } = useSpecialties(p.profession === 'doctor');
  const { data: memberships } = useQuery({ queryKey: ['facilities', 'memberships', 'mine'], queryFn: getMyMemberships, enabled: p.profession === 'doctor' });
  const facilities = (memberships ?? []).filter((m) => m.givesAccess);
  const update = useClinicalMutation((input: { phoneNumber?: string; specialty?: string; facilityId?: string | null }) => updateProfessionalProfile(input));
  const withdraw = useClinicalMutation(() => withdrawProfileChange());

  const savePhone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\+250\d{9}$/.test(phone.trim())) return toast.error('Use the format +250XXXXXXXXX');
    await runWith(update.mutateAsync({ phoneNumber: phone.trim() }), 'Phone number changed', () => setPhone(''));
  };
  const requestChange = async (e: React.FormEvent) => {
    e.preventDefault();
    const input: { specialty?: string; facilityId?: string | null } = {};
    if (specialty.trim()) input.specialty = specialty.trim();
    if (facilityId) input.facilityId = facilityId === 'none' ? null : facilityId;
    if (!Object.keys(input).length) return toast.error('Choose what to change');
    await runWith(update.mutateAsync(input), 'Change sent for review', () => {
      setSpecialty('');
      setFacilityId('');
    });
  };

  const pending = p.pendingChange;
  const facilityName = (id: string | null | undefined) => (id ? facilities.find((f) => f.facilityId === id)?.facilityName ?? 'a facility' : 'no facility');

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Section title="Phone number" description="Changes at once.">
        <form onSubmit={savePhone} className="flex gap-2 text-sm">
          <input className={field} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+250XXXXXXXXX" aria-label="New phone number" />
          <Button type="submit" size="sm" disabled={update.isPending}>Save</Button>
        </form>
      </Section>
      {p.profession === 'doctor' && p.doctor ? (
        <Section title="Specialty and facility" description="Patients and colleagues rely on these, so an administrator reviews changes.">
          {pending ? (
            <div className="space-y-2 text-sm">
              <Notice tone="info">
                Waiting for review since {when(pending.createdAt)}:{' '}
                {Object.entries(pending.changes).map(([k, v]) => (k === 'facilityId' ? `facility → ${facilityName(v)}` : `${k} → ${v}`)).join(', ')}
              </Notice>
              <Button size="sm" variant="outline" disabled={withdraw.isPending} onClick={() => runWith(withdraw.mutateAsync(undefined), 'Change withdrawn')}>Withdraw the change</Button>
            </div>
          ) : (
            <form onSubmit={requestChange} className="space-y-3 text-sm">
              <label className="block space-y-1">
                <span className="font-medium text-slate-700">New specialty (now {p.doctor.specialty})</span>
                <input className={field} list="specialties" value={specialty} onChange={(e) => setSpecialty(e.target.value)} maxLength={100} />
                <datalist id="specialties">{(specialties ?? []).map((s) => <option key={s} value={s} />)}</datalist>
              </label>
              <label className="block space-y-1">
                <span className="font-medium text-slate-700">Main facility (now {facilityName(p.doctor.facilityId)})</span>
                <select className={field} value={facilityId} onChange={(e) => setFacilityId(e.target.value)}>
                  <option value="">No change</option>
                  {facilities.map((f) => <option key={f.facilityId} value={f.facilityId}>{f.facilityName}</option>)}
                  {p.doctor.facilityId ? <option value="none">No facility</option> : null}
                </select>
                <span className="text-xs text-muted-foreground">Only facilities you are an active member of are listed.</span>
              </label>
              <Button type="submit" size="sm" disabled={update.isPending}>Send for review</Button>
            </form>
          )}
        </Section>
      ) : null}
    </div>
  );
}
