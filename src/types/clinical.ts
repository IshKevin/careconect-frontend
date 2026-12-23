// Section 8: clinical workspace. Shapes match careconect-bn src/routes/clinical.router.ts and the
// services it calls (professional, clinical-case, clinical-orders, messaging, safety-review).

export type Profession = 'doctor' | 'nurse';
export type Urgency = 'routine' | 'soon' | 'urgent';
export const URGENCIES: Urgency[] = ['routine', 'soon', 'urgent'];

export type CredentialKind = 'medical_licence' | 'nursing_licence' | 'pharmacy_licence' | 'laboratory_licence' | 'qualification' | 'identity';
export const CREDENTIAL_LABEL: Record<CredentialKind, string> = {
  medical_licence: 'Medical licence',
  nursing_licence: 'Nursing licence',
  pharmacy_licence: 'Pharmacy licence',
  laboratory_licence: 'Laboratory licence',
  qualification: 'Qualification',
  identity: 'Identity document',
};
export type CredentialStatus = 'pending' | 'verified' | 'rejected' | 'revoked';

export interface Credential {
  credentialId: string;
  userId: string;
  kind: CredentialKind;
  issuer: string;
  number: string;
  issuedOn: string | null;
  expiresOn: string | null;
  details: string | null;
  status: CredentialStatus;
  submittedAt: string;
  reviewedBy: string | null;
  reviewedAt: string | null;
  reviewNotes: string | null;
}

export interface CredentialInput {
  kind: CredentialKind;
  issuer: string;
  number: string;
  issuedOn?: string;
  expiresOn?: string;
  details?: string;
}

export interface ProfileChange {
  requestId: string;
  userId: string;
  changes: Record<string, string | null>;
  status: 'pending' | 'approved' | 'rejected' | 'withdrawn';
  reviewedBy: string | null;
  reviewedAt: string | null;
  reviewNotes: string | null;
  createdAt: string;
}

export interface ProfessionalStatus {
  profession: Profession | null;
  verified: boolean;
  reason: string | null;
  licence: { number: string; issuer: string; expiresOn: string | null; status: string } | null;
}

export interface ProfessionalProfile extends ProfessionalStatus {
  doctor: { doctorId: string; specialty: string; licenceNumber: string; facilityId: string | null; isActive: boolean } | null;
  credentials: Credential[];
  pendingChange: ProfileChange | null;
}

export interface Clinician {
  userId: string;
  profession: Profession;
  name: string;
  specialty: string | null;
}

export interface ClinicalDashboard {
  professional: ProfessionalStatus;
  cases: { mine: number; urgent: number; soon: number; routine: number; awaitingInfo: number; unassignedQueue: number | null };
  tasks: { open: number; overdue: number };
  unreadMessages: number;
  draftPrescriptions: number;
  incomingReferrals: number;
}

export type CaseStatus = 'new' | 'assigned' | 'awaiting_info' | 'closed';
export type CaseSource = 'intake' | 'referral' | 'clinician';
export type CaseScope = 'mine' | 'unassigned' | 'all';

export interface CaseListItem {
  caseId: string;
  title: string;
  source: CaseSource;
  urgency: Urgency;
  status: CaseStatus;
  /** name is null in the unassigned queue. */
  patient: { name: string | null; ageBand: string | null; sex: string | null };
  patientUserId: string | null;
  assignedTo: { userId: string; name: string | null } | null;
  escalated: boolean;
  createdAt: string;
  updatedAt: string;
}

export type TaskKind = 'review' | 'call_patient' | 'request_info' | 'measurement' | 'other';
export const TASK_KIND_LABEL: Record<TaskKind, string> = {
  review: 'Review',
  call_patient: 'Call the patient',
  request_info: 'Ask the patient a question',
  measurement: 'Take a measurement',
  other: 'Other',
};

export interface ClinicalTask {
  taskId: string;
  patientUserId: string | null;
  caseId: string | null;
  kind: TaskKind;
  title: string;
  details: string | null;
  ownerUserId: string;
  dueAt: string;
  status: 'open' | 'done' | 'cancelled';
  patientQuestion: string | null;
  patientResponse: string | null;
  respondedAt: string | null;
  createdBy: string;
  completedBy: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
  /** Only on task lists (not on tasks inside a case). */
  ownerName?: string | null;
  patientName?: string | null;
  overdue?: boolean;
}

export interface TaskInput {
  patientUserId?: string;
  caseId?: string;
  kind: TaskKind;
  title: string;
  details?: string;
  ownerUserId?: string;
  dueAt: string;
  patientQuestion?: string;
}

export interface Diagnosis {
  label: string;
  code: string | null;
  certainty: 'provisional' | 'confirmed';
}

export interface Assessment {
  assessmentId: string;
  patientUserId: string;
  caseId: string | null;
  authorUserId: string;
  authorName?: string | null;
  findings: string;
  diagnoses: Diagnosis[];
  plan: string | null;
  supersedes: string | null;
  amendmentReason: string | null;
  createdAt: string;
  /** On the clinician list: false when a later amendment replaced it. */
  current?: boolean;
}

export interface AssessmentInput {
  findings: string;
  diagnoses: Diagnosis[];
  plan?: string;
}

export interface Medicine {
  code: string;
  name: string;
  form: string;
  strength: string;
  route: string;
}
export interface MedicineCatalog {
  id: 'medicines';
  version: string;
  status: 'draft' | 'approved' | 'retired';
  medicines: Medicine[];
}

