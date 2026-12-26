/* Generated from isanomed-contracts by scripts/generate.mjs. Do not edit; change the schema and run `npm run generate`. */
/**
 * This interface was referenced by `IsanoMedMeasurementsSymptomCheckInsAndCarePlansVersion1`'s JSON-Schema
 * via the `definition` "MeasurementTypeKey".
 */
export type MeasurementTypeKey =
  | "blood_pressure"
  | "heart_rate"
  | "temperature"
  | "oxygen_saturation"
  | "blood_glucose"
  | "respiratory_rate"
  | "weight"
  | "height"
  | "resting_heart_rate"
  | "heart_rate_variability"
  | "steps"
  | "active_minutes"
  | "sleep_duration"
  | "body_fat";
/**
 * This interface was referenced by `IsanoMedMeasurementsSymptomCheckInsAndCarePlansVersion1`'s JSON-Schema
 * via the `definition` "WarningSignKey".
 */
export type WarningSignKey =
  "chest_pain" | "difficulty_breathing" | "fainting" | "severe_bleeding" | "stroke_signs" | "confusion" | "seizure";
/**
 * This interface was referenced by `IsanoMedMeasurementsSymptomCheckInsAndCarePlansVersion1`'s JSON-Schema
 * via the `definition` "Trend".
 */
export type Trend = "new" | "better" | "same" | "worse";
/**
 * This interface was referenced by `IsanoMedMeasurementsSymptomCheckInsAndCarePlansVersion1`'s JSON-Schema
 * via the `definition` "CarePlanStatus".
 */
export type CarePlanStatus = "active" | "completed" | "cancelled";

/**
 * Manual measurements (blood pressure, glucose and others), symptom check-ins with warning signs, and doctor-written care plans with versions. See README.md in this folder.
 */
export interface IsanoMedMeasurementsSymptomCheckInsAndCarePlansVersion1 {
  [k: string]: unknown | undefined;
}
/**
 * This interface was referenced by `IsanoMedMeasurementsSymptomCheckInsAndCarePlansVersion1`'s JSON-Schema
 * via the `definition` "MeasurementTypeInfo".
 */
export interface MeasurementTypeInfo {
  type: MeasurementTypeKey;
  label: string;
  /**
   * Allowed units; flags are worked out in the first.
   *
   * @minItems 1
   */
  units: [string, ...string[]];
  twoValues: boolean;
  /**
   * Physically possible range in the first unit; values outside it are refused (400).
   */
  limits?: {
    min: number;
    max: number;
  };
  /**
   * The Android Health Connect record type this reading maps to, or null.
   */
  healthConnect?: string | null;
}
/**
 * The unit must be one the type allows; impossible values are refused (400).
 *
 * This interface was referenced by `IsanoMedMeasurementsSymptomCheckInsAndCarePlansVersion1`'s JSON-Schema
 * via the `definition` "MeasurementCreateRequest".
 */
export interface MeasurementCreateRequest {
  type: MeasurementTypeKey;
  value: number;
  unit: string;
  /**
   * With an offset. Not more than 10 minutes ahead, not more than 5 years ago.
   */
  measuredAt: string;
  /**
   * Blood pressure only: diastolic, lower than value.
   */
  value2?: number;
  notes?: string;
  /**
   * Made by the app for a reading saved while offline. Sending the same ID again returns the reading already saved instead of adding a second one; a different reading under an ID already used is refused (409).
   */
  clientRecordId?: string;
  /**
   * Patient app only: how the patient captured the reading (default manual). Stored as captureMethod.
   */
  source?: "manual" | "photo" | "phone_sensor";
  /**
   * Patient app only: required with source photo (the reading photo it was read from), refused otherwise.
   */
  fileId?: string;
}
/**
 * This interface was referenced by `IsanoMedMeasurementsSymptomCheckInsAndCarePlansVersion1`'s JSON-Schema
 * via the `definition` "Measurement".
 */
export interface Measurement {
  measurementId: string;
  type: MeasurementTypeKey;
  /**
   * Display name of the type, e.g. "Blood pressure".
   */
  label: string;
  /**
   * Blood pressure: systolic.
   */
  value: number;
  /**
   * Blood pressure: diastolic; null for every other type.
   */
  value2: number | null;
  unit: string;
  /**
   * low/high: outside the usual adult range; urgent: matched the approved vital-sign rules; unassessed: a child's reading (adult ranges are not applied).
   */
  flag: "normal" | "low" | "high" | "urgent" | "unassessed";
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  measuredAt: string;
  source: "patient" | "clinician" | "import";
  notes: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  /**
   * PB07: where an imported reading came from; null for readings typed in.
   */
  imported?: {
    integration: string;
    device: string | null;
    app: string | null;
    deviceReadingId: string | null;
    receivedAt: string | null;
    quality: string | null;
    confidence: number | null;
  } | null;
  /**
   * How the reading was captured (Isano). null for older readings and clinician readings.
   */
  captureMethod?: "manual" | "photo" | "health_connect" | "apple_health" | "phone_sensor" | null;
  /**
   * The stored photo a photo reading was read from.
   */
  sourceFileId?: string | null;
}
/**
 * This interface was referenced by `IsanoMedMeasurementsSymptomCheckInsAndCarePlansVersion1`'s JSON-Schema
 * via the `definition` "MeasurementCreated".
 */
