'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { ArrowLeft, MessageSquare, Plus } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Empty, Loading, Notice, PageHeader, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { ClinicianSelect, ReasonAction, field, httpStatus, runWith, useRole, when, words } from '@/components/clinical/shared';
import AssessmentsSection from '@/components/clinical/AssessmentsSection';
import PrescriptionsSection from '@/components/clinical/PrescriptionsSection';
import ReferralsSection from '@/components/clinical/ReferralsSection';
import TaskForm from '@/components/clinical/TaskForm';
import TaskList from '@/components/clinical/TaskList';
import RecordMeasurement from '@/components/clinical/RecordMeasurement';
import { IntakeDetail } from '@/components/doctor/PatientIntakesPanel';
import { FhirExportButton } from '@/components/coordination/shared';
import { useCase, useClinicalMutation } from '@/hooks/useClinical';
import { assignCase, claimCase, closeCase, escalateCase, releaseCase, setCaseUrgency } from '@/lib/api/clinical';
import { URGENCIES, type CaseDetail, type CaseEvent, type Urgency } from '@/types/clinical';

// CL07: one case. Who holds it, its history, the intake that opened it, and the patient's
// assessments, prescriptions, referrals and tasks. CL19: escalation shows who, when and why.

const EVENT_LABEL: Record<string, string> = {
  opened: 'Case opened',
  assigned: 'Assigned',
  claimed: 'Taken',
  released: 'Handed back to the queue',
  escalated: 'Escalated',
  urgency_changed: 'Urgency changed',
  awaiting_info: 'Waiting for the patient',
  info_received: 'Patient answered',
  closed: 'Closed',
};

export default function CasePage() {
  const { caseId } = useParams<{ caseId: string }>();
  const { data, isLoading, error } = useCase(caseId);
  return (
    <div className="space-y-6">
      <Link href="/clinical/cases" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-slate-900">
        <ArrowLeft className="size-4" /> All cases
      </Link>
      {error ? <Notice tone={httpStatus(error) === 403 ? 'warning' : 'error'}>{errorText(error)}</Notice> : null}
      {isLoading ? <Loading rows={4} /> : data ? <CaseView c={data} /> : null}
    </div>
  );
}

function CaseView({ c }: { c: CaseDetail }) {
  const { isDoctor, isNurse, isAdmin } = useRole();
  const open = c.status !== 'closed';
  const canWrite = isDoctor && c.youHoldIt && open;
  const [addingTask, setAddingTask] = useState(false);

  return (
    <>
      <PageHeader
        title={<span className="flex flex-wrap items-center gap-2">{c.title} <StatusBadge value={c.urgency} /> <StatusBadge value={c.status} /></span>}
        description={`${c.patient.name} · ${[c.patient.ageBand, c.patient.sex].filter(Boolean).join(' · ')} · opened ${when(c.createdAt)} from ${words(c.source)}`}
        actions={
          isDoctor || isNurse ? (
            <>
              {open ? (
                <Button asChild size="sm" variant="outline">
                  <Link href={`/clinical/messages?patient=${c.patientUserId}&case=${c.caseId}`}><MessageSquare className="size-4" /> Message the patient</Link>
                </Button>
              ) : null}
              <FhirExportButton patientId={c.patientUserId} size="sm" />
            </>
          ) : null
        }
      />

      {c.escalation ? (
        <Notice tone="warning">
          Escalated by {c.escalation.from.name ?? 'a clinician'} on {when(c.escalation.at)}: {c.escalation.reason}
        </Notice>
      ) : null}
      {!open ? (
        <Notice tone="info">Closed {when(c.closedAt)}. {c.closeNote}</Notice>
      ) : (
        <p className="text-sm text-muted-foreground">
          {c.assignedTo ? <>Held by <strong className="text-slate-900">{c.youHoldIt ? 'you' : c.assignedTo.name ?? 'a clinician'}</strong> since {when(c.assignedAt)}.</> : 'Nobody holds this case.'}
        </p>
      )}

      {open ? <Actions c={c} /> : null}

      {c.intakeId && isDoctor ? (
        <Section title="Intake" description="What the patient described. Any AI summary is labelled and is not a diagnosis.">
          <IntakeDetail patientUserId={c.patientUserId} intakeId={c.intakeId} />
        </Section>
      ) : c.intakeId ? (
        <Notice tone="info">This case started from a patient intake. Doctors can read the answers here.</Notice>
      ) : null}

      <Section
        title="Tasks"
        action={(isDoctor || isNurse) && open && !addingTask ? <Button size="sm" onClick={() => setAddingTask(true)}><Plus className="size-4" /> New task</Button> : null}
      >
        <div className="space-y-4">
          {addingTask ? <TaskForm patientUserId={c.patientUserId} caseId={c.caseId} onDone={() => setAddingTask(false)} /> : null}
          {c.tasks.length ? <TaskList tasks={c.tasks} showPatient={false} /> : <Empty>No tasks on this case.</Empty>}
        </div>
      </Section>

      {(isNurse || isDoctor) && open ? (
        <Section title="Record a reading" description="Saved to the patient’s record as taken by a clinician.">
          <RecordMeasurement patientUserId={c.patientUserId} />
        </Section>
      ) : null}

      <AssessmentsSection patientUserId={c.patientUserId} caseId={open ? c.caseId : undefined} canWrite={canWrite} />
      <PrescriptionsSection patientUserId={c.patientUserId} caseId={open ? c.caseId : undefined} canWrite={canWrite} />
      <ReferralsSection patientUserId={c.patientUserId} caseId={open ? c.caseId : undefined} canWrite={canWrite} />

      {isDoctor && !c.youHoldIt && open ? (
        <p className="text-xs text-muted-foreground">Only the doctor holding the case writes assessments, prescriptions and referrals on it.</p>
      ) : null}
      {isAdmin ? <p className="text-xs text-muted-foreground">Admins can cancel prescriptions and referrals but do not write clinical records.</p> : null}

      <Section title="History">
        <ol className="space-y-2 text-sm">
          {c.events.map((e, i) => <EventLine key={i} e={e} />)}
        </ol>
      </Section>
    </>
  );
}

