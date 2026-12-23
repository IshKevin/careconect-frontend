/* Generated from isanomed-contracts by scripts/generate.mjs. Do not edit; change the schema and run `npm run generate`. */
/**
 * This interface was referenced by `IsanoMedPaymentsVersion1`'s JSON-Schema
 * via the `definition` "PaymentProvider".
 */
export type PaymentProvider = "pesapal" | "demo" | "mtn_momo" | "airtel_money";
/**
 * pending until the provider confirms. completed is set only after the server asked the provider itself; a callback alone never completes a payment.
 *
 * This interface was referenced by `IsanoMedPaymentsVersion1`'s JSON-Schema
 * via the `definition` "PaymentStatus".
 */
export type PaymentStatus = "pending" | "completed" | "failed" | "reversed" | "invalid";
/**
 * mtn_momo: MTN Mobile Money (numbers 078, 079). airtel_money: Airtel Money (numbers 072, 073).
 *
 * This interface was referenced by `IsanoMedPaymentsVersion1`'s JSON-Schema
 * via the `definition` "MobileMoneyOperator".
 */
export type MobileMoneyOperator = "mtn_momo" | "airtel_money";
/**
 * A Rwandan mobile number in international form, +2507 then 8 digits.
 *
 * This interface was referenced by `IsanoMedPaymentsVersion1`'s JSON-Schema
 * via the `definition` "RwandaMobileNumber".
 */
export type RwandaMobileNumber = string;

/**
 * Paying an invoice: card and other methods through Pesapal checkout, MTN MoMo and Airtel Money requests to the payer's phone, demo payments, the status of an attempt, the admin payment list, and how a bill is split between an insurer (for example Mutuelle de Santé) and the patient. See README.md in this folder.
 */
export interface IsanoMedPaymentsVersion1 {
  [k: string]: unknown | undefined;
}
/**
 * Which ways to pay work right now. A method whose provider is not configured is listed with available false; the app hides or greys it out.
 *
 * This interface was referenced by `IsanoMedPaymentsVersion1`'s JSON-Schema
 * via the `definition` "PaymentOptions".
 */
export interface PaymentOptions {
  currency: "RWF";
  /**
   * Pesapal checkout (card and other methods) is configured.
   */
  checkout: boolean;
  /**
   * Demo payments are switched on for this deployment. Never true in production.
   */
  demo: boolean;
  mobileMoney: {
    operator: MobileMoneyOperator;
    available: boolean;
  }[];
}
/**
 * This interface was referenced by `IsanoMedPaymentsVersion1`'s JSON-Schema
 * via the `definition` "InitiatePaymentRequest".
 */
export interface InitiatePaymentRequest {
  invoiceId: string;
}
/**
 * Pesapal checkout: send the browser to redirectUrl.
 *
 * This interface was referenced by `IsanoMedPaymentsVersion1`'s JSON-Schema
 * via the `definition` "CheckoutStarted".
 */
export interface CheckoutStarted {
  referenceId: string;
  redirectUrl: string;
  status: "pending";
}
/**
 * Ask the operator to send a payment request to this number. The amount always comes from the invoice. The number may be written 07XXXXXXXX, 7XXXXXXXX or +2507XXXXXXXX; it must belong to the chosen operator.
 *
 * This interface was referenced by `IsanoMedPaymentsVersion1`'s JSON-Schema
 * via the `definition` "MobileMoneyPaymentRequest".
 */
export interface MobileMoneyPaymentRequest {
  invoiceId: string;
  operator: MobileMoneyOperator;
  phoneNumber: string;
}
/**
 * The request was sent. The payer approves it on their phone (MoMo or Airtel Money PIN); poll the status until it is no longer pending.
 *
 * This interface was referenced by `IsanoMedPaymentsVersion1`'s JSON-Schema
 * via the `definition` "MobileMoneyPaymentStarted".
 */
export interface MobileMoneyPaymentStarted {
  referenceId: string;
  provider: MobileMoneyOperator;
  status: "pending";
  /**
   * A phone number or email with most characters replaced by •. Never the full value.
   */
  payerPhone: string;
  amount: Money;
}
export interface Money {
  /**
   * A money amount as a decimal string, never a float, e.g. '15000.00'.
   */
  amount: string;
  currency: "RWF";
}
/**
 * This interface was referenced by `IsanoMedPaymentsVersion1`'s JSON-Schema
 * via the `definition` "PaymentStatusResult".
 */
