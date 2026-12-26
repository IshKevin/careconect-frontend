/* Generated from isanomed-contracts by scripts/generate.mjs. Do not edit; change the schema and run `npm run generate`. */
/**
 * This interface was referenced by `IsanoMedPatientIntakeVersion1`'s JSON-Schema
 * via the `definition` "IntakeStatus".
 */
export type IntakeStatus = "in_progress" | "emergency" | "submitted" | "cancelled";
/**
 * This interface was referenced by `IsanoMedPatientIntakeVersion1`'s JSON-Schema
 * via the `definition` "IntakeStage".
 */
export type IntakeStage = "warning" | "required" | "optional" | "review" | "done";
/**
 * single: an option id; multi: option ids; scale: a number; text: free text; null skips an optional question.
 *
 * This interface was referenced by `IsanoMedPatientIntakeVersion1`'s JSON-Schema
 * via the `definition` "IntakeAnswerValue".
 */
export type IntakeAnswerValue = string | number | string[] | null;

/**
 * The AI-assisted (or fixed-form) symptom intake as the patient goes through it: start, answer, submit, cancel; plus the admin AI usage counts. See README.md in this folder.
 */
export interface IsanoMedPatientIntakeVersion1 {
  [k: string]: unknown | undefined;
}
/**
 * This interface was referenced by `IsanoMedPatientIntakeVersion1`'s JSON-Schema
 * via the `definition` "IntakeStartRequest".
 */
export interface IntakeStartRequest {
  /**
   * The patient's own words. Trimmed.
   */
  concern: string;
  language?: "en" | "rw";
  /**
   * One of the patient's upcoming appointments.
   */
  appointmentId?: string;
}
/**
 * This interface was referenced by `IsanoMedPatientIntakeVersion1`'s JSON-Schema
 * via the `definition` "IntakeAnswersRequest".
 */
export interface IntakeAnswersRequest {
  /**
   * Answers to the questions on screen, keyed by question id. Ids not on screen are refused; optional questions left out are recorded as skipped.
   */
  answers: {
    [k: string]: IntakeAnswerValue;
  };
}
/**
 * This interface was referenced by `IsanoMedPatientIntakeVersion1`'s JSON-Schema
 * via the `definition` "IntakeQuestion".
 */
export interface IntakeQuestion {
  /**
   * Send answers under this id. A warning re-check has the suffix _recheck.
   */
  id: string;
  type: "single" | "multi" | "scale" | "text";
  required: boolean;
  /**
   * In the intake's language when approved, otherwise English.
   */
  text: string;
  options: {
    id: string;
    text: string;
    exclusive: boolean;
  }[];
  min: number | null;
  max: number | null;
  /**
   * Text questions only (default 1000); null otherwise.
   */
  maxLength: number | null;
}
/**
 * The intake as the patient sees it. Never contains AI output.
 *
 * This interface was referenced by `IsanoMedPatientIntakeVersion1`'s JSON-Schema
 * via the `definition` "Intake".
 */
export interface Intake {
  intakeId: string;
  status: IntakeStatus;
  stage: IntakeStage;
  /**
   * Whether the AI service may help with this intake. Can turn false mid-way (fallback to fixed form), never back.
   */
  aiAssisted: boolean;
  concern: string;
  language: "en" | "rw";
  /**
   * What to show now. Empty in review and when closed.
   */
  questions: IntakeQuestion[];
  /**
   * Text to show above the questions, e.g. why a warning question is asked again.
   */
  note: string | null;
  answers: {
    questionId: string;
    questionText: string;
    answerText: string;
  }[];
  /**
   * Set when status is emergency: show it and nothing else.
   */
  emergency: {
    advice: string;
    phone: "912";
  } | null;
  /**
   * Set when the questions are an unapproved draft (test environments).
   */
  contentNotice: string | null;
  appointmentId: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  submittedAt: string | null;
}
/**
 * This interface was referenced by `IsanoMedPatientIntakeVersion1`'s JSON-Schema
 * via the `definition` "IntakeListItem".
 */
export interface IntakeListItem {
  intakeId: string;
  status: IntakeStatus;
  stage: IntakeStage;
  /**
   * Cut to 140 characters with an ellipsis.
   */
  concern: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  submittedAt: string | null;
}
/**
 * Counts only, no patient content.
 *
 * This interface was referenced by `IsanoMedPatientIntakeVersion1`'s JSON-Schema
 * via the `definition` "AiUsageSummary".
 */
export interface AiUsageSummary {
  days: number;
  configured: boolean;
  byCapability: {
    capability:
      | "extract"
      | "interview"
      | "summary"
      | "explain"
      | "documents"
      | "companion"
      | "companion_summary"
      | "insights"
      | "reading_photo";
    status: "succeeded" | "failed";
    count: number;
    avgLatencyMs: number;
    rejectedItems: number;
  }[];
  errors: {
    capability:
      | "extract"
      | "interview"
      | "summary"
      | "explain"
      | "documents"
      | "companion"
      | "companion_summary"
      | "insights"
      | "reading_photo";
    errorCode: string | null;
    count: number;
  }[];
  intakes: {
    status: IntakeStatus;
    mode: "ai" | "fixed_form";
    count: number;
  }[];
  /**
   * Every UTC calendar day of the window, oldest first, zeros included.
   */
  perDay?: {
    /**
     * A calendar date in Rwanda (Africa/Kigali), YYYY-MM-DD.
     */
    day: string;
    runs: number;
    failed: number;
    avgLatencyMs: number | null;
  }[];
  /**
   * Patients by their current ai_assistance consent; never = no decision recorded.
   */
  consent?: {
    granted: number;
    withdrawn: number;
    never: number;
  };
  /**
   * Clinician feedback on AI results in the window, by the stored action name.
   */
  feedback?: {
    approved: number;
    edited: number;
    rejected: number;
  };
}
