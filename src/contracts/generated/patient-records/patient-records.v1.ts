/* Generated from isanomed-contracts by scripts/generate.mjs. Do not edit; change the schema and run `npm run generate`. */
/**
 * This interface was referenced by `IsanoMedPatientHealthRecordsVersion1`'s JSON-Schema
 * via the `definition` "RecordSource".
 */
export type RecordSource = "patient" | "clinician" | "import";
/**
 * verified: a clinician has checked the item. Any change by the patient makes it unverified again.
 *
 * This interface was referenced by `IsanoMedPatientHealthRecordsVersion1`'s JSON-Schema
 * via the `definition` "VerificationStatus".
 */
export type VerificationStatus = "unverified" | "verified";
/**
 * This interface was referenced by `IsanoMedPatientHealthRecordsVersion1`'s JSON-Schema
 * via the `definition` "Severity".
 */
export type Severity = "mild" | "moderate" | "severe" | "critical";
/**
 * This interface was referenced by `IsanoMedPatientHealthRecordsVersion1`'s JSON-Schema
 * via the `definition` "RecordKind".
 */
export type RecordKind = "allergy" | "medication" | "history";
/**
 * Kinds of record. Every one is always listed, in this order; the apps explain each in plain language.
 *
 * This interface was referenced by `IsanoMedPatientHealthRecordsVersion1`'s JSON-Schema
 * via the `definition` "MyDataCategory".
 */
export type MyDataCategory =
  | "profile"
  | "health_history"
  | "contacts"
  | "appointments"
  | "consultations"
  | "prescriptions"
  | "lab_results"
  | "measurements"
  | "documents"
  | "emergency_cases"
  | "payments"
  | "intake_answers"
  | "messages"
  | "ai_runs";

/**
 * The patient's own health record: health history, allergies, medicines, the medical summary, verification by clinicians, emergency contacts, the health timeline and the access history. See README.md in this folder.
 */
export interface IsanoMedPatientHealthRecordsVersion1 {
  [k: string]: unknown | undefined;
}
/**
 * This interface was referenced by `IsanoMedPatientHealthRecordsVersion1`'s JSON-Schema
 * via the `definition` "MedicalHistoryCreateRequest".
 */
export interface MedicalHistoryCreateRequest {
  conditionType: "allergy" | "chronic_condition" | "past_surgery" | "family_history" | "medication";
  conditionName: string;
  /**
   * ICD-11 code.
   */
  conditionCode?: string;
  severity?: Severity;
  /**
   * YYYY-MM-DD.
   */
  onsetDate?: string;
  /**
   * YYYY-MM-DD.
   */
  resolvedDate?: string;
  notes?: string;
}
/**
 * This interface was referenced by `IsanoMedPatientHealthRecordsVersion1`'s JSON-Schema
 * via the `definition` "MedicalHistoryEntry".
 */
