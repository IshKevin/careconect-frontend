/* Generated from isanomed-contracts by scripts/generate.mjs. Do not edit; change the schema and run `npm run generate`. */
/**
 * Which app the action came from (Origin/Referer and User-Agent at the time). 'unknown' for older rows and plain API calls.
 *
 * This interface was referenced by `IsanoMedOwnerOversightVersion1`'s JSON-Schema
 * via the `definition` "OversightApp".
 */
export type OversightApp =
  | "patient_web"
  | "mobile"
  | "clinical_portal"
  | "facility_portal"
  | "admin_portal"
  | "data_portal"
  | "ussd"
  | "system"
  | "unknown";
/**
 * Action category, derived from the route (first matching rule in careconect-bn src/services/oversight/classify.ts).
 *
 * This interface was referenced by `IsanoMedOwnerOversightVersion1`'s JSON-Schema
 * via the `definition` "OversightCategory".
 */
export type OversightCategory =
  | "sign_in"
  | "features_prices"
  | "licences"
  | "accounts"
  | "billing"
  | "emergencies"
  | "prescriptions"
  | "lab"
  | "referrals"
  | "screening"
  | "ai"
  | "consents_guardians"
  | "exports"
  | "files"
  | "consultations"
  | "appointments"
  | "record_access"
  | "admin"
  | "system"
  | "other";
/**
 * denied = refused (403); failed = other errors; in_progress = the response has not finished.
 *
 * This interface was referenced by `IsanoMedOwnerOversightVersion1`'s JSON-Schema
 * via the `definition` "OversightOutcome".
 */
export type OversightOutcome = "success" | "failed" | "denied" | "in_progress";
/**
 * This interface was referenced by `IsanoMedOwnerOversightVersion1`'s JSON-Schema
 * via the `definition` "OversightAlertKind".
 */
export type OversightAlertKind =
  | "price_change"
  | "feature_change"
  | "licence_decision"
  | "role_change"
  | "data_export"
  | "refund"
  | "billing_flag"
  | "repeated_refusals"
  | "failed_job"
  | "sos_volume";
/**
 * This interface was referenced by `IsanoMedOwnerOversightVersion1`'s JSON-Schema
 * via the `definition` "OversightSeverity".
 */
export type OversightSeverity = "info" | "warning" | "critical";

/**
 * What the system owner (platform admin) sees in the data portal: every action on IsanoMed, as actions only (no health content), alerts for sensitive actions, and activity per person and per facility. Watch-only: every endpoint is GET. See README.md in this folder.
 */
export interface IsanoMedOwnerOversightVersion1 {
  [k: string]: unknown | undefined;
}
/**
 * Query string of GET /admin/oversight/feed and /feed.csv. Invalid values are refused (400).
 *
 * This interface was referenced by `IsanoMedOwnerOversightVersion1`'s JSON-Schema
 * via the `definition` "OversightFeedQuery".
 */
export interface OversightFeedQuery {
  app?: OversightApp;
  actorId?: string;
  category?: OversightCategory;
  facilityId?: string;
  outcome?: OversightOutcome;
  role?: string;
  /**
   * From 00:00 Kigali time on this day.
   */
  from?: string;
  /**
   * Up to the end of this day, Kigali time.
   */
  to?: string;
  /**
   * nextCursor of the previous page (older entries).
   */
  cursor?: string;
  /**
   * A cursor built from the newest entry shown: only newer entries (live refresh).
   */
  since?: string;
  limit?: number;
}
/**
 * One action as the system owner sees it. ACTIONS ONLY: built from an allowlist, never symptoms, diagnoses, notes, readings, message or Isano conversation text.
 *
 * This interface was referenced by `IsanoMedOwnerOversightVersion1`'s JSON-Schema
 * via the `definition` "OversightFeedEntry".
 */
