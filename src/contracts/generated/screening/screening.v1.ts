/* Generated from isanomed-contracts by scripts/generate.mjs. Do not edit; change the schema and run `npm run generate`. */
/**
 * This interface was referenced by `OnlineScreeningByDoctorsVersion1`'s JSON-Schema
 * via the `definition` "ScreeningLanguage".
 */
export type ScreeningLanguage = "en" | "rw" | "fr";
/**
 * This interface was referenced by `OnlineScreeningByDoctorsVersion1`'s JSON-Schema
 * via the `definition` "ScreeningVisitStatus".
 */
export type ScreeningVisitStatus = "waiting" | "in_call" | "completed" | "left";
/**
 * This interface was referenced by `OnlineScreeningByDoctorsVersion1`'s JSON-Schema
 * via the `definition` "ScreeningOutcomeKind".
 */
export type ScreeningOutcomeKind = "no_action" | "advice" | "treatment_request" | "book_visit" | "refer" | "emergency";
/**
 * This interface was referenced by `OnlineScreeningByDoctorsVersion1`'s JSON-Schema
 * via the `definition` "ScreeningResultLevel".
 */
export type ScreeningResultLevel = "normal" | "see_doctor" | "urgent";
/**
 * This interface was referenced by `OnlineScreeningByDoctorsVersion1`'s JSON-Schema
 * via the `definition` "ScreeningReviewStatus".
 */
export type ScreeningReviewStatus = "pending" | "in_review" | "confirmed" | "corrected";
/**
 * This interface was referenced by `OnlineScreeningByDoctorsVersion1`'s JSON-Schema
 * via the `definition` "ProgrammeAudience".
 */
export type ProgrammeAudience =
  | {
      kind: "all";
    }
  | {
      kind: "facility";
      facilityId: string;
    };

/**
 * Live video screening queue, the doctors' review queue (no call) and screening programmes (careconect-bn). Engine results come from DRAFT clinical content until approved.
 */
export interface OnlineScreeningByDoctorsVersion1 {
  [k: string]: unknown | undefined;
}
/**
 * The engine's doctor-facing assessment (deterministic, from DRAFT content while draft is true).
 *
 * This interface was referenced by `OnlineScreeningByDoctorsVersion1`'s JSON-Schema
 * via the `definition` "EngineAssessment".
 */
export interface EngineAssessment {
  content: string | null;
  level: ScreeningResultLevel;
  outcome?: "treat" | "self_care" | "visit" | "emergency";
  summary: string;
  reasons: string[];
  symptoms: string[];
  protocolId?: string | null;
  draft: boolean;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  at: string;
}
/**
 * This interface was referenced by `OnlineScreeningByDoctorsVersion1`'s JSON-Schema
 * via the `definition` "ScreeningVisitInput".
 */
export interface ScreeningVisitInput {
  reason?: string;
  sessionId?: string;
  language?: ScreeningLanguage;
}
/**
 * This interface was referenced by `OnlineScreeningByDoctorsVersion1`'s JSON-Schema
 * via the `definition` "PatientVisitOutcome".
 */
export interface PatientVisitOutcome {
  kind: ScreeningOutcomeKind;
  message: string;
  treatmentRequestId: string | null;
  emergencyCaseId: string | null;
}
/**
 * A live video screening visit as the patient sees it.
 *
 * This interface was referenced by `OnlineScreeningByDoctorsVersion1`'s JSON-Schema
 * via the `definition` "ScreeningVisit".
 */
export interface ScreeningVisit {
  visitId: string;
  status: ScreeningVisitStatus;
  reason: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  position: number | null;
  waitingAhead: number | null;
  doctor: {
    name: string | null;
  } | null;
  takenAt: string | null;
  completedAt: string | null;
  leftAt: string | null;
  canJoin: boolean;
  videoPath: string;
  outcome: PatientVisitOutcome | null;
}
/**
 * A 15-minute link that opens the patient web page for this visit (for phones without WebRTC).
 *
 * This interface was referenced by `OnlineScreeningByDoctorsVersion1`'s JSON-Schema
 * via the `definition` "ScreeningJoinLink".
 */
export interface ScreeningJoinLink {
  url: string;
  path: string;
  linkToken: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  expiresAt: string;
}
/**
 * This interface was referenced by `OnlineScreeningByDoctorsVersion1`'s JSON-Schema
 * via the `definition` "ScreeningJoinLinkInput".
 */
export interface ScreeningJoinLinkInput {
  linkToken: string;
}
/**
 * Video credentials; connect to the /video socket.io namespace as for appointments.
 *
 * This interface was referenced by `OnlineScreeningByDoctorsVersion1`'s JSON-Schema
 * via the `definition` "ScreeningJoin".
 */
