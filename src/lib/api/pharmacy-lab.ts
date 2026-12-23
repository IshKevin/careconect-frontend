import api from './api';
import type {
  DispenseLine,
  FulfilmentAction,
  ItemAvailability,
  LabDirectoryEntry,
  LabInboxRow,
  LabOrderDetail,
  LabOrderInput,
  LabOrderView,
  LabSample,
  LabTest,
  LabTestInput,
  LicenceInput,
  MovementInput,
  MovementRow,
  PatientPharmacyOrder,
  PendingLabTest,
  PharmacyDirectoryEntry,
  PharmacyInboxRow,
  PharmacyOrder,
  PharmacyOrderDetail,
  PharmacyProduct,
  ProductInput,
  Reconciliation,
  ResultHistoryRow,
  ResultInput,
  SampleAction,
  SendPrescriptionInput,
  StockMovement,
  SubstitutionForPrescriber,
  SubstitutionRequest,
} from '../../types/pharmacy-lab';
import type { LabOrder, LabResult, ResultReleased } from '@/contracts/generated/laboratory/laboratory.v1';
import type { Facility as SavedFacility } from '@/contracts/generated/facility-membership/facility-membership.v1';
import type { PharmacyProduct as SavedPharmacyProduct } from '@/contracts/generated/pharmacy-order/pharmacy-order.v1';

// Section 10: pharmacy and laboratory. The server checks the caller's role and licence on every call.

type Envelope<T> = { success: boolean; data: T };
type Params = Record<string, string | number | boolean | undefined>;

const clean = (params?: Params) =>
  params ? Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== '')) : undefined;
const get = async <T>(url: string, params?: Params) => (await api.get<Envelope<T>>(url, { params: clean(params) })).data.data;
const post = async <T>(url: string, body?: unknown) => (await api.post<Envelope<T>>(url, body ?? {})).data.data;
const patch = async <T>(url: string, body: unknown) => (await api.patch<Envelope<T>>(url, body)).data.data;

// ---- patients: pharmacy ----
export const pharmacyDirectory = (params: { district?: string; deliversTo?: string; q?: string }) =>
  get<PharmacyDirectoryEntry[]>('/pharmacy/directory', params);
export const sendPrescription = (body: SendPrescriptionInput) => post<PatientPharmacyOrder>('/pharmacy/orders', body);
export const myPharmacyOrders = () => get<PatientPharmacyOrder[]>('/pharmacy/orders/mine');
export const cancelMyPharmacyOrder = (orderId: string, reason?: string) =>
  post<PatientPharmacyOrder>(`/pharmacy/orders/mine/${orderId}/cancel`, reason ? { reason } : {});

// ---- pharmacy staff ----
const ph = (facilityId: string) => `/pharmacy/${facilityId}`;
export const listProducts = (facilityId: string) => get<PharmacyProduct[]>(`${ph(facilityId)}/products`);
export const createProduct = (facilityId: string, body: ProductInput) => post<SavedPharmacyProduct>(`${ph(facilityId)}/products`, body);
export const updateProduct = (facilityId: string, productId: string, body: Partial<Omit<ProductInput, 'medicineCode'>>) =>
  patch<SavedPharmacyProduct>(`${ph(facilityId)}/products/${productId}`, body);
export const listMovements = (facilityId: string, params: { productId?: string; from?: string; to?: string }) =>
  get<MovementRow[]>(`${ph(facilityId)}/stock/movements`, params);
export const recordMovement = (facilityId: string, body: MovementInput) =>
  post<{ movement: StockMovement; stockOnHand: number }>(`${ph(facilityId)}/stock/movements`, body);
export const getReconciliation = (facilityId: string, params: { from: string; to: string }) =>
  get<Reconciliation>(`${ph(facilityId)}/reconciliation`, params);

export const pharmacyInbox = (facilityId: string, status?: string) => get<PharmacyInboxRow[]>(`${ph(facilityId)}/orders`, { status });
export const pharmacyOrder = (facilityId: string, orderId: string) => get<PharmacyOrderDetail>(`${ph(facilityId)}/orders/${orderId}`);
const o = (facilityId: string, orderId: string) => `${ph(facilityId)}/orders/${orderId}`;
export const verifyOrder = (facilityId: string, orderId: string) => post<PharmacyOrder>(`${o(facilityId, orderId)}/verify`);
export const confirmAvailability = (
  facilityId: string,
  orderId: string,
  items: { itemIndex: number; status: ItemAvailability['status']; quantityAvailable?: number | null }[],
) => post<PharmacyOrder>(`${o(facilityId, orderId)}/availability`, { items });
export const acceptOrder = (facilityId: string, orderId: string) => post<PharmacyOrder>(`${o(facilityId, orderId)}/accept`);
export const rejectOrder = (facilityId: string, orderId: string, reason: string) => post<PharmacyOrder>(`${o(facilityId, orderId)}/reject`, { reason });
export const requestSubstitution = (facilityId: string, orderId: string, body: { itemIndex: number; proposedCode: string; reason: string }) =>
  post<SubstitutionRequest>(`${o(facilityId, orderId)}/substitutions`, body);
