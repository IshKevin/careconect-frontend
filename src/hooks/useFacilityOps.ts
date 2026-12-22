'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as fw from '@/lib/api/facility-workspace';

// Section 9 facility workspace hooks. Every write refreshes the facility's cached views.

const useRefresh = (facilityId?: string) => {
  const qc = useQueryClient();
  return () => {
    if (facilityId) {
      qc.invalidateQueries({ queryKey: ['fw', facilityId] });
      qc.invalidateQueries({ queryKey: ['facility', facilityId] });
    }
    qc.invalidateQueries({ queryKey: ['fw-mine'] });
  };
};

export const useFacilityProfile = (facilityId: string) =>
  useQuery({ queryKey: ['fw', facilityId, 'profile'], queryFn: () => fw.getFacilityProfile(facilityId), enabled: !!facilityId });

export const useUpdateFacilityProfile = (facilityId: string) => {
  const refresh = useRefresh(facilityId);
  return useMutation({ mutationFn: (body: Parameters<typeof fw.updateFacilityProfile>[1]) => fw.updateFacilityProfile(facilityId, body), onSuccess: refresh });
};

// ---- registration ----
export const useMyRegistrations = () => useQuery({ queryKey: ['fw-mine', 'registrations'], queryFn: fw.getMyRegistrations });
export const useRegisterFacility = () => {
  const refresh = useRefresh();
  return useMutation({ mutationFn: fw.registerFacility, onSuccess: refresh });
};

// ---- services ----
export const useServices = (facilityId: string, includeRetired = false) =>
  useQuery({ queryKey: ['fw', facilityId, 'services', includeRetired], queryFn: () => fw.getServices(facilityId, includeRetired) });

export const useServiceMutations = (facilityId: string) => {
  const refresh = useRefresh(facilityId);
  return {
    create: useMutation({ mutationFn: (body: Parameters<typeof fw.createService>[1]) => fw.createService(facilityId, body), onSuccess: refresh }),
    update: useMutation({
      mutationFn: ({ serviceId, body }: { serviceId: string; body: Parameters<typeof fw.updateService>[2] }) =>
        fw.updateService(facilityId, serviceId, body),
      onSuccess: refresh,
    }),
    submit: useMutation({ mutationFn: (serviceId: string) => fw.submitService(facilityId, serviceId), onSuccess: refresh }),
    retire: useMutation({ mutationFn: (serviceId: string) => fw.retireService(facilityId, serviceId), onSuccess: refresh }),
  };
};

// ---- schedules ----
export const useSchedules = (facilityId: string, params?: { membershipId?: string; status?: string }) =>
  useQuery({ queryKey: ['fw', facilityId, 'schedules', params ?? {}], queryFn: () => fw.getSchedules(facilityId, params) });

export const useScheduleMutations = (facilityId: string) => {
  const refresh = useRefresh(facilityId);
  return {
    create: useMutation({ mutationFn: (body: Parameters<typeof fw.createSchedule>[1]) => fw.createSchedule(facilityId, body), onSuccess: refresh }),
    review: useMutation({
      mutationFn: ({ scheduleId, decision, note }: { scheduleId: string; decision: 'approve' | 'reject'; note?: string }) =>
        fw.reviewSchedule(facilityId, scheduleId, { decision, note }),
      onSuccess: refresh,
    }),
    retire: useMutation({ mutationFn: (scheduleId: string) => fw.retireSchedule(facilityId, scheduleId), onSuccess: refresh }),
  };
};

// ---- appointments ----
export const useFacilityAppointments = (facilityId: string, params: Parameters<typeof fw.getFacilityAppointments>[1]) =>
  useQuery({ queryKey: ['fw', facilityId, 'appointments', params], queryFn: () => fw.getFacilityAppointments(facilityId, params) });

export const useAppointmentAction = (facilityId: string) => {
  const refresh = useRefresh(facilityId);
  return useMutation({
    mutationFn: ({ appointmentId, action, reason }: { appointmentId: string; action: Parameters<typeof fw.actOnAppointment>[2]; reason?: string }) =>
      fw.actOnAppointment(facilityId, appointmentId, action, reason),
    onSuccess: refresh,
  });
};

// ---- queue: polled, there is no push channel ----
export const useQueue = (facilityId: string, params?: { departmentId?: string; includeClosed?: boolean }) =>
  useQuery({
    queryKey: ['fw', facilityId, 'queue', params ?? {}],
    queryFn: () => fw.getQueue(facilityId, params),
    refetchInterval: 15_000,
  });

export const useQueueMutations = (facilityId: string) => {
  const refresh = useRefresh(facilityId);
  return {
    act: useMutation({
      mutationFn: ({ entryId, action }: { entryId: string; action: Parameters<typeof fw.actOnQueue>[2] }) => fw.actOnQueue(facilityId, entryId, action),
      onSuccess: refresh,
    }),
    reassign: useMutation({
      mutationFn: ({ entryId, membershipId }: { entryId: string; membershipId: string }) => fw.reassignQueue(facilityId, entryId, membershipId),
      onSuccess: refresh,
    }),
  };
};

