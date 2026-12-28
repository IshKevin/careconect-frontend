'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Baby, CalendarPlus, HeartHandshake, ShieldCheck, UserMinus, UserPlus, Users } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Empty, ErrorState, Loading, Notice, PageHeader, Section, errorText, formatDate } from '@/components/dashboard/common';
import { DataUseConsentBox, EMPTY_IDENTITY, IdentityFields, useIdentityProblemText } from '@/components/identity/IdentityFields';
import { GUARDIAN_AGE, ageOn, identityProblem, todayInKigali } from '@/lib/billing';
import {
  DATA_USE_CONSENT_VERSION,
  addCaregiver,
  dependentConsents,
  endGuardianship,
  guardianConsentText,
  myDependents,
  myGuardians,
  registerDependent,
  setDependentConsent,
} from '@/lib/api/identity';
import { normalizeRwandaPhone } from '@/lib/api/phone-auth';
import type { DependentRequest, Guardianship, GuardianRelationship } from '@/contracts/generated/access/access.v1';
import { useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/identity';

// PD10: the people a patient cares for (children they registered, relatives
// who named them caregiver) and the people who care for the patient. Under 16, a parent or guardian
// registers the child with their consent. Every access can be ended; the child's consents are managed
// per purpose by a full guardian.

const selectClass =
  'h-11 w-full rounded-lg border border-input bg-card px-3 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/20';
type Key = keyof typeof text.en;
const REL_KEY: Record<GuardianRelationship, Key> = { parent: 'relParent', guardian: 'relGuardian', spouse: 'relSpouse', child: 'relChild', sibling: 'relSibling', other: 'relOther' };

function useGuardianConsent() {
  return useQuery({ queryKey: ['patient', 'guardian-consent'], queryFn: guardianConsentText, staleTime: 10 * 60_000 });
}

function ConsentText() {
  const t = useT(text);
  const c = useGuardianConsent();
  if (!c.data) return null;
  return (
    <div className="rounded-xl border border-border bg-muted/40 p-3 text-sm">
      <p className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {t('consentWording', { version: c.data.version })}
        {c.data.draft ? <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold normal-case text-amber-800">{t('draftWording')}</span> : null}
      </p>
      <p className="text-foreground">{c.data.text}</p>
    </div>
  );
}

function ChildConsents({ patientUserId }: { patientUserId: string }) {
  const t = useT(text);
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ['patient', 'dependent-consents', patientUserId], queryFn: () => dependentConsents(patientUserId) });
  const set = useMutation({
    mutationFn: ({ purpose, decision }: { purpose: string; decision: 'granted' | 'withdrawn' }) => setDependentConsent(patientUserId, purpose, decision),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['patient', 'dependent-consents', patientUserId] }),
    onError: (err) => toast.error(errorText(err, t('consentFailed'))),
  });
  if (q.isLoading) return <Loading rows={2} />;
  if (q.error) return <ErrorState message={errorText(q.error, t('loadFailed'))} onRetry={() => q.refetch()} />;
  return (
    <ul className="divide-y divide-border rounded-xl border border-border">
      {(q.data ?? []).map((c) => (
        <li key={c.purpose} className="flex items-start justify-between gap-4 p-3">
          <div className="min-w-0">
            <p className="text-sm font-medium text-foreground">{c.title}</p>
            <p className="text-xs text-muted-foreground">{c.description}</p>
            {c.recordedAt ? <p className="mt-1 text-xs text-muted-foreground">{t('consentRecorded', { date: formatDate(c.recordedAt), version: c.agreedVersion ?? c.currentVersion })}</p> : null}
          </div>
          <Switch
            checked={c.status === 'granted'}
            disabled={!c.withdrawable && c.status === 'granted' || set.isPending}
            aria-label={c.title}
            onCheckedChange={(on) => set.mutate({ purpose: c.purpose, decision: on ? 'granted' : 'withdrawn' })}
          />
        </li>
      ))}
    </ul>
  );
}

function PersonRow({ g, mine, onEnd }: { g: Guardianship; mine: boolean; onEnd: (g: Guardianship) => void }) {
  const t = useT(text);
  const [showConsents, setShowConsents] = useState(false);
  const fullGuardian = mine && g.kind === 'guardian' && g.scope === 'full';
  return (
    <li className="space-y-3 p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-medium text-foreground">{mine ? g.patientName ?? g.name : g.name}</p>
          <p className="text-sm text-muted-foreground">
            {[t(REL_KEY[g.relationship] ?? 'relOther'), g.kind === 'guardian' ? t('kindGuardian') : t('kindCaregiver'), g.scope === 'full' ? t('scopeFull') : t('scopeBooking')].join(' · ')}
          </p>
          <p className="text-xs text-muted-foreground">
            {g.status === 'ended' && g.endedAt ? t('endedOn', { date: formatDate(g.endedAt) }) : t('since', { date: formatDate(g.consentGivenAt) })}
            {!mine && g.phone ? ` · ${g.phone}` : ''}
          </p>
        </div>
        {g.status === 'active' ? (
          <div className="flex flex-wrap gap-2">
            {mine ? (
              <Button asChild size="sm" variant="secondary" className="h-11">
                <Link href={`/patient/appointments?for=${encodeURIComponent(g.patientUserId)}#book`}><CalendarPlus aria-hidden /> {t('bookFor')}</Link>
              </Button>
            ) : null}
            {fullGuardian ? (
              <Button size="sm" variant="outline" className="h-11" aria-expanded={showConsents} onClick={() => setShowConsents((v) => !v)}>
                <ShieldCheck aria-hidden /> {t('childConsents')}
              </Button>
            ) : null}
            <Button size="sm" variant="ghost" className="h-11 text-rose-600 hover:bg-rose-50 hover:text-rose-700" onClick={() => onEnd(g)}>
              <UserMinus aria-hidden /> {t('endAccess')}
            </Button>
          </div>
        ) : null}
      </div>
      {showConsents && fullGuardian ? <ChildConsents patientUserId={g.patientUserId} /> : null}
    </li>
  );
}

