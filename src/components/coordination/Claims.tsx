'use client';

import { useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { ArrowLeft, FileText, Plus, Scale } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { DataTable, Empty, ErrorState, Loading, Notice, PageHeader, Section, StatCard, StatusBadge, errorText, formatRwf } from '@/components/dashboard/common';
import { Field, FormDialog, SELECT, day, fieldProps, when, words, type FieldErrors } from '@/components/coordination/shared';
import { AdminPatientPicker, FacilityPatientPicker, type PickedPatient } from '@/components/coordination/PatientPicker';
import { Facts } from '@/components/platform/shared';
import { useQuery } from '@tanstack/react-query';
import { getFacilities } from '@/lib/api/admin';
import { useClaim, useClaimable, useClaimReconciliation, useClaims, useCoordinationMutation, usePatientCoverages } from '@/hooks/useCoordination';
import * as CC from '@/lib/api/coordination';
import { CLAIM_ACTIONS_FROM, CLAIM_STATUSES, type Claim, type ClaimAction, type ClaimDetail } from '@/types/coordination';
import { useT, type TFunction } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/insurance';
import common from '@/i18n/messages/common';
import statusText from '@/i18n/messages/status';

// CC10: insurance claims. Claims are sent to the insurer outside IsanoMed; staff record what was
// sent and what came back. Used by platform admins (/admin/claims) and facility admins
// (/facility/:id/claims). The server checks who may do what.

type T = TFunction<typeof text.en>;
type Key = keyof typeof text.en;

const cents = (v: string | number | null | undefined) => Math.round(Number(v ?? 0) * 100);
const amountError = (t: T, raw: string, max: number | null, maxText: string) => {
  const n = Number(raw);
  if (!raw.trim() || !Number.isFinite(n) || n <= 0) return t('amountAboveZero');
  if (max !== null && cents(n) > max) return maxText;
  return undefined;
};

/** A status value in the person's language (the shared status words), or the value made readable. */
const useStatusWord = () => {
  const ts = useT(statusText);
  return (value: string | null | undefined) => {
    const key = (value ?? '').toLowerCase();
    return key in statusText.en ? ts(key as keyof typeof statusText.en) : words(value);
  };
};

type Scope = { facilityId?: string };

/** The claims list, with "New claim" and the reconciliation view. */
export function ClaimsBoard({ facilityId, detailHref }: Scope & { detailHref: (claimId: string) => string }) {
  const t = useT(text);
  const statusWord = useStatusWord();
  const isAdminView = !facilityId;
  const [tab, setTab] = useState<'claims' | 'reconciliation'>('claims');
  const [status, setStatus] = useState('');
  const [facilityFilter, setFacilityFilter] = useState('');
  const [creating, setCreating] = useState(false);
  // Platform admins can narrow to one facility; facility admins are already scoped to theirs.
  const facilities = useQuery({ queryKey: ['admin', 'facilities'], queryFn: getFacilities, enabled: isAdminView });
  const scopeFacility = facilityId ?? (facilityFilter || undefined);
  const claims = useClaims({ status: status || undefined, facilityId: scopeFacility }, tab === 'claims');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 rounded-lg bg-slate-100 p-1 text-sm" role="tablist" aria-label={t('claimsView')}>
          {(['claims', 'reconciliation'] as const).map((v) => (
            <button key={v} type="button" role="tab" aria-selected={tab === v}
              className={`min-h-11 rounded-md px-3 py-1.5 font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${tab === v ? 'bg-card text-slate-900 shadow-sm' : 'text-muted-foreground hover:text-slate-900'}`}
              onClick={() => setTab(v)}>
              {v === 'claims' ? t('claims') : t('reconciliation')}
            </button>
          ))}
        </div>
        <Button className="h-11" onClick={() => setCreating(true)}><Plus aria-hidden /> {t('newClaim')}</Button>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        {tab === 'claims' ? (
          <div className="w-48 space-y-1">
            <label htmlFor="claim-status" className="block text-sm font-medium text-slate-700">{t('status')}</label>
            <select id="claim-status" className={SELECT} value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">{t('any')}</option>
              {CLAIM_STATUSES.map((s) => <option key={s} value={s}>{statusWord(s)}</option>)}
            </select>
          </div>
        ) : null}
        {isAdminView ? (
          <div className="w-64 space-y-1">
            <label htmlFor="claim-facility" className="block text-sm font-medium text-slate-700">{t('facility')}</label>
            <select id="claim-facility" className={SELECT} value={facilityFilter} onChange={(e) => setFacilityFilter(e.target.value)}>
              <option value="">{t('allFacilities')}</option>
              {(facilities.data ?? []).map((f) => <option key={f.facilityId} value={f.facilityId}>{f.name}</option>)}
            </select>
          </div>
        ) : null}
      </div>

      {tab === 'reconciliation' ? (
        <ReconciliationView facilityId={scopeFacility} detailHref={detailHref} />
      ) : claims.isLoading ? (
        <Loading rows={4} />
      ) : claims.error || !claims.data ? (
        <ErrorState error={claims.error} message={errorText(claims.error, t('claimsListLoadFailed'))} onRetry={() => claims.refetch()} />
      ) : !claims.data.length ? (
        <Empty icon={FileText}>{t('noClaimsFiltered')}</Empty>
      ) : (
        <Section flush title={t('claims')} description={t('claimsShown', { count: claims.data.length })}>
          <ClaimsTable claims={claims.data} detailHref={detailHref} />
        </Section>
      )}

      {creating ? <NewClaimDialog facilityId={facilityId} detailHref={detailHref} onClose={() => setCreating(false)} /> : null}
    </div>
  );
}

