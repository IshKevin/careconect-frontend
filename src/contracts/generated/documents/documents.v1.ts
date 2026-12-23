/* Generated from isanomed-contracts by scripts/generate.mjs. Do not edit; change the schema and run `npm run generate`. */
/**
 * This interface was referenced by `IsanoMedDocumentsAndBackgroundJobsVersion1`'s JSON-Schema
 * via the `definition` "DocumentCategory".
 */
export type DocumentCategory =
  "lab_report" | "imaging" | "prescription" | "referral" | "discharge_summary" | "vaccination" | "insurance" | "other";

/**
 * Patient documents (PA08), licence and lab report files (PF18), and the admin view of background jobs (PF21). Files are uploaded as multipart/form-data with one file in the field "file" (PDF, JPEG or PNG, at most 10 MB by default) and downloaded as the file itself. See README.md in this folder.
 */
export interface IsanoMedDocumentsAndBackgroundJobsVersion1 {
  [k: string]: unknown | undefined;
}
/**
 * The text fields sent with the file when uploading a patient document (multipart: every value is text; sharedWithCareTeam is "true" or "false").
 *
 * This interface was referenced by `IsanoMedDocumentsAndBackgroundJobsVersion1`'s JSON-Schema
 * via the `definition` "DocumentUploadFields".
 */
export interface DocumentUploadFields {
  title: string;
  category: DocumentCategory;
  documentDate?: string | "";
  notes?: string;
  sharedWithCareTeam?: "true" | "false";
}
/**
 * This interface was referenced by `IsanoMedDocumentsAndBackgroundJobsVersion1`'s JSON-Schema
 * via the `definition` "PatientDocument".
 */
export interface PatientDocument {
  documentId: string;
  patientUserId: string;
  title: string;
  category: DocumentCategory;
  documentDate: string | null;
  notes: string | null;
  /**
   * Whether clinicians who care for the patient can see it. Chosen by the patient; off by default.
   */
  sharedWithCareTeam: boolean;
  uploadedBy: string | null;
  createdAt: string;
  updatedAt: string;
  file: StoredFile | null;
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
 * This interface was referenced by `IsanoMedDocumentsAndBackgroundJobsVersion1`'s JSON-Schema
 * via the `definition` "DocumentUpdateRequest".
 */
export interface DocumentUpdateRequest {
  title?: string;
  category?: DocumentCategory;
  documentDate?: string | null;
  notes?: string | null;
  sharedWithCareTeam?: boolean;
}
/**
 * This interface was referenced by `IsanoMedDocumentsAndBackgroundJobsVersion1`'s JSON-Schema
 * via the `definition` "DocumentDeleted".
 */
export interface DocumentDeleted {
  documentId: string;
  deleted: true;
}
/**
 * This interface was referenced by `IsanoMedDocumentsAndBackgroundJobsVersion1`'s JSON-Schema
 * via the `definition` "CredentialDocumentAttached".
 */
export interface CredentialDocumentAttached {
  credentialId: string;
  document: StoredFile;
}
/**
 * This interface was referenced by `IsanoMedDocumentsAndBackgroundJobsVersion1`'s JSON-Schema
 * via the `definition` "FacilityLicenceAttached".
 */
export interface FacilityLicenceAttached {
  facilityId: string;
  document: StoredFile;
}
/**
 * This interface was referenced by `IsanoMedDocumentsAndBackgroundJobsVersion1`'s JSON-Schema
 * via the `definition` "ResultFileAttached".
 */
export interface ResultFileAttached {
  resultId: string;
  attachment: StoredFile;
}
/**
 * This interface was referenced by `IsanoMedDocumentsAndBackgroundJobsVersion1`'s JSON-Schema
 * via the `definition` "JobOverview".
 */
export interface JobOverview {
  /**
   * redis: BullMQ with retries and kept failures. in-process: development timers.
   */
  backend: "redis" | "in-process";
  counts: {
    [k: string]: number | undefined;
  };
  schedules: {
    name: string;
    everySeconds: number;
  }[];
}
/**
 * This interface was referenced by `IsanoMedDocumentsAndBackgroundJobsVersion1`'s JSON-Schema
 * via the `definition` "JobSummary".
 */
export interface JobSummary {
  id: string | null;
  name: string;
  attemptsMade: number;
  attempts: number;
  failedReason: string | null;
  createdAt: string;
  finishedAt: string | null;
  /**
   * Ids only; jobs never carry health details.
   */
  data: {};
}
/**
 * This interface was referenced by `IsanoMedDocumentsAndBackgroundJobsVersion1`'s JSON-Schema
 * via the `definition` "JobRetried".
 */
export interface JobRetried {
  id: string;
  name: string;
  retried: true;
}
