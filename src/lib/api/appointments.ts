import api from './api';
import {
    Appointment,
    BookAppointmentRequest,
    RescheduleAppointmentRequest,
    CancelAppointmentRequest,
    DoctorBookAppointmentRequest,
    UpdateAppointmentStatusRequest,
    AdminUpdateAppointmentRequest
} from '../../types/appointment';
import type { SlotTime } from '@/contracts/generated/appointment/appointment.v1';

type Envelope<T> = { success: boolean; data: T };

// Patient Endpoints
export const bookAppointment = async (data: BookAppointmentRequest) => {
    return (await api.post<Appointment>('/appointments/book', data)).data;
};

export const getMyAppointments = async () => {
    return (await api.get<Appointment[]>('/appointments/my-appointments')).data;
};

export const rescheduleAppointment = async (appointmentId: string, data: RescheduleAppointmentRequest) => {
    return (await api.put<Appointment>(`/appointments/${appointmentId}/reschedule`, data)).data;
};

export const cancelAppointment = async (appointmentId: string, data: CancelAppointmentRequest) => {
    return (await api.put<Appointment>(`/appointments/${appointmentId}/cancel`, data)).data;
};

// Doctor Endpoints
export const getDoctorAppointments = async () => {
    return (await api.get<Appointment[]>('/appointments/doctor-appointments')).data;
};

export const doctorBookAppointment = async (data: DoctorBookAppointmentRequest) => {
    return (await api.post<Appointment>('/appointments/doctor-book', data)).data;
};

export const updateAppointmentStatus = async (appointmentId: string, data: UpdateAppointmentStatusRequest) => {
    return (await api.put<Appointment>(`/appointments/${appointmentId}/status`, data)).data;
};

export const rescheduleDoctorAppointment = async (appointmentId: string, data: RescheduleAppointmentRequest) => {
    return (await api.put<Appointment>(`/appointments/${appointmentId}/doctor-reschedule`, data)).data;
};

// Public Endpoints
export const getAvailability = async (doctorId: string, date: string) => {
    return (await api.get<Envelope<SlotTime[]>>(`/appointments/availability/${doctorId}/${date}`)).data.data;
};

// Admin Endpoints
export const getAllAppointments = async (query?: { page?: number; limit?: number }) => {
    return (await api.get<Envelope<Appointment[]>>('/appointments/', { params: query })).data.data;
};

export const getAppointmentById = async (appointmentId: string) => {
    return (await api.get<Appointment>(`/appointments/${appointmentId}`)).data;
};

export const adminUpdateAppointment = async (appointmentId: string, data: AdminUpdateAppointmentRequest) => {
    return (await api.put<Appointment>(`/appointments/${appointmentId}`, data)).data;
};

export const deleteAppointment = async (appointmentId: string) => {
    return (await api.delete<{ message: string }>(`/appointments/${appointmentId}`)).data;
};
