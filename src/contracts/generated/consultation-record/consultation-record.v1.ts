/* Generated from isanomed-contracts by scripts/generate.mjs. Do not edit; change the schema and run `npm run generate`. */
/**
 * draft -> awaiting_results (optional, while results are awaited) -> signed. Signed is final (EMR-7).
 *
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "ConsultationStatus".
 */
export type ConsultationStatus = "draft" | "awaiting_results" | "signed";
/**
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "StepKey".
 */
export type StepKey =
  | "chief_complaints"
  | "vital_signs"
  | "physical_exams"
  | "history"
  | "probable_diagnosis"
  | "lab_investigations"
  | "radiology_exams"
  | "final_diagnosis"
  | "plan"
  | "review_and_sign";
/**
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "ExamSystem".
 */
export type ExamSystem =
  | "general"
  | "head_and_neck"
  | "eyes"
  | "ears_nose_throat"
  | "cardiovascular"
  | "respiratory"
  | "abdomen"
  | "genitourinary"
  | "musculoskeletal"
  | "neurological"
  | "skin"
  | "mental_state"
  | "other";
/**
 * sexual is private: left out of every response unless includeSexualHistory=true, and opening it is audited.
 *
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "HistoryType".
 */
export type HistoryType = "allergy" | "medical" | "surgical" | "sexual" | "medication" | "other";
/**
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "HistoryStatus".
 */
export type HistoryStatus = "active" | "resolved" | "entered_in_error";
/**
 * Step 4 answer needed to sign: none_known, or recorded (at least one active allergy item).
 *
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "AllergyStatus".
 */
export type AllergyStatus = "none_known" | "recorded";
/**
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "InvestigationType".
 */
export type InvestigationType = "lab" | "radiology";
/**
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "LinkKind".
 */
export type LinkKind = "prescription" | "referral" | "lab_order";

/**
 * EMR-1..7 of the physician demo changes (28 December 2026): the doctor's patient list, one patient file with every consultation, care and treatment newest first, and the 10-step consultation form with autosaved drafts, awaiting results, signing with the licence number, locking and dated additions (backend /api/v1/emr). Every response is wrapped in the common SuccessEnvelope; the defs here describe its data. See README.md in this folder.
 */
export interface IsanoMedPatientFileAndConsultationRecordVersion1 {
  [k: string]: unknown | undefined;
}
/**
 * One of the 10 steps, in order (EMR-4). complete is present on a consultation, not on GET /emr/form.
 *
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "ConsultationStep".
 */
export interface ConsultationStep {
  step: number;
  key: StepKey;
  title: string;
  requiredToSign: boolean;
  note: string;
  complete?: boolean;
}
/**
 * GET /emr/form
 *
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "FormReference".
 */
export interface FormReference {
  steps: ConsultationStep[];
  examSystems: ExamSystem[];
  historyTypes: HistoryType[];
  investigationTypes: InvestigationType[];
}
/**
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "ChiefComplaint".
 */
export interface ChiefComplaint {
  complaint: string;
  duration?: string | null;
}
/**
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "ExamFinding".
 */
export interface ExamFinding {
  system: ExamSystem;
  finding: string;
}
/**
 * Step 2. Every field optional; the ranges are plausibility limits for typing errors, not clinical thresholds. notTakenReason when they could not be taken (e.g. by video).
 *
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "VitalsInput".
 */
export interface VitalsInput {
  temperatureC?: number | null;
  systolicMmhg?: number | null;
  diastolicMmhg?: number | null;
  pulsePerMin?: number | null;
  respiratoryRatePerMin?: number | null;
  oxygenSaturationPct?: number | null;
  weightKg?: number | null;
  heightCm?: number | null;
  notTakenReason?: string | null;
}
/**
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "Vitals".
 */
