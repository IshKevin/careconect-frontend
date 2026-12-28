import axios from 'axios';
import api, { APP_NAME } from './api';
import type {
  PatientProgrammeListItem,
  PatientScreeningReview,
  ProgrammeResultForPatient,
  ScreeningAnswersInput,
  ScreeningJoin,
  ScreeningJoinLink,
  ScreeningLanguage,
  ScreeningResultLevel,
  ScreeningVisit,
  ScreeningVisitInput,
} from '@/contracts/generated/screening/screening.v1';

// Online screening by doctors, the patient side (engine-api-ready.md sections 2-4): the live video
// queue ("See a doctor now"), screening programmes and a doctor's review of a result. Shapes come
// from the shared contract (area `screening`).

export type { PatientProgrammeListItem, PatientScreeningReview, ProgrammeResultForPatient, ScreeningJoin, ScreeningJoinLink, ScreeningResultLevel, ScreeningVisit };

type Envelope<T> = { success: boolean; data: T };
const data = <T>(res: { data: Envelope<T> }) => res.data.data;
const id = encodeURIComponent;

/** One question of a programme in the asked language (English when rw/fr are not written yet: DRAFT). */
export interface ProgrammeQuestion {
  id: string;
  type: 'single' | 'multi' | 'number';
  required: boolean;
  text: string;
  options?: { id: string; text: string; exclusive?: boolean }[];
  min?: number;
  max?: number;
  unit?: string;
}

export interface ProgrammeReading {
  type: string;
  required: boolean;
  label: string;
  units?: string[];
}

/** GET /patient/screening-programmes/:id (the contract leaves questions loose; these are what the API sends). */
export interface PatientProgramme {
  programmeId: string;
  templateId: string;
  title: string;
  description: string | null;
  startsOn: string;
  endsOn: string;
  open: boolean;
  draft: boolean;
  notice: string | null;
  eligible: boolean;
  questions: ProgrammeQuestion[];
  readings: ProgrammeReading[];
  enrolment: {
    enrolmentId: string;
    status: 'enrolled' | 'completed';
    enrolledAt: string;
    completedAt: string | null;
    result: ProgrammeResultForPatient | null;
    review: PatientScreeningReview | null;
  } | null;
}

// ---- live video queue ----
/** 201 the visit (or the open one). 403 CONSENT_REQUIRED (telemedicine) without the patient's agreement. */
export const joinScreeningQueue = async (body: ScreeningVisitInput) => data<ScreeningVisit>(await api.post('/patient/screening-visits', body));
export const listScreeningVisits = async () => data<ScreeningVisit[]>(await api.get('/patient/screening-visits'));
export const getCurrentScreeningVisit = async () => data<ScreeningVisit | null>(await api.get('/patient/screening-visits/current'));
export const getScreeningVisit = async (visitId: string) => data<ScreeningVisit>(await api.get(`/patient/screening-visits/${id(visitId)}`));
export const leaveScreeningVisit = async (visitId: string) => data<ScreeningVisit>(await api.post(`/patient/screening-visits/${id(visitId)}/leave`));
/** 200 video credentials; 409 while no doctor has taken the visit; 502 when video is not set up. */
export const joinScreeningVideo = async (visitId: string) => data<ScreeningJoin>(await api.get(`/patient/screening-visits/${id(visitId)}/join`));

/**
 * POST /screening-link/join: the short-lived link the mobile app opens in the browser. No session is
 * used (a plain client, so an expired link never signs a signed-in browser out).
 */
const plain = axios.create({ baseURL: api.defaults.baseURL, headers: { 'Content-Type': 'application/json', 'X-IsanoMed-App': APP_NAME } });
export const exchangeScreeningLink = async (linkToken: string) =>
  data<{ visit: ScreeningVisit; join: ScreeningJoin | null }>(await plain.post('/screening-link/join', { linkToken }));

// ---- programmes ----
export const listScreeningProgrammes = async (language?: ScreeningLanguage) =>
  data<PatientProgrammeListItem[]>(await api.get('/patient/screening-programmes', { params: language ? { language } : undefined }));
export const getScreeningProgramme = async (programmeId: string, language?: ScreeningLanguage) =>
  data<PatientProgramme>(await api.get(`/patient/screening-programmes/${id(programmeId)}`, { params: language ? { language } : undefined }));
export const enrolScreeningProgramme = async (programmeId: string, language?: ScreeningLanguage) =>
  data<PatientProgramme>(await api.post(`/patient/screening-programmes/${id(programmeId)}/enrol`, language ? { language } : {}));
export const answerScreeningProgramme = async (programmeId: string, body: ScreeningAnswersInput) =>
  data<PatientProgramme>(await api.post(`/patient/screening-programmes/${id(programmeId)}/answers`, body));

// ---- reviews ----
export const listScreeningReviews = async () => data<PatientScreeningReview[]>(await api.get('/patient/screening-reviews'));
export const getScreeningReview = async (reviewId: string) => data<PatientScreeningReview>(await api.get(`/patient/screening-reviews/${id(reviewId)}`));

/** POST /screening-link/leave: leave the queue from the page opened with a join link (no session). */
export const leaveScreeningLink = async (linkToken: string) => data<ScreeningVisit>(await plain.post('/screening-link/leave', { linkToken }));
