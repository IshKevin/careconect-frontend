'use client';

import { useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { ArrowLeft, FileText, Plus, Scale } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { DataTable, Empty, Loading, Notice, PageHeader, Section, StatCard, StatusBadge, errorText, formatRwf } from '@/components/dashboard/common';
import { Field, FormDialog, SELECT, day, fieldProps, when, words, type FieldErrors } from '@/components/coordination/shared';
import { AdminPatientPicker, FacilityPatientPicker, type PickedPatient } from '@/components/coordination/PatientPicker';
import { Facts } from '@/components/platform/shared';
import { useQuery } from '@tanstack/react-query';
import { getFacilities } from '@/lib/api/admin';
import { useClaim, useClaimable, useClaimReconciliation, useClaims, useCoordinationMutation, usePatientCoverages } from '@/hooks/useCoordination';
import * as CC from '@/lib/api/coordination';
import { CLAIM_ACTIONS_FROM, CLAIM_STATUSES, type Claim, type ClaimAction, type ClaimDetail } from '@/types/coordination';

// CC10: insurance claims. Claims are sent to the insurer outside IsanoMed; staff record what was
// sent and what came back. Used by platform admins (/admin/claims) and facility admins
// (/facility/:id/claims). The server checks who may do what.

const cents = (v: string | number | null | undefined) => Math.round(Number(v ?? 0) * 100);
const amountError = (raw: string, max: number | null, maxText: string) => {
  const n = Number(raw);
  if (!raw.trim() || !Number.isFinite(n) || n <= 0) return 'Enter an amount above zero.';
  if (max !== null && cents(n) > max) return maxText;
  return undefined;
};

type Scope = { facilityId?: string };

/** The claims list, with "New claim" and the reconciliation view. */
export function ClaimsBoard({ facilityId, detailHref }: Scope & { detailHref: (claimId: string) => string }) {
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
        <div className="flex gap-1 rounded-lg bg-slate-100 p-1 text-sm" role="tablist" aria-label="Claims view">
          {(['claims', 'reconciliation'] as const).map((t) => (
            <button key={t} type="button" role="tab" aria-selected={tab === t}
              className={`rounded-md px-3 py-1.5 font-medium ${tab === t ? 'bg-card text-slate-900 shadow-sm' : 'text-muted-foreground hover:text-slate-900'}`}
              onClick={() => setTab(t)}>
              {t === 'claims' ? 'Claims' : 'Reconciliation'}
            </button>
          ))}
        </div>
        <Button onClick={() => setCreating(true)}><Plus /> New claim</Button>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        {tab === 'claims' ? (
          <div className="w-48 space-y-1">
            <label htmlFor="claim-status" className="block text-sm font-medium text-slate-700">Status</label>
            <select id="claim-status" className={SELECT} value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">Any</option>
              {CLAIM_STATUSES.map((s) => <option key={s} value={s} className="capitalize">{words(s)}</option>)}
            </select>
          </div>
        ) : null}
        {isAdminView ? (
          <div className="w-64 space-y-1">
            <label htmlFor="claim-facility" className="block text-sm font-medium text-slate-700">Facility</label>
            <select id="claim-facility" className={SELECT} value={facilityFilter} onChange={(e) => setFacilityFilter(e.target.value)}>
              <option value="">All facilities</option>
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
        <Notice tone="error">{errorText(claims.error, 'Claims could not be loaded.')}</Notice>
      ) : !claims.data.length ? (
        <Empty icon={FileText}>No claims for these filters.</Empty>
      ) : (
        <Section flush title="Claims" description={`${claims.data.length} shown, most recently changed first`}>
          <ClaimsTable claims={claims.data} detailHref={detailHref} />
        </Section>
      )}

      {creating ? <NewClaimDialog facilityId={facilityId} detailHref={detailHref} onClose={() => setCreating(false)} /> : null}
    </div>
  );
}

