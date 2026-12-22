'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Empty, Loading, Notice, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { useAssessments, useClinicalMutation } from '@/hooks/useClinical';
import { amendAssessment, createAssessment } from '@/lib/api/clinical';
import type { Assessment, AssessmentInput, Diagnosis } from '@/types/clinical';
import { field, runWith, when } from './shared';

// CL10/CL11: findings, diagnoses (provisional or confirmed) and plan. Records are never edited:
// an amendment is a new version that says why, and the old one stays visible.

export default function AssessmentsSection({ patientUserId, caseId, canWrite }: { patientUserId: string; caseId?: string; canWrite: boolean }) {
  const { data, isLoading, error } = useAssessments(patientUserId);
  const [adding, setAdding] = useState(false);
  const create = useClinicalMutation((input: AssessmentInput) => createAssessment(patientUserId, { ...input, caseId }));
  const [showOld, setShowOld] = useState(false);
  const list = (data ?? []).filter((a) => showOld || a.current !== false);
  const hasOld = (data ?? []).some((a) => a.current === false);

  return (
    <Section
      title="Assessments and diagnoses"
      description="Written by doctors. Amendments keep the earlier version."
      action={
        <div className="flex gap-2">
          {hasOld ? <Button size="sm" variant="ghost" onClick={() => setShowOld((v) => !v)}>{showOld ? 'Hide earlier versions' : 'Show earlier versions'}</Button> : null}
          {canWrite && !adding ? <Button size="sm" onClick={() => setAdding(true)}><Plus className="size-4" /> New assessment</Button> : null}
        </div>
      }
    >
      <div className="space-y-4">
        {adding ? (
          <AssessmentForm
            submitLabel="Save assessment"
            onCancel={() => setAdding(false)}
            onSubmit={(input) => runWith(create.mutateAsync(input), 'Assessment saved', () => setAdding(false))}
          />
        ) : null}
        {error ? <Notice tone="error">{errorText(error)}</Notice> : null}
        {isLoading ? (
          <Loading rows={2} />
        ) : !list.length ? (
          <Empty>No assessments yet.</Empty>
        ) : (
          <ul className="divide-y divide-border">
            {list.map((a) => <AssessmentItem key={a.assessmentId} a={a} canWrite={canWrite} />)}
          </ul>
        )}
      </div>
    </Section>
  );
}

function AssessmentItem({ a, canWrite }: { a: Assessment; canWrite: boolean }) {
  const [amending, setAmending] = useState(false);
  const amend = useClinicalMutation((input: AssessmentInput & { reason: string }) => amendAssessment(a.assessmentId, input));
  return (
    <li className={`space-y-2 py-3 text-sm first:pt-0 last:pb-0 ${a.current === false ? 'opacity-60' : ''}`}>
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <span className="font-medium text-slate-900">{a.authorName ?? 'Doctor'}</span>
        <span>{when(a.createdAt)}</span>
        {a.current === false ? <StatusBadge value="replaced" /> : <StatusBadge value="current" />}
        {a.supersedes ? <span>Amended: {a.amendmentReason}</span> : null}
      </div>
      <p className="whitespace-pre-wrap text-slate-800">{a.findings}</p>
      {a.diagnoses.length ? (
        <ul className="flex flex-wrap gap-1.5">
          {a.diagnoses.map((d, i) => (
            <li key={i} className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-0.5 text-xs ring-1 ring-slate-200">
              {d.label}{d.code ? ` (${d.code})` : ''} <StatusBadge value={d.certainty} />
            </li>
          ))}
        </ul>
      ) : null}
      {a.plan ? <p className="whitespace-pre-wrap text-slate-700"><span className="font-medium">Plan: </span>{a.plan}</p> : null}
      {canWrite && a.current !== false ? (
        amending ? (
          <AssessmentForm
            initial={a}
            needsReason
            submitLabel="Save amendment"
            onCancel={() => setAmending(false)}
            onSubmit={(input) => runWith(amend.mutateAsync(input as AssessmentInput & { reason: string }), 'Amendment saved', () => setAmending(false))}
          />
        ) : (
          <Button size="sm" variant="outline" onClick={() => setAmending(true)}>Amend</Button>
        )
      ) : null}
    </li>
  );
}

