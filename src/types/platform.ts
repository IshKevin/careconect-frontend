// Section 11 (platform administration) shapes, as the API returns them.

// The admin feature catalogue (physician demo, decision 4): every patient-facing feature can be switched
// off and priced. The first six are the original AD14 switches.
export const FEATURE_KEYS = [
  'facility_booking', 'pharmacy_orders', 'pharmacy_delivery', 'lab_ordering', 'patient_messaging', 'support_tickets',
  'doctor_booking', 'doctor_search', 'facility_directory', 'screening_programmes', 'symptom_intake', 'video_visits',
  'isano_companion', 'treatment_requests', 'medicine_refills', 'medicine_reminders', 'insurance_cover', 'online_payments',
  'care_plans', 'data_export', 'health_timeline', 'lab_results_view', 'patient_documents', 'record_corrections',
  'emergency_help', 'device_readings', 'health_education', 'health_readings', 'symptom_diary', 'wellbeing_checkins',
] as const;
export type FeatureKey = (typeof FEATURE_KEYS)[number];
export type Features = Record<FeatureKey, boolean>;
export const AUDIENCE_TYPES = ['patient', 'doctor', 'nurse', 'staff', 'admin', 'super_admin'] as const;

export interface FeatureFlag {
  key: FeatureKey;
  description: string;
  enabled: boolean;
  audience: string[] | null;
  version: number;
  updatedBy: string | null;
  updatedAt: string;
}
export interface FeatureFlagChange {
  changeId: string;
  key: FeatureKey;
  version: number;
  enabled: boolean;
  audience: string[] | null;
  previousEnabled: boolean | null;
  previousAudience: string[] | null;
  reason: string;
  revertsChangeId: string | null;
  changedBy: string | null;
  changedAt: string;
}

export interface SettingsChange {
  changeId?: string;
  changes: Record<string, { from: unknown; to: unknown }>;
  reason: string | null;
  stepUp: boolean;
  changedBy: string | null;
  changedAt: string;
}

export interface AiConfiguration {
  service: {
    configured: boolean;
    reachable: boolean;
    latencyMs?: number;
    error?: string;
    model?: string;
    schemaVersion?: string;
    configVersion?: string;
    symptomVocabulary?: { version?: string; status?: string; loaded?: boolean };
  };
  capabilities: { capability: 'extract' | 'interview' | 'summary'; enabledHere: boolean; enabledOnService: boolean | null; promptVersion: string | null }[];
  usage: {
    days: number;
    configured: boolean;
    byCapability: { capability: string; status: string; count: number; avgLatencyMs: number; rejectedItems: number }[];
    errors: { capability: string; errorCode: string | null; count: number }[];
    intakes: { status: string; mode: string; count: number }[];
  };
}

export type ReleaseState = 'approved' | 'draft_allowed' | 'draft_refused' | 'approved_without_record' | 'retired' | 'missing';
export interface ClinicalRelease {
  draftsAllowed: boolean;
  environment: string;
  content: {
    key: string;
    label: string;
    configured: string;
    status: string;
    state: ReleaseState;
    inUse: boolean;
    fingerprint: string | null;
    approval: { approvedBy?: string; role?: string; approvedOn?: string; scope?: string } | null;
    versions: { version: string; status: string; approved: boolean }[];
  }[];
  warnings: string[];
}

export type CheckState = 'ok' | 'degraded' | 'down' | 'not_configured' | 'off';
export interface ServiceAlert {
  alertId: string;
  checkKey: string;
  status: 'firing' | 'resolved';
  detail: string | null;
  notifiedCount: number;
  startedAt: string;
  resolvedAt: string | null;
}
export interface MonitoringOverview {
  overall: CheckState;
  checkedAt: string;
  checks: { key: string; label: string; state: CheckState; detail: string; latencyMs?: number }[];
  firing: ServiceAlert[];
  alertWorker: { intervalSeconds: number };
}

export const TICKET_CATEGORIES = ['account', 'appointment', 'payment', 'pharmacy', 'laboratory', 'technical', 'facility', 'other'] as const;
export const TICKET_PRIORITIES = ['low', 'normal', 'high', 'urgent'] as const;
export type TicketStatus = 'open' | 'in_progress' | 'waiting_on_requester' | 'resolved' | 'closed';
export type TicketPriority = (typeof TICKET_PRIORITIES)[number];

