// Section 9: facility workspace. Shapes as the API returns them (careconect-bn facility routes).
import type { FacilityType, MembershipRole, OrganizationStatus, OrganizationType, VerificationStatus } from './admin-ops';
import type { RwandaDistrict } from '@/contracts/generated/common/common.v1';

export type Weekday = '0' | '1' | '2' | '3' | '4' | '5' | '6';
export type OpeningHours = Partial<Record<Weekday, { open: string; close: string }>>;
export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export interface AccessReviewStatus {
  intervalDays: number;
  lastCompletedAt: string | null;
  dueAt: string | null;
  overdue: boolean;
  openReviewId: string | null;
}

export type WorkspaceRole = MembershipRole | 'platform_admin';

export interface FacilityProfile {
  facilityId: string;
  organizationId: string;
  organizationName?: string;
  organizationStatus: OrganizationStatus;
  name: string;
  facilityType: FacilityType;
  registrationNumber: string;
  district: string | null;
  address: string | null;
  latitude: string | null;
  longitude: string | null;
  openingHours: OpeningHours | null;
  description: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  verificationStatus: VerificationStatus;
  reviewNote: string | null;
  reviewedAt: string | null;
  suspensionReason: string | null;
  suspendedAt: string | null;
  myRole: WorkspaceRole | null;
  accessReview?: AccessReviewStatus;
  // Section 10: pharmacies and laboratories.
  licenceNumber?: string | null;
  licenceIssuer?: string | null;
  licenceExpiresOn?: string | null;
  licenceDocumentRef?: string | null;
  offersCollection?: boolean;
  offersDelivery?: boolean;
  deliveryDistricts?: string[] | null;
  // Rwanda: the province follows from the district; sector, cell and village are free text for now.
  province?: string | null;
  sector?: string | null;
  cell?: string | null;
  village?: string | null;
}

export interface ProfileInput {
  district?: RwandaDistrict | null;
  sector?: string | null;
  cell?: string | null;
  village?: string | null;
  address?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  openingHours?: OpeningHours | null;
  description?: string | null;
  contactEmail?: string | null;
  contactPhone?: string | null;
  offersCollection?: boolean;
  offersDelivery?: boolean;
  deliveryDistricts?: RwandaDistrict[] | null;
}

// ---- FA01 registration ----
export interface RegistrationInput {
  organizationName: string;
  organizationRegistrationNumber: string;
  organizationType: OrganizationType;
  facilityName: string;
  facilityType: FacilityType;
  facilityRegistrationNumber: string;
  district?: RwandaDistrict;
  address?: string;
  contactEmail?: string;
  contactPhone?: string;
  description?: string;
  licenceNumber?: string;
  licenceIssuer?: string;
  licenceExpiresOn?: string;
  licenceDocumentRef?: string;
}

export interface MyRegistration {
  facilityId: string;
  name: string;
  facilityType: FacilityType;
  registrationNumber: string;
  verificationStatus: VerificationStatus;
  reviewNote: string | null;
  reviewedAt: string | null;
  createdAt: string;
  organizationName: string;
  organizationStatus: OrganizationStatus;
}

export interface PendingRegistration extends Omit<FacilityProfile, 'myRole' | 'accessReview' | 'organizationStatus'> {
  createdAt: string;
  organizationName: string;
  organizationRegistrationNumber: string;
  organizationStatus: OrganizationStatus;
  registrantEmail: string | null;
  registrantFirstName: string | null;
  registrantLastName: string | null;
}

// ---- FA06 services ----
export type ServiceStatus = 'draft' | 'pending_approval' | 'approved' | 'rejected' | 'retired';
export type ServiceMode = 'in_person' | 'telemedicine';

export interface FacilityService {
  serviceId: string;
  facilityId: string;
  departmentId: string | null;
  departmentName: string | null;
  facilityName?: string;
  name: string;
  code: string | null;
  description: string | null;
  specialty: string | null;
  mode: ServiceMode;
  durationMinutes: number;
  price: string;
  status: ServiceStatus;
  reviewNote: string | null;
  reviewedAt: string | null;
  updatedAt: string;
}

export interface ServiceInput {
  name: string;
  code?: string | null;
  description?: string | null;
  specialty?: string | null;
  mode?: ServiceMode;
  durationMinutes?: number;
  price?: number;
  departmentId?: string | null;
}

// ---- FA05 schedules ----
export type ScheduleStatus = 'proposed' | 'approved' | 'rejected' | 'retired';

export interface FacilitySchedule {
  scheduleId: string;
  facilityId: string;
  membershipId: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  slotMinutes: number;
  status: ScheduleStatus;
  reviewNote: string | null;
  userId: string;
  role: MembershipRole;
  memberName: string | null;
}

export interface ScheduleInput {
  membershipId: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  slotMinutes?: number;
}

// ---- FA07 appointments ----
export type AppointmentStatus = 'scheduled' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled' | 'rescheduled' | 'no_show';
export type QueueStatus = 'waiting' | 'called' | 'in_service' | 'done' | 'left';

