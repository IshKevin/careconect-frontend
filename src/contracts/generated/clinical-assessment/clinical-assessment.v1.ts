/* Generated from isanomed-contracts by scripts/generate.mjs. Do not edit; change the schema and run `npm run generate`. */
/**
 * This interface was referenced by `IsanoMedClinicalCasesAndAssessmentsVersion1`'s JSON-Schema
 * via the `definition` "Urgency".
 */
export type Urgency = "routine" | "soon" | "urgent";
/**
 * This interface was referenced by `IsanoMedClinicalCasesAndAssessmentsVersion1`'s JSON-Schema
 * via the `definition` "CaseStatus".
 */
export type CaseStatus = "new" | "assigned" | "awaiting_info" | "closed";
/**
 * intake: a submitted patient intake. referral: a referral a doctor accepted. clinician: opened by a doctor.
 *
 * This interface was referenced by `IsanoMedClinicalCasesAndAssessmentsVersion1`'s JSON-Schema
 * via the `definition` "CaseSource".
 */
export type CaseSource = "intake" | "referral" | "clinician";
/**
 * This interface was referenced by `IsanoMedClinicalCasesAndAssessmentsVersion1`'s JSON-Schema
 * via the `definition` "AgeBand".
 */
export type AgeBand = "0-4" | "5-17" | "18-39" | "40-64" | "65+" | "unknown";

/**
 * Clinical cases as clinicians see them (queue, details, claim, assign, release, escalate, urgency, close, dashboard) and assessments (record, amend, list, patient view). Routes in src/routes/clinical.router.ts, services clinical-case and clinical-orders. Every response is wrapped in the common SuccessEnvelope; the defs here describe its data. See README.md in this folder.
 */
export interface IsanoMedClinicalCasesAndAssessmentsVersion1 {
  [k: string]: unknown | undefined;
}
/**
 * This interface was referenced by `IsanoMedClinicalCasesAndAssessmentsVersion1`'s JSON-Schema
 * via the `definition` "PersonRef".
 */
export interface PersonRef {
  userId: string;
  /**
   * First and last name; null when the user has no profile.
   */
  name: string | null;
}
/**
 * This interface was referenced by `IsanoMedClinicalCasesAndAssessmentsVersion1`'s JSON-Schema
 * via the `definition` "Diagnosis".
 */
export interface Diagnosis {
  label: string;
  /**
   * A coding-system code such as ICD-10, when the doctor gave one.
   */
  code: string | null;
  certainty: "provisional" | "confirmed";
}
/**
 * This interface was referenced by `IsanoMedClinicalCasesAndAssessmentsVersion1`'s JSON-Schema
 * via the `definition` "DiagnosisInput".
 */
export interface DiagnosisInput {
  label: string;
  code?: string | null;
  certainty: "provisional" | "confirmed";
}
/**
 * Query string of GET /clinical/cases. 'mine' (default): cases the caller holds. 'unassigned': the shared queue (verified doctors only), shown without patient names. 'all': every case (admins only).
 *
 * This interface was referenced by `IsanoMedClinicalCasesAndAssessmentsVersion1`'s JSON-Schema
 * via the `definition` "ListCasesQuery".
 */
export interface ListCasesQuery {
  scope?: "mine" | "unassigned" | "all";
  includeClosed?: "true" | "false";
}
/**
 * POST /clinical/cases. A verified doctor opens a case for a patient they already care for; it is assigned to them.
 *
 * This interface was referenced by `IsanoMedClinicalCasesAndAssessmentsVersion1`'s JSON-Schema
 * via the `definition` "CreateCaseRequest".
 */
export interface CreateCaseRequest {
  patientUserId: string;
  title: string;
  urgency?: Urgency;
}
/**
 * POST /clinical/cases/:caseId/assign (admins). expectedAssignedTo is the holder the admin saw (null for none); if it changed, the call fails with CONFLICT.
 *
 * This interface was referenced by `IsanoMedClinicalCasesAndAssessmentsVersion1`'s JSON-Schema
 * via the `definition` "AssignCaseRequest".
 */
