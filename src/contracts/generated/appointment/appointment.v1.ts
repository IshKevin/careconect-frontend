/* Generated from isanomed-contracts by scripts/generate.mjs. Do not edit; change the schema and run `npm run generate`. */
/**
 * This interface was referenced by `IsanoMedDoctorsAvailabilityAndAppointmentsVersion1`'s JSON-Schema
 * via the `definition` "AppointmentType".
 */
export type AppointmentType = "consultation" | "follow_up" | "emergency" | "telemedicine" | "routine_checkup";
/**
 * This interface was referenced by `IsanoMedDoctorsAvailabilityAndAppointmentsVersion1`'s JSON-Schema
 * via the `definition` "AppointmentStatus".
 */
export type AppointmentStatus =
  "scheduled" | "confirmed" | "in_progress" | "completed" | "cancelled" | "rescheduled" | "no_show";
/**
 * A doctor's specialty as stored. Free text in practice: doctors type it on their clinical profile, and older data uses names like 'General Practice'. The search filter and doctor registration accept only the codes in SpecialtyCode.
 *
 * This interface was referenced by `IsanoMedDoctorsAvailabilityAndAppointmentsVersion1`'s JSON-Schema
 * via the `definition` "Specialty".
 */
export type Specialty = string;
/**
 * A time of day in Kigali, HH:MM:SS.
 *
 * This interface was referenced by `IsanoMedDoctorsAvailabilityAndAppointmentsVersion1`'s JSON-Schema
 * via the `definition` "SlotTime".
 */
export type SlotTime = string;
/**
 * The specialty codes doctor registration and the search filter accept.
 *
 * This interface was referenced by `IsanoMedDoctorsAvailabilityAndAppointmentsVersion1`'s JSON-Schema
 * via the `definition` "SpecialtyCode".
 */
export type SpecialtyCode =
  | "general_medicine"
  | "cardiology"
  | "dermatology"
  | "endocrinology"
  | "gastroenterology"
  | "neurology"
  | "oncology"
  | "orthopedics"
  | "pediatrics"
  | "psychiatry"
  | "radiology"
  | "surgery"
  | "gynecology"
  | "ophthalmology"
  | "ent"
  | "urology"
  | "emergency_medicine"
  | "family_medicine"
  | "internal_medicine"
  | "other";

/**
 * Finding a doctor, their weekly availability and open times, and booking, moving, cancelling, listing and completing appointments (/doctors, /schedule, /appointments). See README.md in this folder.
 */
export interface IsanoMedDoctorsAvailabilityAndAppointmentsVersion1 {
  [k: string]: unknown | undefined;
}
/**
 * This interface was referenced by `IsanoMedDoctorsAvailabilityAndAppointmentsVersion1`'s JSON-Schema
 * via the `definition` "AppointmentFacility".
 */
export interface AppointmentFacility {
  facilityId: string;
  name: string | null;
  status: "pending" | "verified" | "rejected" | "suspended" | null;
}
/**
 * This interface was referenced by `IsanoMedDoctorsAvailabilityAndAppointmentsVersion1`'s JSON-Schema
 * via the `definition` "AppointmentServiceRef".
 */
export interface AppointmentServiceRef {
  serviceId: string;
  name: string | null;
}
/**
 * This interface was referenced by `IsanoMedDoctorsAvailabilityAndAppointmentsVersion1`'s JSON-Schema
 * via the `definition` "AppointmentBookRequest".
 */
