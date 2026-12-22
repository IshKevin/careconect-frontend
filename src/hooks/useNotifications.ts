'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as NT from '@/lib/api/notifications';
import type { DeliveryFilters } from '@/types/notifications';

// Section 14 hooks. Reading a notice also refreshes the facility notices list (they share the inbox);
// admin actions refresh the admin dashboard counts.

const KEY = ['notifications'] as const;

/** The bell polls every minute. */
export const useInbox = (params: { unread?: boolean; limit?: number } = {}, poll = false) =>
  useQuery({
    queryKey: [...KEY, 'inbox', params],
    queryFn: () => NT.listInbox(params),
    refetchInterval: poll ? 60_000 : false,
  });

export const useNotificationMutation = <A, R>(fn: (args: A) => Promise<R>) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEY });
      qc.invalidateQueries({ queryKey: ['fw-mine'] });
      qc.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
    },
  });
};

export const useMarkRead = () => useNotificationMutation(NT.markRead);
export const useMarkAllRead = () => useNotificationMutation(() => NT.markAllRead());

export const useNotificationPreferences = () => useQuery({ queryKey: [...KEY, 'preferences'], queryFn: NT.getPreferences });

/** Saves one switch and puts the server's answer straight into the cache. */
export const useSetPreference = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: NT.setPreference,
    onSuccess: (data) => qc.setQueryData([...KEY, 'preferences'], data),
  });
};

export const useStartPhoneVerification = () => useMutation({ mutationFn: () => NT.startPhoneVerification() });
export const useConfirmPhone = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: NT.confirmPhone,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [...KEY, 'preferences'] });
    },
  });
};

// admins
export const useDeliverySummary = () =>
  useQuery({ queryKey: [...KEY, 'admin', 'summary'], queryFn: NT.deliverySummary, refetchInterval: 60_000 });
export const useDeliveries = (filters: DeliveryFilters) =>
  useQuery({ queryKey: [...KEY, 'admin', 'deliveries', filters], queryFn: () => NT.listDeliveries(filters) });
export const useRetryDelivery = () =>
  useNotificationMutation((args: { deliveryId: string; note?: string }) => NT.retryDelivery(args.deliveryId, args.note));
export const useAcknowledgeDelivery = () =>
  useNotificationMutation((args: { deliveryId: string; note: string }) => NT.acknowledgeDelivery(args.deliveryId, args.note));
