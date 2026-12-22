import type { AxiosError } from 'axios';
import api from './api';
import type {
  CheckOutcome,
  Claim,
  ClaimAction,
  ClaimableInvoice,
  ClaimDetail,
  ClaimReconciliation,
  Coverage,
  CoverageCheck,
  CoverageInput,
  IdentityDetail,
  Insurer,
  InsurerInput,
  ManualCheckInput,
  ManualIdentityInput,
  Partner,
  PartnerInput,
  PartnerKind,
  ProviderIdentityInput,
  SponsorDecision,
  SponsorHistoryEntry,
  SponsorProfile,
  SponsorProfileInput,
  SponsorQueueRow,
  SponsorStatus,
} from '../../types/coordination';

// Section 13: care coordination and external integrations. Every call returns { success, data },
// except the FHIR exports, which return the record file itself.

type Envelope<T> = { success: boolean; data: T };
type Params = Record<string, string | number | boolean | undefined>;
const clean = (params?: Params) =>
  params ? Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== '')) : undefined;
const get = async <T>(url: string, params?: Params) => (await api.get<Envelope<T>>(url, { params: clean(params) })).data.data;
const post = async <T>(url: string, body?: unknown) => (await api.post<Envelope<T>>(url, body ?? {})).data.data;
const patch = async <T>(url: string, body: unknown) => (await api.patch<Envelope<T>>(url, body)).data.data;
const put = async <T>(url: string, body: unknown) => (await api.put<Envelope<T>>(url, body)).data.data;
const del = async <T>(url: string) => (await api.delete<Envelope<T>>(url)).data.data;

// ---- partners (admin) ----
export const listPartners = (kind?: PartnerKind) => get<Partner[]>('/admin/integrations/partners', { kind });
export const createPartner = (body: PartnerInput) => post<Partner>('/admin/integrations/partners', body);
export const updatePartner = (partnerId: string, body: PartnerInput) => patch<Partner>(`/admin/integrations/partners/${partnerId}`, body);
export const activatePartner = (partnerId: string, body: { agreementReference: string; password: string }) =>
  post<Partner>(`/admin/integrations/partners/${partnerId}/activate`, body);
export const suspendPartner = (partnerId: string, reason: string) => post<Partner>(`/admin/integrations/partners/${partnerId}/suspend`, { reason });

// ---- insurers ----
export const listInsurers = () => get<Insurer[]>('/insurers');
export const adminInsurers = () => get<Insurer[]>('/admin/insurers');
export const createInsurer = (body: InsurerInput) => post<Insurer>('/admin/insurers', body);
export const updateInsurer = (insurerId: string, body: InsurerInput) => patch<Insurer>(`/admin/insurers/${insurerId}`, body);

// ---- coverages ----
export const myCoverages = () => get<Coverage[]>('/insurance/coverages');
export const addCoverage = (body: CoverageInput) => post<Coverage>('/insurance/coverages', body);
export const updateCoverage = (coverageId: string, body: Partial<CoverageInput>) => patch<Coverage>(`/insurance/coverages/${coverageId}`, body);
export const removeCoverage = (coverageId: string) => del<{ coverageId: string; removed: boolean }>(`/insurance/coverages/${coverageId}`);
export const checkWithInsurer = (coverageId: string, serviceDate?: string) =>
  post<CheckOutcome>(`/insurance/coverages/${coverageId}/check`, serviceDate ? { serviceDate } : {});
export const coverageChecks = (coverageId: string) => get<CoverageCheck[]>(`/insurance/coverages/${coverageId}/verifications`);
export const patientCoverages = (patientId: string) => get<Coverage[]>(`/insurance/patients/${patientId}/coverages`);
export const insuranceQueue = () => get<Coverage[]>('/insurance/verification-queue');
export const recordManualCheck = (coverageId: string, body: ManualCheckInput) => post<CheckOutcome>(`/insurance/coverages/${coverageId}/verifications`, body);

// ---- claims ----
export const listClaims = (params: { status?: string; facilityId?: string; patientId?: string } = {}) => get<Claim[]>('/claims', params);
export const claimableInvoices = (patientId: string) => get<ClaimableInvoice[]>('/claims/claimable', { patientId });
export const claimReconciliation = (facilityId?: string) => get<ClaimReconciliation>('/claims/reconciliation', { facilityId });
export const createClaim = (body: { invoiceId: string; coverageId: string; amountClaimed: number }) => post<Claim>('/claims', body);
export const getClaim = (claimId: string) => get<ClaimDetail>(`/claims/${claimId}`);
export const actOnClaim = (claimId: string, body: ClaimAction) => post<Claim>(`/claims/${claimId}/actions`, body);

