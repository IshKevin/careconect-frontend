import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  answerScreeningProgramme,
  enrolScreeningProgramme,
  getCurrentScreeningVisit,
  getScreeningProgramme,
  getScreeningReview,
  joinScreeningQueue,
  leaveScreeningVisit,
  listScreeningProgrammes,
  listScreeningReviews,
  listScreeningVisits,
} from '@/lib/api/screening';
import type { ScreeningAnswersInput, ScreeningLanguage, ScreeningVisitInput } from '@/contracts/generated/screening/screening.v1';
import { isActiveVisit, VISIT_POLL_MS } from '@/lib/screening';

const KEY = ['screening'] as const;

export const useCurrentScreeningVisit = () =>
  useQuery({
    queryKey: [...KEY, 'current'],
    queryFn: getCurrentScreeningVisit,
    retry: 1,
    refetchInterval: (q) => (q.state.data && isActiveVisit(q.state.data) ? VISIT_POLL_MS : 60_000),
  });

export const useScreeningVisits = () => useQuery({ queryKey: [...KEY, 'visits'], queryFn: listScreeningVisits, retry: 1 });

export const useScreeningProgrammes = (language: ScreeningLanguage) =>
  useQuery({ queryKey: [...KEY, 'programmes', language], queryFn: () => listScreeningProgrammes(language), retry: 1 });

export const useScreeningProgramme = (programmeId: string, language: ScreeningLanguage) =>
  useQuery({ queryKey: [...KEY, 'programme', programmeId, language], queryFn: () => getScreeningProgramme(programmeId, language), retry: 1, enabled: Boolean(programmeId) });

export const useScreeningReviews = () => useQuery({ queryKey: [...KEY, 'reviews'], queryFn: listScreeningReviews, retry: 1 });

export const useScreeningReview = (reviewId: string) =>
  useQuery({ queryKey: [...KEY, 'review', reviewId], queryFn: () => getScreeningReview(reviewId), retry: 1, enabled: Boolean(reviewId) });

const useInvalidate = () => {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: KEY });
};

export const useJoinScreeningQueue = () => {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: (body: ScreeningVisitInput) => joinScreeningQueue(body), onSuccess: () => void invalidate() });
};

export const useLeaveScreeningVisit = () => {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: (visitId: string) => leaveScreeningVisit(visitId), onSuccess: () => void invalidate() });
};

/** Joins the programme first when needed, then sends the answers; the result comes back at once. */
export const useAnswerScreeningProgramme = (programmeId: string) => {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: async ({ body, enrol }: { body: ScreeningAnswersInput; enrol: boolean }) => {
      if (enrol) await enrolScreeningProgramme(programmeId, body.language);
      return answerScreeningProgramme(programmeId, body);
    },
    onSuccess: () => void invalidate(),
  });
};