export function ClaimsTable({ claims, detailHref, showPatient = true }: { claims: Claim[]; detailHref?: (claimId: string) => string; showPatient?: boolean }) {
  return (
    <DataTable>
      <thead>
        <tr>
          <th>Claim</th>
          {showPatient ? <th>Patient</th> : null}
          <th>Insurer</th>
          <th>Invoice</th>
          <th className="text-right">Claimed</th>
          <th className="text-right">Approved</th>
          <th className="text-right">Paid</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        {claims.map((c) => (
          <tr key={c.claimId}>
            <td className="whitespace-nowrap font-medium text-slate-900">
              {detailHref ? <Link className="underline-offset-2 hover:underline" href={detailHref(c.claimId)}>{c.claimNumber}</Link> : c.claimNumber}
              <div className="text-xs font-normal text-muted-foreground">{when(c.updatedAt)}</div>
            </td>
            {showPatient ? <td>{c.patientName ?? '—'}</td> : null}
            <td>{c.insurerName ?? '—'}<div className="text-xs text-muted-foreground">Member {c.memberNumber}</div></td>
            <td className="whitespace-nowrap">{c.invoiceNumber}<div className="text-xs text-muted-foreground">{day(c.invoiceDate)} · {formatRwf(c.invoiceTotal)}</div></td>
            <td className="whitespace-nowrap text-right tabular-nums">{formatRwf(c.amountClaimed)}</td>
            <td className="whitespace-nowrap text-right tabular-nums">{c.amountApproved !== null ? formatRwf(c.amountApproved) : '—'}</td>
            <td className="whitespace-nowrap text-right tabular-nums">{c.amountPaid !== null && Number(c.amountPaid) ? formatRwf(c.amountPaid) : '—'}</td>
            <td><StatusBadge value={c.status} /></td>
          </tr>
        ))}
      </tbody>
    </DataTable>
  );
}

