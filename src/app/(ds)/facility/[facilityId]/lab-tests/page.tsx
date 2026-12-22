'use client';

import { useState } from 'react';
import { FlaskConical } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { DataTable, Empty, Loading, Notice, Section, StatusBadge, errorText, formatRwf } from '@/components/dashboard/common';
import { LABEL, useWorkspace } from '@/components/facility/ops/shared';
import { fail, run } from '@/components/pharmacy-lab/shared';
import { useLabTests, usePLMutation } from '@/hooks/usePharmacyLab';
import * as PL from '@/lib/api/pharmacy-lab';
import type { LabTest, LabTestInput } from '@/types/pharmacy-lab';

// LAB02: tests this laboratory offers. A platform admin approves each one before doctors can order it.

type Form = { code: string; name: string; specimenType: string; unit: string; referenceRange: string; turnaroundHours: string; price: string };
const EMPTY: Form = { code: '', name: '', specimenType: '', unit: '', referenceRange: '', turnaroundHours: '', price: '0' };
const toForm = (t: LabTest): Form => ({
  code: t.code, name: t.name, specimenType: t.specimenType, unit: t.unit ?? '', referenceRange: t.referenceRange ?? '',
  turnaroundHours: t.turnaroundHours ? String(t.turnaroundHours) : '', price: String(Number(t.price)),
});
const toBody = (f: Form): LabTestInput => ({
  code: f.code.trim(), name: f.name.trim(), specimenType: f.specimenType.trim(), unit: f.unit.trim() || null,
  referenceRange: f.referenceRange.trim() || null, turnaroundHours: f.turnaroundHours ? Number(f.turnaroundHours) : null, price: Number(f.price) || 0,
});

