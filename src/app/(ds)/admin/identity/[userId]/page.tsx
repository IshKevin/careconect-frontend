'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { toast } from 'sonner';
import { ArrowLeft, IdCard } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Empty, Loading, Notice, PageHeader, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { Field, ReasonDialog, SELECT, fieldProps, when, type FieldErrors } from '@/components/coordination/shared';
import { Facts } from '@/components/platform/shared';
import { useAdminPerson, useCoordinationMutation, useIdentity, usePartners } from '@/hooks/useCoordination';
import { useAuth } from '@/lib/api/auth';
import * as CC from '@/lib/api/coordination';
import { DOCUMENT_TYPES, type DocumentType, type IdentityCheck, type IdentityDetail } from '@/types/coordination';

// CC12: a person's identity checks. The document number is never stored or shown: only its last
// four characters. A person counts as verified only while their latest unrevoked check says so.

const STATUS_TEXT: Record<IdentityDetail['status'], string> = { verified: 'Verified', not_verified: 'Not verified', not_checked: 'Not checked' };
const RESULT_TEXT: Record<IdentityCheck['result'], string> = { verified: 'Matched', not_matched: 'Did not match', error: 'Check failed' };
const masked = (last4: string | null) => (last4 ? `•••• ${last4}` : '—');
const normalise = (n: string) => n.replace(/[\s-]/g, '').toUpperCase();
const docError = (n: string) => {
  const v = normalise(n);
  return v.length < 5 || v.length > 30 || !/^[A-Z0-9]+$/.test(v) ? 'Enter the number as printed: 5 to 30 letters and digits.' : undefined;
};

export default function IdentityPage() {
  const { userId } = useParams<{ userId: string }>();
  const { user } = useAuth();
  const person = useAdminPerson(userId);
  const { data, isLoading, error } = useIdentity(userId);
  const [revoking, setRevoking] = useState<IdentityCheck | null>(null);
  const revoke = useCoordinationMutation(({ id, reason }: { id: string; reason: string }) => CC.revokeIdentityCheck(id, reason));
  const self = user?.userId === userId;

  return (
    <div className="space-y-6">
      <Link href="/admin/users" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-slate-900">
        <ArrowLeft className="size-4" /> Users
      </Link>
      <PageHeader
        title={`Identity: ${person.data?.name ?? 'user'}`}
        description={person.data ? `${person.data.email} · ${person.data.userType.replace(/_/g, ' ')}` : `User ${userId}`}
      />
      {isLoading ? <Loading rows={3} /> : error || !data ? (
        <Notice tone="error">{errorText(error, 'Identity checks could not be loaded.')}</Notice>
      ) : (
        <>
          <Section title="Status">
            <Facts
              rows={[
                ['Identity', <StatusBadge key="s" value={data.status} label={STATUS_TEXT[data.status]} />],
                ['Latest check', data.latestResult ? RESULT_TEXT[data.latestResult] : 'None'],
                ['Document', data.documentType ? `${DOCUMENT_TYPES[data.documentType]} ${masked(data.documentLast4)}` : '—'],
                ['Verified', data.verifiedAt ? `${when(data.verifiedAt)} · ${data.source === 'integration' ? `by ${data.partnerName ?? 'identity provider'}` : 'document seen by an admin'}` : '—'],
              ]}
            />
          </Section>

          {self ? (
            <Notice tone="info">You cannot check your own identity. Another admin must do it.</Notice>
          ) : (
            <div className="grid gap-6 lg:grid-cols-2">
              <ManualCheck userId={userId} />
              <ProviderCheck userId={userId} />
            </div>
          )}

          <Section flush title="Checks" description="Newest first. A revoked check no longer counts.">
            {!data.checks.length ? (
              <Empty icon={IdCard}>No identity checks yet.</Empty>
            ) : (
              <ul className="divide-y divide-border">
                {data.checks.map((c) => (
                  <li key={c.verificationId} className="flex flex-wrap items-start justify-between gap-3 px-5 py-3 text-sm">
                    <div className="min-w-0 space-y-0.5">
                      <p className="flex flex-wrap items-center gap-2 font-medium text-slate-900">
                        {DOCUMENT_TYPES[c.documentType]} {masked(c.documentLast4)}
                        <StatusBadge value={c.result} label={RESULT_TEXT[c.result]} />
                        {c.revokedAt ? <StatusBadge value="revoked" /> : null}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {c.source === 'integration' ? `Asked ${c.partnerName ?? 'identity provider'}` : 'Document seen by an admin'} · {when(c.checkedAt)}
                        {c.reference ? ` · ref ${c.reference}` : ''}
                      </p>
                      {c.note ? <p className="text-xs text-slate-700">{c.note}</p> : null}
                      {c.revokedAt ? <p className="text-xs text-rose-700">Revoked {when(c.revokedAt)}: {c.revokeReason}</p> : null}
                    </div>
                    {!c.revokedAt ? <Button size="sm" variant="outline" onClick={() => setRevoking(c)}>Revoke</Button> : null}
                  </li>
                ))}
              </ul>
            )}
          </Section>
        </>
      )}

      <ReasonDialog
        open={!!revoking}
        onOpenChange={(o) => !o && setRevoking(null)}
        title="Revoke this check"
        description="The check stays in the history but no longer counts. If it was the one that verified this person, they are no longer verified."
        submitLabel="Revoke"
        destructive
        onConfirm={async (reason) => {
          if (!revoking) return;
          await revoke.mutateAsync({ id: revoking.verificationId, reason });
          toast.success('Check revoked');
        }}
      />
    </div>
  );
}

