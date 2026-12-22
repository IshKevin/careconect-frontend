'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as CC from '@/lib/api/coordination';
import type { PartnerKind, SponsorStatus } from '@/types/coordination';

// Section 13 hooks. Every change refreshes all section 13 views, the admin dashboard counts and
// the sponsor's links (whose medical access depends on verification).

const KEY = ['coordination'] as const;

export const useCoordinationMutation = <A, R>(fn: (args: A) => Promise<R>) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEY });
      qc.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
      qc.invalidateQueries({ queryKey: ['sponsor'] });
    },
  });
};

// partners and insurers
export const usePartners = (kind?: PartnerKind) => useQuery({ queryKey: [...KEY, 'partners', kind ?? 'all'], queryFn: () => CC.listPartners(kind) });
export const useInsurers = () => useQuery({ queryKey: [...KEY, 'insurers', 'active'], queryFn: CC.listInsurers, staleTime: 5 * 60_000 });
export const useAdminInsurers = () => useQuery({ queryKey: [...KEY, 'insurers', 'all'], queryFn: CC.adminInsurers });

// coverages
export const useMyCoverages = () => useQuery({ queryKey: [...KEY, 'my-coverages'], queryFn: CC.myCoverages });
export const usePatientCoverages = (patientId: string | null) =>
  useQuery({ queryKey: [...KEY, 'patient-coverages', patientId], queryFn: () => CC.patientCoverages(patientId!), enabled: !!patientId });
export const useInsuranceQueue = () => useQuery({ queryKey: [...KEY, 'insurance-queue'], queryFn: CC.insuranceQueue, refetchInterval: 60_000 });
export const useCoverageChecks = (coverageId: string | null) =>
  useQuery({ queryKey: [...KEY, 'coverage-checks', coverageId], queryFn: () => CC.coverageChecks(coverageId!), enabled: !!coverageId });

// claims
export const useClaims = (params: { status?: string; facilityId?: string; patientId?: string }, enabled = true) =>
  useQuery({ queryKey: [...KEY, 'claims', params], queryFn: () => CC.listClaims(params), enabled });
export const useClaim = (claimId: string) => useQuery({ queryKey: [...KEY, 'claim', claimId], queryFn: () => CC.getClaim(claimId) });
export const useClaimable = (patientId: string | null) =>
  useQuery({ queryKey: [...KEY, 'claimable', patientId], queryFn: () => CC.claimableInvoices(patientId!), enabled: !!patientId });
export const useClaimReconciliation = (facilityId?: string, enabled = true) =>
  useQuery({ queryKey: [...KEY, 'claim-reconciliation', facilityId ?? 'all'], queryFn: () => CC.claimReconciliation(facilityId), enabled });

// sponsors
export const useMySponsorProfile = () => useQuery({ queryKey: [...KEY, 'sponsor-profile'], queryFn: CC.mySponsorProfile });
export const useSponsorQueue = (status: SponsorStatus | 'all') =>
  useQuery({ queryKey: [...KEY, 'sponsor-queue', status], queryFn: () => CC.sponsorQueue(status) });
export const useSponsorHistory = (userId: string | null) =>
  useQuery({ queryKey: [...KEY, 'sponsor-history', userId], queryFn: () => CC.sponsorHistory(userId!), enabled: !!userId });

// identity
export const useIdentity = (userId: string) => useQuery({ queryKey: [...KEY, 'identity', userId], queryFn: () => CC.identityDetail(userId) });
export const useAdminPerson = (userId: string) =>
  useQuery({ queryKey: [...KEY, 'person', userId], queryFn: () => CC.adminPerson(userId), staleTime: 5 * 60_000, retry: false });
export const usePatientSearch = (search: string, enabled = true) =>
  useQuery({ queryKey: [...KEY, 'patient-search', search], queryFn: () => CC.searchPatients(search), enabled, staleTime: 60_000 });
