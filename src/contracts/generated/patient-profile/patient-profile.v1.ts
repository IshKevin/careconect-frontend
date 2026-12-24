/* Generated from isanomed-contracts by scripts/generate.mjs. Do not edit; change the schema and run `npm run generate`. */
/**
 * This interface was referenced by `IsanoMedPatientProfileAndPreferencesVersion1`'s JSON-Schema
 * via the `definition` "BloodType".
 */
export type BloodType = "A+" | "A-" | "B+" | "B-" | "AB+" | "AB-" | "O+" | "O-";

/**
 * The patient record (medical record number, blood type, height, weight, insurance text fields) and the patient's preferences (/patient/profile, /patient/preferences). See README.md in this folder.
 */
export interface IsanoMedPatientProfileAndPreferencesVersion1 {
  [k: string]: unknown | undefined;
}
/**
 * Creates the patient record on first use (with a medical record number and default preferences), otherwise changes only the fields sent.
 *
 * This interface was referenced by `IsanoMedPatientProfileAndPreferencesVersion1`'s JSON-Schema
 * via the `definition` "PatientProfileRequest".
 */
export interface PatientProfileRequest {
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  emergencyContactRelationship?: string;
  bloodType?: BloodType;
  /**
   * Centimetres.
   */
  height?: number;
  /**
   * Kilograms.
   */
  weight?: number;
  insuranceProvider?: string;
  insurancePolicyNumber?: string;
  insuranceGroupNumber?: string;
  preferredPharmacy?: string;
}
/**
 * The patient record joined with the account and name.
 *
 * This interface was referenced by `IsanoMedPatientProfileAndPreferencesVersion1`'s JSON-Schema
 * via the `definition` "PatientProfile".
 */
export interface PatientProfile {
  patientId: string;
  medicalRecordNumber: string;
  emergencyContactName: string | null;
  emergencyContactPhone: string | null;
  emergencyContactRelationship: string | null;
  bloodType: BloodType | null;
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
/**
 * This interface was referenced by `IsanoMedPatientProfileAndPreferencesVersion1`'s JSON-Schema
 * via the `definition` "PatientPreferences".
 */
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
 * Only the fields sent change. Consent choices are not preferences: see the consent contract.
 *
 * This interface was referenced by `IsanoMedPatientProfileAndPreferencesVersion1`'s JSON-Schema
 * via the `definition` "PatientPreferencesRequest".
 */
export interface PatientPreferencesRequest {
  preferredCommunicationMethod?: "email" | "sms" | "phone" | "app_notification";
  /**
   * Hours before, 1 hour to 1 week.
   */
  appointmentReminderTiming?: number;
  appointmentReminders?: boolean;
  language?: "en" | "rw" | "fr";
  textSize?: "normal" | "large" | "larger";
  notifyContactsInEmergency?: boolean;
}
