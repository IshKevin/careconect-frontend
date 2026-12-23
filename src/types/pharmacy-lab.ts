import type { OpeningHours } from './facility';
import type { PrescriptionItem } from './clinical';
import type { RwandaDistrict } from '@/contracts/generated/common/common.v1';

// Section 10: pharmacy (PH01–PH12) and laboratory (LAB01–LAB08). Shapes follow careconect-bn
// src/services/pharmacy.service.ts and laboratory.service.ts.

// ---------------------------------------------------------------- pharmacy

export const PHARMACY_ORDER_STATUSES = [
  'sent', 'accepted', 'dispensed', 'out_for_delivery', 'delivery_failed',
  'collected', 'delivered', 'returned', 'rejected', 'cancelled',
] as const;
export type PharmacyOrderStatus = (typeof PHARMACY_ORDER_STATUSES)[number];
export type Fulfilment = 'collection' | 'delivery';

export interface PrescriptionCheck {
  verdict: 'valid' | 'tampered' | 'cancelled' | 'expired' | 'already_dispensed' | 'prescriber_not_verified' | 'wrong_patient';
  checkedAt: string;
  integrity: 'intact' | 'tampered' | 'unsigned';
  prescriberVerified: boolean;
  reason: string | null;
}

export type AvailabilityStatus = 'available' | 'partial' | 'unavailable';
export interface ItemAvailability {
  itemIndex: number;
  medicineCode: string;
  status: AvailabilityStatus;
  quantityAvailable: number | null;
  stockOnHand: number;
}