export interface AppointmentBookRequest {
  doctorId: string;
  /**
   * Today or later.
   */
  scheduledDate: string;
  /**
   * HH:MM:SS; must be one of the open times for that date.
   */
  scheduledTime: string;
  /**
   * Book a facility's approved service; the doctor must work there. Refused while facility booking is switched off.
   */
  serviceId?: string;
  appointmentType?: "consultation" | "follow_up" | "emergency" | "telemedicine" | "routine_checkup";
  /**
   * A parent, guardian or caregiver (PD10) booking for a person they care for. Defaults to the signed-in user.
   */
  patientUserId?: string;
  /**
   * BOOK-1: who pays. A patient booking without it is refused (400).
   */
  payerType: "private" | "insured" | "mutuelle";
  /**
   * Required when payerType is insured. Not used for mutuelle (the CBHI scheme is set by the API).
   */
  insurerId?: string;
  /**
   * Insurance or mutuelle member number. Required when payerType is insured.
   */
  memberNumber?: string;
}
/**
 * This interface was referenced by `IsanoMedDoctorsAvailabilityAndAppointmentsVersion1`'s JSON-Schema
 * via the `definition` "DoctorBookRequest".
 */
export interface DoctorBookRequest {
  /**
   * The patient's user id; must already be in the doctor's care.
   */
  patientId: string;
  /**
   * Today or later.
   */
  scheduledDate: string;
  scheduledTime: string;
  appointmentType?: "consultation" | "follow_up" | "emergency" | "telemedicine" | "routine_checkup";
}
/**
 * This interface was referenced by `IsanoMedDoctorsAvailabilityAndAppointmentsVersion1`'s JSON-Schema
 * via the `definition` "RescheduleRequest".
 */
export interface RescheduleRequest {
  /**
   * Today or later.
   */
  scheduledDate: string;
  scheduledTime: string;
}
/**
 * This interface was referenced by `IsanoMedDoctorsAvailabilityAndAppointmentsVersion1`'s JSON-Schema
 * via the `definition` "CancelRequest".
 */
export interface CancelRequest {
  reason?: string;
}
/**
 * Allowed moves: scheduled/rescheduled → confirmed, in_progress, cancelled, no_show; confirmed → in_progress, cancelled, no_show; in_progress → completed, cancelled.
 *
 * This interface was referenced by `IsanoMedDoctorsAvailabilityAndAppointmentsVersion1`'s JSON-Schema
 * via the `definition` "AppointmentStatusRequest".
 */
export interface AppointmentStatusRequest {
  appointmentStatus: AppointmentStatus;
}
/**
 * This interface was referenced by `IsanoMedDoctorsAvailabilityAndAppointmentsVersion1`'s JSON-Schema
 * via the `definition` "AdminAppointmentUpdateRequest".
 */
export interface AdminAppointmentUpdateRequest {
  appointmentType?: AppointmentType;
  appointmentStatus?: AppointmentStatus;
  /**
   * Today or later.
   */
  scheduledDate?: string;
  scheduledTime?: string;
  consultationFee?: string;
}
/**
 * One appointment, as returned after booking, moving, cancelling or a status change.
 *
 * This interface was referenced by `IsanoMedDoctorsAvailabilityAndAppointmentsVersion1`'s JSON-Schema
 * via the `definition` "Appointment".
 */
export interface Appointment {
  appointmentId: string;
  /**
   * The patient's user id.
   */
  patientId: string;
  /**
   * The doctor record id (not the doctor's user id).
   */
  doctorId: string;
  appointmentType: AppointmentType;
  appointmentStatus: AppointmentStatus;
  /**
   * A calendar date in Rwanda (Africa/Kigali), YYYY-MM-DD.
   */
  scheduledDate: string;
  scheduledTime: SlotTime;
  /**
   * RWF. The facility service price for a facility booking, otherwise the doctor's fee.
   */
  consultationFee: string;
  /**
   * Set for a booking at a facility.
   */
  facility: AppointmentFacility | null;
  /**
   * Set for a booking of a facility service.
   */
  service: AppointmentServiceRef | null;
  cancellationReason: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  updatedAt: string;
  patient: {
    email: string | null;
    phoneNumber: string | null;
    /**
     * Left out when the person has no profile row.
     */
    profile?: {
      firstName: string;
      lastName: string | null;
    };
  };
  doctor: {
    specialty: Specialty | null;
    consultationFee: string | null;
    user: {
      /**
       * Always empty: the doctor's contact details are not returned.
       */
      email: "";
    };
  };
}
/**
 * An appointment in a list. Unlike Appointment, it names the doctor.
 *
 * This interface was referenced by `IsanoMedDoctorsAvailabilityAndAppointmentsVersion1`'s JSON-Schema
 * via the `definition` "AppointmentListItem".
 */
