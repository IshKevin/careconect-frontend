/* Generated from isanomed-contracts by scripts/generate.mjs. Do not edit; change the schema and run `npm run generate`. */
/**
 * Where a medicine on the schedule comes from: a signed prescription item, the patient's own (old) medicines list, or an active medicine a doctor recorded in the consultation history ('history': free text, shown as recorded by the doctor, with no dose, frequency or time of its own).
 *
 * This interface was referenced by `IsanoMedMedicinesInDailyUseVersion1`'s JSON-Schema
 * via the `definition` "MedicineSource".
 */
export type MedicineSource = "prescription" | "own" | "history";
/**
 * Stable key of one medicine on the patient's schedule: 'rx:<prescriptionId>:<itemIndex>', 'own:<medicationId>' or 'history:<historyItemId>'.
 *
 * This interface was referenced by `IsanoMedMedicinesInDailyUseVersion1`'s JSON-Schema
 * via the `definition` "MedicineKey".
 */
export type MedicineKey = string;
/**
 * This interface was referenced by `IsanoMedMedicinesInDailyUseVersion1`'s JSON-Schema
 * via the `definition` "DoseStatus".
 */
export type DoseStatus = "taken" | "missed" | "delayed";
/**
 * How the patient describes it.
 *
 * This interface was referenced by `IsanoMedMedicinesInDailyUseVersion1`'s JSON-Schema
 * via the `definition` "SideEffectSeverity".
 */
export type SideEffectSeverity = "mild" | "moderate" | "severe";
/**
 * What the reviewing doctor decided.
 *
 * This interface was referenced by `IsanoMedMedicinesInDailyUseVersion1`'s JSON-Schema
 * via the `definition` "SideEffectOutcome".
 */
export type SideEffectOutcome =
  "no_change" | "advice_given" | "medicine_changed" | "medicine_stopped" | "appointment_needed" | "referred";
/**
 * requested: waiting; in_review: the doctor started a new prescription; approved: the doctor signed it; declined: with a reason; withdrawn: by the patient.
 *
 * This interface was referenced by `IsanoMedMedicinesInDailyUseVersion1`'s JSON-Schema
 * via the `definition` "RefillStatus".
 */
export type RefillStatus = "requested" | "in_review" | "approved" | "declined" | "withdrawn";

/**
 * Medicine schedule and reminders (PD02), dose logging (PD03), side-effect reports (PD04), refill requests (PD05) and medication safety checks (EM16). Backend: careconect-bn src/routes/medicines.router.ts. Every response is wrapped in the common SuccessEnvelope; the defs here describe its data. See README.md in this folder.
 */
export interface IsanoMedMedicinesInDailyUseVersion1 {
  [k: string]: unknown | undefined;
}
/**
 * One row of GET /patient/medicines/schedule. What reminders and dose logs may refer to. Dose, frequency and instructions are the prescriber's own words (or the patient's for their own list); the platform never works out a dose. active is false once the prescription is cancelled or its duration has ended, or the patient stopped their own medicine: the app then turns reminders off. A 'history' row (a medicine the doctor recorded in the consultation history) has the doctor's words as name, prescriberName = the recording doctor, startsOn = the day it was recorded, and null dose, frequency, durationDays and endsOn; it leaves the schedule once the doctor marks it resolved or entered in error. Old own-list rows the doctor brought into the history are listed once, as the doctor's row.
 *
 * This interface was referenced by `IsanoMedMedicinesInDailyUseVersion1`'s JSON-Schema
 * via the `definition` "MedicineScheduleSource".
 */
export interface MedicineScheduleSource {
  key: MedicineKey;
  source: MedicineSource;
  prescriptionId: string | null;
  itemIndex: number | null;
  medicationId: string | null;
  medicineCode: string | null;
  name: string;
  strength: string | null;
  form: string | null;
  dose: string | null;
  frequency: string | null;
  durationDays: number | null;
  instructions: string | null;
  prescriberName: string | null;
  startsOn: string | null;
  endsOn: string | null;
  active: boolean;
  endedReason: "cancelled" | "finished" | "stopped" | null;
}
/**
 * POST /patient/medicines/doses. Made on the phone, possibly offline. Sending the same clientRecordId again returns the entry already saved (never a second one); a different entry under the same id is refused with 409.
 *
 * This interface was referenced by `IsanoMedMedicinesInDailyUseVersion1`'s JSON-Schema
 * via the `definition` "DoseLogCreateRequest".
 */