export interface PaymentStatusResult {
  referenceId: string;
  status: PaymentStatus;
  invoiceId: string;
  /**
   * A money amount as a decimal string, never a float, e.g. '15000.00'.
   */
  amount: string;
  currency: "RWF";
  paymentMethod: string | null;
  provider?: PaymentProvider;
  paidAt?: string | null;
  /**
   * A short reason code when the payment did not go through: declined, expired, insufficient_funds, not_allowed, provider_error, amount_mismatch, or other.
   */
  failureReason?:
    | "declined"
    | "expired"
    | "insufficient_funds"
    | "not_allowed"
    | "provider_error"
    | "amount_mismatch"
    | "other"
    | null;
}
/**
 * One payment attempt, for platform admins. The payer's number is masked.
 *
 * This interface was referenced by `IsanoMedPaymentsVersion1`'s JSON-Schema
 * via the `definition` "AdminPaymentListItem".
 */
export interface AdminPaymentListItem {
  transactionId: string;
  referenceId: string;
  invoiceId: string;
  invoiceNumber: string;
  provider: PaymentProvider;
  status: PaymentStatus;
  amount: Money;
  payerPhone: string | null;
  /**
   * Pesapal confirmation code, MoMo financialTransactionId or Airtel Money id.
   */
  providerReference: string | null;
  failureReason: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  completedAt: string | null;
}
/**
 * How an insurer's share would be worked out. Every rule is a DRAFT until the owners confirm it: the server only suggests amounts from it and staff always confirm them.
 *
 * This interface was referenced by `IsanoMedPaymentsVersion1`'s JSON-Schema
 * via the `definition` "CoPaymentRule".
 */
export interface CoPaymentRule {
  /**
   * patient_percent: the patient pays this percentage of the bill. patient_fixed: the patient pays this amount (at most the bill).
   */
  kind: "patient_percent" | "patient_fixed";
  value: number;
  status: "draft";
  note?: string | null;
}
/**
 * A bill's total, split between the insurer and the patient. With no split, the patient owes the whole total. amountDue is what the patient pays through IsanoMed.
 *
 * This interface was referenced by `IsanoMedPaymentsVersion1`'s JSON-Schema
 * via the `definition` "InvoiceCostSplit".
 */
export interface InvoiceCostSplit {
  invoiceId: string;
  invoiceNumber: string;
  /**
   * A money amount as a decimal string, never a float, e.g. '15000.00'.
   */
  total: string;
  insurerShare: string | null;
  patientShare: string | null;
  /**
   * A money amount as a decimal string, never a float, e.g. '15000.00'.
   */
  amountDue: string;
  coverage: {
    coverageId: string;
    insurerName: string | null;
    /**
     * cbhi: Mutuelle de Santé (community-based health insurance).
     */
    scheme: "cbhi" | null;
    memberNumber: string;
    status: string;
  } | null;
  /**
   * Shares worked out from the insurer's DRAFT co-payment rule, when one is set. null when none is configured: staff enter the amounts.
   */
  suggestion: {
    rule: CoPaymentRule;
    /**
     * A money amount as a decimal string, never a float, e.g. '15000.00'.
     */
    insurerShare: string;
    /**
     * A money amount as a decimal string, never a float, e.g. '15000.00'.
     */
    patientShare: string;
  } | null;
  setAt: string | null;
  /**
   * false once a payment was started or the invoice is settled.
   */
  editable: boolean;
}
/**
 * Staff record the split after confirming the coverage. The two shares must add up to the invoice total. Send coverageId null with both shares null to remove the split.
 *
 * This interface was referenced by `IsanoMedPaymentsVersion1`'s JSON-Schema
 * via the `definition` "InvoiceCostSplitRequest".
 */
export interface InvoiceCostSplitRequest {
  coverageId: string | null;
  insurerShare: number | null;
  patientShare: number | null;
  note?: string;
}
