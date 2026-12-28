/* Generated from isanomed-contracts by scripts/generate.mjs. Do not edit; change the schema and run `npm run generate`. */
/**
 * This interface was referenced by `IsanoThePatientSAIHealthCompanionVersion1`'s JSON-Schema
 * via the `definition` "IsanoLanguage".
 */
export type IsanoLanguage = "en" | "rw" | "fr";
/**
 * This interface was referenced by `IsanoThePatientSAIHealthCompanionVersion1`'s JSON-Schema
 * via the `definition` "TreatmentRequestStatus".
 */
export type TreatmentRequestStatus =
  "pending" | "in_review" | "waiting_for_patient" | "prescribed" | "visit_booked" | "declined" | "withdrawn";
/**
 * This interface was referenced by `IsanoThePatientSAIHealthCompanionVersion1`'s JSON-Schema
 * via the `definition` "TreatmentProposalOutcome".
 */
export type TreatmentProposalOutcome = "treat" | "self_care" | "visit" | "emergency";

/**
 * Sessions with Isano, treatment requests (the AI prepares, the doctor chooses), insights and photo readings.
 */
export interface IsanoThePatientSAIHealthCompanionVersion1 {
  [k: string]: unknown | undefined;
}
/**
 * An approved follow-up question (isanomed-clinical question graphs), in its approved wording.
 *
 * This interface was referenced by `IsanoThePatientSAIHealthCompanionVersion1`'s JSON-Schema
 * via the `definition` "IsanoQuestion".
 */
export interface IsanoQuestion {
  id: string;
  text: string;
  type: "single" | "multi" | "number" | "text" | "scale";
  options?: {
    id: string;
    text: string;
  }[];
  min?: number;
  max?: number;
}
/**
 * This interface was referenced by `IsanoThePatientSAIHealthCompanionVersion1`'s JSON-Schema
 * via the `definition` "IsanoSuggestion".
 */
export interface IsanoSuggestion {
  action: "add_reading" | "view_readings" | "book_doctor" | "request_treatment" | "sos" | "end_session";
  label: string;
}
/**
 * This interface was referenced by `IsanoThePatientSAIHealthCompanionVersion1`'s JSON-Schema
 * via the `definition` "IsanoSource".
 */
export interface IsanoSource {
  kind: "reading" | "medicine" | "result" | "message" | "trend";
  ref?: string;
  label: string;
}
/**
 * One message in an Isano session.
 *
 * This interface was referenced by `IsanoThePatientSAIHealthCompanionVersion1`'s JSON-Schema
 * via the `definition` "IsanoMessage".
 */
export interface IsanoMessage {
  messageId: string;
  role: "patient" | "isano" | "safety" | "system";
  text: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  /**
   * True when the text came from the AI: show the AI marking. Safety replies are never AI.
   */
  ai: boolean;
  question?: IsanoQuestion;
  /**
   * @maxItems 6
   */
  suggestions?:
    | []
    | [IsanoSuggestion]
    | [IsanoSuggestion, IsanoSuggestion]
    | [IsanoSuggestion, IsanoSuggestion, IsanoSuggestion]
    | [IsanoSuggestion, IsanoSuggestion, IsanoSuggestion, IsanoSuggestion]
    | [IsanoSuggestion, IsanoSuggestion, IsanoSuggestion, IsanoSuggestion, IsanoSuggestion]
    | [IsanoSuggestion, IsanoSuggestion, IsanoSuggestion, IsanoSuggestion, IsanoSuggestion, IsanoSuggestion];
  /**
   * @maxItems 10
   */
  sources?:
    | []
    | [IsanoSource]
    | [IsanoSource, IsanoSource]
    | [IsanoSource, IsanoSource, IsanoSource]
    | [IsanoSource, IsanoSource, IsanoSource, IsanoSource]
    | [IsanoSource, IsanoSource, IsanoSource, IsanoSource, IsanoSource]
    | [IsanoSource, IsanoSource, IsanoSource, IsanoSource, IsanoSource, IsanoSource]
    | [IsanoSource, IsanoSource, IsanoSource, IsanoSource, IsanoSource, IsanoSource, IsanoSource]
    | [IsanoSource, IsanoSource, IsanoSource, IsanoSource, IsanoSource, IsanoSource, IsanoSource, IsanoSource]
    | [
        IsanoSource,
        IsanoSource,
        IsanoSource,
        IsanoSource,
        IsanoSource,
        IsanoSource,
        IsanoSource,
        IsanoSource,
        IsanoSource
      ]
    | [
        IsanoSource,
        IsanoSource,
        IsanoSource,
        IsanoSource,
        IsanoSource,
        IsanoSource,
        IsanoSource,
        IsanoSource,
        IsanoSource,
        IsanoSource
      ];
  safety?: {
    redFlag: true;
    ruleId: string;
    guidance: string;
  };
  /**
   * Optional: the sources an AI health answer cites.
   *
   * @maxItems 5
   */
  references?:
    | []
    | [IsanoReference]
    | [IsanoReference, IsanoReference]
    | [IsanoReference, IsanoReference, IsanoReference]
    | [IsanoReference, IsanoReference, IsanoReference, IsanoReference]
    | [IsanoReference, IsanoReference, IsanoReference, IsanoReference, IsanoReference];
}
/**
 * A reference passage an Isano health answer cites (title, publisher, link, licence and permission status). Show it under the answer; when permission is pending, show the 'references pending permission' note.
 *
 * This interface was referenced by `IsanoThePatientSAIHealthCompanionVersion1`'s JSON-Schema
 * via the `definition` "IsanoReference".
 */
