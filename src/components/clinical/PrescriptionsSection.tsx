'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Plus, ShieldCheck, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Empty, ErrorState, Loading, Notice, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { useClinicalMutation, useMedicines, usePrescriptions } from '@/hooks/useClinical';
import { cancelPrescription, createPrescription, signPrescription, updatePrescription } from '@/lib/api/clinical';
import type { Prescription, PrescriptionItem, PrescriptionItemInput } from '@/types/clinical';
import { ReasonAction, day, field, httpStatus, runWith, when } from './shared';
import { useT } from '@/i18n/I18nProvider';
import { translate } from '@/i18n/runtime';
import common from '@/i18n/messages/common';
import text from '@/i18n/messages/prescriptions';

// CL12/CL13: prescriptions from the approved medicines list. A draft can be changed by its author;
// signing needs the password again and seals the content. After that it can only be cancelled.

/** One medicine line in the person's language (medicine names, dose and frequency stay as written). */
export const itemLine = (i: PrescriptionItem) =>
  translate(text, 'itemLine', {
    medicine: `${i.name} ${i.strength} ${i.form} (${i.route})`,
    dose: i.dose,
    frequency: i.frequency,
    days: i.durationDays,
    quantity: i.quantity,
  });

export default function PrescriptionsSection({ patientUserId, caseId, canWrite }: { patientUserId: string; caseId?: string; canWrite: boolean }) {
  const t = useT(text);
  const { data, isLoading, error, refetch } = usePrescriptions(patientUserId);
  const [adding, setAdding] = useState(false);
  const create = useClinicalMutation((input: { items: PrescriptionItemInput[]; notes?: string }) => createPrescription(patientUserId, { ...input, caseId }));

  return (
    <Section
      title={t('title')}
      description={t('staffDescription')}
      action={canWrite && !adding ? <Button className="h-11" onClick={() => setAdding(true)}><Plus className="size-4" aria-hidden /> {t('newPrescription')}</Button> : null}
    >
      <div className="space-y-4">
        {adding ? (
          <PrescriptionForm
            onCancel={() => setAdding(false)}
            onSubmit={(input) => runWith(create.mutateAsync(input), t('draftSaved'), () => setAdding(false))}
          />
        ) : null}
        {isLoading ? (
          <Loading rows={2} />
        ) : error ? (
          <ErrorState error={error} onRetry={() => refetch()} />
        ) : !data?.length ? (
          <Empty>{t('none')}</Empty>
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
  const t = useT(text);
  const tc = useT(common);
  const [editing, setEditing] = useState(false);
  const [signing, setSigning] = useState(false);
  const [password, setPassword] = useState('');
  const [signError, setSignError] = useState<string | null>(null);
  const update = useClinicalMutation((input: { items: PrescriptionItemInput[]; notes?: string }) => updatePrescription(p.prescriptionId, input));
  const sign = useClinicalMutation((pw: string) => signPrescription(p.prescriptionId, pw));
  const cancel = useClinicalMutation((reason: string) => cancelPrescription(p.prescriptionId, reason));

  const submitSign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return setSignError(t('enterPassword'));
    setSignError(null);
    try {
      await sign.mutateAsync(password);
      toast.success(t('signedDone'));
      setSigning(false);
      setPassword('');
    } catch (err) {
      // 401: wrong password. Shown next to the field instead of signing the user out.
      setSignError(httpStatus(err) === 401 ? t('wrongPassword') : errorText(err));
    }
  };

  return (
    <li className="space-y-2 py-3 text-sm first:pt-0 last:pb-0">
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <StatusBadge value={p.status} />
        {p.status !== 'draft' ? <StatusBadge value={p.integrity} /> : null}
        <span className="font-medium text-slate-900">{p.prescriber.name ?? t('doctor')}</span>
        <span>{p.signedAt ? t('signedOn', { date: when(p.signedAt) }) : t('draftedOn', { date: when(p.createdAt) })}</span>
        {p.validUntil ? <span>{t('validUntil', { date: day(p.validUntil) })}</span> : null}
        {p.verificationCode ? <span className="font-mono font-semibold tracking-wider text-slate-900">{t('code', { code: p.verificationCode })}</span> : null}
      </div>
      {p.integrity === 'tampered' ? <Notice tone="error">{t('integrityFailed')}</Notice> : null}
      {editing ? (
        <PrescriptionForm
          initial={p}
          onCancel={() => setEditing(false)}
          onSubmit={(input) => runWith(update.mutateAsync(input), t('draftUpdated'), () => setEditing(false))}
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
          {p.notes ? <p className="text-slate-700">{t('notes', { notes: p.notes })}</p> : null}
          {p.status === 'cancelled' ? <p className="text-xs text-rose-700">{t('cancelledOn', { date: when(p.cancelledAt), reason: p.cancelReason })}</p> : null}
          <p className="text-[11px] text-muted-foreground">{t('catalogVersion', { version: p.catalogVersion })}</p>
        </>
      )}

      {canWrite && p.status === 'draft' && !editing ? (
        signing ? (
          <form onSubmit={submitSign} className="max-w-sm space-y-2 rounded-lg border border-border bg-slate-50/60 p-3">
            <p className="text-xs text-slate-700" id={`sign-hint-${p.prescriptionId}`}>{t('signHint')}</p>
            <input
              type="password"
              autoComplete="current-password"
              className={field}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-label={t('yourPassword')}
              aria-invalid={!!signError}
              aria-describedby={signError ? `sign-error-${p.prescriptionId}` : `sign-hint-${p.prescriptionId}`}
            />
            {signError ? <p id={`sign-error-${p.prescriptionId}`} className="text-xs font-medium text-rose-700" role="alert">{signError}</p> : null}
            <div className="flex gap-2">
              <Button type="submit" className="h-11" disabled={sign.isPending}><ShieldCheck className="size-4" aria-hidden /> {t('sign')}</Button>
              <Button type="button" className="h-11" variant="ghost" onClick={() => setSigning(false)}>{tc('cancel')}</Button>
            </div>
          </form>
        ) : (
          <div className="flex flex-wrap gap-2">
            <Button className="h-11" onClick={() => setSigning(true)}><ShieldCheck className="size-4" aria-hidden /> {t('sign')}</Button>
            <Button className="h-11" variant="outline" onClick={() => setEditing(true)}>{t('editDraft')}</Button>
            <ReasonAction label={t('discardDraft')} prompt={t('reason')} variant="ghost" onSubmit={(r) => runWith(cancel.mutateAsync(r), t('draftDiscarded'))} />
          </div>
        )
      ) : null}
      {canWrite && p.status === 'signed' ? (
        <ReasonAction label={t('cancelPrescription')} prompt={t('whyCancel')} variant="destructive" onSubmit={(r) => runWith(cancel.mutateAsync(r), t('prescriptionCancelled'))} />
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
  const t = useT(text);
  const tc = useT(common);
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
      if (!r.medicineCode) return toast.error(t('errMedicine'));
      if (!r.dose.trim() || !r.frequency.trim() || !r.quantity.trim()) return toast.error(t('errFields'));
      const days = Number(r.durationDays);
      if (!Number.isInteger(days) || days < 1 || days > 365) return toast.error(t('errDuration'));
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
        <Notice tone="warning">{t('catalogDraft', { version: catalog.version })}</Notice>
      ) : null}
      {rows.map((r, i) => (
        <fieldset key={i} className="space-y-2 rounded-lg border border-border bg-card p-3">
          <legend className="px-1 text-xs font-medium text-muted-foreground">{t('medicineN', { n: i + 1 })}</legend>
          <select className={field} value={r.medicineCode} onChange={(e) => set(i, { medicineCode: e.target.value })} aria-label={t('medicine')}>
            <option value="">{t('chooseMedicine')}</option>
            {catalog.medicines.map((m) => (
              <option key={m.code} value={m.code}>{m.name} {m.strength} {m.form} ({m.route})</option>
            ))}
          </select>
          <div className="grid gap-2 sm:grid-cols-4">
            <input className={field} placeholder={t('dosePlaceholder')} value={r.dose} onChange={(e) => set(i, { dose: e.target.value })} maxLength={100} aria-label={t('dose')} />
            <input className={field} placeholder={t('frequencyPlaceholder')} value={r.frequency} onChange={(e) => set(i, { frequency: e.target.value })} maxLength={100} aria-label={t('frequency')} />
            <input className={field} type="number" min={1} max={365} placeholder={t('daysPlaceholder')} value={r.durationDays} onChange={(e) => set(i, { durationDays: e.target.value })} aria-label={t('days')} />
            <input className={field} placeholder={t('quantityPlaceholder')} value={r.quantity} onChange={(e) => set(i, { quantity: e.target.value })} maxLength={100} aria-label={t('quantity')} />
          </div>
          <div className="flex gap-2">
            <input className={field} placeholder={t('instructionsPlaceholder')} value={r.instructions} onChange={(e) => set(i, { instructions: e.target.value })} maxLength={500} aria-label={t('instructions')} />
            {rows.length > 1 ? (
              <Button type="button" variant="ghost" className="size-11 shrink-0" onClick={() => setRows((l) => l.filter((_, j) => j !== i))} aria-label={t('removeMedicine')} title={t('removeMedicine')}>
                <Trash2 className="size-4" aria-hidden />
              </Button>
            ) : null}
          </div>
        </fieldset>
      ))}
      {rows.length < 20 ? (
        <Button type="button" className="h-11" variant="outline" onClick={() => setRows((l) => [...l, emptyRow])}><Plus className="size-4" aria-hidden /> {t('addMedicine')}</Button>
      ) : null}
      <label className="block space-y-1">
        <span className="font-medium text-slate-700">{t('notesOptional')}</span>
        <input className={field} value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={1000} />
      </label>
      <div className="flex gap-2">
        <Button type="submit" className="h-11" disabled={busy}>{t('saveDraft')}</Button>
        <Button type="button" className="h-11" variant="ghost" onClick={onCancel}>{tc('cancel')}</Button>
      </div>
    </form>
  );
}
