/* Generated from isanomed-contracts by scripts/generate.mjs. Do not edit; change the schema and run `npm run generate`. */
/**
 * This interface was referenced by `IsanoMedLaboratoryVersion1`'s JSON-Schema
 * via the `definition` "LabOrderStatus".
 */
export type LabOrderStatus = "sent" | "accepted" | "in_progress" | "completed" | "rejected" | "cancelled";
/**
 * This interface was referenced by `IsanoMedLaboratoryVersion1`'s JSON-Schema
 * via the `definition` "SampleStatus".
 */
export type SampleStatus = "collected" | "received" | "processing" | "done" | "rejected";
/**
 * This interface was referenced by `IsanoMedLaboratoryVersion1`'s JSON-Schema
 * via the `definition` "ResultFlag".
 */
export type ResultFlag = "normal" | "low" | "high" | "abnormal" | "critical";
/**
 * Results are versions, never edited. preliminary waits for release by a second person; released is final; superseded was replaced by a correction; discarded was never released.
 *
 * This interface was referenced by `IsanoMedLaboratoryVersion1`'s JSON-Schema
 * via the `definition` "ResultStatus".
 */
export type ResultStatus = "preliminary" | "released" | "superseded" | "discarded";

/**
 * Laboratory test catalogue, ordering, samples, versioned results with second-person release, and released-result history. See README.md in this folder.
 */
export interface IsanoMedLaboratoryVersion1 {
  [k: string]: unknown | undefined;
}
/**
 * Opening hours per weekday, '0' (Sunday) to '6' (Saturday); days left out are closed.
 *
 * This interface was referenced by `IsanoMedLaboratoryVersion1`'s JSON-Schema
 * via the `definition` "OpeningHours".
 */
export interface OpeningHours {
  "0"?: {
    /**
     * A time of day in Rwanda (Africa/Kigali), HH:MM or HH:MM:SS.
     */
    open: string;
    /**
     * A time of day in Rwanda (Africa/Kigali), HH:MM or HH:MM:SS.
     */
    close: string;
  };
  "1"?: {
    /**
     * A time of day in Rwanda (Africa/Kigali), HH:MM or HH:MM:SS.
     */
    open: string;
    /**
     * A time of day in Rwanda (Africa/Kigali), HH:MM or HH:MM:SS.
     */
    close: string;
  };
  "2"?: {
    /**
     * A time of day in Rwanda (Africa/Kigali), HH:MM or HH:MM:SS.
     */
    open: string;
    /**
     * A time of day in Rwanda (Africa/Kigali), HH:MM or HH:MM:SS.
     */
    close: string;
  };
  "3"?: {
    /**
     * A time of day in Rwanda (Africa/Kigali), HH:MM or HH:MM:SS.
     */
    open: string;
    /**
     * A time of day in Rwanda (Africa/Kigali), HH:MM or HH:MM:SS.
     */
    close: string;
  };
  "4"?: {
    /**
     * A time of day in Rwanda (Africa/Kigali), HH:MM or HH:MM:SS.
     */
    open: string;
    /**
     * A time of day in Rwanda (Africa/Kigali), HH:MM or HH:MM:SS.
     */
    close: string;
  };
  "5"?: {
    /**
     * A time of day in Rwanda (Africa/Kigali), HH:MM or HH:MM:SS.
     */
    open: string;
    /**
     * A time of day in Rwanda (Africa/Kigali), HH:MM or HH:MM:SS.
     */
    close: string;
  };
  "6"?: {
    /**
     * A time of day in Rwanda (Africa/Kigali), HH:MM or HH:MM:SS.
     */
    open: string;
    /**
     * A time of day in Rwanda (Africa/Kigali), HH:MM or HH:MM:SS.
     */
    close: string;
  };
}
/**
 * A person and their display name; name is null when they have no profile.
 *
 * This interface was referenced by `IsanoMedLaboratoryVersion1`'s JSON-Schema
 * via the `definition` "Person".
 */
export interface Person {
  userId: string;
  name: string | null;
}
/**
 * A new test starts as a draft.
 *
 * This interface was referenced by `IsanoMedLaboratoryVersion1`'s JSON-Schema
 * via the `definition` "LabTestCreateRequest".
 */
