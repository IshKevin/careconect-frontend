/* Generated from isanomed-contracts by scripts/generate.mjs. Do not edit; change the schema and run `npm run generate`. */
/**
 * Open: sent, accepted, dispensed, out_for_delivery, delivery_failed. Final: collected, delivered, returned, rejected, cancelled.
 *
 * This interface was referenced by `IsanoMedPharmacyOrdersVersion1`'s JSON-Schema
 * via the `definition` "PharmacyOrderStatus".
 */
export type PharmacyOrderStatus =
  | "sent"
  | "accepted"
  | "dispensed"
  | "out_for_delivery"
  | "delivery_failed"
  | "collected"
  | "delivered"
  | "returned"
  | "rejected"
  | "cancelled";
/**
 * This interface was referenced by `IsanoMedPharmacyOrdersVersion1`'s JSON-Schema
 * via the `definition` "Fulfilment".
 */
export type Fulfilment = "collection" | "delivery";

/**
 * Sending a signed prescription to a pharmacy, the pharmacy order lifecycle (verify, availability, accept or reject, substitution, dispense, collect or deliver, return), the pharmacy product list, stock and reconciliation. See README.md in this folder.
 */
export interface IsanoMedPharmacyOrdersVersion1 {
  [k: string]: unknown | undefined;
}
/**
 * Opening hours per weekday, '0' (Sunday) to '6' (Saturday); days left out are closed.
 *
 * This interface was referenced by `IsanoMedPharmacyOrdersVersion1`'s JSON-Schema
 * via the `definition` "OpeningHours".
 */
export interface OpeningHours {
  "0"?: {
    /**
     * A time of day in Rwanda (Africa/Kigali), HH:MM or HH:MM:SS.
     */
    open: string;
    /**
     * A time of day in Rwanda (Africa/Kigali), HH:MM or HH:MM:SS.
     */
    close: string;
  };
  "1"?: {
    /**
     * A time of day in Rwanda (Africa/Kigali), HH:MM or HH:MM:SS.
     */
    open: string;
    /**
     * A time of day in Rwanda (Africa/Kigali), HH:MM or HH:MM:SS.
     */
    close: string;
  };
  "2"?: {
    /**
     * A time of day in Rwanda (Africa/Kigali), HH:MM or HH:MM:SS.
     */
    open: string;
    /**
     * A time of day in Rwanda (Africa/Kigali), HH:MM or HH:MM:SS.
     */
    close: string;
  };
  "3"?: {
    /**
     * A time of day in Rwanda (Africa/Kigali), HH:MM or HH:MM:SS.
     */
    open: string;
    /**
     * A time of day in Rwanda (Africa/Kigali), HH:MM or HH:MM:SS.
     */
    close: string;
  };
  "4"?: {
    /**
     * A time of day in Rwanda (Africa/Kigali), HH:MM or HH:MM:SS.
     */
    open: string;
    /**
     * A time of day in Rwanda (Africa/Kigali), HH:MM or HH:MM:SS.
     */
    close: string;
  };
  "5"?: {
    /**
     * A time of day in Rwanda (Africa/Kigali), HH:MM or HH:MM:SS.
     */
    open: string;
    /**
     * A time of day in Rwanda (Africa/Kigali), HH:MM or HH:MM:SS.
     */
    close: string;
  };
  "6"?: {
    /**
     * A time of day in Rwanda (Africa/Kigali), HH:MM or HH:MM:SS.
     */
    open: string;
    /**
     * A time of day in Rwanda (Africa/Kigali), HH:MM or HH:MM:SS.
     */
    close: string;
  };
}
/**
 * The checks a pharmacy relies on, recomputed from the stored prescription (PH04).
 *
 * This interface was referenced by `IsanoMedPharmacyOrdersVersion1`'s JSON-Schema
 * via the `definition` "PrescriptionCheck".
 */
export interface PrescriptionCheck {
  verdict:
    "valid" | "tampered" | "cancelled" | "expired" | "already_dispensed" | "prescriber_not_verified" | "wrong_patient";
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  checkedAt: string;
  integrity: "intact" | "tampered" | "unsigned";
  prescriberVerified: boolean;
  /**
   * Null only when the verdict is valid.
   */
  reason: string | null;
}
/**
 * This interface was referenced by `IsanoMedPharmacyOrdersVersion1`'s JSON-Schema
 * via the `definition` "ItemAvailability".
 */
