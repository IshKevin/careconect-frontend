/* Generated from isanomed-contracts by scripts/generate.mjs. Do not edit; change the schema and run `npm run generate`. */
/**
 * privacy_notice cannot be withdrawn; the others can.
 *
 * This interface was referenced by `IsanoMedPatientConsentVersion1`'s JSON-Schema
 * via the `definition` "ConsentPurpose".
 */
export type ConsentPurpose = "privacy_notice" | "telemedicine" | "ai_assistance" | "research_analytics" | "marketing";
/**
 * This interface was referenced by `IsanoMedPatientConsentVersion1`'s JSON-Schema
 * via the `definition` "ConsentDecision".
 */
export type ConsentDecision = "granted" | "withdrawn";

/**
 * Consent per purpose (privacy notice, video consultations, AI assistance, research, marketing): current state, history, grant and withdraw (/patient/consents). See README.md in this folder.
 */
export interface IsanoMedPatientConsentVersion1 {
  [k: string]: unknown | undefined;
}
/**
 * This interface was referenced by `IsanoMedPatientConsentVersion1`'s JSON-Schema
 * via the `definition` "ConsentDecisionRequest".
 */
export interface ConsentDecisionRequest {
  decision: ConsentDecision;
}
/**
 * The patient's current choice for one purpose. needsReview: granted on an older wording.
 *
 * This interface was referenced by `IsanoMedPatientConsentVersion1`'s JSON-Schema
 * via the `definition` "ConsentState".
 */
export interface ConsentState {
  purpose: ConsentPurpose;
  title: string;
  description: string;
  /**
   * What the backend does without this consent.
   */
  enforced: string;
  withdrawable: boolean;
  /**
   * The current wording's version.
   */
  currentVersion: string;
  status: "granted" | "withdrawn" | "not_set";
  /**
   * The wording version of the latest decision; null when never decided.
   */
  agreedVersion: string | null;
  recordedAt: string | null;
  needsReview: boolean;
}
/**
 * This interface was referenced by `IsanoMedPatientConsentVersion1`'s JSON-Schema
 * via the `definition` "ConsentHistoryItem".
 */
export interface ConsentHistoryItem {
  consentId: string;
  purpose: ConsentPurpose;
  status: ConsentDecision;
  policyVersion: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  recordedAt: string;
}