export interface AppointmentListItem {
  appointmentId: string;
  /**
   * The patient's user id.
   */
  patientId: string;
  /**
   * The doctor record id (not the doctor's user id).
   */
  doctorId: string;
  appointmentType: AppointmentType;
  appointmentStatus: AppointmentStatus;
  /**
   * A calendar date in Rwanda (Africa/Kigali), YYYY-MM-DD.
   */
  scheduledDate: string;
  scheduledTime: SlotTime;
  /**
   * A money amount as a decimal string, never a float, e.g. '15000.00'.
   */
  consultationFee: string;
  /**
   * Set for a booking at a facility.
   */
  facility: AppointmentFacility | null;
  /**
   * Set for a booking of a facility service.
   */
  service: AppointmentServiceRef | null;
  cancellationReason: string | null;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  updatedAt: string;
  patient: {
    email: string | null;
    phoneNumber: string | null;
    /**
     * Left out when the person has no profile row.
     */
    profile?: {
      firstName: string;
      lastName: string | null;
    };
  };
  doctor: {
    firstName: string | null;
    lastName: string | null;
    specialty: Specialty | null;
    consultationFee: string | null;
    user: {
      email: "";
      /**
       * Left out when the person has no profile row.
       */
      profile?: {
        firstName: string;
        lastName: string | null;
      };
    };
  };
  /**
   * PC03: hours before the start after which the patient can no longer move or cancel this appointment in the apps (the facility's own rule, else the platform default). Lists only.
   */
  patientChangeCutoffHours?: number;
}
/**
 * A bookable doctor. No contact details.
 *
 * This interface was referenced by `IsanoMedDoctorsAvailabilityAndAppointmentsVersion1`'s JSON-Schema
 * via the `definition` "DoctorSearchResult".
 */
export interface DoctorSearchResult {
  doctorId: string;
  userId: string;
  facilityId: string | null;
  facilityName: string | null;
  medicalLicenseNumber: string;
  specialty: Specialty;
  /**
   * A money amount as a decimal string, never a float, e.g. '15000.00'.
   */
  consultationFee: string;
  isActive: true;
  user: {
    userType: "doctor";
    /**
     * Left out when the person has no profile row.
     */
    profile?: {
      firstName: string;
      lastName: string | null;
    };
  };
}
/**
 * This interface was referenced by `IsanoMedDoctorsAvailabilityAndAppointmentsVersion1`'s JSON-Schema
 * via the `definition` "DoctorPublicProfile".
 */
export interface DoctorPublicProfile {
  doctorId: string;
  /**
   * "" when the doctor has no profile row.
   */
  firstName: string;
  lastName: string;
  /**
   * Always null: the public profile never shows a doctor's contact details.
   */
  email: null;
  /**
   * Always null, as email.
   */
  phoneNumber: null;
  specialty: Specialty;
  /**
   * A money amount as a decimal string, never a float, e.g. '15000.00'.
   */
  consultationFee: string;
  medicalLicenseNumber: string;
  isActive: boolean;
  accountStatus: "active" | "inactive" | "suspended" | "pending_verification" | null;
}
/**
 * This interface was referenced by `IsanoMedDoctorsAvailabilityAndAppointmentsVersion1`'s JSON-Schema
 * via the `definition` "DoctorDetail".
 */