export interface AssignCaseRequest {
  toUserId: string;
  reason: string;
  expectedAssignedTo: string | null;
}
/**
 * POST /clinical/cases/:caseId/release. The holder (or an admin) hands the case back to the queue.
 *
 * This interface was referenced by `IsanoMedClinicalCasesAndAssessmentsVersion1`'s JSON-Schema
 * via the `definition` "ReleaseCaseRequest".
 */
export interface ReleaseCaseRequest {
  reason: string;
}
/**
 * POST /clinical/cases/:caseId/escalate. Passes the case to another verified doctor.
 *
 * This interface was referenced by `IsanoMedClinicalCasesAndAssessmentsVersion1`'s JSON-Schema
 * via the `definition` "EscalateCaseRequest".
 */
export interface EscalateCaseRequest {
  toUserId: string;
  reason: string;
}
/**
 * POST /clinical/cases/:caseId/urgency.
 *
 * This interface was referenced by `IsanoMedClinicalCasesAndAssessmentsVersion1`'s JSON-Schema
 * via the `definition` "SetUrgencyRequest".
 */
export interface SetUrgencyRequest {
  urgency: Urgency;
  reason: string;
}
/**
 * POST /clinical/cases/:caseId/close. Fails with CONFLICT while the case has open tasks.
 *
 * This interface was referenced by `IsanoMedClinicalCasesAndAssessmentsVersion1`'s JSON-Schema
 * via the `definition` "CloseCaseRequest".
 */
export interface CloseCaseRequest {
  note: string;
}
/**
 * One row of GET /clinical/cases. In the 'unassigned' scope patient.name and patientUserId are null.
 *
 * This interface was referenced by `IsanoMedClinicalCasesAndAssessmentsVersion1`'s JSON-Schema
 * via the `definition` "CaseListItem".
 */
export interface CaseListItem {
  caseId: string;
  title: string;
  source: CaseSource;
  urgency: Urgency;
  status: CaseStatus;
  patient: {
    /**
     * Null in the unassigned queue; an empty string when the patient has no profile.
     */
    name: string | null;
    ageBand: AgeBand;
    /**
     * The profile's gender (male, female, other), or null.
     */
    sex: string | null;
  };
  patientUserId: string | null;
  assignedTo: PersonRef | null;
  escalated: boolean;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  updatedAt: string;
}
/**
 * One entry of a case's history. type is e.g. opened, claimed, assigned, released, escalated, urgency_changed, awaiting_info, info_received, closed. data holds the event's details (from/to user ids or urgency levels, reason, note, source).
 *
 * This interface was referenced by `IsanoMedClinicalCasesAndAssessmentsVersion1`'s JSON-Schema
 * via the `definition` "CaseEvent".
 */
export interface CaseEvent {
  type: string;
  /**
   * The actor's name, 'System' for automatic events, 'Patient' when the patient acted, or null when the actor has no profile.
   */
  actor: string | null;
  data: {};
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
}
/**
 * A follow-up task on the case, as stored.
 *
 * This interface was referenced by `IsanoMedClinicalCasesAndAssessmentsVersion1`'s JSON-Schema
 * via the `definition` "ClinicalTaskRow".
 */
export interface ClinicalTaskRow {
  taskId: string;
  patientUserId: string | null;
  caseId: string | null;
  kind: "review" | "call_patient" | "request_info" | "measurement" | "other";
  title: string;
  details: string | null;
  ownerUserId: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  dueAt: string;
  status: "open" | "done" | "cancelled";
  patientQuestion: string | null;
  patientResponse: string | null;
  respondedAt: string | null;
  createdBy: string;
  completedBy: string | null;
  completedAt: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  updatedAt: string;
}
/**
 * GET /clinical/cases/:caseId and the result of create, claim, assign, escalate, urgency and close. Only for callers who may read the patient's record.
 *
 * This interface was referenced by `IsanoMedClinicalCasesAndAssessmentsVersion1`'s JSON-Schema
 * via the `definition` "CaseDetail".
 */
