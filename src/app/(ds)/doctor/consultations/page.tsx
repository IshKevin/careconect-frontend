'use client';

import { Suspense, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ClipboardList, FileText, NotebookPen } from 'lucide-react';
import api from '@/lib/api/api';
import { updateConsultation } from '@/lib/api/consultation';
import { useAuthHooks } from '@/hooks/useAuth';
import { useCreateConsultation } from '@/hooks/useConsultation';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/textarea';
import { Empty, Loading, Notice, PageHeader, Section, errorText, formatDate } from '@/components/dashboard/common';

type PersonName = { firstName?: string | null; lastName?: string | null };

interface DoctorAppointment {
  appointmentId: string;
  patientId: string;
  doctorId: string;
  appointmentType: string;
  appointmentStatus: string;
  scheduledDate: string;
  scheduledTime: string;
  patient?: { email?: string; profile?: PersonName };
}

interface ConsultationRow {
  consultationId: string;
  appointmentId: string;
  patientId: string;
  notes?: string | null;
  finalNotes?: string | null;
  interimNotes?: string | null;
  createdAt: string;
  appointment?: {
    appointmentType?: string;
    appointmentStatus?: string;
    scheduledDate?: string;
    scheduledTime?: string;
  };
  patient?: { email?: string; profile?: PersonName };
}

const nameOf = (patient?: { email?: string; profile?: PersonName }) =>
  `${patient?.profile?.firstName ?? ''} ${patient?.profile?.lastName ?? ''}`.trim() || patient?.email || 'Patient';

const noteDraftKey = (appointmentId: string, field: 'finalNotes' | 'interimNotes') => `${appointmentId}:${field}`;

