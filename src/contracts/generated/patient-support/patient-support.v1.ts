/* Generated from isanomed-contracts by scripts/generate.mjs. Do not edit; change the schema and run `npm run generate`. */
/**
 * This interface was referenced by `IsanoMedRecordCorrectionsLifestyleWellbeingCrisisHelpEmergencyCardAndHealthEducationVersion1`'s JSON-Schema
 * via the `definition` "CorrectionKind".
 */
export type CorrectionKind = "allergy" | "medication" | "history" | "measurement" | "consultation";
/**
 * This interface was referenced by `IsanoMedRecordCorrectionsLifestyleWellbeingCrisisHelpEmergencyCardAndHealthEducationVersion1`'s JSON-Schema
 * via the `definition` "CorrectionStatus".
 */
export type CorrectionStatus = "pending" | "accepted" | "declined" | "withdrawn";
/**
 * This interface was referenced by `IsanoMedRecordCorrectionsLifestyleWellbeingCrisisHelpEmergencyCardAndHealthEducationVersion1`'s JSON-Schema
 * via the `definition` "LifestyleKind".
 */
export type LifestyleKind = "sleep" | "activity" | "hydration" | "mood";
/**
 * This interface was referenced by `IsanoMedRecordCorrectionsLifestyleWellbeingCrisisHelpEmergencyCardAndHealthEducationVersion1`'s JSON-Schema
 * via the `definition` "EmergencyCardItem".
 */
export type EmergencyCardItem =
  "name" | "blood_type" | "allergies" | "conditions" | "medicines" | "emergency_contacts" | "language";

/**
 * PA10 record corrections, PB06 lifestyle tracking, PD09 wellbeing check-ins, EM04 crisis help, EM11 the emergency card, PD08 health education and AI08 approved explanations. See README.md in this folder.
 */
export interface IsanoMedRecordCorrectionsLifestyleWellbeingCrisisHelpEmergencyCardAndHealthEducationVersion1 {
  [k: string]: unknown | undefined;
}
/**
 * PA10: ask for a correction to one entry in the patient's own record, and say why.
 *
 * This interface was referenced by `IsanoMedRecordCorrectionsLifestyleWellbeingCrisisHelpEmergencyCardAndHealthEducationVersion1`'s JSON-Schema
 * via the `definition` "CorrectionRequestInput".
 */
export interface CorrectionRequestInput {
  recordKind: CorrectionKind;
  recordId: string;
  requestedChange: string;
  reason: string;
  clientRecordId?: string;
}
/**
 * This interface was referenced by `IsanoMedRecordCorrectionsLifestyleWellbeingCrisisHelpEmergencyCardAndHealthEducationVersion1`'s JSON-Schema
 * via the `definition` "CorrectionRequest".
 */
export interface CorrectionRequest {
  requestId: string;
  patientUserId: string;
  recordKind: CorrectionKind;
  recordId: string;
  recordLabel: string;
  /**
   * What the entry said when the patient asked.
   */
  recordSnapshot: {};
  requestedChange: string;
  reason: string;
  status: CorrectionStatus;
  reviewerName: string | null;
  reviewedAt: string | null;
  decisionNote: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
}
/**
 * Added when a clinician accepts a correction. Never changed or deleted; an amended entry keeps its previous values here.
 *
 * This interface was referenced by `IsanoMedRecordCorrectionsLifestyleWellbeingCrisisHelpEmergencyCardAndHealthEducationVersion1`'s JSON-Schema
 * via the `definition` "RecordAnnotation".
 */
export interface RecordAnnotation {
  annotationId: string;
  recordKind: CorrectionKind;
  recordId: string;
  requestId: string | null;
  authorName: string | null;
  text: string;
  previousValue: {} | null;
  newValue: {} | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
}
/**
 * This interface was referenced by `IsanoMedRecordCorrectionsLifestyleWellbeingCrisisHelpEmergencyCardAndHealthEducationVersion1`'s JSON-Schema
 * via the `definition` "CorrectionQueueItem".
 */
export interface CorrectionQueueItem {
  requestId: string;
  patientUserId: string;
  recordKind: CorrectionKind;
  recordId: string;
  recordLabel: string;
  /**
   * What the entry said when the patient asked.
   */
  recordSnapshot: {};
  requestedChange: string;
  reason: string;
  status: CorrectionStatus;
  reviewerName: string | null;
  reviewedAt: string | null;
  decisionNote: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  patientName: string;
}
/**
 * This interface was referenced by `IsanoMedRecordCorrectionsLifestyleWellbeingCrisisHelpEmergencyCardAndHealthEducationVersion1`'s JSON-Schema
 * via the `definition` "CorrectionForReview".
 */
