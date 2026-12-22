import api from './api';
import type { MeasurementInput, Measurement } from '@/types/patient-health';
import type {
  Assessment,
  AssessmentInput,
  CaseDetail,
  CaseListItem,
  CaseScope,
  ClinicalDashboard,
  ClinicalTask,
  Clinician,
  CredentialForReview,
  CredentialInput,
  Credential,
  InfoRequest,
  MedicineCatalog,
  MyClinician,
  PatientAssessment,
  Prescription,
  PrescriptionItemInput,
  PrescriptionVerification,
  ProfessionalProfile,
  ProfileChangeForReview,
  Profession,
  Referral,
  ReferralInput,
  SafetyEvent,
  SafetyEventType,
  SafetyOutcome,
  TaskInput,
  Thread,
  ThreadSummary,
  Urgency,
} from '@/types/clinical';

// Section 8. Clinicians and admins: /clinical/...; patients: /patient/prescriptions, /referrals,
// /assessments, /info-requests, /clinicians, /messages.

type Envelope<T> = { success: boolean; data: T };
const get = async <T>(url: string, params?: Record<string, unknown>) => (await api.get<Envelope<T>>(url, { params })).data.data;
const post = async <T>(url: string, body?: unknown) => (await api.post<Envelope<T>>(url, body ?? {})).data.data;
const C = '/clinical';

// Professional profile (CL01-CL03)
export const getMyProfessional = () => get<ProfessionalProfile>(`${C}/me`);
export const registerAsDoctor = (input: { specialty: string; facilityId?: string; licence: Omit<CredentialInput, 'kind'> }) =>
  post<ProfessionalProfile>(`${C}/registration`, input);
export const submitCredential = (input: CredentialInput) => post<Credential>(`${C}/credentials`, input);
export const updateProfessionalProfile = async (input: { phoneNumber?: string; specialty?: string; facilityId?: string | null }) =>
  (await api.patch<Envelope<ProfessionalProfile>>(`${C}/profile`, input)).data.data;
export const withdrawProfileChange = async () => (await api.delete<Envelope<{ withdrawn: boolean }>>(`${C}/profile/pending-change`)).data.data;
export const listClinicians = (profession?: Profession) => get<Clinician[]>(`${C}/clinicians`, { profession });
export const listSpecialties = () => get<string[]>(`${C}/specialties`);

// Cases (CL04-CL07, CL19)
export const getClinicalDashboard = () => get<ClinicalDashboard>(`${C}/dashboard`);
export const listCases = (scope: CaseScope, includeClosed = false) =>
  get<CaseListItem[]>(`${C}/cases`, { scope, includeClosed: includeClosed ? 'true' : undefined });
export const createCase = (input: { patientUserId: string; title: string; urgency?: Urgency }) => post<CaseDetail>(`${C}/cases`, input);
export const getCase = (caseId: string) => get<CaseDetail>(`${C}/cases/${caseId}`);
export const claimCase = (caseId: string) => post<CaseDetail>(`${C}/cases/${caseId}/claim`);
export const assignCase = (caseId: string, input: { toUserId: string; reason: string; expectedAssignedTo: string | null }) =>
  post<CaseDetail>(`${C}/cases/${caseId}/assign`, input);
export const releaseCase = (caseId: string, reason: string) => post<{ caseId: string; status: 'new' }>(`${C}/cases/${caseId}/release`, { reason });
export const escalateCase = (caseId: string, input: { toUserId: string; reason: string }) => post<CaseDetail>(`${C}/cases/${caseId}/escalate`, input);
export const setCaseUrgency = (caseId: string, input: { urgency: Urgency; reason: string }) => post<CaseDetail>(`${C}/cases/${caseId}/urgency`, input);
export const closeCase = (caseId: string, note: string) => post<CaseDetail>(`${C}/cases/${caseId}/close`, { note });

// Assessments (CL10, CL11)
export const listAssessments = (patientUserId: string) => get<Assessment[]>(`${C}/patients/${patientUserId}/assessments`);
export const createAssessment = (patientUserId: string, input: AssessmentInput & { caseId?: string }) =>
  post<Assessment>(`${C}/patients/${patientUserId}/assessments`, input);
export const amendAssessment = (assessmentId: string, input: AssessmentInput & { reason: string }) =>
  post<Assessment>(`${C}/assessments/${assessmentId}/amend`, input);

// Prescriptions (CL12, CL13)
export const getMedicines = () => get<MedicineCatalog>(`${C}/medicines`);
export const listPrescriptions = (patientUserId: string) => get<Prescription[]>(`${C}/patients/${patientUserId}/prescriptions`);
export const createPrescription = (patientUserId: string, input: { caseId?: string; items: PrescriptionItemInput[]; notes?: string }) =>
  post<Prescription>(`${C}/patients/${patientUserId}/prescriptions`, input);