export const withdrawSubstitution = (facilityId: string, orderId: string, requestId: string) =>
  post<SubstitutionRequest>(`${o(facilityId, orderId)}/substitutions/${requestId}/withdraw`);
export const dispenseOrder = (
  facilityId: string,
  orderId: string,
  lines: { itemIndex: number; productId: string; quantity: number; batchNumber?: string }[],
) => post<PharmacyOrder & { lines?: DispenseLine[] }>(`${o(facilityId, orderId)}/dispense`, { lines });
export const fulfilOrder = (facilityId: string, orderId: string, action: FulfilmentAction, body: { code?: string; reason?: string }) =>
  post<PharmacyOrder>(`${o(facilityId, orderId)}/${action}`, body);

// ---- laboratory ----
export const laboratoryDirectory = (params: { district?: string; q?: string }) => get<LabDirectoryEntry[]>('/laboratory/directory', params);
export const myLabOrders = () => get<LabOrderView[]>('/laboratory/orders/mine');
export const myResultHistory = (testCode: string) => get<ResultHistoryRow[]>(`/laboratory/history/mine/${encodeURIComponent(testCode)}`);

const lab = (facilityId: string) => `/laboratory/${facilityId}`;
export const listLabTests = (facilityId: string) => get<LabTest[]>(`${lab(facilityId)}/tests`);
export const createLabTest = (facilityId: string, body: LabTestInput) => post<LabTest>(`${lab(facilityId)}/tests`, body);
export const updateLabTest = (facilityId: string, testId: string, body: Partial<LabTestInput>) => patch<LabTest>(`${lab(facilityId)}/tests/${testId}`, body);
export const submitLabTest = (facilityId: string, testId: string) => post<LabTest>(`${lab(facilityId)}/tests/${testId}/submit`);
export const retireLabTest = (facilityId: string, testId: string) => post<LabTest>(`${lab(facilityId)}/tests/${testId}/retire`);

export const labInbox = (facilityId: string, status?: string) => get<LabInboxRow[]>(`${lab(facilityId)}/orders`, { status });
export const labOrder = (facilityId: string, orderId: string) => get<LabOrderDetail>(`${lab(facilityId)}/orders/${orderId}`);
export const acceptLabOrder = (facilityId: string, orderId: string) => post<LabOrder>(`${lab(facilityId)}/orders/${orderId}/accept`);
export const rejectLabOrder = (facilityId: string, orderId: string, reason: string) => post<LabOrder>(`${lab(facilityId)}/orders/${orderId}/reject`, { reason });
export const collectSample = (facilityId: string, orderId: string, body: { specimenType: string; note?: string }) =>
  post<LabSample>(`${lab(facilityId)}/orders/${orderId}/samples`, body);
export const moveSample = (facilityId: string, sampleId: string, action: SampleAction, note?: string) =>
  post<LabSample>(`${lab(facilityId)}/samples/${sampleId}/${action}`, note ? { note } : {});
export const enterResult = (facilityId: string, orderId: string, itemId: string, body: ResultInput) =>
  post<LabResult>(`${lab(facilityId)}/orders/${orderId}/items/${itemId}/results`, body);
export const releaseResult = (facilityId: string, resultId: string) =>
  post<ResultReleased>(`${lab(facilityId)}/results/${resultId}/release`);
export const discardResult = (facilityId: string, resultId: string) => post<LabResult>(`${lab(facilityId)}/results/${resultId}/discard`);

// ---- clinicians ----
export const mySubstitutions = (status: 'pending' | 'all') => get<SubstitutionForPrescriber[]>('/clinical/substitutions', { status });
export const decideSubstitution = (requestId: string, body: { decision: 'approved' | 'declined'; note?: string }) =>
  post<SubstitutionRequest>(`/clinical/substitutions/${requestId}/decide`, body);
export const orderLabTests = (body: LabOrderInput) => post<LabOrderView>('/clinical/lab-orders', body);
export const cancelLabOrder = (orderId: string, reason: string) => post<LabOrder>(`/clinical/lab-orders/${orderId}/cancel`, { reason });
export const patientLabOrders = (patientUserId: string) => get<LabOrderView[]>(`/clinical/patients/${patientUserId}/lab-orders`);
export const patientResultHistory = (patientUserId: string, testCode: string) =>
  get<ResultHistoryRow[]>(`/clinical/patients/${patientUserId}/lab-history/${encodeURIComponent(testCode)}`);

// ---- admins ----
export const recordLicence = (facilityId: string, body: LicenceInput) => post<SavedFacility>(`/admin/facilities/${facilityId}/licence`, body);
export const pendingLabTests = () => get<PendingLabTest[]>('/admin/lab-tests/pending');
export const reviewLabTest = (testId: string, body: { decision: 'approve' | 'reject'; note?: string }) =>
  post<LabTest>(`/admin/lab-tests/${testId}/review`, body);