export interface ItemAvailability {
  itemIndex: number;
  medicineCode: string;
  status: "available" | "partial" | "unavailable";
  /**
   * 0 when unavailable; null when available and no quantity was given.
   */
  quantityAvailable: number | null;
  /**
   * Stock the system held when availability was confirmed, for comparison.
   */
  stockOnHand: number;
}
/**
 * One prescribed item as signed by the prescriber.
 *
 * This interface was referenced by `IsanoMedPharmacyOrdersVersion1`'s JSON-Schema
 * via the `definition` "PrescribedItem".
 */
export interface PrescribedItem {
  medicineCode: string;
  name: string;
  form: string;
  strength: string;
  route: string;
  dose: string;
  frequency: string;
  durationDays: number;
  quantity: string;
  instructions: string | null;
}
/**
 * Patient sends one of their own signed, valid prescriptions to a pharmacy. For delivery, deliveryAddress is required by the service, and deliveryDistrict must be one the pharmacy delivers to when it lists any.
 *
 * This interface was referenced by `IsanoMedPharmacyOrdersVersion1`'s JSON-Schema
 * via the `definition` "SendPrescriptionRequest".
 */
export interface SendPrescriptionRequest {
  prescriptionId: string;
  facilityId: string;
  fulfilment: Fulfilment;
  deliveryAddress?: string;
  /**
   * One of Rwanda's 30 districts, written as the district's official name. RwandaDistrictsByProvince says which province each is in.
   */
  deliveryDistrict?:
    | "Gasabo"
    | "Kicukiro"
    | "Nyarugenge"
    | "Burera"
    | "Gakenke"
    | "Gicumbi"
    | "Musanze"
    | "Rulindo"
    | "Gisagara"
    | "Huye"
    | "Kamonyi"
    | "Muhanga"
    | "Nyamagabe"
    | "Nyanza"
    | "Nyaruguru"
    | "Ruhango"
    | "Bugesera"
    | "Gatsibo"
    | "Kayonza"
    | "Kirehe"
    | "Ngoma"
    | "Nyagatare"
    | "Rwamagana"
    | "Karongi"
    | "Ngororero"
    | "Nyabihu"
    | "Nyamasheke"
    | "Rubavu"
    | "Rusizi"
    | "Rutsiro";
}
/**
 * Patient withdraws an order (only while sent or accepted).
 *
 * This interface was referenced by `IsanoMedPharmacyOrdersVersion1`'s JSON-Schema
 * via the `definition` "CancelPharmacyOrderRequest".
 */
export interface CancelPharmacyOrderRequest {
  reason?: string;
}
/**
 * This interface was referenced by `IsanoMedPharmacyOrdersVersion1`'s JSON-Schema
 * via the `definition` "ProductCreateRequest".
 */
export interface ProductCreateRequest {
  /**
   * Must be on the approved medicines list.
   */
  medicineCode: string;
  brandName: string;
  packSize?: string | null;
  unitPrice?: number;
  status?: "active" | "inactive";
}
/**
 * Any subset; the medicine code cannot change.
 *
 * This interface was referenced by `IsanoMedPharmacyOrdersVersion1`'s JSON-Schema
 * via the `definition` "ProductUpdateRequest".
 */
export interface ProductUpdateRequest {
  brandName?: string;
  packSize?: string | null;
  unitPrice?: number;
  status?: "active" | "inactive";
}
/**
 * A delivery (receive: positive, needs batchNumber and a future expiryDate), a counted correction (adjust) or expired stock (expire, stored negative). adjust and expire need a reason. Dispensing and returns are recorded by the order workflow only.
 *
 * This interface was referenced by `IsanoMedPharmacyOrdersVersion1`'s JSON-Schema
 * via the `definition` "StockMovementRequest".
 */
export interface StockMovementRequest {
  productId: string;
  kind: "receive" | "adjust" | "expire";
  quantity: number;
  batchNumber?: string;
  /**
   * A calendar date in Rwanda (Africa/Kigali), YYYY-MM-DD.
   */
  expiryDate?: string;
  reason?: string;
}
/**
 * One entry for each prescribed item, each exactly once. A partial item needs quantityAvailable above 0.
 *
 * This interface was referenced by `IsanoMedPharmacyOrdersVersion1`'s JSON-Schema
 * via the `definition` "ConfirmAvailabilityRequest".
 */
