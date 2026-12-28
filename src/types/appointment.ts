import type {
    AdminAppointmentUpdateRequest,
    AppointmentBookRequest,
    AppointmentStatus,
    AppointmentStatusRequest,
    AppointmentType,
    CancelRequest,
    DoctorBookRequest,
    RescheduleRequest,
} from '@/contracts/generated/appointment/appointment.v1';

export type { AppointmentStatus, AppointmentType };

/**
 * An appointment as the screens read it. The server sends the appointment contract's Appointment /
 * AppointmentListItem; this type accepts both (see src/contracts/compat.ts).
 */
export interface Appointment {
    appointmentId: string;
    patientId: string;
    doctorId: string;
    appointmentType: AppointmentType;
    appointmentStatus: AppointmentStatus;
    scheduledDate: string;
    scheduledTime: string;
    consultationFee?: string;
    cancellationReason?: string | null;
    /** PC03 (lists): hours before the start after which the patient can no longer move or cancel it (the clinic's rule). */
    patientChangeCutoffHours?: number;
    /** Not sent by the server (not in the contract); kept optional for older screens. */
    reason?: string;
    /** Not sent by the server (not in the contract); kept optional for older screens. */
    notes?: string;
    /** Not sent by the server (it sends appointmentStatus); kept optional for older screens. */
    status?: 'scheduled' | 'completed' | 'cancelled' | 'rescheduled';
    doctor?: {
        /** Only in lists (AppointmentListItem). */
        firstName?: string | null;
        lastName?: string | null;
        specialty: string | null;
    };
    patient?: {
        email: string | null;
        phoneNumber: string | null;
        profile?: { firstName: string; lastName: string | null };
    };
}

export type BookAppointmentRequest = AppointmentBookRequest;
export type RescheduleAppointmentRequest = RescheduleRequest;
export type CancelAppointmentRequest = CancelRequest;
export type UpdateAppointmentStatusRequest = AppointmentStatusRequest;
export type DoctorBookAppointmentRequest = DoctorBookRequest;
export type AdminUpdateAppointmentRequest = AdminAppointmentUpdateRequest;