export default function LabTestsPage() {
  const { facilityId, role } = useWorkspace();
  const tests = useLabTests(facilityId);
  const canEdit = role === 'lab_technician' || role === 'facility_admin' || role === 'platform_admin';
  const create = usePLMutation((body: LabTestInput) => PL.createLabTest(facilityId, body));
  const update = usePLMutation(({ testId, body }: { testId: string; body: Partial<LabTestInput> }) => PL.updateLabTest(facilityId, testId, body));
  const submit = usePLMutation((testId: string) => PL.submitLabTest(facilityId, testId));
  const retire = usePLMutation((testId: string) => PL.retireLabTest(facilityId, testId));
  const [editing, setEditing] = useState<LabTest | 'new' | null>(null);
  const [form, setForm] = useState<Form>(EMPTY);
  const [showRetired, setShowRetired] = useState(false);

  const original = editing && editing !== 'new' ? toForm(editing) : null;
  const sendsBack = editing && editing !== 'new' && editing.status === 'approved' && (Object.keys(form) as (keyof Form)[]).some((k) => original![k] !== form[k]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const body = toBody(form);
    if (!body.code || body.name.length < 1 || !body.specimenType) return fail('Enter the code, name and specimen type.');
    if (editing === 'new') {
      const r = await run(create.mutateAsync(body), 'Saved as a draft. Submit it for approval when ready.');
      if (r) setEditing(null);
    } else if (editing) {
      const changed = Object.fromEntries((Object.keys(form) as (keyof Form)[]).filter((k) => original![k] !== form[k]).map((k) => [k, body[k as keyof LabTestInput]]));
      if (!Object.keys(changed).length) return setEditing(null);
      const r = await run(update.mutateAsync({ testId: editing.testId, body: changed }), sendsBack ? 'Saved. The test went back for approval.' : 'Saved');
      if (r) setEditing(null);
    }
  };

  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((s) => ({ ...s, [k]: e.target.value }));
  const list = (tests.data ?? []).filter((t) => showRetired || t.status !== 'retired');

  return (
    <div className="space-y-6">
      {editing ? (
        <Section title={editing === 'new' ? 'New test' : `Edit ${editing.name}`}>
          <form onSubmit={save} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <label className="space-y-1.5"><span className={LABEL}>Code</span><Input value={form.code} onChange={set('code')} maxLength={30} /></label>
            <label className="space-y-1.5"><span className={LABEL}>Name</span><Input value={form.name} onChange={set('name')} maxLength={150} /></label>
            <label className="space-y-1.5"><span className={LABEL}>Specimen type</span><Input value={form.specimenType} onChange={set('specimenType')} maxLength={50} placeholder="blood, urine…" /></label>
            <label className="space-y-1.5"><span className={LABEL}>Unit (optional)</span><Input value={form.unit} onChange={set('unit')} maxLength={30} /></label>
            <label className="space-y-1.5"><span className={LABEL}>Reference range (optional)</span><Input value={form.referenceRange} onChange={set('referenceRange')} maxLength={200} /></label>
            <label className="space-y-1.5"><span className={LABEL}>Turnaround (hours)</span><Input type="number" min={1} value={form.turnaroundHours} onChange={set('turnaroundHours')} /></label>
            <label className="space-y-1.5"><span className={LABEL}>Price (RWF)</span><Input type="number" min={0} value={form.price} onChange={set('price')} /></label>
            {sendsBack ? (
              <Notice tone="warning" className="sm:col-span-2 lg:col-span-3">
                This test is approved. Saving a change sends it back for approval, and doctors cannot order it until a platform admin approves it again.
              </Notice>
            ) : null}
            <div className="flex justify-end gap-2 sm:col-span-2 lg:col-span-3">
              <Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
              <Button type="submit" disabled={create.isPending || update.isPending}>Save</Button>
            </div>
          </form>
        </Section>
      ) : null}

      <Section
        flush
        title="Test catalogue"
        description="Doctors can order only approved tests."
        action={
          <span className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => setShowRetired((v) => !v)}>{showRetired ? 'Hide retired' : 'Show retired'}</Button>
            {canEdit ? <Button size="sm" onClick={() => { setEditing('new'); setForm(EMPTY); }}>New test</Button> : null}
          </span>
        }
      >
        {tests.isLoading ? (
          <div className="p-5"><Loading /></div>
        ) : tests.error ? (
          <div className="p-5"><Notice tone="error">{errorText(tests.error, 'Tests could not be loaded.')}</Notice></div>
        ) : !list.length ? (
          <Empty icon={FlaskConical}>No tests yet.</Empty>
        ) : (
          <DataTable>
            <thead><tr><th>Test</th><th>Specimen</th><th>Unit / range</th><th>Turnaround</th><th>Price</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>
              {list.map((t) => (
                <tr key={t.testId}>
                  <td>
                    <div className="font-medium text-slate-900">{t.name}</div>
                    <div className="font-mono text-xs text-muted-foreground">{t.code}</div>
                    {t.status === 'rejected' && t.reviewNote ? <div className="text-xs text-rose-700">Rejected: {t.reviewNote}</div> : null}
                  </td>
                  <td className="capitalize">{t.specimenType}</td>
                  <td>{[t.unit, t.referenceRange].filter(Boolean).join(' · ') || '—'}</td>
                  <td>{t.turnaroundHours ? `${t.turnaroundHours} h` : '—'}</td>
                  <td className="whitespace-nowrap">{formatRwf(t.price)}</td>
                  <td><StatusBadge value={t.status} /></td>
                  <td className="text-right">
                    {canEdit && t.status !== 'retired' ? (
                      <span className="inline-flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => { setEditing(t); setForm(toForm(t)); }}>Edit</Button>
                        {t.status === 'draft' ? <Button size="sm" disabled={submit.isPending} onClick={() => run(submit.mutateAsync(t.testId), 'Sent for approval')}>Submit</Button> : null}
                        <Button size="sm" variant="ghost" disabled={retire.isPending}
                          onClick={() => window.confirm(`Retire ${t.name}? Doctors can no longer order it.`) && run(retire.mutateAsync(t.testId), 'Retired')}>Retire</Button>
                      </span>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        )}
      </Section>
    </div>
  );
}