function EventLine({ e }: { e: CaseEvent }) {
  const d = e.data;
  const parts: string[] = [];
  if (e.type === 'urgency_changed' && typeof d.from === 'string' && typeof d.to === 'string') parts.push(`${d.from} → ${d.to}`);
  if (typeof d.source === 'string') parts.push(`from ${words(d.source)}`);
  if (typeof d.reason === 'string') parts.push(d.reason === 'appointment_doctor' ? 'the patient’s appointment doctor' : d.reason);
  if (typeof d.note === 'string') parts.push(d.note);
  return (
    <li>
      <span className="font-medium">{EVENT_LABEL[e.type] ?? words(e.type)}</span>
      <span className="text-muted-foreground"> · {when(e.createdAt)} · {e.actor ?? 'System'}</span>
      {parts.length ? <p className="text-xs text-slate-600">{parts.join(' · ')}</p> : null}
    </li>
  );
}

function Actions({ c }: { c: CaseDetail }) {
  const router = useRouter();
  const { isDoctor, isNurse, isAdmin } = useRole();
  const holderOrAdmin = c.youHoldIt || isAdmin;
  const claim = useClinicalMutation(() => claimCase(c.caseId));
  const release = useClinicalMutation((reason: string) => releaseCase(c.caseId, reason));
  const urgency = useClinicalMutation((input: { urgency: Urgency; reason: string }) => setCaseUrgency(c.caseId, input));
  const close = useClinicalMutation((note: string) => closeCase(c.caseId, note));
  const escalate = useClinicalMutation((input: { toUserId: string; reason: string }) => escalateCase(c.caseId, input));
  const assign = useClinicalMutation((input: { toUserId: string; reason: string }) => assignCase(c.caseId, { ...input, expectedAssignedTo: c.assignedTo?.userId ?? null }));
  const [newUrgency, setNewUrgency] = useState<Urgency>(c.urgency);
  const [target, setTarget] = useState('');
  const [assignTo, setAssignTo] = useState('');
  const [closeError, setCloseError] = useState<string | null>(null);

  const canEscalate = holderOrAdmin || isNurse;
  if (!isDoctor && !isNurse && !isAdmin) return null;

  return (
    <Section title="Actions">
      <div className="flex flex-wrap items-start gap-2">
        {isDoctor && !c.youHoldIt && c.status === 'new' ? (
          <Button size="sm" disabled={claim.isPending} onClick={() => runWith(claim.mutateAsync(undefined), 'The case is yours')}>Take case</Button>
        ) : null}
        {holderOrAdmin ? (
          <ReasonAction label="Change urgency" prompt="Reason" submitLabel="Save urgency" onSubmit={(r) => runWith(urgency.mutateAsync({ urgency: newUrgency, reason: r }), 'Urgency changed')}>
            <select className={field} value={newUrgency} onChange={(e) => setNewUrgency(e.target.value as Urgency)} aria-label="Urgency">
              {URGENCIES.map((u) => <option key={u} value={u}>{u}</option>)}
            </select>
          </ReasonAction>
        ) : null}
        {canEscalate ? (
          <ReasonAction
            label="Escalate to a doctor"
            prompt="Why are you escalating?"
            submitLabel="Escalate"
            onSubmit={(r) => (target ? runWith(escalate.mutateAsync({ toUserId: target, reason: r }), 'Case escalated') : Promise.resolve(toast.error('Choose a doctor')).then(() => undefined))}
          >
            <ClinicianSelect profession="doctor" label="Doctor" value={target} onChange={setTarget} exclude={[c.assignedTo?.userId]} />
          </ReasonAction>
        ) : null}
        {isAdmin ? (
          <ReasonAction
            label="Assign"
            prompt="Reason"
            onSubmit={(r) => (assignTo ? runWith(assign.mutateAsync({ toUserId: assignTo, reason: r }), 'Case assigned') : Promise.resolve(toast.error('Choose a doctor')).then(() => undefined))}
          >
            <ClinicianSelect profession="doctor" label="Doctor" value={assignTo} onChange={setAssignTo} exclude={[c.assignedTo?.userId]} />
          </ReasonAction>
        ) : null}
        {holderOrAdmin && c.assignedTo ? (
          <ReasonAction
            label="Hand back to the queue"
            prompt="Why are you handing it back?"
            variant="ghost"
            onSubmit={(r) => runWith(release.mutateAsync(r), 'Case handed back', () => router.push('/clinical/cases'))}
          />
        ) : null}
        {holderOrAdmin && (isDoctor || isAdmin) ? (
          <ReasonAction
            label="Close case"
            prompt="Closing note"
            variant="destructive"
            onSubmit={async (note) => {
              setCloseError(null);
              try {
                const r = await close.mutateAsync(note);
                toast.success('Case closed');
                return r;
              } catch (err) {
                // 409: open tasks are left. Keep the message on screen.
                if (httpStatus(err) === 409) setCloseError(errorText(err));
                else toast.error(errorText(err));
                return undefined;
              }
            }}
          />
        ) : null}
      </div>
      {closeError ? <Notice tone="warning" className="mt-3">{closeError}</Notice> : null}
    </Section>
  );
}