export const updatePrescription = async (prescriptionId: string, input: { items: PrescriptionItemInput[]; notes?: string }) =>
  (await api.put<Envelope<Prescription>>(`${C}/prescriptions/${prescriptionId}`, input)).data.data;
export const signPrescription = (prescriptionId: string, password: string) => post<Prescription>(`${C}/prescriptions/${prescriptionId}/sign`, { password });
export const cancelPrescription = (prescriptionId: string, reason: string) => post<Prescription>(`${C}/prescriptions/${prescriptionId}/cancel`, { reason });
export const verifyPrescription = (code: string) => get<PrescriptionVerification>(`${C}/prescriptions/verify/${encodeURIComponent(code)}`);

// Referrals (CL14)
export const listPatientReferrals = (patientUserId: string) => get<Referral[]>(`${C}/patients/${patientUserId}/referrals`);
export const createReferral = (patientUserId: string, input: ReferralInput) => post<Referral>(`${C}/patients/${patientUserId}/referrals`, input);
export const incomingReferrals = () => get<Referral[]>(`${C}/referrals/incoming`);
export const outgoingReferrals = () => get<Referral[]>(`${C}/referrals/outgoing`);
export const respondToReferral = (referralId: string, input: { decision: 'accepted' | 'declined'; note?: string }) =>
  post<Referral>(`${C}/referrals/${referralId}/respond`, input);
export const finishReferral = (referralId: string, input: { outcome: 'completed' | 'cancelled'; note?: string }) =>
  post<Referral>(`${C}/referrals/${referralId}/finish`, input);

// Tasks (CL15) and nursing readings (CL18)
export const listTasks = (status: 'open' | 'all' = 'open') => get<ClinicalTask[]>(`${C}/tasks`, { status });
export const createTask = (input: TaskInput) => post<ClinicalTask>(`${C}/tasks`, input);
export const finishTask = (taskId: string, input: { outcome: 'done' | 'cancelled'; note?: string }) => post<ClinicalTask>(`${C}/tasks/${taskId}/finish`, input);
export const reassignTask = (taskId: string, ownerUserId: string) => post<ClinicalTask>(`${C}/tasks/${taskId}/reassign`, { ownerUserId });
export const recordPatientMeasurement = (patientUserId: string, input: MeasurementInput) => post<Measurement>(`${C}/patients/${patientUserId}/measurements`, input);

// Messages (CL16 / PC06): the same calls under /clinical and /patient.
export type MessageSide = 'clinical' | 'patient';
const base = (side: MessageSide) => (side === 'clinical' ? C : '/patient');
export const listThreads = (side: MessageSide) => get<ThreadSummary[]>(`${base(side)}/messages`);
export const startThread = (side: MessageSide, input: { patientUserId?: string; clinicianUserId?: string; caseId?: string; subject: string; body: string }) =>
  post<Thread>(`${base(side)}/messages`, input);
export const getThread = (side: MessageSide, threadId: string) => get<Thread>(`${base(side)}/messages/${threadId}`);
export const replyToThread = (side: MessageSide, threadId: string, body: string) => post<Thread>(`${base(side)}/messages/${threadId}`, { body });
export const closeThread = (threadId: string) => post<Thread>(`${C}/messages/${threadId}/close`);

// Admin reviews (CL02, CL03, CL20)
export const listCredentialsForReview = (status: 'pending' | 'all') => get<CredentialForReview[]>(`${C}/admin/credentials`, { status });
export const reviewCredential = (credentialId: string, input: { decision: 'verified' | 'rejected' | 'revoked'; notes?: string; expiresOn?: string }) =>
  post<Credential>(`${C}/admin/credentials/${credentialId}/review`, input);
export const listProfileChanges = () => get<ProfileChangeForReview[]>(`${C}/admin/profile-changes`);
export const reviewProfileChange = (requestId: string, input: { decision: 'approved' | 'rejected'; notes?: string }) =>
  post<unknown>(`${C}/admin/profile-changes/${requestId}/review`, input);
export const listSafetyEvents = (reviewed: 'yes' | 'no' | 'all') => get<SafetyEvent[]>(`${C}/admin/safety-events`, { reviewed });
export const reviewSafetyEvent = (input: { eventType: SafetyEventType; eventRef: string; outcome: SafetyOutcome; notes?: string }) =>
  post<unknown>(`${C}/admin/safety-events/review`, input);

// Patient side
export const myPrescriptions = () => get<Prescription[]>('/patient/prescriptions');
export const myReferrals = () => get<Referral[]>('/patient/referrals');
export const myAssessments = () => get<PatientAssessment[]>('/patient/assessments');
export const myInfoRequests = () => get<InfoRequest[]>('/patient/info-requests');
export const answerInfoRequest = (requestId: string, answer: string) => post<InfoRequest>(`/patient/info-requests/${requestId}/answer`, { answer });
export const myClinicians = () => get<MyClinician[]>('/patient/clinicians');
