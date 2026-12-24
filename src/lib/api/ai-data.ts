import api from './api';
import type { Article, ArticleList, Explanation } from '@/contracts/generated/patient-support/patient-support.v1';

// "Ask IsanoMed AI" and "My data": health articles with AI explanations (PD08, AI08) and the patient's
// plain-language data inventory (GET /patient/my-data, redesign spec item 3). The server enforces consent.

type Envelope<T> = { success: boolean; data: T };
const get = async <T>(url: string, params?: Record<string, unknown>) => (await api.get<Envelope<T>>(url, { params })).data.data;
const post = async <T>(url: string, body?: unknown) => (await api.post<Envelope<T>>(url, body)).data.data;

export type ExplainLanguage = 'en' | 'rw';
export const listEducation = () => get<ArticleList>('/patient/education');
export const getEducationArticle = (itemId: string) => get<Article>(`/patient/education/${encodeURIComponent(itemId)}`);
export const explainEducationArticle = (itemId: string, language: ExplainLanguage) =>
  post<Explanation>(`/patient/education/${encodeURIComponent(itemId)}/explain`, { language });

export type ConsentDecision = 'granted' | 'withdrawn' | 'never';

export interface MyData {
  generatedAt: string;
  categories: { id: string; count: number; lastUpdatedAt: string | null }[];
  consents: { purpose: string; status: ConsentDecision; updatedAt: string | null }[];
  access: { last30Days: number; latest: { at: string; actorRole: string; action: string }[] };
  ai: { runs: number; lastRunAt: string | null; consent: ConsentDecision };
  sharing: { analytics: 'pseudonymised'; note: string };
  retention: { status: 'draft' | 'approved'; note: string };
}
export const getMyData = () => get<MyData>('/patient/my-data');