function RegisterChild({ onDone }: { onDone: () => void }) {
  const t = useT(text);
  const problemText = useIdentityProblemText();
  const consent = useGuardianConsent();
  const [names, setNames] = useState({ firstName: '', lastName: '' });
  const [identity, setIdentity] = useState({ ...EMPTY_IDENTITY, idType: 'birth_certificate' });
  const [relationship, setRelationship] = useState<'parent' | 'guardian'>('parent');
  const [guardianOk, setGuardianOk] = useState(false);
  const [dataOk, setDataOk] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const save = useMutation({ mutationFn: (body: DependentRequest) => registerDependent(body) });
  const age = ageOn(identity.dateOfBirth, todayInKigali());

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!names.firstName.trim() || !names.lastName.trim()) return setError(t('errNames'));
    const problem = identityProblem(identity, todayInKigali(), { child: true });
    if (problem) return setError(problemText(problem));
    if (age !== null && age >= GUARDIAN_AGE) return setError(t('childTooOld'));
    if (!guardianOk || !dataOk || !consent.data) return setError(t('errConsent'));
    save.mutate(
      {
        firstName: names.firstName.trim(),
        lastName: names.lastName.trim(),
        dateOfBirth: identity.dateOfBirth,
        sex: identity.sex as DependentRequest['sex'],
        idType: identity.idType as DependentRequest['idType'],
        idNumber: identity.idNumber.trim(),
        relationship,
        guardianConsent: { accepted: true, version: consent.data.version },
        dataUseConsent: { accepted: true, version: DATA_USE_CONSENT_VERSION },
      },
      {
        onSuccess: () => {
          toast.success(t('childRegistered', { name: names.firstName.trim() }));
          setNames({ firstName: '', lastName: '' });
          setIdentity({ ...EMPTY_IDENTITY, idType: 'birth_certificate' });
          setGuardianOk(false);
          setDataOk(false);
          onDone();
        },
        onError: (err) => setError(errorText(err, t('childFailed'))),
      },
    );
  };

  return (
    <form onSubmit={submit} className="grid gap-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5"><span className="text-sm font-medium text-slate-700">{t('childFirstName')}</span><Input className="h-11" value={names.firstName} onChange={(e) => setNames((n) => ({ ...n, firstName: e.target.value }))} required /></label>
        <label className="grid gap-1.5"><span className="text-sm font-medium text-slate-700">{t('childLastName')}</span><Input className="h-11" value={names.lastName} onChange={(e) => setNames((n) => ({ ...n, lastName: e.target.value }))} required /></label>
      </div>
      <IdentityFields value={identity} onChange={setIdentity} idPrefix="child" child />
      {age !== null && age >= GUARDIAN_AGE ? <Notice tone="warning">{t('childTooOld')}</Notice> : null}
      <label className="grid gap-1.5 sm:max-w-xs">
        <span className="text-sm font-medium text-slate-700">{t('iAmTheir')}</span>
        <select className={selectClass} value={relationship} onChange={(e) => setRelationship(e.target.value as 'parent' | 'guardian')}>
          <option value="parent">{t('relParent')}</option>
          <option value="guardian">{t('relGuardian')}</option>
        </select>
      </label>
      <ConsentText />
      <label className="flex cursor-pointer items-start gap-3 text-sm">
        <input type="checkbox" className="mt-0.5 size-5 shrink-0" checked={guardianOk} onChange={(e) => setGuardianOk(e.target.checked)} />
        <span>{t('guardianConsentAccept')}</span>
      </label>
      <DataUseConsentBox checked={dataOk} onChange={setDataOk} idPrefix="child" forChild />
      {error ? <Notice tone="error">{error}</Notice> : null}
      <div><Button type="submit" disabled={save.isPending}><Baby aria-hidden /> {save.isPending ? t('saving') : t('registerChild')}</Button></div>
    </form>
  );
}

