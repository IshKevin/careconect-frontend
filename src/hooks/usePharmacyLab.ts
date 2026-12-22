'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as PL from '@/lib/api/pharmacy-lab';

// Section 10 hooks. Every change refreshes all pharmacy and laboratory views: an order, its stock
// and the patient's and doctor's lists all come from the same records.

const KEY = ['pl'] as const;

/** A mutation that refreshes every section 10 view when it succeeds. */
export const usePLMutation = <A, R>(fn: (args: A) => Promise<R>) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEY });
      qc.invalidateQueries({ queryKey: ['clinical'] });
    },
  });
};

// ---- patients ----
export const usePharmacyDirectory = (params: { district?: string; deliversTo?: string; q?: string }, enabled = true) =>
  useQuery({ queryKey: [...KEY, 'pharmacies', params], queryFn: () => PL.pharmacyDirectory(params), enabled });
export const useMyPharmacyOrders = () => useQuery({ queryKey: [...KEY, 'my-orders'], queryFn: PL.myPharmacyOrders });
export const useMyLabOrders = () => useQuery({ queryKey: [...KEY, 'my-lab'], queryFn: PL.myLabOrders });
export const useMyResultHistory = (testCode: string | null) =>
  useQuery({ queryKey: [...KEY, 'my-history', testCode], queryFn: () => PL.myResultHistory(testCode!), enabled: !!testCode });

// ---- pharmacy staff ----
export const useProducts = (facilityId: string) =>
  useQuery({ queryKey: [...KEY, facilityId, 'products'], queryFn: () => PL.listProducts(facilityId), enabled: !!facilityId });
export const useMovements = (facilityId: string, params: { productId?: string; from?: string; to?: string }) =>
  useQuery({ queryKey: [...KEY, facilityId, 'movements', params], queryFn: () => PL.listMovements(facilityId, params) });
export const useReconciliation = (facilityId: string, params: { from: string; to: string } | null) =>
  useQuery({ queryKey: [...KEY, facilityId, 'reconciliation', params], queryFn: () => PL.getReconciliation(facilityId, params!), enabled: !!params });
export const usePharmacyInbox = (facilityId: string, status?: string) =>
  useQuery({ queryKey: [...KEY, facilityId, 'inbox', status ?? 'open'], queryFn: () => PL.pharmacyInbox(facilityId, status), refetchInterval: 30_000 });
export const usePharmacyOrder = (facilityId: string, orderId: string) =>
  useQuery({ queryKey: [...KEY, facilityId, 'order', orderId], queryFn: () => PL.pharmacyOrder(facilityId, orderId), retry: false });

// ---- laboratory ----
export const useLabDirectory = (params: { district?: string; q?: string }, enabled = true) =>
  useQuery({ queryKey: [...KEY, 'labs', params], queryFn: () => PL.laboratoryDirectory(params), enabled });
export const useLabTests = (facilityId: string) =>
  useQuery({ queryKey: [...KEY, facilityId, 'tests'], queryFn: () => PL.listLabTests(facilityId) });
export const useLabInbox = (facilityId: string, status?: string) =>
  useQuery({ queryKey: [...KEY, facilityId, 'lab-inbox', status ?? 'open'], queryFn: () => PL.labInbox(facilityId, status), refetchInterval: 30_000 });
export const useLabOrder = (facilityId: string, orderId: string) =>
  useQuery({ queryKey: [...KEY, facilityId, 'lab-order', orderId], queryFn: () => PL.labOrder(facilityId, orderId), retry: false });

// ---- clinicians ----
export const useMySubstitutions = (status: 'pending' | 'all') =>
  useQuery({ queryKey: [...KEY, 'substitutions', status], queryFn: () => PL.mySubstitutions(status), refetchInterval: 60_000 });
export const usePatientLabOrders = (patientUserId: string, enabled = true) =>
  useQuery({ queryKey: [...KEY, 'patient-lab', patientUserId], queryFn: () => PL.patientLabOrders(patientUserId), enabled: enabled && !!patientUserId, retry: false });

// ---- admins ----
export const usePendingLabTests = () => useQuery({ queryKey: [...KEY, 'pending-tests'], queryFn: PL.pendingLabTests });
