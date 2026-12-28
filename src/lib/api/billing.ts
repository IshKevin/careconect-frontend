import api from './api';
import type {
  AppointmentBilling,
  BookingQuote,
  FeatureCatalogueItem,
  PayerType,
} from '@/contracts/generated/billing/billing.v1';
import type { PaymentOptions } from '@/contracts/generated/payments/payments.v1';

// BOOK-1..5, PAY-1..21 and the feature catalogue (physician demo), as the patient web uses them.
// Every answer is { success, data }. Card numbers, expiry dates, security codes, PINs and bank logins are
// never asked for here: card details are typed on Pesapal's page and mobile money is approved on the phone.

type Envelope<T> = { success: boolean; data: T };
const data = <T>(p: Promise<{ data: Envelope<T> }>) => p.then((r) => r.data.data);

export type { AppointmentBilling, BookingQuote, FeatureCatalogueItem, PayerType };

/** The patient's answer to "Who pays?" at booking (BOOK-1). */
export interface PayerChoice {
  payerType: PayerType | '';
  insurerId: string;
  memberNumber: string;
}

/** What /appointments/book needs besides the visit itself; null while the answer is incomplete. */
export const payerFields = (p: PayerChoice): { payerType: PayerType; insurerId?: string; memberNumber?: string } | null => {
  if (!p.payerType) return null;
  if (p.payerType === 'insured') {
    if (!p.insurerId || !p.memberNumber.trim()) return null;
    return { payerType: 'insured', insurerId: p.insurerId, memberNumber: p.memberNumber.trim() };
  }
  return { payerType: p.payerType };
};

export const bookingQuote = (query: { doctorId: string; serviceId?: string; payerType: PayerType; insurerId?: string; memberNumber?: string }) =>
  data(api.get<Envelope<BookingQuote>>('/billing/booking-quote', { params: query }));

export interface BookingCredit { creditId: string; amountRwf: number; reason: string; createdAt: string; usedOn: string | null }
export const bookingCredits = () => data(api.get<Envelope<BookingCredit[]>>('/billing/credits'));

export const appointmentBilling = (appointmentId: string) =>
  data(api.get<Envelope<AppointmentBilling & { wording?: Record<string, string> }>>(`/billing/appointments/${appointmentId}`));

/** PAY-18: after the doctor cancels, the patient chooses a refund of the booking fee or a new date. */
export const chooseRefundOrNewDate = (appointmentId: string, choice: 'refund' | 'new_date') =>
  data(api.post<Envelope<{ status: string; creditRwf: number }>>(`/billing/appointments/${appointmentId}/booking-fee/choice`, { choice }));

export type TransferStatus = 'not_requested' | 'requested' | 'received';
export interface Transfer { status: TransferStatus; issuingFacility?: string | null; receivedOn?: string | null; hasNote?: boolean }
export const getTransfer = (appointmentId: string) => data(api.get<Envelope<Transfer>>(`/billing/appointments/${appointmentId}/transfer`));
export const updateTransfer = (appointmentId: string, body: { status: TransferStatus; issuingFacility?: string; receivedOn?: string }) =>
  data(api.put<Envelope<Transfer>>(`/billing/appointments/${appointmentId}/transfer`, body));
/** BOOK-5: the transfer note (photo or PDF); the transfer then counts as received. */
export const uploadTransferNote = (appointmentId: string, file: File, issuingFacility?: string) => {
  const form = new FormData();
  form.append('file', file);
  if (issuingFacility?.trim()) form.append('issuingFacility', issuingFacility.trim());
  return data(api.post<Envelope<Transfer>>(`/billing/appointments/${appointmentId}/transfer/note`, form, { headers: { 'Content-Type': 'multipart/form-data' } }));
};

// ---- feature catalogue ----
export const featureCatalogue = () => data(api.get<Envelope<FeatureCatalogueItem[]>>('/features'));
export interface FeaturePurchase { invoiceId: string; invoiceNumber: string; amountRwf: number; feature: string; receivedBy: string; status: string; reused: boolean }
/** 402 PAYMENT_REQUIRED: buy one use of a paid feature; pay the invoice, then try the action again. */
export const purchaseFeature = (key: string) => data(api.post<Envelope<FeaturePurchase>>(`/features/${key}/purchase`, {}));

// ---- payment options (which ways to pay are open on this server) ----
export const paymentOptions = () => data(api.get<Envelope<PaymentOptions>>('/payments/options'));
