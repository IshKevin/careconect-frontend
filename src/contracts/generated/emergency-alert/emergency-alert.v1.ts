/* Generated from isanomed-contracts by scripts/generate.mjs. Do not edit; change the schema and run `npm run generate`. */
/**
 * This interface was referenced by `IsanoMedEmergencyAlertsVersion1`'s JSON-Schema
 * via the `definition` "TriageLevel".
 */
export type TriageLevel = "information" | "watch" | "urgent" | "emergency";
/**
 * A case is never opened at 'information'. The level only goes up while the case is open.
 *
 * This interface was referenced by `IsanoMedEmergencyAlertsVersion1`'s JSON-Schema
 * via the `definition` "CaseLevel".
 */
export type CaseLevel = "watch" | "urgent" | "emergency";
/**
 * open, acknowledged and escalated are open; resolved and cancelled are closed.
 *
 * This interface was referenced by `IsanoMedEmergencyAlertsVersion1`'s JSON-Schema
 * via the `definition` "CaseStatus".
 */
export type CaseStatus = "open" | "acknowledged" | "escalated" | "resolved" | "cancelled";
/**
 * This interface was referenced by `IsanoMedEmergencyAlertsVersion1`'s JSON-Schema
 * via the `definition` "SignalSource".
 */
export type SignalSource = "sos" | "intake" | "checkin" | "measurement" | "crisis";
/**
 * This interface was referenced by `IsanoMedEmergencyAlertsVersion1`'s JSON-Schema
 * via the `definition` "CloseOutcome".
 */
export type CloseOutcome =
  | "ambulance_dispatched"
  | "advised_to_go_to_hospital"
  | "reached_patient_safe"
  | "could_not_reach"
  | "false_alarm"
  | "referred_to_doctor"
  | "other";
/**
 * This interface was referenced by `IsanoMedEmergencyAlertsVersion1`'s JSON-Schema
 * via the `definition` "CancelReason".
 */
export type CancelReason = "pressed_by_mistake" | "feeling_better" | "got_help_elsewhere" | "other";
/**
 * This interface was referenced by `IsanoMedEmergencyAlertsVersion1`'s JSON-Schema
 * via the `definition` "DispatchStatus".
 */
export type DispatchStatus = "requested" | "acknowledged" | "dispatch_confirmed" | "declined" | "failed" | "cancelled";
/**
 * dispatch_confirmed needs partnerReference; declined needs a note (checked by the service).
 *
 * This interface was referenced by `IsanoMedEmergencyAlertsVersion1`'s JSON-Schema
 * via the `definition` "PhoneOutcomeRequest".
 */
export type PhoneOutcomeRequest = {
  [k: string]: unknown | undefined;
};

/**
 * SOS, emergency cases as patients and responders see them, responder actions, dispatch to outside emergency services, and the responder roster. Every response is wrapped in SuccessEnvelope; these defs describe `data`. See README.md in this folder.
 */
export interface IsanoMedEmergencyAlertsVersion1 {
  [k: string]: unknown | undefined;
}
/**
 * Location the patient's device shared. Optional everywhere; refusing it never blocks anything.
 *
 * This interface was referenced by `IsanoMedEmergencyAlertsVersion1`'s JSON-Schema
 * via the `definition` "LocationInput".
 */
export interface LocationInput {
  latitude: number;
  longitude: number;
  accuracyM?: number;
  /**
   * UTC with Z (zod .datetime() without offset).
   */
  capturedAt?: string;
}
/**
 * Location as stored on the case. Shown to responders only; patients see only `locationShared`.
 *
 * This interface was referenced by `IsanoMedEmergencyAlertsVersion1`'s JSON-Schema
 * via the `definition` "CaseLocation".
 */
export interface CaseLocation {
  latitude: number;
  longitude: number;
  accuracyM: number | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  capturedAt: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  receivedAt: string;
}
/**
 * GET /patient/emergency/info. The number and advice apps cache for offline use.
 *
 * This interface was referenced by `IsanoMedEmergencyAlertsVersion1`'s JSON-Schema
 * via the `definition` "EmergencyInfo".
 */
export interface EmergencyInfo {
  emergencyNumber: string;
  advice: string;
}
/**
 * This interface was referenced by `IsanoMedEmergencyAlertsVersion1`'s JSON-Schema
 * via the `definition` "SosRequest".
 */
export interface SosRequest {
  /**
   * Made by the app once per press, reused on retries. Trimmed before checking.
   */
  idempotencyKey: string;
  location?: LocationInput;
}
/**
 * 201 for a new signal, 200 when the idempotency key was already used (duplicate: true).
 *
 * This interface was referenced by `IsanoMedEmergencyAlertsVersion1`'s JSON-Schema
 * via the `definition` "SosResult".
 */
