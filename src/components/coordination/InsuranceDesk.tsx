'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Empty, Loading, Notice, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { Field, FormDialog, SELECT, day, fieldProps, httpStatus, shortId, when, type FieldErrors } from '@/components/coordination/shared';
import { AdminPatientPicker, FacilityPatientPicker, useFacilityPatients, type PickedPatient } from '@/components/coordination/PatientPicker';
import { useAdminPerson, useCoordinationMutation, useCoverageChecks, useInsuranceQueue, usePatientCoverages } from '@/hooks/useCoordination';
import * as CC from '@/lib/api/coordination';
import {
  CHECK_METHODS,
  COVERAGE_STATUS_TEXT,
  HOLDERS,
  METHOD_TEXT,
  type CheckMethod,
  type Coverage,
  type ManualCheckInput,
} from '@/types/coordination';

// CC08, CC09: insurance checks by staff. Platform admins, and the facility admin or receptionist of
// a facility where the patient has an appointment, can confirm coverage with the insurer and record
// it. Only "eligible", with the insurer's reference, verifies a coverage.

const QUEUE_LIMIT = 100;
const RESULT_TEXT: Record<string, string> = { eligible: 'Eligible', not_eligible: 'Not eligible', unknown: 'Could not tell', error: 'Check failed' };

export function InsuranceDesk({ facilityId }: { facilityId?: string }) {
  const queue = useInsuranceQueue();
  const facilityPatients = useFacilityPatients(facilityId ?? '');
  const [patient, setPatient] = useState<PickedPatient | null>(null);
  const names = new Map((facilityId ? facilityPatients.patients : []).map((p) => [p.userId, p.name]));
  const rows = (queue.data ?? []).slice(0, QUEUE_LIMIT);

  return (
    <div className="space-y-6">
      <Section flush title="Waiting for a check" description="Coverages patients added that nobody has confirmed yet, for patients you can handle.">
        {queue.isLoading ? <div className="p-5"><Loading rows={3} /></div> : queue.error ? (
          <div className="p-5"><Notice tone="error">{errorText(queue.error, 'The queue could not be loaded.')}</Notice></div>
        ) : !rows.length ? (
          <Empty icon={ShieldCheck}>Nothing waiting.</Empty>
        ) : (
          <ul className="divide-y divide-border text-sm">
            {rows.map((c) => (
              <li key={c.coverageId} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
                <div className="min-w-0">
                  <p className="font-medium text-slate-900">
                    {facilityId ? names.get(c.patientUserId) ?? `Patient ${shortId(c.patientUserId)}` : <AdminPatientName userId={c.patientUserId} />}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {c.insurerName ?? 'Insurer not listed'} · member {c.memberNumber}{c.policyNumber ? ` · policy ${c.policyNumber}` : ''} · added {day(c.createdAt)}
                  </p>
                </div>
                <Button size="sm" variant="outline"
                  onClick={() => setPatient({ userId: c.patientUserId, name: names.get(c.patientUserId) ?? `Patient ${shortId(c.patientUserId)}` })}>
                  Open
                </Button>
              </li>
            ))}
          </ul>
        )}
        {(queue.data?.length ?? 0) > QUEUE_LIMIT ? <p className="px-5 py-2 text-xs text-muted-foreground">Showing the oldest {QUEUE_LIMIT}.</p> : null}
      </Section>

      <Section title="A patient’s insurance">
        <div className="space-y-4">
          <div className="max-w-md space-y-1">
            <label htmlFor="desk-patient" className="block text-sm font-medium text-slate-700">Patient</label>
            {facilityId ? (
              <FacilityPatientPicker id="desk-patient" facilityId={facilityId} value={patient} onChange={setPatient} />
            ) : (
              <AdminPatientPicker id="desk-patient" value={patient} onChange={setPatient} />
            )}
          </div>
          {patient ? <PatientCoverages patientId={patient.userId} /> : null}
        </div>
      </Section>
    </div>
  );
}

function AdminPatientName({ userId }: { userId: string }) {
  const { data } = useAdminPerson(userId);
  return <>{data?.name ?? `Patient ${shortId(userId)}`}</>;
}

