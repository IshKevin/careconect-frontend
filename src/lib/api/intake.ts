import api from './api';
import type { AiUsage, ClinicianIntake, ClinicianIntakeListItem, Intake, IntakeAnswerValue, IntakeListItem } from '@/types/intake';

// Section 6.2 intake. The server decides every step (emergency rules, which questions, AI use);
// the app only shows what it returns.

type Envelope<T> = { success: boolean; data: T };
const get = async <T>(url: string, params?: Record<string, unknown>) => (await api.get<Envelope<T>>(url, { params })).data.data;
const post = async <T>(url: string, body?: unknown) => (await api.post<Envelope<T>>(url, body)).data.data;

export const listIntakes = () => get<IntakeListItem[]>('/patient/intake');
export const getIntake = (id: string) => get<Intake>(`/patient/intake/${id}`);
export const startIntake = (input: { concern: string; language?: 'en' | 'rw'; appointmentId?: string }) => post<Intake>('/patient/intake', input);
export const answerIntake = (id: string, answers: Record<string, IntakeAnswerValue>) => post<Intake>(`/patient/intake/${id}/answers`, { answers });
export const submitIntake = (id: string) => post<Intake>(`/patient/intake/${id}/submit`);
export const cancelIntake = (id: string) => post<Intake>(`/patient/intake/${id}/cancel`);

export const listPatientIntakes = (patientUserId: string) => get<ClinicianIntakeListItem[]>(`/patient/doctor/${patientUserId}/intakes`);
export const getPatientIntake = (patientUserId: string, intakeId: string) => get<ClinicianIntake>(`/patient/doctor/${patientUserId}/intakes/${intakeId}`);
export const sendAiFeedback = (
  patientUserId: string,
  intakeId: string,
  runId: string,
  input: { action: 'approved' | 'edited' | 'rejected'; comment?: string; editedStatements?: string[] },
) => post<{ feedbackId: string }>(`/patient/doctor/${patientUserId}/intakes/${intakeId}/ai-runs/${runId}/feedback`, input);

export const getAiUsage = (days = 7) => get<AiUsage>('/admin/ai/usage', { days });
