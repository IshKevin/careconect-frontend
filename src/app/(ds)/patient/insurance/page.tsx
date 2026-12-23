'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { FileDown, FileText, Plus, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Empty, ErrorState, Loading, Notice, PageHeader, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import {
  COVERAGE_STATUS_KEY,
  Field,
  FormDialog,
  HOLDER_KEY,
  METHOD_KEY,
  SELECT,
  day,
  fieldProps,
  httpStatus,
  labelOf,
  when,
  type FieldErrors,
  type InsuranceKey,
} from '@/components/coordination/shared';
import { CheckHistory } from '@/components/coordination/InsuranceDesk';
import { ClaimsTable } from '@/components/coordination/Claims';
import { useClaims, useCoordinationMutation, useInsurers, useMyCoverages } from '@/hooks/useCoordination';
import * as CC from '@/lib/api/coordination';
import { COVERAGE_STATUS_TEXT, HOLDERS, METHOD_TEXT, type Coverage, type CoverageHolder, type CoverageInput } from '@/types/coordination';
import { useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/insurance';
import common from '@/i18n/messages/common';

// CC08, CC09, CC10, PA09: the patient's insurance, its checks, their claims, and a copy of their
// health record. A coverage shows "verified" only after the insurer confirmed it.

const STATUS_HELP: Record<string, InsuranceKey> = {
  unverified: 'helpUnverified',
  verified: 'helpVerified',
  not_eligible: 'helpNotEligible',
  expired: 'helpExpired',
};

export default function PatientInsurancePage() {
  const t = useT(text);
  const tc = useT(common);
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
      toast.success(t('savedFile', { name }));
    } catch (err) {
      toast.error(errorText(err, t('recordDownloadFailed')));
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
          r.result === 'eligible' ? t('askEligible')
            : r.result === 'not_eligible' ? t('askNotEligible')
              : r.result === 'error' ? t('askError')
                : t('askUnknown'),
      });
    } catch (err) {
      // 409: there is no approved connection to this insurer; staff confirm by hand.
      setNotice({ coverageId: c.coverageId, tone: httpStatus(err) === 409 ? 'info' : 'error', text: errorText(err) });
    }
  };

  const removeCoverage = async (c: Coverage) => {
    if (!window.confirm(t('removeConfirm', { insurer: c.insurerName ?? t('thisInsurance'), number: c.memberNumber }))) return;
    try {
      await remove.mutateAsync(c.coverageId);
      toast.success(t('removed'));
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  const list = coverages.data ?? [];
  const addButton = (
    <Button className="h-11" onClick={() => setEditing('new')}><Plus aria-hidden /> {t('addInsurance')}</Button>
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('title')}
        description={t('description')}
        actions={
          <Button variant="outline" className="h-11" onClick={download} disabled={downloading}>
            <FileDown aria-hidden /> {downloading ? t('preparing') : t('downloadRecord')}
          </Button>
        }
      />

      <Section title={t('myInsurance')} action={list.length ? addButton : undefined}>
        {coverages.isLoading ? <Loading rows={2} /> : coverages.error ? (
          <ErrorState error={coverages.error} message={errorText(coverages.error, t('coveragesLoadFailed'))} onRetry={() => coverages.refetch()} />
        ) : !list.length ? (
          <Empty icon={ShieldCheck} action={addButton}>{t('noInsurance')}</Empty>
        ) : (
          <ul className="space-y-3">
            {list.map((c) => (
              <li key={c.coverageId} className="space-y-2 rounded-xl border border-border p-4 text-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 space-y-0.5">
                    <p className="flex flex-wrap items-center gap-2 font-medium text-slate-900">
                      {c.insurerName ?? t('insurer')} <StatusBadge value={c.status} label={labelOf(t, COVERAGE_STATUS_KEY, c.status, COVERAGE_STATUS_TEXT)} />
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {[
                        t('memberPart', { number: c.memberNumber }),
                        c.policyNumber ? t('policyPart', { number: c.policyNumber }) : null,
                        c.groupNumber ? t('groupPart', { number: c.groupNumber }) : null,
                        t('holderPart', { holder: labelOf(t, HOLDER_KEY, c.holder, HOLDERS) }),
                      ].filter(Boolean).join(' · ')}
                    </p>
                    {STATUS_HELP[c.status] ? <p className="text-xs text-slate-700">{t(STATUS_HELP[c.status])}</p> : null}
                    {c.verification ? (
                      <p className="text-xs text-slate-700">
                        {t('confirmedPatient', {
                          date: when(c.verification.checkedAt),
                          how: c.verification.source === 'integration'
                            ? t('byInsurerSystem')
                            : METHOD_KEY[c.verification.method] ? t(METHOD_KEY[c.verification.method]) : METHOD_TEXT[c.verification.method] ?? t('byStaff'),
                          from: day(c.verification.coveredFrom),
                          to: day(c.verification.coveredTo),
                        })}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" className="h-11" onClick={() => askInsurer(c)} disabled={check.isPending}>{t('checkWithInsurer')}</Button>
                    <Button size="sm" variant="outline" className="h-11" onClick={() => setEditing(c)}>{tc('edit')}</Button>
                    <Button size="sm" variant="outline" className="h-11" onClick={() => removeCoverage(c)} disabled={remove.isPending}>{tc('remove')}</Button>
                    <Button size="sm" variant="ghost" className="h-11" aria-expanded={history === c.coverageId} onClick={() => setHistory(history === c.coverageId ? null : c.coverageId)}>
                      {history === c.coverageId ? t('hideChecks') : t('checks')}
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

      <Section flush title={t('myClaims')} description={t('myClaimsHint')}>
        {claims.isLoading ? <div className="p-5"><Loading rows={2} /></div> : claims.error ? (
          <ErrorState error={claims.error} message={errorText(claims.error, t('claimsLoadFailed'))} onRetry={() => claims.refetch()} />
        ) : !claims.data?.length ? (
          <Empty icon={FileText}>{t('noClaims')}</Empty>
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
  const t = useT(text);
  const tc = useT(common);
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
    if (!form.insurerId) e.insurerId = t('chooseInsurerError');
    if (form.memberNumber.trim().length < 2) e.memberNumber = t('memberNumberError');
    if (form.validFrom && form.validTo && form.validTo < form.validFrom) e.validTo = t('endBeforeStart');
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
      toast.success(coverage ? t('insuranceUpdated') : t('insuranceAdded'));
      onClose();
    } catch (err) {
      setError(errorText(err));
    }
  };

  return (
    <FormDialog open onOpenChange={(o) => !o && onClose()} title={coverage ? t('editInsurance') : t('addInsurance')} busy={save.isPending} error={error} onSubmit={submit}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="cv-insurer" label={t('insurer')} error={errors.insurerId} className="space-y-1 sm:col-span-2">
          <select {...fieldProps('cv-insurer', errors.insurerId)} className={SELECT} value={form.insurerId} onChange={(e) => set({ insurerId: e.target.value })}>
            <option value="">{insurers.isLoading ? tc('loading') : t('chooseInsurer')}</option>
            {(insurers.data ?? []).map((i) => <option key={i.insurerId} value={i.insurerId}>{i.name}</option>)}
          </select>
        </Field>
        <Field id="cv-member" label={t('memberNumber')} error={errors.memberNumber}>
          <Input {...fieldProps('cv-member', errors.memberNumber)} className="h-11" maxLength={100} value={form.memberNumber} onChange={(e) => set({ memberNumber: e.target.value })} />
        </Field>
        <Field id="cv-holder" label={t('whoHolds')}>
          <select id="cv-holder" className={SELECT} value={form.holder} onChange={(e) => set({ holder: e.target.value as CoverageHolder })}>
            {Object.keys(HOLDERS).map((k) => <option key={k} value={k}>{labelOf(t, HOLDER_KEY, k, HOLDERS)}</option>)}
          </select>
        </Field>
        <Field id="cv-policy" label={t('policyNumberOptional')}>
          <Input id="cv-policy" className="h-11" maxLength={100} value={form.policyNumber} onChange={(e) => set({ policyNumber: e.target.value })} />
        </Field>
        <Field id="cv-group" label={t('groupNumberOptional')}>
          <Input id="cv-group" className="h-11" maxLength={100} value={form.groupNumber} onChange={(e) => set({ groupNumber: e.target.value })} />
        </Field>
        <Field id="cv-from" label={t('validFromOptional')}>
          <Input id="cv-from" className="h-11" type="date" value={form.validFrom} onChange={(e) => set({ validFrom: e.target.value })} />
        </Field>
        <Field id="cv-to" label={t('validToOptional')} error={errors.validTo}>
          <Input {...fieldProps('cv-to', errors.validTo)} className="h-11" type="date" value={form.validTo} onChange={(e) => set({ validTo: e.target.value })} />
        </Field>
      </div>
      {recheck ? <Notice tone="warning">{t('recheckWarning')}</Notice> : null}
    </FormDialog>
  );
}
