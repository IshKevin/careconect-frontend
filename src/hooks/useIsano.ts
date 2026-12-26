import { useQuery } from '@tanstack/react-query';
import { listMyTreatmentRequests } from '@/lib/api/isano';

export const useMyTreatmentRequests = () =>
  useQuery({ queryKey: ['isano', 'treatment-requests'], queryFn: listMyTreatmentRequests, retry: 1, refetchInterval: 60_000 });
