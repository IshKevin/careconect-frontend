'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Activity, BadgeCheck, ClipboardCheck, PhoneCall, Plus, Stethoscope } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { DataTable, Empty, Loading, Section, StatusBadge, errorText, formatDate } from '@/components/dashboard/common';
import {
  useCarePlanMutations,
  usePatientCarePlansForDoctor,
  usePatientContactsForDoctor,
  usePatientMeasurementsForDoctor,
  usePatientSymptomsForDoctor,
  useVerifyRecord,
} from '@/hooks/usePatientHealth';
import type { CarePlan, RecordKind } from '@/types/patient-health';

// The doctor's side of section 5 for one patient: confirm items the patient recorded (PA02/PA03),
// write and revise care plans (PB08), and read measurements, check-ins and verified emergency
// contacts. The server checks the care relationship on every call and logs it in the patient's
// access history.

export function VerifyControl({ patientUserId, kind, recordId, status }: { patientUserId: string; kind: RecordKind; recordId: string; status?: string }) {
  const verify = useVerifyRecord(patientUserId);
  const verified = status === 'verified';
  const toggle = async () => {
    try {
      await verify.mutateAsync({ kind, recordId, verified: !verified });
      toast.success(verified ? 'Marked as not checked' : 'Marked as checked by you');
    } catch (err) {
      toast.error(errorText(err));
    }
  };
  return (
    <span className="mt-2 flex flex-wrap items-center gap-2 text-xs">
      {verified ? (
        <span className="inline-flex items-center gap-1 font-medium text-emerald-700"><BadgeCheck className="size-3.5" /> Checked by a clinician</span>
      ) : (
        <span className="text-amber-700">Reported by the patient, not checked</span>
      )}
      <Button size="sm" variant="ghost" className="h-7 px-2 text-xs" disabled={verify.isPending} onClick={toggle}>
        {verified ? 'Undo' : 'Mark as checked'}
      </Button>
    </span>
  );
}

const emptyPlan = { title: '', goals: '', instructions: '', reviewDate: '', changeNote: '' };

