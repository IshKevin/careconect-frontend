/* Generated from isanomed-contracts by scripts/generate.mjs. Do not edit; change the schema and run `npm run generate`. */
/**
 * How the source recorded the reading: by the device on its own (automatic), during a session the user started (active), typed into the other app (manual_entry), or not said (unknown).
 *
 * This interface was referenced by `IsanoMedDeviceReadingsTrendFindingsSensorAlertsAndDocumentExtractionVersion1`'s JSON-Schema
 * via the `definition` "ReadingQuality".
 */
export type ReadingQuality = "automatic" | "active" | "manual_entry" | "unknown";
/**
 * This interface was referenced by `IsanoMedDeviceReadingsTrendFindingsSensorAlertsAndDocumentExtractionVersion1`'s JSON-Schema
 * via the `definition` "SensorEventKind".
 */
export type SensorEventKind = "fall" | "no_response";

/**
 * PB07 device readings, EM17 trend findings, EM18 sensor alerts (exploration) and AI11 document extraction. See README.md in this folder.
 */
export interface IsanoMedDeviceReadingsTrendFindingsSensorAlertsAndDocumentExtractionVersion1 {
  [k: string]: unknown | undefined;
}
/**
 * PB07: one approved integration and what the patient turned on. Only approved integrations are listed (an owner decision, APPROVED_DEVICE_INTEGRATIONS).
 *
 * This interface was referenced by `IsanoMedDeviceReadingsTrendFindingsSensorAlertsAndDocumentExtractionVersion1`'s JSON-Schema
 * via the `definition` "DeviceIntegration".
 */
export interface DeviceIntegration {
  integration: string;
  label: string;
  readingTypes: {
    type:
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
    label: string;
  }[];
  enabledTypes: (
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
    | "body_fat"
  )[];
}
/**
 * This interface was referenced by `IsanoMedDeviceReadingsTrendFindingsSensorAlertsAndDocumentExtractionVersion1`'s JSON-Schema
 * via the `definition` "DeviceIntegrations".
 */
export interface DeviceIntegrations {
  integrations: DeviceIntegration[];
}
/**
 * This interface was referenced by `IsanoMedDeviceReadingsTrendFindingsSensorAlertsAndDocumentExtractionVersion1`'s JSON-Schema
 * via the `definition` "DeviceImportUpdate".
 */
export interface DeviceImportUpdate {
  /**
   * The reading types this integration may import. Empty turns importing off.
   *
   * @maxItems 20
   */
  readingTypes:
    | []
    | [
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
        | "body_fat"
      ]
    | [
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        )
      ]
    | [
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        )
      ]
    | [
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        )
      ]
    | [
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        )
      ]
    | [
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        )
      ]
    | [
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        )
      ]
    | [
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        )
      ]
    | [
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        )
      ]
    | [
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        )
      ]
    | [
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        )
      ]
    | [
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        )
      ]
    | [
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        )
      ]
    | [
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        )
      ]
    | [
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        )
      ]
    | [
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        )
      ]
    | [
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        )
      ]
    | [
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        )
      ]
    | [
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        )
      ]
    | [
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        ),
        (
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
          | "body_fat"
        )
      ];
}
/**
 * This interface was referenced by `IsanoMedDeviceReadingsTrendFindingsSensorAlertsAndDocumentExtractionVersion1`'s JSON-Schema
 * via the `definition` "DeviceImportSettings".
 */
export interface DeviceImportSettings {
  integration: string;
  enabledTypes: (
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
    | "body_fat"
  )[];
}
/**
 * This interface was referenced by `IsanoMedDeviceReadingsTrendFindingsSensorAlertsAndDocumentExtractionVersion1`'s JSON-Schema
 * via the `definition` "ImportedReading".
 */
export interface ImportedReading {
  /**
   * The source's own id for the reading. A reading sent again with the same id is saved once.
   */
  deviceReadingId: string;
  type:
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
  value: number;
  value2?: number;
  unit: string;
  /**
   * When the reading was taken (not when it was sent).
   */
  measuredAt: string;
  device?: string | null;
  app?: string | null;
  quality: ReadingQuality;
  confidence?: number | null;
}
/**
 * PB07: readings read on the phone from an approved integration, only for the types the patient turned on.
 *
 * This interface was referenced by `IsanoMedDeviceReadingsTrendFindingsSensorAlertsAndDocumentExtractionVersion1`'s JSON-Schema
 * via the `definition` "ReadingImportRequest".
 */
