/* Generated from isanomed-contracts by scripts/generate.mjs. Do not edit; change the schema and run `npm run generate`. */
/**
 * Catalogue id of a dataset, <layer>.<table>, e.g. 'staging.patients'.
 *
 * This interface was referenced by `IsanoMedAnalyticsDatasetMetadataVersion1`'s JSON-Schema
 * via the `definition` "DatasetId".
 */
export type DatasetId = string;
/**
 * Sensitivity level, lowest to highest. highly_restricted (data as received) is never queried or exported; restricted needs an approved access request.
 *
 * This interface was referenced by `IsanoMedAnalyticsDatasetMetadataVersion1`'s JSON-Schema
 * via the `definition` "Classification".
 */
export type Classification = "public_aggregate" | "internal" | "restricted" | "highly_restricted";
/**
 * This interface was referenced by `IsanoMedAnalyticsDatasetMetadataVersion1`'s JSON-Schema
 * via the `definition` "Layer".
 */
export type Layer = "raw" | "staging" | "intermediate" | "marts";
/**
 * GET /v1/datasets: every dataset the caller may see, optionally filtered by `q` (matched against id, title, description and field names).
 *
 * This interface was referenced by `IsanoMedAnalyticsDatasetMetadataVersion1`'s JSON-Schema
 * via the `definition` "DatasetList".
 */
export type DatasetList = DatasetSummary[];
/**
 * A dataset id, a source id ('careconect-bn:<entity>') or a metric ('metric:<id>').
 *
 * This interface was referenced by `IsanoMedAnalyticsDatasetMetadataVersion1`'s JSON-Schema
 * via the `definition` "LineageNodeId".
 */
export type LineageNodeId = string;
/**
 * An approved source, '<system>:<entity>', e.g. 'careconect-bn:patient'. raw.rejected lists the bare system name.
 *
 * This interface was referenced by `IsanoMedAnalyticsDatasetMetadataVersion1`'s JSON-Schema
 * via the `definition` "SourceId".
 */
export type SourceId = string;
/**
 * This interface was referenced by `IsanoMedAnalyticsDatasetMetadataVersion1`'s JSON-Schema
 * via the `definition` "Severity".
 */
export type Severity = "error" | "warning";
/**
 * This interface was referenced by `IsanoMedAnalyticsDatasetMetadataVersion1`'s JSON-Schema
 * via the `definition` "CheckKind".
 */
export type CheckKind =
  "not_null" | "unique" | "accepted_values" | "relationship" | "expression" | "freshness" | "row_count_min";
/**
 * This interface was referenced by `IsanoMedAnalyticsDatasetMetadataVersion1`'s JSON-Schema
 * via the `definition` "QualityCheckList".
 */
export type QualityCheckList = QualityCheck[];
/**
 * GET /v1/quality/issues: unresolved issues; with ?status=all, the 200 most recent of any status.
 *
 * This interface was referenced by `IsanoMedAnalyticsDatasetMetadataVersion1`'s JSON-Schema
 * via the `definition` "QualityIssueList".
 */
export type QualityIssueList = QualityIssue[];
/**
 * GET /v1/operations: the operations series the caller can see, with whether they may read each now.
 *
 * This interface was referenced by `IsanoMedAnalyticsDatasetMetadataVersion1`'s JSON-Schema
 * via the `definition` "OperationsSeriesList".
 */
export type OperationsSeriesList = OperationsSeriesSummary[];

/**
 * The data platform's dataset catalogue as its API returns it: dataset entries and their fields, lineage, metric definitions, and data quality checks and issues. Every success is wrapped in the common SuccessEnvelope ({success: true, data}); `data` is the def named for the endpoint. See README.md in this folder.
 */
export interface IsanoMedAnalyticsDatasetMetadataVersion1 {
  [k: string]: unknown | undefined;
}
/**
 * Whether the caller may read rows of this dataset now, and why. requestId and expiresAt are present only when access comes from an approved access request.
 *
 * This interface was referenced by `IsanoMedAnalyticsDatasetMetadataVersion1`'s JSON-Schema
 * via the `definition` "DataAccess".
 */
export interface DataAccess {
  allowed: boolean;
  reason: string;
  requestId?: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  expiresAt?: string;
}
/**
 * This interface was referenced by `IsanoMedAnalyticsDatasetMetadataVersion1`'s JSON-Schema
 * via the `definition` "DatasetField".
 */
export interface DatasetField {
  name: string;
  /**
   * Warehouse column type as documented, e.g. text, uuid, integer, numeric, date, timestamptz, jsonb, text[].
   */
  type: string;
  description: string;
  /**
   * Kind of personal identifier the field holds, e.g. 'pseudonym' or 'internal_id'; null when none.
   */
  pii: string | null;
  /**
   * Counts toward the re-identification risk assessment.
   */
  quasiIdentifier: boolean;
}
/**
 * How a dataset classified lower than its inputs was declassified, and who approved it (approval still null while the catalogue is draft).
 *
 * This interface was referenced by `IsanoMedAnalyticsDatasetMetadataVersion1`'s JSON-Schema
 * via the `definition` "Declassification".
 */
