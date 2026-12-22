'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { FileDown, FileText, Plus, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Empty, Loading, Notice, PageHeader, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { Field, FormDialog, SELECT, day, fieldProps, httpStatus, when, type FieldErrors } from '@/components/coordination/shared';
import { CheckHistory } from '@/components/coordination/InsuranceDesk';
import { ClaimsTable } from '@/components/coordination/Claims';
import { useClaims, useCoordinationMutation, useInsurers, useMyCoverages } from '@/hooks/useCoordination';
import * as CC from '@/lib/api/coordination';
import { COVERAGE_STATUS_TEXT, HOLDERS, METHOD_TEXT, type Coverage, type CoverageHolder, type CoverageInput } from '@/types/coordination';

// CC08, CC09, CC10, PA09: the patient's insurance, its checks, their claims, and a copy of their
// health record. A coverage shows "verified" only after the insurer confirmed it.

const STATUS_HELP: Record<string, string> = {
  unverified: 'We have not confirmed this with your insurer yet.',
  verified: 'Your insurer confirmed this coverage.',
  not_eligible: 'Your insurer said this coverage does not apply. Check your details or contact your insurer.',
  expired: 'The confirmed cover period has ended. Ask for a new check.',
};

export default function PatientInsurancePage() {
  const coverages = useMyCoverages();
  const claims = useClaims({});
  const [editing, setEditing] = useState<Coverage | 'new' | null>(null);
  const [history, setHistory] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ coverageId: string; tone: 'info' | 'error' | 'success' | 'warning'; text: string } | null>(null);
  const [downloading, setDownloading] = useState(false);
  const check = useCoordinationMutation((coverageId: string) => CC.checkWithInsurer(coverageId));
  const remove = useCoordinationMutation((coverageId: string) => CC.removeCoverage(coverageId));

  const download = async () => {
    setDownloading(true);
    try {
      const name = await CC.downloadMyRecord();
      toast.success(`Saved ${name}`);
    } catch (err) {
      toast.error(errorText(err, 'Your record could not be downloaded.'));
    } finally {
      setDownloading(false);
    }
  };

  const askInsurer = async (c: Coverage) => {
    setNotice(null);
    try {
      const r = await check.mutateAsync(c.coverageId);
      setNotice({
        coverageId: c.coverageId,
        tone: r.result === 'eligible' ? 'success' : r.result === 'error' ? 'error' : 'warning',
        text:
          r.result === 'eligible' ? 'Your insurer confirmed your coverage.'
            : r.result === 'not_eligible' ? 'Your insurer said this coverage does not apply.'
              : r.result === 'error' ? 'We could not reach your insurer. Nothing changed. Try again later.'
                : 'Your insurer could not say. Staff will confirm it with them.',
      });
    } catch (err) {
      // 409: there is no approved connection to this insurer; staff confirm by hand.
      setNotice({ coverageId: c.coverageId, tone: httpStatus(err) === 409 ? 'info' : 'error', text: errorText(err) });
    }
  };

  const removeCoverage = async (c: Coverage) => {
    if (!window.confirm(`Remove ${c.insurerName ?? 'this insurance'} (member ${c.memberNumber})?`)) return;
    try {
      await remove.mutateAsync(c.coverageId);
      toast.success('Insurance removed');
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  const list = coverages.data ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Insurance"
        description="Your health insurance, the checks made with your insurer, and your insurance claims."
        actions={<Button variant="outline" onClick={download} disabled={downloading}><FileDown /> {downloading ? 'Preparing…' : 'Download my health record'}</Button>}
      />

      <Section title="My insurance" action={<Button size="sm" onClick={() => setEditing('new')}><Plus /> Add insurance</Button>}>
        {coverages.isLoading ? <Loading rows={2} /> : coverages.error ? (
          <Notice tone="error">{errorText(coverages.error, 'Your insurance could not be loaded.')}</Notice>
        ) : !list.length ? (
          <Empty icon={ShieldCheck}>You have not added any insurance.</Empty>
        ) : (
          <ul className="space-y-3">
            {list.map((c) => (
              <li key={c.coverageId} className="space-y-2 rounded-xl border border-border p-4 text-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 space-y-0.5">
                    <p className="flex flex-wrap items-center gap-2 font-medium text-slate-900">
                      {c.insurerName ?? 'Insurer'} <StatusBadge value={c.status} label={COVERAGE_STATUS_TEXT[c.status]} />
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Member {c.memberNumber}{c.policyNumber ? ` · policy ${c.policyNumber}` : ''}{c.groupNumber ? ` · group ${c.groupNumber}` : ''} · holder: {HOLDERS[c.holder] ?? c.holder}
                    </p>
                    <p className="text-xs text-slate-700">{STATUS_HELP[c.status]}</p>
                    {c.verification ? (
                      <p className="text-xs text-slate-700">
                        Confirmed {when(c.verification.checkedAt)} ({c.verification.source === 'integration' ? 'by your insurer’s system' : METHOD_TEXT[c.verification.method] ?? 'by staff'}),
                        covered {day(c.verification.coveredFrom)} to {day(c.verification.coveredTo)}.
                      </p>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" onClick={() => askInsurer(c)} disabled={check.isPending}>Check with insurer</Button>
                    <Button size="sm" variant="outline" onClick={() => setEditing(c)}>Edit</Button>
                    <Button size="sm" variant="outline" onClick={() => removeCoverage(c)} disabled={remove.isPending}>Remove</Button>
                    <Button size="sm" variant="ghost" aria-expanded={history === c.coverageId} onClick={() => setHistory(history === c.coverageId ? null : c.coverageId)}>
                      {history === c.coverageId ? 'Hide checks' : 'Checks'}
                    </Button>
                  </div>
                </div>
                {notice?.coverageId === c.coverageId ? <Notice tone={notice.tone}>{notice.text}</Notice> : null}
                {history === c.coverageId ? <CheckHistory coverageId={c.coverageId} /> : null}
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section flush title="My insurance claims" description="Claims your care providers sent to your insurer for your invoices.">
        {claims.isLoading ? <div className="p-5"><Loading rows={2} /></div> : claims.error ? (
          <div className="p-5"><Notice tone="error">{errorText(claims.error, 'Your claims could not be loaded.')}</Notice></div>
        ) : !claims.data?.length ? (
          <Empty icon={FileText}>No insurance claims yet.</Empty>
        ) : (
          <ClaimsTable claims={claims.data} showPatient={false} />
        )}
      </Section>

      {editing ? <CoverageDialog coverage={editing === 'new' ? null : editing} onClose={() => setEditing(null)} /> : null}
    </div>
  );
}

type Form = { insurerId: string; memberNumber: string; policyNumber: string; groupNumber: string; holder: CoverageHolder; validFrom: string; validTo: string };

function CoverageDialog({ coverage, onClose }: { coverage: Coverage | null; onClose: () => void }) {
  const insurers = useInsurers();
  const [form, setForm] = useState<Form>({
    insurerId: coverage?.insurerId ?? '',
    memberNumber: coverage?.memberNumber ?? '',
    policyNumber: coverage?.policyNumber ?? '',
    groupNumber: coverage?.groupNumber ?? '',
    holder: coverage?.holder ?? 'self',
    validFrom: coverage?.validFrom ?? '',
    validTo: coverage?.validTo ?? '',
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const save = useCoordinationMutation((body: CoverageInput) => (coverage ? CC.updateCoverage(coverage.coverageId, body) : CC.addCoverage(body)));
  const set = (patch: Partial<Form>) => setForm((s) => ({ ...s, ...patch }));
  const recheck =
    coverage?.status === 'verified' &&
    (form.insurerId !== coverage.insurerId || form.memberNumber.trim() !== coverage.memberNumber || (form.policyNumber.trim() || null) !== coverage.policyNumber);

  const submit = async () => {
    const e: FieldErrors = {};
    if (!form.insurerId) e.insurerId = 'Choose your insurer.';
    if (form.memberNumber.trim().length < 2) e.memberNumber = 'Enter your member number as shown on your card.';
    if (form.validFrom && form.validTo && form.validTo < form.validFrom) e.validTo = 'The end date is before the start date.';
    setErrors(e);
    if (Object.keys(e).length) return;
    setError(null);
    try {
      await save.mutateAsync({
        insurerId: form.insurerId,
        memberNumber: form.memberNumber.trim(),
        policyNumber: form.policyNumber.trim(),
        groupNumber: form.groupNumber.trim(),
        holder: form.holder,
        // Editing: a cleared date is sent as null so the server clears it. Adding: left out.
        validFrom: form.validFrom || (coverage ? null : undefined),
        validTo: form.validTo || (coverage ? null : undefined),
      });
      toast.success(coverage ? 'Insurance updated' : 'Insurance added. It shows as not verified until it is confirmed with your insurer.');
      onClose();
    } catch (err) {
      setError(errorText(err));
    }
  };

  return (
    <FormDialog open onOpenChange={(o) => !o && onClose()} title={coverage ? 'Edit insurance' : 'Add insurance'} busy={save.isPending} error={error} onSubmit={submit}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="cv-insurer" label="Insurer" error={errors.insurerId} className="space-y-1 sm:col-span-2">
          <select {...fieldProps('cv-insurer', errors.insurerId)} className={SELECT} value={form.insurerId} onChange={(e) => set({ insurerId: e.target.value })}>
            <option value="">{insurers.isLoading ? 'Loading…' : 'Choose your insurer'}</option>
            {(insurers.data ?? []).map((i) => <option key={i.insurerId} value={i.insurerId}>{i.name}</option>)}
          </select>
        </Field>
        <Field id="cv-member" label="Member number" error={errors.memberNumber}>
          <Input {...fieldProps('cv-member', errors.memberNumber)} maxLength={100} value={form.memberNumber} onChange={(e) => set({ memberNumber: e.target.value })} />
        </Field>
        <Field id="cv-holder" label="Who holds the policy">
          <select id="cv-holder" className={SELECT} value={form.holder} onChange={(e) => set({ holder: e.target.value as CoverageHolder })}>
            {Object.entries(HOLDERS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </Field>
        <Field id="cv-policy" label="Policy number (optional)">
          <Input id="cv-policy" maxLength={100} value={form.policyNumber} onChange={(e) => set({ policyNumber: e.target.value })} />
        </Field>
        <Field id="cv-group" label="Group number (optional)">
          <Input id="cv-group" maxLength={100} value={form.groupNumber} onChange={(e) => set({ groupNumber: e.target.value })} />
        </Field>
        <Field id="cv-from" label="Valid from (optional)">
          <Input id="cv-from" type="date" value={form.validFrom} onChange={(e) => set({ validFrom: e.target.value })} />
        </Field>
        <Field id="cv-to" label="Valid to (optional)" error={errors.validTo}>
          <Input {...fieldProps('cv-to', errors.validTo)} type="date" value={form.validTo} onChange={(e) => set({ validTo: e.target.value })} />
        </Field>
      </div>
      {recheck ? <Notice tone="warning">Changing the insurer, member number or policy number means it must be confirmed with your insurer again.</Notice> : null}
    </FormDialog>
  );
}
