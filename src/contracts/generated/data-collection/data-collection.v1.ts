/* Generated from isanomed-contracts by scripts/generate.mjs. Do not edit; change the schema and run `npm run generate`. */
/**
 * What the core system collects for analytics (the analytics_events outbox) and how far the data platform got. Counts and times only.
 */
export interface IsanoMedDataCollectionOverviewVersion1 {
  [k: string]: unknown | undefined;
}
/**
 * GET /api/v1/admin/data-collection
 *
 * This interface was referenced by `IsanoMedDataCollectionOverviewVersion1`'s JSON-Schema
 * via the `definition` "DataCollectionSummary".
 */
export interface DataCollectionSummary {
  windowHours: number;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  generatedAt: string;
  totals: {
    events: number;
    entities: number;
  };
  /**
   * Every hour of the window, oldest first, zeros included.
   */
  perHour: {
    /**
     * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
     */
    hour: string;
    events: number;
  }[];
  /**
   * Sorted by total, largest first.
   */
  byEntity: {
    entity: string;
    inserts: number;
    updates: number;
    deletes: number;
    snapshots?: number;
  }[];
  /**
   * null: the channel is not recorded, so it is not reported.
   */
  bySource:
    | {
        source: "mobile" | "web" | "ussd" | "sms" | "system" | "unknown";
        events: number;
      }[]
    | null;
  pipeline: {
    latestEventAt: string | null;
    latestSeq: number | null;
    exportedSeq: number | null;
    lastExportAt: string | null;
    pendingEvents: number | null;
    consumerConfigured: boolean;
  };
  privacy: {
    pseudonymised: true;
    note: string;
  };
}