function CarePlans({ patientUserId }: { patientUserId: string }) {
  const { data: plans, isLoading } = usePatientCarePlansForDoctor(patientUserId);
  const { create, revise, close } = useCarePlanMutations(patientUserId);
  const [editing, setEditing] = useState<CarePlan | 'new' | null>(null);
  const [form, setForm] = useState(emptyPlan);

  const open = (plan: CarePlan | 'new') => {
    setEditing(plan);
    setForm(
      plan === 'new'
        ? emptyPlan
        : { title: plan.title, goals: plan.goals.join('\n'), instructions: plan.instructions, reviewDate: plan.reviewDate ?? '', changeNote: '' },
    );
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const content = {
      goals: form.goals.split('\n').map((g) => g.trim()).filter(Boolean),
      instructions: form.instructions.trim(),
      reviewDate: form.reviewDate || null,
    };
    try {
      if (editing === 'new') await create.mutateAsync({ ...content, title: form.title.trim() });
      else if (editing) await revise.mutateAsync({ planId: editing.planId, input: { ...content, title: form.title.trim(), changeNote: form.changeNote.trim() } });
      toast.success(editing === 'new' ? 'Care plan saved (version 1)' : 'New version saved');
      setEditing(null);
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  const closePlan = async (plan: CarePlan, status: 'completed' | 'cancelled') => {
    if (!window.confirm(`Mark "${plan.title}" as ${status}?`)) return;
    try {
      await close.mutateAsync({ planId: plan.planId, status });
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  return (
    <Section
      title="Care plans"
      description="Every change is saved as a new version. The patient sees the latest version."
      action={editing ? null : <Button size="sm" onClick={() => open('new')}><Plus className="size-4" /> New plan</Button>}
    >
      {editing ? (
        <form onSubmit={submit} className="mb-6 grid gap-3 rounded-xl border border-border p-4">
          <label className="grid gap-1.5 text-sm">
            <span className="font-medium text-slate-700">Title</span>
            <Input required maxLength={200} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </label>
          <label className="grid gap-1.5 text-sm">
            <span className="font-medium text-slate-700">Goals (one per line)</span>
            <textarea className="min-h-20 rounded-lg border border-input px-3 py-2 text-sm" value={form.goals} onChange={(e) => setForm({ ...form, goals: e.target.value })} />
          </label>
          <label className="grid gap-1.5 text-sm">
            <span className="font-medium text-slate-700">Instructions for the patient</span>
            <textarea required maxLength={5000} className="min-h-28 rounded-lg border border-input px-3 py-2 text-sm" value={form.instructions} onChange={(e) => setForm({ ...form, instructions: e.target.value })} />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm">
              <span className="font-medium text-slate-700">Review date</span>
              <Input type="date" min={new Date().toISOString().slice(0, 10)} value={form.reviewDate} onChange={(e) => setForm({ ...form, reviewDate: e.target.value })} />
            </label>
            {editing !== 'new' ? (
              <label className="grid gap-1.5 text-sm">
                <span className="font-medium text-slate-700">What changed (shown to the patient)</span>
                <Input required maxLength={500} value={form.changeNote} onChange={(e) => setForm({ ...form, changeNote: e.target.value })} />
              </label>
            ) : null}
          </div>
          <div className="flex gap-2">
            <Button type="submit" disabled={create.isPending || revise.isPending}>{editing === 'new' ? 'Approve plan' : 'Approve new version'}</Button>
            <Button type="button" variant="ghost" onClick={() => setEditing(null)}>Cancel</Button>
          </div>
        </form>
      ) : null}
      {isLoading ? (
        <Loading rows={2} />
      ) : !plans?.length ? (
        <Empty icon={ClipboardCheck}>No care plans yet.</Empty>
      ) : (
        <ul className="space-y-4">
          {plans.map((p) => (
            <li key={p.planId} className="border-b border-border pb-4 last:border-0 last:pb-0 text-sm">
              <p className="flex flex-wrap items-center gap-2 font-medium text-slate-900">{p.title} <StatusBadge value={p.status} /></p>
              <p className="text-xs text-muted-foreground">
                Version {p.version} · approved {formatDate(p.approvedAt)} by {p.doctorFirstName ? `Dr. ${p.doctorFirstName} ${p.doctorLastName ?? ''}` : 'a doctor'}
                {p.reviewDate ? ` · review ${formatDate(p.reviewDate)}` : ''}
              </p>
              {p.goals.length ? <ul className="mt-2 list-disc pl-5 text-slate-700">{p.goals.map((g) => <li key={g}>{g}</li>)}</ul> : null}
              <p className="mt-2 whitespace-pre-line text-slate-700">{p.instructions}</p>
              {p.status === 'active' ? (
                <div className="mt-2 flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" onClick={() => open(p)}>Revise</Button>
                  <Button size="sm" variant="ghost" onClick={() => closePlan(p, 'completed')}>Mark completed</Button>
                  <Button size="sm" variant="ghost" onClick={() => closePlan(p, 'cancelled')}>Cancel plan</Button>
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}

export default function PatientHealthPanel({ patientUserId }: { patientUserId: string }) {
  const { data: readings, isLoading: loadingReadings } = usePatientMeasurementsForDoctor(patientUserId);
  const { data: symptoms, isLoading: loadingSymptoms } = usePatientSymptomsForDoctor(patientUserId);
  const { data: contacts } = usePatientContactsForDoctor(patientUserId);

  return (
    <div className="space-y-6">
      <CarePlans patientUserId={patientUserId} />

      <div className="grid gap-6 lg:grid-cols-2">
        <Section title="Measurements" description="Latest 20. Flags use general adult ranges." flush>
          {loadingReadings ? (
            <div className="p-5"><Loading rows={2} /></div>
          ) : !readings?.length ? (
            <Empty icon={Activity}>No measurements recorded.</Empty>
          ) : (
            <DataTable>
              <thead><tr><th>Taken</th><th>Reading</th><th>Flag</th><th>By</th></tr></thead>
              <tbody>
                {readings.slice(0, 20).map((r) => (
                  <tr key={r.measurementId}>
                    <td className="whitespace-nowrap">{formatDate(r.measuredAt)}</td>
                    <td className="whitespace-nowrap">{r.label}: {r.value}{r.value2 !== null ? `/${r.value2}` : ''} {r.unit}</td>
                    <td className={r.flag === 'urgent' ? 'font-semibold text-rose-700' : r.flag === 'normal' ? 'text-slate-500' : 'text-amber-700'}>{r.flag}</td>
                    <td className="capitalize">{r.source}</td>
                  </tr>
                ))}
              </tbody>
            </DataTable>
          )}
        </Section>

        <Section title="Symptom check-ins" description="Entered by the patient.">
          {loadingSymptoms ? (
            <Loading rows={2} />
          ) : !symptoms?.length ? (
            <Empty icon={Stethoscope}>No check-ins.</Empty>
          ) : (
            <ul className="space-y-3 text-sm">
              {symptoms.slice(0, 10).map((c) => (
                <li key={c.checkinId}>
                  <p className="font-medium text-slate-900">{c.symptoms.join(', ')}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(c.createdAt)} · severity {c.severity}/10 · {c.trend}</p>
                  {c.warningSigns.length ? <p className="text-xs font-medium text-rose-700">Warning signs reported: {c.warningSigns.join(', ').replace(/_/g, ' ')}</p> : null}
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>

      <Section title="Emergency contacts" description="Only contacts who confirmed by email are shown.">
        {!contacts?.length ? (
          <Empty icon={PhoneCall}>No confirmed emergency contacts.</Empty>
        ) : (
          <ul className="grid gap-2 sm:grid-cols-2">
            {contacts.map((c) => (
              <li key={c.contactId} className="rounded-xl border border-border px-3 py-2 text-sm">
                <p className="font-medium text-slate-900">{c.name}{c.isPrimary ? ' (primary)' : ''}</p>
                <p className="text-muted-foreground">{[c.relationship, c.phone].filter(Boolean).join(' · ')}</p>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
}
