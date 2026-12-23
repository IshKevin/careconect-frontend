import api from './api';
import type {
  AdminPaymentListItem,
  InvoiceCostSplit,
  InvoiceCostSplitRequest,
  PaymentProvider,
  PaymentStatus,
} from '@/contracts/generated/payments/payments.v1';

// Payments contract: payment attempts by provider (admin) and the insurer / patient split of a bill
// (facility staff). Each reply is wrapped in { success, data }.

type Envelope<T> = { success: boolean; data: T };

export const PROVIDER_NAMES: Record<PaymentProvider, string> = {
  pesapal: 'Pesapal (card)',
  demo: 'Demo',
  mtn_momo: 'MTN MoMo',
  airtel_money: 'Airtel Money',
};

export const listPayments = async (filters: { provider?: PaymentProvider; status?: PaymentStatus } = {}) =>
  (await api.get<Envelope<AdminPaymentListItem[]>>('/admin/payments', { params: filters })).data.data;

/** The split as it stands; with coverageId, a preview using that coverage (and its insurer's draft rule, if any). */
export const getCostSplit = async (invoiceId: string, coverageId?: string) =>
  (await api.get<Envelope<InvoiceCostSplit>>(`/claims/invoices/${invoiceId}/cost-split`, { params: coverageId ? { coverageId } : undefined })).data.data;

export const setCostSplit = async (invoiceId: string, body: InvoiceCostSplitRequest) =>
  (await api.put<Envelope<InvoiceCostSplit>>(`/claims/invoices/${invoiceId}/cost-split`, body)).data.data;