function ConsultationsContent() {
  const { user } = useAuthHooks();
  const searchParams = useSearchParams();
  const patientFilter = searchParams.get('patientId');
  const qc = useQueryClient();
  const createConsultation = useCreateConsultation();
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [savingKey, setSavingKey] = useState<string | null>(null);

  const consultationsQuery = useQuery({
    queryKey: ['doctor', 'consultations'],
    queryFn: async () => {
      const res = await api.get('/consultation/consultations', { params: { limit: 100 } });
      const body = res.data?.data ?? res.data;
      return (Array.isArray(body) ? body : body?.consultations ?? []) as ConsultationRow[];
    },
    enabled: user?.userType === 'doctor',
  });

  const appointmentsQuery = useQuery({
    queryKey: ['doctor', 'appointments', 'notes'],
    queryFn: async () => {
      const res = await api.get('/appointments/doctor-appointments', { params: { limit: 100 } });
      return (res.data?.data ?? []) as DoctorAppointment[];
    },
    enabled: user?.userType === 'doctor',
  });

  const consultations = useMemo(
    () => [...(consultationsQuery.data ?? [])]
      .filter((consultation) => !patientFilter || consultation.patientId === patientFilter)
      .sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? '')),
    [consultationsQuery.data, patientFilter],
  );
  const consultationByAppointment = useMemo(
    () => new Map<string, ConsultationRow>(
      consultations.map((consultation): [string, ConsultationRow] => [
        consultation.appointmentId,
        consultation,
      ]),
    ),
    [consultations],
  );
  const noteAppointments = useMemo(
    () =>
      (appointmentsQuery.data ?? []).filter((appointment) =>
        ['in_progress', 'completed'].includes(appointment.appointmentStatus) &&
        (!patientFilter || appointment.patientId === patientFilter),
      ),
    [appointmentsQuery.data, patientFilter],
  );

  const saveNotes = async (
    appointment: DoctorAppointment,
    field: 'finalNotes' | 'interimNotes',
    consultation?: ConsultationRow,
  ) => {
    const text = noteDrafts[noteDraftKey(appointment.appointmentId, field)] ??
      (field === 'finalNotes' ? consultation?.finalNotes ?? consultation?.notes : consultation?.interimNotes) ??
      '';
    if (!text.trim()) {
      toast.error(field === 'finalNotes' ? 'Enter final notes before saving.' : 'Enter interim notes before saving.');
      return;
    }

    const key = noteDraftKey(appointment.appointmentId, field);
    setSavingKey(key);
    try {
      if (consultation) {
        const update = field === 'finalNotes'
          ? { finalNotes: text.trim() }
          : { interimNotes: text.trim() };
        await updateConsultation(consultation.consultationId, update);
      } else {
        const create = field === 'finalNotes'
          ? { appointmentId: appointment.appointmentId, finalNotes: text.trim() }
          : { appointmentId: appointment.appointmentId, interimNotes: text.trim() };
        await createConsultation.mutateAsync(create);
      }
      toast.success(`${field === 'finalNotes' ? 'Final' : 'Interim'} notes saved for ${nameOf(appointment.patient)}.`);
      await Promise.all([
        qc.invalidateQueries({ queryKey: ['doctor', 'consultations'] }),
        qc.invalidateQueries({ queryKey: ['doctor', 'appointments', 'notes'] }),
      ]);
    } catch (error) {
      toast.error(errorText(error, 'The consultation notes could not be saved.'));
    } finally {
      setSavingKey(null);
    }
  };

  if (!user || user.userType !== 'doctor') return null;

  const loading = consultationsQuery.isLoading || appointmentsQuery.isLoading;

  return (
    <div className="space-y-6">
      <PageHeader
        title={patientFilter ? 'Patient notes' : 'Consultations'}
        description={patientFilter ? 'Record or update clinical notes for this patient’s visits.' : 'Record interim notes during a visit and final notes after it is completed.'}
        actions={
          <>
            {patientFilter ? (
              <Button variant="outline" asChild>
                <Link href={`/doctor/patients/${patientFilter}`}>Patient record</Link>
              </Button>
            ) : null}
            <Button variant="outline" asChild>
              <Link href="/doctor/appointments">Appointments</Link>
            </Button>
          </>
        }
      />

      {consultationsQuery.error || appointmentsQuery.error ? (
        <Notice tone="error">{errorText(consultationsQuery.error ?? appointmentsQuery.error, 'Consultations could not be loaded.')}</Notice>
      ) : null}

      <Section title="Notes to document" description="Interim notes are available while a visit is in progress; final notes after completion." flush>
        {loading ? (
          <div className="px-5"><Loading rows={3} /></div>
        ) : noteAppointments.length === 0 ? (
          <Empty icon={NotebookPen}>No in-progress or completed appointments need notes right now.</Empty>
        ) : (
          <ul className="divide-y divide-border">
            {noteAppointments.map((appointment) => {
              const consultation = consultationByAppointment.get(appointment.appointmentId);
              const field = appointment.appointmentStatus === 'in_progress' ? 'interimNotes' : 'finalNotes';
              const draftKey = noteDraftKey(appointment.appointmentId, field);
              const savedText = field === 'finalNotes'
                ? consultation?.finalNotes ?? consultation?.notes ?? ''
                : consultation?.interimNotes ?? '';
              const value = noteDrafts[draftKey] ?? savedText;
              const saving = savingKey === draftKey;

              return (
                <li key={appointment.appointmentId} className="space-y-3 px-5 py-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-medium text-slate-900">{nameOf(appointment.patient)}</p>
                    <p className="text-xs tabular-nums text-muted-foreground">
                      {formatDate(appointment.scheduledDate)} · {appointment.scheduledTime?.slice(0, 5)}
                    </p>
                  </div>
                  <label htmlFor={draftKey} className="block text-sm font-medium text-slate-700">
                    {field === 'finalNotes' ? 'Final clinical notes' : 'Interim clinical notes'}
                  </label>
                  <Textarea
                    id={draftKey}
                    rows={5}
                    placeholder={
                      field === 'finalNotes'
                        ? 'Assessment, diagnosis, treatment and follow-up…'
                        : 'Observations, symptoms, findings and actions during the visit…'
                    }
                    value={value}
                    onChange={(event) => setNoteDrafts((current) => ({ ...current, [draftKey]: event.target.value }))}
                  />
                  <Button
                    type="button"
                    disabled={saving || !value.trim()}
                    onClick={() => void saveNotes(appointment, field, consultation)}
                  >
                    {saving ? 'Saving…' : consultation ? 'Update notes' : 'Save notes'}
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
      </Section>

      <Section
        title="Past consultations"
        description={`${consultations.length} on record`}
        flush
      >
        {consultationsQuery.isLoading ? (
          <div className="px-5"><Loading rows={4} /></div>
        ) : consultations.length === 0 ? (
          <Empty icon={ClipboardList}>No consultations yet. Notes you save appear here.</Empty>
        ) : (
          <ul className="divide-y divide-border">
            {consultations.map((consultation) => (
              <li key={consultation.consultationId} className="flex gap-3 px-5 py-4">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
                  <FileText className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <p className="font-medium text-slate-900">{nameOf(consultation.patient)}</p>
                    <p className="text-xs tabular-nums text-muted-foreground">
                      {formatDate(consultation.appointment?.scheduledDate ?? consultation.createdAt)}
                    </p>
                  </div>
                  {consultation.appointment?.appointmentType ? (
                    <p className="text-xs capitalize text-muted-foreground">{consultation.appointment.appointmentType.replace(/_/g, ' ')}</p>
                  ) : null}
                  {consultation.interimNotes ? (
                    <div className="mt-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Interim notes</p>
                      <p className="whitespace-pre-line break-words text-sm text-slate-700">{consultation.interimNotes}</p>
                    </div>
                  ) : null}
                  <div className="mt-2">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Final notes</p>
                    <p className="whitespace-pre-line break-words text-sm text-slate-700">
                      {consultation.finalNotes || consultation.notes || 'Not recorded yet.'}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
}

export default function ConsultationsPage() {
  return (
    <Suspense fallback={<Loading rows={3} label="Loading consultations…" />}>
      <ConsultationsContent />
    </Suspense>
  );
}
