/* Generated from isanomed-contracts by scripts/generate.mjs. Do not edit; change the schema and run `npm run generate`. */
/**
 * This interface was referenced by `IsanoMedAccessToPatientFilesVersion1`'s JSON-Schema
 * via the `definition` "AccessAction".
 */
export type AccessAction =
  | "identity.view"
  | "identity.edit"
  | "clinical.view"
  | "clinical.write"
  | "clinical.vitals.write"
  | "clinical.nursing.write"
  | "patient_reported.view"
  | "patient_reported.write"
  | "dispensing.view"
  | "lab_order.view"
  | "lab_result.write"
  | "booking.view"
  | "booking.act"
  | "billing.view"
  | "billing.pay"
  | "billing.record_payer";
/**
 * How the signed-in person relates to the patient. Computed on every request from bookings, consultations, care team, facility membership, orders and guardianships; never stored.
 *
 * This interface was referenced by `IsanoMedAccessToPatientFilesVersion1`'s JSON-Schema
 * via the `definition` "AccessRelation".
 */
export type AccessRelation =
  | "self"
  | "guardian"
  | "guardian_booking"
  | "treating_doctor"
  | "care_team_nurse"
  | "facility_nurse"
  | "pharmacist"
  | "lab"
  | "reception"
  | "facility_admin"
  | "platform_admin";
/**
 * This interface was referenced by `IsanoMedAccessToPatientFilesVersion1`'s JSON-Schema
 * via the `definition` "IdentityField".
 */
export type IdentityField =
  "name" | "dateOfBirth" | "age" | "sex" | "idDocument" | "phone" | "email" | "address" | "guardian";
/**
 * This interface was referenced by `IsanoMedAccessToPatientFilesVersion1`'s JSON-Schema
 * via the `definition` "IdentityDocumentType".
 */
export type IdentityDocumentType = "national_id" | "passport" | "refugee_id" | "birth_certificate";
/**
 * This interface was referenced by `IsanoMedAccessToPatientFilesVersion1`'s JSON-Schema
 * via the `definition` "GuardianKind".
 */
export type GuardianKind = "guardian" | "caregiver";
/**
 * This interface was referenced by `IsanoMedAccessToPatientFilesVersion1`'s JSON-Schema
 * via the `definition` "GuardianRelationship".
 */
export type GuardianRelationship = "parent" | "guardian" | "spouse" | "child" | "sibling" | "other";
/**
 * full: sees and acts like the patient (file view only). booking: bookings and invoices only.
 *
 * This interface was referenced by `IsanoMedAccessToPatientFilesVersion1`'s JSON-Schema
 * via the `definition` "GuardianScope".
 */
export type GuardianScope = "full" | "booking";

/**
 * One permission engine for every module (ACC-1..6, PF12, PF13): the hospital-style matrix of actions and relations, what the signed-in person may do for one patient, identification views filtered by role, identity documents, guardians and caregivers (PD10) and the access log. See README.md in this folder.
 */
export interface IsanoMedAccessToPatientFilesVersion1 {
  [k: string]: unknown | undefined;
}
/**
 * This interface was referenced by `IsanoMedAccessToPatientFilesVersion1`'s JSON-Schema
 * via the `definition` "AccessMatrix".
 */
export interface AccessMatrix {
  actions: AccessAction[];
  relations: AccessRelation[];
  /**
   * Action to the relations that allow it.
   */
  matrix: {
    [k: string]: AccessRelation[] | undefined;
  };
}
/**
 * This interface was referenced by `IsanoMedAccessToPatientFilesVersion1`'s JSON-Schema
 * via the `definition` "PatientPermissions".
 */
export interface PatientPermissions {
  patientUserId: string;
  relations: AccessRelation[];
  /**
   * Use it to show or hide buttons; the backend checks every request itself.
   */
  allowed: AccessAction[];
  identityFields: IdentityField[];
}
/**
 * Identification only, filtered to the fields the viewer may see (visibleFields). The full ID number is never returned: only its type and last 4 characters. dataUseConsent only for the patient or their guardian.
 *
 * This interface was referenced by `IsanoMedAccessToPatientFilesVersion1`'s JSON-Schema
 * via the `definition` "PatientIdentity".
 */