export interface IsanoReference {
  /**
   * Passage id: <source id>#<passage number>
   */
  id: string;
  title: string;
  publisher: string;
  url: string;
  /**
   * Section of the page the passage comes from (may be empty)
   */
  heading?: string;
  /**
   * The passage, word for word
   */
  quote?: string;
  /**
   * The page's own date (YYYY-MM-DD) when it shows one
   */
  publishedOn?: string | null;
  /**
   * When the page was fetched (ISO 8601)
   */
  fetchedAt?: string;
  licence?: string;
  /**
   * Attribution text exactly as the licence requires
   */
  attribution?: string;
  /**
   * pending: IsanoMed has not yet recorded the publisher's permission (refused in production unless allowed); granted: recorded
   */
  permission: "pending" | "granted";
}
/**
 * This interface was referenced by `IsanoThePatientSAIHealthCompanionVersion1`'s JSON-Schema
 * via the `definition` "IsanoSymptom".
 */
export interface IsanoSymptom {
  label: string;
  /**
   * "message:<messageId>": the patient message it came from
   */
  source: string;
}
/**
 * This interface was referenced by `IsanoThePatientSAIHealthCompanionVersion1`'s JSON-Schema
 * via the `definition` "IsanoSummary".
 */
export interface IsanoSummary {
  text: string;
  /**
   * @maxItems 10
   */
  symptoms:
    | []
    | [IsanoSymptom]
    | [IsanoSymptom, IsanoSymptom]
    | [IsanoSymptom, IsanoSymptom, IsanoSymptom]
    | [IsanoSymptom, IsanoSymptom, IsanoSymptom, IsanoSymptom]
    | [IsanoSymptom, IsanoSymptom, IsanoSymptom, IsanoSymptom, IsanoSymptom]
    | [IsanoSymptom, IsanoSymptom, IsanoSymptom, IsanoSymptom, IsanoSymptom, IsanoSymptom]
    | [IsanoSymptom, IsanoSymptom, IsanoSymptom, IsanoSymptom, IsanoSymptom, IsanoSymptom, IsanoSymptom]
    | [IsanoSymptom, IsanoSymptom, IsanoSymptom, IsanoSymptom, IsanoSymptom, IsanoSymptom, IsanoSymptom, IsanoSymptom]
    | [
        IsanoSymptom,
        IsanoSymptom,
        IsanoSymptom,
        IsanoSymptom,
        IsanoSymptom,
        IsanoSymptom,
        IsanoSymptom,
        IsanoSymptom,
        IsanoSymptom
      ]
    | [
        IsanoSymptom,
        IsanoSymptom,
        IsanoSymptom,
        IsanoSymptom,
        IsanoSymptom,
        IsanoSymptom,
        IsanoSymptom,
        IsanoSymptom,
        IsanoSymptom,
        IsanoSymptom
      ];
  /**
   * @maxItems 5
   */
  nextSteps:
    | []
    | [string]
    | [string, string]
    | [string, string, string]
    | [string, string, string, string]
    | [string, string, string, string, string];
  ai: boolean;
}
/**
 * GET/POST /api/v1/patient/isano/sessions...: one session with the patient's companion.
 *
 * This interface was referenced by `IsanoThePatientSAIHealthCompanionVersion1`'s JSON-Schema
 * via the `definition` "IsanoSession".
 */
export interface IsanoSession {
  sessionId: string;
  status: "active" | "ended";
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  startedAt: string;
  endedAt: string | null;
  language: IsanoLanguage;
  aiAvailable: boolean;
  consent: "granted" | "withdrawn" | "never";
  redFlag: boolean;
  messages: IsanoMessage[];
  summary: IsanoSummary | null;
  treatmentRequestId: string | null;
  contentNotice: string | null;
}
/**
 * This interface was referenced by `IsanoThePatientSAIHealthCompanionVersion1`'s JSON-Schema
 * via the `definition` "IsanoSessionListItem".
 */
