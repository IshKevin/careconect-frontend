'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { ClipboardList, FileHeart, Pill, ShieldAlert } from 'lucide-react';
import api from '@/lib/api/api';
import { useAuthHooks } from '@/hooks/useAuth';
import type { Allergy, MedicalHistory, Medication, PatientProfile } from '@/types/patient';
import { Button } from '@/components/ui/Button';
import { Empty, Loading, Notice, PageHeader, Section, formatDate } from '@/components/dashboard/common';
import PatientHealthPanel, { VerifyControl } from '@/components/doctor/PatientHealthPanel';
import PatientIntakesPanel from '@/components/doctor/PatientIntakesPanel';
import PatientClinicalWork from '@/components/clinical/PatientClinicalWork';
import { FhirExportButton } from '@/components/coordination/shared';
import LabOrdersSection from '@/components/pharmacy-lab/LabOrdersSection';

const statusOf = (item: object) => (item as { verificationStatus?: string }).verificationStatus;

interface PatientSummary {
  userId: string;
  email: string;
  phoneNumber?: string;
  profile?: { firstName?: string; lastName?: string };
}

interface ConsultationRecord {
  consultationId: string;
  patientId: string;
  finalNotes?: string | null;
  interimNotes?: string | null;
  notes?: string | null;
  createdAt: string;
  appointment?: {
    appointmentType?: string;
    scheduledDate?: string;
  };
}

interface PatientRecord {
  patient: PatientSummary;
  profile: PatientProfile | null;
  medicalHistory: MedicalHistory[];
  allergies: Allergy[];
  medications: Medication[];
  consultations: ConsultationRecord[];
}

const responseData = <T,>(response: { data?: { data?: T } }) => response.data?.data as T;

const fullName = (patient: PatientSummary) =>
  `${patient.profile?.firstName ?? ''} ${patient.profile?.lastName ?? ''}`.trim() || patient.email;