export interface MyTicketRow { ticketId: string; number: number; subject: string; category: string; status: TicketStatus; updatedAt: string }
export interface MyTicket {
  ticketId: string;
  number: number;
  subject: string;
  description: string;
  category: string;
  status: TicketStatus;
  outcome: string | null;
  createdAt: string;
  updatedAt: string;
  resolvedAt: string | null;
  events: { kind: string; fromStatus: string | null; toStatus: string | null; message: string | null; fromSupport: boolean; at: string }[];
}
export interface QueueTicket {
  ticketId: string;
  number: number;
  subject: string;
  category: string;
  priority: TicketPriority;
  status: TicketStatus;
  requester: { userId: string; name: string | null; email: string };
  owner: { userId: string; name: string | null } | null;
  createdAt: string;
  updatedAt: string;
}
export interface TicketDetail extends Omit<QueueTicket, 'requester'> {
  description: string;
  outcome: string | null;
  resolvedAt: string | null;
  ownerUserId: string | null;
  requester: { userId: string; name: string | null; email?: string; userType?: string };
  events: { eventId?: string; kind: string; visibility: 'public' | 'internal'; message: string | null; fromStatus: string | null; toStatus: string | null; actorName: string | null; createdAt: string }[];
}
export interface TicketCounts { open: number; unassigned: number; urgent: number }

export const INCIDENT_CATEGORIES = ['clinical', 'ai', 'medication', 'emergency', 'laboratory', 'data_privacy', 'technical', 'other'] as const;
export const INCIDENT_SEVERITIES = ['low', 'moderate', 'major', 'critical'] as const;
export type IncidentSeverity = (typeof INCIDENT_SEVERITIES)[number];
export type IncidentStatus = 'reported' | 'investigating' | 'actions_pending' | 'resolved' | 'closed';

export interface IncidentInput {
  title: string;
  description: string;
  category: (typeof INCIDENT_CATEGORIES)[number];
  severity: IncidentSeverity;
  patientUserId?: string;
  occurredAt?: string;
  ownerUserId?: string;
}
export interface MyIncident { incidentId: string; number: number; title: string; category: string; severity: IncidentSeverity; status: IncidentStatus; createdAt: string; resolvedAt: string | null }
export interface IncidentRow {
  incidentId: string;
  number: number;
  title: string;
  category: string;
  severity: IncidentSeverity;
  status: IncidentStatus;
  owner: { userId: string; name: string | null } | null;
  reportedBy: { userId: string; name: string | null } | null;
  hasPatient: boolean;
  createdAt: string;
  updatedAt: string;
}
export interface IncidentDetail {
  incidentId: string;
  number: number;
  title: string;
  description: string;
  category: string;
  severity: IncidentSeverity;
  status: IncidentStatus;
  ownerUserId: string | null;
  ownerName: string | null;
  reportedBy: string | null;
  reportedByName: string | null;
  patientUserId: string | null;
  patientName: string | null;
  sourceKind: string | null;
  sourceRef: string | null;
  occurredAt: string | null;
  rootCause: string | null;
  actions: string | null;
  resolution: string | null;
  createdAt: string;
  updatedAt: string;
  resolvedAt: string | null;
  events: { eventId?: string; kind: string; fromStatus: string | null; toStatus: string | null; note: string | null; actorName: string | null; createdAt: string }[];
}
export interface IncidentCounts { open: Partial<Record<IncidentSeverity, number>>; untriaged: number }

export interface WorkWaiting {
  credentials: number;
  facilityRegistrations: number;
  facilityServices: number;
  labTests: number;
  refunds: number;
  supportTickets: TicketCounts;
  incidents: IncidentCounts;
  serviceAlerts: { alertId: string; checkKey: string; detail: string | null; startedAt: string }[];
  /** Section 13 (older servers leave these out). */
  insuranceVerifications?: number;
  openClaims?: number;
  /** Section 14: failed messages nobody has dealt with yet (older servers leave it out). */
  failedMessages?: number;
}

export interface AdminPerson { userId: string; email: string; userType: string; name: string }

// IN09: suspicious access found in the audit log.
export interface SecurityEvent {
  eventId: string;
  kind: 'password_guessing' | 'many_lockouts' | 'repeated_access_denied' | 'bulk_record_access' | string;
  severity: 'medium' | 'high';
  subjectKey: string;
  userId: string | null;
  ipAddress: string | null;
  detail: string;
  observations: number;
  firstSeenAt: string;
  lastSeenAt: string;
  status: 'open' | 'acknowledged';
  acknowledgedBy: string | null;
  acknowledgedAt: string | null;
  note: string | null;
  notifiedCount: number;
}
export interface SecurityEventList {
  events: SecurityEvent[];
  thresholds: Record<string, number>;
}