export interface Declassification {
  method: "pseudonymize" | "aggregate" | "non_personal";
  min_group_size?: number;
  approved_by?: string | null;
  approved_on?: string | null;
}
/**
 * Result rows whose count_column is below `below` are suppressed.
 *
 * This interface was referenced by `IsanoMedAnalyticsDatasetMetadataVersion1`'s JSON-Schema
 * via the `definition` "Suppression".
 */
export interface Suppression {
  count_column: string;
  below: number;
}
/**
 * One entry of GET /v1/datasets.
 *
 * This interface was referenced by `IsanoMedAnalyticsDatasetMetadataVersion1`'s JSON-Schema
 * via the `definition` "DatasetSummary".
 */
export interface DatasetSummary {
  id: DatasetId;
  title: string;
  description: string;
  /**
   * Owning team, e.g. 'data-engineering'.
   */
  owner: string;
  classification: Classification;
  layer: Layer;
  access: DataAccess;
}
/**
 * This interface was referenced by `IsanoMedAnalyticsDatasetMetadataVersion1`'s JSON-Schema
 * via the `definition` "DatasetLineageSummary".
 */
export interface DatasetLineageSummary {
  upstream: LineageNodeId[];
  downstream: LineageNodeId[];
}
/**
 * GET /v1/datasets/:datasetId.
 *
 * This interface was referenced by `IsanoMedAnalyticsDatasetMetadataVersion1`'s JSON-Schema
 * via the `definition` "DatasetDetail".
 */
export interface DatasetDetail {
  id: DatasetId;
  title: string;
  description: string;
  owner: string;
  classification: Classification;
  layer: Layer;
  /**
   * @minItems 1
   */
  fields: [DatasetField, ...DatasetField[]];
  dependsOn: DatasetId[];
  /**
   * Approved source entities read directly.
   */
  sources: SourceId[];
  declassification: Declassification | null;
  suppression: Suppression | null;
  /**
   * Ids of metrics computed from this dataset.
   */
  metrics: string[];
  /**
   * Model file in the data platform repo; null for the built-in raw datasets.
   */
  definitionPath: string | null;
  /**
   * Null when the table cannot be counted (e.g. not built yet).
   */
  rowCount: number | null;
  access: DataAccess;
  /**
   * Latest result of each check on this dataset.
   */
  quality: QualityCheckResult[];
  openIssues: QualityIssue[];
  lineage: DatasetLineageSummary;
  metricDefinitions: MetricDefinition[];
  /**
   * The caller's own five latest access requests for this dataset.
   *
   * @maxItems 5
   */
  myRequests:
    | []
    | [AccessRequest]
    | [AccessRequest, AccessRequest]
    | [AccessRequest, AccessRequest, AccessRequest]
    | [AccessRequest, AccessRequest, AccessRequest, AccessRequest]
    | [AccessRequest, AccessRequest, AccessRequest, AccessRequest, AccessRequest];
}
/**
 * One run of a check. checkId is null where the server did not select it (the `latest` of GET /v1/quality).
 *
 * This interface was referenced by `IsanoMedAnalyticsDatasetMetadataVersion1`'s JSON-Schema
 * via the `definition` "QualityCheckResult".
 */
export interface QualityCheckResult {
  checkId: string | null;
  status: "pass" | "fail" | "error";
  severity: Severity;
  observed: QualityObserved;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  checkedAt: string;
}
/**
 * What a check run observed: failures, what it measures and an optional detail; or, when the check itself failed to run, only error. Empty object when nothing was recorded.
 *
 * This interface was referenced by `IsanoMedAnalyticsDatasetMetadataVersion1`'s JSON-Schema
 * via the `definition` "QualityObserved".
 */
export interface QualityObserved {
  failures?: number;
  measures?: string;
  /**
   * Check-specific: the unknown values, the newest timestamp, the row count, or null.
   */
  detail?: {
    [k: string]: unknown | undefined;
  };
  error?: string;
}
/**
 * An open (or acknowledged) problem raised by a failing check; resolves itself when the check passes again.
 *
 * This interface was referenced by `IsanoMedAnalyticsDatasetMetadataVersion1`'s JSON-Schema
 * via the `definition` "QualityIssue".
 */
