/* Generated from isanomed-contracts by scripts/generate.mjs. Do not edit; change the schema and run `npm run generate`. */
/**
 * The partner's own reference for this answer. Required: IsanoMed records it as the proof of the answer.
 *
 * This interface was referenced by `IsanoMedPartnerIntegrationsVersion1`'s JSON-Schema
 * via the `definition` "Reference".
 */
export type Reference = string;
/**
 * This interface was referenced by `IsanoMedPartnerIntegrationsVersion1`'s JSON-Schema
 * via the `definition` "Date".
 */
export type Date = string;
/**
 * This interface was referenced by `IsanoMedPartnerIntegrationsVersion1`'s JSON-Schema
 * via the `definition` "Uuid".
 */
export type Uuid = string;
/**
 * Partner to IsanoMed: POST /api/v1/integrations/emergency/{partnerId}/events, signed the same way.
 *
 * This interface was referenced by `IsanoMedPartnerIntegrationsVersion1`'s JSON-Schema
 * via the `definition` "DispatchEvent".
 */
export type DispatchEvent = {
  [k: string]: unknown | undefined;
};

/**
 * Messages between IsanoMed and approved outside partners: insurers' eligibility services, identity providers and emergency responders. See README.md in this folder for signing, endpoints and rules.
 */
export interface IsanoMedPartnerIntegrationsVersion1 {
  [k: string]: unknown | undefined;
}
/**
 * POST {endpoint}/eligibility
 *
 * This interface was referenced by `IsanoMedPartnerIntegrationsVersion1`'s JSON-Schema
 * via the `definition` "EligibilityRequest".
 */
export interface EligibilityRequest {
  requestId: Uuid;
  memberNumber: string;
  policyNumber?: string | null;
  serviceDate: Date;
}
/**
 * This interface was referenced by `IsanoMedPartnerIntegrationsVersion1`'s JSON-Schema
 * via the `definition` "EligibilityResponse".
 */
export interface EligibilityResponse {
  result: "eligible" | "not_eligible" | "unknown";
  reference: Reference;
  coveredFrom?: Date | null;
  coveredTo?: Date | null;
}
/**
 * POST {endpoint}/identity
 *
 * This interface was referenced by `IsanoMedPartnerIntegrationsVersion1`'s JSON-Schema
 * via the `definition` "IdentityRequest".
 */
export interface IdentityRequest {
  requestId: Uuid;
  documentType: "national_id" | "passport" | "refugee_id";
  documentNumber: string;
  firstName: string;
  lastName: string;
  dateOfBirth?: Date | null;
}
/**
 * This interface was referenced by `IsanoMedPartnerIntegrationsVersion1`'s JSON-Schema
 * via the `definition` "IdentityResponse".
 */
export interface IdentityResponse {
  result: "verified" | "not_matched";
  reference: Reference;
}
/**
 * POST {endpoint}/dispatch
 *
 * This interface was referenced by `IsanoMedPartnerIntegrationsVersion1`'s JSON-Schema
 * via the `definition` "DispatchRequest".
 */
export interface DispatchRequest {
  requestId: Uuid;
  dispatchId: Uuid;
  level: string;
  /**
   * The latest location the patient shared, as IsanoMed stores it (latitude, longitude, accuracy, address text when given).
   */
  location: {} | null;
  contactPhone: string | null;
  sex: "male" | "female" | null;
  callbackUrl: string | null;
}
/**
 * 'received' only means the request arrived. It does NOT mean help was sent: that needs a dispatch_confirmed event.
 *
 * This interface was referenced by `IsanoMedPartnerIntegrationsVersion1`'s JSON-Schema
 * via the `definition` "DispatchResponse".
 */
export interface DispatchResponse {
  status: "received" | "declined";
  /**
   * The partner's own reference for this answer. Required: IsanoMed records it as the proof of the answer.
   */
  reference?: string;
}
/**
 * POST {endpoint}/dispatch/cancel
 *
 * This interface was referenced by `IsanoMedPartnerIntegrationsVersion1`'s JSON-Schema
 * via the `definition` "DispatchCancelRequest".
 */
export interface DispatchCancelRequest {
  requestId: Uuid;
  dispatchId: Uuid;
  reason: string;
}
