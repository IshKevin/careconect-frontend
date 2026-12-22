'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Phone } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Notice, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { Field, FormDialog, ReasonDialog, SELECT, fieldProps, when, type FieldErrors } from '@/components/coordination/shared';
import { useDispatchAction, useDispatchPartners } from '@/hooks/useEmergency';
import * as E from '@/lib/api/emergency';
import { DISPATCH_STATUS_TEXT, LIVE_DISPATCH, type ConsoleCaseDetail, type Dispatch } from '@/types/emergency';

// CC13: asking an approved outside responder (ambulance service) for help. Help counts as sent
// only when the responder confirmed it: through its own signed call, or by giving a reference on
// the phone. Until then the patient is told to keep calling the emergency number.

const SOURCE_TEXT: Record<string, string> = { phone_call: 'confirmed by phone, reference recorded', partner_api: 'confirmed by the responder’s system' };

export function DispatchPanel({ c, open }: { c: ConsoleCaseDetail; open: boolean }) {
  const dispatches = c.dispatches ?? [];
  const partners = useDispatchPartners(open);
  const [partnerId, setPartnerId] = useState('');
  const [partnerError, setPartnerError] = useState<string | undefined>();
  const [requestError, setRequestError] = useState<string | null>(null);
  const [outcomeFor, setOutcomeFor] = useState<Dispatch | null>(null);
  const [cancelling, setCancelling] = useState<Dispatch | null>(null);
  const request = useDispatchAction(c.caseId, (id: string) => E.requestDispatch(c.caseId, id));
  const cancel = useDispatchAction(c.caseId, ({ id, reason }: { id: string; reason: string }) => E.cancelDispatch(id, reason));
  const asked = new Set(dispatches.map((d) => d.partnerId));
  const choices = (partners.data ?? []).filter((p) => !asked.has(p.partnerId));
  const chosen = choices.find((p) => p.partnerId === partnerId);

  const ask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!partnerId) return setPartnerError('Choose a responder.');
    setPartnerError(undefined);
    setRequestError(null);
    try {
      const d = await request.mutateAsync(partnerId);
      setPartnerId('');
      if (d.partnerChannel === 'phone') {
        toast.success(`Call ${d.partnerName} now on ${d.partnerPhone ?? 'their number'}, then record what they said.`);
        setOutcomeFor(d);
      } else if (d.status === 'failed') {
        toast.error(`${d.partnerName} could not be reached. Phone them or another responder.`);
      } else {
        toast.success(`${d.partnerName} was asked. Help is not confirmed until they confirm it.`);
      }
    } catch (err) {
      setRequestError(errorText(err));
    }
  };

  return (
    <Section title="Dispatch" description="Ask an approved ambulance service or responder to send help. Help is only “sent” once they confirm it.">
      <div className="space-y-4 text-sm">
        {!dispatches.length ? (
          <p className="text-muted-foreground">No responder has been asked.</p>
        ) : (
          <ul className="divide-y divide-border">
            {dispatches.map((d) => {
              const live = LIVE_DISPATCH.includes(d.status);
              return (
                <li key={d.dispatchId} className="space-y-1 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="flex flex-wrap items-center gap-2 font-medium text-slate-900">
                      {d.partnerName} <StatusBadge value={d.status} label={DISPATCH_STATUS_TEXT[d.status] ?? d.status} />
                    </p>
                    {open && live ? (
                      <div className="flex flex-wrap gap-2">
                        {d.partnerChannel === 'phone' && d.status !== 'dispatch_confirmed' ? (
                          <Button size="sm" onClick={() => setOutcomeFor(d)}>Record what they said</Button>
                        ) : null}
                        <Button size="sm" variant="outline" onClick={() => setCancelling(d)}>Cancel request</Button>
                      </div>
                    ) : null}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {d.partnerChannel === 'phone' ? (
                      <>By phone{d.partnerPhone ? <>: <a className="inline-flex items-center gap-1 font-medium text-slate-900 underline" href={`tel:${d.partnerPhone}`}><Phone className="size-3" aria-hidden />{d.partnerPhone}</a></> : null}</>
                    ) : 'Through their system'}
                    {' '}· asked {when(d.requestedAt)}
                    {d.partnerReference ? ` · their reference ${d.partnerReference}` : ''}
                    {d.etaMinutes !== null ? ` · arrives in about ${d.etaMinutes} min` : ''}
                  </p>
                  {d.status === 'dispatch_confirmed' ? (
                    <p className="text-xs font-medium text-emerald-800">✓ {SOURCE_TEXT[d.confirmationSource ?? ''] ?? 'confirmed'} · {when(d.confirmedAt)}</p>
                  ) : null}
                  {d.lastError ? <p className="text-xs text-rose-700">Error: {d.lastError}</p> : null}
                </li>
              );
            })}
          </ul>
        )}

        {open ? (
          partners.isLoading ? null : partners.error ? (
            <Notice tone="error">{errorText(partners.error, 'Responders could not be loaded.')}</Notice>
          ) : !(partners.data ?? []).length ? (
            <Notice tone="info">No outside responder is approved. Call the emergency number (912) yourself and record the reference they give when you close.</Notice>
          ) : (
            <form noValidate onSubmit={ask} className="space-y-2 rounded-lg border border-border p-3">
              <Field id="dispatch-partner" label="Ask a responder" error={partnerError}
                hint={chosen?.channel === 'phone' ? `You will phone them on ${chosen.contactPhone ?? 'their number'} and record their answer.` : chosen && !chosen.connected ? 'Their connection is not set up on the server: the request will fail. Phone them instead.' : undefined}>
                <select {...fieldProps('dispatch-partner', partnerError, !!chosen)} className={SELECT} value={partnerId} onChange={(e) => setPartnerId(e.target.value)}>
                  <option value="">{choices.length ? 'Choose a responder' : 'All responders have been asked'}</option>
                  {choices.map((p) => (
                    <option key={p.partnerId} value={p.partnerId}>
                      {p.name} — {p.channel === 'phone' ? `by phone ${p.contactPhone ?? ''}` : p.connected ? 'through their system' : 'system not connected'}
                    </option>
                  ))}
                </select>
              </Field>
              {requestError ? <Notice tone="error">{requestError}</Notice> : null}
              <Button type="submit" size="sm" disabled={request.isPending || !choices.length || !c.owner}>{request.isPending ? 'Asking…' : 'Request dispatch'}</Button>
              {!c.owner ? <p className="text-xs text-muted-foreground">Acknowledge the alert first.</p> : null}
            </form>
          )
        ) : null}
      </div>

      {outcomeFor ? <PhoneOutcomeDialog caseId={c.caseId} d={outcomeFor} onClose={() => setOutcomeFor(null)} /> : null}
      <ReasonDialog
        open={!!cancelling}
        onOpenChange={(o) => !o && setCancelling(null)}
        title={cancelling ? `Cancel the request to ${cancelling.partnerName}` : ''}
        description={cancelling?.partnerChannel === 'api' ? 'We tell their system. If help was already on the way, phone them as well.' : 'Phone them to tell them as well.'}
        submitLabel="Cancel request"
        min={3}
        destructive
        onConfirm={async (reason) => {
          if (!cancelling) return;
          await cancel.mutateAsync({ id: cancelling.dispatchId, reason });
          toast.success('Request cancelled');
        }}
      />
    </Section>
  );
}