export interface CorrectionForReview {
  requestId: string;
  patientUserId: string;
  recordKind: CorrectionKind;
  recordId: string;
  recordLabel: string;
  /**
   * What the entry said when the patient asked.
   */
  recordSnapshot: {};
  requestedChange: string;
  reason: string;
  status: CorrectionStatus;
  reviewerName: string | null;
  reviewedAt: string | null;
  decisionNote: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  current: {} | null;
  amendableFields: string[];
  annotations: RecordAnnotation[];
}
/**
 * This interface was referenced by `IsanoMedRecordCorrectionsLifestyleWellbeingCrisisHelpEmergencyCardAndHealthEducationVersion1`'s JSON-Schema
 * via the `definition` "CorrectionDecided".
 */
export interface CorrectionDecided {
  requestId: string;
  patientUserId: string;
  recordKind: CorrectionKind;
  recordId: string;
  recordLabel: string;
  /**
   * What the entry said when the patient asked.
   */
  recordSnapshot: {};
  requestedChange: string;
  reason: string;
  status: CorrectionStatus;
  reviewerName: string | null;
  reviewedAt: string | null;
  decisionNote: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  current: {} | null;
  amendableFields: string[];
  annotations: RecordAnnotation[];
  changes: {
    from: {};
    to: {};
  } | null;
}
/**
 * This interface was referenced by `IsanoMedRecordCorrectionsLifestyleWellbeingCrisisHelpEmergencyCardAndHealthEducationVersion1`'s JSON-Schema
 * via the `definition` "CorrectionDecisionInput".
 */
export interface CorrectionDecisionInput {
  decision: "accept" | "decline";
  note: string;
  /**
   * Accept only: new values for allowed fields of an allergy (allergenName, reactionSeverity, symptoms), medicine (medicationName, dosage, frequency, isActive) or history entry (conditionName, severity, notes).
   */
  amend?: {
    [k: string]: (string | boolean | null) | undefined;
  };
}
/**
 * Units and ranges only. No targets or advice.
 *
 * This interface was referenced by `IsanoMedRecordCorrectionsLifestyleWellbeingCrisisHelpEmergencyCardAndHealthEducationVersion1`'s JSON-Schema
 * via the `definition` "LifestyleKindInfo".
 */
export interface LifestyleKindInfo {
  kind: LifestyleKind;
  label: string;
  unit: string;
  unitLabel: string;
  min: number;
  max: number;
  integer: boolean;
}
/**
 * PB06/PD09: what the patient tracks and shares with the care team. All off by default.
 *
 * This interface was referenced by `IsanoMedRecordCorrectionsLifestyleWellbeingCrisisHelpEmergencyCardAndHealthEducationVersion1`'s JSON-Schema
 * via the `definition` "WellbeingSettings".
 */
export interface WellbeingSettings {
  /**
   * @maxItems 4
   */
  lifestyleKinds:
    | []
    | [LifestyleKind]
    | [LifestyleKind, LifestyleKind]
    | [LifestyleKind, LifestyleKind, LifestyleKind]
    | [LifestyleKind, LifestyleKind, LifestyleKind, LifestyleKind];
  shareLifestyle: boolean;
  shareCheckins: boolean;
  updatedAt: string | null;
  deletedEntries?: number;
}
/**
 * Turning a kind off hides its records; list it in deleteDataFor to delete them too.
 *
 * This interface was referenced by `IsanoMedRecordCorrectionsLifestyleWellbeingCrisisHelpEmergencyCardAndHealthEducationVersion1`'s JSON-Schema
 * via the `definition` "WellbeingSettingsUpdate".
 */
export interface WellbeingSettingsUpdate {
  /**
   * @maxItems 4
   */
  lifestyleKinds?:
    | []
    | [LifestyleKind]
    | [LifestyleKind, LifestyleKind]
    | [LifestyleKind, LifestyleKind, LifestyleKind]
    | [LifestyleKind, LifestyleKind, LifestyleKind, LifestyleKind];
  shareLifestyle?: boolean;
  shareCheckins?: boolean;
  /**
   * @maxItems 4
   */
  deleteDataFor?:
    | []
    | [LifestyleKind]
    | [LifestyleKind, LifestyleKind]
    | [LifestyleKind, LifestyleKind, LifestyleKind]
    | [LifestyleKind, LifestyleKind, LifestyleKind, LifestyleKind];
}
/**
 * This interface was referenced by `IsanoMedRecordCorrectionsLifestyleWellbeingCrisisHelpEmergencyCardAndHealthEducationVersion1`'s JSON-Schema
 * via the `definition` "LifestyleEntryInput".
 */
