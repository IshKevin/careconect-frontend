'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Plus, ShieldCheck, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Empty, Loading, Notice, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { useClinicalMutation, useMedicines, usePrescriptions } from '@/hooks/useClinical';
import { cancelPrescription, createPrescription, signPrescription, updatePrescription } from '@/lib/api/clinical';
import type { Prescription, PrescriptionItem, PrescriptionItemInput } from '@/types/clinical';
import { ReasonAction, day, field, httpStatus, runWith, when } from './shared';

// CL12/CL13: prescriptions from the approved medicines list. A draft can be changed by its author;
// signing needs the password again and seals the content. After that it can only be cancelled.

export const itemLine = (i: PrescriptionItem) =>
  `${i.name} ${i.strength} ${i.form} (${i.route}) · ${i.dose}, ${i.frequency}, ${i.durationDays} day${i.durationDays === 1 ? '' : 's'} · quantity ${i.quantity}`;

export default function PrescriptionsSection({ patientUserId, caseId, canWrite }: { patientUserId: string; caseId?: string; canWrite: boolean }) {
  const { data, isLoading, error } = usePrescriptions(patientUserId);
  const [adding, setAdding] = useState(false);
  const create = useClinicalMutation((input: { items: PrescriptionItemInput[]; notes?: string }) => createPrescription(patientUserId, { ...input, caseId }));

  return (
    <Section
      title="Prescriptions"
      description="Drafts are visible only to you until you sign them."
      action={canWrite && !adding ? <Button size="sm" onClick={() => setAdding(true)}><Plus className="size-4" /> New prescription</Button> : null}
    >
      <div className="space-y-4">
        {adding ? (
          <PrescriptionForm
            onCancel={() => setAdding(false)}
            onSubmit={(input) => runWith(create.mutateAsync(input), 'Draft saved. Check it, then sign it.', () => setAdding(false))}
          />
        ) : null}
        {error ? <Notice tone="error">{errorText(error)}</Notice> : null}
        {isLoading ? (
          <Loading rows={2} />
        ) : !data?.length ? (
          <Empty>No prescriptions.</Empty>
        ) : (
          <ul className="divide-y divide-border">
            {data.map((p) => <PrescriptionItemView key={p.prescriptionId} p={p} canWrite={canWrite} />)}
          </ul>
        )}
      </div>
    </Section>
  );
}

function PrescriptionItemView({ p, canWrite }: { p: Prescription; canWrite: boolean }) {
  const [editing, setEditing] = useState(false);
  const [signing, setSigning] = useState(false);
  const [password, setPassword] = useState('');
  const [signError, setSignError] = useState<string | null>(null);
  const update = useClinicalMutation((input: { items: PrescriptionItemInput[]; notes?: string }) => updatePrescription(p.prescriptionId, input));
  const sign = useClinicalMutation((pw: string) => signPrescription(p.prescriptionId, pw));
  const cancel = useClinicalMutation((reason: string) => cancelPrescription(p.prescriptionId, reason));

  const submitSign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return setSignError('Enter your password');
    setSignError(null);
    try {
      await sign.mutateAsync(password);
      toast.success('Prescription signed');
      setSigning(false);
      setPassword('');
    } catch (err) {
      // 401: wrong password. Shown next to the field instead of signing the user out.
      setSignError(httpStatus(err) === 401 ? 'Password is not correct' : errorText(err));
    }
  };

  return (
    <li className="space-y-2 py-3 text-sm first:pt-0 last:pb-0">
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <StatusBadge value={p.status} />
        {p.status !== 'draft' ? <StatusBadge value={p.integrity} /> : null}
        <span className="font-medium text-slate-900">{p.prescriber.name ?? 'Doctor'}</span>
        <span>{p.signedAt ? `Signed ${when(p.signedAt)}` : `Drafted ${when(p.createdAt)}`}</span>
        {p.validUntil ? <span>Valid until {day(p.validUntil)}</span> : null}
        {p.verificationCode ? <span className="font-mono font-semibold tracking-wider text-slate-900">Code {p.verificationCode}</span> : null}
      </div>
      {p.integrity === 'tampered' ? <Notice tone="error">This prescription failed its integrity check. Do not use it; report it to an administrator.</Notice> : null}
      {editing ? (
        <PrescriptionForm
          initial={p}
          onCancel={() => setEditing(false)}
          onSubmit={(input) => runWith(update.mutateAsync(input), 'Draft updated', () => setEditing(false))}
        />
      ) : (
        <>
          <ul className="list-disc space-y-0.5 pl-5 text-slate-800">
            {p.items.map((i, k) => (
              <li key={k}>
                {itemLine(i)}
                {i.instructions ? <span className="block text-xs text-muted-foreground">{i.instructions}</span> : null}
              </li>
            ))}
          </ul>
          {p.notes ? <p className="text-slate-700">Notes: {p.notes}</p> : null}
          {p.status === 'cancelled' ? <p className="text-xs text-rose-700">Cancelled {when(p.cancelledAt)}: {p.cancelReason}</p> : null}
          <p className="text-[11px] text-muted-foreground">Medicines list {p.catalogVersion}</p>
        </>
      )}

      {canWrite && p.status === 'draft' && !editing ? (
        signing ? (
          <form onSubmit={submitSign} className="max-w-sm space-y-2 rounded-lg border border-border bg-slate-50/60 p-3">
            <p className="text-xs text-slate-700">Signing makes the prescription final and gives it a verification code. Enter your password to sign.</p>
            <input type="password" autoComplete="current-password" className={field} value={password} onChange={(e) => setPassword(e.target.value)} aria-label="Your password" />
            {signError ? <p className="text-xs font-medium text-rose-700" role="alert">{signError}</p> : null}
            <div className="flex gap-2">
              <Button type="submit" size="sm" disabled={sign.isPending}><ShieldCheck className="size-4" /> Sign</Button>
              <Button type="button" size="sm" variant="ghost" onClick={() => setSigning(false)}>Cancel</Button>
            </div>
          </form>
        ) : (
          <div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={() => setSigning(true)}><ShieldCheck className="size-4" /> Sign</Button>
            <Button size="sm" variant="outline" onClick={() => setEditing(true)}>Edit draft</Button>
            <ReasonAction label="Discard draft" prompt="Reason" variant="ghost" onSubmit={(r) => runWith(cancel.mutateAsync(r), 'Draft discarded')} />
          </div>
        )
      ) : null}
      {canWrite && p.status === 'signed' ? (
        <ReasonAction label="Cancel prescription" prompt="Why are you cancelling it?" variant="destructive" onSubmit={(r) => runWith(cancel.mutateAsync(r), 'Prescription cancelled')} />
      ) : null}
    </li>
  );
}