export function ClaimsTable({ claims, detailHref, showPatient = true }: { claims: Claim[]; detailHref?: (claimId: string) => string; showPatient?: boolean }) {
  const t = useT(text);
  const tc = useT(common);
  return (
    <DataTable>
      <thead>
        <tr>
          <th>{t('colClaim')}</th>
          {showPatient ? <th>{t('colPatient')}</th> : null}
          <th>{t('colInsurer')}</th>
          <th>{t('colInvoice')}</th>
          <th className="text-right">{t('colClaimed')}</th>
          <th className="text-right">{t('colApproved')}</th>
          <th className="text-right">{t('colPaid')}</th>
          <th>{t('colStatus')}</th>
        </tr>
      </thead>
      <tbody>
        {claims.map((c) => (
          <tr key={c.claimId}>
            <td className="whitespace-nowrap font-medium text-slate-900">
              {detailHref ? <Link className="underline-offset-2 hover:underline" href={detailHref(c.claimId)}>{c.claimNumber}</Link> : c.claimNumber}
              <div className="text-xs font-normal text-muted-foreground">{when(c.updatedAt)}</div>
            </td>
            {showPatient ? <td>{c.patientName ?? tc('dash')}</td> : null}
            <td>{c.insurerName ?? tc('dash')}<div className="text-xs text-muted-foreground">{t('memberPart', { number: c.memberNumber })}</div></td>
            <td className="whitespace-nowrap">{c.invoiceNumber}<div className="text-xs text-muted-foreground">{day(c.invoiceDate)} · {formatRwf(c.invoiceTotal)}</div></td>
            <td className="whitespace-nowrap text-right tabular-nums">{formatRwf(c.amountClaimed)}</td>
            <td className="whitespace-nowrap text-right tabular-nums">{c.amountApproved !== null ? formatRwf(c.amountApproved) : tc('dash')}</td>
            <td className="whitespace-nowrap text-right tabular-nums">{c.amountPaid !== null && Number(c.amountPaid) ? formatRwf(c.amountPaid) : tc('dash')}</td>
            <td><StatusBadge value={c.status} /></td>
          </tr>
        ))}
      </tbody>
    </DataTable>
  );
}