export interface LifestyleEntryInput {
  kind: LifestyleKind;
  value: number;
  /**
   * A calendar date in Rwanda (Africa/Kigali), YYYY-MM-DD.
   */
  recordedOn: string;
  note?: string;
  clientRecordId?: string;
}
/**
 * This interface was referenced by `IsanoMedRecordCorrectionsLifestyleWellbeingCrisisHelpEmergencyCardAndHealthEducationVersion1`'s JSON-Schema
 * via the `definition` "LifestyleEntry".
 */
export interface LifestyleEntry {
  entryId: string;
  kind: LifestyleKind;
  value: number;
  unit: string;
  /**
   * A calendar date in Rwanda (Africa/Kigali), YYYY-MM-DD.
   */
  recordedOn: string;
  note: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
}
/**
 * This interface was referenced by `IsanoMedRecordCorrectionsLifestyleWellbeingCrisisHelpEmergencyCardAndHealthEducationVersion1`'s JSON-Schema
 * via the `definition` "LifestyleEntryDeleted".
 */
export interface LifestyleEntryDeleted {
  entryId: string;
  deleted: true;
}
/**
 * This interface was referenced by `IsanoMedRecordCorrectionsLifestyleWellbeingCrisisHelpEmergencyCardAndHealthEducationVersion1`'s JSON-Schema
 * via the `definition` "CheckinAnswerText".
 */
export interface CheckinAnswerText {
  questionId: string;
  question: string;
  answer: string;
}
/**
 * This interface was referenced by `IsanoMedRecordCorrectionsLifestyleWellbeingCrisisHelpEmergencyCardAndHealthEducationVersion1`'s JSON-Schema
 * via the `definition` "WellbeingCheckin".
 */
export interface WellbeingCheckin {
  checkinId: string;
  contentRef: string;
  answers: CheckinAnswerText[];
  wantsContact: boolean;
  crisisPathway: boolean;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
}
/**
 * For clinicians on the care team: only what the patient chose to share (null otherwise).
 *
 * This interface was referenced by `IsanoMedRecordCorrectionsLifestyleWellbeingCrisisHelpEmergencyCardAndHealthEducationVersion1`'s JSON-Schema
 * via the `definition` "SharedWellbeing".
 */
export interface SharedWellbeing {
  lifestyleShared: boolean;
  checkinsShared: boolean;
  lifestyleKinds: LifestyleKind[];
  lifestyle: LifestyleEntry[] | null;
  checkins: WellbeingCheckin[] | null;
}
/**
 * PD09: the configured check-in. 503 CONTENT_UNAVAILABLE where it is not approved.
 *
 * This interface was referenced by `IsanoMedRecordCorrectionsLifestyleWellbeingCrisisHelpEmergencyCardAndHealthEducationVersion1`'s JSON-Schema
 * via the `definition` "CheckinForm".
 */
export interface CheckinForm {
  contentRef: string;
  draft: boolean;
  title: string;
  intro: string;
  questions: {
    id: string;
    type: "single" | "scale";
    required: boolean;
    text: string;
    min?: number;
    max?: number;
    options: {
      id: string;
      text: string;
      referral: boolean;
    }[];
  }[];
}
/**
 * This interface was referenced by `IsanoMedRecordCorrectionsLifestyleWellbeingCrisisHelpEmergencyCardAndHealthEducationVersion1`'s JSON-Schema
 * via the `definition` "CheckinSubmission".
 */
export interface CheckinSubmission {
  contentRef: string;
  answers: {
    [k: string]: (string | number) | undefined;
  };
  clientRecordId?: string;
  location?: {
    latitude: number;
    longitude: number;
    accuracyM?: number;
    /**
     * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
     */
    capturedAt?: string;
  };
}
/**
 * EM04: calm words, the emergency number and the patient's own emergency contacts. Helplines are empty until owners approve them.
 *
 * This interface was referenced by `IsanoMedRecordCorrectionsLifestyleWellbeingCrisisHelpEmergencyCardAndHealthEducationVersion1`'s JSON-Schema
 * via the `definition` "CrisisScreen".
 */
