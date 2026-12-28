/* Generated from isanomed-contracts by scripts/generate.mjs. Do not edit; change the schema and run `npm run generate`. */
/**
 * in_progress until the response finishes; success for HTTP < 400, failed otherwise.
 *
 * This interface was referenced by `IsanoMedAuditEventsVersion1`'s JSON-Schema
 * via the `definition` "AuditOutcome".
 */
export type AuditOutcome = "in_progress" | "success" | "failed";

/**
 * Audit log entries as platform admins read them (raw rows), as facility admins read their facility's changes, and as patients read who accessed their record. See README.md in this folder: the admin endpoints answer WITHOUT the SuccessEnvelope.
 */
export interface IsanoMedAuditEventsVersion1 {
  [k: string]: unknown | undefined;
}
/**
 * The details column. Requests through the audit middleware record actorRole, target, subjectUserId and requestId, then outcome and statusCode (and changes or a late subjectUserId). Sign-in, sign-up and sign-out events record requestId, userAgent and, for failed sign-ins, attemptedEmail. No request or response bodies are stored.
 *
 * This interface was referenced by `IsanoMedAuditEventsVersion1`'s JSON-Schema
 * via the `definition` "AuditDetails".
 */
export interface AuditDetails {
  /**
   * The actor's account type at the time, e.g. doctor, admin.
   */
  actorRole?: string;
  /**
   * The route parameters of the record acted on, e.g. {"caseId": "…"}.
   */
  target?: {
    [k: string]: string | undefined;
  };
  /**
   * The patient the request was about (PA07). Taken from the route, so normally a UUID.
   */
  subjectUserId?: string;
  requestId?: string;
  outcome?: AuditOutcome;
  statusCode?: number;
  /**
   * What a change did, usually field: {from, to}; some handlers add reason, key or reverts.
   */
  changes?: {};
  userAgent?: string;
  /**
   * Failed sign-ins only. Masked: the first letter and the domain (for example a•••@example.org).
   */
  attemptedEmail?: string;
  /**
   * Failed sign-ins only. A keyed hash of the typed address, so security monitoring can count how many accounts one address tried without storing them.
   */
  attemptedEmailKey?: string;
  /**
   * Owner oversight: the app the request came from (patient_web, mobile, clinical_portal, facility_portal, admin_portal, data_portal, ussd, system).
   */
  app?: string;
  /**
   * Owner oversight: the facility named in the route.
   */
  facilityId?: string;
  /**
   * Role refusals (403 before the route ran): a fixed sentence.
   */
  refusal?: string;
  /**
   * job.failed events: the background job's name.
   */
  job?: string;
}
/**
 * Query string of GET /admin/audit-logs. Values that do not parse are ignored, not refused.
 *
 * This interface was referenced by `IsanoMedAuditEventsVersion1`'s JSON-Schema
 * via the `definition` "AuditLogQuery".
 */
export interface AuditLogQuery {
  page?: number;
  /**
   * Larger values are capped at 100.
   */
  limit?: number;
  /**
   * From 00:00 UTC on this day.
   */
  startDate?: string;
  /**
   * Up to the end of this day, UTC.
   */
  endDate?: string;
  actorId?: string;
  /**
   * Matches subjectUserId or any id in target.
   */
  subjectId?: string;
  /**
   * Case-insensitive substring of action.
   */
  action?: string;
  outcome?: AuditOutcome;
  actorRole?: string;
}
/**
 * One audit row as platform admins read it.
 *
 * This interface was referenced by `IsanoMedAuditEventsVersion1`'s JSON-Schema
 * via the `definition` "AuditLogEntry".
 */
export interface AuditLogEntry {
  id: string;
  /**
   * '<METHOD> <route pattern>', e.g. 'POST /api/v1/emergency/cases/:caseId/close'. Route patterns, not filled-in URLs.
   */
  action: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  timestamp: string;
  /**
   * The actor. Left out (not null) for anonymous requests and deleted accounts.
   */
  userId?: string;
  details: AuditDetails;
  ipAddress: string | null;
}
/**
 * GET /admin/audit-logs and GET /reports/admin/activity/logs. The raw body: no SuccessEnvelope. Newest first.
 *
 * This interface was referenced by `IsanoMedAuditEventsVersion1`'s JSON-Schema
 * via the `definition` "AuditLogPage".
 */
export interface AuditLogPage {
  logs: AuditLogEntry[];
  pagination: {
    page: number;
    limit: number;
    /**
     * Total matching rows, not rows on this page.
     */
    count: number;
  };
}
/**
 * One administrative change to a facility (FA14). Only changes (never reads) on facility routes; clinical records are never part of this view.
 *
 * This interface was referenced by `IsanoMedAuditEventsVersion1`'s JSON-Schema
 * via the `definition` "FacilityAuditEvent".
 */
export interface FacilityAuditEvent {
  id: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  timestamp: string;
  action: string;
  actor: {
    userId: string | null;
    /**
     * Full name, or the account email when the profile has no name (not masked).
     */
    name: string | null;
    role: string | null;
  };
  outcome: AuditOutcome | null;
  statusCode: number | null;
  target: {
    [k: string]: string | undefined;
  } | null;
  changes: {} | null;
}
/**
 * GET /facilities/:facilityId/audit, inside SuccessEnvelope.data. Newest first.
 *
 * This interface was referenced by `IsanoMedAuditEventsVersion1`'s JSON-Schema
 * via the `definition` "FacilityAuditPage".
 */
export interface FacilityAuditPage {
  events: FacilityAuditEvent[];
  pagination: {
    page: number;
    limit: number;
    count: number;
  };
}
/**
 * One entry of the patient's access history (PA07): an action by someone else about their record. Plain language; no ids of the actor, no IP addresses, no details. Admins are named only as 'IsanoMed administrator'.
 *
 * This interface was referenced by `IsanoMedAuditEventsVersion1`'s JSON-Schema
 * via the `definition` "PatientAccessEvent".
 */
export interface PatientAccessEvent {
  id: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  at: string;
  /**
   * 'Dr. <name>' for doctors, the name for others, 'IsanoMed administrator', or 'Unknown user'.
   */
  who: string;
  /**
   * The actor's account type, or 'unknown'.
   */
  role: string;
  /**
   * e.g. 'Viewed your allergies', 'Added a measurement'.
   */
  what: string;
  outcome: "allowed" | "refused" | "in progress";
}