export interface IsanoSessionListItem {
  sessionId: string;
  status: "active" | "ended";
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  startedAt: string;
  endedAt: string | null;
  preview: string;
  redFlag: boolean;
  treatmentRequestId: string | null;
}
/**
 * POST /api/v1/patient/isano/sessions/{sessionId}/messages
 *
 * This interface was referenced by `IsanoThePatientSAIHealthCompanionVersion1`'s JSON-Schema
 * via the `definition` "IsanoMessageResult".
 */
export interface IsanoMessageResult {
  session: IsanoSession;
  /**
   * @minItems 1
   */
  added: [IsanoMessage, ...IsanoMessage[]];
}
/**
 * This interface was referenced by `IsanoThePatientSAIHealthCompanionVersion1`'s JSON-Schema
 * via the `definition` "IsanoMessageInput".
 */
export interface IsanoMessageInput {
  text: string;
  answer?: {
    questionId: string;
    value:
      | string
      | number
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
  };
}
/**
 * This interface was referenced by `IsanoThePatientSAIHealthCompanionVersion1`'s JSON-Schema
 * via the `definition` "IsanoSessionInput".
 */
export interface IsanoSessionInput {
  language?: IsanoLanguage;
}
/**
 * This interface was referenced by `IsanoThePatientSAIHealthCompanionVersion1`'s JSON-Schema
 * via the `definition` "TreatmentRequestInput".
 */
export interface TreatmentRequestInput {
  note?: string;
  readingsDays?: 7 | 30;
}
/**
 * "The AI prepares, the doctor chooses": a request for a doctor to review. Never names a medicine.
 *
 * This interface was referenced by `IsanoThePatientSAIHealthCompanionVersion1`'s JSON-Schema
 * via the `definition` "TreatmentRequest".
 */
export interface TreatmentRequest {
  requestId: string;
  sessionId: string | null;
  status: TreatmentRequestStatus;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  updatedAt: string;
  patientNote: string | null;
  summary: {
    text: string;
    symptoms: IsanoSymptom[];
    ai: boolean;
  };
  doctor: {
    userId: string;
    name: string;
  } | null;
  decision: {
    kind: "prescribed" | "visit_booked" | "declined";
    note: string | null;
    /**
     * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
     */
    at: string;
    prescriptionId: string | null;
  } | null;
  thread: {
    from: "doctor" | "patient";
    text: string;
    /**
     * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
     */
    at: string;
  }[];
  plan?: TreatmentPlanNotice | null;
}
/**
 * What the patient may know of the engine's plan: that one exists, never a medicine name.
 *
 * This interface was referenced by `IsanoThePatientSAIHealthCompanionVersion1`'s JSON-Schema
 * via the `definition` "TreatmentPlanNotice".
 */
export interface TreatmentPlanNotice {
  prepared: boolean;
  noticeKey: "doctor_checking_plan" | null;
  notice: string | null;
}
/**
 * GET /api/v1/clinical/treatment-requests: name, id and age only for a doctor who already cares for the patient or holds the request.
 *
 * This interface was referenced by `IsanoThePatientSAIHealthCompanionVersion1`'s JSON-Schema
 * via the `definition` "TreatmentRequestListItem".
 */
export interface TreatmentRequestListItem {
  requestId: string;
  status: TreatmentRequestStatus;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  updatedAt: string;
  urgent: boolean;
  patient: {
    userId: string | null;
    name: string | null;
    age: number | null;
    ageBand: string;
    sex: string | null;
  };
  doctor: {
    userId: string;
    name: string | null;
  } | null;
  aiSummary: boolean;
  proposal?: TreatmentProposalSummary | null;
}
/**
 * This interface was referenced by `IsanoThePatientSAIHealthCompanionVersion1`'s JSON-Schema
 * via the `definition` "TreatmentProposalSummary".
 */
export interface TreatmentProposalSummary {
  outcome: TreatmentProposalOutcome;
  protocolId: string | null;
  draft: boolean;
}
/**
 * GET /api/v1/clinical/treatment-requests/{requestId} (audited)
 *
 * This interface was referenced by `IsanoThePatientSAIHealthCompanionVersion1`'s JSON-Schema
 * via the `definition` "TreatmentRequestDetail".
 */