export interface PharmacyOrder {
  orderId: string;
  facilityId: string;
  prescriptionId: string;
  patientUserId: string;
  status: PharmacyOrderStatus;
  fulfilment: Fulfilment;
  deliveryAddress: string | null;
  deliveryDistrict: string | null;
  verification: PrescriptionCheck | null;
  verifiedBy: string | null;
  verifiedAt: string | null;
  availability: ItemAvailability[] | null;
  availabilityCheckedBy: string | null;
  availabilityCheckedAt: string | null;
  decisionReason: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PharmacyInboxRow {
  orderId: string;
  status: PharmacyOrderStatus;
  fulfilment: Fulfilment;
  patientName: string;
  verdict: PrescriptionCheck['verdict'] | null;
  createdAt: string;
  updatedAt: string;
}

export interface PharmacyOrderEvent {
  eventId: string;
  orderId: string;
  kind: string;
  fromStatus: string | null;
  toStatus: string | null;
  actorUserId: string | null;
  note: string | null;
  createdAt: string;
}

export type SubstitutionStatus = 'pending' | 'approved' | 'declined' | 'withdrawn';
export interface SubstitutionRequest {
  requestId: string;
  orderId: string;
  itemIndex: number;
  originalCode: string;
  proposedCode: string;
  reason: string;
  status: SubstitutionStatus;
  requestedBy: string | null;
  decidedBy: string | null;
  decidedAt: string | null;
  decisionNote: string | null;
  createdAt: string;
}

/** The prescriber's view of a request, with medicine names. */
export interface SubstitutionForPrescriber extends SubstitutionRequest {
  original: string;
  proposed: string;
  pharmacyName: string;
  patientName: string;
  patientUserId: string;
  prescriptionId: string;
}

export interface DispenseLine {
  lineId: string;
  orderId: string;
  itemIndex: number;
  prescribedCode: string;
  productId: string;
  dispensedCode: string;
  quantity: number;
  batchNumber: string | null;
  substitutionId: string | null;
  dispensedBy: string | null;
  createdAt: string;
}

export interface PharmacyOrderDetail extends PharmacyOrder {
  patient: { name: string; dateOfBirth: string | null };
  prescription: {
    prescriptionId: string;
    prescriber: { userId: string; name: string | null };
    signedAt: string | null;
    validUntil: string | null;
    status: string;
    items: PrescriptionItem[];
    notes: string | null;
    dispensedOrderId: string | null;
  };
  events: PharmacyOrderEvent[];
  substitutions: SubstitutionRequest[];
  dispenseLines: DispenseLine[];
}

export interface PatientPharmacyOrder {
  orderId: string;
  prescriptionId: string;
  pharmacy: { facilityId: string; name: string; contactPhone: string | null; address: string | null };
  status: PharmacyOrderStatus;
  fulfilment: Fulfilment;
  deliveryAddress: string | null;
  deliveryDistrict: string | null;
  availability: ItemAvailability[] | null;
  availabilityCheckedAt: string | null;
  decisionReason: string | null;
  collectionCode: string | null;
  history: { status: string; at: string; note: string | null }[];
  createdAt: string;
  updatedAt: string;
}

export interface PharmacyDirectoryEntry {
  facilityId: string;
  name: string;
  district: string | null;
  address: string | null;
  contactPhone: string | null;
  openingHours: OpeningHours | null;
  offersCollection: boolean;
  offersDelivery: boolean;
  deliveryDistricts: string[] | null;
}

export interface SendPrescriptionInput {
  prescriptionId: string;
  facilityId: string;
  fulfilment: Fulfilment;
  deliveryAddress?: string;
  deliveryDistrict?: RwandaDistrict;
}

export interface PharmacyProduct {
  productId: string;
  facilityId: string;
  medicineCode: string;
  brandName: string;
  packSize: string | null;
  unitPrice: string;
  status: 'active' | 'inactive';
  createdAt: string;
  updatedAt: string;
  medicine: { name: string; form: string; strength: string } | null;
  stockOnHand: number;
}

export interface ProductInput {
  medicineCode: string;
  brandName: string;
  packSize?: string | null;
  unitPrice?: number;
  status?: 'active' | 'inactive';
}

export type StockKind = 'receive' | 'dispense' | 'return' | 'adjust' | 'expire';
export interface StockMovement {
  movementId: string;
  facilityId: string;
  productId: string;
  kind: StockKind;
  quantity: number;
  batchNumber: string | null;
  expiryDate: string | null;
  reason: string | null;
  orderId: string | null;
  dispenseLineId: string | null;
  createdBy: string | null;
  createdAt: string;
}
export interface MovementRow { movement: StockMovement; brandName: string; medicineCode: string }
export interface MovementInput {
  productId: string;
  kind: 'receive' | 'adjust' | 'expire';
  quantity: number;
  batchNumber?: string;
  expiryDate?: string;
  reason?: string;
}

export interface Reconciliation {
  period: { from: string; to: string };
  /** Orders by status; a status with no orders may be missing. */
  orders: Partial<Record<string, number>>;
  products: {
    productId: string;
    medicineCode: string;
    brandName: string;
    received: number;
    dispensed: number;
    returned: number;
    adjusted: number;
    expired: number;
    stockOnHand: number;
  }[];
  unmatched: {
    linesWithoutMovement: { lineId: string; orderId: string; productId: string; quantity: number }[];
    mismatchedQuantities: { lineId: string; orderId: string; lineQuantity: number; movementQuantity: number }[];
    dispensedWithoutLines: { orderId: string; status: string }[];
    waitingTooLong: { orderId: string; status: string; updatedAt: string }[];
    negativeStock: { productId: string; brandName: string; stockOnHand: number }[];
  };
  reconciles: boolean;
  staleAfterDays: number;
}

export type FulfilmentAction = 'collect' | 'dispatch' | 'deliver' | 'delivery_failed' | 'return';

// ---------------------------------------------------------------- laboratory

export type LabTestStatus = 'draft' | 'pending_approval' | 'approved' | 'rejected' | 'retired';
export interface LabTest {
  testId: string;
  facilityId: string;
  code: string;
  name: string;
  specimenType: string;
  unit: string | null;
  referenceRange: string | null;
  turnaroundHours: number | null;
  price: string;
  status: LabTestStatus;
  reviewNote: string | null;
  submittedBy: string | null;
  reviewedBy: string | null;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
}
export interface LabTestInput {
  code: string;
  name: string;
  specimenType: string;
  unit?: string | null;
  referenceRange?: string | null;
  turnaroundHours?: number | null;
  price?: number;
}

export interface LabDirectoryEntry {
  facilityId: string;
  name: string;
  district: string | null;
  address: string | null;
  contactPhone: string | null;
  openingHours: OpeningHours | null;
  tests: { testId: string; code: string; name: string; specimenType: string; turnaroundHours: number | null; price: string }[];
}

export type LabOrderStatus = 'sent' | 'accepted' | 'in_progress' | 'completed' | 'rejected' | 'cancelled';
export type LabPriority = 'routine' | 'urgent';
export type SampleStatus = 'collected' | 'received' | 'processing' | 'done' | 'rejected';
export type SampleAction = 'receive' | 'process' | 'done' | 'reject';
export const RESULT_FLAGS = ['normal', 'low', 'high', 'abnormal', 'critical'] as const;
export type ResultFlag = (typeof RESULT_FLAGS)[number];
export type ResultStatus = 'preliminary' | 'released' | 'superseded' | 'discarded';

export interface LabInboxRow {
  orderId: string;
  facilityId: string;
  patientUserId: string;
  orderedBy: string;
  priority: LabPriority;
  clinicalNote: string | null;
  status: LabOrderStatus;
  createdAt: string;
  patientName: string;
  tests: { code: string; name: string }[];
}

export interface LabResultView {
  resultId: string;
  version: number;
  status: ResultStatus;
  value: string;
  unit: string | null;
  referenceRange: string | null;
  flag: ResultFlag | null;
  method: string;
  comment: string | null;
  correctionReason: string | null;
  enteredBy: { userId: string; name: string | null };
  enteredAt: string;
  releasedBy: { userId: string; name: string | null } | null;
  releasedAt: string | null;
}

export interface LabSample {
  sampleId: string;
  sampleCode: string;
  specimenType: string;
  status: SampleStatus;
  rejectedReason: string | null;
  collectedAt: string;
}

export interface LabOrderView {
  orderId: string;
  patientUserId: string;
  laboratory: { facilityId: string; name: string; address: string | null; contactPhone: string | null };
  orderedBy: { userId: string; name: string | null };
  caseId: string | null;
  priority: LabPriority;
  clinicalNote: string | null;
  status: LabOrderStatus;
  decisionReason: string | null;
  createdAt: string;
  updatedAt: string;
  samples: LabSample[];
  tests: {
    itemId: string;
    testId: string;
    code: string;
    name: string;
    specimenType: string;
    /** The released (final) result, if any. */
    result: LabResultView | null;
    corrected: boolean;
    versions: LabResultView[];
  }[];
}

export interface LabOrderDetail extends LabOrderView {
  patient: { name: string; dateOfBirth: string | null; gender: string | null };
  sampleEvents: { eventId: string; sampleId: string; fromStatus: string | null; toStatus: string; actorUserId: string | null; note: string | null; createdAt: string }[];
}

export interface LabOrderInput {
  patientUserId: string;
  facilityId: string;
  testIds: string[];
  priority?: LabPriority;
  clinicalNote?: string;
  caseId?: string;
}

export interface ResultInput {
  value: string;
  unit?: string | null;
  referenceRange?: string | null;
  flag?: ResultFlag | null;
  method: string;
  comment?: string | null;
  correctionReason?: string | null;
}

export interface ResultHistoryRow {
  orderId: string;
  laboratory: string;
  testName: string;
  value: string;
  unit: string | null;
  referenceRange: string | null;
  flag: ResultFlag | null;
  version: number;
  releasedAt: string | null;
}

export interface PendingLabTest { test: LabTest; facilityName: string }

export interface LicenceInput {
  licenceNumber: string;
  licenceIssuer: string;
  licenceExpiresOn: string;
  licenceDocumentRef?: string;
}
