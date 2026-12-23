/* Generated from isanomed-contracts by scripts/generate.mjs. Do not edit; change the schema and run `npm run generate`. */
/**
 * A clinician referred a patient to another clinician or a facility.
 */
export type ReferralCreatedVersion1 = IsanoMedEventEnvelopeVersion1 & {
  type: "referral.created";
  version: 1;
  producer: "careconect-bn";
  subject: {
    kind: "referral";
  };
  data: {
    patientId: string;
    fromUserId: string;
    /**
     * Who receives it: a named clinician, a facility, or any doctor of a specialty.
     */
    toKind: "clinician" | "facility" | "specialty";
    /**
     * The clinician's user id or the facility id; null for a specialty.
     */
    toId: string | null;
    urgency: "routine" | "soon" | "urgent";
    toSpecialty: string | null;
  };
};

/**
 * The outer shape of every event. Each event type's schema adds its own `type`, `version`, `subject.kind` and `data`. See README.md for delivery behaviour.
 */
export interface IsanoMedEventEnvelopeVersion1 {
  /**
   * Unique and stable. A consumer that has seen this id already must ignore the event.
   */
  eventId: string;
  /**
   * Dotted name from catalogue.json, e.g. appointment.booked.
   */
  type: string;
  /**
   * The schema version of `data` for this type.
   */
  version: number;
  /**
   * When the change happened in the producer, not when it was delivered.
   */
  occurredAt: string;
  producer: "careconect-bn" | "isanomed-data-platform";
  /**
   * Increases with every event a producer records. Readers resume from the last sequence they processed. Gaps can occur (a rolled-back transaction); order is guaranteed only within one producer.
   */
  sequence: number;
  /**
   * The record the event is about.
   */
  subject: {
    kind: string;
    id: string;
  };
  /**
   * Who caused it. `system` for scheduled jobs. Never a name or contact detail.
   */
  actor: {
    kind: "user" | "system" | "partner";
    userId?: string;
    /**
     * The account type. Facility roles (pharmacist, laboratory, facility admin) are memberships of a 'staff' account, and data roles are grants, not account types.
     */
    role?: "patient" | "doctor" | "nurse" | "staff" | "admin" | "super_admin" | "sponsor";
    partnerId?: string;
  };
  /**
   * The request id of the API call that caused it, to trace an event to the audit log.
   */
  correlationId: string | null;
  data: {};
}
