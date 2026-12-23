import api from './api';
import type {
  AccessEvent,
  CarePlan,
  CarePlanInput,
  CarePlanVersion,
  ConsentHistoryItem,
  ConsentPurpose,
  ConsentState,
  EmergencyContact,
  EmergencyContactInput,
  Measurement,
  MeasurementInput,
  MeasurementType,
  PatientPreferences,
  RecordKind,
  SymptomCheckin,
  SymptomInput,
  TimelinePage,
  WarningSignKey,
} from '@/types/patient-health';

// Section 5, patient application. The server enforces every rule (ownership, care relationship,
// consent); these calls only carry data.

type Envelope<T> = { success: boolean; data: T };
const get = async <T>(url: string, params?: Record<string, unknown>) => (await api.get<Envelope<T>>(url, { params })).data.data;
const post = async <T>(url: string, body?: unknown) => (await api.post<Envelope<T>>(url, body)).data.data;
const put = async <T>(url: string, body?: unknown) => (await api.put<Envelope<T>>(url, body)).data.data;
const patch = async <T>(url: string, body?: unknown) => (await api.patch<Envelope<T>>(url, body)).data.data;
const del = async <T>(url: string) => (await api.delete<Envelope<T>>(url)).data.data;

// Consent (PA06)
export const getConsents = () => get<ConsentState[]>('/patient/consents');
export const getConsentHistory = () => get<ConsentHistoryItem[]>('/patient/consents/history');
export const setConsent = (purpose: ConsentPurpose, decision: 'granted' | 'withdrawn') =>
  put<ConsentState>(`/patient/consents/${purpose}`, { decision });

// Emergency contacts (PA05)
export const getEmergencyContacts = () => get<EmergencyContact[]>('/patient/emergency-contacts');
export const addEmergencyContact = (input: EmergencyContactInput) => post<EmergencyContact>('/patient/emergency-contacts', input);
export const updateEmergencyContact = (contactId: string, input: Partial<EmergencyContactInput>) =>
  patch<EmergencyContact>(`/patient/emergency-contacts/${contactId}`, input);
export const removeEmergencyContact = (contactId: string) => del<{ removed: boolean }>(`/patient/emergency-contacts/${contactId}`);
export const sendContactVerification = (contactId: string) =>
  post<{ contact: EmergencyContact; emailSent: boolean; devLink?: string }>(`/patient/emergency-contacts/${contactId}/send-verification`);
export const lookupContactInvitation = (token: string) =>
  post<{ contactName: string; patientFirstName: string; relationship: string | null }>('/emergency-contacts/lookup', { token });
export const respondToContactInvitation = (token: string, decision: 'confirm' | 'decline') =>
  post<{ status: string }>('/emergency-contacts/respond', { token, decision });

// Access history (PA07)
export const getAccessHistory = (before?: string) => get<AccessEvent[]>('/patient/access-history', { before, limit: 100 });

// Measurements (PB04/PB05)
export const getMeasurementTypes = () => get<MeasurementType[]>('/patient/measurement-types');
export const getMeasurements = (type?: string) => get<Measurement[]>('/patient/measurements', { type, limit: 200 });
export const addMeasurement = (input: MeasurementInput) => post<Measurement>('/patient/measurements', input);
export const deleteMeasurement = (measurementId: string) => del<{ removed: boolean }>(`/patient/measurements/${measurementId}`);

// Symptom check-ins (PB03)
export const getWarningSigns = () => get<{ key: WarningSignKey; label: string }[]>('/patient/symptoms/warning-signs');
export const getSymptomCheckins = () => get<SymptomCheckin[]>('/patient/symptoms', { limit: 100 });
export const addSymptomCheckin = (input: SymptomInput) => post<SymptomCheckin>('/patient/symptoms', input);

// Care plans (PB08)
export const getCarePlans = () => get<CarePlan[]>('/patient/care-plans');
export const getCarePlanVersions = (planId: string) => get<CarePlanVersion[]>(`/patient/care-plans/${planId}/versions`);

// Timeline (PB02)
export const getTimeline = (before?: string) => get<TimelinePage>('/patient/timeline', { before, limit: 30 });

// Preferences (PB09)
export const getPreferences = async () => {
  const res = (await api.get<Envelope<PatientPreferences> | PatientPreferences>('/patient/preferences')).data;
  return ('data' in res && res.data ? res.data : res) as PatientPreferences;
};
export const savePreferences = async (input: Partial<PatientPreferences>) => {
  const res = (await api.put<Envelope<PatientPreferences> | PatientPreferences>('/patient/preferences', input)).data;
  return ('data' in res && res.data ? res.data : res) as PatientPreferences;
};

// ---- Doctor side (care relationship required; every call is audited) ----
const doc = (patientUserId: string) => `/patient/doctor/${patientUserId}`;
export const verifyRecord = (patientUserId: string, kind: RecordKind, recordId: string, verified: boolean) =>
  post<{ verificationStatus: string }>(`${doc(patientUserId)}/records/${kind}/${recordId}/verify`, { verified });
export const getPatientMeasurements = (patientUserId: string) => get<Measurement[]>(`${doc(patientUserId)}/measurements`, { limit: 200 });
export const addPatientMeasurement = (patientUserId: string, input: MeasurementInput) => post<Measurement>(`${doc(patientUserId)}/measurements`, input);
export const getPatientSymptoms = (patientUserId: string) => get<SymptomCheckin[]>(`${doc(patientUserId)}/symptoms`, { limit: 50 });
export const getPatientCarePlans = (patientUserId: string) => get<CarePlan[]>(`${doc(patientUserId)}/care-plans`);
export const getPatientCarePlanVersions = (patientUserId: string, planId: string) =>
  get<CarePlanVersion[]>(`${doc(patientUserId)}/care-plans/${planId}/versions`);
export const createCarePlan = (patientUserId: string, input: CarePlanInput & { title: string }) => post<CarePlan>(`${doc(patientUserId)}/care-plans`, input);
export const reviseCarePlan = (patientUserId: string, planId: string, input: CarePlanInput & { changeNote: string }) =>
  post<CarePlan>(`${doc(patientUserId)}/care-plans/${planId}/revise`, input);
export const closeCarePlan = (patientUserId: string, planId: string, status: 'completed' | 'cancelled') =>
  post<CarePlan>(`${doc(patientUserId)}/care-plans/${planId}/status`, { status });
export const getPatientEmergencyContacts = (patientUserId: string) => get<EmergencyContact[]>(`${doc(patientUserId)}/emergency-contacts`);
export const getPatientTimeline = (patientUserId: string, before?: string) => get<TimelinePage>(`${doc(patientUserId)}/timeline`, { before, limit: 30 });