export default function DoctorPatientRecordPage() {
  const { userId } = useParams<{ userId: string }>();
  const { user } = useAuthHooks();

  const recordQuery = useQuery({
    queryKey: ['doctor', 'patient-record', userId],
    enabled: user?.userType === 'doctor' && Boolean(userId),
    queryFn: async (): Promise<PatientRecord> => {
      const [
        patientsResponse,
        profileResponse,
        historyResponse,
        allergiesResponse,
        medicationsResponse,
        consultationsResponse,
      ] = await Promise.all([
        api.get('/provider/patients'),
        api.get(`/patient/doctor/${userId}/profile`),
        api.get(`/patient/doctor/${userId}/medical-history`),
        api.get(`/patient/doctor/${userId}/allergies`),
        api.get(`/patient/doctor/${userId}/medications`),
        api.get('/consultation/consultations', { params: { patientId: userId, limit: 100 } }),
      ]);

      const patients = responseData<PatientSummary[]>(patientsResponse);
      const patient = patients.find((entry) => entry.userId === userId);
      if (!patient) {
        throw new Error('This patient is not in your care list.');
      }

      const consultationsBody = consultationsResponse.data?.data ?? consultationsResponse.data;
      const consultations = Array.isArray(consultationsBody)
        ? consultationsBody
        : consultationsBody?.consultations ?? [];

      return {
        patient,
        profile: responseData<PatientProfile | null>(profileResponse) ?? null,
        medicalHistory: responseData<MedicalHistory[]>(historyResponse) ?? [],
        allergies: responseData<Allergy[]>(allergiesResponse) ?? [],
        medications: responseData<Medication[]>(medicationsResponse) ?? [],
        consultations,
      };
    },
  });

  if (!user) return null;

  if (user.userType !== 'doctor') {
    return <Notice tone="warning">Please log in as a doctor to view patient records.</Notice>;
  }

  if (recordQuery.isLoading) {
    return <Loading rows={6} label="Loading patient record…" />;
  }

  if (recordQuery.error || !recordQuery.data) {
    return (
      <div className="space-y-4">
        <Notice tone="error">
          {recordQuery.error instanceof Error
            ? recordQuery.error.message
            : 'Could not load this patient record. Please try again.'}
        </Notice>
        <Button variant="outline" asChild>
          <Link href="/doctor/patients">Back to patients</Link>
        </Button>
      </div>
    );
  }

  const { patient, profile, medicalHistory, allergies, medications, consultations } = recordQuery.data;

  return (
    <div className="space-y-6">
      <PageHeader
        title={fullName(patient)}
        description={`${patient.email}${patient.phoneNumber ? ` · ${patient.phoneNumber}` : ''}`}
        actions={
          <>
            <Button variant="outline" asChild>
              <Link href={`/doctor/consultations?patientId=${encodeURIComponent(patient.userId)}`}>
                <ClipboardList /> Add or update notes
              </Link>
            </Button>
            <FhirExportButton patientId={patient.userId} />
            <Button variant="outline" asChild>
              <Link href="/doctor/patients">All patients</Link>
            </Button>
          </>
        }
      />

      <Section title="Patient details" description="Health information shared with your care team.">
        {profile ? (
          <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
            <div><dt className="text-xs text-muted-foreground">Blood type</dt><dd className="mt-1 font-medium">{profile.bloodType || 'Not recorded'}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Height</dt><dd className="mt-1 font-medium">{profile.height ? `${profile.height} cm` : 'Not recorded'}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Weight</dt><dd className="mt-1 font-medium">{profile.weight ? `${profile.weight} kg` : 'Not recorded'}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Preferred pharmacy</dt><dd className="mt-1 font-medium">{profile.preferredPharmacy || 'Not recorded'}</dd></div>
          </dl>
        ) : (
          <p className="text-sm text-muted-foreground">No patient profile details have been recorded.</p>
        )}
      </Section>

      <div className="grid gap-6 lg:grid-cols-2">
        <Section title="Medical history" description={`${medicalHistory.length} record${medicalHistory.length === 1 ? '' : 's'}`}>
          {medicalHistory.length ? (
            <ul className="space-y-4">
              {medicalHistory.map((entry) => (
                <li key={entry.historyId} className="border-b border-border pb-4 last:border-0 last:pb-0">
                  <p className="font-medium text-slate-900">{entry.conditionName}</p>
                  <p className="mt-1 text-sm capitalize text-muted-foreground">
                    {entry.conditionType.replace(/_/g, ' ')} · {entry.severity} · since {formatDate(entry.onsetDate)}
                    {entry.resolvedDate ? ` · resolved ${formatDate(entry.resolvedDate)}` : ''}
                  </p>
                  {entry.notes ? <p className="mt-2 whitespace-pre-line text-sm text-slate-700">{entry.notes}</p> : null}
                  <VerifyControl patientUserId={patient.userId} kind="history" recordId={entry.historyId} status={statusOf(entry)} />
                </li>
              ))}
            </ul>
          ) : <Empty icon={FileHeart}>No medical history has been recorded.</Empty>}
        </Section>

        <Section title="Allergies" description={`${allergies.length} recorded`}>
          {allergies.length ? (
            <ul className="space-y-4">
              {allergies.map((allergy) => (
                <li key={allergy.allergyId} className="border-b border-border pb-4 last:border-0 last:pb-0">
                  <p className="font-medium text-slate-900">{allergy.allergenName}</p>
                  <p className="mt-1 text-sm capitalize text-muted-foreground">
                    {allergy.allergenType} · {allergy.reactionSeverity ?? 'severity not recorded'}
                  </p>
                  {allergy.symptoms ? <p className="mt-2 text-sm text-slate-700">Symptoms: {allergy.symptoms}</p> : null}
                  {allergy.treatmentNotes ? <p className="mt-1 text-sm text-slate-700">{allergy.treatmentNotes}</p> : null}
                  <VerifyControl patientUserId={patient.userId} kind="allergy" recordId={allergy.allergyId} status={statusOf(allergy)} />
                </li>
              ))}
            </ul>
          ) : <Empty icon={ShieldAlert}>No allergies have been recorded.</Empty>}
        </Section>

        <Section title="Medications" description={`${medications.length} recorded`}>
          {medications.length ? (
            <ul className="space-y-4">
              {medications.map((medication) => (
                <li key={medication.medicationId} className="border-b border-border pb-4 last:border-0 last:pb-0">
                  <p className="font-medium text-slate-900">{medication.medicationName}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {[medication.dosage, medication.frequency, medication.route].filter(Boolean).join(' · ') || 'Dosage not recorded'}
                    {' · '}{medication.isActive ? 'Active' : 'Inactive'}
                  </p>
                  {medication.sideEffects ? <p className="mt-2 text-sm text-slate-700">Side effects: {medication.sideEffects}</p> : null}
                  <VerifyControl patientUserId={patient.userId} kind="medication" recordId={medication.medicationId} status={statusOf(medication)} />
                </li>
              ))}
            </ul>
          ) : <Empty icon={Pill}>No medications have been recorded.</Empty>}
        </Section>

        <Section title="Consultation notes" description={`${consultations.length} on record`}>
          {consultations.length ? (
            <ul className="space-y-4">
              {consultations.map((consultation) => (
                <li key={consultation.consultationId} className="border-b border-border pb-4 last:border-0 last:pb-0">
                  <p className="font-medium text-slate-900">
                    {formatDate(consultation.appointment?.scheduledDate ?? consultation.createdAt)}
                    {consultation.appointment?.appointmentType
                      ? ` · ${consultation.appointment.appointmentType.replace(/_/g, ' ')}`
                      : ''}
                  </p>
                  {consultation.interimNotes ? (
                    <p className="mt-2 whitespace-pre-line text-sm text-slate-700">
                      <span className="font-medium">Interim: </span>{consultation.interimNotes}
                    </p>
                  ) : null}
                  <p className="mt-2 whitespace-pre-line text-sm text-slate-700">
                    <span className="font-medium">Final: </span>
                    {consultation.finalNotes || consultation.notes || 'Not recorded yet.'}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <Empty icon={ClipboardList}>No consultation notes have been recorded yet.</Empty>
          )}
        </Section>
      </div>

      <PatientIntakesPanel patientUserId={patient.userId} />
      <PatientClinicalWork patientUserId={patient.userId} />
      <LabOrdersSection patientUserId={patient.userId} canOrder={user?.userType === 'doctor'} />
      <PatientHealthPanel patientUserId={patient.userId} />
    </div>
  );
}