function AssessmentForm({
  initial,
  needsReason,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  initial?: Assessment;
  needsReason?: boolean;
  submitLabel: string;
  onSubmit: (input: AssessmentInput & { reason?: string }) => Promise<unknown>;
  onCancel: () => void;
}) {
  const [findings, setFindings] = useState(initial?.findings ?? '');
  const [plan, setPlan] = useState(initial?.plan ?? '');
  const [reason, setReason] = useState('');
  const [diagnoses, setDiagnoses] = useState<Diagnosis[]>(initial?.diagnoses ?? []);
  const [busy, setBusy] = useState(false);

  const setDx = (i: number, patch: Partial<Diagnosis>) => setDiagnoses((list) => list.map((d, j) => (j === i ? { ...d, ...patch } : d)));
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!findings.trim()) return toast.error('Write the findings');
    if (diagnoses.some((d) => !d.label.trim())) return toast.error('Every diagnosis needs a name');
    if (needsReason && !reason.trim()) return toast.error('Say why you are amending it');
    setBusy(true);
    try {
      await onSubmit({
        findings: findings.trim(),
        plan: plan.trim() || undefined,
        diagnoses: diagnoses.map((d) => ({ label: d.label.trim(), code: d.code?.trim() || null, certainty: d.certainty })),
        ...(needsReason ? { reason: reason.trim() } : {}),
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3 rounded-lg border border-border bg-slate-50/60 p-4 text-sm">
      <label className="block space-y-1">
        <span className="font-medium text-slate-700">Findings</span>
        <textarea className={`${field} min-h-24`} value={findings} onChange={(e) => setFindings(e.target.value)} maxLength={10000} />
      </label>
      <div className="space-y-2">
        <span className="font-medium text-slate-700">Diagnoses</span>
        {diagnoses.map((d, i) => (
          <div key={i} className="grid gap-2 sm:grid-cols-[1fr_8rem_10rem_auto]">
            <input className={field} placeholder="Diagnosis" value={d.label} onChange={(e) => setDx(i, { label: e.target.value })} maxLength={300} aria-label="Diagnosis" />
            <input className={field} placeholder="Code (optional)" value={d.code ?? ''} onChange={(e) => setDx(i, { code: e.target.value })} maxLength={20} aria-label="Code" />
            <select className={field} value={d.certainty} onChange={(e) => setDx(i, { certainty: e.target.value as Diagnosis['certainty'] })} aria-label="Certainty">
              <option value="provisional">Provisional</option>
              <option value="confirmed">Confirmed</option>
            </select>
            <Button type="button" size="sm" variant="ghost" onClick={() => setDiagnoses((l) => l.filter((_, j) => j !== i))} aria-label="Remove diagnosis">
              <Trash2 className="size-4" />
            </Button>
          </div>
        ))}
        {diagnoses.length < 20 ? (
          <Button type="button" size="sm" variant="outline" onClick={() => setDiagnoses((l) => [...l, { label: '', code: null, certainty: 'provisional' }])}>
            <Plus className="size-4" /> Add diagnosis
          </Button>
        ) : null}
      </div>
      <label className="block space-y-1">
        <span className="font-medium text-slate-700">Plan (optional)</span>
        <textarea className={`${field} min-h-16`} value={plan} onChange={(e) => setPlan(e.target.value)} maxLength={10000} />
      </label>
      {needsReason ? (
        <label className="block space-y-1">
          <span className="font-medium text-slate-700">Why are you amending it?</span>
          <input className={field} value={reason} onChange={(e) => setReason(e.target.value)} maxLength={1000} />
        </label>
      ) : null}
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={busy}>{submitLabel}</Button>
        <Button type="button" size="sm" variant="ghost" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}