export interface ScreeningJoin {
  screeningVisitId: string;
  appointmentId: null;
  joinToken: string;
  iceServers: {}[];
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  expiresAt: string;
  isOwner: boolean;
}
/**
 * This interface was referenced by `OnlineScreeningByDoctorsVersion1`'s JSON-Schema
 * via the `definition` "ScreeningLinkExchange".
 */
export interface ScreeningLinkExchange {
  visit: ScreeningVisit;
  join: ScreeningJoin | null;
}
/**
 * This interface was referenced by `OnlineScreeningByDoctorsVersion1`'s JSON-Schema
 * via the `definition` "ScreeningVisitQueueItem".
 */
export interface ScreeningVisitQueueItem {
  visitId: string;
  status: ScreeningVisitStatus;
  position: number | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  waitedMinutes: number;
  urgent: boolean;
  engineLevel: ScreeningResultLevel | null;
  reason: string | null;
  patient: {
    userId: string;
    name: string | null;
    ageBand: string;
    sex: string | null;
  };
  doctor: {
    userId: string;
    name: string | null;
  } | null;
  outcome: ScreeningOutcomeKind | null;
}
/**
 * This interface was referenced by `OnlineScreeningByDoctorsVersion1`'s JSON-Schema
 * via the `definition` "DoctorVisitOutcome".
 */
export interface DoctorVisitOutcome {
  kind: ScreeningOutcomeKind;
  note: string;
  patientMessage: string;
  treatmentRequestId: string | null;
  emergencyCaseId: string | null;
}
/**
 * What the doctor sees during a screening call (audited read).
 *
 * This interface was referenced by `OnlineScreeningByDoctorsVersion1`'s JSON-Schema
 * via the `definition` "ScreeningVisitDetail".
 */
export interface ScreeningVisitDetail {
  visitId: string;
  status: ScreeningVisitStatus;
  reason: string | null;
  language: ScreeningLanguage;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  takenAt: string | null;
  completedAt: string | null;
  doctor: {
    userId: string;
    name: string | null;
  } | null;
  patient: {
    userId: string;
    name: string | null;
    ageBand: string;
    sex: string | null;
    dateOfBirth: string | null;
  };
  assessment: EngineAssessment | null;
  assessmentNotice: string | null;
  session: {} | null;
  transcript: {
    messageId: unknown;
    role: unknown;
    text: unknown;
    createdAt: unknown;
  }[];
  readings: {
    measurementId: string;
    type: string;
    label: string;
    value: number;
    value2: number | null;
    unit: string;
    flag: string | null;
    /**
     * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
     */
    measuredAt: string;
  }[];
  medicines: string[];
  allergies: string[];
  previousVisits: {}[];
  outcome: DoctorVisitOutcome | null;
  videoPath: string;
}
/**
 * note is clinical (not shown to the patient); patientMessage is required for advice.
 *
 * This interface was referenced by `OnlineScreeningByDoctorsVersion1`'s JSON-Schema
 * via the `definition` "ScreeningOutcomeInput".
 */
export interface ScreeningOutcomeInput {
  outcome: ScreeningOutcomeKind;
  note: string;
  patientMessage?: string;
}
/**
 * This interface was referenced by `OnlineScreeningByDoctorsVersion1`'s JSON-Schema
 * via the `definition` "ReviewDecision".
 */
export interface ReviewDecision {
  kind: "confirmed" | "corrected";
  result: ScreeningResultLevel;
  note: string | null;
  nextStep: "none" | "book_visit";
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  at: string;
  by: {
    userId: string;
    name: string | null;
  };
}
/**
 * This interface was referenced by `OnlineScreeningByDoctorsVersion1`'s JSON-Schema
 * via the `definition` "PatientReviewDecision".
 */
export interface PatientReviewDecision {
  kind: "confirmed" | "corrected";
  result: ScreeningResultLevel;
  note: string | null;
  nextStep: "none" | "book_visit";
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  at: string;
  doctor: {
    name: string | null;
  };
}
/**
 * This interface was referenced by `OnlineScreeningByDoctorsVersion1`'s JSON-Schema
 * via the `definition` "ProgrammeRef".
 */
export interface ProgrammeRef {
  programmeId: string;
  title: string;
}
/**
 * This interface was referenced by `OnlineScreeningByDoctorsVersion1`'s JSON-Schema
 * via the `definition` "ScreeningReviewListItem".
 */
