import api from './api';

// Isano, the patient's AI health companion. Sessions happen in the IsanoMed mobile app; on the web the
// patient can read their treatment requests (GET /patient/treatment-requests). Isano prepares a request,
// a doctor decides; Isano never chooses a medicine.

type Envelope<T> = { success: boolean; data: T };

export type TreatmentRequestStatus =
  | 'pending'
  | 'in_review'
  | 'waiting_for_patient'
  | 'prescribed'
  | 'visit_booked'
  | 'declined'
  | 'withdrawn';

export interface TreatmentRequest {
  requestId: string;
  sessionId: string | null;
  status: TreatmentRequestStatus;
  createdAt: string;
  updatedAt: string;
  patientNote: string | null;
  summary: { text: string; symptoms: { label: string; source: string }[]; ai: boolean };
  doctor: { userId: string; name: string | null } | null;
  decision: { kind: string; note: string | null; at: string; prescriptionId: string | null } | null;
  thread: { from: 'doctor' | 'patient'; text: string; at: string }[];
}

export const listMyTreatmentRequests = async () => {
  const data = (await api.get<Envelope<TreatmentRequest[] | { items: TreatmentRequest[] }>>('/patient/treatment-requests')).data.data;
  return Array.isArray(data) ? data : data?.items ?? [];
};