export interface SosResult {
  /**
   * Null only in the rare duplicate case where the earlier signal joined no case.
   */
  caseId: string | null;
  /**
   * Always 'emergency' for SOS in practice.
   */
  level: "information" | "watch" | "urgent" | "emergency";
  duplicate: boolean;
  emergencyNumber: string;
  /**
   * Always tells the patient to call the emergency number themselves.
   */
  advice: string;
}
/**
 * What the patient is told about a request to an outside responder. Only `confirmed: true` says help was sent. Declined, failed and cancelled requests are not shown.
 *
 * This interface was referenced by `IsanoMedEmergencyAlertsVersion1`'s JSON-Schema
 * via the `definition` "PatientDispatchView".
 */
export interface PatientDispatchView {
  responder: string;
  confirmed: boolean;
  confirmedAt: string | null;
  etaMinutes: number | null;
  message: string;
}
/**
 * A case as its patient sees it. No responder names, notes, location coordinates, rules or contact addresses.
 *
 * This interface was referenced by `IsanoMedEmergencyAlertsVersion1`'s JSON-Schema
 * via the `definition` "PatientEmergencyCase".
 */
export interface PatientEmergencyCase {
  caseId: string;
  level: CaseLevel;
  status: CaseStatus;
  source: SignalSource;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  acknowledged: boolean;
  acknowledgedAt: string | null;
  closedAt: string | null;
  outcome: CloseOutcome | null;
  cancelReason: CancelReason | null;
  locationShared: boolean;
  dispatches: PatientDispatchView[];
  /**
   * The patient's emergency contacts IsanoMed told. 'sent' means handed to the provider; never shown as delivered unless the provider confirmed it.
   */
  contacts: {
    name: string;
    status: "sent" | "delivered" | "failed" | "skipped";
    detail: string | null;
  }[];
  /**
   * Only on the cancel response. true: a responder already took the case, so the request was recorded for them and the case stays open; false: the case was cancelled.
   */
  cancelRequested?: boolean;
}
/**
 * This interface was referenced by `IsanoMedEmergencyAlertsVersion1`'s JSON-Schema
 * via the `definition` "CancelOwnCaseRequest".
 */
export interface CancelOwnCaseRequest {
  reason: CancelReason;
  notes?: string;
}
/**
 * GET /emergency/me. Admins are always responders; others when active on the roster.
 *
 * This interface was referenced by `IsanoMedEmergencyAlertsVersion1`'s JSON-Schema
 * via the `definition` "ResponderStatus".
 */
export interface ResponderStatus {
  responder: boolean;
}
/**
 * One row of the responder console list. Open cases come most severe first, then oldest first; closed and all come newest first.
 *
 * This interface was referenced by `IsanoMedEmergencyAlertsVersion1`'s JSON-Schema
 * via the `definition` "ConsoleCase".
 */
export interface ConsoleCase {
  caseId: string;
  /**
   * 'Unknown patient' when the profile has no name.
   */
  patientName: string;
  level: CaseLevel;
  status: CaseStatus;
  source: SignalSource;
  ownerUserId: string | null;
  escalationTier: number;
  /**
   * Why the case needs a person to look, e.g. 'alerting_failed'.
   */
  needsAttention: string | null;
  locationShared: boolean;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  acknowledgedAt: string | null;
  closedAt: string | null;
}
/**
 * A case as a responder sees it: the essentials needed to help the patient. Every read is audited with the patient as subject.
 *
 * This interface was referenced by `IsanoMedEmergencyAlertsVersion1`'s JSON-Schema
 * via the `definition` "ConsoleCaseDetail".
 */
export interface ConsoleCaseDetail {
  caseId: string;
  patientUserId: string;
  level: CaseLevel;
  status: CaseStatus;
  source: SignalSource;
  owner: {
    userId: string;
    name: string | null;
  } | null;
  escalationTier: number;
  nextEscalationAt: string | null;
  needsAttention: string | null;
  location: CaseLocation | null;
  outcome: CloseOutcome | null;
  outcomeNotes: string | null;
  followUp: string | null;
  cancelReason: CancelReason | null;
  cancelNotes: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  acknowledgedAt: string | null;
  closedAt: string | null;
  patient: {
    name: string;
    dateOfBirth: string | null;
    gender: string | null;
    /**
     * Full number, unmasked: the responder needs to call the patient.
     */
    phone: string | null;
    allergies: {
      name: string;
      severity: "mild" | "moderate" | "severe" | "critical" | null;
      verification: "unverified" | "verified";
    }[];
    conditions: {
      name: string;
      verification: "unverified" | "verified";
    }[];
    contacts: {
      name: string;
      /**
       * Full number, unmasked.
       */
      phone: string;
      relationship: string | null;
      verified: boolean;
    }[];
  };
  signals: {
    source: SignalSource;
    level: TriageLevel;
    ruleSet: string | null;
    matchedRules: string[];
    /**
     * The facts the rules were evaluated on, e.g. {"sos.pressed": true}.
     */
    facts: {};
    /**
     * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
     */
    createdAt: string;
  }[];
  /**
   * The case timeline, oldest first.
   */
  events: {
    /**
     * opened, signal_added, level_raised, location_added, acknowledged, taken_over, escalated, note, closed, cancelled, patient_reported_safe, and escalation-worker events.
     */
    type: string;
    actorUserId: string | null;
    /**
     * Depends on type, e.g. {text} for a note, {from,to,reason} for escalated.
     */
    data: {};
    /**
     * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
     */
    createdAt: string;
    /**
     * 'Patient' when the actor is the case's patient.
     */
    actorName: string | null;
  }[];
  dispatches: Dispatch[];
  /**
   * Every alert sent for the case (contacts and responders). Addresses are never included.
   */
  notifications: {
    recipientKind: "contact" | "responder";
    recipientName: string;
    channel: string;
    escalationTier: number | null;
    /**
     * accepted = handed to the provider, delivery not confirmed.
     */
    status: "accepted" | "delivered" | "failed" | "skipped";
    detail: string | null;
    /**
     * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
     */
    createdAt: string;
    /**
     * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
     */
    updatedAt: string;
  }[];
}
/**
 * A request to an outside responder. dispatch_confirmed always has partnerReference, confirmationSource and confirmedAt.
 *
 * This interface was referenced by `IsanoMedEmergencyAlertsVersion1`'s JSON-Schema
 * via the `definition` "Dispatch".
 */
