'use client';

import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import Link from 'next/link';
import { CalendarPlus, CalendarX2 } from 'lucide-react';
import { useAuthHooks } from '@/hooks/useAuth';
import api from '@/lib/api/api';
import { Appointment } from '@/types/appointment';
import VideoCall from '@/components/consultation/VideoCall';
import { Button } from '@/components/ui/Button';
import { Empty, Loading, Notice, PageHeader, Section, StatusBadge, formatDate, isOpenAppointment } from '@/components/dashboard/common';

type PatientOption = {
  userId: string;
  email: string;
  accountStatus?: string;
  profile?: { firstName?: string; lastName?: string };
};

type DoctorAppointment = Omit<Appointment, 'patient'> & {
  patient?: { email?: string; phoneNumber?: string; profile?: { firstName?: string; lastName?: string } };
};

type RescheduleValues = { scheduledDate: string; scheduledTime: string };

const fieldClass =
  'h-10 w-full min-w-0 rounded-lg border border-input bg-card px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/20';

const errorMessage = (error: unknown, fallback: string) => {
  if (error && typeof error === 'object' && 'response' in error) {
    const response = (error as { response?: { data?: { message?: string } } }).response;
    if (response?.data?.message) return response.data.message;
  }
  return error instanceof Error ? error.message : fallback;
};

const patientName = (patient: PatientOption) => {
  const name = `${patient.profile?.firstName ?? ''} ${patient.profile?.lastName ?? ''}`.trim();
  return name || patient.email;
};

const appointmentPatientName = (appointment: DoctorAppointment) => {
  const profile = appointment.patient?.profile;
  const name = `${profile?.firstName ?? ''} ${profile?.lastName ?? ''}`.trim();
  return name || appointment.patient?.email || 'Patient';
};

const today = () => {
  const date = new Date();
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 10);
};

