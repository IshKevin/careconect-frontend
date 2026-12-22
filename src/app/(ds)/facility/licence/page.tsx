'use client';

import { useState } from 'react';
import { BadgeCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { DataTable, Empty, Loading, Notice, PageHeader, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { fail, run } from '@/components/pharmacy-lab/shared';
import { useClinicalMutation, useMyProfessional } from '@/hooks/useClinical';
import { submitCredential } from '@/lib/api/clinical';
import { CREDENTIAL_LABEL, type CredentialInput, type CredentialKind } from '@/types/clinical';

// Section 10: pharmacists and laboratory technicians hold a staff account and their own licence.
// A platform admin verifies it before they can verify, dispense, or enter and release results.

const KINDS: CredentialKind[] = ['pharmacy_licence', 'laboratory_licence'];

export default function StaffLicencePage() {
  const me = useMyProfessional();
  const submit = useClinicalMutation((input: CredentialInput) => submitCredential(input));
  const [form, setForm] = useState({ kind: 'pharmacy_licence' as CredentialKind, number: '', issuer: '', expiresOn: '' });

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.number.trim() || !form.issuer.trim() || !form.expiresOn) return fail('Enter the number, issuer and expiry date.');
    const r = await run(submit.mutateAsync({ kind: form.kind, number: form.number.trim(), issuer: form.issuer.trim(), expiresOn: form.expiresOn }), 'Submitted. A platform admin will verify it.');
    if (r) setForm({ ...form, number: '', issuer: '', expiresOn: '' });
  };

  const licences = (me.data?.credentials ?? []).filter((c) => KINDS.includes(c.kind));

  return (
    <div className="space-y-6">
      <PageHeader title="My licence" description="Pharmacists and laboratory technicians need a verified licence before they can verify, dispense, or enter and release results." />
      <Section flush title="Licences you submitted">
        {me.isLoading ? <div className="p-5"><Loading /></div> : me.error ? <div className="p-5"><Notice tone="error">{errorText(me.error)}</Notice></div> : !licences.length ? (
          <Empty icon={BadgeCheck}>You have not submitted a licence.</Empty>
        ) : (
          <DataTable>
            <thead><tr><th>Licence</th><th>Number</th><th>Issued by</th><th>Expires</th><th>Status</th></tr></thead>
            <tbody>
              {licences.map((c) => {
                const expired = c.expiresOn && c.expiresOn < new Date().toISOString().slice(0, 10);
                return (
                  <tr key={c.credentialId}>
                    <td>{CREDENTIAL_LABEL[c.kind]}</td>
                    <td className="font-mono">{c.number}</td>
                    <td>{c.issuer}</td>
                    <td className={expired ? 'text-rose-700' : undefined}>{c.expiresOn ?? '—'}{expired ? ' (expired)' : ''}</td>
                    <td><StatusBadge value={c.status} />{c.reviewNotes ? <div className="text-xs text-muted-foreground">{c.reviewNotes}</div> : null}</td>
                  </tr>
                );
              })}
            </tbody>
          </DataTable>
        )}
      </Section>
      <Section title="Submit a licence" description="Submit a new one when yours is renewed.">
        <form onSubmit={save} className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1 text-sm">
            <span className="font-medium">Licence</span>
            <select className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm" value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value as CredentialKind })}>
              {KINDS.map((k) => <option key={k} value={k}>{CREDENTIAL_LABEL[k]}</option>)}
            </select>
          </label>
          <label className="space-y-1 text-sm"><span className="font-medium">Number</span><Input value={form.number} onChange={(e) => setForm({ ...form, number: e.target.value })} maxLength={100} /></label>
          <label className="space-y-1 text-sm"><span className="font-medium">Issued by</span><Input value={form.issuer} onChange={(e) => setForm({ ...form, issuer: e.target.value })} maxLength={200} /></label>
          <label className="space-y-1 text-sm"><span className="font-medium">Expires on</span><Input type="date" value={form.expiresOn} onChange={(e) => setForm({ ...form, expiresOn: e.target.value })} /></label>
          <div className="sm:col-span-2"><Button type="submit" disabled={submit.isPending}>Submit for verification</Button></div>
        </form>
      </Section>
    </div>
  );
}