export interface CrisisScreen {
  emergencyNumber: string;
  contentRef: string | null;
  draft: boolean;
  title: string;
  body: string;
  whileYouWait: string;
  helplines: {
    name: string;
    number: string;
    hours: string | null;
  }[];
  contacts: {
    contactId: string;
    name: string;
    phone: string;
    relationship: string | null;
    verified: boolean;
  }[];
}
/**
 * This interface was referenced by `IsanoMedRecordCorrectionsLifestyleWellbeingCrisisHelpEmergencyCardAndHealthEducationVersion1`'s JSON-Schema
 * via the `definition` "CheckinResult".
 */
export interface CheckinResult {
  checkin: WellbeingCheckin;
  crisis: {
    emergencyNumber: string;
    contentRef: string | null;
    draft: boolean;
    title: string;
    body: string;
    whileYouWait: string;
    helplines: {
      name: string;
      number: string;
      hours: string | null;
    }[];
    contacts: {
      contactId: string;
      name: string;
      phone: string;
      relationship: string | null;
      verified: boolean;
    }[];
    caseId: string;
  } | null;
  referral: {
    message: string;
    actions: ("message" | "book")[];
  } | null;
}
/**
 * This interface was referenced by `IsanoMedRecordCorrectionsLifestyleWellbeingCrisisHelpEmergencyCardAndHealthEducationVersion1`'s JSON-Schema
 * via the `definition` "CrisisHelpRequest".
 */
export interface CrisisHelpRequest {
  idempotencyKey: string;
  location?: {
    latitude: number;
    longitude: number;
    accuracyM?: number;
    /**
     * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
     */
    capturedAt?: string;
  };
}
/**
 * "I need help now": always a human-reviewed emergency case, whatever the content's approval state.
 *
 * This interface was referenced by `IsanoMedRecordCorrectionsLifestyleWellbeingCrisisHelpEmergencyCardAndHealthEducationVersion1`'s JSON-Schema
 * via the `definition` "CrisisHelpResult".
 */
export interface CrisisHelpResult {
  emergencyNumber: string;
  contentRef: string | null;
  draft: boolean;
  title: string;
  body: string;
  whileYouWait: string;
  helplines: {
    name: string;
    number: string;
    hours: string | null;
  }[];
  contacts: {
    contactId: string;
    name: string;
    phone: string;
    relationship: string | null;
    verified: boolean;
  }[];
  caseId: string | null;
  level: "information" | "watch" | "urgent" | "emergency";
  duplicate: boolean;
}
/**
 * This interface was referenced by `IsanoMedRecordCorrectionsLifestyleWellbeingCrisisHelpEmergencyCardAndHealthEducationVersion1`'s JSON-Schema
 * via the `definition` "EmergencyCardUpdate".
 */
export interface EmergencyCardUpdate {
  /**
   * @maxItems 7
   */
  items:
    | []
    | [EmergencyCardItem]
    | [EmergencyCardItem, EmergencyCardItem]
    | [EmergencyCardItem, EmergencyCardItem, EmergencyCardItem]
    | [EmergencyCardItem, EmergencyCardItem, EmergencyCardItem, EmergencyCardItem]
    | [EmergencyCardItem, EmergencyCardItem, EmergencyCardItem, EmergencyCardItem, EmergencyCardItem]
    | [EmergencyCardItem, EmergencyCardItem, EmergencyCardItem, EmergencyCardItem, EmergencyCardItem, EmergencyCardItem]
    | [
        EmergencyCardItem,
        EmergencyCardItem,
        EmergencyCardItem,
        EmergencyCardItem,
        EmergencyCardItem,
        EmergencyCardItem,
        EmergencyCardItem
      ];
  /**
   * @maxItems 20
   */
  contactIds?:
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
}
/**
 * EM11: the app keeps the last copy on the phone for use offline.
 *
 * This interface was referenced by `IsanoMedRecordCorrectionsLifestyleWellbeingCrisisHelpEmergencyCardAndHealthEducationVersion1`'s JSON-Schema
 * via the `definition` "EmergencyCard".
 */
