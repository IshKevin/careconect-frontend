'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Empty, ErrorState, Loading, Notice, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import {
  COVERAGE_STATUS_KEY,
  Field,
  FormDialog,
  HOLDER_KEY,
  METHOD_KEY,
  RESULT_KEY,
  SELECT,
  day,
  fieldProps,
  httpStatus,
  labelOf,
  shortId,
  when,
  type FieldErrors,
} from '@/components/coordination/shared';
import { AdminPatientPicker, FacilityPatientPicker, type PickedPatient } from '@/components/coordination/PatientPicker';
import { useCoordinationMutation, useCoverageChecks, useInsuranceQueue, usePatientCoverages } from '@/hooks/useCoordination';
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
import { useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/insurance';

// CC08, CC09: insurance checks by staff. Platform admins, and the facility admin or receptionist of
// a facility where the patient has an appointment, can confirm coverage with the insurer and record
// it. Only "eligible", with the insurer's reference, verifies a coverage.

const QUEUE_LIMIT = 100;
const RESULT_TEXT: Record<string, string> = { eligible: 'Eligible', not_eligible: 'Not eligible', unknown: 'Could not tell', error: 'Check failed' };

export function InsuranceDesk({ facilityId }: { facilityId?: string }) {
  const t = useT(text);
  const queue = useInsuranceQueue();
  const [patient, setPatient] = useState<PickedPatient | null>(null);
  const rows = (queue.data ?? []).slice(0, QUEUE_LIMIT);
  const patientName = (c: Coverage) => c.patientName ?? t('patientShort', { id: shortId(c.patientUserId) });

  return (
    <div className="space-y-6">
      <Section flush title={t('waitingForCheck')} description={t('waitingForCheckHint')}>
        {queue.isLoading ? <div className="p-5"><Loading rows={3} /></div> : queue.error ? (
          <ErrorState error={queue.error} message={errorText(queue.error, t('queueLoadFailed'))} onRetry={() => queue.refetch()} />
        ) : !rows.length ? (
          <Empty icon={ShieldCheck}>{t('nothingWaiting')}</Empty>
        ) : (
          <ul className="divide-y divide-border text-sm">
            {rows.map((c) => (
              <li key={c.coverageId} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
                <div className="min-w-0">
                  <p className="font-medium text-slate-900">{patientName(c)}</p>
                  <p className="text-xs text-muted-foreground">
                    {[
                      c.insurerName ?? t('insurerNotListed'),
                      t('memberPart', { number: c.memberNumber }),
                      c.policyNumber ? t('policyPart', { number: c.policyNumber }) : null,
                      c.householdHeadName ? t('householdHeadPart', { name: c.householdHeadName }) : null,
                      c.coverageYear ? t('yearPart', { year: c.coverageYear }) : null,
                      t('addedPart', { date: day(c.createdAt) }),
                    ].filter(Boolean).join(' · ')}
                  </p>
                </div>
                <Button size="sm" variant="outline" className="h-11" onClick={() => setPatient({ userId: c.patientUserId, name: patientName(c) })}>
                  {t('open')}
                </Button>
              </li>
            ))}
          </ul>
        )}
        {(queue.data?.length ?? 0) > QUEUE_LIMIT ? <p className="px-5 py-2 text-xs text-muted-foreground">{t('showingOldest', { count: QUEUE_LIMIT })}</p> : null}
      </Section>

      <Section title={t('patientInsurance')}>
        <div className="space-y-4">
          <div className="max-w-md space-y-1">
            <label htmlFor="desk-patient" className="block text-sm font-medium text-slate-700">{t('patient')}</label>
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

function PatientCoverages({ patientId }: { patientId: string }) {
  const t = useT(text);
  const { data, isLoading, error, refetch } = usePatientCoverages(patientId);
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
        text: r.result === 'error' ? t('insurerUnreachable') : t('insurerAnswered', { result: labelOf(t, RESULT_KEY, r.result, RESULT_TEXT) }),
      });
    } catch (err) {
      setNotice({ coverageId: c.coverageId, tone: httpStatus(err) === 409 ? 'info' : 'error', text: errorText(err) });
    }
  };

  if (isLoading) return <Loading rows={2} />;
  if (error || !data) return <ErrorState error={error} message={errorText(error, t('patientCoveragesLoadFailed'))} onRetry={() => refetch()} />;
  if (!data.length) return <p className="text-sm text-muted-foreground">{t('patientNoInsurance')}</p>;

  return (
    <>
      <ul className="space-y-3">
        {data.map((c) => (
          <li key={c.coverageId} className="space-y-2 rounded-xl border border-border p-4 text-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 space-y-0.5">
                <p className="flex flex-wrap items-center gap-2 font-medium text-slate-900">
                  {c.insurerName ?? t('insurerNotListed')} <StatusBadge value={c.status} label={labelOf(t, COVERAGE_STATUS_KEY, c.status, COVERAGE_STATUS_TEXT)} />
                </p>
                <p className="text-xs text-muted-foreground">
                  {[
                    t('memberPart', { number: c.memberNumber }),
                    c.policyNumber ? t('policyPart', { number: c.policyNumber }) : null,
                    c.groupNumber ? t('groupPart', { number: c.groupNumber }) : null,
                    c.householdHeadName ? t('householdHeadPart', { name: c.householdHeadName }) : null,
                    c.coverageYear ? t('yearPart', { year: c.coverageYear }) : null,
                    t('holderPart', { holder: labelOf(t, HOLDER_KEY, c.holder, HOLDERS) }),
                    c.validFrom || c.validTo ? t('patientSaysValid', { from: day(c.validFrom), to: day(c.validTo) }) : null,
                  ].filter(Boolean).join(' · ')}
                </p>
                {c.verification ? (
                  <p className="text-xs text-slate-700">
                    {[
                      t('confirmedStaff', { date: when(c.verification.checkedAt) }),
                      c.verification.source === 'integration'
                        ? t('byPartner', { partner: c.verification.partnerName ?? t('theInsurerSystem') })
                        : labelOf(t, METHOD_KEY, c.verification.method, METHOD_TEXT),
                      t('coveredRange', { from: day(c.verification.coveredFrom), to: day(c.verification.coveredTo) }),
                      c.verification.reference ? t('refPart', { reference: c.verification.reference }) : null,
                    ].filter(Boolean).join(' · ')}
                  </p>
                ) : null}
              </div>
              {c.status !== 'removed' ? (
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" className="h-11" onClick={() => setRecording(c)}>{t('recordCheck')}</Button>
                  <Button size="sm" variant="outline" className="h-11" disabled={ask.isPending} onClick={() => askInsurer(c)}>{t('askInsurerSystem')}</Button>
                  <Button size="sm" variant="ghost" className="h-11" aria-expanded={history === c.coverageId} onClick={() => setHistory(history === c.coverageId ? null : c.coverageId)}>
                    {history === c.coverageId ? t('hideChecks') : t('checks')}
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
  const t = useT(text);
  const { data, isLoading, error, refetch } = useCoverageChecks(coverageId);
  if (isLoading) return <Loading rows={2} />;
  if (error) return <ErrorState error={error} onRetry={() => refetch()} />;
  if (!data?.length) return <p className="text-xs text-muted-foreground">{t('noChecks')}</p>;
  return (
    <ol className="space-y-1.5 rounded-lg bg-slate-50 p-3 text-xs ring-1 ring-border">
      {data.map((v) => (
        <li key={v.verificationId}>
          <span className="inline-flex items-center gap-2 font-medium">
            <StatusBadge value={v.result} label={labelOf(t, RESULT_KEY, v.result, RESULT_TEXT)} />
            {v.source === 'integration' ? t('askedPartner', { partner: v.partnerName ?? t('theInsurerSystem') }) : labelOf(t, METHOD_KEY, v.method, METHOD_TEXT)}
          </span>
          <span className="text-muted-foreground"> · {when(v.checkedAt)}</span>
          {v.coveredFrom || v.coveredTo ? <span> · {t('coveredRange', { from: day(v.coveredFrom), to: day(v.coveredTo) })}</span> : null}
          {v.reference ? <span> · {t('refPart', { reference: v.reference })}</span> : null}
          {v.note ? <span className="block text-slate-600">{v.note}</span> : null}
        </li>
      ))}
    </ol>
  );
}

function ManualCheckDialog({ coverage, onClose }: { coverage: Coverage; onClose: () => void }) {
  const t = useT(text);
  const [form, setForm] = useState<{ method: CheckMethod; result: ManualCheckInput['result']; coveredFrom: string; coveredTo: string; reference: string; note: string }>({
    method: 'phone', result: 'eligible', coveredFrom: '', coveredTo: '', reference: '', note: '',
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const record = useCoordinationMutation((body: ManualCheckInput) => CC.recordManualCheck(coverage.coverageId, body));
  const set = (patch: Partial<typeof form>) => setForm((s) => ({ ...s, ...patch }));

  const submit = async () => {
    const e: FieldErrors = {};
    if (form.result === 'eligible' && !form.reference.trim()) e.reference = t('referenceMissing');
    if (form.coveredFrom && form.coveredTo && form.coveredTo < form.coveredFrom) e.coveredTo = t('endBeforeStart');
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
      toast.success(r.result === 'eligible' ? t('coverageVerifiedToast') : r.result === 'not_eligible' ? t('notEligibleToast') : t('checkRecordedToast'));
      onClose();
    } catch (err) {
      setError(errorText(err));
    }
  };

  return (
    <FormDialog
      open
      onOpenChange={(o) => !o && onClose()}
      title={t('recordCheckTitle', { insurer: coverage.insurerName ?? t('insurerLower'), number: coverage.memberNumber })}
      description={t('recordCheckHint')}
      submitLabel={t('recordCheckSubmit')}
      busy={record.isPending}
      error={error}
      onSubmit={submit}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="mc-method" label={t('howChecked')}>
          <select id="mc-method" className={SELECT} value={form.method} onChange={(e) => set({ method: e.target.value as CheckMethod })}>
            {Object.keys(CHECK_METHODS).map((k) => <option key={k} value={k}>{labelOf(t, METHOD_KEY, k, CHECK_METHODS)}</option>)}
          </select>
        </Field>
        <Field id="mc-result" label={t('whatInsurerSaid')}>
          <select id="mc-result" className={SELECT} value={form.result} onChange={(e) => set({ result: e.target.value as ManualCheckInput['result'] })}>
            <option value="eligible">{t('optionEligible')}</option>
            <option value="not_eligible">{t('resultNotEligible')}</option>
            <option value="unknown">{t('resultUnknown')}</option>
          </select>
        </Field>
        <Field id="mc-from" label={t('coveredFromOptional')}>
          <Input id="mc-from" className="h-11" type="date" value={form.coveredFrom} onChange={(e) => set({ coveredFrom: e.target.value })} />
        </Field>
        <Field id="mc-to" label={t('coveredToOptional')} error={errors.coveredTo}>
          <Input {...fieldProps('mc-to', errors.coveredTo)} className="h-11" type="date" value={form.coveredTo} onChange={(e) => set({ coveredTo: e.target.value })} />
        </Field>
        <Field id="mc-ref" label={form.result === 'eligible' ? t('referenceRequired') : t('referenceOptional')}
          hint={t('referenceHint')} error={errors.reference} className="space-y-1 sm:col-span-2">
          <Input {...fieldProps('mc-ref', errors.reference, true)} className="h-11" maxLength={200} value={form.reference} onChange={(e) => set({ reference: e.target.value })} />
        </Field>
        <Field id="mc-note" label={t('noteOptional')} className="space-y-1 sm:col-span-2">
          <Textarea id="mc-note" rows={2} maxLength={1000} value={form.note} onChange={(e) => set({ note: e.target.value })} />
        </Field>
      </div>
    </FormDialog>
  );
}