export interface MeasurementCreated {
  measurementId: string;
  type: MeasurementTypeKey;
  /**
   * Display name of the type, e.g. "Blood pressure".
   */
  label: string;
  /**
   * Blood pressure: systolic.
   */
  value: number;
  /**
   * Blood pressure: diastolic; null for every other type.
   */
  value2: number | null;
  unit: string;
  /**
   * low/high: outside the usual adult range; urgent: matched the approved vital-sign rules; unassessed: a child's reading (adult ranges are not applied).
   */
  flag: "normal" | "low" | "high" | "urgent" | "unassessed";
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  measuredAt: string;
  source: "patient" | "clinician";
  notes: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  /**
   * What to do; null for a normal reading.
   */
  advice: string | null;
  /**
   * Set when an urgent reading opened or joined an emergency case.
   */
  emergencyCaseId: string | null;
  /**
   * How the reading was captured (Isano). null for older readings and clinician readings.
   */
  captureMethod?: "manual" | "photo" | "health_connect" | "apple_health" | "phone_sensor" | null;
  /**
   * The stored photo a photo reading was read from.
   */
  sourceFileId?: string | null;
}
/**
 * This interface was referenced by `IsanoMedMeasurementsSymptomCheckInsAndCarePlansVersion1`'s JSON-Schema
 * via the `definition` "RemovedResult".
 */
export interface RemovedResult {
  removed: true;
}
/**
 * This interface was referenced by `IsanoMedMeasurementsSymptomCheckInsAndCarePlansVersion1`'s JSON-Schema
 * via the `definition` "WarningSign".
 */
export interface WarningSign {
  key: WarningSignKey;
  label: string;
}
/**
 * This interface was referenced by `IsanoMedMeasurementsSymptomCheckInsAndCarePlansVersion1`'s JSON-Schema
 * via the `definition` "SymptomCheckinCreateRequest".
 */
export interface SymptomCheckinCreateRequest {
  /**
   * @minItems 1
   * @maxItems 10
   */
  symptoms:
    | [string]
    | [string, string]
    | [string, string, string]
    | [string, string, string, string]
    | [string, string, string, string, string]
    | [string, string, string, string, string, string]
    | [string, string, string, string, string, string, string]
    | [string, string, string, string, string, string, string, string]
    | [string, string, string, string, string, string, string, string, string]
    | [string, string, string, string, string, string, string, string, string, string];
  severity: number;
  trend: Trend;
  /**
   * Not in the future.
   */
  startedOn?: string;
  /**
   * @maxItems 7
   */
  warningSigns?:
    | []
    | [WarningSignKey]
    | [WarningSignKey, WarningSignKey]
    | [WarningSignKey, WarningSignKey, WarningSignKey]
    | [WarningSignKey, WarningSignKey, WarningSignKey, WarningSignKey]
    | [WarningSignKey, WarningSignKey, WarningSignKey, WarningSignKey, WarningSignKey]
    | [WarningSignKey, WarningSignKey, WarningSignKey, WarningSignKey, WarningSignKey, WarningSignKey]
    | [WarningSignKey, WarningSignKey, WarningSignKey, WarningSignKey, WarningSignKey, WarningSignKey, WarningSignKey];
  notes?: string;
  /**
   * Made by the app for a check-in saved while offline. Sending the same ID again returns the check-in already saved instead of adding a second one; a different check-in under an ID already used is refused (409).
   */
  clientRecordId?: string;
}
/**
 * This interface was referenced by `IsanoMedMeasurementsSymptomCheckInsAndCarePlansVersion1`'s JSON-Schema
 * via the `definition` "SymptomCheckin".
 */
