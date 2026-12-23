import type { CoPaymentRule } from '@/contracts/generated/payments/payments.v1';
// Section 13: care coordination and external integrations.
// Shapes match careconect-bn/src/routes/care-coordination.router.ts and the services it calls
// (integration-partner, insurance, claims, sponsor-verification, identity).

// ---- partners (CC09, CC12, CC13) ----
export type PartnerKind = 'insurance_eligibility' | 'identity' | 'emergency_dispatch';
export type PartnerChannel = 'api' | 'phone';
export type PartnerStatus = 'draft' | 'active' | 'suspended';

export const PARTNER_KINDS: Record<PartnerKind, string> = {
  insurance_eligibility: 'Insurance eligibility',
  identity: 'Identity checks',
  emergency_dispatch: 'Emergency responder',
};

export interface Partner {
  partnerId: string;
  kind: PartnerKind;
  name: string;
  channel: PartnerChannel;
  endpoint: string | null;
  /** The NAME of the server setting that holds the secret. Never the secret itself. */
  secretEnv: string | null;
  contactPhone: string | null;
  agreementReference: string | null;
  agreementApprovedAt: string | null;
  status: PartnerStatus;
  statusReason: string | null;
  /** true when the server has a value for secretEnv. */
  secretConfigured: boolean;
  createdAt: string;
}

export interface PartnerInput {
  kind?: PartnerKind;
  name?: string;
  channel?: PartnerChannel;
  endpoint?: string | null;
  secretEnv?: string | null;
  contactPhone?: string | null;
}

// ---- insurers (CC08) ----
export type InsurerKind = 'public' | 'community' | 'private' | 'other';
export const INSURER_KINDS: Record<InsurerKind, string> = {
  public: 'Public',
  community: 'Community (e.g. Mutuelle)',
  private: 'Private',
  other: 'Other',
};

export interface Insurer {
  insurerId: string;
  name: string;
  kind: InsurerKind;
  active: boolean;
  eligibilityPartnerId: string | null;
  eligibilityPartnerName: string | null;
  eligibilityIntegrationActive: boolean;
  /** cbhi: Mutuelle de Santé (community-based health insurance). */
  scheme?: string | null;
  /** DRAFT co-payment rule set by an admin; a suggestion only. */
  copayRule?: CoPaymentRule | null;
}

export interface InsurerInput {
  name: string;
  kind: InsurerKind;
  active?: boolean;
  eligibilityPartnerId?: string | null;
  copayRule?: CoPaymentRule | null;
}

// ---- coverages (CC08, CC09) ----
export type CoverageStatus = 'unverified' | 'verified' | 'not_eligible' | 'expired' | 'removed';
export type CoverageHolder = 'self' | 'family_member' | 'employer';
export const HOLDERS: Record<CoverageHolder, string> = { self: 'Me', family_member: 'A family member', employer: 'My employer' };

export const COVERAGE_STATUS_TEXT: Record<CoverageStatus, string> = {
  unverified: 'Not verified yet',
  verified: 'Verified',
  not_eligible: 'Not eligible',
  expired: 'Expired',
  removed: 'Removed',
};