// ---- sponsors ----
export const mySponsorProfile = () => get<SponsorProfile>('/sponsor-profile');
export const submitSponsorProfile = (body: SponsorProfileInput) => put<SponsorProfile>('/sponsor-profile', body);
export const sponsorQueue = (status: SponsorStatus | 'all') => get<SponsorQueueRow[]>('/admin/sponsors', { status });
export const sponsorHistory = (userId: string) => get<SponsorHistoryEntry[]>(`/admin/sponsors/${userId}/history`);
export const decideSponsor = (userId: string, body: { decision: SponsorDecision; note?: string }) =>
  post<SponsorProfile>(`/admin/sponsors/${userId}/decision`, body);

// ---- identity (admin) ----
export const identityDetail = (userId: string) => get<IdentityDetail>(`/admin/identity/${userId}`);
export const recordIdentityCheck = (userId: string, body: ManualIdentityInput) => post<IdentityDetail>(`/admin/identity/${userId}/checks`, body);
export const providerIdentityCheck = (userId: string, body: ProviderIdentityInput) => post<IdentityDetail>(`/admin/identity/${userId}/provider-checks`, body);
export const revokeIdentityCheck = (verificationId: string, reason: string) =>
  post<IdentityDetail>(`/admin/identity/checks/${verificationId}/revoke`, { reason });

// ---- people lookups used by these screens (existing admin endpoints) ----
export interface PersonSummary { userId: string; name: string; email: string; userType: string }
type RawUser = { userId: string; email?: string; userType?: string; profile?: { firstName?: string; lastName?: string } | null };
const toPerson = (u: RawUser): PersonSummary => ({
  userId: u.userId,
  name: `${u.profile?.firstName ?? ''} ${u.profile?.lastName ?? ''}`.trim() || u.email || 'Unnamed',
  email: u.email ?? '',
  userType: u.userType ?? '',
});
/** GET /admin/users is not enveloped: it returns { users, pagination }. */
export const searchPatients = async (search: string) =>
  ((await api.get<{ users?: RawUser[] }>('/admin/users', { params: { userType: 'patient', search: search || undefined, limit: 20 } })).data.users ?? []).map(toPerson);
/** GET /admin/users/:id, with or without the envelope. */
export const adminPerson = async (userId: string) => {
  const body = (await api.get<RawUser | Envelope<RawUser>>(`/admin/users/${userId}`)).data;
  const u = (body as Envelope<RawUser>).data ?? (body as RawUser);
  return u?.userId ? toPerson(u) : null;
};

// ---- FHIR record export (CC11, PA09) ----
const kigaliToday = () => new Date(Date.now() + 2 * 3600_000).toISOString().slice(0, 10);

/** filename="..." from a Content-Disposition header. */
const filenameFrom = (header: unknown) => {
  if (typeof header !== 'string') return null;
  const star = /filename\*=UTF-8''([^;]+)/i.exec(header);
  if (star) return decodeURIComponent(star[1]);
  const plain = /filename="?([^";]+)"?/i.exec(header);
  return plain ? plain[1] : null;
};

/** An error from a blob request carries its JSON body as a Blob; turn it into the server's message. */
const blobError = async (error: unknown) => {
  const data = (error as AxiosError).response?.data;
  if (data instanceof Blob) {
    try {
      const body = JSON.parse(await data.text()) as { message?: string; error?: { message?: string } };
      return body.error?.message ?? body.message ?? 'The record could not be downloaded.';
    } catch {
      return 'The record could not be downloaded.';
    }
  }
  return error;
};

/**
 * Downloads a FHIR record and saves it under the name the server gives (Content-Disposition).
 * Throws the server's message on failure. Returns the file name used.
 */
const downloadFhir = async (url: string, params?: Params) => {
  try {
    const res = await api.get<Blob>(url, { params: clean(params), responseType: 'blob', headers: { Accept: 'application/fhir+json' } });
    // The browser only exposes Content-Disposition across origins when the API lists it in
    // Access-Control-Expose-Headers; otherwise the server's own naming pattern is used.
    const name = filenameFrom(res.headers['content-disposition']) ?? `isanomed-record-${kigaliToday()}.json`;
    const blob = res.data instanceof Blob ? res.data : new Blob([JSON.stringify(res.data)], { type: 'application/fhir+json' });
    const href = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = href;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(href);
    return name;
  } catch (error) {
    throw await blobError(error);
  }
};

export const downloadMyRecord = () => downloadFhir('/fhir/patients/me/fhir');
export const downloadPatientRecord = (patientId: string, purpose: string) =>
  downloadFhir(`/fhir/clinical/patients/${patientId}/fhir`, { purpose });