function PatientCoverages({ patientId }: { patientId: string }) {
  const { data, isLoading, error } = usePatientCoverages(patientId);
  const [recording, setRecording] = useState<Coverage | null>(null);
  const [history, setHistory] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ coverageId: string; tone: 'info' | 'error' | 'success' | 'warning'; text: string } | null>(null);
  const ask = useCoordinationMutation((coverageId: string) => CC.checkWithInsurer(coverageId));

  const askInsurer = async (c: Coverage) => {
    setNotice(null);
    try {
      const r = await ask.mutateAsync(c.coverageId);
      setNotice({
        coverageId: c.coverageId,
        tone: r.result === 'eligible' ? 'success' : r.result === 'error' ? 'error' : 'warning',
        text: r.result === 'error' ? 'The insurer’s system could not be reached. Nothing changed. Try again or confirm by phone.' : `The insurer answered: ${RESULT_TEXT[r.result] ?? r.result}.`,
      });
    } catch (err) {
      setNotice({ coverageId: c.coverageId, tone: httpStatus(err) === 409 ? 'info' : 'error', text: errorText(err) });
    }
  };

  if (isLoading) return <Loading rows={2} />;
  if (error || !data) return <Notice tone="error">{errorText(error, 'Coverages could not be loaded.')}</Notice>;
  if (!data.length) return <p className="text-sm text-muted-foreground">This patient has not added any insurance.</p>;

  return (
    <>
      <ul className="space-y-3">
        {data.map((c) => (
          <li key={c.coverageId} className="space-y-2 rounded-xl border border-border p-4 text-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 space-y-0.5">
                <p className="flex flex-wrap items-center gap-2 font-medium text-slate-900">
                  {c.insurerName ?? 'Insurer not listed'} <StatusBadge value={c.status} label={COVERAGE_STATUS_TEXT[c.status]} />
                </p>
                <p className="text-xs text-muted-foreground">
                  Member {c.memberNumber}{c.policyNumber ? ` · policy ${c.policyNumber}` : ''}{c.groupNumber ? ` · group ${c.groupNumber}` : ''} · holder: {HOLDERS[c.holder] ?? c.holder}
                  {c.validFrom || c.validTo ? ` · patient says valid ${day(c.validFrom)} to ${day(c.validTo)}` : ''}
                </p>
                {c.verification ? (
                  <p className="text-xs text-slate-700">
                    Confirmed {when(c.verification.checkedAt)} · {c.verification.source === 'integration' ? `by ${c.verification.partnerName ?? 'the insurer’s system'}` : METHOD_TEXT[c.verification.method] ?? c.verification.method}
                    {' '}· covered {day(c.verification.coveredFrom)} to {day(c.verification.coveredTo)}{c.verification.reference ? ` · ref ${c.verification.reference}` : ''}
                  </p>
                ) : null}
              </div>
              {c.status !== 'removed' ? (
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" onClick={() => setRecording(c)}>Record a check</Button>
                  <Button size="sm" variant="outline" disabled={ask.isPending} onClick={() => askInsurer(c)}>Ask the insurer’s system</Button>
                  <Button size="sm" variant="ghost" aria-expanded={history === c.coverageId} onClick={() => setHistory(history === c.coverageId ? null : c.coverageId)}>
                    {history === c.coverageId ? 'Hide checks' : 'Checks'}
                  </Button>
                </div>
              ) : null}
            </div>
            {notice?.coverageId === c.coverageId ? <Notice tone={notice.tone}>{notice.text}</Notice> : null}
            {history === c.coverageId ? <CheckHistory coverageId={c.coverageId} /> : null}
          </li>
        ))}
      </ul>
      {recording ? <ManualCheckDialog coverage={recording} onClose={() => setRecording(null)} /> : null}
    </>
  );
}

export function CheckHistory({ coverageId }: { coverageId: string }) {
  const { data, isLoading, error } = useCoverageChecks(coverageId);
  if (isLoading) return <Loading rows={2} />;
  if (error) return <Notice tone="error">{errorText(error)}</Notice>;
  if (!data?.length) return <p className="text-xs text-muted-foreground">No checks yet.</p>;
  return (
    <ol className="space-y-1.5 rounded-lg bg-slate-50 p-3 text-xs ring-1 ring-border">
      {data.map((v) => (
        <li key={v.verificationId}>
          <span className="inline-flex items-center gap-2 font-medium">
            <StatusBadge value={v.result} label={RESULT_TEXT[v.result] ?? v.result} />
            {v.source === 'integration' ? `Asked ${v.partnerName ?? 'the insurer’s system'}` : METHOD_TEXT[v.method] ?? v.method}
          </span>
          <span className="text-muted-foreground"> · {when(v.checkedAt)}</span>
          {v.coveredFrom || v.coveredTo ? <span> · covered {day(v.coveredFrom)} to {day(v.coveredTo)}</span> : null}
          {v.reference ? <span> · ref {v.reference}</span> : null}
          {v.note ? <span className="block text-slate-600">{v.note}</span> : null}
        </li>
      ))}
    </ol>
  );
}