// ---- reports ----
export const useWorkload = (facilityId: string, date?: string) =>
  useQuery({ queryKey: ['fw', facilityId, 'workload', date], queryFn: () => fw.getWorkload(facilityId, date) });
export const usePerformance = (facilityId: string, from: string, to: string) =>
  useQuery({ queryKey: ['fw', facilityId, 'performance', from, to], queryFn: () => fw.getPerformance(facilityId, from, to), enabled: !!from && !!to, retry: false });
export const useBilling = (facilityId: string, params: { from?: string; to?: string; status?: string }) =>
  useQuery({ queryKey: ['fw', facilityId, 'billing', params], queryFn: () => fw.getBilling(facilityId, params), retry: false });

// ---- notices ----
export const useSentNotices = (facilityId: string) =>
  useQuery({ queryKey: ['fw', facilityId, 'notices'], queryFn: () => fw.getSentNotices(facilityId) });
export const useMyNotices = (unread = false) =>
  useQuery({ queryKey: ['fw-mine', 'notices', unread], queryFn: () => fw.getMyNotices(unread), refetchInterval: 60_000 });
export const useMarkNoticeRead = () => {
  const refresh = useRefresh();
  return useMutation({ mutationFn: fw.markNoticeRead, onSuccess: refresh });
};

// ---- access reviews ----
export const useAccessReviews = (facilityId: string) =>
  useQuery({ queryKey: ['fw', facilityId, 'access-reviews'], queryFn: () => fw.getAccessReviews(facilityId) });
export const useAccessReview = (facilityId: string, reviewId?: string) =>
  useQuery({
    queryKey: ['fw', facilityId, 'access-review', reviewId],
    queryFn: () => fw.getAccessReview(facilityId, reviewId!),
    enabled: !!reviewId,
  });
export const useAccessReviewMutations = (facilityId: string) => {
  const refresh = useRefresh(facilityId);
  return {
    start: useMutation({ mutationFn: () => fw.startAccessReview(facilityId), onSuccess: refresh }),
    decide: useMutation({
      mutationFn: ({ reviewId, membershipId, decision, note }: { reviewId: string; membershipId: string; decision: 'keep' | 'remove'; note?: string }) =>
        fw.decideAccessReviewItem(facilityId, reviewId, membershipId, { decision, note }),
      onSuccess: refresh,
    }),
    complete: useMutation({
      mutationFn: ({ reviewId, notes }: { reviewId: string; notes?: string }) => fw.completeAccessReview(facilityId, reviewId, notes),
      onSuccess: refresh,
    }),
  };
};

// ---- audit ----
export const useFacilityAudit = (facilityId: string, page: number) =>
  useQuery({ queryKey: ['fw', facilityId, 'audit', page], queryFn: () => fw.getFacilityAudit(facilityId, page) });

// ---- platform admin ----
export const usePendingRegistrations = () =>
  useQuery({ queryKey: ['admin', 'facility-registrations'], queryFn: fw.getPendingRegistrations });
export const usePendingServices = () => useQuery({ queryKey: ['admin', 'facility-services'], queryFn: fw.getPendingServices });

export const useAdminFacilityMutations = () => {
  const qc = useQueryClient();
  const refresh = () => qc.invalidateQueries({ queryKey: ['admin'] });
  return {
    reviewRegistration: useMutation({
      mutationFn: ({ facilityId, decision, note }: { facilityId: string; decision: 'approve' | 'reject'; note?: string }) =>
        fw.reviewRegistration(facilityId, { decision, note }),
      onSuccess: refresh,
    }),
    suspend: useMutation({ mutationFn: ({ facilityId, reason }: { facilityId: string; reason: string }) => fw.suspendFacility(facilityId, reason), onSuccess: refresh }),
    reinstate: useMutation({ mutationFn: ({ facilityId, note }: { facilityId: string; note?: string }) => fw.reinstateFacility(facilityId, note), onSuccess: refresh }),
    reviewService: useMutation({
      mutationFn: ({ serviceId, decision, note }: { serviceId: string; decision: 'approve' | 'reject'; note?: string }) =>
        fw.reviewService(serviceId, { decision, note }),
      onSuccess: refresh,
    }),
  };
};

// ---- patient directory ----
export const useDirectory = (params: { district?: string; type?: string; q?: string; specialty?: string }) =>
  useQuery({ queryKey: ['directory', params], queryFn: () => fw.getDirectory(params) });
export const useDirectoryFacility = (facilityId?: string) =>
  useQuery({ queryKey: ['directory', 'facility', facilityId], queryFn: () => fw.getDirectoryFacility(facilityId!), enabled: !!facilityId });
export const useServiceSlots = (serviceId?: string, doctorId?: string, date?: string) =>
  useQuery({
    queryKey: ['directory', 'slots', serviceId, doctorId, date],
    queryFn: () => fw.getServiceSlots(serviceId!, doctorId!, date!),
    enabled: !!serviceId && !!doctorId && !!date,
  });
export const useBookServiceAppointment = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fw.bookServiceAppointment,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['directory'] });
      qc.invalidateQueries({ queryKey: ['appointments'] });
      qc.invalidateQueries({ queryKey: ['patient'] });
    },
  });
};