export interface DoctorDetail {
  doctorId: string;
  userId: string;
  facilityId: string | null;
  medicalLicenseNumber: string;
  specialty: Specialty;
  /**
   * A money amount as a decimal string, never a float, e.g. '15000.00'.
   */
  consultationFee: string;
  isActive: boolean;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  updatedAt: string;
  user: {
    /**
     * Null unless the caller is an admin or the doctor themself.
     */
    email: string | null;
    /**
     * Null unless the caller is an admin or the doctor themself.
     */
    phoneNumber: string | null;
    userType: "doctor";
    accountStatus: "active" | "inactive" | "suspended" | "pending_verification" | null;
    /**
     * Left out when the person has no profile row.
     */
    profile?: {
      firstName: string;
      lastName: string | null;
    };
  };
}
/**
 * One weekly period in which the doctor takes appointments.
 *
 * This interface was referenced by `IsanoMedDoctorsAvailabilityAndAppointmentsVersion1`'s JSON-Schema
 * via the `definition` "DoctorAvailability".
 */
export interface DoctorAvailability {
  availabilityId: string;
  doctorId: string;
  /**
   * 0 Sunday to 6 Saturday.
   */
  dayOfWeek: number;
  startTime: SlotTime;
  endTime: SlotTime;
  /**
   * Minutes.
   */
  slotDuration: number;
  isActive: boolean;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  updatedAt: string;
  doctor: {
    userId: string | null;
    specialty:
      | "general_medicine"
      | "cardiology"
      | "dermatology"
      | "endocrinology"
      | "gastroenterology"
      | "neurology"
      | "oncology"
      | "orthopedics"
      | "pediatrics"
      | "psychiatry"
      | "radiology"
      | "surgery"
      | "gynecology"
      | "ophthalmology"
      | "ent"
      | "urology"
      | "emergency_medicine"
      | "family_medicine"
      | "internal_medicine"
      | "other"
      | null;
    consultationFee: string | null;
    isActive: boolean | null;
  };
}
/**
 * Must not overlap another active period on the same day (409).
 *
 * This interface was referenced by `IsanoMedDoctorsAvailabilityAndAppointmentsVersion1`'s JSON-Schema
 * via the `definition` "AvailabilityCreateRequest".
 */
export interface AvailabilityCreateRequest {
  dayOfWeek: number;
  startTime: string;
  /**
   * After startTime.
   */
  endTime: string;
  /**
   * Minutes.
   */
  slotDuration?: number;
  isActive?: boolean;
}
/**
 * This interface was referenced by `IsanoMedDoctorsAvailabilityAndAppointmentsVersion1`'s JSON-Schema
 * via the `definition` "AvailabilityUpdateRequest".
 */
export interface AvailabilityUpdateRequest {
  dayOfWeek?: number;
  startTime?: string;
  endTime?: string;
  slotDuration?: number;
  isActive?: boolean;
}
/**
 * This interface was referenced by `IsanoMedDoctorsAvailabilityAndAppointmentsVersion1`'s JSON-Schema
 * via the `definition` "AvailabilityStatusRequest".
 */
export interface AvailabilityStatusRequest {
  /**
   * true to open the period, false to close it (stored as isActive).
   */
  status: boolean;
}
/**
 * This interface was referenced by `IsanoMedDoctorsAvailabilityAndAppointmentsVersion1`'s JSON-Schema
 * via the `definition` "AvailabilityBulkUpdateRequest".
 */
export interface AvailabilityBulkUpdateRequest {
  doctorId: string;
  isActive: boolean;
  /**
   * Only this day; every day when left out.
   */
  dayOfWeek?: number;
  reason?: string;
}
/**
 * This interface was referenced by `IsanoMedDoctorsAvailabilityAndAppointmentsVersion1`'s JSON-Schema
 * via the `definition` "TimeSlot".
 */
export interface TimeSlot {
  startTime: SlotTime;
  endTime: SlotTime;
  isAvailable: boolean;
}
/**
 * This interface was referenced by `IsanoMedDoctorsAvailabilityAndAppointmentsVersion1`'s JSON-Schema
 * via the `definition` "MessageResult".
 */
export interface MessageResult {
  message: string;
}
