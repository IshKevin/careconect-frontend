import api from './api';
import type { ConsultationRecord } from '@/contracts/generated/consultation-record/consultation-record.v1';

// EMR-2..7 for the patient: their own file, view only. Signed consultations can be opened; drafts show as
// "in progress". History, allergies and medicines are recorded by the doctor (ACC-6).

type Envelope<T> = { success: boolean; data: T };

export interface FileConsultation {
  consultationId: string;
  appointmentId: string | null;
  date: string | null;
  time: string | null;
  visitType: string | null;
  doctorName: string | null;
  specialty: string | null;
  status: 'draft' | 'awaiting_results' | 'signed';
  isMine?: boolean;
  readable: boolean;
  chiefComplaints: { complaint: string; duration?: string | null }[] | null;
  finalDiagnoses: string[] | null;
  signedAt: string | null;
  additions: number;
  createdAt: string;
}
export interface FileTimelineItem {
  kind: 'consultation' | 'prescription' | 'referral' | 'lab_order' | 'care_plan' | 'consultation_addition';
  id: string;
  at: string;
  title: string | null;
  status: string | null;
  consultationId: string | null;
}
export interface FileHistoryItem { itemId: string; type: string; detail: string; status: string; lastConfirmedAt: string | null }
export interface PatientFile {
  identification: {
    patientUserId: string;
    medicalRecordNumber?: string | null;
    name?: string;
    dateOfBirth?: string | null;
    age?: number | null;
    sex?: string | null;
    idDocument?: { type: string; last4: string } | null;
    phone?: string | null;
    email?: string | null;
    address?: string | null;
  };
  access: { relations: string[]; canWrite: boolean; canWriteVitals: boolean; patientView: boolean };
  consultations: FileConsultation[];
  timeline: FileTimelineItem[];
  history: { allergyStatus: 'none_known' | 'recorded' | null; allergyStatusRecordedAt: string | null; items: FileHistoryItem[]; sexualHistoryHidden: number };
  patientReported: {
    label: string;
    measurements: unknown[];
    symptomCheckins: unknown[];
    isanoSessions: unknown[];
    screeningVisits: unknown[];
    wellbeingCheckins: unknown[];
  } | null;
}

export const myFile = async () => (await api.get<Envelope<PatientFile>>('/emr/me/file')).data.data;
export const consultationRecord = async (consultationId: string) =>
  (await api.get<Envelope<ConsultationRecord>>(`/emr/consultations/${consultationId}`)).data.data;
/** An attachment of a consultation (lab or radiology result), opened in a new tab as a blob. */
export const consultationFile = async (consultationId: string, fileId: string) =>
  (await api.get(`/emr/consultations/${consultationId}/files/${fileId}?inline=1`, { responseType: 'blob' })).data as Blob;
export type { ConsultationRecord };