export interface SymptomCheckin {
  checkinId: string;
  patientUserId: string;
  /**
   * @minItems 1
   * @maxItems 10
   */
  symptoms:
    | [string]
    | [string, string]
    | [string, string, string]
    | [string, string, string, string]
    | [string, string, string, string, string]
    | [string, string, string, string, string, string]
    | [string, string, string, string, string, string, string]
    | [string, string, string, string, string, string, string, string]
    | [string, string, string, string, string, string, string, string, string]
    | [string, string, string, string, string, string, string, string, string, string];
  severity: number;
  startedOn: string | null;
  trend: Trend;
  /**
   * @maxItems 7
   */
  warningSigns:
    | []
    | [WarningSignKey]
    | [WarningSignKey, WarningSignKey]
    | [WarningSignKey, WarningSignKey, WarningSignKey]
    | [WarningSignKey, WarningSignKey, WarningSignKey, WarningSignKey]
    | [WarningSignKey, WarningSignKey, WarningSignKey, WarningSignKey, WarningSignKey]
    | [WarningSignKey, WarningSignKey, WarningSignKey, WarningSignKey, WarningSignKey, WarningSignKey]
    | [WarningSignKey, WarningSignKey, WarningSignKey, WarningSignKey, WarningSignKey, WarningSignKey, WarningSignKey];
  notes: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
}
/**
 * This interface was referenced by `IsanoMedMeasurementsSymptomCheckInsAndCarePlansVersion1`'s JSON-Schema
 * via the `definition` "SymptomCheckinCreated".
 */
export interface SymptomCheckinCreated {
  checkinId: string;
  patientUserId: string;
  /**
   * @minItems 1
   * @maxItems 10
   */
  symptoms:
    | [string]
    | [string, string]
    | [string, string, string]
    | [string, string, string, string]
    | [string, string, string, string, string]
    | [string, string, string, string, string, string]
    | [string, string, string, string, string, string, string]
    | [string, string, string, string, string, string, string, string]
    | [string, string, string, string, string, string, string, string, string]
    | [string, string, string, string, string, string, string, string, string, string];
  severity: number;
  startedOn: string | null;
  trend: Trend;
  /**
   * @maxItems 7
   */
  warningSigns:
    | []
    | [WarningSignKey]
    | [WarningSignKey, WarningSignKey]
    | [WarningSignKey, WarningSignKey, WarningSignKey]
    | [WarningSignKey, WarningSignKey, WarningSignKey, WarningSignKey]
    | [WarningSignKey, WarningSignKey, WarningSignKey, WarningSignKey, WarningSignKey]
    | [WarningSignKey, WarningSignKey, WarningSignKey, WarningSignKey, WarningSignKey, WarningSignKey]
    | [WarningSignKey, WarningSignKey, WarningSignKey, WarningSignKey, WarningSignKey, WarningSignKey, WarningSignKey];
  notes: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  urgent: boolean;
  /**
   * Decided by the approved red-flag rules; any warning sign counts as emergency when the rules cannot be loaded.
   */
  triageLevel: "information" | "watch" | "urgent" | "emergency";
  emergencyCaseId: string | null;
  /**
   * The number to call, from the platform settings (912 by default).
   */
  emergencyNumber: string;
  advice: string;
}
/**
 * The plan with its current approved version only.
 *
 * This interface was referenced by `IsanoMedMeasurementsSymptomCheckInsAndCarePlansVersion1`'s JSON-Schema
 * via the `definition` "CarePlan".
 */
export interface CarePlan {
  planId: string;
  title: string;
  status: CarePlanStatus;
  /**
   * The current approved version.
   */
  version: number;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  updatedAt: string;
  /**
   * @maxItems 20
   */
  goals:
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
  instructions: string;
  reviewDate: string | null;
  /**
   * null for version 1.
   */
  changeNote: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  approvedAt: string;
  doctorId: string;
  doctorSpecialty: string;
  doctorFirstName: string | null;
  doctorLastName: string | null;
}
/**
 * This interface was referenced by `IsanoMedMeasurementsSymptomCheckInsAndCarePlansVersion1`'s JSON-Schema
 * via the `definition` "CarePlanVersion".
 */
export interface CarePlanVersion {
  version: number;
  /**
   * @maxItems 20
   */
  goals:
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
  instructions: string;
  reviewDate: string | null;
  changeNote: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  approvedAt: string;
}
/**
 * This interface was referenced by `IsanoMedMeasurementsSymptomCheckInsAndCarePlansVersion1`'s JSON-Schema
 * via the `definition` "CarePlanCreateRequest".
 */
export interface CarePlanCreateRequest {
  title: string;
  /**
   * @maxItems 20
   */
  goals:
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
  instructions: string;
  /**
   * Not in the past.
   */
  reviewDate?: string | null;
}
/**
 * Makes a new approved version; earlier versions are kept.
 *
 * This interface was referenced by `IsanoMedMeasurementsSymptomCheckInsAndCarePlansVersion1`'s JSON-Schema
 * via the `definition` "CarePlanReviseRequest".
 */
export interface CarePlanReviseRequest {
  /**
   * @maxItems 20
   */
  goals:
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
  instructions: string;
  changeNote: string;
  title?: string;
  /**
   * Not in the past.
   */
  reviewDate?: string | null;
}
/**
 * This interface was referenced by `IsanoMedMeasurementsSymptomCheckInsAndCarePlansVersion1`'s JSON-Schema
 * via the `definition` "CarePlanStatusRequest".
 */
export interface CarePlanStatusRequest {
  status: "completed" | "cancelled";
}