export default function DoctorAppointmentsPage() {
  const { user } = useAuthHooks();
  const [appointments, setAppointments] = useState<DoctorAppointment[]>([]);
  const [patients, setPatients] = useState<PatientOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [booking, setBooking] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [patientError, setPatientError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [bookingForm, setBookingForm] = useState({
    patientId: '',
    appointmentType: 'consultation',
    scheduledDate: '',
    scheduledTime: '',
  });
  const [reschedules, setReschedules] = useState<Record<string, RescheduleValues>>({});

  const loadAppointments = useCallback(async () => {
    const response = await api.get('/appointments/doctor-appointments', { params: { limit: 100 } });
    setAppointments(response.data.data);
  }, []);

  useEffect(() => {
    if (user?.userType !== 'doctor') return;

    const fetchData = async () => {
      setLoading(true);
      setError(null);
      setPatientError(null);
      const [appointmentsResult, patientsResult] = await Promise.allSettled([
        loadAppointments(),
        api.get('/provider/patients'),
      ]);
      if (appointmentsResult.status === 'rejected') {
        setError(errorMessage(appointmentsResult.reason, 'Failed to fetch appointments'));
      }
      if (patientsResult.status === 'fulfilled') {
        setPatients(
          (patientsResult.value.data.data as PatientOption[]).filter(
            (patient) => !patient.accountStatus || patient.accountStatus === 'active',
          ),
        );
      } else {
        setPatientError(errorMessage(patientsResult.reason, 'Failed to fetch your patient list'));
      }
      setLoading(false);
    };

    void fetchData();
  }, [loadAppointments, user]);

  if (!user || user.userType !== 'doctor') return null;

  const handleBook = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBooking(true);
    setActionError(null);
    try {
      const response = await api.post('/appointments/doctor-book', {
        ...bookingForm,
        scheduledTime: `${bookingForm.scheduledTime}:00`,
      });
      setAppointments((current) => [...current, response.data.data]);
      setBookingForm({ patientId: '', appointmentType: 'consultation', scheduledDate: '', scheduledTime: '' });
    } catch (err) {
      setActionError(errorMessage(err, 'Could not create the appointment'));
    } finally {
      setBooking(false);
    }
  };

  const changeStatus = async (appointmentId: string, appointmentStatus: string) => {
    if (appointmentStatus === 'cancelled' && !window.confirm('Cancel this appointment? The record will remain in the patient history.')) {
      return;
    }
    setUpdatingId(appointmentId);
    setActionError(null);
    try {
      const response = await api.put(`/appointments/${appointmentId}/status`, { appointmentStatus });
      setAppointments((current) =>
        current.map((appointment) =>
          appointment.appointmentId === appointmentId ? response.data.data : appointment,
        ),
      );
    } catch (err) {
      setActionError(errorMessage(err, 'Could not update the appointment'));
    } finally {
      setUpdatingId(null);
    }
  };

  const changeReschedule = (appointmentId: string, values: RescheduleValues) => {
    setReschedules((current) => ({ ...current, [appointmentId]: values }));
  };

  const handleReschedule = async (event: FormEvent<HTMLFormElement>, appointmentId: string) => {
    event.preventDefault();
    const values = reschedules[appointmentId];
    if (!values?.scheduledDate || !values.scheduledTime) return;

    setUpdatingId(appointmentId);
    setActionError(null);
    try {
      const response = await api.put(`/appointments/${appointmentId}/doctor-reschedule`, {
        scheduledDate: values.scheduledDate,
        scheduledTime: `${values.scheduledTime}:00`,
      });
      setAppointments((current) =>
        current.map((appointment) =>
          appointment.appointmentId === appointmentId ? response.data.data : appointment,
        ),
      );
    } catch (err) {
      setActionError(errorMessage(err, 'Could not reschedule the appointment'));
    } finally {
      setUpdatingId(null);
    }
  };

  const count = appointments.length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Appointments"
        description={`${count} appointment${count === 1 ? '' : 's'} · manage bookings and visit status.`}
        actions={
          <div className="flex gap-2">
            <Button variant="outline" asChild>
              <Link href="/doctor/consultations">Manage notes</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/doctor/schedule">Manage availability</Link>
            </Button>
          </div>
        }
      />

      {actionError ? <Notice tone="error">{actionError}</Notice> : null}
      {error ? <Notice tone="error">{error}</Notice> : null}

      <Section title="Book an appointment" description="Create a booking for a patient in your practice.">
        {patientError ? <Notice tone="error">{patientError}</Notice> : null}
        <form onSubmit={handleBook} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="space-y-1.5 lg:col-span-2">
            <label htmlFor="patientId" className="text-sm font-medium text-slate-700">Patient</label>
            <select
              id="patientId"
              required
              className={fieldClass}
              value={bookingForm.patientId}
              onChange={(event) => setBookingForm((current) => ({ ...current, patientId: event.target.value }))}
            >
              <option value="">Select a patient</option>
              {patients.map((patient) => (
                <option key={patient.userId} value={patient.userId}>
                  {patientName(patient)}
                </option>
              ))}
            </select>
            {!patientError && patients.length === 0 ? (
              <p className="text-xs text-muted-foreground">Patients appear here after they have booked with you.</p>
            ) : null}
          </div>
          <div className="space-y-1.5">
            <label htmlFor="appointmentType" className="text-sm font-medium text-slate-700">Visit type</label>
            <select
              id="appointmentType"
              className={fieldClass}
              value={bookingForm.appointmentType}
              onChange={(event) => setBookingForm((current) => ({ ...current, appointmentType: event.target.value }))}
            >
              <option value="consultation">Consultation</option>
              <option value="follow_up">Follow-up</option>
              <option value="routine_checkup">Routine checkup</option>
              <option value="telemedicine">Telemedicine</option>
              <option value="emergency">Emergency</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="scheduledDate" className="text-sm font-medium text-slate-700">Date</label>
            <input
              id="scheduledDate"
              type="date"
              required
              min={today()}
              className={fieldClass}
              value={bookingForm.scheduledDate}
              onChange={(event) => setBookingForm((current) => ({ ...current, scheduledDate: event.target.value }))}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="scheduledTime" className="text-sm font-medium text-slate-700">Time</label>
            <input
              id="scheduledTime"
              type="time"
              required
              className={fieldClass}
              value={bookingForm.scheduledTime}
              onChange={(event) => setBookingForm((current) => ({ ...current, scheduledTime: event.target.value }))}
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-5">
            <Button type="submit" disabled={booking || patients.length === 0}>
              <CalendarPlus className="size-4" />
              {booking ? 'Booking…' : 'Book appointment'}
            </Button>
          </div>
        </form>
      </Section>

      <Section
        title="All appointments"
        description="Cancelations retain their history. Video calls open 15 minutes before and close 30 minutes after the visit."
        flush
      >
        {loading ? (
          <div className="px-5"><Loading rows={4} /></div>
        ) : count === 0 ? (
          <Empty icon={CalendarX2}>No appointments found. Book one above or ask patients to book from your availability.</Empty>
        ) : (
          <ul className="divide-y divide-border">
            {appointments.map((appointment) => {
              const status = appointment.appointmentStatus ?? appointment.status;
              const canReschedule = ['scheduled', 'confirmed', 'rescheduled'].includes(status);
              const reschedule = reschedules[appointment.appointmentId] ?? { scheduledDate: '', scheduledTime: '' };
              return (
                <li key={appointment.appointmentId} className="space-y-3 px-5 py-4">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    <div className="w-28 shrink-0 tabular-nums">
                      <p className="text-sm font-semibold text-slate-900">{formatDate(appointment.scheduledDate)}</p>
                      {appointment.scheduledTime ? (
                        <p className="text-xs text-muted-foreground">{appointment.scheduledTime.slice(0, 5)}</p>
                      ) : null}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-slate-900">{appointmentPatientName(appointment)}</p>
                      <p className="truncate text-xs capitalize text-muted-foreground">
                        {appointment.appointmentType?.replace(/[_-]/g, ' ')}
                        {appointment.reason ? ` · ${appointment.reason}` : ''}
                      </p>
                    </div>
                    <StatusBadge value={status} />
                  </div>
                  {isOpenAppointment(status) ? <VideoCall appointmentId={appointment.appointmentId} /> : null}
                  {status !== 'completed' && status !== 'cancelled' && status !== 'no_show' ? (
                    <div className="flex flex-wrap gap-2">
                      {status === 'scheduled' || status === 'rescheduled' ? (
                        <Button size="sm" variant="outline" disabled={updatingId === appointment.appointmentId} onClick={() => void changeStatus(appointment.appointmentId, 'confirmed')}>
                          Confirm
                        </Button>
                      ) : null}
                      {status === 'confirmed' || status === 'rescheduled' ? (
                        <Button size="sm" variant="outline" disabled={updatingId === appointment.appointmentId} onClick={() => void changeStatus(appointment.appointmentId, 'in_progress')}>
                          Start visit
                        </Button>
                      ) : null}
                      {status === 'in_progress' ? (
                        <Button size="sm" variant="outline" disabled={updatingId === appointment.appointmentId} onClick={() => void changeStatus(appointment.appointmentId, 'completed')}>
                          Complete
                        </Button>
                      ) : null}
                      <Button size="sm" variant="outline" disabled={updatingId === appointment.appointmentId} onClick={() => void changeStatus(appointment.appointmentId, 'cancelled')}>
                        Cancel
                      </Button>
                      {canReschedule ? (
                        <details className="basis-full">
                          <summary className="w-fit cursor-pointer py-1 text-sm font-medium text-brand-700">Reschedule</summary>
                          <form onSubmit={(event) => void handleReschedule(event, appointment.appointmentId)} className="mt-2 flex flex-wrap items-end gap-3">
                            <label className="space-y-1 text-sm">
                              <span className="font-medium text-slate-700">Date</span>
                              <input
                                type="date"
                                required
                                min={today()}
                                className={fieldClass}
                                value={reschedule.scheduledDate}
                                onChange={(event) => changeReschedule(appointment.appointmentId, { ...reschedule, scheduledDate: event.target.value })}
                              />
                            </label>
                            <label className="space-y-1 text-sm">
                              <span className="font-medium text-slate-700">Time</span>
                              <input
                                type="time"
                                required
                                className={fieldClass}
                                value={reschedule.scheduledTime}
                                onChange={(event) => changeReschedule(appointment.appointmentId, { ...reschedule, scheduledTime: event.target.value })}
                              />
                            </label>
                            <Button size="sm" type="submit" variant="outline" disabled={updatingId === appointment.appointmentId}>
                              Save new time
                            </Button>
                          </form>
                        </details>
                      ) : null}
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </Section>
    </div>
  );
}