export interface DoseLogCreateRequest {
  clientRecordId: string;
  medicineKey: MedicineKey;
  status: DoseStatus;
  /**
   * The reminder time this dose belongs to, if any.
   */
  scheduledFor?: string;
  /**
   * When it was taken (taken or delayed).
   */
  takenAt?: string;
  note?: string;
}
/**
 * One recorded dose.
 *
 * This interface was referenced by `IsanoMedMedicinesInDailyUseVersion1`'s JSON-Schema
 * via the `definition` "DoseLog".
 */
export interface DoseLog {
  doseId: string;
  clientRecordId: string;
  medicineKey: MedicineKey;
  source: MedicineSource;
  prescriptionId: string | null;
  medicationId: string | null;
  medicineName: string;
  status: DoseStatus;
  scheduledFor: string | null;
  takenAt: string | null;
  note: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  recordedAt: string;
}
/**
 * Counts for one medicine over the period.
 *
 * This interface was referenced by `IsanoMedMedicinesInDailyUseVersion1`'s JSON-Schema
 * via the `definition` "AdherenceMedicine".
 */
export interface AdherenceMedicine {
  medicineKey: MedicineKey;
  medicineName: string;
  taken: number;
  missed: number;
  delayed: number;
  lastLoggedAt: string | null;
}
/**
 * GET /clinical/patients/:patientUserId/medication-adherence. What the patient recorded; days without entries are not counted as missed.
 *
 * This interface was referenced by `IsanoMedMedicinesInDailyUseVersion1`'s JSON-Schema
 * via the `definition` "AdherenceSummary".
 */
export interface AdherenceSummary {
  patientUserId: string;
  days: number;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  from: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  to: string;
  medicines: AdherenceMedicine[];
  /**
   * @maxItems 50
   */
  recent: DoseLog[];
}
/**
 * POST /patient/medicines/side-effects. warningSigns are the same keys as symptom check-ins (GET /patient/symptoms/warning-signs); ticking one gives the patient the urgent advice through the existing warning-sign rules.
 *
 * This interface was referenced by `IsanoMedMedicinesInDailyUseVersion1`'s JSON-Schema
 * via the `definition` "SideEffectReportCreateRequest".
 */
export interface SideEffectReportCreateRequest {
  clientRecordId?: string;
  medicineKey: MedicineKey;
  description: string;
  severity: SideEffectSeverity;
  /**
   * A calendar date in Rwanda (Africa/Kigali), YYYY-MM-DD.
   */
  startedOn: string;
  stillHappening?: boolean;
  stoppedTaking?: boolean;
  /**
   * At most 10 (checked by the service).
   */
  warningSigns?: string[];
}
/**
 * A suspected side effect and its review. Patients see their own; clinicians with access to the record see the patient's.
 *
 * This interface was referenced by `IsanoMedMedicinesInDailyUseVersion1`'s JSON-Schema
 * via the `definition` "SideEffectReport".
 */
export interface SideEffectReport {
  reportId: string;
  patientUserId: string;
  medicineKey: MedicineKey;
  medicineName: string;
  prescriptionId: string | null;
  description: string;
  severity: SideEffectSeverity;
  /**
   * A calendar date in Rwanda (Africa/Kigali), YYYY-MM-DD.
   */
  startedOn: string;
  stillHappening: boolean;
  stoppedTaking: boolean;
  warningSigns: string[];
  urgent: boolean;
  status: "open" | "reviewed";
  /**
   * The clinician asked to review it.
   */
  assignedTo: {
    userId: string;
    name: string | null;
  } | null;
  taskId: string | null;
  outcome: SideEffectOutcome | null;
  /**
   * Clinical note; not shown to the patient.
   */
  outcomeNote: string | null;
  patientMessage: string | null;
  /**
   * Who recorded the outcome.
   */
  reviewedBy: {
    userId: string;
    name: string | null;
  } | null;
  reviewedAt: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
}
/**
 * Reply to a new report: the report, where it went, and what the patient should do now.
 *
 * This interface was referenced by `IsanoMedMedicinesInDailyUseVersion1`'s JSON-Schema
 * via the `definition` "SideEffectReportCreated".
 */
