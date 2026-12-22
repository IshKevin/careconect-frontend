'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as I from '@/lib/api/intake';
import type { Intake, IntakeAnswerValue } from '@/types/intake';

const KEY = ['intake'] as const;

export const useIntakes = () => useQuery({ queryKey: [...KEY, 'list'], queryFn: I.listIntakes });
export const useIntake = (id: string | undefined) =>
  useQuery({ queryKey: [...KEY, 'one', id], queryFn: () => I.getIntake(id!), enabled: !!id });

// Each step returns the whole intake; store it so the screen moves on without another request.
const useStep = <A,>(fn: (args: A) => Promise<Intake>) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: (intake) => {
      qc.setQueryData([...KEY, 'one', intake.intakeId], intake);
      qc.invalidateQueries({ queryKey: [...KEY, 'list'] });
    },
  });
};

export const useStartIntake = () => useStep((input: { concern: string; language?: 'en' | 'rw'; appointmentId?: string }) => I.startIntake(input));
export const useAnswerIntake = () => useStep(({ id, answers }: { id: string; answers: Record<string, IntakeAnswerValue> }) => I.answerIntake(id, answers));
export const useSubmitIntake = () => useStep((id: string) => I.submitIntake(id));
export const useCancelIntake = () => useStep((id: string) => I.cancelIntake(id));

export const usePatientIntakes = (patientUserId: string) =>
  useQuery({ queryKey: [...KEY, 'clinician', patientUserId], queryFn: () => I.listPatientIntakes(patientUserId) });
export const usePatientIntake = (patientUserId: string, intakeId: string | null) =>
  useQuery({ queryKey: [...KEY, 'clinician', patientUserId, intakeId], queryFn: () => I.getPatientIntake(patientUserId, intakeId!), enabled: !!intakeId });
export const useAiFeedback = (patientUserId: string, intakeId: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ runId, ...input }: { runId: string; action: 'approved' | 'edited' | 'rejected'; comment?: string; editedStatements?: string[] }) =>
      I.sendAiFeedback(patientUserId, intakeId, runId, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: [...KEY, 'clinician', patientUserId, intakeId] }),
  });
};

export const useAiUsage = (days = 7) => useQuery({ queryKey: [...KEY, 'usage', days], queryFn: () => I.getAiUsage(days) });
