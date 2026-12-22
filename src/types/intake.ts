// Section 6.2 intake workflow. Mirrors careconect-bn/src/services/intake.service.ts.

export type IntakeStatus = 'in_progress' | 'emergency' | 'submitted' | 'cancelled';
export type IntakeStage = 'warning' | 'required' | 'optional' | 'review' | 'done';
export type IntakeAnswerValue = string | string[] | number | null;

export interface IntakeQuestion {
  id: string;
  type: 'single' | 'multi' | 'scale' | 'text';
  required: boolean;
  text: string;
  options: { id: string; text: string; exclusive: boolean }[];
  min: number | null;
  max: number | null;
  maxLength: number | null;
}

export interface Intake {
  intakeId: string;
  status: IntakeStatus;
  stage: IntakeStage;
  aiAssisted: boolean;
  concern: string;
  language: string;
  questions: IntakeQuestion[];
  note: string | null;
  answers: { questionId: string; questionText: string; answerText: string }[];
  emergency: { advice: string; phone: string } | null;
  contentNotice: string | null;
  appointmentId: string | null;
  createdAt: string;
  submittedAt: string | null;
}

export interface IntakeListItem {
  intakeId: string;
  status: IntakeStatus;
  stage: IntakeStage;
  concern: string;
  createdAt: string;
  submittedAt: string | null;
}

export interface AiTrace {
  model: string | null;
  promptVersion: string | null;
  schemaVersion: string | null;
  configVersion: string | null;
  contentVersion: string | null;
  requestId: string;
  rejectedItems: number;
}

export interface AiFeedbackItem {
  action: 'approved' | 'edited' | 'rejected';
  comment: string | null;
  editedOutput: { statements: string[] } | null;
  clinicianUserId: string;
  createdAt: string;
}

export interface ExtractedSymptom {
  code: string | null;
  label: string;
  status: 'reported' | 'denied' | 'uncertain';
  onset?: string | null;
  severity?: 'mild' | 'moderate' | 'severe' | null;
  sourceIds: string[];
  quote: string;
}

export interface AiRunView<T> {
  runId: string;
  createdAt: string;
  output: T;
  trace: AiTrace;
  feedback: AiFeedbackItem[];
}

export interface SummaryOutput {
  statements: { text: string; sourceIds: string[]; certainty: 'supported' | 'uncertain' }[];
  uncertainties: { text: string; sourceIds: string[] }[];
  notice: string;
}

export interface ExtractOutput {
  symptoms: ExtractedSymptom[];
  missingInformation: string[];
  conflicts: { description: string; sourceIds: string[] }[];
}

export interface ClinicianIntake {
  intakeId: string;
  status: IntakeStatus;
  concern: string;
  language: string;
  profile: { ageBand: string; sex: string };
  emergencyOptions: string[];
  graph: { id: string; version: string; status: string };
  mode: 'ai' | 'fixed_form';
  fallbackReason: string | null;
  answers: { sourceId: string; questionId: string; questionText: string; answerText: string; answeredAt: string }[];
  skippedQuestionIds: string[];
  ai: {
    notice: string;
    extraction: AiRunView<ExtractOutput> | null;
    summary: AiRunView<SummaryOutput> | null;
    failedCalls: number;
  };
  createdAt: string;
  submittedAt: string | null;
}

export interface ClinicianIntakeListItem {
  intakeId: string;
  status: IntakeStatus;
  concern: string;
  aiAssisted: boolean;
  createdAt: string;
  submittedAt: string | null;
}

export interface AiUsage {
  days: number;
  configured: boolean;
  byCapability: { capability: string; status: 'succeeded' | 'failed'; count: number; avgLatencyMs: number; rejectedItems: number }[];
  errors: { capability: string; errorCode: string | null; count: number }[];
  intakes: { status: IntakeStatus; mode: 'ai' | 'fixed_form'; count: number }[];
}
