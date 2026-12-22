'use client';

import { useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { Landmark, Plus } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { DataTable, Empty, Loading, Notice, PageHeader, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { Field, FormDialog, SELECT, fieldProps, type FieldErrors } from '@/components/coordination/shared';
import { useAdminInsurers, useCoordinationMutation, usePartners } from '@/hooks/useCoordination';
import * as CC from '@/lib/api/coordination';
import { INSURER_KINDS, type Insurer, type InsurerInput, type InsurerKind } from '@/types/coordination';

// CC08: the insurers patients choose from. An insurer linked to an active eligibility partner can be
// asked directly ("Check with insurer"); otherwise staff confirm coverage by phone, portal or card.

export default function InsurersPage() {
  const { data, isLoading, error } = useAdminInsurers();
  const [editing, setEditing] = useState<Insurer | 'new' | null>(null);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Insurers"
        description="Patients choose their insurer from this list. Inactive insurers are hidden from patients."
        actions={<Button onClick={() => setEditing('new')}><Plus /> Add an insurer</Button>}
      />
      {isLoading ? <Loading rows={4} /> : error || !data ? (
        <Notice tone="error">{errorText(error, 'Insurers could not be loaded.')}</Notice>
      ) : !data.length ? (
        <Empty icon={Landmark}>No insurers yet.</Empty>
      ) : (
        <Section flush title="Insurers">
          <DataTable>
            <thead>
              <tr><th>Name</th><th>Kind</th><th>Shown to patients</th><th>Eligibility check</th><th><span className="sr-only">Actions</span></th></tr>
            </thead>
            <tbody>
              {data.map((i) => (
                <tr key={i.insurerId}>
                  <td className="font-medium text-slate-900">{i.name}</td>
                  <td>{INSURER_KINDS[i.kind] ?? i.kind}</td>
                  <td><StatusBadge value={i.active ? 'active' : 'inactive'} label={i.active ? 'Yes' : 'No (inactive)'} /></td>
                  <td className="text-sm">
                    {i.eligibilityPartnerName ? (
                      <span>
                        {i.eligibilityPartnerName}{' '}
                        <StatusBadge value={i.eligibilityIntegrationActive ? 'active' : 'draft'} label={i.eligibilityIntegrationActive ? 'connected' : 'partner not active'} />
                      </span>
                    ) : (
                      <span className="text-muted-foreground">None: staff confirm by hand</span>
                    )}
                  </td>
                  <td className="text-right"><Button size="sm" variant="outline" onClick={() => setEditing(i)}>Edit</Button></td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        </Section>
      )}
      {editing ? <InsurerDialog insurer={editing === 'new' ? null : editing} onClose={() => setEditing(null)} /> : null}
    </div>
  );
}

function InsurerDialog({ insurer, onClose }: { insurer: Insurer | null; onClose: () => void }) {
  const partners = usePartners('insurance_eligibility');
  const [form, setForm] = useState<InsurerInput>({
    name: insurer?.name ?? '',
    kind: insurer?.kind ?? 'private',
    active: insurer?.active ?? true,
    eligibilityPartnerId: insurer?.eligibilityPartnerId ?? null,
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const save = useCoordinationMutation((body: InsurerInput) => (insurer ? CC.updateInsurer(insurer.insurerId, body) : CC.createInsurer(body)));

  const submit = async () => {
    const e: FieldErrors = {};
    if (form.name.trim().length < 2) e.name = 'Give the insurer’s name.';
    setErrors(e);
    if (Object.keys(e).length) return;
    setError(null);
    try {
      await save.mutateAsync({ ...form, name: form.name.trim() });
      toast.success(insurer ? 'Insurer saved' : 'Insurer added');
      onClose();
    } catch (err) {
      setError(errorText(err));
    }
  };

  return (
    <FormDialog open onOpenChange={(o) => !o && onClose()} title={insurer ? `Edit ${insurer.name}` : 'Add an insurer'} busy={save.isPending} error={error} onSubmit={submit}>
      <Field id="i-name" label="Name" error={errors.name}>
        <Input {...fieldProps('i-name', errors.name)} maxLength={200} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoFocus />
      </Field>
      <Field id="i-kind" label="Kind">
        <select id="i-kind" className={SELECT} value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value as InsurerKind })}>
          {Object.entries(INSURER_KINDS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </Field>
      <Field
        id="i-partner"
        label="Eligibility service"
        hint={<>Partners are registered under <Link className="underline" href="/admin/integrations">Outside partners</Link>. Only an active partner is used.</>}
      >
        <select {...fieldProps('i-partner', undefined, true)} className={SELECT} value={form.eligibilityPartnerId ?? ''}
          onChange={(e) => setForm({ ...form, eligibilityPartnerId: e.target.value || null })}>
          <option value="">None: staff confirm coverage by hand</option>
          {(partners.data ?? []).map((p) => (
            <option key={p.partnerId} value={p.partnerId}>{p.name} ({p.status})</option>
          ))}
        </select>
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={form.active ?? true} onChange={(e) => setForm({ ...form, active: e.target.checked })} />
        Shown to patients (active)
      </label>
    </FormDialog>
  );
}