export interface EmergencyCard {
  choices: {
    items: EmergencyCardItem[];
    contactIds: string[];
    updatedAt: string | null;
  };
  available: {
    item: EmergencyCardItem;
    label: string;
  }[];
  items: EmergencyCardItem[];
  /**
   * Only the items the patient chose are present.
   */
  card: {
    name?: string | null;
    bloodType?: string | null;
    allergies?: {
      name: string;
      severity: string | null;
      verified: boolean;
    }[];
    conditions?: {
      name: string;
      verified: boolean;
    }[];
    medicines?: {
      name: string;
      dosage: string | null;
      frequency: string | null;
      verified: boolean;
    }[];
    emergencyContacts?: {
      name: string;
      phone: string;
      relationship: string | null;
    }[];
    language?: string;
  };
  emergencyNumber: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  generatedAt: string;
}
/**
 * This interface was referenced by `IsanoMedRecordCorrectionsLifestyleWellbeingCrisisHelpEmergencyCardAndHealthEducationVersion1`'s JSON-Schema
 * via the `definition` "ArticleSummary".
 */
export interface ArticleSummary {
  itemId: string;
  version: string;
  title: string;
  summary: string;
  topics: string[];
  /**
   * A calendar date in Rwanda (Africa/Kigali), YYYY-MM-DD.
   */
  reviewDate: string;
  owner: string;
  draft: boolean;
  language: "en" | "rw";
}
/**
 * PD08: only approved items (drafts in development) that are not past their review date.
 *
 * This interface was referenced by `IsanoMedRecordCorrectionsLifestyleWellbeingCrisisHelpEmergencyCardAndHealthEducationVersion1`'s JSON-Schema
 * via the `definition` "ArticleList".
 */
export interface ArticleList {
  available: boolean;
  message: string | null;
  items: ArticleSummary[];
}
/**
 * This interface was referenced by `IsanoMedRecordCorrectionsLifestyleWellbeingCrisisHelpEmergencyCardAndHealthEducationVersion1`'s JSON-Schema
 * via the `definition` "Article".
 */
export interface Article {
  itemId: string;
  version: string;
  title: string;
  summary: string;
  topics: string[];
  /**
   * A calendar date in Rwanda (Africa/Kigali), YYYY-MM-DD.
   */
  reviewDate: string;
  owner: string;
  draft: boolean;
  language: "en" | "rw";
  body: string[];
}
/**
 * This interface was referenced by `IsanoMedRecordCorrectionsLifestyleWellbeingCrisisHelpEmergencyCardAndHealthEducationVersion1`'s JSON-Schema
 * via the `definition` "ExplainRequest".
 */
export interface ExplainRequest {
  language?: "en" | "rw";
}
/**
 * AI08: status ai = sentences rewritten from this article only, with the AI notice; status original = the article as approved (AI off, failed or refused). 403 CONSENT_REQUIRED without AI assistance consent.
 *
 * This interface was referenced by `IsanoMedRecordCorrectionsLifestyleWellbeingCrisisHelpEmergencyCardAndHealthEducationVersion1`'s JSON-Schema
 * via the `definition` "Explanation".
 */
export interface Explanation {
  status: "ai" | "original";
  itemId: string;
  version: string;
  title: string;
  paragraphs: string[];
  sentences: string[] | null;
  notice: string | null;
  runId: string | null;
  message: string | null;
}
/**
 * PD08 admin view: every item and version with its owner, review date and whether it is overdue.
 *
 * This interface was referenced by `IsanoMedRecordCorrectionsLifestyleWellbeingCrisisHelpEmergencyCardAndHealthEducationVersion1`'s JSON-Schema
 * via the `definition` "LibraryOverview".
 */
export interface LibraryOverview {
  /**
   * A calendar date in Rwanda (Africa/Kigali), YYYY-MM-DD.
   */
  today: string;
  draftsAllowed: boolean;
  items: {
    itemId: string;
    version: string;
    title: string;
    status: "draft" | "approved" | "retired";
    state: string;
    owner: {
      name: string;
      role: string;
    };
    /**
     * A calendar date in Rwanda (Africa/Kigali), YYYY-MM-DD.
     */
    reviewDate: string;
    daysUntilReview: number;
    overdue: boolean;
    languages: string[];
    translated: {
      rw: boolean;
    };
    shownToPatients: boolean;
    approval: {} | null;
    statusNote: string | null;
    fingerprint: string;
  }[];
  summary: {
    total: number;
    shown: number;
    overdue: number;
    dueWithin30Days: number;
    drafts: number;
  };
}