function NewClaimDialog({ facilityId, detailHref, onClose }: Scope & { detailHref: (claimId: string) => string; onClose: () => void }) {
  const t = useT(text);
  const tc = useT(common);
  const statusWord = useStatusWord();
  const [patient, setPatient] = useState<PickedPatient | null>(null);
  const [invoiceId, setInvoiceId] = useState('');
  const [coverageId, setCoverageId] = useState('');
  const [amount, setAmount] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<Claim | null>(null);
  const invoices = useClaimable(patient?.userId ?? null);
  const coverages = usePatientCoverages(patient?.userId ?? null);
  const verified = (coverages.data ?? []).filter((c) => c.status === 'verified');
  const invoice = invoices.data?.find((i) => i.invoiceId === invoiceId);
  const create = useCoordinationMutation(() => CC.createClaim({ invoiceId, coverageId, amountClaimed: Number(amount) }));

  const choosePatient = (p: PickedPatient | null) => {
    setPatient(p);
    setInvoiceId('');
    setCoverageId('');
    setAmount('');
  };

  const submit = async () => {
    const e: FieldErrors = {};
    if (!patient) e.patient = t('choosePatientError');
    if (!invoiceId) e.invoice = t('chooseInvoiceError');
    if (!coverageId) e.coverage = t('chooseCoverageError');
    const ae = amountError(t, amount, invoice ? cents(invoice.total) : null, t('amountOverInvoice'));
    if (ae) e.amount = ae;
    setErrors(e);
    if (Object.keys(e).length) return;
    setError(null);
    try {
      setCreated(await create.mutateAsync(undefined));
      toast.success(t('claimCreatedToast'));
    } catch (err) {
      setError(errorText(err));
    }
  };

  if (created) {
    return (
      <FormDialog open onOpenChange={(o) => !o && onClose()} title={t('claimCreated')} submitLabel={tc('close')} onSubmit={onClose}>
        <Notice tone="success">
          {t('claimDraftNotice', { number: created.claimNumber })}{' '}
          <Link className="font-medium underline" href={detailHref(created.claimId)}>{t('openClaim')}</Link>
        </Notice>
      </FormDialog>
    );
  }

  return (
    <FormDialog
      open
      onOpenChange={(o) => !o && onClose()}
      title={t('newClaim')}
      description={t('newClaimHint')}
      submitLabel={t('createClaim')}
      busy={create.isPending}
      error={error}
      onSubmit={submit}
    >
      <Field id="nc-patient" label={t('patient')} error={errors.patient}>
        {facilityId ? (
          <FacilityPatientPicker id="nc-patient" facilityId={facilityId} value={patient} onChange={choosePatient} />
        ) : (
          <AdminPatientPicker id="nc-patient" value={patient} onChange={choosePatient} />
        )}
      </Field>
      {patient ? (
        <>
          <Field id="nc-invoice" label={t('invoice')} error={errors.invoice} hint={t('invoiceHint')}>
            {invoices.isLoading ? <Loading rows={1} /> : invoices.error ? (
              <Notice tone="error">{errorText(invoices.error)}</Notice>
            ) : (
              <select {...fieldProps('nc-invoice', errors.invoice, true)} className={SELECT} value={invoiceId}
                onChange={(e) => {
                  setInvoiceId(e.target.value);
                  const inv = invoices.data?.find((i) => i.invoiceId === e.target.value);
                  if (inv?.total) setAmount(Number(inv.total).toFixed(2));
                }}>
                <option value="">{invoices.data?.length ? t('chooseInvoice') : t('noClaimableInvoice')}</option>
                {(invoices.data ?? []).map((i) => (
                  <option key={i.invoiceId} value={i.invoiceId}>{i.invoiceNumber} · {day(i.invoiceDate)} · {formatRwf(i.total)} · {statusWord(i.status)}</option>
                ))}
              </select>
            )}
          </Field>
          <Field id="nc-coverage" label={t('coverage')} error={errors.coverage} hint={t('coverageHint')}>
            {coverages.isLoading ? <Loading rows={1} /> : coverages.error ? (
              <Notice tone="error">{errorText(coverages.error)}</Notice>
            ) : (
              <select {...fieldProps('nc-coverage', errors.coverage, true)} className={SELECT} value={coverageId} onChange={(e) => setCoverageId(e.target.value)}>
                <option value="">{verified.length ? t('chooseCoverage') : t('noVerifiedCoverage')}</option>
                {verified.map((c) => (
                  <option key={c.coverageId} value={c.coverageId}>
                    {t('coverageOption', {
                      insurer: c.insurerName ?? t('insurer'),
                      number: c.memberNumber,
                      from: day(c.verification?.coveredFrom ?? c.validFrom),
                      to: day(c.verification?.coveredTo ?? c.validTo),
                    })}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <Field id="nc-amount" label={t('amountClaimed')} error={errors.amount} hint={invoice ? t('amountClaimedHint', { total: formatRwf(invoice.total) }) : undefined}>
            <Input {...fieldProps('nc-amount', errors.amount, !!invoice)} className="h-11" type="number" inputMode="decimal" min="0" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} />
          </Field>
        </>
      ) : null}
    </FormDialog>
  );
}

// ---- detail ----

const ACTION_LABEL: Record<ClaimAction['action'], Key> = {
  submit: 'actionSubmit',
  acknowledge: 'actionAcknowledge',
  approve: 'actionApprove',
  reject: 'actionReject',
  record_payment: 'actionRecordPayment',
  cancel: 'actionCancel',
};
const EVENT_LABEL: Record<string, Key> = {
  created: 'eventCreated',
  submit: 'eventSubmit',
  acknowledge: 'eventAcknowledge',
  approve: 'eventApprove',
  reject: 'eventReject',
  record_payment: 'eventRecordPayment',
  cancel: 'eventCancel',
};
const describeDetail = (t: T, d: Record<string, unknown> | null) => {
  if (!d) return '';
  const parts: string[] = [];
  if (typeof d.insurerReference === 'string') parts.push(t('detailReference', { reference: d.insurerReference }));
  if (d.amountClaimed !== undefined) parts.push(t('detailClaimed', { amount: formatRwf(d.amountClaimed as number) }));
  if (d.amountApproved !== undefined) parts.push(t('detailApproved', { amount: formatRwf(d.amountApproved as number) }));
  if (d.amountPaid !== undefined) parts.push(t('detailPaid', { amount: formatRwf(d.amountPaid as number) }));
  if (typeof d.note === 'string' && d.note) parts.push(`“${d.note}”`);
  return parts.join(' · ');
};

export function ClaimDetailView({ claimId, backHref }: { claimId: string; backHref: string }) {
  const t = useT(text);
  const tc = useT(common);
  const statusWord = useStatusWord();
  const { data, isLoading, error, refetch } = useClaim(claimId);
  const [action, setAction] = useState<ClaimAction['action'] | null>(null);

  return (
    <div className="space-y-6">
      <Link href={backHref} className="inline-flex min-h-11 items-center gap-1 text-sm text-muted-foreground hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <ArrowLeft className="size-4" aria-hidden /> {t('allClaims')}
      </Link>
      {isLoading ? <Loading rows={4} /> : error || !data ? (
        <ErrorState error={error} message={errorText(error, t('claimLoadFailed'))} onRetry={() => refetch()} />
      ) : (
        <>
          <PageHeader
            title={<span className="flex flex-wrap items-center gap-2">{t('claimTitle', { number: data.claimNumber })} <StatusBadge value={data.status} /></span>}
            description={[data.patientName ?? t('patient'), data.insurerName ?? t('insurer'), t('memberPart', { number: data.memberNumber })].join(' · ')}
          />
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard label={t('claimed')} value={formatRwf(data.amountClaimed)} hint={t('invoiceTotal', { amount: formatRwf(data.invoiceTotal) })} />
            <StatCard label={t('approved')} value={data.amountApproved !== null ? formatRwf(data.amountApproved) : tc('dash')} hint={data.status === 'partially_approved' ? t('partlyApproved') : undefined} />
            <StatCard label={t('paidByInsurer')} value={formatRwf(data.amountPaid)} />
          </div>
          <Section title={t('details')}>
            <Facts
              rows={[
                [t('invoice'), `${data.invoiceNumber} · ${day(data.invoiceDate)} · ${statusWord(data.invoiceStatus)}`],
                [t('insurerReference'), data.insurerReference ?? t('notSubmittedYet')],
                [t('submitted'), when(data.submittedAt)],
                [t('decided'), when(data.decidedAt)],
                [t('fullyPaid'), when(data.paidAt)],
                [t('decisionNote'), data.decisionNote ?? tc('dash')],
              ]}
            />
          </Section>
          <ClaimActions claim={data} onPick={setAction} />
          <Section title={t('history')} description={t('historyHint')}>
            <ol className="space-y-2 text-sm">
              {data.events.map((e, i) => (
                <li key={i}>
                  <span className="font-medium">{EVENT_LABEL[e.action] ? t(EVENT_LABEL[e.action]) : words(e.action)}</span>
                  <span className="text-muted-foreground"> · {when(e.at)}{e.fromStatus && e.toStatus && e.fromStatus !== e.toStatus ? ` · ${statusWord(e.fromStatus)} → ${statusWord(e.toStatus)}` : ''}</span>
                  {describeDetail(t, e.detail) ? <p className="text-xs text-slate-600">{describeDetail(t, e.detail)}</p> : null}
                </li>
              ))}
            </ol>
          </Section>
          {action ? <ActionDialog claim={data} action={action} onClose={() => setAction(null)} /> : null}
        </>
      )}
    </div>
  );
}

function ClaimActions({ claim, onPick }: { claim: ClaimDetail; onPick: (a: ClaimAction['action']) => void }) {
  const t = useT(text);
  const allowed = (Object.keys(CLAIM_ACTIONS_FROM) as ClaimAction['action'][]).filter((a) => CLAIM_ACTIONS_FROM[a].includes(claim.status));
  if (claim.status === 'paid' && cents(claim.amountPaid) >= cents(claim.amountApproved)) {
    return <Notice tone="success">{t('claimFullyPaid')}</Notice>;
  }
  if (!allowed.length) return null;
  return (
    <Section title={t('recordWhatHappened')} description={t('recordWhatHappenedHint')}>
      <div className="flex flex-wrap gap-2">
        {allowed.map((a) => (
          <Button key={a} className="h-11" variant={a === 'cancel' || a === 'reject' ? 'outline' : 'default'} onClick={() => onPick(a)}>{t(ACTION_LABEL[a])}</Button>
        ))}
      </div>
    </Section>
  );
}

function ActionDialog({ claim, action, onClose }: { claim: ClaimDetail; action: ClaimAction['action']; onClose: () => void }) {
  const t = useT(text);
  const tc = useT(common);
  const statusWord = useStatusWord();
  const [reference, setReference] = useState('');
  const [amount, setAmount] = useState(action === 'approve' ? Number(claim.amountClaimed ?? 0).toFixed(2) : action === 'record_payment' ? ((cents(claim.amountApproved) - cents(claim.amountPaid)) / 100).toFixed(2) : '');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const act = useCoordinationMutation((body: ClaimAction) => CC.actOnClaim(claim.claimId, body));
  const noteRequired = action === 'reject' || action === 'cancel';
  const outstanding = cents(claim.amountApproved) - cents(claim.amountPaid);
  const partial = action === 'approve' && Number(amount) > 0 && cents(amount) < cents(claim.amountClaimed);

  const submit = async () => {
    const e: FieldErrors = {};
    if (action === 'submit' && !reference.trim()) e.reference = t('referenceForClaim');
    if (action === 'approve') {
      const ae = amountError(t, amount, cents(claim.amountClaimed), t('approvedOverClaimed'));
      if (ae) e.amount = ae;
    }
    if (action === 'record_payment') {
      const ae = amountError(t, amount, outstanding, t('paymentsOverApproved', { amount: formatRwf(outstanding / 100) }));
      if (ae) e.amount = ae;
    }
    if (noteRequired && note.trim().length < 5) e.note = action === 'reject' ? t('rejectReasonMissing') : t('cancelReasonMissing');
    setErrors(e);
    if (Object.keys(e).length) return;
    const n = note.trim() || undefined;
    const body: ClaimAction =
      action === 'submit' ? { action, insurerReference: reference.trim() }
        : action === 'acknowledge' ? { action, note: n }
          : action === 'approve' ? { action, amountApproved: Number(amount), note: n }
            : action === 'reject' ? { action, note: note.trim() }
              : action === 'record_payment' ? { action, amountPaid: Number(amount), note: n }
                : { action: 'cancel', note: note.trim() };
    setError(null);
    try {
      const updated = await act.mutateAsync(body);
      toast.success(t('claimNowStatus', { status: statusWord(updated.status) }));
      onClose();
    } catch (err) {
      setError(errorText(err));
    }
  };

  return (
    <FormDialog
      open
      onOpenChange={(o) => !o && onClose()}
      title={t('actionTitle', { action: t(ACTION_LABEL[action]), number: claim.claimNumber })}
      submitLabel={action === 'cancel' ? t('actionCancel') : tc('save')}
      destructive={action === 'cancel' || action === 'reject'}
      busy={act.isPending}
      error={error}
      onSubmit={submit}
    >
      {action === 'submit' ? (
        <Field id="ca-ref" label={t('insurerReferenceLabel')} hint={t('insurerReferenceHint')} error={errors.reference}>
          <Input {...fieldProps('ca-ref', errors.reference, true)} className="h-11" maxLength={200} value={reference} onChange={(e) => setReference(e.target.value)} autoFocus />
        </Field>
      ) : null}
      {action === 'approve' || action === 'record_payment' ? (
        <Field
          id="ca-amount"
          label={action === 'approve' ? t('amountApproved') : t('amountPaidNow')}
          hint={action === 'approve'
            ? t('approveHint', { amount: formatRwf(claim.amountClaimed) })
            : t('paymentHint', { approved: formatRwf(claim.amountApproved), paid: formatRwf(claim.amountPaid) })}
          error={errors.amount}
        >
          <Input {...fieldProps('ca-amount', errors.amount, true)} className="h-11" type="number" inputMode="decimal" min="0" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} autoFocus />
        </Field>
      ) : null}
      {partial ? <Notice tone="info"><strong>{t('partialNotice')}</strong></Notice> : null}
      {action !== 'submit' ? (
        <Field id="ca-note" label={noteRequired ? (action === 'reject' ? t('rejectReason') : t('cancelReason')) : t('noteOptional')} error={errors.note}>
          <Textarea {...fieldProps('ca-note', errors.note)} rows={3} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
        </Field>
      ) : null}
    </FormDialog>
  );
}

// ---- reconciliation ----

export function ReconciliationView({ facilityId, detailHref }: Scope & { detailHref: (claimId: string) => string }) {
  const t = useT(text);
  const { data, isLoading, error, refetch } = useClaimReconciliation(facilityId);
  if (isLoading) return <Loading rows={3} />;
  if (error || !data) return <ErrorState error={error} message={errorText(error, t('reconciliationLoadFailed'))} onRetry={() => refetch()} />;
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-4">
        <StatCard label={t('openAndSettled')} value={data.claims} hint={t('openAndSettledHint')} />
        <StatCard label={t('claimed')} value={formatRwf(data.totals.claimed)} />
        <StatCard label={t('approved')} value={formatRwf(data.totals.approved)} />
        <StatCard label={t('paidByInsurers')} value={formatRwf(data.totals.paid)} />
      </div>
      <Section flush title={t('problems')} description={t('problemsHint')}>
        {!data.problems.length ? (
          <Empty icon={Scale}>{t('noProblems')}</Empty>
        ) : (
          <DataTable>
            <thead><tr><th>{t('colClaim')}</th><th>{t('colInvoice')}</th><th>{t('colProblem')}</th></tr></thead>
            <tbody>
              {data.problems.map((p, i) => (
                <tr key={`${p.claimId}-${i}`}>
                  <td className="whitespace-nowrap font-medium"><Link className="hover:underline" href={detailHref(p.claimId)}>{p.claimNumber}</Link></td>
                  <td className="whitespace-nowrap">{p.invoiceNumber}</td>
                  {/* The problem text comes from the server as written there. */}
                  <td className="text-rose-800"><span aria-hidden>⚠ </span>{p.problem}</td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        )}
      </Section>
    </div>
  );
}
