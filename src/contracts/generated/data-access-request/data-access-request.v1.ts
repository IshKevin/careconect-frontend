/* Generated from isanomed-contracts by scripts/generate.mjs. Do not edit; change the schema and run `npm run generate`. */
/**
 * pending until a data steward decides. Approved access ends at expiresAt; there is no separate 'expired' status.
 *
 * This interface was referenced by `IsanoMedDatasetAccessRequestsVersion1`'s JSON-Schema
 * via the `definition` "AccessRequestStatus".
 */
export type AccessRequestStatus = "pending" | "approved" | "rejected" | "withdrawn" | "revoked";
/**
 * Catalogue id of a dataset, <layer>.<table>, e.g. 'staging.patients'.
 *
 * This interface was referenced by `IsanoMedDatasetAccessRequestsVersion1`'s JSON-Schema
 * via the `definition` "DatasetId".
 */
export type DatasetId = string;
/**
 * This interface was referenced by `IsanoMedDatasetAccessRequestsVersion1`'s JSON-Schema
 * via the `definition` "RiskLevel".
 */
export type RiskLevel = "low" | "medium" | "high";
/**
 * GET /v1/access-requests: newest first, at most 200, no pagination.
 *
 * This interface was referenced by `IsanoMedDatasetAccessRequestsVersion1`'s JSON-Schema
 * via the `definition` "AccessRequestList".
 */
export type AccessRequestList = AccessRequest[];

/**
 * Requests for time-limited access to restricted (record-level, pseudonymous) datasets in the data platform: request, decide, withdraw, revoke. Every success is wrapped in the common SuccessEnvelope ({success: true, data}); `data` is the def named for the endpoint. See README.md in this folder.
 */
export interface IsanoMedDatasetAccessRequestsVersion1 {
  [k: string]: unknown | undefined;
}
/**
 * Re-identification risk assessed when the request is made, and again when it is approved (k-anonymity over the dataset's quasi-identifiers, including what it can be joined to). Non-restricted data gets only level 'low' and a note; data with no quasi-identifiers gets level 'medium' with kAnonymity null. `acknowledged` is added on approval.
 *
 * This interface was referenced by `IsanoMedDatasetAccessRequestsVersion1`'s JSON-Schema
 * via the `definition` "Risk".
 */
export interface Risk {
  level: RiskLevel;
  /**
   * Size of the smallest group of people sharing the same quasi-identifiers.
   */
  kAnonymity?: number | null;
  threshold?: number;
  people?: number;
  groupsBelowThreshold?: number;
  shareOfPeopleInSmallGroups?: number;
  quasiIdentifiers?: string[];
  note: string;
  /**
   * Set when approved: whether the steward confirmed they reviewed a high risk.
   */
  acknowledged?: boolean;
}
/**
 * One access request as every access-request endpoint returns it.
 *
 * This interface was referenced by `IsanoMedDatasetAccessRequestsVersion1`'s JSON-Schema
 * via the `definition` "AccessRequest".
 */
export interface AccessRequest {
  requestId: string;
  /**
   * IsanoMed user id of the requester.
   */
  userId: string;
  dataset: DatasetId;
  purpose: string;
  /**
   * New requests allow 1 to 180; the table accepts up to 365.
   */
  durationDays: number;
  status: AccessRequestStatus;
  risk: Risk | null;
  /**
   * The steward who approved or rejected it. Not set by withdraw or revoke.
   */
  decidedBy: string | null;
  decidedAt: string | null;
  /**
   * Steward's note on approval or rejection; on revoke, replaced by the revoke reason.
   */
  decisionNote: string | null;
  /**
   * Set on approval (decision time + durationDays); set to the revoke time on revoke.
   */
  expiresAt: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
}
/**
 * Query parameters of GET /v1/access-requests. scope=all needs the decide_access permission; any other scope value means 'mine'. status is not validated: an unknown value simply matches nothing.
 *
 * This interface was referenced by `IsanoMedDatasetAccessRequestsVersion1`'s JSON-Schema
 * via the `definition` "AccessRequestListQuery".
 */
export interface AccessRequestListQuery {
  scope?: "mine" | "all";
  status?: AccessRequestStatus;
}
/**
 * POST /v1/access-requests. Only restricted datasets can be requested; the caller needs the query permission and may have only one pending request per dataset.
 *
 * This interface was referenced by `IsanoMedDatasetAccessRequestsVersion1`'s JSON-Schema
 * via the `definition` "CreateAccessRequestRequest".
 */
export interface CreateAccessRequestRequest {
  dataset: DatasetId;
  /**
   * At least 20 characters after trimming; stored trimmed.
   */
  purpose: string;
  durationDays: number;
}
/**
 * POST /v1/access-requests/:requestId/decide. A note of at least 5 characters is required to reject. Approving a request whose risk (re-assessed now) is high needs riskAcknowledged: true.
 *
 * This interface was referenced by `IsanoMedDatasetAccessRequestsVersion1`'s JSON-Schema
 * via the `definition` "DecideAccessRequestRequest".
 */
export interface DecideAccessRequestRequest {
  decision: "approve" | "reject";
  note?: string | null;
  riskAcknowledged?: boolean;
}
/**
 * POST /v1/access-requests/:requestId/revoke. Only approved access can be revoked; the reason replaces decisionNote.
 *
 * This interface was referenced by `IsanoMedDatasetAccessRequestsVersion1`'s JSON-Schema
 * via the `definition` "RevokeAccessRequestRequest".
 */
export interface RevokeAccessRequestRequest {
  /**
   * Why access is revoked; at least 5 characters after trimming.
   */
  note: string;
}
