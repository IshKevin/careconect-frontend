'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Users } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { DataTable, Empty, Loading, Notice, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { SELECT, hhmm, isManager, label, useWorkspace } from '@/components/facility/ops/shared';
import { useQueue, useQueueMutations } from '@/hooks/useFacilityOps';
import { useDepartments, useMembers } from '@/hooks/useFacilityWorkspace';
import type { QueueAction, QueueEntry } from '@/types/facility';
import { cn } from '@/lib/utils';

// FA08: today's queue. Refreshes every 15 seconds (there is no push channel). Doctors act only on their own patients.

const ACTION_LABEL: Record<QueueAction, string> = { call: 'Call', requeue: 'Back to queue', start: 'Start', finish: 'Finish', left: 'Left' };

export default function FacilityQueuePage() {
  const { facilityId, role } = useWorkspace();
  const manager = isManager(role);
  const [departmentId, setDepartmentId] = useState('');
  const [includeClosed, setIncludeClosed] = useState(false);
  const queue = useQueue(facilityId, { departmentId: departmentId || undefined, includeClosed: includeClosed || undefined });
  const departments = useDepartments(facilityId);
  const members = useMembers(facilityId);
  const m = useQueueMutations(facilityId);
  const [handover, setHandover] = useState<{ entry: QueueEntry; membershipId: string } | null>(null);

  const may = (action: QueueAction | 'reassign') => {
    if (manager) return true;
    if (action === 'call' || action === 'requeue') return ['receptionist', 'nurse', 'doctor'].includes(role ?? '');
    if (action === 'start' || action === 'finish') return role === 'nurse' || role === 'doctor';
    return role === 'receptionist' || role === 'nurse';
  };

  const actionsFor = (e: QueueEntry): QueueAction[] => {
    if (role === 'doctor' && !e.isMine) return [];
    const byStatus: Record<string, QueueAction[]> = {
      waiting: ['call', 'start', 'left'],
      called: ['start', 'requeue', 'left'],
      in_service: ['finish'],
    };
    return (byStatus[e.status] ?? []).filter((a) => may(a));
  };

  const onAct = async (e: QueueEntry, action: QueueAction) => {
    if (action === 'left' && !window.confirm(`Mark ${e.patientName ?? 'this patient'} as having left without being seen?`)) return;
    try {
      await m.act.mutateAsync({ entryId: e.entryId, action });
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  const onHandover = async () => {
    if (!handover?.membershipId) return toast.error('Choose who takes over.');
    try {
      await m.reassign.mutateAsync({ entryId: handover.entry.entryId, membershipId: handover.membershipId });
      toast.success('Handed over.');
      setHandover(null);
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  const clinicians = (members.data ?? []).filter((x) => x.status === 'active' && (x.role === 'doctor' || x.role === 'nurse'));

  return (
    <div className="space-y-6">
      {handover ? (
        <Section title={`Hand over ${handover.entry.patientName ?? 'patient'}`} description={`Now with ${handover.entry.owner.name ?? 'someone'} (${label(handover.entry.owner.role)}).`}>
          <div className="flex flex-wrap items-end gap-3">
            <select className={cn(SELECT, 'max-w-sm')} value={handover.membershipId} onChange={(e) => setHandover({ ...handover, membershipId: e.target.value })} aria-label="Hand over to">
              <option value="">Choose a doctor or nurse…</option>
              {clinicians.filter((c) => c.membershipId !== handover.entry.owner.membershipId).map((c) => (
                <option key={c.membershipId} value={c.membershipId}>
                  {[c.firstName, c.lastName].filter(Boolean).join(' ') || c.email} ({label(c.role)})
                </option>
              ))}
            </select>
            <Button disabled={m.reassign.isPending} onClick={onHandover}>Hand over</Button>
            <Button variant="outline" onClick={() => setHandover(null)}>Cancel</Button>
          </div>
        </Section>
      ) : null}

      <Section
        flush
        title="Queue"
        description={queue.dataUpdatedAt ? `Updated ${new Date(queue.dataUpdatedAt).toLocaleTimeString()} · refreshes every 15 seconds` : undefined}
        action={
          <span className="flex flex-wrap items-center gap-2">
            <select className={cn(SELECT, 'h-9 w-48')} value={departmentId} onChange={(e) => setDepartmentId(e.target.value)} aria-label="Department">
              <option value="">All departments</option>
              {(departments.data ?? []).map((d) => <option key={d.departmentId} value={d.departmentId}>{d.name}</option>)}
            </select>
            <Button size="sm" variant="outline" onClick={() => setIncludeClosed((v) => !v)}>{includeClosed ? 'Hide finished' : 'Show finished'}</Button>
          </span>
        }
      >
        {queue.isLoading ? (
          <div className="p-5"><Loading /></div>
        ) : queue.error ? (
          <div className="p-5"><Notice tone="error">{errorText(queue.error, 'The queue could not be loaded.')}</Notice></div>
        ) : !queue.data?.length ? (
          <Empty icon={Users}>Nobody is waiting.</Empty>
        ) : (
          <DataTable>
            <thead>
              <tr><th>#</th><th>Patient</th><th>Booked</th><th>Waiting</th><th>With</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr>
            </thead>
            <tbody>
              {queue.data.map((e) => {
                const actions = actionsFor(e);
                const canHandOver = may('reassign') && ['waiting', 'called'].includes(e.status);
                return (
                  <tr key={e.entryId} className={e.isMine ? 'bg-sky-50/60' : undefined}>
                    <td className="tabular-nums">{e.position ?? '—'}</td>
                    <td>
                      <div className="font-medium text-slate-900">{e.patientName ?? '—'}</div>
                      <div className="text-xs text-muted-foreground">{[e.serviceName, e.departmentName].filter(Boolean).join(' · ')}</div>
                    </td>
                    <td>{hhmm(e.scheduledTime)}</td>
                    <td className="tabular-nums">{e.status === 'waiting' || e.status === 'called' ? `${e.waitingMinutes} min` : '—'}</td>
                    <td>
                      {e.owner.name ?? '—'}
                      {e.isMine ? <span className="ml-1 rounded bg-sky-100 px-1.5 py-0.5 text-[11px] font-medium text-sky-800">You</span> : null}
                    </td>
                    <td><StatusBadge value={e.status} /></td>
                    <td className="text-right">
                      <span className="inline-flex flex-wrap justify-end gap-2">
                        {actions.map((a) => (
                          <Button key={a} size="sm" variant={a === 'left' || a === 'requeue' ? 'ghost' : a === 'call' || a === 'start' ? 'default' : 'outline'} disabled={m.act.isPending} onClick={() => onAct(e, a)}>
                            {ACTION_LABEL[a]}
                          </Button>
                        ))}
                        {canHandOver ? (
                          <Button size="sm" variant="ghost" onClick={() => setHandover({ entry: e, membershipId: '' })}>Hand over</Button>
                        ) : null}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </DataTable>
        )}
      </Section>
    </div>
  );
}
