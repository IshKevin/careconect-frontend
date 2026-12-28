import type { ScreeningAnswersInput } from '@/contracts/generated/screening/screening.v1';
import type { PatientProgramme, ProgrammeQuestion, ProgrammeReading, ScreeningResultLevel, ScreeningVisit } from '@/lib/api/screening';

// Pure helpers for the online screening pages (the same rules as the mobile app's
// src/features/screening/logic.ts). The engine on the server scores the answers; these only check
// that the form is complete and pick words and colours.

export const RESULT_KEY = { normal: 'resultNormal', see_doctor: 'resultSeeDoctor', urgent: 'resultUrgent' } as const;

export const RESULT_TONE: Record<ScreeningResultLevel, string> = {
  normal: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  see_doctor: 'bg-amber-50 text-amber-900 ring-amber-200',
  urgent: 'bg-rose-50 text-rose-800 ring-rose-200',
};

export const isActiveVisit = (v: Pick<ScreeningVisit, 'status'>) => v.status === 'waiting' || v.status === 'in_call';

/** How often a waiting page asks again (the "doctor ready" notification may also arrive). */
export const VISIT_POLL_MS = 5000;

/** People ahead in the queue (null when unknown). */
export const aheadOf = (v: Pick<ScreeningVisit, 'position' | 'waitingAhead'>) =>
  v.waitingAhead ?? (v.position != null ? Math.max(0, v.position - 1) : null);

export const REASON_MAX = 1000;

export type OutcomeAction = 'treatment' | 'emergency' | 'book' | null;
export const outcomeAction = (outcome: ScreeningVisit['outcome']): OutcomeAction => {
  if (!outcome) return null;
  if (outcome.emergencyCaseId || outcome.kind === 'emergency') return 'emergency';
  if (outcome.treatmentRequestId) return 'treatment';
  if (outcome.kind === 'book_visit' || outcome.kind === 'refer') return 'book';
  return null;
};

// ---------------------------------------------------------------- programme answers

export type AnswerState = Record<string, string | string[]>;
export interface ReadingEntry {
  value: string;
  value2: string;
  unit: string;
}
export type ReadingState = Record<string, ReadingEntry>;

export const twoValues = (type: string) => type === 'blood_pressure';

/** An "exclusive" option ("None of these") clears the others, and the other way round. */
export const toggleOption = (question: ProgrammeQuestion, current: string[], optionId: string): string[] => {
  if (current.includes(optionId)) return current.filter((o) => o !== optionId);
  const exclusive = new Set((question.options ?? []).filter((o) => o.exclusive).map((o) => o.id));
  if (exclusive.has(optionId)) return [optionId];
  return [...current.filter((o) => !exclusive.has(o)), optionId];
};

const parseNumber = (text: string): number | null => {
  const cleaned = text.trim().replace(',', '.');
  if (!/^\d+(\.\d+)?$/.test(cleaned)) return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
};

export type FormErrorKey = 'formRequired' | 'formNumber' | 'formRange' | 'formReadingRequired' | 'formBothNumbers';
export interface FieldError {
  field: string;
  key: FormErrorKey;
  vars?: Record<string, number>;
}

const isBlank = (value: string | string[] | undefined) => (Array.isArray(value) ? value.length === 0 : !value || !value.trim());

export const checkAnswers = (questions: ProgrammeQuestion[], readings: ProgrammeReading[], answers: AnswerState, values: ReadingState): FieldError[] => {
  const errors: FieldError[] = [];
  for (const q of questions) {
    const value = answers[q.id];
    if (isBlank(value)) {
      if (q.required) errors.push({ field: q.id, key: 'formRequired' });
      continue;
    }
    if (q.type === 'number') {
      const n = parseNumber(String(value));
      if (n == null) errors.push({ field: q.id, key: 'formNumber' });
      else if ((q.min != null && n < q.min) || (q.max != null && n > q.max)) errors.push({ field: q.id, key: 'formRange', vars: { min: q.min ?? 0, max: q.max ?? n } });
    }
  }
  for (const r of readings) {
    const entry = values[r.type];
    if (!entry || (!entry.value.trim() && !entry.value2.trim())) {
      if (r.required) errors.push({ field: `reading:${r.type}`, key: 'formReadingRequired' });
      continue;
    }
    const first = parseNumber(entry.value);
    const second = twoValues(r.type) ? parseNumber(entry.value2) : 0;
    if (first == null || first <= 0 || second == null || second <= 0) errors.push({ field: `reading:${r.type}`, key: twoValues(r.type) ? 'formBothNumbers' : 'formNumber' });
  }
  return errors;
};

export const answersBody = (programme: Pick<PatientProgramme, 'questions' | 'readings'>, answers: AnswerState, values: ReadingState, language: 'en' | 'rw' | 'fr'): ScreeningAnswersInput => {
  const out: ScreeningAnswersInput['answers'] = {};
  for (const q of programme.questions) {
    const value = answers[q.id];
    if (isBlank(value)) continue;
    out[q.id] = q.type === 'number' ? (parseNumber(String(value)) ?? undefined) : value;
  }
  const readings: NonNullable<ScreeningAnswersInput['readings']> = [];
  for (const r of programme.readings) {
    const entry = values[r.type];
    const value = entry ? parseNumber(entry.value) : null;
    if (!entry || value == null) continue;
    const value2 = twoValues(r.type) ? parseNumber(entry.value2) : null;
    const unit = entry.unit || r.units?.[0];
    readings.push({ type: r.type, value, ...(value2 != null ? { value2 } : {}), ...(unit ? { unit } : {}) });
  }
  return { answers: out, ...(readings.length ? { readings } : {}), language };
};

/** Server field errors (details: [[{ field, message }]]) as plain sentences. */
export const serverFieldMessages = (error: unknown): string[] => {
  const details = (error as { response?: { data?: { error?: { details?: unknown } } } })?.response?.data?.error?.details;
  if (!Array.isArray(details)) return [];
  return details
    .flat()
    .map((d) => (d && typeof (d as { message?: unknown }).message === 'string' ? (d as { message: string }).message : null))
    .filter((m): m is string => Boolean(m));
};

/** Programmes still to answer first, then the rest, latest end date first. */
export const sortProgrammes = <T extends { open: boolean; endsOn: string; enrolment: { status: string } | null }>(list: T[]) =>
  [...list].sort((a, b) => {
    const todo = (p: T) => (p.open && p.enrolment?.status !== 'completed' ? 0 : 1);
    return todo(a) - todo(b) || b.endsOn.localeCompare(a.endsOn);
  });

/** The error code of an axios error ({ error: { code } }). */
export const errorCode = (error: unknown): string | null => {
  const body = (error as { response?: { data?: { error?: { code?: unknown } } } })?.response?.data;
  return typeof body?.error?.code === 'string' ? body.error.code : null;
};
export const errorStatus = (error: unknown): number | null => (error as { response?: { status?: number } })?.response?.status ?? null;