export interface Coverage {
  coverageId: string;
  patientUserId: string;
  patientName: string | null;
  insurerId: string | null;
  insurerName: string | null;
  insurerListed: boolean;
  memberNumber: string;
  policyNumber: string | null;
  groupNumber: string | null;
  holder: CoverageHolder;
  // Mutuelle de Santé only: as written on the card, checked by facility staff.
  scheme?: string | null;
  householdHeadName?: string | null;
  coverageYear?: string | null;
  validFrom: string | null;
  validTo: string | null;
  status: CoverageStatus;
  /** The check that verified it. Never "verified" without it. */
  verification: {
    verificationId: string;
    source: 'manual' | 'integration';
    method: string;
    partnerName: string | null;
    checkedAt: string | null;
    coveredFrom: string | null;
    coveredTo: string | null;
    reference: string | null;
  } | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface CoverageInput {
  insurerId: string;
  memberNumber: string;
  policyNumber?: string;
  groupNumber?: string;
  holder?: CoverageHolder;
  /** On PATCH, null clears the date and leaving it out keeps it. */
  validFrom?: string | null;
  validTo?: string | null;
}

export type CheckResult = 'eligible' | 'not_eligible' | 'unknown' | 'error';
export type CheckMethod = 'phone' | 'insurer_portal' | 'card_seen' | 'letter';
export const CHECK_METHODS: Record<CheckMethod, string> = {
  phone: 'Phoned the insurer',
  insurer_portal: 'Insurer’s website or portal',
  card_seen: 'Saw the insurance card',
  letter: 'Letter from the insurer',
};
export const METHOD_TEXT: Record<string, string> = { ...CHECK_METHODS, integration: 'Asked the insurer’s system' };

export interface CoverageCheck {
  verificationId: string;
  source: 'manual' | 'integration';
  method: string;
  partnerName: string | null;
  result: CheckResult;
  coveredFrom: string | null;
  coveredTo: string | null;
  reference: string | null;
  note: string | null;
  checkedBy: string | null;
  checkedAt: string | null;
}

export interface ManualCheckInput {
  method: CheckMethod;
  result: 'eligible' | 'not_eligible' | 'unknown';
  coveredFrom?: string;
  coveredTo?: string;
  reference?: string;
  note?: string;
}

export interface CheckOutcome {
  verificationId: string;
  result: CheckResult;
  coverage: Coverage;
}

// ---- claims (CC10) ----
export type ClaimStatus = 'draft' | 'submitted' | 'acknowledged' | 'approved' | 'partially_approved' | 'rejected' | 'paid' | 'cancelled';
export const CLAIM_STATUSES: ClaimStatus[] = ['draft', 'submitted', 'acknowledged', 'approved', 'partially_approved', 'rejected', 'paid', 'cancelled'];

export interface Claim {
  claimId: string;
  claimNumber: string;
  invoiceId: string;
  invoiceNumber: string;
  invoiceTotal: string | null;
  invoiceStatus: string;
  invoiceDate: string | null;
  facilityId: string | null;
  coverageId: string;
  insurerName: string | null;
  memberNumber: string;
  patientUserId: string;
  patientName: string | null;
  amountClaimed: string | null;
  amountApproved: string | null;
  amountPaid: string | null;
  status: ClaimStatus;
  insurerReference: string | null;
  decisionNote: string | null;
  submittedAt: string | null;
  decidedAt: string | null;
  paidAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface ClaimEvent {
  action: string;
  fromStatus: string | null;
  toStatus: string | null;
  detail: Record<string, unknown> | null;
  actorUserId: string | null;
  at: string | null;
}

export interface ClaimDetail extends Claim {
  events: ClaimEvent[];
}

export type ClaimAction =
  | { action: 'submit'; insurerReference: string }
  | { action: 'acknowledge'; note?: string }
  | { action: 'approve'; amountApproved: number; note?: string }
  | { action: 'reject'; note: string }
  | { action: 'record_payment'; amountPaid: number; note?: string }
  | { action: 'cancel'; note: string };

/** Which actions each claim status allows (the server checks the same). */
export const CLAIM_ACTIONS_FROM: Record<ClaimAction['action'], ClaimStatus[]> = {
  submit: ['draft'],
  acknowledge: ['submitted'],
  approve: ['submitted', 'acknowledged'],
  reject: ['submitted', 'acknowledged'],
  record_payment: ['approved', 'partially_approved', 'paid'],
  cancel: ['draft', 'submitted', 'acknowledged'],
};

export interface ClaimableInvoice {
  invoiceId: string;
  invoiceNumber: string;
  total: string | null;
  status: string;
  invoiceDate: string;
  facilityId: string | null;
}

export interface ClaimReconciliation {
  claims: number;
  totals: { claimed: string; approved: string; paid: string };
  problems: { claimNumber: string; claimId: string; invoiceNumber: string; problem: string }[];
}

// ---- sponsors (CC04) ----
export type SponsorStatus = 'unverified' | 'pending' | 'verified' | 'rejected' | 'suspended';
export type SponsorType = 'individual' | 'organization';

export const SPONSOR_STATUS_TEXT: Record<SponsorStatus, string> = {
  unverified: 'Not verified',
  pending: 'Waiting for review',
  verified: 'Verified',
  rejected: 'Not accepted',
  suspended: 'Suspended',
};

export interface SponsorProfile {
  userId: string;
  sponsorType: SponsorType;
  organizationName: string | null;
  registrationNumber: string | null;
  country: string | null;
  evidenceReference: string | null;
  status: SponsorStatus;
  submittedAt: string | null;
  decidedAt: string | null;
  decisionNote: string | null;
}

export interface SponsorProfileInput {
  sponsorType: SponsorType;
  organizationName?: string;
  registrationNumber?: string;
  country?: string;
  evidenceReference?: string;
}

export interface SponsorQueueRow extends SponsorProfile {
  email: string;
  name: string | null;
  activeLinks: number;
}

export interface SponsorHistoryEntry {
  action: string;
  toStatus: SponsorStatus;
  note: string | null;
  actorUserId: string | null;
  at: string | null;
}

export type SponsorDecision = 'verify' | 'reject' | 'suspend' | 'reinstate';
export const SPONSOR_DECISIONS_FROM: Record<SponsorDecision, SponsorStatus[]> = {
  verify: ['pending'],
  reject: ['pending'],
  suspend: ['verified', 'pending', 'unverified'],
  reinstate: ['suspended'],
};

// ---- identity (CC12) ----
export type DocumentType = 'national_id' | 'passport' | 'refugee_id';
export const DOCUMENT_TYPES: Record<DocumentType, string> = { national_id: 'National ID', passport: 'Passport', refugee_id: 'Refugee ID' };

export interface IdentityCheck {
  verificationId: string;
  userId: string;
  documentType: DocumentType;
  /** Only the last four characters are ever returned. */
  documentLast4: string;
  source: 'manual' | 'integration';
  partnerName: string | null;
  result: 'verified' | 'not_matched' | 'error';
  reference: string | null;
  note: string | null;
  checkedBy: string | null;
  checkedAt: string | null;
  revokedAt: string | null;
  revokeReason: string | null;
}

export interface IdentityDetail {
  status: 'verified' | 'not_verified' | 'not_checked';
  latestResult: IdentityCheck['result'] | null;
  verifiedAt: string | null;
  source: 'manual' | 'integration' | null;
  partnerName: string | null;
  documentType: DocumentType | null;
  documentLast4: string | null;
  checks: IdentityCheck[];
}

export interface ManualIdentityInput {
  documentType: DocumentType;
  documentNumber: string;
  result: 'verified' | 'not_matched';
  reference?: string;
  note?: string;
}

export interface ProviderIdentityInput {
  documentType: DocumentType;
  documentNumber: string;
  partnerId: string;
}
