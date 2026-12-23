/* Generated from isanomed-contracts by scripts/generate.mjs. Do not edit; change the schema and run `npm run generate`. */
/**
 * This interface was referenced by `IsanoMedNotificationsVersion1`'s JSON-Schema
 * via the `definition` "NotificationCategory".
 */
export type NotificationCategory =
  "security" | "emergency" | "appointments" | "reminders" | "messages" | "care" | "billing" | "operations" | "support";
/**
 * This interface was referenced by `IsanoMedNotificationsVersion1`'s JSON-Schema
 * via the `definition` "NotificationChannel".
 */
export type NotificationChannel = "email" | "sms" | "push";
/**
 * This interface was referenced by `IsanoMedNotificationsVersion1`'s JSON-Schema
 * via the `definition` "DeliveryStatus".
 */
export type DeliveryStatus = "queued" | "sending" | "accepted" | "delivered" | "failed" | "skipped" | "cancelled";

/**
 * The in-app inbox, notification choices per category and channel, push devices, phone confirmation by SMS code, and delivery monitoring for admins. See README.md in this folder.
 */
export interface IsanoMedNotificationsVersion1 {
  [k: string]: unknown | undefined;
}
/**
 * This interface was referenced by `IsanoMedNotificationsVersion1`'s JSON-Schema
 * via the `definition` "InboxItem".
 */
export interface InboxItem {
  notificationId: string;
  /**
   * facility: a message from a facility the person deals with.
   */
  source: "notification" | "facility";
  category: NotificationCategory;
  title: string;
  body: string;
  /**
   * An app path to open.
   */
  link: string | null;
  urgent: boolean;
  /**
   * Set when source is facility.
   */
  facilityName: string | null;
  readAt: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
}
/**
 * This interface was referenced by `IsanoMedNotificationsVersion1`'s JSON-Schema
 * via the `definition` "Inbox".
 */
export interface Inbox {
  /**
   * Unread count across the whole inbox, not only this page.
   */
  unread: number;
  /**
   * @maxItems 100
   */
  items: InboxItem[];
}
/**
 * This interface was referenced by `IsanoMedNotificationsVersion1`'s JSON-Schema
 * via the `definition` "MarkReadResult".
 */
export interface MarkReadResult {
  notificationId: string;
  read: true;
}
/**
 * This interface was referenced by `IsanoMedNotificationsVersion1`'s JSON-Schema
 * via the `definition` "MarkAllReadResult".
 */
export interface MarkAllReadResult {
  marked: number;
}
/**
 * This interface was referenced by `IsanoMedNotificationsVersion1`'s JSON-Schema
 * via the `definition` "NotificationPreferences".
 */
export interface NotificationPreferences {
  channels: {
    email: {
      available: boolean;
      /**
       * Why the channel cannot be used, in plain language; null when available.
       */
      reason: string | null;
    };
    sms: {
      available: boolean;
      /**
       * Why the channel cannot be used, in plain language; null when available.
       */
      reason: string | null;
    };
    push: {
      available: boolean;
      /**
       * Why the channel cannot be used, in plain language; null when available.
       */
      reason: string | null;
    };
  };
  /**
   * @minItems 9
   * @maxItems 9
   */
  categories: [
    {
      category: NotificationCategory;
      label: string;
      /**
       * Always sent on every channel the person can receive; cannot be switched off.
       */
      mandatory: boolean;
      channels: {
        email: boolean;
        sms: boolean;
        push: boolean;
      };
    },
    {
      category: NotificationCategory;
      label: string;
      /**
       * Always sent on every channel the person can receive; cannot be switched off.
       */
      mandatory: boolean;
      channels: {
        email: boolean;
        sms: boolean;
        push: boolean;
      };
    },
    {
      category: NotificationCategory;
      label: string;
      /**
       * Always sent on every channel the person can receive; cannot be switched off.
       */
      mandatory: boolean;
      channels: {
        email: boolean;
        sms: boolean;
        push: boolean;
      };
    },
    {
      category: NotificationCategory;
      label: string;
      /**
       * Always sent on every channel the person can receive; cannot be switched off.
       */
      mandatory: boolean;
      channels: {
        email: boolean;
        sms: boolean;
        push: boolean;
      };
    },
    {
      category: NotificationCategory;
      label: string;
      /**
       * Always sent on every channel the person can receive; cannot be switched off.
       */
      mandatory: boolean;
      channels: {
        email: boolean;
        sms: boolean;
        push: boolean;
      };
    },
    {
      category: NotificationCategory;
      label: string;
      /**
       * Always sent on every channel the person can receive; cannot be switched off.
       */
      mandatory: boolean;
      channels: {
        email: boolean;
        sms: boolean;
        push: boolean;
      };
    },
    {
      category: NotificationCategory;
      label: string;
      /**
       * Always sent on every channel the person can receive; cannot be switched off.
       */
      mandatory: boolean;
      channels: {
        email: boolean;
        sms: boolean;
        push: boolean;
      };
    },
    {
      category: NotificationCategory;
      label: string;
      /**
       * Always sent on every channel the person can receive; cannot be switched off.
       */
      mandatory: boolean;
      channels: {
        email: boolean;
        sms: boolean;
        push: boolean;
      };
    },
    {
      category: NotificationCategory;
      label: string;
      /**
       * Always sent on every channel the person can receive; cannot be switched off.
       */
      mandatory: boolean;
      channels: {
        email: boolean;
        sms: boolean;
        push: boolean;
      };
    }
  ];
}
/**
 * This interface was referenced by `IsanoMedNotificationsVersion1`'s JSON-Schema
 * via the `definition` "NotificationPreferenceRequest".
 */