function NewClaimDialog({ facilityId, detailHref, onClose }: Scope & { detailHref: (claimId: string) => string; onClose: () => void }) {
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
    if (!patient) e.patient = 'Choose a patient.';
    if (!invoiceId) e.invoice = 'Choose an invoice.';
    if (!coverageId) e.coverage = 'Choose a verified coverage.';
    const ae = amountError(amount, invoice ? cents(invoice.total) : null, 'The amount cannot be more than the invoice total.');
    if (ae) e.amount = ae;
    setErrors(e);
    if (Object.keys(e).length) return;
    setError(null);
    try {
      setCreated(await create.mutateAsync(undefined));
      toast.success('Claim created as a draft');
    } catch (err) {
      setError(errorText(err));
    }
  };

  if (created) {
    return (
      <FormDialog open onOpenChange={(o) => !o && onClose()} title="Claim created" submitLabel="Close" onSubmit={onClose}>
        <Notice tone="success">
          Claim {created.claimNumber} is a draft. Send it to the insurer, then record their reference with “Submitted”.{' '}
          <Link className="font-medium underline" href={detailHref(created.claimId)}>Open the claim</Link>
        </Notice>
      </FormDialog>
    );
  }

  return (
    <FormDialog
      open
      onOpenChange={(o) => !o && onClose()}
      title="New claim"
      description="A claim is for one invoice and one coverage that was verified for the invoice date."
      submitLabel="Create claim"
      busy={create.isPending}
      error={error}
      onSubmit={submit}
    >
      <Field id="nc-patient" label="Patient" error={errors.patient}>
        {facilityId ? (
          <FacilityPatientPicker id="nc-patient" facilityId={facilityId} value={patient} onChange={choosePatient} />
        ) : (
          <AdminPatientPicker id="nc-patient" value={patient} onChange={choosePatient} />
        )}
      </Field>
      {patient ? (
        <>
          <Field id="nc-invoice" label="Invoice" error={errors.invoice} hint="Only invoices without an open claim, at facilities you manage.">
            {invoices.isLoading ? <Loading rows={1} /> : invoices.error ? (
              <Notice tone="error">{errorText(invoices.error)}</Notice>
            ) : (
              <select {...fieldProps('nc-invoice', errors.invoice, true)} className={SELECT} value={invoiceId}
                onChange={(e) => {
                  setInvoiceId(e.target.value);
                  const inv = invoices.data?.find((i) => i.invoiceId === e.target.value);
                  if (inv?.total) setAmount(Number(inv.total).toFixed(2));
                }}>
                <option value="">{invoices.data?.length ? 'Choose an invoice' : 'No invoice can be claimed'}</option>
                {(invoices.data ?? []).map((i) => (
                  <option key={i.invoiceId} value={i.invoiceId}>{i.invoiceNumber} · {day(i.invoiceDate)} · {formatRwf(i.total)} · {words(i.status)}</option>
                ))}
              </select>
            )}
          </Field>
          <Field id="nc-coverage" label="Coverage" error={errors.coverage} hint="Only verified coverages are listed. Verify a coverage under Insurance first.">
            {coverages.isLoading ? <Loading rows={1} /> : coverages.error ? (
              <Notice tone="error">{errorText(coverages.error)}</Notice>
            ) : (
              <select {...fieldProps('nc-coverage', errors.coverage, true)} className={SELECT} value={coverageId} onChange={(e) => setCoverageId(e.target.value)}>
                <option value="">{verified.length ? 'Choose a coverage' : 'No verified coverage'}</option>
                {verified.map((c) => (
                  <option key={c.coverageId} value={c.coverageId}>
                    {c.insurerName ?? 'Insurer'} · member {c.memberNumber} · covered {day(c.verification?.coveredFrom ?? c.validFrom)} to {day(c.verification?.coveredTo ?? c.validTo)}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <Field id="nc-amount" label="Amount claimed (RWF)" error={errors.amount} hint={invoice ? `No more than the invoice total, ${formatRwf(invoice.total)}.` : undefined}>
            <Input {...fieldProps('nc-amount', errors.amount, !!invoice)} type="number" inputMode="decimal" min="0" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} />
          </Field>
        </>
      ) : null}
    </FormDialog>
  );
}

// ---- detail ----

const ACTION_LABEL: Record<ClaimAction['action'], string> = {
  submit: 'Submitted to insurer',
  acknowledge: 'Insurer acknowledged',
  approve: 'Approved',
  reject: 'Rejected',
  record_payment: 'Record a payment',
  cancel: 'Cancel claim',
};
const EVENT_LABEL: Record<string, string> = {
  created: 'Created',
  submit: 'Submitted to insurer',
  acknowledge: 'Acknowledged by insurer',
  approve: 'Approved',
  reject: 'Rejected',
  record_payment: 'Payment recorded',
  cancel: 'Cancelled',
};
const describeDetail = (d: Record<string, unknown> | null) => {
  if (!d) return '';
  const parts: string[] = [];
  if (typeof d.insurerReference === 'string') parts.push(`Insurer reference ${d.insurerReference}`);
  if (d.amountClaimed !== undefined) parts.push(`Claimed ${formatRwf(d.amountClaimed as number)}`);
  if (d.amountApproved !== undefined) parts.push(`Approved ${formatRwf(d.amountApproved as number)}`);
  if (d.amountPaid !== undefined) parts.push(`Paid ${formatRwf(d.amountPaid as number)}`);
  if (typeof d.note === 'string' && d.note) parts.push(`“${d.note}”`);
  return parts.join(' · ');
};

export function ClaimDetailView({ claimId, backHref }: { claimId: string; backHref: string }) {
  const { data, isLoading, error } = useClaim(claimId);
  const [action, setAction] = useState<ClaimAction['action'] | null>(null);

  return (
    <div className="space-y-6">
      <Link href={backHref} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-slate-900">
        <ArrowLeft className="size-4" /> All claims
      </Link>
      {isLoading ? <Loading rows={4} /> : error || !data ? (
        <Notice tone="error">{errorText(error, 'This claim could not be loaded.')}</Notice>
      ) : (
        <>
          <PageHeader
            title={<span className="flex flex-wrap items-center gap-2">Claim {data.claimNumber} <StatusBadge value={data.status} /></span>}
            description={`${data.patientName ?? 'Patient'} · ${data.insurerName ?? 'Insurer'} · member ${data.memberNumber}`}
          />
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard label="Claimed" value={formatRwf(data.amountClaimed)} hint={`Invoice total ${formatRwf(data.invoiceTotal)}`} />
            <StatCard label="Approved" value={data.amountApproved !== null ? formatRwf(data.amountApproved) : '—'} hint={data.status === 'partially_approved' ? 'Partly approved' : undefined} />
            <StatCard label="Paid by insurer" value={formatRwf(data.amountPaid)} />
          </div>
          <Section title="Details">
            <Facts
              rows={[
                ['Invoice', `${data.invoiceNumber} · ${day(data.invoiceDate)} · ${words(data.invoiceStatus)}`],
                ['Insurer reference', data.insurerReference ?? 'Not submitted yet'],
                ['Submitted', when(data.submittedAt)],
                ['Decided', when(data.decidedAt)],
                ['Fully paid', when(data.paidAt)],
                ['Decision note', data.decisionNote ?? '—'],
              ]}
            />
          </Section>
          <ClaimActions claim={data} onPick={setAction} />
          <Section title="History" description="Every change to this claim.">
            <ol className="space-y-2 text-sm">
              {data.events.map((e, i) => (
                <li key={i}>
                  <span className="font-medium">{EVENT_LABEL[e.action] ?? words(e.action)}</span>
                  <span className="text-muted-foreground"> · {when(e.at)}{e.fromStatus && e.toStatus && e.fromStatus !== e.toStatus ? ` · ${words(e.fromStatus)} → ${words(e.toStatus)}` : ''}</span>
                  {describeDetail(e.detail) ? <p className="text-xs text-slate-600">{describeDetail(e.detail)}</p> : null}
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
  const allowed = (Object.keys(CLAIM_ACTIONS_FROM) as ClaimAction['action'][]).filter((a) => CLAIM_ACTIONS_FROM[a].includes(claim.status));
  if (claim.status === 'paid' && cents(claim.amountPaid) >= cents(claim.amountApproved)) {
    return <Notice tone="success">This claim is fully paid.</Notice>;
  }
  if (!allowed.length) return null;
  return (
    <Section title="Record what happened" description="Claims are sent to the insurer outside IsanoMed. Record each step here when it happens.">
      <div className="flex flex-wrap gap-2">
        {allowed.map((a) => (
          <Button key={a} variant={a === 'cancel' || a === 'reject' ? 'outline' : 'default'} onClick={() => onPick(a)}>{ACTION_LABEL[a]}</Button>
        ))}
      </div>
    </Section>
  );
}

function ActionDialog({ claim, action, onClose }: { claim: ClaimDetail; action: ClaimAction['action']; onClose: () => void }) {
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
    if (action === 'submit' && !reference.trim()) e.reference = 'Give the reference the insurer gave for this claim.';
    if (action === 'approve') {
      const ae = amountError(amount, cents(claim.amountClaimed), 'The approved amount cannot be more than the amount claimed.');
      if (ae) e.amount = ae;
    }
    if (action === 'record_payment') {
      const ae = amountError(amount, outstanding, `Payments cannot add up to more than the approved amount. Still to pay: ${formatRwf(outstanding / 100)}.`);
      if (ae) e.amount = ae;
    }
    if (noteRequired && note.trim().length < 5) e.note = action === 'reject' ? 'Say why the insurer rejected the claim (at least 5 characters).' : 'Say why the claim is cancelled (at least 5 characters).';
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
      toast.success(`Claim is now ${words(updated.status)}`);
      onClose();
    } catch (err) {
      setError(errorText(err));
    }
  };

  return (
    <FormDialog
      open
      onOpenChange={(o) => !o && onClose()}
      title={`${ACTION_LABEL[action]}: claim ${claim.claimNumber}`}
      submitLabel={action === 'cancel' ? 'Cancel claim' : 'Save'}
      destructive={action === 'cancel' || action === 'reject'}
      busy={act.isPending}
      error={error}
      onSubmit={submit}
    >
      {action === 'submit' ? (
        <Field id="ca-ref" label="Insurer’s reference" hint="The number the insurer gave when you sent the claim." error={errors.reference}>
          <Input {...fieldProps('ca-ref', errors.reference, true)} maxLength={200} value={reference} onChange={(e) => setReference(e.target.value)} autoFocus />
        </Field>
      ) : null}
      {action === 'approve' || action === 'record_payment' ? (
        <Field
          id="ca-amount"
          label={action === 'approve' ? 'Amount approved (RWF)' : 'Amount paid now (RWF)'}
          hint={action === 'approve' ? `Claimed ${formatRwf(claim.amountClaimed)}. Less than that records the claim as partly approved.` : `Approved ${formatRwf(claim.amountApproved)}, paid so far ${formatRwf(claim.amountPaid)}.`}
          error={errors.amount}
        >
          <Input {...fieldProps('ca-amount', errors.amount, true)} type="number" inputMode="decimal" min="0" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} autoFocus />
        </Field>
      ) : null}
      {partial ? <Notice tone="info">This will be recorded as <strong>partly approved</strong>.</Notice> : null}
      {action !== 'submit' ? (
        <Field id="ca-note" label={noteRequired ? (action === 'reject' ? 'Why the insurer rejected it (required)' : 'Why it is cancelled (required)') : 'Note (optional)'} error={errors.note}>
          <Textarea {...fieldProps('ca-note', errors.note)} rows={3} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
        </Field>
      ) : null}
    </FormDialog>
  );
}

// ---- reconciliation ----

export function ReconciliationView({ facilityId, detailHref }: Scope & { detailHref: (claimId: string) => string }) {
  const { data, isLoading, error } = useClaimReconciliation(facilityId);
  if (isLoading) return <Loading rows={3} />;
  if (error || !data) return <Notice tone="error">{errorText(error, 'The reconciliation could not be loaded.')}</Notice>;
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-4">
        <StatCard label="Open and settled claims" value={data.claims} hint="Rejected and cancelled claims are left out" />
        <StatCard label="Claimed" value={formatRwf(data.totals.claimed)} />
        <StatCard label="Approved" value={formatRwf(data.totals.approved)} />
        <StatCard label="Paid by insurers" value={formatRwf(data.totals.paid)} />
      </div>
      <Section flush title="Problems" description="Claims and invoices whose records disagree. Fix the source record, then check again.">
        {!data.problems.length ? (
          <Empty icon={Scale}>No problems found. Claims and invoices agree.</Empty>
        ) : (
          <DataTable>
            <thead><tr><th>Claim</th><th>Invoice</th><th>Problem</th></tr></thead>
            <tbody>
              {data.problems.map((p, i) => (
                <tr key={`${p.claimId}-${i}`}>
                  <td className="whitespace-nowrap font-medium"><Link className="hover:underline" href={detailHref(p.claimId)}>{p.claimNumber}</Link></td>
                  <td className="whitespace-nowrap">{p.invoiceNumber}</td>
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
