// Section 5 (patient application) API types. They mirror careconect-bn/src/routes/patient-health.router.ts
// and are checked against isanomed-contracts in src/contracts/compat.ts.
import type { MeasurementTypeKey, WarningSignKey } from '@/contracts/generated/symptoms-measurements/symptoms-measurements.v1';

export type { MeasurementTypeKey, WarningSignKey };

export type ConsentPurpose = 'privacy_notice' | 'telemedicine' | 'ai_assistance' | 'research_analytics' | 'marketing';

export interface ConsentState {
  purpose: ConsentPurpose;
  title: string;
  description: string;
  enforced: string;
  withdrawable: boolean;
  currentVersion: string;
  status: 'granted' | 'withdrawn' | 'not_set';
  agreedVersion: string | null;
  recordedAt: string | null;
  needsReview: boolean;
}

export interface ConsentHistoryItem {
  consentId: string;
  purpose: ConsentPurpose;
  status: 'granted' | 'withdrawn';
  policyVersion: string;
  recordedAt: string;
}

export type ContactVerificationStatus = 'unverified' | 'pending' | 'verified' | 'declined';

export interface EmergencyContact {
  contactId: string;
  name: string;
  phone: string;
  email: string | null;
  relationship: string | null;
  isPrimary: boolean;
  verificationStatus: ContactVerificationStatus;
  verificationSentAt: string | null;
  verifiedAt: string | null;
}

export interface EmergencyContactInput {
  name: string;
  phone: string;
  email?: string | null;
  relationship?: string | null;
  isPrimary?: boolean;
}

export interface AccessEvent {
  id: string;
  at: string;
  who: string;
  role: string;
  what: string;
  outcome: 'allowed' | 'refused' | 'in progress';
}

/** 'unassessed': adult ranges are not applied to children (section 7, EM03). */
export type MeasurementFlag = 'normal' | 'low' | 'high' | 'urgent' | 'unassessed';

export interface MeasurementType {
  type: MeasurementTypeKey;
  label: string;
  units: string[];
  twoValues: boolean;
}

export interface Measurement {
  measurementId: string;
  type: string;
  label: string;
  value: number;
  value2: number | null;
  unit: string;
  flag: MeasurementFlag;
  measuredAt: string;
  /** import: from an approved app or device integration (PB07); see imported. */
  source: 'patient' | 'clinician' | 'device' | 'import';
  notes: string | null;
  imported?: {
    integration: string;
    device: string | null;
    app: string | null;
    deviceReadingId: string | null;
    receivedAt: string | null;
    quality: string | null;
    confidence: number | null;
  } | null;
  advice?: string | null;
  /** Set when an urgent reading opened or joined an emergency case. */
  emergencyCaseId?: string | null;
}

export interface MeasurementInput {
  type: MeasurementTypeKey;
  value: number;
  value2?: number;
  unit: string;
  measuredAt: string;
  notes?: string;
}

export type SymptomTrend = 'new' | 'better' | 'same' | 'worse';

export interface SymptomCheckin {
  checkinId: string;
  symptoms: string[];
  severity: number;
  startedOn: string | null;
  trend: SymptomTrend;
  warningSigns: string[];
  notes: string | null;
  createdAt: string;
  urgent?: boolean;
  advice?: string;
  /** Section 7: decided by the approved red-flag rules on the server. */
  triageLevel?: 'information' | 'watch' | 'urgent' | 'emergency';
  emergencyCaseId?: string | null;
  emergencyNumber?: string;
}

export interface SymptomInput {
  symptoms: string[];
  severity: number;
  startedOn?: string;
  trend: SymptomTrend;
  warningSigns?: WarningSignKey[];
  notes?: string;
}

export interface CarePlan {
  planId: string;
  title: string;
  status: 'active' | 'completed' | 'cancelled';
  version: number;
  goals: string[];
  instructions: string;
  reviewDate: string | null;
  changeNote: string | null;
  approvedAt: string;
  createdAt: string;
  updatedAt: string;
  doctorId: string;
  doctorSpecialty: string | null;
  doctorFirstName: string | null;
  doctorLastName: string | null;
}

export interface CarePlanVersion {
  version: number;
  goals: string[];
  instructions: string;
  reviewDate: string | null;
  changeNote: string | null;
  approvedAt: string;
}

export interface CarePlanInput {
  title?: string;
  goals: string[];
  instructions: string;
  reviewDate?: string | null;
  changeNote?: string;
}

export interface TimelineEvent {
  id: string;
  kind: 'appointment' | 'consultation' | 'measurement' | 'symptom_checkin' | 'care_plan' | 'condition' | 'allergy' | 'medication' | 'lifestyle';
  occurredAt: string;
  title: string;
  detail: string | null;
  source: string;
  link: string | null;
}

export interface TimelinePage {
  events: TimelineEvent[];
  nextBefore: string | null;
}

export interface PatientPreferences {
  preferredCommunicationMethod: 'email' | 'sms' | 'phone' | 'app_notification';
  appointmentReminderTiming: number;
  appointmentReminders: boolean;
  language: 'en' | 'rw' | 'fr';
  textSize: 'normal' | 'large' | 'larger';
  /** EM09: email verified contacts if the patient sends an SOS or an emergency is detected. */
  notifyContactsInEmergency: boolean;
  updatedAt: string | null;
}

export type RecordKind = 'allergy' | 'medication' | 'history';
