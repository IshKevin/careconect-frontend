import { useQuery } from '@tanstack/react-query';
import { getMyTreatmentRequest, listMyTreatmentRequests } from '@/lib/api/isano';

export const useMyTreatmentRequests = () =>
  useQuery({ queryKey: ['isano', 'treatment-requests'], queryFn: listMyTreatmentRequests, retry: 1, refetchInterval: 60_000 });

export const useMyTreatmentRequest = (requestId: string) =>
  useQuery({ queryKey: ['isano', 'treatment-request', requestId], queryFn: () => getMyTreatmentRequest(requestId), retry: 1, enabled: Boolean(requestId), refetchInterval: 60_000 });
