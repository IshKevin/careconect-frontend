// Section 14: the notification layer (inbox, preferences, phone confirmation, delivery monitoring).

export type NotificationChannel = 'email' | 'sms' | 'push';
export type NotificationCategory =
  | 'security'
  | 'emergency'
  | 'appointments'
  | 'reminders'
  | 'messages'
  | 'care'
  | 'billing'
  | 'operations'
  | 'support';

export const NOTIFICATION_CHANNELS: NotificationChannel[] = ['email', 'sms', 'push'];

export interface InboxItem {
  notificationId: string;
  /** 'facility': a notice from a facility the person works at. */
  source: 'notification' | 'facility';
  category: string;
  title: string;
  body: string;
  link: string | null;
  urgent: boolean;
  facilityName: string | null;
  readAt: string | null;
  createdAt: string | null;
}

export interface Inbox {
  unread: number;
  items: InboxItem[];
}

export interface ChannelAvailability {
  available: boolean;
  reason: string | null;
}

export interface CategoryPreference {
  category: NotificationCategory | string;
  label: string;
  mandatory: boolean;
  channels: Record<NotificationChannel, boolean>;
}

export interface NotificationPreferences {
  channels: Record<NotificationChannel, ChannelAvailability>;
  categories: CategoryPreference[];
}

export interface PhoneVerificationStart {
  sentTo: string;
  expiresInMinutes: number;
}

export type DeliveryStatus = 'queued' | 'sending' | 'accepted' | 'delivered' | 'failed' | 'skipped' | 'cancelled';
export const DELIVERY_STATUSES: DeliveryStatus[] = ['queued', 'sending', 'accepted', 'delivered', 'failed', 'skipped', 'cancelled'];

export interface Delivery {
  deliveryId: string;
  notificationId: string | null;
  userId: string | null;
  recipientName: string | null;
  channel: NotificationChannel | string;
  template: string;
  category: string;
  urgent: boolean;
  source: string;
  /** Already masked by the server. */
  destination: string | null;
  status: DeliveryStatus | string;
  detail: string | null;
  attempts: number;
  provider: string | null;
  createdAt: string | null;
  acceptedAt: string | null;
  deliveredAt: string | null;
  failedAt: string | null;
  nextAttemptAt: string | null;
  escalatedAt: string | null;
  resolvedAt: string | null;
  resolution: string | null;
  resolutionNote: string | null;
  canRetry: boolean;
}

export interface DeliveryFilters {
  status?: DeliveryStatus;
  channel?: NotificationChannel;
  urgent?: boolean;
  unresolved?: boolean;
  limit?: number;
}

export interface DeliverySummary {
  /** channel → status → count, for the last 24 hours. */
  last24Hours: Partial<Record<string, Partial<Record<string, number>>>>;
  unresolvedFailures: number;
  unresolvedUrgentFailures: number;
  queued: number;
  providers: { email: boolean; sms: string; push: string };
  worker: { intervalSeconds: number };
}
