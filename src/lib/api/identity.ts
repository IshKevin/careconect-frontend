import api from './api';
import type {
  CaregiverRequest,
  DependentRegistered,
  DependentRequest,
  GuardianConsentText,
  Guardianship,
  IdentityDocumentRequest,
  PatientIdentity,
} from '@/contracts/generated/access/access.v1';
import type { ConsentState } from '@/contracts/generated/consent/consent.v1';

// REG-1..3 and PD10: the patient's identification, the people they care for (children, relatives)
// and their own guardians or caregivers. Each answer is wrapped in { success, data }.

type Envelope<T> = { success: boolean; data: T };
const data = <T>(p: Promise<{ data: Envelope<T> }>) => p.then((r) => r.data.data);

/** The data-use consent version shown at registration (privacy notice 2026-12). */
export const DATA_USE_CONSENT_VERSION = '2026-12';

export const myIdentity = () => data(api.get<Envelope<PatientIdentity>>('/patient/identity'));
export const updateMyIdDocument = (body: IdentityDocumentRequest) => data(api.put<Envelope<PatientIdentity>>('/patient/identity/document', body));

export const myGuardians = (includeEnded = false) =>
  data(api.get<Envelope<Guardianship[]>>('/patient/guardians', { params: includeEnded ? { includeEnded: 'true' } : undefined }));
export const guardianConsentText = () => data(api.get<Envelope<GuardianConsentText>>('/patient/guardian-consent'));
export const myDependents = () => data(api.get<Envelope<Guardianship[]>>('/patient/dependents'));
export const registerDependent = (body: DependentRequest) => data(api.post<Envelope<DependentRegistered>>('/patient/dependents', body));
export const dependentIdentity = (patientUserId: string) => data(api.get<Envelope<PatientIdentity>>(`/patient/dependents/${patientUserId}/identity`));
export const updateDependentIdDocument = (patientUserId: string, body: IdentityDocumentRequest) =>
  data(api.put<Envelope<PatientIdentity>>(`/patient/dependents/${patientUserId}/identity/document`, body));
export const dependentConsents = (patientUserId: string) => data(api.get<Envelope<ConsentState[]>>(`/patient/dependents/${patientUserId}/consents`));
export const setDependentConsent = (patientUserId: string, purpose: string, decision: 'granted' | 'withdrawn') =>
  data(api.put<Envelope<ConsentState>>(`/patient/dependents/${patientUserId}/consents/${purpose}`, { decision }));
export const addCaregiver = (body: CaregiverRequest) => data(api.post<Envelope<Guardianship[]>>('/patient/caregivers', body));
export const endGuardianship = (guardianshipId: string, reason?: string) =>
  data(api.post<Envelope<{ guardianshipId: string; status: 'ended' }>>(`/patient/guardianships/${guardianshipId}/end`, reason ? { reason } : {}));