type Row = { medicineCode: string; dose: string; frequency: string; durationDays: string; quantity: string; instructions: string };
const emptyRow: Row = { medicineCode: '', dose: '', frequency: '', durationDays: '', quantity: '', instructions: '' };

function PrescriptionForm({
  initial,
  onSubmit,
  onCancel,
}: {
  initial?: Prescription;
  onSubmit: (input: { items: PrescriptionItemInput[]; notes?: string }) => Promise<unknown>;
  onCancel: () => void;
}) {
  const { data: catalog, error, isLoading } = useMedicines();
  const [rows, setRows] = useState<Row[]>(
    initial?.items.map((i) => ({ medicineCode: i.medicineCode, dose: i.dose, frequency: i.frequency, durationDays: String(i.durationDays), quantity: i.quantity, instructions: i.instructions ?? '' })) ?? [emptyRow],
  );
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [busy, setBusy] = useState(false);

  // If the list is not approved (or not configured), the server says so: show that, not the form.
  if (error) return <Notice tone="warning">{errorText(error)}</Notice>;
  if (isLoading || !catalog) return <Loading rows={2} />;

  const set = (i: number, patch: Partial<Row>) => setRows((list) => list.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    for (const r of rows) {
      if (!r.medicineCode) return toast.error('Choose a medicine on every line');
      if (!r.dose.trim() || !r.frequency.trim() || !r.quantity.trim()) return toast.error('Fill in dose, frequency and quantity');
      const days = Number(r.durationDays);
      if (!Number.isInteger(days) || days < 1 || days > 365) return toast.error('Duration is a whole number of days, 1 to 365');
    }
    setBusy(true);
    try {
      await onSubmit({
        items: rows.map((r) => ({
          medicineCode: r.medicineCode,
          dose: r.dose.trim(),
          frequency: r.frequency.trim(),
          durationDays: Number(r.durationDays),
          quantity: r.quantity.trim(),
          ...(r.instructions.trim() ? { instructions: r.instructions.trim() } : {}),
        })),
        notes: notes.trim() || undefined,
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3 rounded-lg border border-border bg-slate-50/60 p-4 text-sm">
      {catalog.status === 'draft' ? (
        <Notice tone="warning">The medicines list ({catalog.version}) is a draft that a pharmacist has not approved. Use it for testing only.</Notice>
      ) : null}
      {rows.map((r, i) => (
        <fieldset key={i} className="space-y-2 rounded-lg border border-border bg-card p-3">
          <legend className="px-1 text-xs font-medium text-muted-foreground">Medicine {i + 1}</legend>
          <select className={field} value={r.medicineCode} onChange={(e) => set(i, { medicineCode: e.target.value })} aria-label="Medicine">
            <option value="">Choose a medicine…</option>
            {catalog.medicines.map((m) => (
              <option key={m.code} value={m.code}>{m.name} {m.strength} {m.form} ({m.route})</option>
            ))}
          </select>
          <div className="grid gap-2 sm:grid-cols-4">
            <input className={field} placeholder="Dose, e.g. 1 tablet" value={r.dose} onChange={(e) => set(i, { dose: e.target.value })} maxLength={100} aria-label="Dose" />
            <input className={field} placeholder="Frequency, e.g. 3 times a day" value={r.frequency} onChange={(e) => set(i, { frequency: e.target.value })} maxLength={100} aria-label="Frequency" />
            <input className={field} type="number" min={1} max={365} placeholder="Days" value={r.durationDays} onChange={(e) => set(i, { durationDays: e.target.value })} aria-label="Duration in days" />
            <input className={field} placeholder="Quantity, e.g. 21 tablets" value={r.quantity} onChange={(e) => set(i, { quantity: e.target.value })} maxLength={100} aria-label="Quantity" />
          </div>
          <div className="flex gap-2">
            <input className={field} placeholder="Instructions for the patient (optional)" value={r.instructions} onChange={(e) => set(i, { instructions: e.target.value })} maxLength={500} aria-label="Instructions" />
            {rows.length > 1 ? (
              <Button type="button" size="sm" variant="ghost" onClick={() => setRows((l) => l.filter((_, j) => j !== i))} aria-label="Remove medicine">
                <Trash2 className="size-4" />
              </Button>
            ) : null}
          </div>
        </fieldset>
      ))}
      {rows.length < 20 ? (
        <Button type="button" size="sm" variant="outline" onClick={() => setRows((l) => [...l, emptyRow])}><Plus className="size-4" /> Add medicine</Button>
      ) : null}
      <label className="block space-y-1">
        <span className="font-medium text-slate-700">Notes (optional)</span>
        <input className={field} value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={1000} />
      </label>
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={busy}>Save draft</Button>
        <Button type="button" size="sm" variant="ghost" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}