export interface PrescriptionItem {
  medicineCode: string;
  name: string;
  form: string;
  strength: string;
  route: string;
  dose: string;
  frequency: string;
  durationDays: number;
  quantity: string;
  instructions: string | null;
}
export interface PrescriptionItemInput {
  medicineCode: string;
  dose: string;
  frequency: string;
  durationDays: number;
  quantity: string;
  instructions?: string;
}

export type PrescriptionStatus = 'draft' | 'signed' | 'cancelled';
export interface Prescription {
  prescriptionId: string;
  patientUserId: string;
  prescriber: { userId: string; name: string | null };
  caseId: string | null;
  status: PrescriptionStatus;
  items: PrescriptionItem[];
  notes: string | null;
  catalogVersion: string;
  signedAt: string | null;
  validUntil: string | null;
  verificationCode: string | null;
  integrity: 'intact' | 'tampered' | 'unsigned';
  cancelledAt: string | null;
  cancelReason: string | null;
  createdAt: string;
}

export interface PrescriptionVerification {
  verdict: 'valid' | 'tampered' | 'cancelled' | 'already_dispensed' | 'expired';
  prescriptionId: string;
  signedAt: string | null;
  validUntil: string | null;
  prescriber: { name: string | null; licence: string | null; verifiedNow: boolean };
  items: PrescriptionItem[];
}

export type ReferralStatus = 'sent' | 'accepted' | 'declined' | 'completed' | 'cancelled';
export interface Referral {
  referralId: string;
  /** Null on incoming referrals until accepted; absent on the patient's own list. */
  patientUserId?: string | null;
  patientName?: string | null;
  from: { userId: string; name: string | null; facility: string | null };
  to: { userId: string | null; name: string | null; facilityId: string | null; facility: string | null; specialty: string | null };
  caseId: string | null;
  reason: string;
  urgency: Urgency;
  status: ReferralStatus;
  responseNote: string | null;
  respondedBy: { userId: string; name: string | null } | null;
  respondedAt: string | null;
  createdAt: string;
}
export interface ReferralInput {
  caseId?: string;
  toUserId?: string;
  toFacilityId?: string;
  toSpecialty?: string;
  reason: string;
  urgency?: Urgency;
}

export interface CaseEvent {
  type: string;
  actor: string | null;
  data: Record<string, unknown>;
  createdAt: string;
}

export interface CaseDetail {
  caseId: string;
  patientUserId: string;
  patient: { name: string; dateOfBirth: string | null; ageBand: string | null; sex: string | null };
  title: string;
  source: CaseSource;
  intakeId: string | null;
  referralId: string | null;
  urgency: Urgency;
  status: CaseStatus;
  assignedTo: { userId: string; name: string | null } | null;
  assignedAt: string | null;
  escalation: { from: { userId: string | null; name: string | null }; at: string; reason: string | null } | null;
  closeNote: string | null;
  closedAt: string | null;
  createdAt: string;
  events: CaseEvent[];
  tasks: ClinicalTask[];
  assessments: Assessment[];
  prescriptions: Pick<Prescription, 'prescriptionId' | 'status' | 'items' | 'signedAt' | 'createdAt'>[];
  referrals: { referralId: string; status: ReferralStatus; toSpecialty: string | null; urgency: Urgency; createdAt: string }[];
  youHoldIt: boolean;
}

export interface ThreadSummary {
  threadId: string;
  subject: string;
  with: string | null;
  patientUserId: string;
  lastMessageAt: string;
  closed: boolean;
  unread: number;
}
export interface Thread {
  threadId: string;
  subject: string;
  caseId: string | null;
  patient: { userId: string; name: string | null };
  clinician: { userId: string; name: string | null };
  closedAt: string | null;
  messages: { messageId: string; fromMe: boolean; body: string; createdAt: string; readAt: string | null }[];
}

export type SafetyEventType =
  | 'emergency_case'
  | 'ai_summary_rejected'
  | 'ai_summary_edited'
  | 'assessment_amended'
  | 'prescription_cancelled'
  | 'case_escalated'
  | 'referral_declined';
export const SAFETY_EVENT_LABEL: Record<SafetyEventType, string> = {
  emergency_case: 'Emergency alert closed',
  ai_summary_rejected: 'AI summary rejected',
  ai_summary_edited: 'AI summary corrected',
  assessment_amended: 'Assessment amended',
  prescription_cancelled: 'Signed prescription cancelled',
  case_escalated: 'Case escalated',
  referral_declined: 'Referral declined',
};
export type SafetyOutcome = 'no_issue' | 'action_needed' | 'incident_raised';
export const SAFETY_OUTCOME_LABEL: Record<SafetyOutcome, string> = {
  no_issue: 'No issue',
  action_needed: 'Action needed',
  incident_raised: 'Incident raised',
};
export interface SafetyEvent {
  eventType: SafetyEventType;
  eventRef: string;
  patientUserId: string | null;
  at: string;
  summary: string;
  actorUserId: string | null;
  actorName: string | null;
  review: { outcome: SafetyOutcome; notes: string | null; reviewer: string | null; at: string } | null;
}

export interface CredentialForReview extends Credential {
  name: string;
  email: string;
  userType: string;
}
export interface ProfileChangeForReview extends ProfileChange {
  name: string;
  email: string;
  current: { specialty: string | null; facilityId: string | null };
}

// Patient side
export interface PatientAssessment {
  assessmentId: string;
  doctor: string | null;
  diagnoses: Diagnosis[];
  plan: string | null;
  amended: boolean;
  createdAt: string;
}
export interface InfoRequest {
  requestId: string;
  question: string | null;
  askedBy: string | null;
  askedAt: string;
  answer: string | null;
  answeredAt: string | null;
  open: boolean;
}
export interface MyClinician {
  userId: string;
  name: string | null;
  profession: string;
}
