/* Generated from isanomed-contracts by scripts/generate.mjs. Do not edit; change the schema and run `npm run generate`. */
/**
 * This interface was referenced by `IsanoMedCommonTypesVersion1`'s JSON-Schema
 * via the `definition` "Uuid".
 */
export type Uuid = string;
/**
 * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
 *
 * This interface was referenced by `IsanoMedCommonTypesVersion1`'s JSON-Schema
 * via the `definition` "Timestamp".
 */
export type Timestamp = string;
/**
 * A calendar date in Rwanda (Africa/Kigali), YYYY-MM-DD.
 *
 * This interface was referenced by `IsanoMedCommonTypesVersion1`'s JSON-Schema
 * via the `definition` "LocalDate".
 */
export type LocalDate = string;
/**
 * A time of day in Rwanda (Africa/Kigali), HH:MM or HH:MM:SS.
 *
 * This interface was referenced by `IsanoMedCommonTypesVersion1`'s JSON-Schema
 * via the `definition` "LocalTime".
 */
export type LocalTime = string;
/**
 * This interface was referenced by `IsanoMedCommonTypesVersion1`'s JSON-Schema
 * via the `definition` "Currency".
 */
export type Currency = "RWF";
/**
 * A money amount as a decimal string, never a float, e.g. '15000.00'.
 *
 * This interface was referenced by `IsanoMedCommonTypesVersion1`'s JSON-Schema
 * via the `definition` "Amount".
 */
export type Amount = string;
/**
 * This interface was referenced by `IsanoMedCommonTypesVersion1`'s JSON-Schema
 * via the `definition` "Language".
 */
export type Language = "en" | "rw" | "fr";
/**
 * A phone number or email with most characters replaced by •. Never the full value.
 *
 * This interface was referenced by `IsanoMedCommonTypesVersion1`'s JSON-Schema
 * via the `definition` "MaskedContact".
 */
export type MaskedContact = string;
/**
 * The account type. Facility roles (pharmacist, laboratory, facility admin) are memberships of a 'staff' account, and data roles are grants, not account types.
 *
 * This interface was referenced by `IsanoMedCommonTypesVersion1`'s JSON-Schema
 * via the `definition` "UserType".
 */
export type UserType = "patient" | "doctor" | "nurse" | "staff" | "admin" | "super_admin" | "sponsor";

/**
 * Types every other contract uses. See README.md in this folder.
 */
export interface IsanoMedCommonTypesVersion1 {
  [k: string]: unknown | undefined;
}
/**
 * This interface was referenced by `IsanoMedCommonTypesVersion1`'s JSON-Schema
 * via the `definition` "Money".
 */
export interface Money {
  amount: Amount;
  currency: Currency;
}
/**
 * Every successful backend response. `data` is the contract named for the endpoint.
 *
 * This interface was referenced by `IsanoMedCommonTypesVersion1`'s JSON-Schema
 * via the `definition` "SuccessEnvelope".
 */
export interface SuccessEnvelope {
  success: true;
  data: unknown;
  message?: string;
  metadata?: ResponseMetadata;
  pagination?: Pagination;
}
/**
 * This interface was referenced by `IsanoMedCommonTypesVersion1`'s JSON-Schema
 * via the `definition` "ResponseMetadata".
 */
export interface ResponseMetadata {
  requestId?: string;
  timestamp?: Timestamp;
  version?: string;
}
/**
 * This interface was referenced by `IsanoMedCommonTypesVersion1`'s JSON-Schema
 * via the `definition` "Pagination".
 */
export interface Pagination {
  page?: number;
  limit?: number;
  total?: number;
  totalPages?: number;
}
/**
 * Every failed backend response.
 *
 * This interface was referenced by `IsanoMedCommonTypesVersion1`'s JSON-Schema
 * via the `definition` "ErrorResponse".
 */
export interface ErrorResponse {
  success: false;
  error: {
    /**
     * Stable machine-readable code, e.g. VALIDATION_ERROR, NOT_FOUND, FORBIDDEN, CONFLICT. Apps branch on this, never on message.
     */
    code: string;
    /**
     * Plain-language text safe to show to the user.
     */
    message: string;
    details?: unknown[];
    supportContact?: string;
  };
  metadata?: ResponseMetadata;
}
/**
 * A stored file as shown to people allowed to see it (PF18). The contents are downloaded from the endpoint of the record it belongs to, only once scanStatus is clean (or not_scanned where scanning is off outside production).
 *
 * This interface was referenced by `IsanoMedCommonTypesVersion1`'s JSON-Schema
 * via the `definition` "StoredFile".
 */
export interface StoredFile {
  fileId: Uuid;
  name: string;
  contentType: "application/pdf" | "image/jpeg" | "image/png";
  sizeBytes: number;
  scanStatus: "pending" | "clean" | "infected" | "error" | "not_scanned";
  createdAt: string;
}