export interface ConfirmAvailabilityRequest {
  /**
   * @minItems 1
   * @maxItems 50
   */
  items: [
    {
      itemIndex: number;
      status: "available" | "partial" | "unavailable";
      quantityAvailable?: number | null;
    },
    ...{
      itemIndex: number;
      status: "available" | "partial" | "unavailable";
      quantityAvailable?: number | null;
    }[]
  ];
}
/**
 * The reason is shown to the patient.
 *
 * This interface was referenced by `IsanoMedPharmacyOrdersVersion1`'s JSON-Schema
 * via the `definition` "RejectPharmacyOrderRequest".
 */
export interface RejectPharmacyOrderRequest {
  reason: string;
}
/**
 * This interface was referenced by `IsanoMedPharmacyOrdersVersion1`'s JSON-Schema
 * via the `definition` "SubstitutionCreateRequest".
 */
export interface SubstitutionCreateRequest {
  itemIndex: number;
  /**
   * A different medicine on the approved list; another brand of the same medicine needs no approval.
   */
  proposedCode: string;
  reason: string;
}
/**
 * Declining needs a note (checked by the service).
 *
 * This interface was referenced by `IsanoMedPharmacyOrdersVersion1`'s JSON-Schema
 * via the `definition` "SubstitutionDecisionRequest".
 */
export interface SubstitutionDecisionRequest {
  decision: "approved" | "declined";
  note?: string;
}
/**
 * One line for each prescribed item. A product of a different medicine needs an approved substitution for that item. The medication safety checks (EM16) run on what is handed over: a serious finding needs safetyOverrideReason, otherwise 409 MEDICATION_SAFETY_OVERRIDE_REQUIRED (details: MedicationSafetyCheck).
 *
 * This interface was referenced by `IsanoMedPharmacyOrdersVersion1`'s JSON-Schema
 * via the `definition` "DispenseRequest".
 */
export interface DispenseRequest {
  /**
   * @minItems 1
   * @maxItems 50
   */
  lines: [
    {
      itemIndex: number;
      productId: string;
      quantity: number;
      batchNumber?: string;
    },
    ...{
      itemIndex: number;
      productId: string;
      quantity: number;
      batchNumber?: string;
    }[]
  ];
  /**
   * Why the pharmacist dispenses despite a serious medication safety finding.
   */
  safetyOverrideReason?: string;
}
/**
 * This interface was referenced by `IsanoMedPharmacyOrdersVersion1`'s JSON-Schema
 * via the `definition` "FulfilmentActionRequest".
 */
export interface FulfilmentActionRequest {
  /**
   * The handover code; required for collect and deliver.
   */
  code?: string;
  /**
   * Required for delivery_failed and return.
   */
  reason?: string;
}
/**
 * A verified pharmacy of an active organization with a current licence.
 *
 * This interface was referenced by `IsanoMedPharmacyOrdersVersion1`'s JSON-Schema
 * via the `definition` "PharmacyDirectoryEntry".
 */
export interface PharmacyDirectoryEntry {
  facilityId: string;
  name: string;
  district: string | null;
  address: string | null;
  contactPhone: string | null;
  openingHours: OpeningHours | null;
  offersCollection: boolean;
  offersDelivery: boolean;
  /**
   * Null or empty means it delivers anywhere.
   */
  deliveryDistricts: string[] | null;
}
/**
 * The order as its patient sees it. No staff notes, verification details or staff identities.
 *
 * This interface was referenced by `IsanoMedPharmacyOrdersVersion1`'s JSON-Schema
 * via the `definition` "PatientPharmacyOrder".
 */
