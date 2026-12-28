/* Generated from isanomed-contracts by scripts/generate.mjs. Do not edit; change the schema and run `npm run generate`. */
/**
 * Chosen by the patient when booking (BOOK-1). mutuelle: Mutuelle de Santé (CBHI); a transfer from the health centre is reminded but never blocks the booking.
 *
 * This interface was referenced by `IsanoMedBookingBillingAndFeatureCatalogueVersion1`'s JSON-Schema
 * via the `definition` "PayerType".
 */
export type PayerType = "private" | "insured" | "mutuelle";
/**
 * This interface was referenced by `IsanoMedBookingBillingAndFeatureCatalogueVersion1`'s JSON-Schema
 * via the `definition` "PaymentWay".
 */
export type PaymentWay = "mtn_momo" | "airtel_money" | "card" | "bank_transfer";
/**
 * This interface was referenced by `IsanoMedBookingBillingAndFeatureCatalogueVersion1`'s JSON-Schema
 * via the `definition` "BookingFeeStatus".
 */
export type BookingFeeStatus =
  | "not_required"
  | "awaiting_payment"
  | "paid"
  | "waived"
  | "released"
  | "cancelled"
  | "refund_or_new_date"
  | "refund_requested"
  | "credited"
  | "kept";
/**
 * free: no price. first_free: the patient's first use of a paid feature. exempt: the patient's insurer is exempted. paid: charged. draft_free: the price is a DRAFT not yet approved and this server does not charge drafts.
 *
 * This interface was referenced by `IsanoMedBookingBillingAndFeatureCatalogueVersion1`'s JSON-Schema
 * via the `definition` "ChargeBasis".
 */
export type ChargeBasis = "free" | "first_free" | "exempt" | "paid" | "draft_free";

/**
 * Who pays for a booking (private, insured, mutuelle), the booking service fee that goes to IsanoMed, the clinic invoice the doctor sends after the consultation, the clinic's payment accounts, and the admin feature catalogue (on/off, free or a price in RWF). IsanoMed never accepts card numbers, expiry dates, security codes, PINs or bank logins: card details are typed only on Pesapal's page and mobile money is approved on the payer's own phone. See README.md in this folder.
 */
export interface IsanoMedBookingBillingAndFeatureCatalogueVersion1 {
  [k: string]: unknown | undefined;
}
/**
 * What one feature costs this user now.
 *
 * This interface was referenced by `IsanoMedBookingBillingAndFeatureCatalogueVersion1`'s JSON-Schema
 * via the `definition` "FeatureQuote".
 */
export interface FeatureQuote {
  feature: string;
  name?: string;
  enabled: boolean;
  chargeMode: "free" | "paid";
  listPriceRwf: number;
  amountRwf: number;
  basis: ChargeBasis;
  priceStatus?: "draft" | "approved";
  firstUseFree?: boolean;
  chargePoint?: "on_use" | "after_confirmation";
  paymentDeadlineHours?: number | null;
  receivedBy: "IsanoMed";
}
/**
 * GET /api/v1/features: one patient-facing feature as the apps see it. Hide the feature when enabled is false; show the price from price.amountRwf.
 *
 * This interface was referenced by `IsanoMedBookingBillingAndFeatureCatalogueVersion1`'s JSON-Schema
 * via the `definition` "FeatureCatalogueItem".
 */
export interface FeatureCatalogueItem {
  key: string;
  name: string;
  description?: string;
  category: string;
  apps: ("mobile" | "patient_web" | "api")[];
  enabled: boolean;
  /**
   * Safety features (emergency help, results, data export, online payments) can never be switched off.
   */
  locked: boolean;
  price: FeatureQuote;
}
/**
 * PUT /api/v1/admin/feature-catalogue/:key. Needs the admin's password again (step-up) and a reason; every change is versioned and audited.
 *
 * This interface was referenced by `IsanoMedBookingBillingAndFeatureCatalogueVersion1`'s JSON-Schema
 * via the `definition` "FeatureSwitchRequest".
 */
export interface FeatureSwitchRequest {
  enabled?: boolean;
  audience?: string[] | null;
  availableFrom?: string | null;
  availableUntil?: string | null;
  reason: string;
  password?: string;
  expectedVersion?: number;
}
/**
 * POST /api/v1/admin/feature-catalogue/:key/prices. A new price from a date; earlier prices stay in the history. Without approved the amount is DRAFT.
 *
 * This interface was referenced by `IsanoMedBookingBillingAndFeatureCatalogueVersion1`'s JSON-Schema
 * via the `definition` "FeaturePriceRequest".
 */
export interface FeaturePriceRequest {
  chargeMode: "free" | "paid";
  amountRwf?: number;
  firstUseFree?: boolean;
  exemptInsurerIds?: string[];
  paymentDeadlineHours?: number | null;
  effectiveFrom?: string;
  effectiveUntil?: string | null;
  approved?: boolean;
  reason: string;
  password?: string;
  expectedVersion?: number;
}
/**
 * GET /api/v1/billing/booking-quote: shown before the patient sends the booking (PAY-16, PAY-21).
 *
 * This interface was referenced by `IsanoMedBookingBillingAndFeatureCatalogueVersion1`'s JSON-Schema
 * via the `definition` "BookingQuote".
 */