export interface Vitals {
  temperatureC: number | null;
  systolicMmhg: number | null;
  diastolicMmhg: number | null;
  pulsePerMin: number | null;
  respiratoryRatePerMin: number | null;
  oxygenSaturationPct: number | null;
  weightKg: number | null;
  heightCm: number | null;
  notTakenReason: string | null;
  measuredAt?: string | null;
}
/**
 * Doctor-recorded history, per patient, carried to the next visit to confirm or update (EMR-5).
 *
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "HistoryItem".
 */
export interface HistoryItem {
  itemId: string;
  type: HistoryType;
  detail: string;
  status: HistoryStatus;
  lastConfirmedAt: string | null;
  confirmedInThisConsultation?: boolean;
  sourceConsultationId?: string | null;
  createdAt?: string | null;
}
/**
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "Investigation".
 */
export interface Investigation {
  investigationId: string;
  type: InvestigationType;
  name: string;
  /**
   * A calendar date in Rwanda (Africa/Kigali), YYYY-MM-DD.
   */
  requestedOn: string;
  result: string | null;
  resultOn: string | null;
  fileId: string | null;
  labOrderId: string | null;
}
/**
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "PlanLink".
 */
export interface PlanLink {
  kind: LinkKind;
  refId: string;
}
/**
 * The content steps 1-9. For a signed consultation this is the signed snapshot, so the original stays exactly as signed.
 *
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "ConsultationForm".
 */
export interface ConsultationForm {
  consultationId: string;
  appointmentId: string;
  patientUserId: string;
  doctorId: string;
  chiefComplaints: ChiefComplaint[];
  vitals: Vitals | null;
  examFindings: ExamFinding[];
  examNotDoneReason: string | null;
  history: {
    allergyStatus: AllergyStatus | null;
    items: HistoryItem[];
    sexualHistoryHidden?: number;
  };
  probableDiagnoses: string[];
  investigations: Investigation[];
  finalDiagnoses: string[];
  plan: {
    treatment: string | null;
    advice: string | null;
    followUpDate: string | null;
    links: PlanLink[];
  };
}
/**
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "SigningProblem".
 */
export interface SigningProblem {
  step: number;
  field: string;
  message: string;
}
/**
 * legacy = notes written with the earlier notes-only screen, locked by migration 0035 without a seal.
 *
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "Signature".
 */
export interface Signature {
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  signedAt: string;
  signedBy: string;
  name: string;
  licenceNumber: string;
  contentHash: string | null;
  integrity: "intact" | "tampered" | "unsigned" | "legacy";
}
/**
 * A dated addition after signing (EMR-7). Never changed or removed.
 *
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "Addition".
 */
export interface Addition {
  additionId: string;
  text: string;
  fileId: string | null;
  authorUserId?: string | null;
  authorName: string;
  authorLicenceNumber: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  addedAt: string;
  file?: {} | null;
}
/**
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "PreviousConsultation".
 */
export interface PreviousConsultation {
  consultationId: string;
  date: string | null;
  doctorName: string | null;
  signedAt: string | null;
  chiefComplaints: string[];
  finalDiagnoses: string[];
  plan: {
    treatment: string | null;
    advice: string | null;
    followUpDate: string | null;
  };
  legacyNotes: string | null;
}
/**
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "EarlierRecord".
 */
export interface EarlierRecord {
  source: "patient_allergies" | "patient_medical_history" | "patient_medications";
  recordId: string;
  type: HistoryType;
  detail: string;
  recordedBy: string;
  verified: boolean;
  recordedAt: string | null;
}
/**
 * GET /emr/consultations/:consultationId. A draft is shown only to its doctor; the patient sees signed consultations only.
 *
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "ConsultationRecord".
 */