export interface PatientPharmacyOrder {
  orderId: string;
  prescriptionId: string;
  pharmacy: {
    facilityId: string;
    name: string;
    contactPhone: string | null;
    address: string | null;
  };
  status: PharmacyOrderStatus;
  fulfilment: Fulfilment;
  deliveryAddress: string | null;
  deliveryDistrict: string | null;
  availability: ItemAvailability[] | null;
  availabilityCheckedAt: string | null;
  decisionReason: string | null;
  /**
   * Shown only while the medicines wait to be handed over (dispensed, out_for_delivery, delivery_failed); null otherwise.
   */
  collectionCode: string | null;
  history: {
    status: PharmacyOrderStatus;
    /**
     * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
     */
    at: string;
    /**
     * Only for rejected, cancelled, delivery_failed and returned; staff notes stay internal.
     */
    note: string | null;
  }[];
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  updatedAt: string;
}
/**
 * The stored order row, returned to pharmacy staff by verify, availability, accept, reject, dispense and the fulfilment actions. Never carries the collection code: only the patient sees it.
 *
 * This interface was referenced by `IsanoMedPharmacyOrdersVersion1`'s JSON-Schema
 * via the `definition` "PharmacyOrder".
 */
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
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  updatedAt: string;
}
/**
 * This interface was referenced by `IsanoMedPharmacyOrdersVersion1`'s JSON-Schema
 * via the `definition` "PharmacyInboxRow".
 */
export interface PharmacyInboxRow {
  orderId: string;
  status: PharmacyOrderStatus;
  fulfilment: Fulfilment;
  /**
   * First and last name; empty when the patient has no profile.
   */
  patientName: string;
  verdict:
    | (
        | "valid"
        | "tampered"
        | "cancelled"
        | "expired"
        | "already_dispensed"
        | "prescriber_not_verified"
        | "wrong_patient"
      )
    | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  updatedAt: string;
}
/**
 * This interface was referenced by `IsanoMedPharmacyOrdersVersion1`'s JSON-Schema
 * via the `definition` "PharmacyOrderEvent".
 */
export interface PharmacyOrderEvent {
  eventId: string;
  orderId: string;
  /**
   * e.g. sent, verified, availability_confirmed, accepted, substitution_requested, substitution_approved, dispensed, collected, returned.
   */
  kind: string;
  fromStatus: PharmacyOrderStatus | null;
  toStatus: PharmacyOrderStatus | null;
  actorUserId: string | null;
  note: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
}
/**
 * This interface was referenced by `IsanoMedPharmacyOrdersVersion1`'s JSON-Schema
 * via the `definition` "SubstitutionRequest".
 */
export interface SubstitutionRequest {
  requestId: string;
  orderId: string;
  itemIndex: number;
  originalCode: string;
  proposedCode: string;
  reason: string;
  status: "pending" | "approved" | "declined" | "withdrawn";
  requestedBy: string | null;
  decidedBy: string | null;
  decidedAt: string | null;
  decisionNote: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
}
/**
 * A substitution request on one of the caller's own prescriptions.
 *
 * This interface was referenced by `IsanoMedPharmacyOrdersVersion1`'s JSON-Schema
 * via the `definition` "SubstitutionForPrescriber".
 */
export interface SubstitutionForPrescriber {
  requestId: string;
  orderId: string;
  itemIndex: number;
  originalCode: string;
  proposedCode: string;
  reason: string;
  status: "pending" | "approved" | "declined" | "withdrawn";
  requestedBy: string | null;
  decidedBy: string | null;
  decidedAt: string | null;
  decisionNote: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  /**
   * '<name> <strength> <form>' from the medicines list, or the code.
   */
  original: string;
  proposed: string;
  pharmacyName: string;
  patientName: string;
  patientUserId: string;
  prescriptionId: string;
}
/**
 * This interface was referenced by `IsanoMedPharmacyOrdersVersion1`'s JSON-Schema
 * via the `definition` "DispenseLine".
 */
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
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
}
/**
 * A person and their display name; name is null when they have no profile.
 *
 * This interface was referenced by `IsanoMedPharmacyOrdersVersion1`'s JSON-Schema
 * via the `definition` "Person".
 */
export interface Person {
  userId: string;
  name: string | null;
}
/**
 * Everything a pharmacy needs to fill one order and nothing else from the patient record: the order row plus patient name and date of birth, the prescription, events, substitutions and dispense lines. Never carries the collection code: only the patient sees it.
 *
 * This interface was referenced by `IsanoMedPharmacyOrdersVersion1`'s JSON-Schema
 * via the `definition` "PharmacyOrderDetail".
 */
