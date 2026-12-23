import type { TimeSlot } from '@/contracts/generated/appointment/appointment.v1';

/** One open or taken time on a doctor's day (appointment contract TimeSlot). */
export type AvailabilitySlot = TimeSlot;

export interface DoctorAvailability {
    availabilityId: string;
    doctorId: string;
    dayOfWeek: number; // 0-6 (Sun-Sat) or 1-7 (Mon-Sun) depending on implementation
    startTime: string;
    endTime: string;
    slotDuration: number;
    isActive: boolean;
}

export interface CreateAvailabilityRequest {
    doctorId: string;
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    slotDuration: number;
    isActive: boolean;
}

export interface UpdateAvailabilityRequest {
    dayOfWeek?: number;
    startTime?: string;
    endTime?: string;
    slotDuration?: number;
    isActive?: boolean;
}

export interface UpdateAvailabilityStatusRequest {
    status: boolean;
}

export interface BulkUpdateAvailabilityRequest {
    doctorId: string;
    isActive: boolean;
    dayOfWeek: number;
    reason?: string;
}
