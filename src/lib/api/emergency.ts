import api from './api';
import type {
  CancelReason,
  CloseOutcome,
  ConsoleCase,
  ConsoleCaseDetail,
  Dispatch,
  DispatchPartner,
  EmergencyInfo,
  LocationInput,
  PatientCase,
  Responder,
  SosResult,
} from '@/types/emergency';

// Section 7. Patients: /patient/emergency/...; responders and admins: /emergency/...

type Envelope<T> = { success: boolean; data: T };
const get = async <T>(url: string, params?: Record<string, unknown>) => (await api.get<Envelope<T>>(url, { params })).data.data;
const post = async <T>(url: string, body?: unknown) => (await api.post<Envelope<T>>(url, body ?? {})).data.data;

export const getEmergencyInfo = () => get<EmergencyInfo>('/patient/emergency/info');
export const pressSos = (input: { idempotencyKey: string; location?: LocationInput }) => post<SosResult>('/patient/emergency/sos', input);
export const listOwnCases = () => get<PatientCase[]>('/patient/emergency/cases');
export const getOwnCase = (caseId: string) => get<PatientCase>(`/patient/emergency/cases/${caseId}`);
export const addLocation = (caseId: string, input: LocationInput) => post<PatientCase>(`/patient/emergency/cases/${caseId}/location`, input);
export const cancelOwnCase = (caseId: string, input: { reason: CancelReason; notes?: string }) =>
  post<PatientCase>(`/patient/emergency/cases/${caseId}/cancel`, input);

export const getResponderStatus = () => get<{ responder: boolean }>('/emergency/me');
export const listCases = (scope: 'open' | 'closed' | 'all') => get<ConsoleCase[]>('/emergency/cases', { scope });
export const getCase = (caseId: string) => get<ConsoleCaseDetail>(`/emergency/cases/${caseId}`);
export const acknowledgeCase = (caseId: string, takeOver = false) => post<ConsoleCaseDetail>(`/emergency/cases/${caseId}/acknowledge`, { takeOver });
export const escalateCase = (caseId: string, reason: string) => post<ConsoleCaseDetail>(`/emergency/cases/${caseId}/escalate`, { reason });
export const addCaseNote = (caseId: string, text: string) => post<ConsoleCaseDetail>(`/emergency/cases/${caseId}/notes`, { text });
export const closeCase = (caseId: string, input: { outcome: CloseOutcome; notes?: string; followUp?: string; confirmationReference?: string }) =>
  post<ConsoleCaseDetail>(`/emergency/cases/${caseId}/close`, input);

// CC13: asking an approved outside responder (ambulance service) for help.
export const getDispatchPartners = () => get<DispatchPartner[]>('/emergency/dispatch-partners');
export const requestDispatch = (caseId: string, partnerId: string) => post<Dispatch>(`/emergency/cases/${caseId}/dispatches`, { partnerId });
export const recordPhoneOutcome = (
  dispatchId: string,
  input: { outcome: 'dispatch_confirmed' | 'declined'; partnerReference?: string; etaMinutes?: number; note?: string },
) => post<Dispatch>(`/emergency/dispatches/${dispatchId}/phone-outcome`, input);
export const cancelDispatch = (dispatchId: string, reason: string) => post<Dispatch>(`/emergency/dispatches/${dispatchId}/cancel`, { reason });

export const listResponders = () => get<Responder[]>('/emergency/responders');
export const saveResponder = async (input: { userId?: string; email?: string; tier: 1 | 2; active?: boolean }) =>
  (await api.put<Envelope<Responder[]>>('/emergency/responders', input)).data.data;
export const removeResponder = async (userId: string) => (await api.delete<Envelope<Responder[]>>(`/emergency/responders/${userId}`)).data.data;