export interface CaseDetail {
  caseId: string;
  patientUserId: string;
  patient: {
    /**
     * Empty when the patient has no profile.
     */
    name: string;
    dateOfBirth: string | null;
    ageBand: AgeBand;
    sex: string | null;
  };
  title: string;
  source: CaseSource;
  /**
   * Set for intake cases: open the intake (answers and AI summary) with it.
   */
  intakeId: string | null;
  /**
   * Set for referral cases.
   */
  referralId: string | null;
  urgency: Urgency;
  status: CaseStatus;
  assignedTo: PersonRef | null;
  assignedAt: string | null;
  /**
   * The latest escalation, or null if the case was never escalated.
   */
  escalation: {
    from: {
      userId: string | null;
      name: string | null;
    };
    /**
     * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
     */
    at: string;
    reason: string | null;
  } | null;
  closeNote: string | null;
  closedAt: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  events: CaseEvent[];
  tasks: ClinicalTaskRow[];
  assessments: Assessment[];
  /**
   * Prescriptions written on this case, drafts of every prescriber included.
   */
  prescriptions: {
    prescriptionId: string;
    status: "draft" | "signed" | "cancelled";
    items: PrescriptionItem[];
    signedAt: string | null;
    /**
     * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
     */
    createdAt: string;
  }[];
  referrals: {
    referralId: string;
    /**
     * sent -> accepted | declined; sent -> cancelled; accepted -> completed | cancelled.
     */
    status: "sent" | "accepted" | "declined" | "completed" | "cancelled";
    toSpecialty: string | null;
    urgency: Urgency;
    /**
     * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
     */
    createdAt: string;
  }[];
  youHoldIt: boolean;
}
/**
 * An assessment record as stored, returned by create and amend and inside CaseDetail. Records are never changed; an amendment is a new record with supersedes and amendmentReason set.
 *
 * This interface was referenced by `IsanoMedClinicalCasesAndAssessmentsVersion1`'s JSON-Schema
 * via the `definition` "Assessment".
 */
export interface Assessment {
  assessmentId: string;
  patientUserId: string;
  caseId: string | null;
  authorUserId: string;
  findings: string;
  diagnoses: Diagnosis[];
  plan: string | null;
  supersedes: string | null;
  amendmentReason: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
}
/**
 * One stored medicine line: the prescriber's input plus the name, form, strength and route copied from the medicines list at writing time.
 */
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
/**
 * POST /clinical/cases/:caseId/release.
 *
 * This interface was referenced by `IsanoMedClinicalCasesAndAssessmentsVersion1`'s JSON-Schema
 * via the `definition` "ReleasedCase".
 */
export interface ReleasedCase {
  caseId: string;
  status: "new";
}
/**
 * This interface was referenced by `IsanoMedClinicalCasesAndAssessmentsVersion1`'s JSON-Schema
 * via the `definition` "ProfessionalStatus".
 */
export interface ProfessionalStatus {
  profession: "doctor" | "nurse" | null;
  verified: boolean;
  /**
   * Why the caller is not verified, in words they can act on; null when verified.
   */
  reason: string | null;
  licence: {
    number: string;
    issuer: string;
    expiresOn: string | null;
    status: "pending" | "verified" | "rejected" | "revoked";
  } | null;
}
/**
 * GET /clinical/dashboard. Counts over the same records the lists show.
 *
 * This interface was referenced by `IsanoMedClinicalCasesAndAssessmentsVersion1`'s JSON-Schema
 * via the `definition` "ClinicalDashboard".
 */
export interface ClinicalDashboard {
  professional: ProfessionalStatus;
  cases: {
    mine: number;
    urgent: number;
    soon: number;
    routine: number;
    awaitingInfo: number;
    /**
     * Null for nurses.
     */
    unassignedQueue: number | null;
  };
  tasks: {
    open: number;
    overdue: number;
  };
  unreadMessages: number;
  draftPrescriptions: number;
  /**
   * Referrals sent to the caller by name and still waiting.
   */
  incomingReferrals: number;
}
/**
 * POST /clinical/patients/:patientUserId/assessments. Verified doctors with access to the patient only.
 *
 * This interface was referenced by `IsanoMedClinicalCasesAndAssessmentsVersion1`'s JSON-Schema
 * via the `definition` "CreateAssessmentRequest".
 */
