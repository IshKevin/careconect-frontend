import api from './api';
import type {
  AccessReview,
  AccessReviewItem,
  AccessReviewStatus,
  AppointmentAction,
  DirectoryFacility,
  FacilityAppointment,
  FacilityAuditEvent,
  FacilityBilling,
  FacilityProfile,
  FacilitySchedule,
  FacilityService,
  MyNotice,
  MyRegistration,
  PendingRegistration,
  PerformanceReport,
  ProfileInput,
  QueueAction,
  QueueEntry,
  RegistrationInput,
  ScheduleInput,
  SentNotice,
  ServiceInput,
  Workload,
} from '../../types/facility';
import type { Appointment, AppointmentBookRequest } from '@/contracts/generated/appointment/appointment.v1';
import type { Facility as SavedFacility, FacilityRegistrationResponse, UpdateFacilityProfileResponse } from '@/contracts/generated/facility-membership/facility-membership.v1';

// Section 9: facility workspace (FA01–FA14). The server checks the caller's facility role on every call.

type Envelope<T> = { success: boolean; data: T };
type Params = Record<string, string | number | boolean | undefined>;

const clean = (params?: Params) =>
  params ? Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== '')) : undefined;

const get = async <T>(url: string, params?: Params) =>
  (await api.get<Envelope<T>>(url, { params: clean(params) })).data.data;
const post = async <T>(url: string, body?: unknown) => (await api.post<Envelope<T>>(url, body ?? {})).data.data;
const patch = async <T>(url: string, body: unknown) => (await api.patch<Envelope<T>>(url, body)).data.data;

const f = (facilityId: string) => `/facilities/${facilityId}`;

// ---- profile (FA02) ----
export const getFacilityProfile = (facilityId: string) => get<FacilityProfile>(f(facilityId));
export const updateFacilityProfile = (facilityId: string, body: ProfileInput) =>
  patch<UpdateFacilityProfileResponse>(`${f(facilityId)}/profile`, body);

// ---- registration (FA01) ----
export const registerFacility = (body: RegistrationInput) => post<FacilityRegistrationResponse>('/facilities/registrations', body);
export const getMyRegistrations = () => get<MyRegistration[]>('/facilities/registrations/mine');

// ---- services (FA06) ----
export const getServices = (facilityId: string, includeRetired = false) =>
  get<FacilityService[]>(`${f(facilityId)}/services`, { includeRetired: includeRetired || undefined });
export const createService = (facilityId: string, body: ServiceInput) =>
  post<FacilityService>(`${f(facilityId)}/services`, body);
export const updateService = (facilityId: string, serviceId: string, body: Partial<ServiceInput>) =>
  patch<FacilityService & { sentForReview: boolean }>(`${f(facilityId)}/services/${serviceId}`, body);
export const submitService = (facilityId: string, serviceId: string) =>
  post<FacilityService>(`${f(facilityId)}/services/${serviceId}/submit`);
export const retireService = (facilityId: string, serviceId: string) =>
  post<FacilityService & { upcomingAppointmentsKept: number }>(`${f(facilityId)}/services/${serviceId}/retire`);

// ---- working hours (FA05) ----
export const getSchedules = (facilityId: string, params?: { membershipId?: string; status?: string }) =>
  get<FacilitySchedule[]>(`${f(facilityId)}/schedules`, params);
export const createSchedule = (facilityId: string, body: ScheduleInput) =>
  post<FacilitySchedule>(`${f(facilityId)}/schedules`, body);
export const reviewSchedule = (facilityId: string, scheduleId: string, body: { decision: 'approve' | 'reject'; note?: string }) =>
  post<FacilitySchedule>(`${f(facilityId)}/schedules/${scheduleId}/review`, body);
export const retireSchedule = (facilityId: string, scheduleId: string) =>
  post<FacilitySchedule & { upcomingAppointmentsKept?: number }>(`${f(facilityId)}/schedules/${scheduleId}/retire`);

// ---- appointments (FA07) ----
export const getFacilityAppointments = (
  facilityId: string,
  params: { from?: string; to?: string; status?: string; departmentId?: string; doctorId?: string },
) => get<FacilityAppointment[]>(`${f(facilityId)}/appointments`, params);
export const actOnAppointment = (facilityId: string, appointmentId: string, action: AppointmentAction, reason?: string) =>
  post<unknown>(`${f(facilityId)}/appointments/${appointmentId}/${action}`, action === 'cancel' ? { reason } : {});

// ---- queue (FA08) ----
export const getQueue = (facilityId: string, params?: { departmentId?: string; includeClosed?: boolean }) =>
  get<QueueEntry[]>(`${f(facilityId)}/queue`, params);