export interface LabTestCreateRequest {
  code: string;
  name: string;
  specimenType: string;
  unit?: string | null;
  referenceRange?: string | null;
  turnaroundHours?: number | null;
  price?: number;
}
/**
 * Any subset. A change to an approved test sends it back to pending_approval; a rejected test goes back to draft. Retired tests cannot change.
 *
 * This interface was referenced by `IsanoMedLaboratoryVersion1`'s JSON-Schema
 * via the `definition` "LabTestUpdateRequest".
 */
export interface LabTestUpdateRequest {
  code?: string;
  name?: string;
  specimenType?: string;
  unit?: string | null;
  referenceRange?: string | null;
  turnaroundHours?: number | null;
  price?: number;
}
/**
 * Platform admin decision; rejecting needs a note, and nobody approves a test they submitted.
 *
 * This interface was referenced by `IsanoMedLaboratoryVersion1`'s JSON-Schema
 * via the `definition` "LabTestReviewRequest".
 */
export interface LabTestReviewRequest {
  decision: "approve" | "reject";
  note?: string;
}
/**
 * A verified doctor who cares for the patient orders tests approved at that laboratory. caseId must be a case about the same patient.
 *
 * This interface was referenced by `IsanoMedLaboratoryVersion1`'s JSON-Schema
 * via the `definition` "LabOrderCreateRequest".
 */
export interface LabOrderCreateRequest {
  patientUserId: string;
  facilityId: string;
  /**
   * @minItems 1
   * @maxItems 30
   */
  testIds: [string, ...string[]];
  priority?: "routine" | "urgent";
  clinicalNote?: string;
  caseId?: string;
}
/**
 * Only the ordering doctor, while the order is sent or accepted.
 *
 * This interface was referenced by `IsanoMedLaboratoryVersion1`'s JSON-Schema
 * via the `definition` "CancelLabOrderRequest".
 */
export interface CancelLabOrderRequest {
  reason: string;
}
/**
 * This interface was referenced by `IsanoMedLaboratoryVersion1`'s JSON-Schema
 * via the `definition` "RejectLabOrderRequest".
 */
export interface RejectLabOrderRequest {
  reason: string;
}
/**
 * This interface was referenced by `IsanoMedLaboratoryVersion1`'s JSON-Schema
 * via the `definition` "CollectSampleRequest".
 */
export interface CollectSampleRequest {
  /**
   * Must match a test on the order (compared lower-case).
   */
  specimenType: string;
  note?: string;
}
/**
 * Body of POST .../samples/:sampleId/:action, action one of receive, process, done, reject.
 *
 * This interface was referenced by `IsanoMedLaboratoryVersion1`'s JSON-Schema
 * via the `definition` "SampleActionRequest".
 */
export interface SampleActionRequest {
  /**
   * Required for reject.
   */
  note?: string;
}
/**
 * Enters a new preliminary version. A sample of the right type must have reached the laboratory, and no other version may be waiting for release.
 *
 * This interface was referenced by `IsanoMedLaboratoryVersion1`'s JSON-Schema
 * via the `definition` "ResultEntryRequest".
 */
export interface ResultEntryRequest {
  value: string;
  unit?: string | null;
  referenceRange?: string | null;
  flag?: ResultFlag | null;
  method: string;
  comment?: string | null;
  /**
   * Required when the test already has a released result; refused otherwise.
   */
  correctionReason?: string | null;
}
/**
 * This interface was referenced by `IsanoMedLaboratoryVersion1`'s JSON-Schema
 * via the `definition` "LabTest".
 */
export interface LabTest {
  testId: string;
  facilityId: string;
  /**
   * Stored upper-case.
   */
  code: string;
  name: string;
  /**
   * Stored lower-case.
   */
  specimenType: string;
  unit: string | null;
  referenceRange: string | null;
  turnaroundHours: number | null;
  /**
   * A money amount as a decimal string, never a float, e.g. '15000.00'.
   */
  price: string;
  status: "draft" | "pending_approval" | "approved" | "rejected" | "retired";
  reviewNote: string | null;
  submittedBy: string | null;
  reviewedBy: string | null;
  reviewedAt: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  updatedAt: string;
}
/**
 * This interface was referenced by `IsanoMedLaboratoryVersion1`'s JSON-Schema
 * via the `definition` "PendingLabTest".
 */