export interface MedicalHistoryEntry {
  historyId: string;
  conditionType: "allergy" | "chronic_condition" | "past_surgery" | "family_history" | "medication";
  conditionName: string;
  conditionCode: string | null;
  severity: Severity | null;
  /**
   * Stored as a timestamp: a date entered as YYYY-MM-DD comes back as that day at 00:00 UTC.
   */
  onsetDate: string | null;
  /**
   * Stored as a timestamp: a date entered as YYYY-MM-DD comes back as that day at 00:00 UTC.
   */
  resolvedDate: string | null;
  notes: string | null;
  source: RecordSource;
  verificationStatus: VerificationStatus;
  verifiedAt: string | null;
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
 * This interface was referenced by `IsanoMedPatientHealthRecordsVersion1`'s JSON-Schema
 * via the `definition` "AllergyCreateRequest".
 */
export interface AllergyCreateRequest {
  allergenType: "drug" | "food" | "environmental" | "other";
  allergenName: string;
  reactionSeverity?: "mild" | "moderate" | "severe" | "critical";
  /**
   * Free text (older records may hold a JSON array as text).
   */
  symptoms?: string;
  /**
   * YYYY-MM-DD.
   */
  firstOccurrence?: string;
  /**
   * YYYY-MM-DD.
   */
  lastOccurrence?: string;
  treatmentNotes?: string;
}
/**
 * Only the fields sent change. Any change makes the allergy unverified again.
 *
 * This interface was referenced by `IsanoMedPatientHealthRecordsVersion1`'s JSON-Schema
 * via the `definition` "AllergyUpdateRequest".
 */
export interface AllergyUpdateRequest {
  allergenType?: "drug" | "food" | "environmental" | "other";
  allergenName?: string;
  reactionSeverity?: "mild" | "moderate" | "severe" | "critical";
  /**
   * Free text (older records may hold a JSON array as text).
   */
  symptoms?: string;
  /**
   * YYYY-MM-DD, or "" to clear the date.
   */
  firstOccurrence?: string;
  /**
   * YYYY-MM-DD, or "" to clear the date.
   */
  lastOccurrence?: string;
  treatmentNotes?: string;
}
/**
 * This interface was referenced by `IsanoMedPatientHealthRecordsVersion1`'s JSON-Schema
 * via the `definition` "Allergy".
 */
export interface Allergy {
  allergyId: string;
  patientId: string;
  allergenType: "drug" | "food" | "environmental" | "other";
  allergenName: string;
  reactionSeverity: Severity | null;
  symptoms: string | null;
  /**
   * Stored as a timestamp: a date entered as YYYY-MM-DD comes back as that day at 00:00 UTC.
   */
  firstOccurrence: string | null;
  /**
   * Stored as a timestamp: a date entered as YYYY-MM-DD comes back as that day at 00:00 UTC.
   */
  lastOccurrence: string | null;
  treatmentNotes: string | null;
  /**
   * Older flag; equals verificationStatus == "verified".
   */
  verifiedByDoctor: boolean;
  source: RecordSource;
  verificationStatus: VerificationStatus;
  /**
   * The clinician's user id.
   */
  verifiedBy: string | null;
  verifiedAt: string | null;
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
 * This interface was referenced by `IsanoMedPatientHealthRecordsVersion1`'s JSON-Schema
 * via the `definition` "MedicationCreateRequest".
 */
export interface MedicationCreateRequest {
  medicationName: string;
  genericName?: string;
  dosage?: string;
  frequency?: string;
  route?: "oral" | "injection" | "topical" | "inhalation" | "other";
  /**
   * YYYY-MM-DD.
   */
  startDate?: string;
  /**
   * YYYY-MM-DD.
   */
  endDate?: string;
  pharmacyFilled?: string;
  /**
   * Free text (older records may hold a JSON array as text).
   */
  sideEffects?: string;
  isActive?: boolean;
}
/**
 * Only the fields sent change. Any change makes the medicine unverified again.
 *
 * This interface was referenced by `IsanoMedPatientHealthRecordsVersion1`'s JSON-Schema
 * via the `definition` "MedicationUpdateRequest".
 */
export interface MedicationUpdateRequest {
  medicationName?: string;
  genericName?: string;
  dosage?: string;
  frequency?: string;
  route?: "oral" | "injection" | "topical" | "inhalation" | "other";
  /**
   * YYYY-MM-DD, or "" to clear the date.
   */
  startDate?: string;
  /**
   * YYYY-MM-DD, or "" to clear the date.
   */
  endDate?: string;
  pharmacyFilled?: string;
  /**
   * Free text (older records may hold a JSON array as text).
   */
  sideEffects?: string;
  isActive?: boolean;
}
/**
 * Stopping a medicine keeps it in the history and sets an end date when there was none.
 *
 * This interface was referenced by `IsanoMedPatientHealthRecordsVersion1`'s JSON-Schema
 * via the `definition` "MedicationStatusRequest".
 */
export interface MedicationStatusRequest {
  isActive: boolean;
}
/**
 * This interface was referenced by `IsanoMedPatientHealthRecordsVersion1`'s JSON-Schema
 * via the `definition` "Medication".
 */
export interface Medication {
  medicationId: string;
  patientId: string;
  medicationName: string;
  genericName: string | null;
  dosage: string | null;
  frequency: string | null;
  route: "oral" | "injection" | "topical" | "inhalation" | "other" | null;
  /**
   * Stored as a timestamp: a date entered as YYYY-MM-DD comes back as that day at 00:00 UTC.
   */
  startDate: string | null;
  /**
   * Stored as a timestamp: a date entered as YYYY-MM-DD comes back as that day at 00:00 UTC.
   */
  endDate: string | null;
  prescribedBy: string | null;
  pharmacyFilled: string | null;
  /**
   * Decimal string.
   */
  adherenceScore: string | null;
  sideEffects: string | null;
  isActive: boolean;
  source: RecordSource;
  verificationStatus: VerificationStatus;
  verifiedBy: string | null;
  verifiedAt: string | null;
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
 * This interface was referenced by `IsanoMedPatientHealthRecordsVersion1`'s JSON-Schema
 * via the `definition` "MedicalSummary".
 */
export interface MedicalSummary {
  /**
   * null when the patient has no patient record yet.
   */
  profile: PatientProfile | null;
  medicalHistory: MedicalHistoryEntry[];
  allergies: Allergy[];
  activeMedications: Medication[];
  preferences: PatientPreferences;
  summary: {
    hasProfile: boolean;
    medicalHistoryCount: number;
    allergiesCount: number;
    activeMedicationsCount: number;
    /**
     * When the patient record last changed.
     */
    lastUpdated: string | null;
  };
}
/**
 * The patient record joined with the account and name.
 */
export interface PatientProfile {
  patientId: string;
  medicalRecordNumber: string;
  emergencyContactName: string | null;
  emergencyContactPhone: string | null;
  emergencyContactRelationship: string | null;
  bloodType: ("A+" | "A-" | "B+" | "B-" | "AB+" | "AB-" | "O+" | "O-") | null;
  /**
   * Centimetres, as a decimal string.
   */
  height: string | null;
  /**
   * Kilograms, as a decimal string.
   */
  weight: string | null;
  insuranceProvider: string | null;
  insurancePolicyNumber: string | null;
  insuranceGroupNumber: string | null;
  preferredPharmacy: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  updatedAt: string;
  email: string;
  phoneNumber: string | null;
  /**
   * The account type. Facility roles (pharmacist, laboratory, facility admin) are memberships of a 'staff' account, and data roles are grants, not account types.
   */
  userType: "patient" | "doctor" | "nurse" | "staff" | "admin" | "super_admin" | "sponsor";
  accountStatus: "active" | "inactive" | "suspended" | "pending_verification";
  /**
   * null only when the account has no profile row.
   */
  firstName: string | null;
  lastName: string | null;
}
export interface PatientPreferences {
  preferredCommunicationMethod: "email" | "sms" | "phone" | "app_notification";
  /**
   * Hours before the appointment.
   */
  appointmentReminderTiming: number;
  appointmentReminders: boolean;
  language: "en" | "rw" | "fr";
  textSize: "normal" | "large" | "larger";
  notifyContactsInEmergency: boolean;
  /**
   * null while the patient has never saved preferences; the other fields are then the defaults.
   */
  updatedAt: string | null;
}
/**
 * This interface was referenced by `IsanoMedPatientHealthRecordsVersion1`'s JSON-Schema
 * via the `definition` "RecordVerificationRequest".
 */
export interface RecordVerificationRequest {
  verified: boolean;
}
/**
 * This interface was referenced by `IsanoMedPatientHealthRecordsVersion1`'s JSON-Schema
 * via the `definition` "RecordVerificationResult".
 */
export interface RecordVerificationResult {
  recordId: string;
  kind: RecordKind;
  verificationStatus: VerificationStatus;
}
/**
 * The first contact becomes primary. At most 5 contacts; phone numbers must differ, and must not be the patient's own.
 *
 * This interface was referenced by `IsanoMedPatientHealthRecordsVersion1`'s JSON-Schema
 * via the `definition` "EmergencyContactCreateRequest".
 */
export interface EmergencyContactCreateRequest {
  name: string;
  phone: string;
  /**
   * An email address, "" or null to clear it.
   */
  email?: string | null;
  relationship?: string | null;
  isPrimary?: boolean;
}
/**
 * Only the fields sent change. A new phone or email makes the contact unverified again.
 *
 * This interface was referenced by `IsanoMedPatientHealthRecordsVersion1`'s JSON-Schema
 * via the `definition` "EmergencyContactUpdateRequest".
 */
export interface EmergencyContactUpdateRequest {
  name?: string;
  phone?: string;
  /**
   * An email address, "" or null to clear it.
   */
  email?: string | null;
  relationship?: string | null;
  isPrimary?: boolean;
}
/**
 * This interface was referenced by `IsanoMedPatientHealthRecordsVersion1`'s JSON-Schema
 * via the `definition` "EmergencyContact".
 */
export interface EmergencyContact {
  contactId: string;
  name: string;
  phone: string;
  email: string | null;
  relationship: string | null;
  isPrimary: boolean;
  verificationStatus: "unverified" | "pending" | "verified" | "declined";
  verificationSentAt: string | null;
  verifiedAt: string | null;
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
 * This interface was referenced by `IsanoMedPatientHealthRecordsVersion1`'s JSON-Schema
 * via the `definition` "EmergencyContactVerificationSent".
 */
export interface EmergencyContactVerificationSent {
  contact: EmergencyContact;
  /**
   * Whether the link was accepted for sending (by email, or by SMS when the contact has no email).
   */
  emailSent: boolean;
  /**
   * The confirmation link. Only outside production, for testing; never in production.
   */
  devLink?: string;
}
/**
 * This interface was referenced by `IsanoMedPatientHealthRecordsVersion1`'s JSON-Schema
 * via the `definition` "EmergencyContactTokenRequest".
 */
export interface EmergencyContactTokenRequest {
  token: string;
}
/**
 * This interface was referenced by `IsanoMedPatientHealthRecordsVersion1`'s JSON-Schema
 * via the `definition` "EmergencyContactRespondRequest".
 */
export interface EmergencyContactRespondRequest {
  token: string;
  decision: "confirm" | "decline";
}
/**
 * What the contact person sees before deciding. Nothing else about the patient.
 *
 * This interface was referenced by `IsanoMedPatientHealthRecordsVersion1`'s JSON-Schema
 * via the `definition` "EmergencyContactInvitation".
 */
export interface EmergencyContactInvitation {
  contactName: string;
  /**
   * First name only, or "An IsanoMed patient".
   */
  patientFirstName: string;
  relationship: string | null;
}
/**
 * This interface was referenced by `IsanoMedPatientHealthRecordsVersion1`'s JSON-Schema
 * via the `definition` "EmergencyContactResponse".
 */
export interface EmergencyContactResponse {
  status: "verified" | "declined";
}
/**
 * This interface was referenced by `IsanoMedPatientHealthRecordsVersion1`'s JSON-Schema
 * via the `definition` "RemovedResult".
 */
export interface RemovedResult {
  removed: true;
}
/**
 * This interface was referenced by `IsanoMedPatientHealthRecordsVersion1`'s JSON-Schema
 * via the `definition` "TimelineEvent".
 */
export interface TimelineEvent {
  /**
   * <kind>:<record id>; unique and stable.
   */
  id: string;
  kind:
    | "appointment"
    | "consultation"
    | "measurement"
    | "symptom_checkin"
    | "care_plan"
    | "condition"
    | "allergy"
    | "medication"
    | "lifestyle";
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  occurredAt: string;
  title: string;
  detail: string | null;
  /**
   * Who recorded it: patient, clinician, import or booking.
   */
  source: string;
  /**
   * An app path, e.g. /patient/appointments.
   */
  link: string | null;
}
/**
 * This interface was referenced by `IsanoMedPatientHealthRecordsVersion1`'s JSON-Schema
 * via the `definition` "TimelinePage".
 */
export interface TimelinePage {
  /**
   * @maxItems 100
   */
  events: TimelineEvent[];
  /**
   * Pass as ?before= for the next page; null on the last page.
   */
  nextBefore: string | null;
}
/**
 * This interface was referenced by `IsanoMedPatientHealthRecordsVersion1`'s JSON-Schema
 * via the `definition` "AccessEvent".
 */
export interface AccessEvent {
  id: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  at: string;
  /**
   * "Dr. <name>", the person's name, "IsanoMed administrator" or "Unknown user". Admins are never named.
   */
  who: string;
  /**
   * The account type of whoever acted, or "unknown".
   */
  role: string;
  /**
   * Plain-language description, e.g. "Viewed your allergies".
   */
  what: string;
  outcome: "allowed" | "refused" | "in progress";
}
/**
 * What IsanoMed holds about the signed-in patient: counts and dates only.
 *
 * This interface was referenced by `IsanoMedPatientHealthRecordsVersion1`'s JSON-Schema
 * via the `definition` "MyData".
 */
export interface MyData {
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  generatedAt: string;
  categories: {
    id: MyDataCategory;
    count: number;
    lastUpdatedAt: string | null;
  }[];
  consents: {
    purpose: string;
    status: "granted" | "withdrawn" | "never";
    updatedAt: string | null;
  }[];
  access: {
    last30Days: number;
    /**
     * @maxItems 5
     */
    latest:
      | []
      | [
          {
            /**
             * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
             */
            at: string;
            actorRole: string;
            action: string;
          }
        ]
      | [
          {
            /**
             * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
             */
            at: string;
            actorRole: string;
            action: string;
          },
          {
            /**
             * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
             */
            at: string;
            actorRole: string;
            action: string;
          }
        ]
      | [
          {
            /**
             * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
             */
            at: string;
            actorRole: string;
            action: string;
          },
          {
            /**
             * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
             */
            at: string;
            actorRole: string;
            action: string;
          },
          {
            /**
             * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
             */
            at: string;
            actorRole: string;
            action: string;
          }
        ]
      | [
          {
            /**
             * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
             */
            at: string;
            actorRole: string;
            action: string;
          },
          {
            /**
             * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
             */
            at: string;
            actorRole: string;
            action: string;
          },
          {
            /**
             * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
             */
            at: string;
            actorRole: string;
            action: string;
          },
          {
            /**
             * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
             */
            at: string;
            actorRole: string;
            action: string;
          }
        ]
      | [
          {
            /**
             * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
             */
            at: string;
            actorRole: string;
            action: string;
          },
          {
            /**
             * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
             */
            at: string;
            actorRole: string;
            action: string;
          },
          {
            /**
             * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
             */
            at: string;
            actorRole: string;
            action: string;
          },
          {
            /**
             * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
             */
            at: string;
            actorRole: string;
            action: string;
          },
          {
            /**
             * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
             */
            at: string;
            actorRole: string;
            action: string;
          }
        ];
  };
  ai: {
    runs: number;
    lastRunAt: string | null;
    consent: "granted" | "withdrawn" | "never";
  };
  sharing: {
    analytics: "pseudonymised";
    note: string;
  };
  retention: {
    status: "draft" | "approved";
    note: string;
  };
}