function PhoneOutcomeDialog({ caseId, d, onClose }: { caseId: string; d: Dispatch; onClose: () => void }) {
  const [outcome, setOutcome] = useState<'dispatch_confirmed' | 'declined'>('dispatch_confirmed');
  const [reference, setReference] = useState('');
  const [eta, setEta] = useState('');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const record = useDispatchAction(caseId, () =>
    E.recordPhoneOutcome(d.dispatchId, {
      outcome,
      partnerReference: reference.trim() || undefined,
      etaMinutes: eta.trim() ? Number(eta) : undefined,
      note: note.trim() || undefined,
    }));

  const submit = async () => {
    const e: FieldErrors = {};
    if (outcome === 'dispatch_confirmed' && !reference.trim()) e.reference = 'Record the reference the responder gave for the dispatch.';
    if (eta.trim() && (!/^\d+$/.test(eta.trim()) || Number(eta) > 600)) e.eta = 'Minutes, from 0 to 600.';
    if (outcome === 'declined' && !note.trim()) e.note = 'Say what the responder said.';
    setErrors(e);
    if (Object.keys(e).length) return;
    setError(null);
    try {
      await record.mutateAsync(undefined);
      toast.success(outcome === 'dispatch_confirmed' ? 'Dispatch confirmed. The patient is told help was sent.' : 'Recorded as declined');
      onClose();
    } catch (err) {
      setError(errorText(err));
    }
  };

  return (
    <FormDialog
      open
      onOpenChange={(o) => !o && onClose()}
      title={`What did ${d.partnerName} say?`}
      description={d.partnerPhone ? <>Phone them on <a className="font-medium underline" href={`tel:${d.partnerPhone}`}>{d.partnerPhone}</a>, then record their answer.</> : undefined}
      busy={record.isPending}
      error={error}
      onSubmit={submit}
    >
      <fieldset className="space-y-1 text-sm">
        <legend className="font-medium text-slate-700">Answer</legend>
        <div className="flex flex-wrap gap-4">
          <label className="flex items-center gap-2"><input type="radio" name="po-outcome" checked={outcome === 'dispatch_confirmed'} onChange={() => setOutcome('dispatch_confirmed')} /> They are sending help</label>
          <label className="flex items-center gap-2"><input type="radio" name="po-outcome" checked={outcome === 'declined'} onChange={() => setOutcome('declined')} /> They cannot send help</label>
        </div>
      </fieldset>
      {outcome === 'dispatch_confirmed' ? (
        <>
          <Field id="po-ref" label="Their reference (required)" hint="The dispatch or incident number they gave you." error={errors.reference}>
            <Input {...fieldProps('po-ref', errors.reference, true)} maxLength={200} value={reference} onChange={(e) => setReference(e.target.value)} autoFocus />
          </Field>
          <Field id="po-eta" label="Arrives in (minutes, optional)" error={errors.eta}>
            <Input {...fieldProps('po-eta', errors.eta)} type="number" inputMode="numeric" min="0" max="600" value={eta} onChange={(e) => setEta(e.target.value)} />
          </Field>
        </>
      ) : null}
      <Field id="po-note" label={outcome === 'declined' ? 'What they said (required)' : 'Note (optional)'} error={errors.note}>
        <Textarea {...fieldProps('po-note', errors.note)} rows={2} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
      </Field>
    </FormDialog>
  );
}