export interface ScreeningReviewListItem {
  reviewId: string;
  source: "programme" | "isano";
  status: ScreeningReviewStatus;
  urgent: boolean;
  engineLevel: ScreeningResultLevel;
  summary: string;
  programme: ProgrammeRef | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  patient: {
    userId: string;
    name: string | null;
    ageBand: string;
    sex: string | null;
  };
  doctor: {
    userId: string;
    name: string | null;
  } | null;
  finalResult: ScreeningResultLevel | null;
}
/**
 * A review for the doctor (audited read).
 *
 * This interface was referenced by `OnlineScreeningByDoctorsVersion1`'s JSON-Schema
 * via the `definition` "ScreeningReviewDetail".
 */
export interface ScreeningReviewDetail {
  reviewId: string;
  source: "programme" | "isano";
  status: ScreeningReviewStatus;
  urgent: boolean;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  updatedAt: string;
  engineResult: EngineAssessment;
  doctor: {
    userId: string;
    name: string | null;
  } | null;
  decision: ReviewDecision | null;
  patient: {
    userId: string;
    name: string | null;
    ageBand: string;
    sex: string | null;
  };
  programme: {
    programmeId: string;
    title: string;
    templateId: string;
  } | null;
  answers: {
    questionId: string;
    text: string;
    answer: string;
    value: unknown;
  }[];
  programmeReadings: {}[];
  programmeResult: {} | null;
  session: {} | null;
  transcript: {
    messageId: unknown;
    role: unknown;
    text: unknown;
    createdAt: unknown;
  }[];
  readings: {
    measurementId: string;
    type: string;
    label: string;
    value: number;
    value2: number | null;
    unit: string;
    flag: string | null;
    /**
     * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
     */
    measuredAt: string;
  }[];
  medicines: string[];
  allergies: string[];
}
/**
 * The patient's view: never the engine's reasons.
 *
 * This interface was referenced by `OnlineScreeningByDoctorsVersion1`'s JSON-Schema
 * via the `definition` "PatientScreeningReview".
 */
export interface PatientScreeningReview {
  reviewId: string;
  source: "programme" | "isano";
  programme: ProgrammeRef | null;
  sessionId: string | null;
  status: ScreeningReviewStatus;
  engineLevel: ScreeningResultLevel;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  decision: PatientReviewDecision | null;
  notice: string | null;
}
/**
 * This interface was referenced by `OnlineScreeningByDoctorsVersion1`'s JSON-Schema
 * via the `definition` "ScreeningReviewConfirmInput".
 */
export interface ScreeningReviewConfirmInput {
  note?: string;
}
/**
 * This interface was referenced by `OnlineScreeningByDoctorsVersion1`'s JSON-Schema
 * via the `definition` "ScreeningReviewCorrectInput".
 */
export interface ScreeningReviewCorrectInput {
  result: ScreeningResultLevel;
  note: string;
  nextStep?: "none" | "book_visit";
}
/**
 * A DRAFT programme template from screening-programmes content (texts in en/rw/fr; rw/fr may be null).
 *
 * This interface was referenced by `OnlineScreeningByDoctorsVersion1`'s JSON-Schema
 * via the `definition` "ScreeningTemplate".
 */
export interface ScreeningTemplate {
  templateId: string;
  content: string;
  draft: boolean;
  title: {
    en: string;
    rw?: string | null;
    fr?: string | null;
  };
  description: {
    en: string;
    rw?: string | null;
    fr?: string | null;
  };
  audience: {};
  sources: {}[];
  questions: {}[];
  readings: {}[];
  flagForDoctor?: ScreeningResultLevel[];
}
/**
 * This interface was referenced by `OnlineScreeningByDoctorsVersion1`'s JSON-Schema
 * via the `definition` "ProgrammeCounts".
 */
export interface ProgrammeCounts {
  joined: number;
  completed: number;
  flagged: number;
  reviewed: number;
  pendingReview: number;
  results: {
    normal: number;
    see_doctor: number;
    urgent: number;
  };
}
/**
 * A screening programme with its dashboard counts (template only in the detail).
 *
 * This interface was referenced by `OnlineScreeningByDoctorsVersion1`'s JSON-Schema
 * via the `definition` "ScreeningProgramme".
 */
export interface ScreeningProgramme {
  programmeId: string;
  templateId: string;
  content: string;
  draft: boolean;
  title: string;
  description: string | null;
  audience: ProgrammeAudience;
  /**
   * A calendar date in Rwanda (Africa/Kigali), YYYY-MM-DD.
   */
  startsOn: string;
  /**
   * A calendar date in Rwanda (Africa/Kigali), YYYY-MM-DD.
   */
  endsOn: string;
  status: "active" | "closed";
  open: boolean;
  createdBy: {
    userId: string;
    name: string | null;
  };
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  updatedAt: string;
  closedAt: string | null;
  counts: ProgrammeCounts;
  template?: {};
}
/**
 * This interface was referenced by `OnlineScreeningByDoctorsVersion1`'s JSON-Schema
 * via the `definition` "ScreeningProgrammeInput".
 */