function DocumentFields({ prefix, type, number, onType, onNumber, errors }: {
  prefix: string; type: DocumentType; number: string; onType: (t: DocumentType) => void; onNumber: (n: string) => void; errors: FieldErrors;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Field id={`${prefix}-type`} label="Document">
        <select id={`${prefix}-type`} className={SELECT} value={type} onChange={(e) => onType(e.target.value as DocumentType)}>
          {Object.entries(DOCUMENT_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </Field>
      <Field id={`${prefix}-number`} label="Document number" hint="Only the last 4 characters are kept." error={errors.number}>
        <Input {...fieldProps(`${prefix}-number`, errors.number, true)} autoComplete="off" spellCheck={false} maxLength={40} value={number} onChange={(e) => onNumber(e.target.value)} />
      </Field>
    </div>
  );
}

function ManualCheck({ userId }: { userId: string }) {
  const [type, setType] = useState<DocumentType>('national_id');
  const [number, setNumber] = useState('');
  const [result, setResult] = useState<'verified' | 'not_matched'>('verified');
  const [reference, setReference] = useState('');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const record = useCoordinationMutation(() =>
    CC.recordIdentityCheck(userId, { documentType: type, documentNumber: number.trim(), result, reference: reference.trim() || undefined, note: note.trim() || undefined }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: FieldErrors = {};
    const ne = docError(number);
    if (ne) errs.number = ne;
    if (result === 'not_matched' && !note.trim()) errs.note = 'Say what did not match.';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setError(null);
    try {
      await record.mutateAsync(undefined);
      toast.success('Check recorded');
      setNumber('');
      setReference('');
      setNote('');
    } catch (err) {
      setError(errorText(err));
    }
  };

  return (
    <Section title="Record a document check" description="You saw the person’s document yourself.">
      <form noValidate onSubmit={submit} className="space-y-3">
        <DocumentFields prefix="m" type={type} number={number} onType={setType} onNumber={setNumber} errors={errors} />
        <fieldset className="space-y-1 text-sm">
          <legend className="font-medium text-slate-700">Result</legend>
          <div className="flex flex-wrap gap-4">
            <label className="flex items-center gap-2"><input type="radio" name="m-result" checked={result === 'verified'} onChange={() => setResult('verified')} /> Matches the person</label>
            <label className="flex items-center gap-2"><input type="radio" name="m-result" checked={result === 'not_matched'} onChange={() => setResult('not_matched')} /> Does not match</label>
          </div>
        </fieldset>
        <Field id="m-ref" label="Reference (optional)" hint="For example the file or ticket number.">
          <Input {...fieldProps('m-ref', undefined, true)} maxLength={200} value={reference} onChange={(e) => setReference(e.target.value)} />
        </Field>
        <Field id="m-note" label={result === 'not_matched' ? 'What did not match (required)' : 'Note (optional)'} error={errors.note}>
          <Textarea {...fieldProps('m-note', errors.note)} rows={2} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
        </Field>
        {error ? <Notice tone="error">{error}</Notice> : null}
        <Button type="submit" disabled={record.isPending}>{record.isPending ? 'Saving…' : 'Record check'}</Button>
      </form>
    </Section>
  );
}

function ProviderCheck({ userId }: { userId: string }) {
  const partners = usePartners('identity');
  const active = (partners.data ?? []).filter((p) => p.status === 'active');
  const [partnerId, setPartnerId] = useState('');
  const [type, setType] = useState<DocumentType>('national_id');
  const [number, setNumber] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const check = useCoordinationMutation(() => CC.providerIdentityCheck(userId, { partnerId, documentType: type, documentNumber: number.trim() }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: FieldErrors = {};
    if (!partnerId) errs.partner = 'Choose an identity provider.';
    const ne = docError(number);
    if (ne) errs.number = ne;
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setError(null);
    try {
      const detail = await check.mutateAsync(undefined);
      const latest = detail.checks[0];
      if (latest?.result === 'error') toast.error(`The provider could not be reached: ${latest.note ?? 'no answer'}. Nothing was verified.`);
      else toast.success(latest?.result === 'verified' ? 'The provider confirmed the document' : 'The provider said the document does not match');
      setNumber('');
    } catch (err) {
      setError(errorText(err));
    }
  };

  return (
    <Section title="Ask an identity provider" description="Sends the document number, name and date of birth to an approved provider.">
      {partners.isLoading ? <Loading rows={2} /> : !active.length ? (
        <Notice tone="info">No identity provider is active. Record a document check instead.</Notice>
      ) : (
        <form noValidate onSubmit={submit} className="space-y-3">
          <Field id="pc-partner" label="Provider" error={errors.partner}>
            <select {...fieldProps('pc-partner', errors.partner)} className={SELECT} value={partnerId} onChange={(e) => setPartnerId(e.target.value)}>
              <option value="">Choose a provider</option>
              {active.map((p) => <option key={p.partnerId} value={p.partnerId}>{p.name}{p.secretConfigured ? '' : ' (secret not set on the server)'}</option>)}
            </select>
          </Field>
          <DocumentFields prefix="pc" type={type} number={number} onType={setType} onNumber={setNumber} errors={errors} />
          {error ? <Notice tone="error">{error}</Notice> : null}
          <Button type="submit" disabled={check.isPending}>{check.isPending ? 'Asking…' : 'Run check'}</Button>
        </form>
      )}
    </Section>
  );
}
