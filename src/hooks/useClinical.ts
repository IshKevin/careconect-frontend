'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as C from '@/lib/api/clinical';
import { useAuthHooks } from '@/hooks/useAuth';
import type { CaseScope, Profession } from '@/types/clinical';

// Section 8. Every change invalidates the whole 'clinical' cache: counts on the dashboard, the case,
// the patient's lists and the task list all come from the same records.

const KEY = ['clinical'] as const;

export const useIsClinician = () => {
  const { user } = useAuthHooks();
  return user?.userType === 'doctor' || user?.userType === 'nurse';
};
export const useIsClinicalAdmin = () => {
  const { user } = useAuthHooks();
  return user?.userType === 'admin' || user?.userType === 'super_admin';
};

/** A mutation that refreshes everything clinical when it succeeds. */
export const useClinicalMutation = <A, R>(fn: (args: A) => Promise<R>) => {
  const qc = useQueryClient();
  return useMutation({ mutationFn: fn, onSuccess: () => qc.invalidateQueries({ queryKey: KEY }) });
};

export const useMyProfessional = (enabled = true) =>
  useQuery({ queryKey: [...KEY, 'me'], queryFn: C.getMyProfessional, enabled, staleTime: 60_000 });
export const useClinicians = (profession?: Profession, enabled = true) =>
  useQuery({ queryKey: [...KEY, 'clinicians', profession ?? 'all'], queryFn: () => C.listClinicians(profession), enabled, staleTime: 5 * 60_000 });
export const useSpecialties = (enabled = true) =>
  useQuery({ queryKey: [...KEY, 'specialties'], queryFn: C.listSpecialties, enabled, staleTime: 10 * 60_000 });

export const useClinicalDashboard = () => useQuery({ queryKey: [...KEY, 'dashboard'], queryFn: C.getClinicalDashboard, refetchInterval: 60_000 });
export const useCases = (scope: CaseScope, includeClosed = false, enabled = true) =>
  useQuery({ queryKey: [...KEY, 'cases', scope, includeClosed], queryFn: () => C.listCases(scope, includeClosed), enabled, refetchInterval: 30_000 });
export const useCase = (caseId: string) => useQuery({ queryKey: [...KEY, 'case', caseId], queryFn: () => C.getCase(caseId), retry: false });

export const useAssessments = (patientUserId: string, enabled = true) =>
  useQuery({ queryKey: [...KEY, 'assessments', patientUserId], queryFn: () => C.listAssessments(patientUserId), enabled, retry: false });
export const useMedicines = (enabled = true) => useQuery({ queryKey: [...KEY, 'medicines'], queryFn: C.getMedicines, enabled, retry: false, staleTime: 10 * 60_000 });
export const usePrescriptions = (patientUserId: string, enabled = true) =>
  useQuery({ queryKey: [...KEY, 'prescriptions', patientUserId], queryFn: () => C.listPrescriptions(patientUserId), enabled, retry: false });
export const usePatientReferrals = (patientUserId: string, enabled = true) =>
  useQuery({ queryKey: [...KEY, 'referrals', 'patient', patientUserId], queryFn: () => C.listPatientReferrals(patientUserId), enabled, retry: false });
export const useIncomingReferrals = (enabled = true) =>
  useQuery({ queryKey: [...KEY, 'referrals', 'incoming'], queryFn: C.incomingReferrals, enabled, retry: false, refetchInterval: 60_000 });
export const useOutgoingReferrals = (enabled = true) =>
  useQuery({ queryKey: [...KEY, 'referrals', 'outgoing'], queryFn: C.outgoingReferrals, enabled, retry: false });

export const useTasks = (status: 'open' | 'all') => useQuery({ queryKey: [...KEY, 'tasks', status], queryFn: () => C.listTasks(status), refetchInterval: 60_000 });

export const useThreads = (side: C.MessageSide) =>
  useQuery({ queryKey: [...KEY, 'threads', side], queryFn: () => C.listThreads(side), refetchInterval: 30_000 });
export const useThread = (side: C.MessageSide, threadId: string) =>
  useQuery({ queryKey: [...KEY, 'thread', side, threadId], queryFn: () => C.getThread(side, threadId), refetchInterval: 15_000, retry: false });

export const useCredentialsForReview = (status: 'pending' | 'all') =>
  useQuery({ queryKey: [...KEY, 'admin', 'credentials', status], queryFn: () => C.listCredentialsForReview(status) });
export const useProfileChanges = () => useQuery({ queryKey: [...KEY, 'admin', 'profile-changes'], queryFn: C.listProfileChanges });
export const useSafetyEvents = (reviewed: 'yes' | 'no' | 'all') =>
  useQuery({ queryKey: [...KEY, 'admin', 'safety', reviewed], queryFn: () => C.listSafetyEvents(reviewed) });

// Patient side
export const useMyPrescriptions = () => useQuery({ queryKey: [...KEY, 'mine', 'prescriptions'], queryFn: C.myPrescriptions });
export const useMyReferrals = () => useQuery({ queryKey: [...KEY, 'mine', 'referrals'], queryFn: C.myReferrals });
export const useMyAssessments = () => useQuery({ queryKey: [...KEY, 'mine', 'assessments'], queryFn: C.myAssessments });
export const useMyInfoRequests = () => useQuery({ queryKey: [...KEY, 'mine', 'info-requests'], queryFn: C.myInfoRequests });
export const useMyClinicians = () => useQuery({ queryKey: [...KEY, 'mine', 'clinicians'], queryFn: C.myClinicians, staleTime: 5 * 60_000 });