export interface PendingLabTest {
  test: LabTest;
  facilityName: string;
}
/**
 * A verified, licensed laboratory with at least one approved test.
 *
 * This interface was referenced by `IsanoMedLaboratoryVersion1`'s JSON-Schema
 * via the `definition` "LabDirectoryEntry".
 */
export interface LabDirectoryEntry {
  facilityId: string;
  name: string;
  district: string | null;
  address: string | null;
  contactPhone: string | null;
  openingHours: OpeningHours | null;
  /**
   * @minItems 1
   */
  tests: [
    {
      testId: string;
      code: string;
      name: string;
      specimenType: string;
      turnaroundHours: number | null;
      /**
       * A money amount as a decimal string, never a float, e.g. '15000.00'.
       */
      price: string;
    },
    ...{
      testId: string;
      code: string;
      name: string;
      specimenType: string;
      turnaroundHours: number | null;
      /**
       * A money amount as a decimal string, never a float, e.g. '15000.00'.
       */
      price: string;
    }[]
  ];
}
/**
 * The stored order row, returned by accept, reject and cancel.
 *
 * This interface was referenced by `IsanoMedLaboratoryVersion1`'s JSON-Schema
 * via the `definition` "LabOrder".
 */
export interface LabOrder {
  orderId: string;
  facilityId: string;
  patientUserId: string;
  orderedBy: string;
  caseId: string | null;
  priority: "routine" | "urgent";
  clinicalNote: string | null;
  status: LabOrderStatus;
  decisionReason: string | null;
  decidedBy: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  updatedAt: string;
}
/**
 * This interface was referenced by `IsanoMedLaboratoryVersion1`'s JSON-Schema
 * via the `definition` "LabInboxRow".
 */
export interface LabInboxRow {
  orderId: string;
  facilityId: string;
  patientUserId: string;
  orderedBy: string;
  caseId: string | null;
  priority: "routine" | "urgent";
  clinicalNote: string | null;
  status: LabOrderStatus;
  decisionReason: string | null;
  decidedBy: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  updatedAt: string;
  patientName: string;
  tests: {
    code: string;
    name: string;
  }[];
}
/**
 * This interface was referenced by `IsanoMedLaboratoryVersion1`'s JSON-Schema
 * via the `definition` "LabResultView".
 */
export interface LabResultView {
  resultId: string;
  version: number;
  status: ResultStatus;
  value: string;
  unit: string | null;
  referenceRange: string | null;
  flag: ResultFlag | null;
  method: string;
  comment: string | null;
  correctionReason: string | null;
  enteredBy: Person;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  enteredAt: string;
  releasedBy: Person | null;
  releasedAt: string | null;
  /**
   * The laboratory's report file for this version (PF18), downloaded from GET /api/v1/lab-results/{resultId}/file.
   */
  attachment?: StoredFile | null;
}
/**
 * A stored file as shown to people allowed to see it (PF18). The contents are downloaded from the endpoint of the record it belongs to, only once scanStatus is clean (or not_scanned where scanning is off outside production).
 */
export interface StoredFile {
  fileId: string;
  name: string;
  contentType: "application/pdf" | "image/jpeg" | "image/png";
  sizeBytes: number;
  scanStatus: "pending" | "clean" | "infected" | "error" | "not_scanned";
  createdAt: string;
}
/**
 * A lab order with its samples and results, as the patient, their clinicians and (with every version) the laboratory see it.
 *
 * This interface was referenced by `IsanoMedLaboratoryVersion1`'s JSON-Schema
 * via the `definition` "LabOrderView".
 */
export interface LabOrderView {
  orderId: string;
  patientUserId: string;
  laboratory: {
    facilityId: string;
    name: string;
    address: string | null;
    contactPhone: string | null;
  };
  orderedBy: Person;
  caseId: string | null;
  priority: "routine" | "urgent";
  /**
   * The doctor's note to the laboratory. Always null in the patient's own view.
   */
  clinicalNote: string | null;
  status: LabOrderStatus;
  decisionReason: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  updatedAt: string;
  samples: {
    sampleId: string;
    sampleCode: string;
    specimenType: string;
    status: SampleStatus;
    rejectedReason: string | null;
    /**
     * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
     */
    collectedAt: string;
  }[];
  tests: {
    itemId: string;
    testId: string;
    code: string;
    name: string;
    specimenType: string;
    /**
     * The released (final) result, or null. A preliminary result is never shown here.
     */
    result: LabResultView | null;
    /**
     * The released result replaced an earlier released version.
     */
    corrected: boolean;
    /**
     * Newest first. Patients and clinicians get released and superseded versions only; the laboratory gets every version.
     */
    versions: LabResultView[];
  }[];
}
/**
 * This interface was referenced by `IsanoMedLaboratoryVersion1`'s JSON-Schema
 * via the `definition` "LabSample".
 */
