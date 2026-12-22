'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { useClinicalMutation } from '@/hooks/useClinical';
import { createTask } from '@/lib/api/clinical';
import { TASK_KIND_LABEL, type TaskInput, type TaskKind } from '@/types/clinical';
import { ClinicianSelect, field, localNow, localToIso, runWith, useRole } from './shared';

// CL15: a follow-up task with an owner and a due time. "Ask the patient a question" sends the
// question to the patient (doctors only) and puts the case into "awaiting info" until they answer.

export default function TaskForm({ patientUserId, caseId, onDone }: { patientUserId?: string; caseId?: string; onDone: () => void }) {
  const { isDoctor, userId } = useRole();
  const kinds = (Object.keys(TASK_KIND_LABEL) as TaskKind[]).filter((k) => k !== 'request_info' || (isDoctor && (patientUserId || caseId)));
  const [kind, setKind] = useState<TaskKind>('review');
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const [owner, setOwner] = useState('');
  const [due, setDue] = useState(localNow(24));
  const [question, setQuestion] = useState('');
  const create = useClinicalMutation((input: TaskInput) => createTask(input));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return toast.error('Give the task a title');
    if (!due) return toast.error('Choose when it is due');
    if (new Date(due).getTime() < Date.now() - 60_000) return toast.error('The due time cannot be in the past');
    if (kind === 'request_info' && !question.trim()) return toast.error('Write the question for the patient');
    await runWith(
      create.mutateAsync({
        kind,
        title: title.trim(),
        details: details.trim() || undefined,
        ownerUserId: owner || undefined,
        dueAt: localToIso(due),
        patientUserId,
        caseId,
        patientQuestion: kind === 'request_info' ? question.trim() : undefined,
      }),
      kind === 'request_info' ? 'Question sent to the patient' : 'Task created',
      onDone,
    );
  };

  return (
    <form onSubmit={submit} className="space-y-3 rounded-lg border border-border bg-slate-50/60 p-4 text-sm">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block space-y-1">
          <span className="font-medium text-slate-700">Kind</span>
          <select className={field} value={kind} onChange={(e) => setKind(e.target.value as TaskKind)}>
            {kinds.map((k) => <option key={k} value={k}>{TASK_KIND_LABEL[k]}</option>)}
          </select>
        </label>
        <label className="block space-y-1">
          <span className="font-medium text-slate-700">Due</span>
          <input type="datetime-local" className={field} value={due} min={localNow()} onChange={(e) => setDue(e.target.value)} />
        </label>
      </div>
      <label className="block space-y-1">
        <span className="font-medium text-slate-700">Title</span>
        <input className={field} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={300} />
      </label>
      <label className="block space-y-1">
        <span className="font-medium text-slate-700">Details (optional)</span>
        <textarea className={`${field} min-h-16`} value={details} onChange={(e) => setDetails(e.target.value)} maxLength={2000} />
      </label>
      {kind === 'request_info' ? (
        <label className="block space-y-1">
          <span className="font-medium text-slate-700">Question for the patient</span>
          <textarea className={`${field} min-h-16`} value={question} onChange={(e) => setQuestion(e.target.value)} maxLength={1000} />
          <span className="text-xs text-muted-foreground">The patient sees this question and answers it in the app.</span>
        </label>
      ) : null}
      <ClinicianSelect label="Owner (leave empty for yourself)" value={owner} onChange={setOwner} exclude={[userId]} />
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={create.isPending}>Create task</Button>
        <Button type="button" size="sm" variant="ghost" onClick={onDone}>Cancel</Button>
      </div>
    </form>
  );
}