function AddCaregiver({ onDone }: { onDone: () => void }) {
  const t = useT(text);
  const consent = useGuardianConsent();
  const [phone, setPhone] = useState('');
  const [relationship, setRelationship] = useState<GuardianRelationship>('spouse');
  const [scope, setScope] = useState<'booking' | 'full'>('booking');
  const [ok, setOk] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const save = useMutation({ mutationFn: addCaregiver });
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const normalized = normalizeRwandaPhone(phone);
    if (!normalized) return setError(t('errPhone'));
    if (!ok || !consent.data) return setError(t('errConsent'));
    save.mutate(
      { phoneNumber: normalized, relationship, scope, consent: { accepted: true, version: consent.data.version } },
      {
        onSuccess: () => {
          toast.success(t('caregiverAdded'));
          setPhone('');
          setOk(false);
          onDone();
        },
        onError: (err) => setError(errorText(err, t('caregiverFailed'))),
      },
    );
  };
  return (
    <form onSubmit={submit} className="grid gap-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="grid gap-1.5"><span className="text-sm font-medium text-slate-700">{t('caregiverPhone')}</span><Input className="h-11" type="tel" placeholder="078 123 4567" value={phone} onChange={(e) => setPhone(e.target.value)} required /></label>
        <label className="grid gap-1.5">
          <span className="text-sm font-medium text-slate-700">{t('theyAreMy')}</span>
          <select className={selectClass} value={relationship} onChange={(e) => setRelationship(e.target.value as GuardianRelationship)}>
            {(['spouse', 'parent', 'child', 'sibling', 'guardian', 'other'] as const).map((r) => <option key={r} value={r}>{t(REL_KEY[r])}</option>)}
          </select>
        </label>
        <label className="grid gap-1.5">
          <span className="text-sm font-medium text-slate-700">{t('whatTheyCanDo')}</span>
          <select className={selectClass} value={scope} onChange={(e) => setScope(e.target.value as 'booking' | 'full')}>
            <option value="booking">{t('scopeBookingLong')}</option>
            <option value="full">{t('scopeFullLong')}</option>
          </select>
        </label>
      </div>
      <p className="text-xs text-muted-foreground">{t('caregiverNeedsAccount')}</p>
      <label className="flex cursor-pointer items-start gap-3 text-sm">
        <input type="checkbox" className="mt-0.5 size-5 shrink-0" checked={ok} onChange={(e) => setOk(e.target.checked)} />
        <span>{t('caregiverConsentAccept')}</span>
      </label>
      {error ? <Notice tone="error">{error}</Notice> : null}
      <div><Button type="submit" disabled={save.isPending}><UserPlus aria-hidden /> {save.isPending ? t('saving') : t('addCaregiver')}</Button></div>
    </form>
  );
}

export default function FamilyPage() {
  const t = useT(text);
  const qc = useQueryClient();
  const dependents = useQuery({ queryKey: ['patient', 'dependents'], queryFn: myDependents });
  const guardians = useQuery({ queryKey: ['patient', 'guardians'], queryFn: () => myGuardians(false) });
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ['patient', 'dependents'] });
    qc.invalidateQueries({ queryKey: ['patient', 'guardians'] });
  };
  const end = useMutation({
    mutationFn: (g: Guardianship) => endGuardianship(g.guardianshipId),
    onSuccess: () => {
      toast.success(t('accessEnded'));
      refresh();
    },
    onError: (err) => toast.error(errorText(err, t('endFailed'))),
  });
  const onEnd = (g: Guardianship) => {
    if (window.confirm(t('confirmEnd', { name: g.patientName ?? g.name }))) end.mutate(g);
  };

  return (
    <div className="space-y-6">
      <PageHeader title={t('familyTitle')} description={t('familyDescription')} />

      <Section title={t('peopleICareFor')} description={t('peopleICareForHint')} flush>
        {dependents.isLoading ? (
          <div className="p-5"><Loading /></div>
        ) : dependents.error ? (
          <ErrorState message={errorText(dependents.error, t('loadFailed'))} onRetry={() => dependents.refetch()} />
        ) : !(dependents.data ?? []).filter((g) => g.status === 'active').length ? (
          <Empty icon={Users}>{t('noDependents')}</Empty>
        ) : (
          <ul className="divide-y divide-border">
            {(dependents.data ?? []).filter((g) => g.status === 'active').map((g) => <PersonRow key={g.guardianshipId} g={g} mine onEnd={onEnd} />)}
          </ul>
        )}
      </Section>

      <Section title={t('registerChildTitle')} description={t('registerChildHint')}>
        <RegisterChild onDone={refresh} />
      </Section>

      <Section title={t('myCarers')} description={t('myCarersHint')} flush>
        {guardians.isLoading ? (
          <div className="p-5"><Loading /></div>
        ) : guardians.error ? (
          <ErrorState message={errorText(guardians.error, t('loadFailed'))} onRetry={() => guardians.refetch()} />
        ) : !(guardians.data ?? []).length ? (
          <Empty icon={HeartHandshake}>{t('noCarers')}</Empty>
        ) : (
          <ul className="divide-y divide-border">
            {(guardians.data ?? []).map((g) => <PersonRow key={g.guardianshipId} g={g} mine={false} onEnd={onEnd} />)}
          </ul>
        )}
      </Section>

      <Section title={t('addCaregiverTitle')} description={t('addCaregiverHint')}>
        <AddCaregiver onDone={refresh} />
      </Section>
    </div>
  );
}