export interface SideEffectReportCreated {
  report: SideEffectReport;
  routedTo: "prescriber" | "care_team" | "unassigned";
  urgent: boolean;
  advice: string;
  emergencyNumber: string;
}
/**
 * POST /clinical/side-effects/:reportId/outcome.
 *
 * This interface was referenced by `IsanoMedMedicinesInDailyUseVersion1`'s JSON-Schema
 * via the `definition` "SideEffectOutcomeRequest".
 */
export interface SideEffectOutcomeRequest {
  outcome: SideEffectOutcome;
  note: string;
  patientMessage?: string;
}
/**
 * POST /patient/medicines/refills. For one of the patient's own signed prescriptions. One open request per prescription.
 *
 * This interface was referenced by `IsanoMedMedicinesInDailyUseVersion1`'s JSON-Schema
 * via the `definition` "RefillRequestCreateRequest".
 */
export interface RefillRequestCreateRequest {
  prescriptionId: string;
  note?: string;
}
/**
 * A medicine on the original prescription.
 *
 * This interface was referenced by `IsanoMedMedicinesInDailyUseVersion1`'s JSON-Schema
 * via the `definition` "RefillMedicine".
 */
export interface RefillMedicine {
  name: string;
  strength: string;
  form: string;
}
/**
 * A request for a doctor to review a refill. Nothing is renewed until the doctor signs a new prescription (newPrescriptionId).
 *
 * This interface was referenced by `IsanoMedMedicinesInDailyUseVersion1`'s JSON-Schema
 * via the `definition` "RefillRequest".
 */
export interface RefillRequest {
  refillId: string;
  patientUserId: string;
  patientName: string | null;
  prescriptionId: string;
  medicines: RefillMedicine[];
  /**
   * The doctor reviewing it: the prescriber, or a verified doctor on the care team.
   */
  assignedTo: {
    userId: string;
    name: string | null;
  };
  note: string | null;
  status: RefillStatus;
  draftPrescriptionId: string | null;
  newPrescriptionId: string | null;
  decisionReason: string | null;
  decidedAt: string | null;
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
 * POST /clinical/refills/:refillId/decline.
 *
 * This interface was referenced by `IsanoMedMedicinesInDailyUseVersion1`'s JSON-Schema
 * via the `definition` "RefillDeclineRequest".
 */
export interface RefillDeclineRequest {
  reason: string;
}
/**
 * One conflict found by the medication rules.
 *
 * This interface was referenced by `IsanoMedMedicinesInDailyUseVersion1`'s JSON-Schema
 * via the `definition` "MedicationSafetyFinding".
 */
export interface MedicationSafetyFinding {
  check: string;
  severity: "serious" | "caution";
  medicineCode: string;
  medicineName: string;
  message: string;
  allergen: string | null;
  other: string | null;
}
/**
 * Result of the allergy and interaction checks (EM16). status 'unavailable' means no usable rule set (for example a draft refused in production): it never means 'no conflicts'. overrideRequired is true when a serious finding needs a recorded reason before signing or dispensing.
 *
 * This interface was referenced by `IsanoMedMedicinesInDailyUseVersion1`'s JSON-Schema
 * via the `definition` "MedicationSafetyCheck".
 */
export interface MedicationSafetyCheck {
  status: "checked" | "unavailable";
  ruleSet: string | null;
  ruleSetStatus: "draft" | "approved" | null;
  unavailableReason: string | null;
  checkedMedicines: string[];
  findings: MedicationSafetyFinding[];
  highestSeverity: "serious" | "caution" | null;
  overrideRequired: boolean;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  checkedAt: string;
}
