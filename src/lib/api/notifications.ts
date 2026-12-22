import api from './api';
import type {
  Delivery,
  DeliveryFilters,
  DeliverySummary,
  Inbox,
  NotificationChannel,
  NotificationPreferences,
  PhoneVerificationStart,
} from '../../types/notifications';

// Section 14: notifications. Every call returns { success, data }.

type Envelope<T> = { success: boolean; data: T };
type Params = Record<string, string | number | boolean | undefined>;
const clean = (params?: Params) =>
  params ? Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== '' && v !== false)) : undefined;
const get = async <T>(url: string, params?: Params) => (await api.get<Envelope<T>>(url, { params: clean(params) })).data.data;
const post = async <T>(url: string, body?: unknown) => (await api.post<Envelope<T>>(url, body ?? {})).data.data;
const put = async <T>(url: string, body: unknown) => (await api.put<Envelope<T>>(url, body)).data.data;

// ---- inbox ----
export const listInbox = (params: { unread?: boolean; limit?: number } = {}) => get<Inbox>('/notifications', params);
export const markRead = (notificationId: string) => post<{ notificationId: string; read: boolean }>(`/notifications/${notificationId}/read`);
export const markAllRead = () => post<{ marked: number }>('/notifications/read-all');

// ---- preferences ----
export const getPreferences = () => get<NotificationPreferences>('/notifications/preferences');
export const setPreference = (body: { category: string; channel: NotificationChannel; enabled: boolean }) =>
  put<NotificationPreferences>('/notifications/preferences', body);

// ---- phone confirmation ----
export const startPhoneVerification = () => post<PhoneVerificationStart>('/users/me/phone-verification');
export const confirmPhone = (code: string) => post<{ phoneVerified: boolean }>('/users/me/phone-verification/confirm', { code });

// ---- delivery monitoring (admins) ----
export const deliverySummary = () => get<DeliverySummary>('/admin/notifications/summary');
export const listDeliveries = (filters: DeliveryFilters = {}) =>
  get<Delivery[]>('/admin/notifications/deliveries', { ...filters });
export const retryDelivery = (deliveryId: string, note?: string) =>
  post<Delivery>(`/admin/notifications/deliveries/${deliveryId}/retry`, note ? { note } : {});
export const acknowledgeDelivery = (deliveryId: string, note: string) =>
  post<Delivery>(`/admin/notifications/deliveries/${deliveryId}/acknowledge`, { note });