export interface OversightFeedEntry {
  id: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  at: string;
  app: OversightApp;
  category: OversightCategory;
  /**
   * signed, viewed, changed, refused, ... (a key the portal translates).
   */
  verb: string;
  /**
   * The kind of record, in English, from the route pattern. Never a value from the record.
   */
  object: string | null;
  /**
   * English sentence from verb and object, e.g. 'Signed consultation'.
   */
  summary: string;
  /**
   * The raw audit action: '<METHOD> <route pattern>' or a dotted event (access.denied, job.failed).
   */
  action: string;
  actor: {
    userId: string | null;
    /**
     * 'Dr <name>' for doctors, the name for other staff; null for patients (named by mrn) and system actions.
     */
    name: string | null;
    role: string | null;
    /**
     * Patients only: their medical record number.
     */
    mrn: string | null;
  };
  subject: {
    mrn: string;
  } | null;
  target: {
    type: string;
    id: string;
  } | null;
  facility: {
    id: string;
    name: string | null;
  } | null;
  outcome: OversightOutcome;
  statusCode: number | null;
  ipAddress: string | null;
  requestId: string | null;
  /**
   * Names of changed fields for account, licence, admin and feature/price changes; clinical-looking names are removed.
   */
  changedFields:
    | []
    | [string]
    | [string, string]
    | [string, string, string]
    | [string, string, string, string]
    | [string, string, string, string, string]
    | [string, string, string, string, string, string]
    | [string, string, string, string, string, string, string]
    | [string, string, string, string, string, string, string, string]
    | [string, string, string, string, string, string, string, string, string]
    | [string, string, string, string, string, string, string, string, string, string]
    | [string, string, string, string, string, string, string, string, string, string, string]
    | [string, string, string, string, string, string, string, string, string, string, string, string]
    | [string, string, string, string, string, string, string, string, string, string, string, string, string]
    | [string, string, string, string, string, string, string, string, string, string, string, string, string, string]
    | [
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string
      ]
    | [
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string
      ]
    | [
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string
      ]
    | [
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string
      ]
    | [
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string
      ]
    | [
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string
      ]
    | null;
  /**
   * Feature and price changes only: from/to as short scalars.
   */
  changes: {
    [k: string]:
      | {
          from: string | number | boolean | null;
          to: string | number | boolean | null;
        }
      | undefined;
  } | null;
  /**
   * Denied actions: the fixed refusal sentence.
   */
  refusal: string | null;
}
/**
 * GET /admin/oversight/feed, inside SuccessEnvelope.data. Newest first.
 *
 * This interface was referenced by `IsanoMedOwnerOversightVersion1`'s JSON-Schema
 * via the `definition` "OversightFeedPage".
 */
export interface OversightFeedPage {
  entries: OversightFeedEntry[];
  nextCursor: string | null;
  latestAt: string | null;
}
/**
 * This interface was referenced by `IsanoMedOwnerOversightVersion1`'s JSON-Schema
 * via the `definition` "OversightAlert".
 */
export interface OversightAlert {
  alertId: string;
  kind: OversightAlertKind;
  severity: OversightSeverity;
  /**
   * English: the action, its target and who did it. No health content.
   */
  summary: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  raisedAt: string;
  auditLogId: string | null;
  actorUserId: string | null;
  facility: {
    id: string;
    name: string | null;
  } | null;
  /**
   * Platform admins notified (SMS/email/push); 0 for info alerts, which are shown in the portal only.
   */
  notifiedCount: number;
}
/**
 * This interface was referenced by `IsanoMedOwnerOversightVersion1`'s JSON-Schema
 * via the `definition` "OversightAlertQuery".
 */
export interface OversightAlertQuery {
  kind?: OversightAlertKind;
  severity?: OversightSeverity;
  /**
   * A calendar date in Rwanda (Africa/Kigali), YYYY-MM-DD.
   */
  from?: string;
  /**
   * A calendar date in Rwanda (Africa/Kigali), YYYY-MM-DD.
   */
  to?: string;
  cursor?: string;
  limit?: number;
}
/**
 * GET /admin/oversight/alerts, inside SuccessEnvelope.data. Newest first. Watch-only: alerts cannot be acknowledged here.
 *
 * This interface was referenced by `IsanoMedOwnerOversightVersion1`'s JSON-Schema
 * via the `definition` "OversightAlertPage".
 */
