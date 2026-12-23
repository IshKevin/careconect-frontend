/* Generated from isanomed-contracts by scripts/generate.mjs. Do not edit; change the schema and run `npm run generate`. */
/**
 * This interface was referenced by `IsanoMedPrescriptionsVersion1`'s JSON-Schema
 * via the `definition` "PrescriptionStatus".
 */
export type PrescriptionStatus = "draft" | "signed" | "cancelled";
/**
 * Result of recomputing the content hash and server signature. 'unsigned' for drafts and prescriptions cancelled before signing.
 *
 * This interface was referenced by `IsanoMedPrescriptionsVersion1`'s JSON-Schema
 * via the `definition` "Integrity".
 */
export type Integrity = "intact" | "tampered" | "unsigned";
/**
 * One-off code issued at signing. 10 characters from ABCDEFGHJKLMNPQRSTUVWXYZ23456789; lookups are case-insensitive.
 *
 * This interface was referenced by `IsanoMedPrescriptionsVersion1`'s JSON-Schema
 * via the `definition` "VerificationCode".
 */
export type VerificationCode = string;
/**
 * One row of GET /patient/prescriptions: a Prescription the patient can see. Drafts are never sent to patients.
 *
 * This interface was referenced by `IsanoMedPrescriptionsVersion1`'s JSON-Schema
 * via the `definition` "PatientPrescription".
 */
export type PatientPrescription = Prescription & {
  status: "signed" | "cancelled";
};

/**
 * Writing, signing, cancelling and verifying prescriptions, and the patient's own view (clinical-orders service, /api/v1/clinical and /api/v1/patient). Sending a prescription to a pharmacy is in pharmacy-order. Every response is wrapped in the common SuccessEnvelope; the defs here describe its data. See README.md in this folder.
 */
export interface IsanoMedPrescriptionsVersion1 {
  [k: string]: unknown | undefined;
}
/**
 * One entry of the approved medicines list.
 *
 * This interface was referenced by `IsanoMedPrescriptionsVersion1`'s JSON-Schema
 * via the `definition` "Medicine".
 */
export interface Medicine {
  code: string;
  name: string;
  form: string;
  strength: string;
  route: string;
}
/**
 * GET /clinical/medicines. The configured medicines list. Only returned when it is usable (approved, or draft where drafts are allowed); otherwise the call fails with a validation error and prescribing is unavailable.
 *
 * This interface was referenced by `IsanoMedPrescriptionsVersion1`'s JSON-Schema
 * via the `definition` "MedicineCatalog".
 */
export interface MedicineCatalog {
  id: "medicines";
  version: string;
  status: "draft" | "approved" | "retired";
  medicines: Medicine[];
}
/**
 * One medicine as the prescriber writes it. The medicine code must be on the medicines list, and each code may appear once per prescription (checked by the service).
 *
 * This interface was referenced by `IsanoMedPrescriptionsVersion1`'s JSON-Schema
 * via the `definition` "PrescriptionItemInput".
 */
export interface PrescriptionItemInput {
  medicineCode: string;
  dose: string;
  frequency: string;
  durationDays: number;
  quantity: string;
  instructions?: string;
}
/**
 * One stored medicine line: the prescriber's input plus the name, form, strength and route copied from the medicines list at writing time.
 *
 * This interface was referenced by `IsanoMedPrescriptionsVersion1`'s JSON-Schema
 * via the `definition` "PrescriptionItem".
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
 * POST /clinical/patients/:patientUserId/prescriptions. Creates a draft. Verified doctors with access to the patient only.
 *
 * This interface was referenced by `IsanoMedPrescriptionsVersion1`'s JSON-Schema
 * via the `definition` "CreatePrescriptionRequest".
 */
export interface CreatePrescriptionRequest {
  /**
   * An open case about the same patient.
   */
  caseId?: string;
  /**
   * @minItems 1
   * @maxItems 20
   */
  items:
    | [PrescriptionItemInput]
    | [PrescriptionItemInput, PrescriptionItemInput]
    | [PrescriptionItemInput, PrescriptionItemInput, PrescriptionItemInput]
    | [PrescriptionItemInput, PrescriptionItemInput, PrescriptionItemInput, PrescriptionItemInput]
    | [
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput
      ]
    | [
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput
      ]
    | [
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput
      ]
    | [
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput
      ]
    | [
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput
      ]
    | [
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput
      ]
    | [
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput
      ]
    | [
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput
      ]
    | [
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput
      ]
    | [
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput
      ]
    | [
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput
      ]
    | [
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput
      ]
    | [
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput
      ]
    | [
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput
      ]
    | [
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput
      ]
    | [
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput
      ];
  notes?: string;
}
/**
 * PUT /clinical/prescriptions/:prescriptionId. Replaces the items and notes of the caller's own draft. Omitting notes clears them.
 *
 * This interface was referenced by `IsanoMedPrescriptionsVersion1`'s JSON-Schema
 * via the `definition` "UpdatePrescriptionRequest".
 */
