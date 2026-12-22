'use client';

import { useCallback, useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as E from '@/lib/api/emergency';
import { useAuthHooks } from '@/hooks/useAuth';
import type { CancelReason, CloseOutcome, ConsoleCaseDetail, LocationInput } from '@/types/emergency';

const KEY = ['emergency'] as const;
const NUMBER_KEY = 'isanomed.emergencyNumber';
export const DEFAULT_EMERGENCY_NUMBER = '912';

const readCachedNumber = () => {
  if (typeof window === 'undefined') return DEFAULT_EMERGENCY_NUMBER;
  try {
    return window.localStorage.getItem(NUMBER_KEY) || DEFAULT_EMERGENCY_NUMBER;
  } catch {
    return DEFAULT_EMERGENCY_NUMBER;
  }
};

/**
 * EM08: the number to call. Starts from the cached value (or 912) so the call link never waits
 * for the network, then refreshes from the server and caches the answer.
 */
export const useEmergencyNumber = (enabled = true) => {
  const [number, setNumber] = useState(DEFAULT_EMERGENCY_NUMBER);
  useEffect(() => setNumber(readCachedNumber()), []);
  const { data } = useQuery({ queryKey: [...KEY, 'info'], queryFn: E.getEmergencyInfo, enabled, staleTime: 60 * 60_000, retry: 1 });
  const remember = useCallback((value: string | null | undefined) => {
    if (!value) return;
    setNumber(value);
    try {
      window.localStorage.setItem(NUMBER_KEY, value);
    } catch {
      /* storage unavailable: keep the in-memory value */
    }
  }, []);
  useEffect(() => remember(data?.emergencyNumber), [data?.emergencyNumber, remember]);
  return { number, advice: data?.advice ?? null, remember };
};

export const useOwnCases = () => useQuery({ queryKey: [...KEY, 'own'], queryFn: E.listOwnCases, refetchInterval: 30_000 });

const useInvalidateOwn = () => {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: [...KEY, 'own'] });
};

export const useSos = () => {
  const invalidate = useInvalidateOwn();
  return useMutation({ mutationFn: E.pressSos, onSuccess: invalidate });
};
export const useAddLocation = () => {
  const invalidate = useInvalidateOwn();
  return useMutation({ mutationFn: ({ caseId, location }: { caseId: string; location: LocationInput }) => E.addLocation(caseId, location), onSuccess: invalidate });
};
export const useCancelOwnCase = () => {
  const invalidate = useInvalidateOwn();
  return useMutation({
    mutationFn: ({ caseId, reason, notes }: { caseId: string; reason: CancelReason; notes?: string }) => E.cancelOwnCase(caseId, { reason, notes }),
    onSuccess: invalidate,
  });
};

/** Admins are always responders; doctors only when on the roster. */
export const useIsResponder = () => {
  const { user } = useAuthHooks();
  const type = user?.userType ?? '';
  const isAdmin = type === 'admin' || type === 'super_admin';
  const { data } = useQuery({ queryKey: [...KEY, 'me'], queryFn: E.getResponderStatus, enabled: type === 'doctor', staleTime: 5 * 60_000 });
  return isAdmin || Boolean(data?.responder);
};

export const useConsoleCases = (scope: 'open' | 'closed' | 'all') =>
  useQuery({ queryKey: [...KEY, 'console', scope], queryFn: () => E.listCases(scope), refetchInterval: 15_000 });
export const useConsoleCase = (caseId: string) =>
  useQuery({ queryKey: [...KEY, 'case', caseId], queryFn: () => E.getCase(caseId), refetchInterval: 15_000 });

const useCaseAction = <A,>(caseId: string, fn: (args: A) => Promise<ConsoleCaseDetail>) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: (detail) => {
      qc.setQueryData([...KEY, 'case', caseId], detail);
      qc.invalidateQueries({ queryKey: [...KEY, 'console'] });
    },
  });
};
export const useAcknowledge = (caseId: string) => useCaseAction(caseId, (takeOver: boolean) => E.acknowledgeCase(caseId, takeOver));
export const useEscalate = (caseId: string) => useCaseAction(caseId, (reason: string) => E.escalateCase(caseId, reason));
export const useAddNote = (caseId: string) => useCaseAction(caseId, (text: string) => E.addCaseNote(caseId, text));
export const useCloseCase = (caseId: string) =>
  useCaseAction(caseId, (input: { outcome: CloseOutcome; notes?: string; followUp?: string; confirmationReference?: string }) => E.closeCase(caseId, input));

// CC13: dispatch requests return the request, not the case, so the case is reloaded after each.
export const useDispatchPartners = (enabled = true) =>
  useQuery({ queryKey: [...KEY, 'dispatch-partners'], queryFn: E.getDispatchPartners, enabled, staleTime: 5 * 60_000 });
export const useDispatchAction = <A, R>(caseId: string, fn: (args: A) => Promise<R>) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSettled: () => qc.invalidateQueries({ queryKey: [...KEY, 'case', caseId] }),
  });
};

export const useResponders = () => useQuery({ queryKey: [...KEY, 'responders'], queryFn: E.listResponders });
export const useSaveResponder = () => {
  const qc = useQueryClient();
  return useMutation({ mutationFn: E.saveResponder, onSuccess: (list) => qc.setQueryData([...KEY, 'responders'], list) });
};
export const useRemoveResponder = () => {
  const qc = useQueryClient();
  return useMutation({ mutationFn: E.removeResponder, onSuccess: (list) => qc.setQueryData([...KEY, 'responders'], list) });
};
