'use client';

import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as H from '@/lib/api/patient-health';
import type { CarePlanInput, ConsentPurpose, EmergencyContactInput, MeasurementInput, PatientPreferences, RecordKind, SymptomInput } from '@/types/patient-health';

// React Query hooks for section 5. Every mutation refreshes the views it affects; the timeline is
// refreshed by anything that adds an event to it.

const KEY = ['patient-health'] as const;
const useInvalidate = () => {
  const qc = useQueryClient();
  return (...parts: string[]) => {
    parts.forEach((part) => qc.invalidateQueries({ queryKey: [...KEY, part] }));
    qc.invalidateQueries({ queryKey: [...KEY, 'timeline'] });
  };
};

export const useConsents = () => useQuery({ queryKey: [...KEY, 'consents'], queryFn: H.getConsents });
export const useConsentHistory = () => useQuery({ queryKey: [...KEY, 'consents', 'history'], queryFn: H.getConsentHistory });
export const useSetConsent = () => {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ purpose, decision }: { purpose: ConsentPurpose; decision: 'granted' | 'withdrawn' }) => H.setConsent(purpose, decision),
    onSuccess: () => invalidate('consents'),
  });
};

export const useEmergencyContacts = () => useQuery({ queryKey: [...KEY, 'contacts'], queryFn: H.getEmergencyContacts });
export const useAddEmergencyContact = () => {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: (input: EmergencyContactInput) => H.addEmergencyContact(input), onSuccess: () => invalidate('contacts') });
};
export const useUpdateEmergencyContact = () => {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ contactId, input }: { contactId: string; input: Partial<EmergencyContactInput> }) => H.updateEmergencyContact(contactId, input),
    onSuccess: () => invalidate('contacts'),
  });
};
export const useRemoveEmergencyContact = () => {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: (contactId: string) => H.removeEmergencyContact(contactId), onSuccess: () => invalidate('contacts') });
};
export const useSendContactVerification = () => {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: (contactId: string) => H.sendContactVerification(contactId), onSuccess: () => invalidate('contacts') });
};

export const useAccessHistory = () => useQuery({ queryKey: [...KEY, 'access-history'], queryFn: () => H.getAccessHistory() });

export const useMeasurementTypes = () => useQuery({ queryKey: [...KEY, 'measurement-types'], queryFn: H.getMeasurementTypes, staleTime: Infinity });
export const useMeasurements = (type?: string) => useQuery({ queryKey: [...KEY, 'measurements', type ?? 'all'], queryFn: () => H.getMeasurements(type) });
export const useAddMeasurement = () => {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: (input: MeasurementInput) => H.addMeasurement(input), onSuccess: () => invalidate('measurements') });
};
export const useDeleteMeasurement = () => {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: (id: string) => H.deleteMeasurement(id), onSuccess: () => invalidate('measurements') });
};

export const useWarningSigns = () => useQuery({ queryKey: [...KEY, 'warning-signs'], queryFn: H.getWarningSigns, staleTime: Infinity });
export const useSymptomCheckins = () => useQuery({ queryKey: [...KEY, 'symptoms'], queryFn: H.getSymptomCheckins });
export const useAddSymptomCheckin = () => {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: (input: SymptomInput) => H.addSymptomCheckin(input), onSuccess: () => invalidate('symptoms') });
};

export const useCarePlans = () => useQuery({ queryKey: [...KEY, 'care-plans'], queryFn: H.getCarePlans });
export const useCarePlanVersions = (planId: string | null) =>
  useQuery({ queryKey: [...KEY, 'care-plans', planId, 'versions'], queryFn: () => H.getCarePlanVersions(planId!), enabled: Boolean(planId) });

export const useTimeline = () =>
  useInfiniteQuery({
    queryKey: [...KEY, 'timeline'],
    queryFn: ({ pageParam }) => H.getTimeline(pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextBefore ?? undefined,
  });

export const usePatientPreferences = () => useQuery({ queryKey: [...KEY, 'preferences'], queryFn: H.getPreferences });
export const useSavePreferences = () => {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: (input: Partial<PatientPreferences>) => H.savePreferences(input), onSuccess: () => invalidate('preferences') });
};

// ---- Doctor side ----
const DOC = (patientUserId: string, part: string) => [...KEY, 'doctor', patientUserId, part];

export const usePatientMeasurementsForDoctor = (patientUserId: string) =>
  useQuery({ queryKey: DOC(patientUserId, 'measurements'), queryFn: () => H.getPatientMeasurements(patientUserId) });
export const usePatientSymptomsForDoctor = (patientUserId: string) =>
  useQuery({ queryKey: DOC(patientUserId, 'symptoms'), queryFn: () => H.getPatientSymptoms(patientUserId) });
export const usePatientCarePlansForDoctor = (patientUserId: string) =>
  useQuery({ queryKey: DOC(patientUserId, 'care-plans'), queryFn: () => H.getPatientCarePlans(patientUserId) });
export const usePatientContactsForDoctor = (patientUserId: string) =>
  useQuery({ queryKey: DOC(patientUserId, 'contacts'), queryFn: () => H.getPatientEmergencyContacts(patientUserId) });

export const useCarePlanMutations = (patientUserId: string) => {
  const qc = useQueryClient();
  const onSuccess = () => qc.invalidateQueries({ queryKey: DOC(patientUserId, 'care-plans') });
  return {
    create: useMutation({ mutationFn: (input: CarePlanInput & { title: string }) => H.createCarePlan(patientUserId, input), onSuccess }),
    revise: useMutation({
      mutationFn: ({ planId, input }: { planId: string; input: CarePlanInput & { changeNote: string } }) => H.reviseCarePlan(patientUserId, planId, input),
      onSuccess,
    }),
    close: useMutation({
      mutationFn: ({ planId, status }: { planId: string; status: 'completed' | 'cancelled' }) => H.closeCarePlan(patientUserId, planId, status),
      onSuccess,
    }),
  };
};

export const useVerifyRecord = (patientUserId: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ kind, recordId, verified }: { kind: RecordKind; recordId: string; verified: boolean }) =>
      H.verifyRecord(patientUserId, kind, recordId, verified),
    // The doctor's patient page reads allergies, medications and history through other hooks.
    onSuccess: () => qc.invalidateQueries(),
  });
};