export interface LabSample {
  sampleId: string;
  orderId: string;
  /**
   * 'S' + YYMMDD + '-' + 6 hex characters.
   */
  sampleCode: string;
  specimenType: string;
  status: SampleStatus;
  rejectedReason: string | null;
  collectedBy: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  collectedAt: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  updatedAt: string;
}
/**
 * This interface was referenced by `IsanoMedLaboratoryVersion1`'s JSON-Schema
 * via the `definition` "LabSampleEvent".
 */
export interface LabSampleEvent {
  eventId: string;
  sampleId: string;
  fromStatus: SampleStatus | null;
  toStatus: SampleStatus;
  actorUserId: string | null;
  note: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
}
/**
 * The stored result version, returned by entering and discarding.
 *
 * This interface was referenced by `IsanoMedLaboratoryVersion1`'s JSON-Schema
 * via the `definition` "LabResult".
 */
export interface LabResult {
  resultId: string;
  itemId: string;
  version: number;
  value: string;
  unit: string | null;
  referenceRange: string | null;
  flag: ResultFlag | null;
  method: string;
  comment: string | null;
  correctionReason: string | null;
  status: ResultStatus;
  enteredBy: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  enteredAt: string;
  releasedBy: string | null;
  releasedAt: string | null;
  attachmentFileId?: string | null;
}
/**
 * This interface was referenced by `IsanoMedLaboratoryVersion1`'s JSON-Schema
 * via the `definition` "ResultReleased".
 */
export interface ResultReleased {
  result: LabResult;
  /**
   * True when this release gave every test on the order a released result and the order moved to completed.
   */
  orderCompleted: boolean;
}
/**
 * One released result of a test over time, oldest first. Only released versions.
 *
 * This interface was referenced by `IsanoMedLaboratoryVersion1`'s JSON-Schema
 * via the `definition` "ResultHistoryEntry".
 */
export interface ResultHistoryEntry {
  orderId: string;
  /**
   * Laboratory name.
   */
  laboratory: string;
  testName: string;
  value: string;
  unit: string | null;
  referenceRange: string | null;
  flag: ResultFlag | null;
  version: number;
  releasedAt: string | null;
}
/**
 * The laboratory view of one order: every result version, including preliminary and discarded ones, the patient name, date of birth and gender, and every sample event.
 *
 * This interface was referenced by `IsanoMedLaboratoryVersion1`'s JSON-Schema
 * via the `definition` "LabOrderDetail".
 */
export interface LabOrderDetail {
  orderId: string;
  patientUserId: string;
  laboratory: {
    facilityId: string;
    name: string;
    address: string | null;
    contactPhone: string | null;
  };
  orderedBy: Person;
  caseId: string | null;
  priority: "routine" | "urgent";
  /**
   * The doctor's note to the laboratory. Always null in the patient's own view.
   */
  clinicalNote: string | null;
  status: LabOrderStatus;
  decisionReason: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  updatedAt: string;
  samples: {
    sampleId: string;
    sampleCode: string;
    specimenType: string;
    status: SampleStatus;
    rejectedReason: string | null;
    /**
     * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
     */
    collectedAt: string;
  }[];
  tests: {
    itemId: string;
    testId: string;
    code: string;
    name: string;
    specimenType: string;
    /**
     * The released (final) result, or null. A preliminary result is never shown here.
     */
    result: LabResultView | null;
    /**
     * The released result replaced an earlier released version.
     */
    corrected: boolean;
    /**
     * Newest first. Patients and clinicians get released and superseded versions only; the laboratory gets every version.
     */
    versions: LabResultView[];
  }[];
  patient: {
    name: string;
    dateOfBirth: string | null;
    gender: string | null;
  };
  sampleEvents: LabSampleEvent[];
}
