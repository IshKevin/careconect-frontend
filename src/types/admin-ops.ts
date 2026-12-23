import type { WorkWaiting } from './platform';
import type { RwandaDistrict } from '@/contracts/generated/common/common.v1';

// Shapes for the admin dashboard, facilities, refunds and reconciliation endpoints.

export type FacilityType = 'hospital' | 'clinic' | 'private_practice' | 'health_center' | 'pharmacy' | 'laboratory';
export type OrganizationStatus = 'pending' | 'active' | 'suspended' | 'closed';
export type OrganizationType = 'public' | 'private' | 'faith_based' | 'ngo' | 'other';
export type VerificationStatus = 'pending' | 'verified' | 'rejected' | 'suspended';
export type RefundStatus = 'pending' | 'approved' | 'processed' | 'rejected' | 'failed';

export interface AdminDashboard {
  users: {
    byType: Record<string, number>;
    total: number;
    newLast30Days: number;
    unverifiedEmails: number;
    suspended: number;
  };
  appointments: {
    byStatus: Record<string, number>;
    daily: { date: string; count: number }[];
  };
  invoices: {
    byStatus: Record<string, { count: number; amount: string }>;
    revenueDaily: { date: string; count: number; amount: string }[];
  };
  payments: {
    byStatus: Record<string, { count: number; amount: string }>;
  };
  refunds: {
    byStatus: Record<string, { count: number; amount: string }>;
    pendingApprovals: number;
  };
  sponsorship: {
    byStatus: Record<string, number>;
    activeWithMedicalAccess: number;
  };
  facilities: {
    byStatus: Record<string, number>;
    toReview: { facilityId: string; name: string; facilityType: string; createdAt: string }[];
  };
  /** AD01: what is waiting on an admin (older servers leave it out). */
  workWaiting?: WorkWaiting;
  reconciliation: {
    lastRunId: string;
    lastRunAt: string;
    status: string;
    mismatchCount: number;
    resolvedCount: number;
  } | null;
}

export interface Facility {
  facilityId: string;
  organizationId: string;
  organizationName?: string;
  organizationStatus?: OrganizationStatus;
  name: string;
  facilityType: FacilityType;
  registrationNumber: string;
  district: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  settlementAccountRef: string | null;
  verificationStatus: VerificationStatus;
  reviewNote?: string | null;
  suspensionReason?: string | null;
  suspendedAt?: string | null;
  doctorCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface FacilityCreateInput {
  organizationId: string;
  name: string;
  facilityType: FacilityType;
  registrationNumber: string;
  district?: RwandaDistrict;
  contactEmail?: string;
  contactPhone?: string;
}

export interface FacilitySettlement {
  facility: Facility;
  invoicedCount: number;
  paidGross: string;
  refunded: string;
  netSettlable: string;
  pendingInvoices: string;
  byDoctor: { doctorId: string; paidGross: string; refunded: string; net: string }[];
}

export interface Refund {
  refundId: string;
  invoiceId: string;
  transactionId: string;
  amount: string;
  currency: string;
  reason: string;
  status: RefundStatus;
  requestedBy: string;
  approvedBy: string | null;
  decisionNote: string | null;
  pesapalRefundRef: string | null;
  failureReason: string | null;
  createdAt: string;
  updatedAt: string;
  processedAt: string | null;
}

export interface ReconciliationFinding {
  type: string;
  reference: string;
  detail: string;
}

export interface ReconciliationRun {
  runId: string;
  triggeredBy: string;
  status: 'completed' | 'failed';
  startedAt: string;
  finishedAt: string | null;
  checkedTransactions: number;
  checkedInvoices: number;
  resolvedCount: number;
  mismatchCount: number;
  findings: ReconciliationFinding[];
  error: string | null;
}

// ---- PF07 organizations, PF09 departments, PF10 memberships ----

export interface Organization {
  organizationId: string;
  name: string;
  registrationNumber: string;
  organizationType: OrganizationType;
  status: OrganizationStatus;
  district: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  facilityCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface OrganizationCreateInput {
  name: string;
  registrationNumber: string;
  organizationType?: OrganizationType;
  district?: RwandaDistrict;
  contactEmail?: string;
  contactPhone?: string;
}

export type DepartmentStatus = 'active' | 'inactive';

export interface Department {
  departmentId: string;
  facilityId: string;
  name: string;
  code: string | null;
  status: DepartmentStatus;
  memberCount: number;
}

export type MembershipRole = 'facility_admin' | 'doctor' | 'nurse' | 'pharmacist' | 'lab_technician' | 'receptionist' | 'staff';
export type MembershipStatus = 'invited' | 'pending_approval' | 'active' | 'suspended' | 'removed';
export type MembershipAction = 'approve' | 'suspend' | 'reactivate' | 'remove';

export const MEMBERSHIP_ROLES: MembershipRole[] = ['facility_admin', 'doctor', 'nurse', 'pharmacist', 'lab_technician', 'receptionist', 'staff'];

export interface FacilityMember {
  membershipId: string;
  facilityId: string;
  userId: string;
  departmentId: string | null;
  departmentName: string | null;
  role: MembershipRole;
  status: MembershipStatus;
  statusReason: string | null;
  invitedAt: string | null;
  approvedAt: string | null;
  email: string;
  firstName: string | null;
  lastName: string | null;
  userType: string;
  accountStatus: string;
}

export interface MyMembership {
  membershipId: string;
  facilityId: string;
  facilityName: string;
  facilityType: FacilityType;
  facilityStatus: VerificationStatus;
  organizationName: string;
  organizationStatus: OrganizationStatus;
  departmentName: string | null;
  role: MembershipRole;
  status: MembershipStatus;
  givesAccess: boolean;
}

export interface FacilityDetail extends Omit<Facility, 'doctorCount'> {
  organizationStatus: OrganizationStatus;
}