export interface QualityIssue {
  issueId: string;
  checkId: string;
  dataset: DatasetId;
  /**
   * Owning team of the dataset.
   */
  owner: string;
  assignee: string | null;
  status: "open" | "acknowledged" | "resolved";
  /**
   * Consecutive failing runs since the issue opened.
   */
  failures: number;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  firstFailedAt: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  lastFailedAt: string;
  resolvedAt: string | null;
  lastObserved: QualityObserved;
  note: string | null;
}
/**
 * A metric's written definition, as in analytics-models/metrics.yml (keys kept in snake_case).
 *
 * This interface was referenced by `IsanoMedAnalyticsDatasetMetadataVersion1`'s JSON-Schema
 * via the `definition` "MetricDefinition".
 */
export interface MetricDefinition {
  id: string;
  title: string;
  use_case?: string;
  definition: string;
  dataset: DatasetId;
  calculation: string;
  unit?: string;
  owner: string;
  permitted_use: string;
}
/**
 * One access request as every access-request endpoint returns it.
 */
export interface AccessRequest {
  requestId: string;
  /**
   * IsanoMed user id of the requester.
   */
  userId: string;
  dataset: DatasetId;
  purpose: string;
  /**
   * New requests allow 1 to 180; the table accepts up to 365.
   */
  durationDays: number;
  /**
   * pending until a data steward decides. Approved access ends at expiresAt; there is no separate 'expired' status.
   */
  status: "pending" | "approved" | "rejected" | "withdrawn" | "revoked";
  risk: Risk | null;
  /**
   * The steward who approved or rejected it. Not set by withdraw or revoke.
   */
  decidedBy: string | null;
  decidedAt: string | null;
  /**
   * Steward's note on approval or rejection; on revoke, replaced by the revoke reason.
   */
  decisionNote: string | null;
  /**
   * Set on approval (decision time + durationDays); set to the revoke time on revoke.
   */
  expiresAt: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
}
/**
 * Re-identification risk assessed when the request is made, and again when it is approved (k-anonymity over the dataset's quasi-identifiers, including what it can be joined to). Non-restricted data gets only level 'low' and a note; data with no quasi-identifiers gets level 'medium' with kAnonymity null. `acknowledged` is added on approval.
 */
export interface Risk {
  level: "low" | "medium" | "high";
  /**
   * Size of the smallest group of people sharing the same quasi-identifiers.
   */
  kAnonymity?: number | null;
  threshold?: number;
  people?: number;
  groupsBelowThreshold?: number;
  shareOfPeopleInSmallGroups?: number;
  quasiIdentifiers?: string[];
  note: string;
  /**
   * Set when approved: whether the steward confirmed they reviewed a high risk.
   */
  acknowledged?: boolean;
}
/**
 * This interface was referenced by `IsanoMedAnalyticsDatasetMetadataVersion1`'s JSON-Schema
 * via the `definition` "DatasetListQuery".
 */
export interface DatasetListQuery {
  q?: string;
}
/**
 * Datasets carry classification and owner; metrics carry owner; sources carry neither. A dataset the caller may not see is replaced by {id, kind: 'dataset', title: 'Restricted source data', hidden: true}.
 *
 * This interface was referenced by `IsanoMedAnalyticsDatasetMetadataVersion1`'s JSON-Schema
 * via the `definition` "LineageNode".
 */
export interface LineageNode {
  id: LineageNodeId;
  kind: "dataset" | "source" | "metric";
  title: string;
  classification?: Classification;
  owner?: string;
  hidden?: true;
}
/**
 * This interface was referenced by `IsanoMedAnalyticsDatasetMetadataVersion1`'s JSON-Schema
 * via the `definition` "LineageEdge".
 */
export interface LineageEdge {
  from: LineageNodeId;
  to: LineageNodeId;
}
/**
 * GET /v1/lineage. Without ?dataset the whole graph; with it, only that dataset's upstream and downstream, plus focus, upstream and downstream.
 *
 * This interface was referenced by `IsanoMedAnalyticsDatasetMetadataVersion1`'s JSON-Schema
 * via the `definition` "LineageGraph".
 */
export interface LineageGraph {
  focus?: DatasetId;
  upstream?: LineageNodeId[];
  downstream?: LineageNodeId[];
  nodes: LineageNode[];
  edges: LineageEdge[];
}
/**
 * This interface was referenced by `IsanoMedAnalyticsDatasetMetadataVersion1`'s JSON-Schema
 * via the `definition` "LineageQuery".
 */
export interface LineageQuery {
  dataset?: DatasetId;
}
/**
 * GET /v1/metrics.
 *
 * This interface was referenced by `IsanoMedAnalyticsDatasetMetadataVersion1`'s JSON-Schema
 * via the `definition` "MetricCatalogue".
 */
