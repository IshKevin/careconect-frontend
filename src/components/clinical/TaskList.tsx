'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/dashboard/common';
import { useClinicalMutation } from '@/hooks/useClinical';
import { finishTask, reassignTask } from '@/lib/api/clinical';
import { TASK_KIND_LABEL, type ClinicalTask } from '@/types/clinical';
import { ClinicianSelect, ReasonAction, runWith, useRole, when } from './shared';

// A list of tasks with done / cancel / hand over. Overdue open tasks are highlighted.

export default function TaskList({ tasks, showPatient = true }: { tasks: ClinicalTask[]; showPatient?: boolean }) {
  return (
    <ul className="divide-y divide-border">
      {tasks.map((t) => <TaskRow key={t.taskId} t={t} showPatient={showPatient} />)}
    </ul>
  );
}

function TaskRow({ t, showPatient }: { t: ClinicalTask; showPatient: boolean }) {
  const { userId, isAdmin } = useRole();
  const overdue = t.overdue ?? (t.status === 'open' && new Date(t.dueAt).getTime() < Date.now());
  const canClose = t.status === 'open' && (t.ownerUserId === userId || t.createdBy === userId || isAdmin);
  const finish = useClinicalMutation((input: { outcome: 'done' | 'cancelled'; note?: string }) => finishTask(t.taskId, input));
  const reassign = useClinicalMutation((owner: string) => reassignTask(t.taskId, owner));
  const [handOver, setHandOver] = useState(false);
  const [owner, setOwner] = useState('');

  return (
    <li className={`space-y-2 py-3 text-sm first:pt-0 last:pb-0 ${overdue ? 'border-l-4 border-l-rose-400 pl-3' : ''}`}>
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge value={overdue ? 'overdue' : t.status} />
        <span className="font-medium text-slate-900">{t.title}</span>
        <span className="text-xs text-muted-foreground">
          {TASK_KIND_LABEL[t.kind]} · due {when(t.dueAt)}
          {t.ownerName ? ` · ${t.ownerName}` : ''}
          {showPatient && t.patientName ? ` · ${t.patientName}` : ''}
        </span>
        {t.caseId ? <Link className="text-xs font-medium text-brand-700 underline" href={`/clinical/cases/${t.caseId}`}>Open case</Link> : null}
      </div>
      {t.details ? <p className="whitespace-pre-wrap text-slate-700">{t.details}</p> : null}
      {t.kind === 'request_info' ? (
        <div className="rounded-lg bg-slate-50 p-2 text-xs">
          <p><span className="font-medium">Asked:</span> {t.patientQuestion}</p>
          <p>{t.respondedAt ? <><span className="font-medium">Patient answered {when(t.respondedAt)}:</span> {t.patientResponse}</> : <span className="text-muted-foreground">No answer yet.</span>}</p>
        </div>
      ) : null}
      {canClose ? (
        <div className="flex flex-wrap items-start gap-2">
          <ReasonAction label="Mark done" prompt="Note" optional variant="default" onSubmit={(n) => runWith(finish.mutateAsync({ outcome: 'done', note: n || undefined }), 'Task done')} />
          <ReasonAction label="Cancel task" prompt="Why is it cancelled?" variant="ghost" onSubmit={(n) => runWith(finish.mutateAsync({ outcome: 'cancelled', note: n }), 'Task cancelled')} />
          {handOver ? (
            <div className="flex w-full flex-wrap items-end gap-2">
              <div className="min-w-64 flex-1"><ClinicianSelect label="Give to" value={owner} onChange={setOwner} exclude={[t.ownerUserId]} /></div>
              <Button size="sm" disabled={!owner || reassign.isPending} onClick={() => runWith(reassign.mutateAsync(owner), 'Task handed over', () => setHandOver(false))}>Hand over</Button>
              <Button size="sm" variant="ghost" onClick={() => setHandOver(false)}>Cancel</Button>
            </div>
          ) : (
            <Button size="sm" variant="outline" onClick={() => setHandOver(true)}>Hand over</Button>
          )}
        </div>
      ) : null}
    </li>
  );
}