export interface TreatmentRequestDetail {
  requestId: string;
  sessionId: string | null;
  status: TreatmentRequestStatus;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  updatedAt: string;
  patientNote: string | null;
  summary: {
    text: string;
    symptoms: IsanoSymptom[];
    ai: boolean;
  };
  doctor: {
    userId: string;
    name: string;
  } | null;
  decision: {
    kind: "prescribed" | "visit_booked" | "declined";
    note: string | null;
    /**
     * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
     */
    at: string;
    prescriptionId: string | null;
  } | null;
  thread: {
    from: "doctor" | "patient";
    text: string;
    /**
     * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
     */
    at: string;
  }[];
  urgent: boolean;
  readingsDays: 7 | 30;
  draftPrescriptionId: string | null;
  patient: {
    userId: string;
    name: string | null;
    age: number | null;
    ageBand: string;
    sex: string | null;
  };
  preparedSummary: {
    text: string;
    symptoms: IsanoSymptom[];
    ai: boolean;
    sources: {
      label: string;
      messageId: string | null;
      quote: string | null;
    }[];
    notice: string | null;
  };
  session: {
    sessionId: string;
    /**
     * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
     */
    startedAt: string;
    endedAt: string | null;
    redFlag: boolean;
    language: IsanoLanguage;
  } | null;
  transcript: IsanoMessage[];
  readings: {
    measurementId: string;
    type: string;
    label: string;
    value: number;
    value2: number | null;
    unit: string;
    flag: string;
    /**
     * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
     */
    measuredAt: string;
    captureMethod: string | null;
  }[];
  medicines: string[];
  allergies: string[];
  results: string[];
  pastRequests: {
    requestId: string;
    status: TreatmentRequestStatus;
    /**
     * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
     */
    createdAt: string;
    decisionKind: string | null;
  }[];
  plan?: TreatmentPlanNotice | null;
  proposal?: TreatmentProposal | null;
  proposalOutcome?: ("accepted" | "changed") | null;
}
/**
 * The engine's proposal for the doctor (deterministic protocol match; DRAFT content while draft is true). The doctor checks, changes and signs.
 *
 * This interface was referenced by `IsanoThePatientSAIHealthCompanionVersion1`'s JSON-Schema
 * via the `definition` "TreatmentProposal".
 */
export interface TreatmentProposal {
  content: string;
  draft: boolean;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  at: string;
  outcome: TreatmentProposalOutcome;
  protocol: {
    id: string;
    title: string;
    sources: {}[];
  } | null;
  reasons: string[];
  cautions: string[];
  items: {
    medicineCode: string;
    name: string | null;
    form: string | null;
    strength: string | null;
    route: string | null;
    dose: string;
    frequency: string;
    durationDays: number;
    quantity: string;
    instructions: string | null;
  }[];
  selfCare: string[];
  explanation: string;
  exclusionsChecked: {
    id: unknown;
    hit: unknown;
    route: unknown;
    reason: unknown;
  }[];
  considered: {
    id: unknown;
    applies: unknown;
  }[];
  facts: {};
  medicineChecks: {
    medicineCode: string;
    severity: "serious" | "caution";
    message: string;
  }[];
  notice: string;
}
/**
 * An unsigned draft prescription: pre-filled with the engine proposal's items when the proposal is "treat" (prefilled true), else empty. The doctor checks, changes and signs.
 *
 * This interface was referenced by `IsanoThePatientSAIHealthCompanionVersion1`'s JSON-Schema
 * via the `definition` "PrescribeResult".
 */
export interface PrescribeResult {
  prescriptionId: string;
  prefilled?: boolean;
  itemCount?: number;
  protocolId?: string | null;
}
/**
 * Plain facts from the patient's own readings; AI-worded only with consent.
 *
 * This interface was referenced by `IsanoThePatientSAIHealthCompanionVersion1`'s JSON-Schema
 * via the `definition` "IsanoInsight".
 */
export interface IsanoInsight {
  id: string;
  title: string;
  text: string;
  ai: boolean;
  level: "info" | "watch";
  basedOn: {
    type: string;
    /**
     * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
     */
    from: string;
    /**
     * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
     */
    to: string;
    count: number;
  }[];
  action?: {
    kind: "view_readings" | "add_reading" | "talk_to_isano" | "book_doctor";
    label: string;
  };
}
/**
 * POST /api/v1/patient/readings/photo: a suggestion the patient checks before saving it as a reading (source photo).
 *
 * This interface was referenced by `IsanoThePatientSAIHealthCompanionVersion1`'s JSON-Schema
 * via the `definition` "ReadingPhotoResult".
 */
export interface ReadingPhotoResult {
  fileId: string;
  suggestion: {
    type: string;
    values: {
      value: number;
      value2?: number;
    };
    unit: string;
    /**
     * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
     */
    takenAt?: string;
    confidence: "high" | "medium" | "low";
  } | null;
  note: string;
}