export interface ConsultationRecord {
  consultationId: string;
  patientUserId: string;
  appointment: {
    appointmentId: string;
    /**
     * A calendar date in Rwanda (Africa/Kigali), YYYY-MM-DD.
     */
    date: string;
    time: string;
    type: string;
    status: string;
  } | null;
  doctor: {
    doctorId: string;
    userId: string | null;
    name: string | null;
    specialty: string | null;
  };
  status: ConsultationStatus;
  currentStep: number;
  version: number;
  draftSavedAt?: string | null;
  awaitingResultsSince?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  steps: ConsultationStep[];
  signingProblems: SigningProblem[];
  pendingInvestigations: number;
  form: ConsultationForm;
  /**
   * Live status of the linked prescriptions, referrals and lab orders (with released lab results).
   */
  orders: {
    prescriptions: {}[];
    referrals: {}[];
    labOrders: {}[];
  };
  signature: Signature | null;
  additions: Addition[];
  legacyNotes: {
    finalNotes: string | null;
    interimNotes: string | null;
  } | null;
  previousConsultations: PreviousConsultation[];
  carriedForward: {
    previousAllergyStatus: {
      allergyStatus: AllergyStatus;
      recordedAt: string | null;
      consultationId: string;
    } | null;
    earlierRecords: EarlierRecord[];
  } | null;
  access: {
    canWrite: boolean;
    canAddAddition: boolean;
  };
}
/**
 * POST /emr/consultations. The appointment must be the caller's and scheduled, confirmed, in progress or completed.
 *
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "StartConsultationRequest".
 */
export interface StartConsultationRequest {
  appointmentId: string;
}
/**
 * 201 when created, 200 when the visit already had one.
 *
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "StartConsultationResult".
 */
export interface StartConsultationResult {
  created: boolean;
  consultation: ConsultationRecord;
}
/**
 * PATCH /emr/consultations/:consultationId (autosave, EMR-6). Send only the sections that changed; a list replaces the saved list. version = the version last read: a different one gives 409.
 *
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "SaveDraftRequest".
 */
export interface SaveDraftRequest {
  version?: number;
  currentStep?: number;
  /**
   * @maxItems 20
   */
  chiefComplaints?:
    | []
    | [ChiefComplaint]
    | [ChiefComplaint, ChiefComplaint]
    | [ChiefComplaint, ChiefComplaint, ChiefComplaint]
    | [ChiefComplaint, ChiefComplaint, ChiefComplaint, ChiefComplaint]
    | [ChiefComplaint, ChiefComplaint, ChiefComplaint, ChiefComplaint, ChiefComplaint]
    | [ChiefComplaint, ChiefComplaint, ChiefComplaint, ChiefComplaint, ChiefComplaint, ChiefComplaint]
    | [ChiefComplaint, ChiefComplaint, ChiefComplaint, ChiefComplaint, ChiefComplaint, ChiefComplaint, ChiefComplaint]
    | [
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint
      ]
    | [
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint
      ]
    | [
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint
      ]
    | [
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint
      ]
    | [
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint
      ]
    | [
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint
      ]
    | [
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint
      ]
    | [
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint
      ]
    | [
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint
      ]
    | [
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint
      ]
    | [
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint
      ]
    | [
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint
      ]
    | [
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint,
        ChiefComplaint
      ];
  vitals?: VitalsInput;
  /**
   * @maxItems 30
   */
  examFindings?: ExamFinding[];
  examNotDoneReason?: string | null;
  allergyStatus?: AllergyStatus | null;
  /**
   * @maxItems 20
   */
  probableDiagnoses?:
    | []
    | [string]
    | [string, string]
    | [string, string, string]
    | [string, string, string, string]
    | [string, string, string, string, string]
    | [string, string, string, string, string, string]
    | [string, string, string, string, string, string, string]
    | [string, string, string, string, string, string, string, string]
    | [string, string, string, string, string, string, string, string, string]
    | [string, string, string, string, string, string, string, string, string, string]
    | [string, string, string, string, string, string, string, string, string, string, string]
    | [string, string, string, string, string, string, string, string, string, string, string, string]
    | [string, string, string, string, string, string, string, string, string, string, string, string, string]
    | [string, string, string, string, string, string, string, string, string, string, string, string, string, string]
    | [
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string
      ]
    | [
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string
      ]
    | [
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string
      ]
    | [
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string
      ]
    | [
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string
      ]
    | [
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string
      ];
  /**
   * @maxItems 20
   */
  finalDiagnoses?:
    | []
    | [string]
    | [string, string]
    | [string, string, string]
    | [string, string, string, string]
    | [string, string, string, string, string]
    | [string, string, string, string, string, string]
    | [string, string, string, string, string, string, string]
    | [string, string, string, string, string, string, string, string]
    | [string, string, string, string, string, string, string, string, string]
    | [string, string, string, string, string, string, string, string, string, string]
    | [string, string, string, string, string, string, string, string, string, string, string]
    | [string, string, string, string, string, string, string, string, string, string, string, string]
    | [string, string, string, string, string, string, string, string, string, string, string, string, string]
    | [string, string, string, string, string, string, string, string, string, string, string, string, string, string]
    | [
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string
      ]
    | [
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string
      ]
    | [
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string
      ]
    | [
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string
      ]
    | [
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string
      ]
    | [
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string
      ];
  plan?: {
    treatment?: string | null;
    advice?: string | null;
    followUpDate?: string | null;
  };
}
/**
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "DraftSaved".
 */