export interface ReadingImportRequest {
  integration: string;
  /**
   * @minItems 1
   * @maxItems 200
   */
  readings: [ImportedReading, ...ImportedReading[]];
}
/**
 * Each reading goes through the same checks and vital-sign rules as a typed one; an urgent one opens or joins an emergency case as usual.
 *
 * This interface was referenced by `IsanoMedDeviceReadingsTrendFindingsSensorAlertsAndDocumentExtractionVersion1`'s JSON-Schema
 * via the `definition` "ReadingImportResult".
 */
export interface ReadingImportResult {
  imported: number;
  duplicates: number;
  rejected: number;
  emergencyCaseId: string | null;
  results: {
    deviceReadingId: string;
    status: "imported" | "duplicate" | "rejected";
    measurementId?: string;
    flag?: string;
    reason?: string;
  }[];
}
/**
 * This interface was referenced by `IsanoMedDeviceReadingsTrendFindingsSensorAlertsAndDocumentExtractionVersion1`'s JSON-Schema
 * via the `definition` "TrendReading".
 */
export interface TrendReading {
  measurementId: string;
  value: number;
  value2: number | null;
  unit: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  measuredAt: string;
  source: string;
}
/**
 * EM17: possible deterioration across readings, for the care team to review. Never an emergency; not shown to the patient.
 *
 * This interface was referenced by `IsanoMedDeviceReadingsTrendFindingsSensorAlertsAndDocumentExtractionVersion1`'s JSON-Schema
 * via the `definition` "TrendFinding".
 */