export interface UpdatePrescriptionRequest {
  /**
   * @minItems 1
   * @maxItems 20
   */
  items:
    | [PrescriptionItemInput]
    | [PrescriptionItemInput, PrescriptionItemInput]
    | [PrescriptionItemInput, PrescriptionItemInput, PrescriptionItemInput]
    | [PrescriptionItemInput, PrescriptionItemInput, PrescriptionItemInput, PrescriptionItemInput]
    | [
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput
      ]
    | [
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput
      ]
    | [
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput
      ]
    | [
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput
      ]
    | [
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput
      ]
    | [
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput
      ]
    | [
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput
      ]
    | [
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput
      ]
    | [
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput
      ]
    | [
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput
      ]
    | [
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput
      ]
    | [
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput
      ]
    | [
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput
      ]
    | [
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput
      ]
    | [
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput
      ]
    | [
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput,
        PrescriptionItemInput
      ];
  notes?: string;
}
/**
 * POST /clinical/prescriptions/:prescriptionId/sign. The prescriber re-enters their password. The medication safety checks (EM16, medication contract) run first: when they find a serious conflict, signing fails with 409 MEDICATION_SAFETY_OVERRIDE_REQUIRED (details: MedicationSafetyCheck) unless safetyOverrideReason is given; the reason is recorded.
 *
 * This interface was referenced by `IsanoMedPrescriptionsVersion1`'s JSON-Schema
 * via the `definition` "SignPrescriptionRequest".
 */
export interface SignPrescriptionRequest {
  password: string;
  /**
   * Why the prescriber signs despite a serious medication safety finding.
   */
  safetyOverrideReason?: string;
}
/**
 * POST /clinical/prescriptions/:prescriptionId/cancel.
 *
 * This interface was referenced by `IsanoMedPrescriptionsVersion1`'s JSON-Schema
 * via the `definition` "CancelPrescriptionRequest".
 */
export interface CancelPrescriptionRequest {
  reason: string;
}
/**
 * A prescription as clinicians and the patient see it (create, update, sign, cancel, clinician list, patient list).
 *
 * This interface was referenced by `IsanoMedPrescriptionsVersion1`'s JSON-Schema
 * via the `definition` "Prescription".
 */
export interface Prescription {
  prescriptionId: string;
  patientUserId: string;
  prescriber: {
    userId: string;
    /**
     * Null when the prescriber has no profile.
     */
    name: string | null;
  };
  caseId: string | null;
  status: PrescriptionStatus;
  /**
   * @minItems 1
   */
  items: [PrescriptionItem, ...PrescriptionItem[]];
  notes: string | null;
  /**
   * The medicines list the items were checked against, e.g. 'medicines@2026.1'.
   */
  catalogVersion: string;
  signedAt: string | null;
  validUntil: string | null;
  /**
   * Null until signed.
   */
  verificationCode: VerificationCode | null;
  integrity: Integrity;
  cancelledAt: string | null;
  cancelReason: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
}
/**
 * GET /clinical/prescriptions/verify/:code. Whether the prescription with this code is genuine and usable. Items are empty when it was tampered with.
 *
 * This interface was referenced by `IsanoMedPrescriptionsVersion1`'s JSON-Schema
 * via the `definition` "PrescriptionVerification".
 */
export interface PrescriptionVerification {
  verdict: "valid" | "cancelled" | "already_dispensed" | "expired" | "tampered";
  prescriptionId: string;
  signedAt: string | null;
  validUntil: string | null;
  prescriber: {
    name: string | null;
    /**
     * The licence number shown for the prescriber, or null when none is on file.
     */
    licence: string | null;
    /**
     * Whether the prescriber's registration is verified at the time of the check.
     */
    verifiedNow: boolean;
  };
  items: PrescriptionItem[];
}