export interface PatientIdentity {
  patientUserId: string;
  name?: string;
  dateOfBirth?: string | null;
  age?: number | null;
  sex?: string | null;
  idDocument?: {
    type: IdentityDocumentType;
    last4: string;
  } | null;
  phone?: {
    number: string;
    verified: boolean;
  } | null;
  email?: string | null;
  address?: string | null;
  guardian?: Guardianship[];
  dataUseConsent?: {
    version: string;
    recordedAt: string;
    status: string;
  } | null;
  visibleFields: IdentityField[];
}
/**
 * One guardian or caregiver of one patient. In /patient/guardians the person is the guardian (name, phone); in /patient/dependents also patientName.
 *
 * This interface was referenced by `IsanoMedAccessToPatientFilesVersion1`'s JSON-Schema
 * via the `definition` "Guardianship".
 */
export interface Guardianship {
  guardianshipId: string;
  patientUserId: string;
  patientName?: string;
  guardianUserId: string;
  name: string;
  phone: string | null;
  kind: GuardianKind;
  relationship: GuardianRelationship;
  scope: GuardianScope;
  status: "active" | "ended";
  consentVersion: string;
  consentGivenAt: string;
  endedAt: string | null;
  endReason: string | null;
}
/**
 * This interface was referenced by `IsanoMedAccessToPatientFilesVersion1`'s JSON-Schema
 * via the `definition` "IdentityDocumentRequest".
 */
export interface IdentityDocumentRequest {
  idType: IdentityDocumentType;
  /**
   * National ID: 16 digits (DRAFT format check). Unique: an ID already on another account answers 409.
   */
  idNumber: string;
}
/**
 * This interface was referenced by `IsanoMedAccessToPatientFilesVersion1`'s JSON-Schema
 * via the `definition` "DataUseConsent".
 */
export interface DataUseConsent {
  accepted: true;
  version: string;
}
/**
 * This interface was referenced by `IsanoMedAccessToPatientFilesVersion1`'s JSON-Schema
 * via the `definition` "GuardianConsentText".
 */
export interface GuardianConsentText {
  version: string;
  text: string;
  /**
   * true: the wording is a DRAFT to be reviewed before real use.
   */
  draft: boolean;
}
/**
 * A parent or legal guardian (16 or over, phone confirmed) registers a child under 16. The child gets no sign-in of its own.
 *
 * This interface was referenced by `IsanoMedAccessToPatientFilesVersion1`'s JSON-Schema
 * via the `definition` "DependentRequest".
 */
export interface DependentRequest {
  firstName: string;
  lastName: string;
  /**
   * A calendar date in Rwanda (Africa/Kigali), YYYY-MM-DD.
   */
  dateOfBirth: string;
  sex: "male" | "female" | "other";
  idType: IdentityDocumentType;
  idNumber: string;
  relationship: "parent" | "guardian";
  guardianConsent: DataUseConsent1;
  dataUseConsent: DataUseConsent2;
}
/**
 * version from GET /patient/guardian-consent
 */
export interface DataUseConsent1 {
  accepted: true;
  version: string;
}
/**
 * version of the privacy notice (GET /patient/consents)
 */
export interface DataUseConsent2 {
  accepted: true;
  version: string;
}
/**
 * This interface was referenced by `IsanoMedAccessToPatientFilesVersion1`'s JSON-Schema
 * via the `definition` "DependentRegistered".
 */
export interface DependentRegistered {
  patientUserId: string;
  guardians: Guardianship[];
}
/**
 * An adult patient names a caregiver: another patient account with this confirmed phone number.
 *
 * This interface was referenced by `IsanoMedAccessToPatientFilesVersion1`'s JSON-Schema
 * via the `definition` "CaregiverRequest".
 */
export interface CaregiverRequest {
  phoneNumber: string;
  relationship: GuardianRelationship;
  /**
   * full: sees and acts like the patient (file view only). booking: bookings and invoices only.
   */
  scope?: "full" | "booking";
  consent: DataUseConsent;
}
/**
 * This interface was referenced by `IsanoMedAccessToPatientFilesVersion1`'s JSON-Schema
 * via the `definition` "EndGuardianshipRequest".
 */
export interface EndGuardianshipRequest {
  reason?: string;
}
/**
 * This interface was referenced by `IsanoMedAccessToPatientFilesVersion1`'s JSON-Schema
 * via the `definition` "GuardianshipEnded".
 */
export interface GuardianshipEnded {
  guardianshipId: string;
  status: "ended";
}
/**
 * One read, change or refusal about a patient file (ACC-3). Refusals have outcome denied.
 *
 * This interface was referenced by `IsanoMedAccessToPatientFilesVersion1`'s JSON-Schema
 * via the `definition` "AccessLogEntry".
 */
export interface AccessLogEntry {
  logId: string;
  userId: string | null;
  patientUserId: string | null;
  action: string;
  outcome: string;
  timestamp: string;
}