export interface OversightAlertPage {
  alerts: OversightAlert[];
  nextCursor: string | null;
  /**
   * The DRAFT alert settings in force (thresholds, windows, severities notified).
   */
  settings: {};
}
/**
 * GET /admin/oversight/overview, inside SuccessEnvelope.data. 'today' is the Kigali day; 'week' the last 7 Kigali days including today. Counts and totals only.
 *
 * This interface was referenced by `IsanoMedOwnerOversightVersion1`'s JSON-Schema
 * via the `definition` "OversightOverview".
 */
export interface OversightOverview {
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  generatedAt: string;
  actions: {
    today: number;
    week: number;
    deniedToday: number;
    failedToday: number;
    byCategory: {
      category: OversightCategory;
      today: number;
      week: number;
    }[];
    byApp: {
      app: string;
      today: number;
      week: number;
    }[];
    perDay: {
      /**
       * A calendar date in Rwanda (Africa/Kigali), YYYY-MM-DD.
       */
      day: string;
      total: number;
      denied: number;
    }[];
  };
  activeUsers: {
    last24h: number;
    byRole: {
      role: string;
      users: number;
    }[];
  };
  signIns: {
    today: number;
    failedToday: number;
    week: number;
  };
  payments: {
    byCurrency: {
      currency: string;
      countToday: number;
      amountToday: number;
      countWeek: number;
      amountWeek: number;
    }[];
    failedWeek: number;
    refundsWeek: number;
    refundsPending: number;
    openBillingFlags: number;
  };
  emergencies: {
    today: number;
    week: number;
    open: number;
  };
  ai: {
    today: number;
    week: number;
  };
  pipeline: {
    lastExportAt: string | null;
    latestEventAt: string | null;
    pendingEvents: number;
    serviceAlertsFiring: number;
  };
  alerts: {
    last24h: number;
    week: number;
    criticalWeek: number;
    warningWeek: number;
    latest: OversightAlert[];
  };
}
/**
 * GET /admin/oversight/users/:userId. Patients are named by record number only.
 *
 * This interface was referenced by `IsanoMedOwnerOversightVersion1`'s JSON-Schema
 * via the `definition` "OversightUserActivity".
 */
export interface OversightUserActivity {
  user: {
    userId: string;
    name: string | null;
    role: string;
    status: string;
    mrn: string | null;
    createdAt: string | null;
    lastSignInAt: string | null;
    facilities: {
      facilityId: string;
      name: string;
      role: string;
      status: string;
    }[];
  };
  last30Days: {
    total: number;
    denied: number;
    failed: number;
    lastActionAt: string | null;
  };
  byCategory: {
    category: OversightCategory;
    count: number;
  }[];
  perDay: {
    /**
     * A calendar date in Rwanda (Africa/Kigali), YYYY-MM-DD.
     */
    day: string;
    total: number;
  }[];
}
/**
 * GET /admin/oversight/facilities/:facilityId (last 30 days).
 *
 * This interface was referenced by `IsanoMedOwnerOversightVersion1`'s JSON-Schema
 * via the `definition` "OversightFacilityActivity".
 */
export interface OversightFacilityActivity {
  facility: {
    facilityId: string;
    name: string;
    type: string;
    status: string | null;
    activeStaff: number;
  };
  topActors: {
    userId: string;
    role: string;
    name: string | null;
    count: number;
  }[];
  last30Days: {
    total: number;
    denied: number;
    failed: number;
    lastActionAt: string | null;
  };
  byCategory: {
    category: OversightCategory;
    count: number;
  }[];
  perDay: {
    /**
     * A calendar date in Rwanda (Africa/Kigali), YYYY-MM-DD.
     */
    day: string;
    total: number;
  }[];
}
/**
 * GET /admin/oversight/filters
 *
 * This interface was referenced by `IsanoMedOwnerOversightVersion1`'s JSON-Schema
 * via the `definition` "OversightFilters".
 */
export interface OversightFilters {
  facilities: {
    facilityId: string;
    name: string;
  }[];
}
/**
 * GET /admin/oversight/actors?q= returns an array of these (20 at most).
 *
 * This interface was referenced by `IsanoMedOwnerOversightVersion1`'s JSON-Schema
 * via the `definition` "OversightActor".
 */
export interface OversightActor {
  userId: string;
  role: string;
  name: string | null;
  mrn: string | null;
}