export interface BookingQuote {
  payerType: PayerType;
  insurerId?: string | null;
  bookingFee: {
    feature?: string;
    enabled?: boolean;
    listPriceRwf?: number;
    amountRwf: number;
    amountAfterCreditRwf?: number;
    basis?: ChargeBasis;
    priceStatus?: string;
    receivedBy: "IsanoMed";
    when: "after_the_doctor_confirms";
    paymentDeadlineHours?: number | null;
    optional: boolean;
    wording: string;
  };
  consultationFee: {
    amountRwf?: number | null;
    receivedBy: string;
    when: "at_the_visit";
    wording: string;
  };
  creditRwf: number;
  transfer: {
    required?: boolean;
    blocksBooking?: false;
    reminder?: string;
    mutuelleMayNotPay?: boolean;
    warning?: string | null;
  } | null;
  operatorCharges: string;
}
/**
 * The billing field on every appointment (patient list, doctor schedule) and GET /api/v1/billing/appointments/:id. bookingFinal is false while the booking service fee is awaited.
 *
 * This interface was referenced by `IsanoMedBookingBillingAndFeatureCatalogueVersion1`'s JSON-Schema
 * via the `definition` "AppointmentBilling".
 */
export interface AppointmentBilling {
  appointmentId?: string;
  payerType: PayerType | null;
  insurer?: {} | null;
  memberNumber?: string | null;
  transfer?: {
    status?: "not_requested" | "requested" | "received";
  } | null;
  bookingFee: {
    status: BookingFeeStatus;
    invoiceId?: string | null;
    invoiceNumber?: string | null;
    amountRwf?: number | null;
    creditAppliedRwf?: number | null;
    deadline?: string | null;
    receivedBy: "IsanoMed";
  };
  bookingFinal: boolean;
  freeDateChangesLeft?: number;
  clinicInvoice?: {
    invoiceId?: string;
    invoiceNumber?: string;
    status?: string;
    amountRwf?: number;
    paymentWay?: PaymentWay;
    payerKind?: "patient" | "other";
  } | null;
}
/**
 * PUT /api/v1/billing/appointments/:id/payment (the doctor's payment panel, PAY-1..9). Creates one clinic invoice for the consultation and sends one message with the pay link to the payer. A payer other than the patient needs payerName, payerPhone and payerAgreedByPatient true. When the patient pays from the telephone registered on their account, send payerPhoneSource "registered" and no payerPhone: the doctor never sees or types the full number (GET returns it masked). Otherwise send payerPhone. No other field is accepted: a card number, expiry, security code, PIN or bank login is refused (400).
 *
 * This interface was referenced by `IsanoMedBookingBillingAndFeatureCatalogueVersion1`'s JSON-Schema
 * via the `definition` "PaymentWayRequest".
 */
export interface PaymentWayRequest {
  payerKind: "patient" | "other";
  payerName?: string;
  payerPhone?: string;
  /**
   * registered = the patient's telephone on file (payerKind patient only, no payerPhone); entered (default) = payerPhone as typed.
   */
  payerPhoneSource?: "registered" | "entered";
  payerAgreedByPatient?: boolean;
  paymentWay: PaymentWay;
}
/**
 * PUT /api/v1/billing/appointments/:id/transfer (mutuelle patients, BOOK-4).
 *
 * This interface was referenced by `IsanoMedBookingBillingAndFeatureCatalogueVersion1`'s JSON-Schema
 * via the `definition` "TransferUpdateRequest".
 */
export interface TransferUpdateRequest {
  status: "not_requested" | "requested" | "received";
  issuingFacility?: string;
  receivedOn?: string;
}
/**
 * POST /api/v1/billing/appointments/:id/booking-fee/choice after the doctor or clinic cancelled a paid booking (PAY-18).
 *
 * This interface was referenced by `IsanoMedBookingBillingAndFeatureCatalogueVersion1`'s JSON-Schema
 * via the `definition` "BookingFeeChoiceRequest".
 */
export interface BookingFeeChoiceRequest {
  choice: "refund" | "new_date";
}
/**
 * PUT /api/v1/billing/facilities/:facilityId/payment-accounts. The clinic's Pesapal merchant account and bank account for transfers. merchantStatus is set by platform admins only. Never bank logins or passwords.
 *
 * This interface was referenced by `IsanoMedBookingBillingAndFeatureCatalogueVersion1`'s JSON-Schema
 * via the `definition` "PaymentAccountsRequest".
 */
export interface PaymentAccountsRequest {
  merchantAccountRef?: string | null;
  bankName?: string | null;
  bankAccountName?: string | null;
  bankAccountNumber?: string | null;
  bankBranch?: string | null;
  rssbAgreement?: boolean | null;
  merchantStatus?: "pending" | "verified" | "rejected";
}
/**
 * POST /api/v1/billing/facilities/:facilityId/invoices/:invoiceId/mark-paid (PAY-8).
 *
 * This interface was referenced by `IsanoMedBookingBillingAndFeatureCatalogueVersion1`'s JSON-Schema
 * via the `definition` "MarkBankTransferPaidRequest".
 */
export interface MarkBankTransferPaidRequest {
  bankReference: string;
  paidOn?: string;
}