export interface ScreeningProgrammeInput {
  templateId: string;
  title?: string;
  description?: string;
  audience: ProgrammeAudience;
  /**
   * A calendar date in Rwanda (Africa/Kigali), YYYY-MM-DD.
   */
  startsOn: string;
  /**
   * A calendar date in Rwanda (Africa/Kigali), YYYY-MM-DD.
   */
  endsOn: string;
}
/**
 * At least one field.
 *
 * This interface was referenced by `OnlineScreeningByDoctorsVersion1`'s JSON-Schema
 * via the `definition` "ScreeningProgrammeUpdate".
 */
export interface ScreeningProgrammeUpdate {
  title?: string;
  description?: string;
  /**
   * A calendar date in Rwanda (Africa/Kigali), YYYY-MM-DD.
   */
  endsOn?: string;
  status?: "closed";
}
/**
 * This interface was referenced by `OnlineScreeningByDoctorsVersion1`'s JSON-Schema
 * via the `definition` "ScreeningEnrolmentRow".
 */
export interface ScreeningEnrolmentRow {
  enrolmentId: string;
  status: "enrolled" | "completed";
  resultLevel: ScreeningResultLevel | null;
  flagged: boolean;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  enrolledAt: string;
  completedAt: string | null;
  patient: {
    userId: string;
    name: string | null;
    ageBand: string;
    sex: string | null;
  };
  review: {
    reviewId: string;
    status: ScreeningReviewStatus;
    finalResult: ScreeningResultLevel | null;
  } | null;
}
/**
 * This interface was referenced by `OnlineScreeningByDoctorsVersion1`'s JSON-Schema
 * via the `definition` "PatientProgrammeListItem".
 */
export interface PatientProgrammeListItem {
  programmeId: string;
  templateId: string;
  title: string;
  description: string | null;
  /**
   * A calendar date in Rwanda (Africa/Kigali), YYYY-MM-DD.
   */
  startsOn: string;
  /**
   * A calendar date in Rwanda (Africa/Kigali), YYYY-MM-DD.
   */
  endsOn: string;
  open: boolean;
  draft: boolean;
  enrolment: {
    enrolmentId: string;
    status: "enrolled" | "completed";
    resultLevel: ScreeningResultLevel | null;
    completedAt: string | null;
  } | null;
}
/**
 * This interface was referenced by `OnlineScreeningByDoctorsVersion1`'s JSON-Schema
 * via the `definition` "ProgrammeResultForPatient".
 */
export interface ProgrammeResultForPatient {
  level: ScreeningResultLevel;
  advice: string;
  reasons: string[];
  score: number | null;
  flagged: boolean;
  emergencyCaseId: string | null;
}
/**
 * A programme for the patient, texts in the asked language (English when rw/fr are not written yet).
 *
 * This interface was referenced by `OnlineScreeningByDoctorsVersion1`'s JSON-Schema
 * via the `definition` "PatientProgramme".
 */
export interface PatientProgramme {
  programmeId: string;
  templateId: string;
  title: string;
  description: string | null;
  /**
   * A calendar date in Rwanda (Africa/Kigali), YYYY-MM-DD.
   */
  startsOn: string;
  /**
   * A calendar date in Rwanda (Africa/Kigali), YYYY-MM-DD.
   */
  endsOn: string;
  open: boolean;
  draft: boolean;
  notice: string | null;
  eligible: boolean;
  questions: {
    id: unknown;
    type: unknown;
    required: unknown;
    text: unknown;
  }[];
  readings: {
    type: unknown;
    required: unknown;
    label: unknown;
  }[];
  enrolment: {
    enrolmentId: string;
    status: "enrolled" | "completed";
    /**
     * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
     */
    enrolledAt: string;
    completedAt: string | null;
    result: ProgrammeResultForPatient | null;
    review: PatientScreeningReview | null;
  } | null;
}
/**
 * This interface was referenced by `OnlineScreeningByDoctorsVersion1`'s JSON-Schema
 * via the `definition` "ScreeningEnrolInput".
 */
export interface ScreeningEnrolInput {
  language?: ScreeningLanguage;
}
/**
 * This interface was referenced by `OnlineScreeningByDoctorsVersion1`'s JSON-Schema
 * via the `definition` "ScreeningAnswersInput".
 */
export interface ScreeningAnswersInput {
  answers: {
    [k: string]: (string | number | string[]) | undefined;
  };
  readings?: {
    type: string;
    value?: number;
    value2?: number;
    unit?: string;
    /**
     * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
     */
    measuredAt?: string;
    measurementId?: string;
  }[];
  language?: ScreeningLanguage;
}