export interface MetricCatalogue {
  /**
   * Approval status of the metric definitions document, e.g. 'draft' or 'approved'.
   */
  status: string | null;
  metrics: MetricDefinition[];
}
/**
 * One entry of GET /v1/quality: a configured check with its latest result and up to 20 recent runs, oldest first.
 *
 * This interface was referenced by `IsanoMedAnalyticsDatasetMetadataVersion1`'s JSON-Schema
 * via the `definition` "QualityCheck".
 */
export interface QualityCheck {
  checkId: string;
  dataset: DatasetId;
  datasetTitle: string;
  owner: string;
  kind: CheckKind;
  severity: Severity;
  description: string | null;
  latest: QualityCheckResult | null;
  /**
   * @maxItems 20
   */
  trend:
    | []
    | [
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        }
      ]
    | [
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        }
      ]
    | [
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        }
      ]
    | [
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        }
      ]
    | [
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        }
      ]
    | [
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        }
      ]
    | [
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        }
      ]
    | [
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        }
      ]
    | [
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        }
      ]
    | [
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        }
      ]
    | [
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        }
      ]
    | [
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        }
      ]
    | [
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        }
      ]
    | [
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        }
      ]
    | [
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        }
      ]
    | [
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        }
      ]
    | [
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        }
      ]
    | [
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        }
      ]
    | [
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        }
      ]
    | [
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        },
        {
          status: "pass" | "fail" | "error";
          failures: number | null;
          /**
           * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
           */
          at: string;
        }
      ];
}
/**
 * This interface was referenced by `IsanoMedAnalyticsDatasetMetadataVersion1`'s JSON-Schema
 * via the `definition` "QualityIssueListQuery".
 */
export interface QualityIssueListQuery {
  /**
   * Any other value, or none, returns unresolved issues only.
   */
  status?: "all";
}
/**
 * POST /v1/quality/issues/:issueId. Acknowledge the issue, or assign it to a person; either may add a note (blank keeps the existing note). A resolved issue cannot be changed.
 *
 * This interface was referenced by `IsanoMedAnalyticsDatasetMetadataVersion1`'s JSON-Schema
 * via the `definition` "UpdateQualityIssueRequest".
 */
export interface UpdateQualityIssueRequest {
  action: "acknowledge" | "assign";
  assignee?: string;
  note?: string | null;
}
/**
 * GET /v1/collection: what the platform stored and built. Counts and times only.
 *
 * This interface was referenced by `IsanoMedAnalyticsDatasetMetadataVersion1`'s JSON-Schema
 * via the `definition` "CollectionSummary".
 */
export interface CollectionSummary {
  windowHours: number;
  /**
   * Every hour of the window by ingestion time, oldest first, zeros included.
   */
  perHour: {
    /**
     * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
     */
    hour: string;
    events: number;
  }[];
  /**
   * The system each stored event came from (e.g. careconect-bn); the app or channel is not recorded.
   */
  bySource: {
    source: string;
    events: number;
  }[];
  byEntity: {
    entity: string;
    events: number;
  }[];
  layers: {
    layer: "raw" | "staging" | "marts";
    datasets: number;
    rows: number | null;
    lastBuiltAt: string | null;
  }[];
  lastIngest: {
    at: string | null;
    received: number | null;
    stored: number | null;
    rejected: number | null;
  } | null;
}
/**
 * This interface was referenced by `IsanoMedAnalyticsDatasetMetadataVersion1`'s JSON-Schema
 * via the `definition` "OperationsMetric".
 */
export interface OperationsMetric {
  id: string;
  label: string;
  kind: "count" | "rate" | "duration";
  unit: string | null;
  /**
   * How the figure is combined across groups, when that matters.
   */
  note: string | null;
}
/**
 * This interface was referenced by `IsanoMedAnalyticsDatasetMetadataVersion1`'s JSON-Schema
 * via the `definition` "OperationsSeriesSummary".
 */
export interface OperationsSeriesSummary {
  dataset: DatasetId;
  title: string;
  description: string;
  classification: Classification;
  timeField: "day" | "week" | "month";
  metrics: OperationsMetric[];
  access: DataAccess;
}
/**
 * GET /v1/marts/:dataset/series?metric=&periods=1..60 (default 12)
 *
 * This interface was referenced by `IsanoMedAnalyticsDatasetMetadataVersion1`'s JSON-Schema
 * via the `definition` "OperationsSeries".
 */
export interface OperationsSeries {
  dataset: DatasetId;
  title: string;
  timeField: "day" | "week" | "month";
  metric: OperationsMetric;
  /**
   * Oldest first. value is null when the period is suppressed (fewer records than suppression.below) or cannot be computed.
   */
  points: {
    /**
     * A calendar date in Rwanda (Africa/Kigali), YYYY-MM-DD.
     */
    period: string;
    value: number | null;
    suppressed: boolean;
  }[];
  suppressedPoints: number;
  suppression: Suppression | null;
  classification: Classification;
  access: DataAccess;
}