export const actOnQueue = (facilityId: string, entryId: string, action: QueueAction) =>
  post<unknown>(`${f(facilityId)}/queue/${entryId}/${action}`);
export const reassignQueue = (facilityId: string, entryId: string, membershipId: string) =>
  post<unknown>(`${f(facilityId)}/queue/${entryId}/reassign`, { membershipId });

// ---- reports (FA09–FA11) ----
export const getWorkload = (facilityId: string, date?: string) => get<Workload>(`${f(facilityId)}/workload`, { date });
export const getPerformance = (facilityId: string, from: string, to: string) =>
  get<PerformanceReport>(`${f(facilityId)}/reports/performance`, { from, to });
export const getBilling = (facilityId: string, params: { from?: string; to?: string; status?: string }) =>
  get<FacilityBilling>(`${f(facilityId)}/billing`, params);

// ---- notices (FA12) ----
export const getSentNotices = (facilityId: string) =>
  get<{ summary: Record<string, number>; notifications: SentNotice[] }>(`${f(facilityId)}/notifications`);
export const getMyNotices = (unread = false) =>
  get<{ unread: number; notifications: MyNotice[] }>('/facilities/notifications/mine', { unread: unread || undefined });
export const markNoticeRead = (notificationId: string) => post<unknown>(`/facilities/notifications/${notificationId}/read`);

// ---- access reviews (FA13) ----
export const getAccessReviews = (facilityId: string) =>
  get<{ status: AccessReviewStatus; reviews: AccessReview[] }>(`${f(facilityId)}/access-reviews`);
export const startAccessReview = (facilityId: string) => post<AccessReview & { items: number }>(`${f(facilityId)}/access-reviews`);
export const getAccessReview = (facilityId: string, reviewId: string) =>
  get<AccessReview & { items: AccessReviewItem[] }>(`${f(facilityId)}/access-reviews/${reviewId}`);
export const decideAccessReviewItem = (
  facilityId: string,
  reviewId: string,
  membershipId: string,
  body: { decision: 'keep' | 'remove'; note?: string },
) => post<unknown>(`${f(facilityId)}/access-reviews/${reviewId}/items/${membershipId}`, body);
export const completeAccessReview = (facilityId: string, reviewId: string, notes?: string) =>
  post<AccessReview & { kept: number; removed: number }>(`${f(facilityId)}/access-reviews/${reviewId}/complete`, notes ? { notes } : {});

// ---- audit (FA14) ----
export const getFacilityAudit = (facilityId: string, page = 1, limit = 25) =>
  get<{ events: FacilityAuditEvent[]; pagination: { page: number; limit: number; count: number } }>(`${f(facilityId)}/audit`, {
    page,
    limit,
  });

// ---- platform admin ----
export const getPendingRegistrations = () => get<PendingRegistration[]>('/admin/facility-registrations');
export const reviewRegistration = (facilityId: string, body: { decision: 'approve' | 'reject'; note?: string }) =>
  post<SavedFacility>(`/admin/facilities/${facilityId}/review`, body);
export const suspendFacility = (facilityId: string, reason: string) =>
  post<{ upcomingAppointmentsKept: number }>(`/admin/facilities/${facilityId}/suspend`, { reason });
export const reinstateFacility = (facilityId: string, note?: string) =>
  post<SavedFacility>(`/admin/facilities/${facilityId}/reinstate`, note ? { note } : {});
export const getPendingServices = () => get<FacilityService[]>('/admin/facility-services/pending');
export const reviewService = (serviceId: string, body: { decision: 'approve' | 'reject'; note?: string }) =>
  post<unknown>(`/admin/facility-services/${serviceId}/review`, body);

// ---- public directory and booking (patients) ----
export const getDirectory = (params: { district?: string; type?: string; q?: string; specialty?: string }) =>
  get<DirectoryFacility[]>('/facilities/directory', params);
export const getDirectoryFacility = (facilityId: string) => get<DirectoryFacility>(`/facilities/directory/${facilityId}`);
export const getServiceSlots = (serviceId: string, doctorId: string, date: string) =>
  get<string[]>(`/facilities/directory/services/${serviceId}/slots`, { doctorId, date });
/** BOOK-1: who pays is required by the API (the appointment contract does not list it yet). */
export type BookingPayer = { payerType?: 'private' | 'insured' | 'mutuelle'; insurerId?: string; memberNumber?: string };
export const bookServiceAppointment = (body: AppointmentBookRequest & { serviceId: string } & BookingPayer) =>
  post<Appointment>('/appointments/book', body);