export interface DraftSaved {
  consultationId: string;
  version: number;
  status: ConsultationStatus;
  savedAt: string | null;
}
/**
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "VitalsSaved".
 */
export interface VitalsSaved {
  consultationId: string;
  vitals: Vitals | null;
}
/**
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "AwaitingResultsRequest".
 */
export interface AwaitingResultsRequest {
  awaiting: boolean;
}
/**
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "AwaitingResultsResult".
 */
export interface AwaitingResultsResult {
  consultationId: string;
  status: ConsultationStatus;
  awaitingResultsSince: string | null;
}
/**
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "AddHistoryItemRequest".
 */
export interface AddHistoryItemRequest {
  type: HistoryType;
  detail: string;
}
/**
 * detail is needed for update.
 *
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "ChangeHistoryItemRequest".
 */
export interface ChangeHistoryItemRequest {
  action: "confirm" | "update" | "resolve" | "entered_in_error" | "reactivate";
  detail?: string;
}
/**
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "ConfirmAllHistoryRequest".
 */
export interface ConfirmAllHistoryRequest {
  includeSexualHistory?: boolean;
}
/**
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "ConfirmAllHistoryResult".
 */
export interface ConfirmAllHistoryResult {
  consultationId: string;
  confirmed: number;
}
/**
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "ImportEarlierRecordRequest".
 */
export interface ImportEarlierRecordRequest {
  source: "patient_allergies" | "patient_medical_history" | "patient_medications";
  recordId: string;
  detail?: string;
}
/**
 * labOrderId: a lab order the caller wrote for this patient (POST /clinical/lab-orders).
 *
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "AddInvestigationRequest".
 */
export interface AddInvestigationRequest {
  type: InvestigationType;
  name: string;
  /**
   * A calendar date in Rwanda (Africa/Kigali), YYYY-MM-DD.
   */
  requestedOn?: string;
  result?: string | null;
  resultOn?: string | null;
  labOrderId?: string;
}
/**
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "UpdateInvestigationRequest".
 */
export interface UpdateInvestigationRequest {
  name?: string;
  /**
   * A calendar date in Rwanda (Africa/Kigali), YYYY-MM-DD.
   */
  requestedOn?: string;
  result?: string | null;
  resultOn?: string | null;
}
/**
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "LinkOrderRequest".
 */
export interface LinkOrderRequest {
  kind: LinkKind;
  refId: string;
}
/**
 * POST /emr/consultations/:id/sign. 400 lists the missing steps; 401 wrong password; 409 changed meanwhile or already signed.
 *
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "SignConsultationRequest".
 */
export interface SignConsultationRequest {
  password: string;
  version?: number;
}
/**
 * JSON, or multipart with the same field and an optional file in "file".
 *
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "AddAdditionRequest".
 */
export interface AddAdditionRequest {
  text: string;
}
/**
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "PatientListItem".
 */
