/* Generated from isanomed-contracts by scripts/generate.mjs. Do not edit; change the schema and run `npm run generate`. */
/**
 * sent -> accepted | declined; sent -> cancelled; accepted -> completed | cancelled.
 *
 * This interface was referenced by `IsanoMedReferralsVersion1`'s JSON-Schema
 * via the `definition` "ReferralStatus".
 */
export type ReferralStatus = "sent" | "accepted" | "declined" | "completed" | "cancelled";
/**
 * This interface was referenced by `IsanoMedReferralsVersion1`'s JSON-Schema
 * via the `definition` "Urgency".
 */
export type Urgency = "routine" | "soon" | "urgent";

/**
 * Doctor-to-doctor referrals: create, list (per patient, incoming, outgoing), accept or decline, complete or cancel, and the patient's own view (clinical-orders service, /api/v1/clinical and /api/v1/patient). Every response is wrapped in the common SuccessEnvelope; the defs here describe its data. See README.md in this folder.
 */
export interface IsanoMedReferralsVersion1 {
  [k: string]: unknown | undefined;
}
/**
 * POST /clinical/patients/:patientUserId/referrals. Give at least one of toUserId (a verified doctor, not yourself), toFacilityId or toSpecialty. At least one of toUserId, toFacilityId, toSpecialty is required (checked by the schema, not by this type).
 *
 * This interface was referenced by `IsanoMedReferralsVersion1`'s JSON-Schema
 * via the `definition` "CreateReferralRequest".
 */
export interface CreateReferralRequest {
  /**
   * An open case about the same patient.
   */
  caseId?: string;
  toUserId?: string;
  toFacilityId?: string;
  toSpecialty?: string;
  reason: string;
  urgency?: "routine" | "soon" | "urgent";
}
/**
 * POST /clinical/referrals/:referralId/respond. A note is required when declining.
 *
 * This interface was referenced by `IsanoMedReferralsVersion1`'s JSON-Schema
 * via the `definition` "RespondToReferralRequest".
 */
export interface RespondToReferralRequest {
  decision: "accepted" | "declined";
  note?: string;
}
/**
 * POST /clinical/referrals/:referralId/finish. 'completed' by the doctor who accepted; 'cancelled' by the referring doctor or an admin. A note replaces the response note; without one the previous note stays.
 *
 * This interface was referenced by `IsanoMedReferralsVersion1`'s JSON-Schema
 * via the `definition` "FinishReferralRequest".
 */
export interface FinishReferralRequest {
  outcome: "completed" | "cancelled";
  note?: string;
}
/**
 * This interface was referenced by `IsanoMedReferralsVersion1`'s JSON-Schema
 * via the `definition` "ReferralFrom".
 */
export interface ReferralFrom {
  userId: string;
  name: string | null;
  /**
   * Name of the referring doctor's facility at the time, if any.
   */
  facility: string | null;
}
/**
 * Where the referral was sent. Any of the fields may be null, but at least one of userId, facilityId and specialty is set.
 *
 * This interface was referenced by `IsanoMedReferralsVersion1`'s JSON-Schema
 * via the `definition` "ReferralTo".
 */
export interface ReferralTo {
  userId: string | null;
  name: string | null;
  facilityId: string | null;
  facility: string | null;
  specialty: string | null;
}
/**
 * A referral as clinicians see it (create, respond, finish, per-patient, incoming and outgoing lists).
 *
 * This interface was referenced by `IsanoMedReferralsVersion1`'s JSON-Schema
 * via the `definition` "Referral".
 */
export interface Referral {
  referralId: string;
  /**
   * Null on GET /clinical/referrals/incoming: the patient is hidden until a doctor accepts.
   */
  patientUserId: string | null;
  /**
   * Null on GET /clinical/referrals/incoming, until accepted.
   */
  patientName: string | null;
  from: ReferralFrom;
  to: ReferralTo;
  caseId: string | null;
  reason: string;
  urgency: Urgency;
  status: ReferralStatus;
  responseNote: string | null;
  respondedBy: {
    userId: string;
    name: string | null;
  } | null;
  respondedAt: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
}
/**
 * One row of GET /patient/referrals: the Referral without patientUserId and patientName.
 *
 * This interface was referenced by `IsanoMedReferralsVersion1`'s JSON-Schema
 * via the `definition` "PatientReferral".
 */
export interface PatientReferral {
  referralId: string;
  from: ReferralFrom;
  to: ReferralTo;
  caseId: string | null;
  reason: string;
  urgency: Urgency;
  status: ReferralStatus;
  responseNote: string | null;
  respondedBy: {
    userId: string;
    name: string | null;
  } | null;
  respondedAt: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
}