export interface CreateAssessmentRequest {
  /**
   * An open case about the same patient.
   */
  caseId?: string;
  findings: string;
  /**
   * @maxItems 20
   */
  diagnoses:
    | []
    | [DiagnosisInput]
    | [DiagnosisInput, DiagnosisInput]
    | [DiagnosisInput, DiagnosisInput, DiagnosisInput]
    | [DiagnosisInput, DiagnosisInput, DiagnosisInput, DiagnosisInput]
    | [DiagnosisInput, DiagnosisInput, DiagnosisInput, DiagnosisInput, DiagnosisInput]
    | [DiagnosisInput, DiagnosisInput, DiagnosisInput, DiagnosisInput, DiagnosisInput, DiagnosisInput]
    | [DiagnosisInput, DiagnosisInput, DiagnosisInput, DiagnosisInput, DiagnosisInput, DiagnosisInput, DiagnosisInput]
    | [
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput
      ]
    | [
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput
      ]
    | [
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput
      ]
    | [
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput
      ]
    | [
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput
      ]
    | [
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput
      ]
    | [
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput
      ]
    | [
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput
      ]
    | [
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput
      ]
    | [
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput
      ]
    | [
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput
      ]
    | [
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput
      ]
    | [
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput
      ];
  plan?: string;
}
/**
 * POST /clinical/assessments/:assessmentId/amend. Writes a new record that supersedes the given one; the original is kept unchanged.
 *
 * This interface was referenced by `IsanoMedClinicalCasesAndAssessmentsVersion1`'s JSON-Schema
 * via the `definition` "AmendAssessmentRequest".
 */
export interface AmendAssessmentRequest {
  findings: string;
  /**
   * @maxItems 20
   */
  diagnoses:
    | []
    | [DiagnosisInput]
    | [DiagnosisInput, DiagnosisInput]
    | [DiagnosisInput, DiagnosisInput, DiagnosisInput]
    | [DiagnosisInput, DiagnosisInput, DiagnosisInput, DiagnosisInput]
    | [DiagnosisInput, DiagnosisInput, DiagnosisInput, DiagnosisInput, DiagnosisInput]
    | [DiagnosisInput, DiagnosisInput, DiagnosisInput, DiagnosisInput, DiagnosisInput, DiagnosisInput]
    | [DiagnosisInput, DiagnosisInput, DiagnosisInput, DiagnosisInput, DiagnosisInput, DiagnosisInput, DiagnosisInput]
    | [
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput
      ]
    | [
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput
      ]
    | [
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput
      ]
    | [
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput
      ]
    | [
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput
      ]
    | [
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput
      ]
    | [
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput
      ]
    | [
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput
      ]
    | [
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput
      ]
    | [
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput
      ]
    | [
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput
      ]
    | [
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput
      ]
    | [
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput,
        DiagnosisInput
      ];
  plan?: string;
  reason: string;
}
/**
 * One row of GET /clinical/patients/:patientUserId/assessments: every version, newest first, with the author's name and whether it is the current version.
 *
 * This interface was referenced by `IsanoMedClinicalCasesAndAssessmentsVersion1`'s JSON-Schema
 * via the `definition` "AssessmentListItem".
 */
export interface AssessmentListItem {
  assessmentId: string;
  patientUserId: string;
  caseId: string | null;
  authorUserId: string;
  findings: string;
  diagnoses: Diagnosis[];
  plan: string | null;
  supersedes: string | null;
  amendmentReason: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  authorName: string | null;
  /**
   * False once a later amendment supersedes this version.
   */
  current: boolean;
}
/**
 * One row of GET /patient/assessments: only current versions, without findings or the amendment reason.
 *
 * This interface was referenced by `IsanoMedClinicalCasesAndAssessmentsVersion1`'s JSON-Schema
 * via the `definition` "PatientAssessment".
 */
export interface PatientAssessment {
  assessmentId: string;
  /**
   * The author's name.
   */
  doctor: string | null;
  diagnoses: Diagnosis[];
  plan: string | null;
  /**
   * True when this version replaced an earlier one.
   */
  amended: boolean;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
}
