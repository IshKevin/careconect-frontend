// Section 7. Shapes match careconect-bn/src/services/emergency.service.ts.

export type TriageLevel = 'information' | 'watch' | 'urgent' | 'emergency';
export type CaseLevel = Exclude<TriageLevel, 'information'>;
export type CaseStatus = 'open' | 'acknowledged' | 'escalated' | 'resolved' | 'cancelled';
export type SignalSource = 'sos' | 'intake' | 'checkin' | 'measurement';
export type NotificationStatus = 'accepted' | 'delivered' | 'failed' | 'skipped';

export const OPEN_STATUSES: CaseStatus[] = ['open', 'acknowledged', 'escalated'];

export const CANCEL_REASONS = {
  pressed_by_mistake: 'I pressed it by mistake',
  feeling_better: 'I feel better now',
  got_help_elsewhere: 'I got help another way',
  other: 'Another reason',
} as const;
export type CancelReason = keyof typeof CANCEL_REASONS;

export const CLOSE_OUTCOMES = {
  ambulance_dispatched: 'Ambulance sent',
  advised_to_go_to_hospital: 'Advised to go to hospital',
  reached_patient_safe: 'Reached patient, safe',
  could_not_reach: 'Could not reach patient',
  false_alarm: 'False alarm',
  referred_to_doctor: 'Referred to a doctor',
  other: 'Other',
} as const;
export type CloseOutcome = keyof typeof CLOSE_OUTCOMES;

export interface EmergencyInfo {
  emergencyNumber: string;
  advice: string;
}

export interface SosResult {
  caseId: string | null;
  level: TriageLevel;
  duplicate: boolean;
  emergencyNumber: string;
  advice: string | null;
}

export interface CaseLocation {
  latitude: number;
  longitude: number;
  accuracyM: number | null;
  capturedAt: string;
  receivedAt: string;
}

/** 'sent' means handed to the email provider; delivery is not yet confirmed. */
export type PatientContactStatus = 'sent' | 'delivered' | 'failed' | 'skipped';

export interface PatientCase {
  caseId: string;
  level: CaseLevel;
  status: CaseStatus;
  source: SignalSource;
  createdAt: string;
  acknowledged: boolean;
  acknowledgedAt: string | null;
  closedAt: string | null;
  outcome: CloseOutcome | null;
  cancelReason: CancelReason | null;
  locationShared: boolean;
  contacts: { name: string; status: PatientContactStatus; detail: string | null }[];
  cancelRequested?: boolean;
}

export interface LocationInput {
  latitude: number;
  longitude: number;
  accuracyM?: number;
  capturedAt?: string;
}

export interface ConsoleCase {
  caseId: string;
  patientName: string;
  level: CaseLevel;
  status: CaseStatus;
  source: SignalSource;
  ownerUserId: string | null;
  escalationTier: number;
  needsAttention: string | null;
  locationShared: boolean;
  createdAt: string;
  acknowledgedAt: string | null;
  closedAt: string | null;
}

export interface ConsoleCaseDetail {
  caseId: string;
  patientUserId: string;
  level: CaseLevel;
  status: CaseStatus;
  source: SignalSource;
  owner: { userId: string; name: string | null } | null;
  escalationTier: number;
  nextEscalationAt: string | null;
  needsAttention: string | null;
  location: CaseLocation | null;
  outcome: CloseOutcome | null;
  outcomeNotes: string | null;
  followUp: string | null;
  cancelReason: CancelReason | null;
  cancelNotes: string | null;
  createdAt: string;
  acknowledgedAt: string | null;
  closedAt: string | null;
  patient: {
    name: string;
    dateOfBirth: string | null;
    gender: string | null;
    phone: string | null;
    allergies: { name: string; severity: string | null; verification: string }[];
    conditions: { name: string; verification: string }[];
    contacts: { name: string; phone: string; relationship: string | null; verified: boolean }[];
  };
  signals: { source: SignalSource; level: TriageLevel; ruleSet: string | null; matchedRules: string[]; facts: Record<string, unknown>; createdAt: string }[];
  events: { type: string; actorUserId: string | null; actorName: string | null; data: Record<string, unknown>; createdAt: string }[];
  notifications: {
    recipientKind: 'contact' | 'responder';
    recipientName: string;
    channel: string;
    escalationTier: number | null;
    status: NotificationStatus;
    detail: string | null;
    createdAt: string;
    updatedAt: string;
  }[];
}

export interface Responder {
  userId: string;
  tier: 1 | 2;
  active: boolean;
  email: string;
  userType: string;
  firstName: string | null;
  lastName: string | null;
  updatedAt: string;
}

/** Plain-language labels for the console's attention flags. */
export const ATTENTION_LABEL: Record<string, string> = {
  no_responders: 'No responders on the roster were alerted',
  no_escalation_responders: 'No escalation responders to alert',
  delivery_failed: 'An alert could not be delivered',
  unacknowledged: 'Nobody has acknowledged this yet',
  alerting_failed: 'Alerts could not be sent',
};