export interface Dispatch {
  dispatchId: string;
  caseId: string;
  partnerId: string;
  partnerName: string;
  partnerChannel: "api" | "phone";
  partnerPhone: string | null;
  status: DispatchStatus;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  requestedAt: string;
  partnerReference: string | null;
  confirmationSource: "partner_api" | "phone_call" | null;
  confirmedAt: string | null;
  etaMinutes: number | null;
  lastError: string | null;
}
/**
 * Body may be empty. takeOver is needed when another responder already owns the case.
 *
 * This interface was referenced by `IsanoMedEmergencyAlertsVersion1`'s JSON-Schema
 * via the `definition` "AcknowledgeRequest".
 */
export interface AcknowledgeRequest {
  takeOver?: boolean;
}
/**
 * This interface was referenced by `IsanoMedEmergencyAlertsVersion1`'s JSON-Schema
 * via the `definition` "EscalateRequest".
 */
export interface EscalateRequest {
  reason: string;
}
/**
 * This interface was referenced by `IsanoMedEmergencyAlertsVersion1`'s JSON-Schema
 * via the `definition` "AddNoteRequest".
 */
export interface AddNoteRequest {
  text: string;
}
/**
 * outcome 'other' needs notes; 'ambulance_dispatched' needs a confirmed dispatch on the case or a confirmationReference (checked by the service).
 *
 * This interface was referenced by `IsanoMedEmergencyAlertsVersion1`'s JSON-Schema
 * via the `definition` "CloseCaseRequest".
 */
export interface CloseCaseRequest {
  outcome: CloseOutcome;
  notes?: string;
  followUp?: string;
  confirmationReference?: string;
}
/**
 * An approved, active emergency-dispatch partner.
 *
 * This interface was referenced by `IsanoMedEmergencyAlertsVersion1`'s JSON-Schema
 * via the `definition` "DispatchPartner".
 */
export interface DispatchPartner {
  partnerId: string;
  name: string;
  channel: "api" | "phone";
  contactPhone: string | null;
  /**
   * Phone partners are always connected; API partners when their secret is configured.
   */
  connected: boolean;
}
/**
 * This interface was referenced by `IsanoMedEmergencyAlertsVersion1`'s JSON-Schema
 * via the `definition` "RequestDispatchRequest".
 */
export interface RequestDispatchRequest {
  partnerId: string;
}
/**
 * This interface was referenced by `IsanoMedEmergencyAlertsVersion1`'s JSON-Schema
 * via the `definition` "CancelDispatchRequest".
 */
export interface CancelDispatchRequest {
  /**
   * Router allows 3; the service refuses fewer than 5 characters.
   */
  reason: string;
}
/**
 * One entry on the responder roster (admin view).
 *
 * This interface was referenced by `IsanoMedEmergencyAlertsVersion1`'s JSON-Schema
 * via the `definition` "Responder".
 */
export interface Responder {
  userId: string;
  tier: 1 | 2;
  active: boolean;
  email: string;
  /**
   * The account type. Facility roles (pharmacist, laboratory, facility admin) are memberships of a 'staff' account, and data roles are grants, not account types.
   */
  userType: "patient" | "doctor" | "nurse" | "staff" | "admin" | "super_admin" | "sponsor";
  firstName: string | null;
  lastName: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  updatedAt: string;
}
/**
 * Give userId or email. Only active doctor, admin and super_admin accounts can be responders (checked by the service). At least one of userId, email is required (checked by the schema, not by this type).
 *
 * This interface was referenced by `IsanoMedEmergencyAlertsVersion1`'s JSON-Schema
 * via the `definition` "UpsertResponderRequest".
 */
export interface UpsertResponderRequest {
  userId?: string;
  email?: string;
  tier: 1 | 2;
  active?: boolean;
}