export interface PharmacyOrderDetail {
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
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  updatedAt: string;
  patient: {
    name: string;
    dateOfBirth: string | null;
  };
  prescription: {
    prescriptionId: string;
    prescriber: Person;
    signedAt: string | null;
    validUntil: string | null;
    status: "draft" | "signed" | "cancelled";
    /**
     * Empty when the prescription fails its integrity check.
     */
    items: PrescribedItem[];
    notes: string | null;
    dispensedOrderId: string | null;
  };
  events: PharmacyOrderEvent[];
  substitutions: SubstitutionRequest[];
  dispenseLines: DispenseLine[];
}
/**
 * This interface was referenced by `IsanoMedPharmacyOrdersVersion1`'s JSON-Schema
 * via the `definition` "PharmacyProduct".
 */
export interface PharmacyProduct {
  productId: string;
  facilityId: string;
  medicineCode: string;
  brandName: string;
  packSize: string | null;
  /**
   * A money amount as a decimal string, never a float, e.g. '15000.00'.
   */
  unitPrice: string;
  status: "active" | "inactive";
  createdBy: string | null;
  updatedBy: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  updatedAt: string;
}
/**
 * This interface was referenced by `IsanoMedPharmacyOrdersVersion1`'s JSON-Schema
 * via the `definition` "PharmacyProductListEntry".
 */
export interface PharmacyProductListEntry {
  productId: string;
  facilityId: string;
  medicineCode: string;
  brandName: string;
  packSize: string | null;
  /**
   * A money amount as a decimal string, never a float, e.g. '15000.00'.
   */
  unitPrice: string;
  status: "active" | "inactive";
  createdBy: string | null;
  updatedBy: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  updatedAt: string;
  medicine: {
    name: string;
    form: string;
    strength: string;
  } | null;
  /**
   * Sum of all stock movements of this product.
   */
  stockOnHand: number;
}
/**
 * This interface was referenced by `IsanoMedPharmacyOrdersVersion1`'s JSON-Schema
 * via the `definition` "StockMovement".
 */
export interface StockMovement {
  movementId: string;
  facilityId: string;
  productId: string;
  kind: "receive" | "dispense" | "return" | "adjust" | "expire";
  /**
   * Signed: positive adds stock, negative removes it.
   */
  quantity: number;
  batchNumber: string | null;
  expiryDate: string | null;
  reason: string | null;
  orderId: string | null;
  dispenseLineId: string | null;
  createdBy: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
}
/**
 * This interface was referenced by `IsanoMedPharmacyOrdersVersion1`'s JSON-Schema
 * via the `definition` "StockMovementRecorded".
 */
export interface StockMovementRecorded {
  movement: StockMovement;
  stockOnHand: number;
}
/**
 * This interface was referenced by `IsanoMedPharmacyOrdersVersion1`'s JSON-Schema
 * via the `definition` "StockMovementListEntry".
 */
export interface StockMovementListEntry {
  movement: StockMovement;
  brandName: string;
  medicineCode: string;
}
/**
 * Orders, dispensing and stock side by side for a period (PH12).
 *
 * This interface was referenced by `IsanoMedPharmacyOrdersVersion1`'s JSON-Schema
 * via the `definition` "Reconciliation".
 */
export interface Reconciliation {
  period: {
    /**
     * A calendar date in Rwanda (Africa/Kigali), YYYY-MM-DD.
     */
    from: string;
    /**
     * A calendar date in Rwanda (Africa/Kigali), YYYY-MM-DD.
     */
    to: string;
  };
  /**
   * Number of orders created in the period, per status.
   */
  orders: {
    [k: string]: number | undefined;
  };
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
    linesWithoutMovement: {
      lineId: string;
      orderId: string;
      productId: string;
      quantity: number;
    }[];
    mismatchedQuantities: {
      lineId: string;
      orderId: string;
      lineQuantity: number;
      movementQuantity: number;
    }[];
    dispensedWithoutLines: {
      orderId: string;
      status: PharmacyOrderStatus;
    }[];
    waitingTooLong: {
      orderId: string;
      status: PharmacyOrderStatus;
      /**
       * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
       */
      updatedAt: string;
    }[];
    negativeStock: {
      productId: string;
      brandName: string;
      stockOnHand: number;
    }[];
  };
  /**
   * True when every unmatched list is empty.
   */
  reconciles: boolean;
  staleAfterDays: number;
}
