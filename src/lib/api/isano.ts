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
  /**
   * The engine's plan (engine-api-ready.md section 1). Never a medicine name: the patient sees
   * medicines only on the prescription a doctor signed. null when nothing was prepared or decided.
   */
  plan?: { prepared: boolean; noticeKey: string | null; notice: string | null } | null;
}

const OPEN: TreatmentRequestStatus[] = ['pending', 'in_review', 'waiting_for_patient'];
export const isOpenRequest = (r: Pick<TreatmentRequest, 'status'>) => OPEN.includes(r.status);

/** 'translated' when the API's notice key is known (the page says it in the chosen language). */
export const planNotice = (r: Pick<TreatmentRequest, 'status' | 'plan'>): { key: 'planChecking' } | { text: string } | null => {
  if (!isOpenRequest(r) || !r.plan?.prepared) return null;
  if (r.plan.noticeKey === 'doctor_checking_plan') return { key: 'planChecking' };
  return r.plan.notice?.trim() ? { text: r.plan.notice.trim() } : null;
};

export const getMyTreatmentRequest = async (requestId: string) =>
  (await api.get<Envelope<TreatmentRequest>>(`/patient/treatment-requests/${encodeURIComponent(requestId)}`)).data.data;

export const listMyTreatmentRequests = async () => {
  const data = (await api.get<Envelope<TreatmentRequest[] | { items: TreatmentRequest[] }>>('/patient/treatment-requests')).data.data;
  return Array.isArray(data) ? data : data?.items ?? [];
};