export interface PatientListItem {
  patientUserId: string;
  name: string | null;
  dateOfBirth: string | null;
  age: number | null;
  sex: string | null;
  lastVisit: string | null;
  nextAppointment: {} | null;
  openConsultations: number;
}
/**
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "ConsultationSummary".
 */
export interface ConsultationSummary {
  consultationId: string;
  appointmentId: string;
  date?: string | null;
  time?: string | null;
  visitType?: string | null;
  doctorName?: string | null;
  specialty?: string | null;
  status: ConsultationStatus;
  isMine?: boolean;
  readable: boolean;
  chiefComplaints: string[] | null;
  finalDiagnoses: string[] | null;
  signedAt: string | null;
  additions: number;
  createdAt?: string | null;
}
/**
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "TimelineEntry".
 */
export interface TimelineEntry {
  kind: "consultation" | "prescription" | "referral" | "lab_order" | "care_plan" | "consultation_addition";
  id: string;
  at: string | null;
  title: string;
  status: string | null;
  consultationId: string | null;
}
/**
 * A reading the patient entered (or a device sent).
 *
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "ReportedMeasurement".
 */
export interface ReportedMeasurement {
  measurementId: string;
  type: string;
  value: number | null;
  value2: number | null;
  unit: string | null;
  flag: string | null;
  source: string | null;
  measuredAt: string | null;
}
/**
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "ReportedSymptomCheckin".
 */
export interface ReportedSymptomCheckin {
  checkinId: string;
  symptoms: string[];
  severity: number | null;
  trend: string | null;
  createdAt: string | null;
}
/**
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "ReportedIsanoSession".
 */
export interface ReportedIsanoSession {
  sessionId: string;
  status: string | null;
  redFlag: boolean | null;
  startedAt: string | null;
  endedAt: string | null;
}
/**
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "ReportedScreeningVisit".
 */
export interface ReportedScreeningVisit {
  visitId: string;
  status: string | null;
  outcome: string | null;
  createdAt: string | null;
}
/**
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "ReportedWellbeingCheckin".
 */
export interface ReportedWellbeingCheckin {
  checkinId: string;
  contentRef: string | null;
  wantsContact: boolean | null;
  /**
   * How many crisis flags the check-in raised (the flags themselves are not sent).
   */
  crisisFlags: number;
  createdAt: string | null;
}
/**
 * "Reported by the patient": latest readings, symptom check-ins, Isano sessions, screening visits, wellbeing check-ins. Kept apart from the doctor's record. camelCase, dates as ISO 8601.
 *
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "PatientReported".
 */
export interface PatientReported {
  label: "Reported by the patient";
  measurements: ReportedMeasurement[];
  symptomCheckins: ReportedSymptomCheckin[];
  isanoSessions: ReportedIsanoSession[];
  screeningVisits: ReportedScreeningVisit[];
  wellbeingCheckins: ReportedWellbeingCheckin[];
}
/**
 * GET /emr/patients/:patientUserId/file and GET /emr/me/file (EMR-2): one file, newest first.
 *
 * This interface was referenced by `IsanoMedPatientFileAndConsultationRecordVersion1`'s JSON-Schema
 * via the `definition` "PatientFile".
 */
export interface PatientFile {
  /**
   * Fields narrowed to what the reader may see (permission engine identityFieldsFor): name, dateOfBirth, age, sex, idDocument {type,last4}, phone, email, address.
   */
  identification: {
    patientUserId: string;
    medicalRecordNumber?: string | null;
    [k: string]: unknown | undefined;
  };
  access: {
    relations: string[];
    canWrite: boolean;
    canWriteVitals: boolean;
    patientView: boolean;
  };
  consultations: ConsultationSummary[];
  timeline: TimelineEntry[];
  history: {
    allergyStatus: AllergyStatus | null;
    allergyStatusRecordedAt?: string | null;
    items: HistoryItem[];
    sexualHistoryHidden: number;
  };
  patientReported: PatientReported | null;
}
