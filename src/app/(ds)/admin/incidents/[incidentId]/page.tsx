'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/textarea';
import { Loading, Notice, PageHeader, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { FIELD, Facts, run, when, words } from '@/components/platform/shared';
import { useAuthHooks } from '@/hooks/useAuth';
import { useIncident, usePlatformAdmins, usePlatformMutation } from '@/hooks/usePlatform';
import * as PA from '@/lib/api/platform';
import { INCIDENT_SEVERITIES, type IncidentSeverity, type IncidentStatus } from '@/types/platform';

// AD11: one incident and its investigation. Reading it is recorded in the audit log.

const FLOW: Record<IncidentStatus, IncidentStatus[]> = {
  reported: ['investigating'],
  investigating: ['actions_pending', 'resolved'],
  actions_pending: ['investigating', 'resolved'],
  resolved: ['investigating', 'closed'],
  closed: [],
};
const MOVE_TEXT: Record<IncidentStatus, string> = {
  reported: 'Reported',
  investigating: 'Back to investigating',
  actions_pending: 'Waiting on actions',
  resolved: 'Resolved',
  closed: 'Close (final)',
};

export default function IncidentPage() {
  const { incidentId } = useParams<{ incidentId: string }>();
  const { user } = useAuthHooks();
  const { data: i, isLoading, error } = useIncident(incidentId);
  const admins = usePlatformAdmins();
  const assign = usePlatformMutation((b: { ownerUserId: string; note?: string }) => PA.assignIncident(incidentId, b));
  const note = usePlatformMutation((text: string) => PA.addIncidentNote(incidentId, text));
  const move = usePlatformMutation((b: Parameters<typeof PA.moveIncident>[1]) => PA.moveIncident(incidentId, b));
  const [owner, setOwner] = useState('');
  const [ownerNote, setOwnerNote] = useState('');
  const [noteText, setNoteText] = useState('');
  const [to, setTo] = useState<IncidentStatus | ''>('');
  const [moveNote, setMoveNote] = useState('');
  const [rootCause, setRootCause] = useState('');
  const [actions, setActions] = useState('');
  const [resolution, setResolution] = useState('');
  const [severity, setSeverity] = useState<IncidentSeverity | ''>('');

  if (isLoading) return <Loading rows={6} />;
  if (error || !i) return <Notice tone="error">{errorText(error, 'This incident could not be loaded.')}</Notice>;
  const closed = i.status === 'closed';
  const canMove = i.ownerUserId === user?.userId || user?.userType === 'super_admin';
  const reopening = i.status === 'resolved' && to === 'investigating';

  const doAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!owner) return toast.error('Choose an owner.');
    if (i.ownerUserId && !ownerNote.trim()) return toast.error('Say why the owner changes.');
    const r = await run(assign.mutateAsync({ ownerUserId: owner, note: ownerNote.trim() || undefined }), 'Owner set');
    if (r) { setOwner(''); setOwnerNote(''); }
  };
  const doNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    const r = await run(note.mutateAsync(noteText.trim()), 'Note added');
    if (r) setNoteText('');
  };
  const doMove = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!to) return toast.error('Choose the next step.');
    if (to === 'resolved' && !(rootCause.trim() || i.rootCause) ) return toast.error('Record the root cause.');
    if (to === 'resolved' && !(resolution.trim() || i.resolution)) return toast.error('Record the resolution.');
    if (to === 'actions_pending' && !(actions.trim() || i.actions)) return toast.error('Record the actions that are pending.');
    if (reopening && !moveNote.trim()) return toast.error('Say why the incident is reopened.');
    const r = await run(move.mutateAsync({
      to,
      note: moveNote.trim() || undefined,
      rootCause: rootCause.trim() || undefined,
      actions: actions.trim() || undefined,
      resolution: resolution.trim() || undefined,
      severity: severity || undefined,
    }), 'Incident updated');
    if (r) { setTo(''); setMoveNote(''); setRootCause(''); setActions(''); setResolution(''); setSeverity(''); }
  };

  return (
    <div className="space-y-6">
      <Link href="/admin/incidents" className="text-xs text-muted-foreground hover:underline">← Safety incidents</Link>
      <PageHeader title={`#${i.number} ${i.title}`} description={<span className="capitalize">{words(i.category)}</span>}
        actions={<span className="flex gap-2"><StatusBadge value={i.severity} /><StatusBadge value={i.status} /></span>} />

      <Section title="Report">
        <Facts rows={[
          ['Reported by', `${i.reportedByName || '—'} on ${when(i.createdAt)}`],
          ['Happened', when(i.occurredAt)],
          ['Owner', i.ownerName || 'Nobody yet'],
          ['Patient', i.patientUserId ? <>{i.patientName || 'Patient'} <span className="font-mono text-xs text-muted-foreground">{i.patientUserId}</span></> : 'None recorded'],
          ...(i.sourceKind ? [['Linked record', `${words(i.sourceKind)} ${i.sourceRef ?? ''}`] as [string, string]] : []),
        ]} />
        <p className="mt-4 whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-sm ring-1 ring-border">{i.description}</p>
      </Section>

      {i.rootCause || i.actions || i.resolution ? (
        <Section title="Investigation">
          <Facts rows={[['Root cause', i.rootCause ?? '—'], ['Actions', i.actions ?? '—'], ['Resolution', i.resolution ?? '—'], ['Resolved', when(i.resolvedAt)]]} />
        </Section>
      ) : null}

      {!closed ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <Section title={i.ownerUserId ? 'Change the owner' : 'Assign an owner'} description="The owner runs the investigation. Assigning one starts it.">
            <form onSubmit={doAssign} className="space-y-2 text-sm">
              <select className={FIELD} value={owner} onChange={(e) => setOwner(e.target.value)}>
                <option value="">{admins.isLoading ? 'Loading…' : 'Choose an admin'}</option>
                {(admins.data ?? []).filter((a) => a.userId !== i.ownerUserId).map((a) => <option key={a.userId} value={a.userId}>{a.name}{a.userId === user?.userId ? ' (me)' : ''}</option>)}
              </select>
              {i.ownerUserId ? <Textarea rows={2} maxLength={2000} value={ownerNote} onChange={(e) => setOwnerNote(e.target.value)} placeholder="Why the owner changes" /> : null}
              <div className="flex justify-end"><Button type="submit" size="sm" disabled={assign.isPending}>Save owner</Button></div>
            </form>
          </Section>

          <Section title="Next step" description={canMove ? 'Resolving needs the root cause and the resolution.' : 'Only the owner, or a super admin, moves the incident on.'}>
            {!canMove ? <Notice>{i.ownerUserId ? `Ask ${i.ownerName || 'the owner'}, or change the owner.` : 'Assign an owner first.'}</Notice> : (
              <form onSubmit={doMove} className="space-y-2 text-sm">
                <select className={FIELD} value={to} onChange={(e) => setTo(e.target.value as IncidentStatus)}>
                  <option value="">Choose…</option>
                  {FLOW[i.status].map((s) => <option key={s} value={s}>{MOVE_TEXT[s]}</option>)}
                </select>
                {to === 'actions_pending' ? <Textarea rows={2} value={actions} onChange={(e) => setActions(e.target.value)} placeholder={i.actions ?? 'The actions that must be done'} /> : null}
                {to === 'resolved' ? (
                  <>
                    <Textarea rows={2} value={rootCause} onChange={(e) => setRootCause(e.target.value)} placeholder={i.rootCause ?? 'Root cause: why it happened'} />
                    <Textarea rows={2} value={resolution} onChange={(e) => setResolution(e.target.value)} placeholder={i.resolution ?? 'Resolution: what was changed so it does not happen again'} />
                  </>
                ) : null}
                {to ? <Textarea rows={2} value={moveNote} onChange={(e) => setMoveNote(e.target.value)} placeholder={reopening ? 'Why it is reopened (required)' : 'Note (optional)'} /> : null}
                {to ? (
                  <label className="block space-y-1">
                    <span className="text-xs text-muted-foreground">Change severity (optional)</span>
                    <select className={FIELD} value={severity} onChange={(e) => setSeverity(e.target.value as IncidentSeverity)}>
                      <option value="">Keep {i.severity}</option>
                      {INCIDENT_SEVERITIES.filter((s) => s !== i.severity).map((s) => <option key={s} value={s} className="capitalize">{s}</option>)}
                    </select>
                  </label>
                ) : null}
                <div className="flex justify-end"><Button type="submit" size="sm" disabled={move.isPending || !to}>Save</Button></div>
              </form>
            )}
          </Section>
        </div>
      ) : <Notice>This incident is closed.</Notice>}

      <Section title="History">
        <ol className="space-y-3">
          {i.events.map((e, n) => (
            <li key={e.eventId ?? n} className="rounded-lg p-3 text-sm ring-1 ring-border">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                <span>{e.actorName || 'Someone'} · {words(e.kind)}</span>
                <span>{when(e.createdAt)}</span>
              </div>
              {e.toStatus ? <p className="mt-1 text-xs">Status: {words(e.fromStatus) || '—'} → {words(e.toStatus)}</p> : null}
              {e.note ? <p className="mt-1 whitespace-pre-wrap">{e.note}</p> : null}
            </li>
          ))}
        </ol>
        {!closed ? (
          <form onSubmit={doNote} className="mt-4 space-y-2 text-sm">
            <Textarea rows={2} maxLength={4000} value={noteText} onChange={(e) => setNoteText(e.target.value)} placeholder="Add a note to the investigation" />
            <div className="flex justify-end"><Button type="submit" size="sm" variant="outline" disabled={note.isPending || !noteText.trim()}>Add note</Button></div>
          </form>
        ) : null}
      </Section>
    </div>
  );
}