export interface FacilityAppointment {
  appointmentId: string;
  scheduledDate: string;
  scheduledTime: string;
  appointmentStatus: AppointmentStatus;
  appointmentType: string;
  cancellationReason: string | null;
  fee: string;
  patient: { userId: string; name: string | null; phoneNumber: string | null };
  doctor: { doctorId: string; name: string | null };
  service: { serviceId: string; name: string } | null;
  department: { departmentId: string; name: string } | null;
  queue: { entryId: string; status: QueueStatus; checkedInAt: string } | null;
}

export type AppointmentAction = 'confirm' | 'cancel' | 'no-show' | 'check-in';

// ---- FA08 queue ----
export type QueueAction = 'call' | 'requeue' | 'start' | 'finish' | 'left';

export interface QueueEntry {
  entryId: string;
  appointmentId: string;
  status: QueueStatus;
  checkedInAt: string;
  calledAt: string | null;
  position: number | null;
  waitingMinutes: number;
  scheduledTime: string;
  patientName: string | null;
  owner: { membershipId: string; userId: string; role: MembershipRole; name: string | null };
  isMine: boolean;
  departmentName: string | null;
  serviceName: string | null;
}

// ---- FA09 workload ----
export interface WorkloadRow {
  departmentId: string | null;
  name: string;
  appointments: number;
  byStatus: Record<string, number>;
  waiting: number;
  called: number;
  inService: number;
  done: number;
  left: number;
  activeStaff: number;
}
export interface Workload {
  date: string;
  departments: WorkloadRow[];
  totalAppointments: number;
  reconciles: boolean;
}

// ---- FA10 performance ----
export interface PerformanceFigures {
  booked: number;
  completed: number;
  noShow: number;
  cancelled: number;
  attendanceRate: number | null;
  averageWaitMinutes: number | null;
  medianWaitMinutes: number | null;
  suppressed: boolean;
}
export interface PerformanceReport {
  from: string;
  to: string;
  minimumGroupSize: number;
  facility: PerformanceFigures;
  departments: (PerformanceFigures & { departmentId: string | null; name: string })[];
}

// ---- FA11 billing ----
export interface BillingInvoice {
  invoiceId: string;
  invoiceNumber: string;
  invoiceDate: string;
  status: string;
  total: string;
  paidAt: string | null;
  serviceName: string | null;
  doctorName: string | null;
  patientName: string | null;
  refunded: string;
  patientId?: string;
  /** Set when staff split the bill with an insurer (Mutuelle de Santé, RSSB, private). */
  insurerShare?: string | null;
  patientShare?: string | null;
}
export interface FacilityBilling {
  facility: { facilityId: string; name: string; settlementAccountRef: string | null };
  invoices: BillingInvoice[];
  totals: { count: number; paidGross: string; refunded: string; net: string; pending: string; other: string };
}

// ---- FA12 notices ----
export interface MyNotice {
  notificationId: string;
  facilityId: string;
  facilityName: string;
  kind: string;
  title: string;
  body: string;
  link: string | null;
  createdAt: string;
  readAt: string | null;
}
export interface SentNotice {
  notificationId: string;
  kind: string;
  title: string;
  recipientUserId: string;
  recipientEmail: string;
  emailStatus: 'pending' | 'accepted' | 'delivered' | 'failed' | 'skipped';
  emailDetail: string | null;
  readAt: string | null;
  createdAt: string;
}

// ---- FA13 access reviews ----
export interface AccessReview {
  reviewId: string;
  facilityId: string;
  startedBy: string | null;
  startedAt: string;
  completedBy: string | null;
  completedAt: string | null;
  notes: string | null;
}
export interface AccessReviewItem {
  reviewId: string;
  membershipId: string;
  userId: string;
  roleAtReview: MembershipRole;
  statusAtReview: string;
  decision: 'keep' | 'remove' | null;
  note: string | null;
  decidedAt: string | null;
  name: string | null;
  email: string;
  currentRole: MembershipRole;
  currentStatus: string;
  lastLoginAt: string | null;
  isYou: boolean;
}

// ---- FA14 audit ----
export interface FacilityAuditEvent {
  id: string;
  timestamp: string;
  action: string;
  actor: { userId: string | null; name: string | null; role: string | null };
  outcome: string | null;
  statusCode: number | null;
  target: Partial<Record<string, string>> | null;
  changes: Record<string, { from: unknown; to: unknown }> | null;
}

// ---- public directory (patient booking) ----
export interface DirectoryService {
  serviceId: string;
  name: string;
  specialty: string | null;
  mode: ServiceMode;
  durationMinutes: number;
  price: string;
  departmentName: string | null;
  doctors?: { doctorId: string; name: string; specialty: string }[];
}
export interface DirectoryFacility {
  facilityId: string;
  name: string;
  facilityType: FacilityType;
  district: string | null;
  address: string | null;
  latitude: string | null;
  longitude: string | null;
  openingHours: OpeningHours | null;
  description: string | null;
  contactPhone: string | null;
  organizationName: string;
  services: DirectoryService[];
}
