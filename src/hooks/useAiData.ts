import { useMutation, useQuery } from '@tanstack/react-query';
import * as A from '@/lib/api/ai-data';

const KEY = ['ai-data'] as const;

export const useEducation = () => useQuery({ queryKey: [...KEY, 'education'], queryFn: A.listEducation, staleTime: 10 * 60_000 });
export const useEducationArticle = (itemId: string | null) =>
  useQuery({ queryKey: [...KEY, 'education', itemId], queryFn: () => A.getEducationArticle(itemId as string), enabled: !!itemId });
export const useExplainArticle = () =>
  useMutation({ mutationFn: ({ itemId, language }: { itemId: string; language: A.ExplainLanguage }) => A.explainEducationArticle(itemId, language) });
export const useMyData = () => useQuery({ queryKey: [...KEY, 'my-data'], queryFn: A.getMyData, retry: 1 });
