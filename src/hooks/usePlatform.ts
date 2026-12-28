'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as PA from '@/lib/api/platform';
import { useAuthHooks } from '@/hooks/useAuth';
import type { FeatureKey, Features } from '@/types/platform';

// Section 11 hooks. Every change refreshes all section 11 views and the admin dashboard.

const KEY = ['platform'] as const;

export const usePlatformMutation = <A, R>(fn: (args: A) => Promise<R>) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEY });
      qc.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
      qc.invalidateQueries({ queryKey: ['features'] });
    },
  });
};

/**
 * Which switchable features are on for the signed-in user (AD14). While loading, or if the
 * request fails, everything counts as on: the server still refuses what is switched off.
 */
export const useFeatures = () => {
  const { user } = useAuthHooks();
  const query = useQuery({ queryKey: ['features', user?.userId ?? 'anon'], queryFn: PA.getFeatures, enabled: !!user, staleTime: 60_000 });
  const isOn = (key: FeatureKey) => (query.data ? (query.data as Features)[key] !== false : true);
  return { ...query, isOn };
};

/**
 * The feature catalogue with prices (physician demo): what a paid feature costs this patient before they use it.
 * The same cache key family as useFeatures, so a refresh after FEATURE_OFF updates both.
 */
export const useFeatureCatalogue = () => {
  const { user } = useAuthHooks();
  const query = useQuery({ queryKey: ['features', 'catalogue', user?.userId ?? 'anon'], queryFn: PA.getFeatureCatalogue, enabled: !!user, staleTime: 60_000 });
  const find = (key: FeatureKey) => (Array.isArray(query.data) ? query.data.find((f) => f.key === key) : undefined);
  return { ...query, find };
};

export const useSettingsHistory = () => useQuery({ queryKey: [...KEY, 'settings-history'], queryFn: PA.settingsHistory });
export const useAiConfiguration = () => useQuery({ queryKey: [...KEY, 'ai'], queryFn: PA.aiConfiguration });
export const useClinicalReleases = () => useQuery({ queryKey: [...KEY, 'clinical-content'], queryFn: PA.clinicalReleases });
export const useMonitoring = () => useQuery({ queryKey: [...KEY, 'monitoring'], queryFn: PA.monitoring, refetchInterval: 60_000 });
export const useSecurityEvents = (status?: 'open' | 'acknowledged') => useQuery({ queryKey: [...KEY, 'security', status ?? 'all'], queryFn: () => PA.securityEvents(status), refetchInterval: 60_000 });
export const useServiceAlerts = (status?: 'firing' | 'resolved') => useQuery({ queryKey: [...KEY, 'alerts', status ?? 'all'], queryFn: () => PA.serviceAlerts(status) });
export const useFeatureFlags = () => useQuery({ queryKey: [...KEY, 'flags'], queryFn: PA.featureFlags });
export const useFlagHistory = (key: string | null) => useQuery({ queryKey: [...KEY, 'flag-history', key], queryFn: () => PA.flagHistory(key!), enabled: !!key });

export const useMyTickets = () => useQuery({ queryKey: [...KEY, 'my-tickets'], queryFn: PA.myTickets });
export const useMyTicket = (ticketId: string) => useQuery({ queryKey: [...KEY, 'my-ticket', ticketId], queryFn: () => PA.myTicket(ticketId) });
export const useTicketCounts = () => useQuery({ queryKey: [...KEY, 'ticket-counts'], queryFn: PA.ticketCounts });
export const useTicketQueue = (params: { status?: string; unassigned?: boolean; mine?: boolean }) =>
  useQuery({ queryKey: [...KEY, 'queue', params], queryFn: () => PA.ticketQueue(params), refetchInterval: 60_000 });
export const useTicketDetail = (ticketId: string) => useQuery({ queryKey: [...KEY, 'ticket', ticketId], queryFn: () => PA.ticketDetail(ticketId) });

export const useMyIncidents = () => useQuery({ queryKey: [...KEY, 'my-incidents'], queryFn: PA.myIncidents });
export const useIncidentCounts = () => useQuery({ queryKey: [...KEY, 'incident-counts'], queryFn: PA.incidentCounts });
export const useIncidents = (params: { status?: string; severity?: string; mine?: boolean }) =>
  useQuery({ queryKey: [...KEY, 'incidents', params], queryFn: () => PA.listIncidents(params) });
export const useIncident = (incidentId: string) => useQuery({ queryKey: [...KEY, 'incident', incidentId], queryFn: () => PA.getIncident(incidentId) });

export const usePlatformAdmins = () => useQuery({ queryKey: [...KEY, 'admins'], queryFn: PA.platformAdmins, staleTime: 5 * 60_000 });