function ManualCheckDialog({ coverage, onClose }: { coverage: Coverage; onClose: () => void }) {
  const [form, setForm] = useState<{ method: CheckMethod; result: ManualCheckInput['result']; coveredFrom: string; coveredTo: string; reference: string; note: string }>({
    method: 'phone', result: 'eligible', coveredFrom: '', coveredTo: '', reference: '', note: '',
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const record = useCoordinationMutation((body: ManualCheckInput) => CC.recordManualCheck(coverage.coverageId, body));
  const set = (patch: Partial<typeof form>) => setForm((s) => ({ ...s, ...patch }));

  const submit = async () => {
    const e: FieldErrors = {};
    if (form.result === 'eligible' && !form.reference.trim()) e.reference = 'Give the insurer’s reference for this confirmation.';
    if (form.coveredFrom && form.coveredTo && form.coveredTo < form.coveredFrom) e.coveredTo = 'The end date is before the start date.';
    setErrors(e);
    if (Object.keys(e).length) return;
    setError(null);
    try {
      const r = await record.mutateAsync({
        method: form.method,
        result: form.result,
        coveredFrom: form.coveredFrom || undefined,
        coveredTo: form.coveredTo || undefined,
        reference: form.reference.trim() || undefined,
        note: form.note.trim() || undefined,
      });
      toast.success(r.result === 'eligible' ? 'Coverage verified' : r.result === 'not_eligible' ? 'Recorded as not eligible' : 'Check recorded. The coverage is still not verified.');
      onClose();
    } catch (err) {
      setError(errorText(err));
    }
  };

  return (
    <FormDialog
      open
      onOpenChange={(o) => !o && onClose()}
      title={`Record a check: ${coverage.insurerName ?? 'insurer'}, member ${coverage.memberNumber}`}
      description="Record what the insurer told you. Only “eligible” verifies the coverage."
      submitLabel="Record check"
      busy={record.isPending}
      error={error}
      onSubmit={submit}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="mc-method" label="How you checked">
          <select id="mc-method" className={SELECT} value={form.method} onChange={(e) => set({ method: e.target.value as CheckMethod })}>
            {Object.entries(CHECK_METHODS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </Field>
        <Field id="mc-result" label="What the insurer said">
          <select id="mc-result" className={SELECT} value={form.result} onChange={(e) => set({ result: e.target.value as ManualCheckInput['result'] })}>
            <option value="eligible">Eligible: the patient is covered</option>
            <option value="not_eligible">Not eligible</option>
            <option value="unknown">Could not tell</option>
          </select>
        </Field>
        <Field id="mc-from" label="Covered from (optional)">
          <Input id="mc-from" type="date" value={form.coveredFrom} onChange={(e) => set({ coveredFrom: e.target.value })} />
        </Field>
        <Field id="mc-to" label="Covered to (optional)" error={errors.coveredTo}>
          <Input {...fieldProps('mc-to', errors.coveredTo)} type="date" value={form.coveredTo} onChange={(e) => set({ coveredTo: e.target.value })} />
        </Field>
        <Field id="mc-ref" label={form.result === 'eligible' ? 'Insurer’s reference (required)' : 'Insurer’s reference (optional)'}
          hint="The confirmation number or the name of the person you spoke to." error={errors.reference} className="space-y-1 sm:col-span-2">
          <Input {...fieldProps('mc-ref', errors.reference, true)} maxLength={200} value={form.reference} onChange={(e) => set({ reference: e.target.value })} />
        </Field>
        <Field id="mc-note" label="Note (optional)" className="space-y-1 sm:col-span-2">
          <Textarea id="mc-note" rows={2} maxLength={1000} value={form.note} onChange={(e) => set({ note: e.target.value })} />
        </Field>
      </div>
    </FormDialog>
  );
}