export interface TrendFinding {
  findingId: string;
  patientUserId: string;
  patientName?: string;
  ruleSet: string;
  ruleId: string;
  measurementType:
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
  label: string;
  /**
   * Text for the care team from the rule set. Not shown to patients.
   */
  summary: string;
  readings: TrendReading[];
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  firstMeasuredAt: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  lastMeasuredAt: string;
  status: "open" | "reviewed" | "dismissed";
  reviewedBy: string | null;
  reviewedAt: string | null;
  reviewNote: string | null;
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
 * This interface was referenced by `IsanoMedDeviceReadingsTrendFindingsSensorAlertsAndDocumentExtractionVersion1`'s JSON-Schema
 * via the `definition` "TrendFindingList".
 */
export interface TrendFindingList {
  /**
   * False where the trend rules are not approved (production with drafts refused): nothing is detected.
   */
  available: boolean;
  ruleSet: string | null;
  draft: boolean;
  message: string | null;
  findings: TrendFinding[];
}
/**
 * This interface was referenced by `IsanoMedDeviceReadingsTrendFindingsSensorAlertsAndDocumentExtractionVersion1`'s JSON-Schema
 * via the `definition` "TrendReviewRequest".
 */
export interface TrendReviewRequest {
  outcome: "reviewed" | "dismissed";
  note?: string;
}
/**
 * EM18 (exploration): the patient's fall and no-response alert settings.
 *
 * This interface was referenced by `IsanoMedDeviceReadingsTrendFindingsSensorAlertsAndDocumentExtractionVersion1`'s JSON-Schema
 * via the `definition` "SensorAlertSettings".
 */
export interface SensorAlertSettings {
  /**
   * Show the toggle only when true. Off everywhere by default; production never offers it without an approval of measured performance.
   */
  available: boolean;
  enabled: boolean;
  /**
   * False during a trial: events are recorded but nobody is alerted.
   */
  alertsActive: boolean;
  kinds: SensorEventKind[];
  message: string;
}
/**
 * This interface was referenced by `IsanoMedDeviceReadingsTrendFindingsSensorAlertsAndDocumentExtractionVersion1`'s JSON-Schema
 * via the `definition` "SensorAlertUpdate".
 */
export interface SensorAlertUpdate {
  enabled: boolean;
}
/**
 * This interface was referenced by `IsanoMedDeviceReadingsTrendFindingsSensorAlertsAndDocumentExtractionVersion1`'s JSON-Schema
 * via the `definition` "SensorEventRequest".
 */
export interface SensorEventRequest {
  clientEventId: string;
  kind: SensorEventKind;
  occurredAt: string;
  confidence?: number | null;
  /**
   * The patient answered 'I am OK' before the event was sent.
   */
  cancelledByPatient?: boolean;
  device?: string | null;
}
/**
 * This interface was referenced by `IsanoMedDeviceReadingsTrendFindingsSensorAlertsAndDocumentExtractionVersion1`'s JSON-Schema
 * via the `definition` "SensorEventResult".
 */
export interface SensorEventResult {
  eventId: string;
  clientEventId: string;
  kind: SensorEventKind;
  outcome: "below_threshold" | "cancelled_by_patient" | "not_approved" | "alert_raised" | "alert_failed";
  caseId: string | null;
  message: string;
}
/**
 * This interface was referenced by `IsanoMedDeviceReadingsTrendFindingsSensorAlertsAndDocumentExtractionVersion1`'s JSON-Schema
 * via the `definition` "ExtractionReviewer".
 */
export interface ExtractionReviewer {
  userId: string;
  name: string | null;
  role: string | null;
}
/**
 * AI11: one suggestion read from a document, with its source. Added to the record only when accepted.
 *
 * This interface was referenced by `IsanoMedDeviceReadingsTrendFindingsSensorAlertsAndDocumentExtractionVersion1`'s JSON-Schema
 * via the `definition` "ExtractionItem".
 */
export interface ExtractionItem {
  itemId: string;
  documentId: string;
  kind: string;
  kindLabel: string;
  text: string;
  detail: string | null;
  page: number;
  sourceQuote: string;
  /**
   * True when the quote was found on that page's text layer; false for photos (compare with the picture).
   */
  quoteChecked: boolean;
  status: "unverified" | "accepted" | "rejected";
  acceptedText: string | null;
  acceptedDetail: string | null;
  reviewedBy: ExtractionReviewer | null;
  reviewedAt: string | null;
  reviewNote: string | null;
  recordKind: "medication" | "allergy" | "history" | null;
  recordId: string | null;
}
/**
 * This interface was referenced by `IsanoMedDeviceReadingsTrendFindingsSensorAlertsAndDocumentExtractionVersion1`'s JSON-Schema
 * via the `definition` "DocumentExtraction".
 */
export interface DocumentExtraction {
  extractionId: string;
  documentId: string;
  status: "completed" | "failed";
  message: string | null;
  listVersion: string;
  pages: number | null;
  textLayer: boolean | null;
  notice: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  items: ExtractionItem[];
}
/**
 * This interface was referenced by `IsanoMedDeviceReadingsTrendFindingsSensorAlertsAndDocumentExtractionVersion1`'s JSON-Schema
 * via the `definition` "DocumentExtractionList".
 */
export interface DocumentExtractionList {
  available: boolean;
  draft: boolean;
  kinds: {
    kind: string;
    label: string;
  }[];
  message: string | null;
  patientUserId: string;
  extractions: DocumentExtraction[];
}
/**
 * This interface was referenced by `IsanoMedDeviceReadingsTrendFindingsSensorAlertsAndDocumentExtractionVersion1`'s JSON-Schema
 * via the `definition` "DocumentExtractionStarted".
 */
export interface DocumentExtractionStarted {
  available: boolean;
  draft: boolean;
  kinds: {
    kind: string;
    label: string;
  }[];
  message: string | null;
  patientUserId: string;
  extraction: DocumentExtraction;
}
/**
 * This interface was referenced by `IsanoMedDeviceReadingsTrendFindingsSensorAlertsAndDocumentExtractionVersion1`'s JSON-Schema
 * via the `definition` "DocumentExtractionRequest".
 */
export interface DocumentExtractionRequest {
  language?: "en" | "rw";
}
/**
 * This interface was referenced by `IsanoMedDeviceReadingsTrendFindingsSensorAlertsAndDocumentExtractionVersion1`'s JSON-Schema
 * via the `definition` "ExtractionReviewRequest".
 */
export interface ExtractionReviewRequest {
  decision: "accept" | "reject";
  /**
   * Corrected wording; the AI's text is kept as well.
   */
  text?: string;
  detail?: string | null;
  note?: string;
}
/**
 * This interface was referenced by `IsanoMedDeviceReadingsTrendFindingsSensorAlertsAndDocumentExtractionVersion1`'s JSON-Schema
 * via the `definition` "ExtractionQueue".
 */
export interface ExtractionQueue {
  available: boolean;
  draft: boolean;
  kinds: {
    kind: string;
    label: string;
  }[];
  message: string | null;
  documents: {
    documentId: string;
    title: string;
    patientUserId: string;
    patientName: string;
    items: ExtractionItem[];
  }[];
}
