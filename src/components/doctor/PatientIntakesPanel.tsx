'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Bot, Check, MessageSquareText, Pencil, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Empty, Loading, Notice, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { useAiFeedback, usePatientIntake, usePatientIntakes } from '@/hooks/useIntake';
import type { ClinicianIntake, SummaryOutput } from '@/types/intake';

// Section 6.2 steps 12-13: the clinician sees the patient's own answers first. Any AI summary is
// labelled, shows where each statement came from, and can be approved, corrected or rejected (AI14).
// The AI never decides urgency; emergency answers come from fixed rules.

export default function PatientIntakesPanel({ patientUserId }: { patientUserId: string }) {
  const { data: intakes, isLoading, error } = usePatientIntakes(patientUserId);
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <Section title="Patient intakes" description="What the patient described before an appointment.">
      {error ? <Notice tone="error">{errorText(error)}</Notice> : null}
      {isLoading ? (
        <Loading rows={2} />
      ) : !intakes?.length ? (
        <Empty icon={MessageSquareText}>No intakes sent.</Empty>
      ) : (
        <ul className="divide-y divide-border">
          {intakes.map((i) => (
            <li key={i.intakeId} className="py-3 first:pt-0 last:pb-0">
              <button className="flex w-full items-center gap-3 text-left text-sm" onClick={() => setOpenId(openId === i.intakeId ? null : i.intakeId)} aria-expanded={openId === i.intakeId}>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium text-slate-900">{i.concern}</span>
                  <span className="text-muted-foreground">{new Date(i.submittedAt ?? i.createdAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}{i.aiAssisted ? ' · AI-assisted' : ''}</span>
                </span>
                <StatusBadge value={i.status} />
              </button>
              {openId === i.intakeId ? <IntakeDetail patientUserId={patientUserId} intakeId={i.intakeId} /> : null}
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}

export function IntakeDetail({ patientUserId, intakeId }: { patientUserId: string; intakeId: string }) {
  const { data, isLoading, error } = usePatientIntake(patientUserId, intakeId);
  if (isLoading) return <div className="mt-3"><Loading rows={3} /></div>;
  if (error || !data) return <Notice tone="error" className="mt-3">{errorText(error)}</Notice>;
  const sourceLabel = (sid: string) =>
    sid === 'concern' ? 'Patient’s description' : sid === 'profile' ? 'Age band and sex' : data.answers.find((a) => a.sourceId === sid)?.questionText ?? sid;

  return (
    <div className="mt-3 space-y-4 rounded-lg border border-border bg-slate-50/60 p-4 text-sm">
      {data.status === 'emergency' ? (
        <Notice tone="error">The patient chose emergency warning signs: {data.emergencyOptions.join(', ').replace(/_/g, ' ')}. They were told to call 912.</Notice>
      ) : null}
      {data.graph.status === 'draft' ? <Notice tone="warning">These questions are a draft and have not been clinically approved.</Notice> : null}

      <div>
        <h4 className="font-semibold text-slate-900">Patient’s own words</h4>
        <p className="mt-1 whitespace-pre-wrap text-slate-700">{data.concern}</p>
        <p className="mt-1 text-xs text-muted-foreground">Age band {data.profile.ageBand}, sex {data.profile.sex}</p>
      </div>

      <div>
        <h4 className="font-semibold text-slate-900">Answers</h4>
        <dl className="mt-1 divide-y divide-border">
          {data.answers.map((a) => (
            <div key={a.questionId} className="grid gap-1 py-1.5 sm:grid-cols-2">
              <dt className="text-muted-foreground">{a.questionText}</dt>
              <dd className="font-medium text-slate-900">{a.answerText}</dd>
            </div>
          ))}
        </dl>
        {data.skippedQuestionIds.length ? <p className="mt-1 text-xs text-muted-foreground">Skipped: {data.skippedQuestionIds.join(', ').replace(/_/g, ' ')}</p> : null}
      </div>

      <AiSection data={data} sourceLabel={sourceLabel} patientUserId={patientUserId} />
    </div>
  );
}

function AiSection({ data, sourceLabel, patientUserId }: { data: ClinicianIntake; sourceLabel: (sid: string) => string; patientUserId: string }) {
  const summary = data.ai.summary;
  const extraction = data.ai.extraction;
  if (!summary && !extraction) {
    return (
      <p className="text-xs text-muted-foreground">
        No AI summary{data.mode === 'fixed_form' && data.fallbackReason ? ` (standard questions used: ${data.fallbackReason.replace(/_/g, ' ').toLowerCase()})` : ''}.
      </p>
    );
  }
  return (
    <div className="space-y-3 rounded-lg border border-violet-200 bg-violet-50/50 p-3">
      <p className="flex items-start gap-2 text-xs font-medium text-violet-900"><Bot className="mt-0.5 size-4 shrink-0" /> {data.ai.notice}</p>

      {summary ? (
        <div>
          <h4 className="font-semibold text-slate-900">AI summary</h4>
          <ul className="mt-1 space-y-1.5">
            {summary.output.statements.map((s, i) => (
              <li key={i}>
                <span className={s.certainty === 'uncertain' ? 'italic text-amber-800' : 'text-slate-800'}>{s.text}</span>
                {s.certainty === 'uncertain' ? <span className="ml-1 text-xs text-amber-700">(uncertain)</span> : null}
                <span className="block text-xs text-muted-foreground">From: {s.sourceIds.map(sourceLabel).join('; ')}</span>
              </li>
            ))}
          </ul>
          {summary.output.uncertainties.length ? (
            <div className="mt-2">
              <p className="text-xs font-medium text-amber-800">Unclear or conflicting</p>
              <ul className="list-disc pl-5 text-amber-800">
                {summary.output.uncertainties.map((u, i) => <li key={i}>{u.text}</li>)}
              </ul>
            </div>
          ) : null}
          <Feedback patientUserId={patientUserId} intakeId={data.intakeId} runId={summary.runId} output={summary.output} existing={summary.feedback} />
          <Trace trace={summary.trace} />
        </div>
      ) : null}

      {extraction?.output.symptoms.length ? (
        <div>
          <h4 className="font-semibold text-slate-900">Symptoms picked out by AI</h4>
          <ul className="mt-1 flex flex-wrap gap-1.5">
            {extraction.output.symptoms.map((s, i) => (
              <li
                key={i}
                title={`"${s.quote}" — ${s.sourceIds.map(sourceLabel).join('; ')}`}
                className={`rounded-full px-2.5 py-0.5 text-xs ring-1 ring-inset ${s.status === 'denied' ? 'bg-slate-100 text-slate-600 line-through ring-slate-200' : s.status === 'uncertain' ? 'bg-amber-50 text-amber-800 ring-amber-200' : 'bg-white text-slate-800 ring-slate-200'}`}
              >
                {s.label}{s.status !== 'reported' ? ` (${s.status})` : ''}
              </li>
            ))}
          </ul>
          {extraction.output.missingInformation.length ? <p className="mt-1 text-xs text-muted-foreground">Not mentioned: {extraction.output.missingInformation.join(', ')}</p> : null}
        </div>
      ) : null}
      {data.ai.failedCalls ? <p className="text-xs text-muted-foreground">{data.ai.failedCalls} AI call(s) failed during this intake; standard questions were used where needed.</p> : null}
    </div>
  );
}

function Trace({ trace }: { trace: NonNullable<ClinicianIntake['ai']['summary']>['trace'] }) {
  return (
    <details className="mt-2 text-xs text-muted-foreground">
      <summary className="cursor-pointer">How this was produced</summary>
      <p className="mt-1">
        Model {trace.model ?? '—'} · prompt {trace.promptVersion ?? '—'} · contract {trace.schemaVersion ?? '—'} · settings {trace.configVersion ?? '—'} · questions {trace.contentVersion ?? '—'} · request {trace.requestId}
        {trace.rejectedItems ? ` · ${trace.rejectedItems} unsupported item(s) removed` : ''}
      </p>
    </details>
  );
}

function Feedback({
  patientUserId,
  intakeId,
  runId,
  output,
  existing,
}: {
  patientUserId: string;
  intakeId: string;
  runId: string;
  output: SummaryOutput;
  existing: NonNullable<ClinicianIntake['ai']['summary']>['feedback'];
}) {
  const send = useAiFeedback(patientUserId, intakeId);
  // CL08: a correction or rejection must say why; approving needs no comment.
  const [mode, setMode] = useState<'idle' | 'editing' | 'rejecting'>('idle');
  const [draft, setDraft] = useState('');
  const [comment, setComment] = useState('');
  const latest = existing[existing.length - 1];

  const submit = async (action: 'approved' | 'edited' | 'rejected') => {
    const editedStatements = action === 'edited' ? draft.split('\n').map((l) => l.trim()).filter(Boolean) : undefined;
    if (action === 'edited' && !editedStatements?.length) return toast.error('Write the corrected summary, one statement per line');
    if (action !== 'approved' && !comment.trim()) return toast.error(action === 'edited' ? 'Say why you corrected it' : 'Say why it is wrong');
    try {
      await send.mutateAsync({ runId, action, editedStatements, comment: action === 'approved' ? undefined : comment.trim() });
      setMode('idle');
      setComment('');
      toast.success('Feedback saved');
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  const commentField = (label: string) => (
    <label className="block space-y-1">
      <span className="text-xs font-medium text-slate-700">{label}</span>
      <input className="w-full rounded-lg border border-input bg-card px-3 py-2 text-sm" value={comment} onChange={(e) => setComment(e.target.value)} maxLength={1000} required />
    </label>
  );

  return (
    <div className="mt-3 space-y-2">
      {latest ? (
        <p className="text-xs text-slate-600">
          Your review: <strong>{latest.action}</strong> {new Date(latest.createdAt).toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' })}
          {latest.editedOutput?.statements?.length ? ` · corrected to: ${latest.editedOutput.statements.join(' ')}` : ''}
          {latest.comment ? ` · “${latest.comment}”` : ''}
        </p>
      ) : null}
      {mode === 'editing' ? (
        <div className="space-y-2">
          <textarea className="min-h-24 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm" value={draft} onChange={(e) => setDraft(e.target.value)} aria-label="Corrected summary, one statement per line" />
          {commentField('Why did you correct it?')}
          <div className="flex gap-2">
            <Button size="sm" onClick={() => submit('edited')} disabled={send.isPending}>Save correction</Button>
            <Button size="sm" variant="outline" onClick={() => setMode('idle')}>Cancel</Button>
          </div>
        </div>
      ) : mode === 'rejecting' ? (
        <div className="space-y-2">
          {commentField('Why is it wrong?')}
          <div className="flex gap-2">
            <Button size="sm" onClick={() => submit('rejected')} disabled={send.isPending}>Mark as wrong</Button>
            <Button size="sm" variant="outline" onClick={() => setMode('idle')}>Cancel</Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={() => submit('approved')} disabled={send.isPending}><Check className="size-4" /> Accurate</Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setDraft(output.statements.map((s) => s.text).join('\n'));
              setComment('');
              setMode('editing');
            }}
          >
            <Pencil className="size-4" /> Correct
          </Button>
          <Button size="sm" variant="outline" onClick={() => { setComment(''); setMode('rejecting'); }} disabled={send.isPending}><X className="size-4" /> Wrong</Button>
        </div>
      )}
      <p className="text-[11px] text-muted-foreground">Your review is kept to check AI quality. It does not allow anyone to train AI on patient data.</p>
    </div>
  );
}