export interface NotificationPreferenceRequest {
  /**
   * A NotificationCategory; mandatory ones answer 409.
   */
  category: string;
  channel: NotificationChannel;
  enabled: boolean;
}
/**
 * Never includes the push token.
 *
 * This interface was referenced by `IsanoMedNotificationsVersion1`'s JSON-Schema
 * via the `definition` "PushDevice".
 */
export interface PushDevice {
  deviceId: string;
  platform: "ios" | "android";
  appVersion: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  lastSeenAt: string;
}
/**
 * This interface was referenced by `IsanoMedNotificationsVersion1`'s JSON-Schema
 * via the `definition` "PushDeviceRegisterRequest".
 */
export interface PushDeviceRegisterRequest {
  /**
   * An Expo push token.
   */
  token: string;
  platform: "ios" | "android";
  appVersion?: string;
}
/**
 * This interface was referenced by `IsanoMedNotificationsVersion1`'s JSON-Schema
 * via the `definition` "PushDeviceRegistered".
 */
export interface PushDeviceRegistered {
  registered: true;
  /**
   * false while push sending is not configured on the server.
   */
  pushAvailable: boolean;
}
/**
 * This interface was referenced by `IsanoMedNotificationsVersion1`'s JSON-Schema
 * via the `definition` "PushDeviceRemoveRequest".
 */
export interface PushDeviceRemoveRequest {
  token: string;
}
/**
 * This interface was referenced by `IsanoMedNotificationsVersion1`'s JSON-Schema
 * via the `definition` "PushDeviceRemoved".
 */
export interface PushDeviceRemoved {
  removed: true;
}
/**
 * This interface was referenced by `IsanoMedNotificationsVersion1`'s JSON-Schema
 * via the `definition` "PhoneVerificationStarted".
 */
export interface PhoneVerificationStarted {
  /**
   * A phone number or email with most characters replaced by •. Never the full value.
   */
  sentTo: string;
  expiresInMinutes: number;
}
/**
 * This interface was referenced by `IsanoMedNotificationsVersion1`'s JSON-Schema
 * via the `definition` "PhoneVerificationConfirmRequest".
 */
export interface PhoneVerificationConfirmRequest {
  /**
   * The 6-digit code; surrounding spaces are ignored.
   */
  code: string;
}
/**
 * This interface was referenced by `IsanoMedNotificationsVersion1`'s JSON-Schema
 * via the `definition` "PhoneVerificationConfirmed".
 */
export interface PhoneVerificationConfirmed {
  phoneVerified: true;
}
/**
 * One message on one channel, for operators. No message content.
 *
 * This interface was referenced by `IsanoMedNotificationsVersion1`'s JSON-Schema
 * via the `definition` "Delivery".
 */
export interface Delivery {
  deliveryId: string;
  notificationId: string | null;
  userId: string | null;
  recipientName: string | null;
  channel: NotificationChannel;
  template: string;
  category: NotificationCategory;
  urgent: boolean;
  source: "queue" | "direct";
  /**
   * Masked; never the full address.
   */
  destination: string | null;
  status: DeliveryStatus;
  detail: string | null;
  attempts: number;
  provider: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  acceptedAt: string | null;
  deliveredAt: string | null;
  failedAt: string | null;
  /**
   * Only while queued.
   */
  nextAttemptAt: string | null;
  escalatedAt: string | null;
  resolvedAt: string | null;
  resolution: "retried" | "acknowledged" | null;
  resolutionNote: string | null;
  canRetry: boolean;
}
/**
 * This interface was referenced by `IsanoMedNotificationsVersion1`'s JSON-Schema
 * via the `definition` "DeliverySummary".
 */
export interface DeliverySummary {
  /**
   * Counts per channel, then per status.
   */
  last24Hours: {
    [k: string]:
      | {
          [k: string]: number | undefined;
        }
      | undefined;
  };
  unresolvedFailures: number;
  unresolvedUrgentFailures: number;
  queued: number;
  providers: {
    email: boolean;
    sms: string;
    push: string;
  };
  worker: {
    intervalSeconds: number;
  };
}
/**
 * This interface was referenced by `IsanoMedNotificationsVersion1`'s JSON-Schema
 * via the `definition` "DeliveryRetryRequest".
 */
export interface DeliveryRetryRequest {
  note?: string;
}
/**
 * This interface was referenced by `IsanoMedNotificationsVersion1`'s JSON-Schema
 * via the `definition` "DeliveryAcknowledgeRequest".
 */
export interface DeliveryAcknowledgeRequest {
  /**
   * What was done instead, e.g. the patient was phoned.
   */
  note: string;
}
