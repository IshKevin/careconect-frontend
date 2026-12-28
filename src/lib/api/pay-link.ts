import api from './api';
import type { MobileMoneyOperator, PaymentOptions, PaymentStatusResult } from '@/contracts/generated/payments/payments.v1';

// The pay page opened from a message (PAY-7): no sign-in, the link is the only credential.

export interface PayLinkView {
  invoiceNumber: string;
  kind: 'booking_service_fee' | 'consultation' | 'isanomed_service';
  receivedBy: string;
  patientName: string;
  visitDate: string | null;
  amount: { amount: number; currency: string };
  status: string;
  dueAt: string | null;
  paymentWay: string | null;
  bankTransfer: { bankName: string | null; accountName: string | null; accountNumber: string | null; branch: string | null; reference: string } | null;
  options: { checkout: boolean; demo: boolean; mobileMoney: PaymentOptions['mobileMoney'] | { operator: string; available: boolean }[] };
  notes: string[];
}

const base = (token: string) => `/pay/${encodeURIComponent(token)}`;

export const payLink = async (token: string): Promise<PayLinkView> => (await api.get(base(token))).data.data;
export const payLinkCheckout = async (token: string): Promise<{ redirectUrl: string; referenceId: string }> =>
  (await api.post(`${base(token)}/checkout`)).data.data;
export const payLinkMobileMoney = async (token: string, operator: MobileMoneyOperator, phoneNumber: string): Promise<{ referenceId: string; status: string }> =>
  (await api.post(`${base(token)}/mobile-money`, { operator, phoneNumber })).data.data;
export const payLinkDemo = async (token: string): Promise<PaymentStatusResult> => (await api.post(`${base(token)}/demo`)).data.data;
export const payLinkStatusPath = (token: string, referenceId: string) => `${base(token)}/status/${encodeURIComponent(referenceId)}`;
export const payLinkStatus = async (token: string, referenceId: string): Promise<PaymentStatusResult> =>
  (await api.get(payLinkStatusPath(token, referenceId))).data.data;
