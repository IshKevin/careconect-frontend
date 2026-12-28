'use client';
import { useState, useEffect, useCallback, useRef } from 'react';
import { useAuthHooks } from '@/hooks/useAuth';
import api from '@/lib/api/api';
import { Building2, Calendar, CalendarPlus, Clock, Stethoscope, Search, RotateCcw, X, CalendarX2, UserRound } from 'lucide-react';
import VideoCall from '@/components/consultation/VideoCall';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Empty, Loading, Notice, PageHeader, Section, StatusBadge, errorText, formatDate, formatRwf, isOpenAppointment } from '@/components/dashboard/common';
import { cn } from '@/lib/utils';
import { useAppConfig } from '@/hooks/useAppConfig';
import { useFeatures } from '@/hooks/usePlatform';
import { useT } from '@/i18n/I18nProvider';
import { monthAndDay } from '@/i18n/format';
import text from '@/i18n/messages/appointments';
import billingText from '@/i18n/messages/billing';
import { BookingQuoteBox, EMPTY_PAYER, PayerStep } from '@/components/billing/BookingPayment';
import { AppointmentBillingPanel, CancellationRule } from '@/components/billing/AppointmentBilling';
import { PersonSwitcher } from '@/components/billing/PersonSwitcher';
import { LicenceBadge } from '@/components/billing/LicenceBadge';
import { payerFields, type AppointmentBilling, type PayerChoice } from '@/lib/api/billing';
import common from '@/i18n/messages/common';

// Native <select> styled like the ui Input (the handlers below read e.target.name / value).
const selectClass =
  'h-11 w-full rounded-lg border border-input bg-card px-3 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/20';
const labelClass = 'text-sm font-medium text-slate-700';

interface Doctor {
  doctorId: string;
  specialty: string;
  consultationFee: string;
  isActive: boolean;
  user: { profile: { firstName: string; lastName: string } };
  /** DOC-4: only licensed doctors are listed; the badge shows the licence. */
  licence?: { status: string; number: string; issuer?: string | null; validTo?: string | null } | null;
}

interface Appointment {
  appointmentId: string;
  doctorId: string;
  appointmentType: string;
  appointmentStatus?: string;
  scheduledDate: string;
  scheduledTime: string;
  reason: string;
  notes?: string;
  doctor?: { firstName: string; lastName: string; specialty: string };
  // Section 9: a booking at a facility, for one of its services.
  facility?: { facilityId: string; name: string; status: string } | null;
  service?: { serviceId: string; name: string } | null;
  cancellationReason?: string | null;
  /** BOOK/PAY: who pays, the booking service fee, the mutuelle transfer and the clinic invoice. */
  billing?: AppointmentBilling | null;
  /** PC03: the clinic's cut-off for patient changes (its own rule, else the platform's). */
  patientChangeCutoffHours?: number;
  patientId?: string;
  patient?: { profile?: { firstName?: string; lastName?: string } | null } | null;
}

interface NewAppointment {
  doctorId: string;
  appointmentType: 'consultation' | 'follow_up';
  scheduledDate: string;
  scheduledTime: string;
  reason: string;
  notes: string;
}

interface RescheduleAppointment { scheduledDate: string; scheduledTime: string; }
interface CancelAppointment { cancellationReason: string; }

interface ApiResponse<T> {
  success: boolean;
  data: T;
  pagination?: {
    page: number; limit: number; total: string; pages: number; hasNext: boolean; hasPrev: boolean;
  };
  message?: string; error?: string;
}

/** Appointment types the API sends, in the person's language; anything else as sent, made readable. */
const TYPE_KEYS: Record<string, keyof typeof text.en> = {
  consultation: 'typeConsultation',
  follow_up: 'typeFollowUp',
  'follow-up': 'typeFollowUp',
  telemedicine: 'typeTelemedicine',
  in_person: 'typeInPerson',
};

/** The little red star after a required field's label (screen readers hear the input's `required`). */
const Req = () => <span aria-hidden className="text-rose-600">*</span>;

export default function PatientAppointmentsPage() {
  const t = useT(text);
  const tc = useT(common);
  const tb = useT(billingText);
  const [payer, setPayer] = useState<PayerChoice>(EMPTY_PAYER);
  const [bookFor, setBookFor] = useState('');
  // The family page links here with ?for=<patientUserId> to book for a dependent.
  useEffect(() => {
    const forId = new URLSearchParams(window.location.search).get('for');
    if (forId) setBookFor(forId);
  }, []);
  const facilityBooking = useFeatures().isOn('facility_booking');
  const { user } = useAuthHooks();
  const { patientChangeCutoffHours: cutoffHours } = useAppConfig();

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [availabilitySlots, setAvailabilitySlots] = useState<string[]>([]);
  const [appointmentsPagination, setAppointmentsPagination] = useState<ApiResponse<Appointment[]>['pagination'] | null>(null);
  const [doctorsPagination, setDoctorsPagination] = useState<ApiResponse<Doctor[]>['pagination'] | null>(null);

  const [loadingState, setLoadingState] = useState({
    fetchingAppointments: false,
    fetchingDoctors: false,
    fetchingAvailability: false,
    booking: false,
    rescheduling: false,
    canceling: false,
  });
  // Loading errors (top of the page, with a retry), and errors of the booking form and of the
  // move / cancel panel, shown next to the form they belong to.
  const [error, setError] = useState<string | null>(null);
  const [bookError, setBookError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  const [newAppointment, setNewAppointment] = useState<NewAppointment>({
    doctorId: '',
    appointmentType: 'consultation',
    scheduledDate: '',
    scheduledTime: '',
    reason: '',
    notes: '',
  });
  const [rescheduleAppointment, setRescheduleAppointment] = useState<RescheduleAppointment>({ scheduledDate: '', scheduledTime: '' });
  const [cancelAppointment, setCancelAppointment] = useState<CancelAppointment>({ cancellationReason: '' });

  const [selectedAppointmentId, setSelectedAppointmentId] = useState<string | null>(null);

  const [doctorFilters, setDoctorFilters] = useState<{ specialty: string; search: string; minFee: string; maxFee: string; page: number; }>({
    specialty: '', search: '', minFee: '', maxFee: '', page: 1,
  });
  const [appointmentsFilters, setAppointmentsFilters] = useState<{ page: number }>({ page: 1 });

  // ---------- helpers (unchanged logic) ----------
  const formatTimeForAPI = (time: string): string => (time && time.length === 5 ? `${time}:00` : time);
  const formatTimeForDisplay = (time: string): string => time.substring(0, 5);
  const isValidFutureDateTime = (date: string, time: string): boolean => {
    if (!date || !time) return false;
    try { return new Date(`${date}T${formatTimeForAPI(time)}`) > new Date(); } catch { return false; }
  };

  // ---------- data fetchers (same endpoints) ----------
  const fetchAppointments = useCallback(async () => {
    if (!user || user.userType !== 'patient') { setError(t('notPatient')); return; }
    setLoadingState(p => ({ ...p, fetchingAppointments: true })); setError(null);
    try {
      const res = await api.get<ApiResponse<Appointment[]>>(`/appointments/my-appointments`, { params: { page: appointmentsFilters.page } });
      setAppointments(Array.isArray(res.data.data) ? res.data.data : []);
      setAppointmentsPagination(res.data.pagination || null);
    } catch (err: unknown) {
      setError(errorText(err, t('errLoadAppointments'))); setAppointments([]);
    } finally {
      setLoadingState(p => ({ ...p, fetchingAppointments: false }));
    }
  }, [user, appointmentsFilters.page, t]);

  // The doctor search reads the text filters when it runs (Search button or page change), not on every keystroke.
  const doctorFiltersRef = useRef(doctorFilters);
  useEffect(() => { doctorFiltersRef.current = doctorFilters; }, [doctorFilters]);

  const fetchDoctors = useCallback(async () => {
    setLoadingState(p => ({ ...p, fetchingDoctors: true })); setError(null);
    try {
      const { specialty, search } = doctorFiltersRef.current;
      const params: Record<string, string | number> = { page: doctorFilters.page };
      if (specialty.trim()) params.specialty = specialty.trim();
      if (search.trim()) params.search = search.trim();
      const res = await api.get<ApiResponse<Doctor[]>>(`/doctors/public/search`, { params });
      setDoctors(Array.isArray(res.data.data) ? res.data.data : []);
      // The doctor search follows the shared contract's pagination ({ page, limit, total, totalPages });
      // fill in the fields this page shows.
      const pg = res.data.pagination as (ApiResponse<Doctor[]>['pagination'] & { totalPages?: number }) | undefined;
      if (pg) {
        const pages = pg.pages ?? pg.totalPages ?? Math.max(1, Math.ceil(Number(pg.total ?? 0) / (pg.limit || 10)));
        setDoctorsPagination({ ...pg, pages, hasNext: pg.hasNext ?? pg.page < pages, hasPrev: pg.hasPrev ?? pg.page > 1 });
      } else {
        setDoctorsPagination(null);
      }
    } catch (err: unknown) {
      setError(errorText(err, t('errLoadDoctors'))); setDoctors([]);
    } finally {
      setLoadingState(p => ({ ...p, fetchingDoctors: false }));
    }
  }, [doctorFilters.page, t]);

  const fetchAvailability = useCallback(async (doctorId: string, date: string) => {
    if (!doctorId || !date) { setAvailabilitySlots([]); return; }
    setLoadingState(p => ({ ...p, fetchingAvailability: true }));
    try {
      const res = await api.get<ApiResponse<string[]>>(`/appointments/availability/${doctorId}/${date}`);
      setAvailabilitySlots(Array.isArray(res.data.data) ? res.data.data : []);
    } catch {
      setAvailabilitySlots([]); // keep form usable without raising error banner
    } finally {
      setLoadingState(p => ({ ...p, fetchingAvailability: false }));
    }
  }, []);

  useEffect(() => {
    if (user?.userType === 'patient') fetchAppointments();
  }, [user, fetchAppointments]);

  useEffect(() => {
    if (user?.userType === 'patient') fetchDoctors();
  }, [user, fetchDoctors]);

  // Coming from the doctor search (/patient/appointments?doctorId=…): preselect that doctor.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const doctorId = params.get('doctorId');
    const date = params.get('date');
    if (doctorId) setNewAppointment(p => ({ ...p, doctorId, ...(date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? { scheduledDate: date } : {}) }));
  }, []);

  useEffect(() => {
    if (newAppointment.doctorId && newAppointment.scheduledDate) {
      fetchAvailability(newAppointment.doctorId, newAppointment.scheduledDate);
    } else {
      setAvailabilitySlots([]);
    }
  }, [newAppointment.doctorId, newAppointment.scheduledDate, fetchAvailability]);

  // ---------- actions (same endpoints) ----------
  const handleCreateAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    setDone(null);
    if (!user || user.userType !== 'patient') { setBookError(t('notPatient')); return; }
    if (!newAppointment.doctorId || !newAppointment.scheduledDate || !newAppointment.scheduledTime) {
      setBookError(t('errBookRequired')); return;
    }
    if (!isValidFutureDateTime(newAppointment.scheduledDate, newAppointment.scheduledTime)) {
      setBookError(t('errBookPast')); return;
    }
    if (availabilitySlots.length > 0 && !availabilitySlots.includes(formatTimeForAPI(newAppointment.scheduledTime))) {
      setBookError(t('errBookSlot')); return;
    }
    // BOOK-1: who pays is required; insured patients also give the insurer and member number.
    const paying = payerFields(payer);
    if (!paying) { setBookError(payer.payerType === 'insured' ? tb('errInsurerDetails') : tb('errChoosePayer')); return; }

    setLoadingState(p => ({ ...p, booking: true })); setBookError(null);
    try {
      await api.post<ApiResponse<Appointment>>('/appointments/book', {
        doctorId: newAppointment.doctorId,
        appointmentType: newAppointment.appointmentType,
        scheduledDate: newAppointment.scheduledDate,
        scheduledTime: formatTimeForAPI(newAppointment.scheduledTime),
        ...paying,
        ...(bookFor ? { patientUserId: bookFor } : {}),
      });
      await fetchAppointments();
      setNewAppointment({ doctorId: '', appointmentType: 'consultation', scheduledDate: '', scheduledTime: '', reason: '', notes: '' });
      setPayer(EMPTY_PAYER);
      setAvailabilitySlots([]);
      setDone(`${t('booked')} ${tb('bookedNextSteps')}`);
    } catch (err: unknown) {
      setBookError(errorText(err, t('errBook')));
    } finally { setLoadingState(p => ({ ...p, booking: false })); }
  };

  const handleRescheduleAppointment = async (appointmentId: string) => {
    setDone(null);
    if (!user || user.userType !== 'patient') { setActionError(t('notPatient')); return; }
    if (!rescheduleAppointment.scheduledDate || !rescheduleAppointment.scheduledTime) { setActionError(t('errMoveRequired')); return; }
    if (!isValidFutureDateTime(rescheduleAppointment.scheduledDate, rescheduleAppointment.scheduledTime)) { setActionError(t('errMovePast')); return; }

    setLoadingState(p => ({ ...p, rescheduling: true })); setActionError(null);
    try {
      await api.put<ApiResponse<Appointment>>(`/appointments/${appointmentId}/reschedule`, {
        ...rescheduleAppointment, scheduledTime: formatTimeForAPI(rescheduleAppointment.scheduledTime),
      });
      await fetchAppointments();
      setSelectedAppointmentId(null);
      setRescheduleAppointment({ scheduledDate: '', scheduledTime: '' });
      setDone(t('moved'));
    } catch (err: unknown) {
      setActionError(errorText(err, t('errMove')));
    } finally { setLoadingState(p => ({ ...p, rescheduling: false })); }
  };

  const handleCancelAppointment = async (appointmentId: string) => {
    if (!confirm(t('confirmCancel'))) return;
    setDone(null);
    if (!user || user.userType !== 'patient') { setActionError(t('notPatient')); return; }

    setLoadingState(p => ({ ...p, canceling: true })); setActionError(null);
    try {
      await api.put<ApiResponse<Appointment>>(`/appointments/${appointmentId}/cancel`, cancelAppointment.cancellationReason.trim() ? { reason: cancelAppointment.cancellationReason.trim() } : {});
      await fetchAppointments();
      setSelectedAppointmentId(null);
      setCancelAppointment({ cancellationReason: '' });
      setDone(t('cancelled'));
    } catch (err: unknown) {
      setActionError(errorText(err, t('errCancel')));
    } finally { setLoadingState(p => ({ ...p, canceling: false })); }
  };

  // ---------- UI helpers ----------
  const handleInputChange = <T,>(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
    setState: React.Dispatch<React.SetStateAction<T>>,
    state: T
  ) => {
    const { name, value } = e.target;
    setState({ ...state, [name]: value });
  };
  const handleDoctorFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setDoctorFilters({ ...doctorFilters, [e.target.name]: e.target.value, page: 1 });
  };
  const resetDoctorFilters = () => setDoctorFilters({ specialty: '', search: '', minFee: '', maxFee: '', page: 1 });
  const handleTimeSlotSelect = (time: string) => setNewAppointment({ ...newAppointment, scheduledTime: formatTimeForDisplay(time) });

  if (!user || user.userType !== 'patient') {
    return <Notice tone="error">{t('notPatient')}</Notice>;
  }

  const initials = (f?: string, l?: string) => ((f?.[0] ?? '') + (l?.[0] ?? '')).toUpperCase();
  const preselectedUnknown = !!newAppointment.doctorId && !doctors.some(d => d.doctorId === newAppointment.doctorId);
  const typeText = (type: string) => (TYPE_KEYS[type] ? t(TYPE_KEYS[type]) : type.replace(/[-_]/g, ' '));
  const closePanel = () => {
    setSelectedAppointmentId(null);
    setActionError(null);
    setRescheduleAppointment({ scheduledDate: '', scheduledTime: '' });
    setCancelAppointment({ cancellationReason: '' });
  };
  const showNoSlots = !!newAppointment.doctorId && !!newAppointment.scheduledDate && !loadingState.fetchingAvailability && availabilitySlots.length === 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('title')}
        description={t('description')}
        actions={
          <>
            {facilityBooking ? (
              <Button asChild variant="outline" className="h-11">
                <a href="/patient/appointments/facility"><Building2 aria-hidden /> {t('bookAtFacility')}</a>
              </Button>
            ) : null}
            <Button asChild className="h-11">
              <a href="#book"><CalendarPlus aria-hidden /> {t('bookAppointment')}</a>
            </Button>
          </>
        }
      />

      {error && (
        <Notice tone="error">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span>{error}</span>
            <Button
              variant="outline"
              className="h-11"
              onClick={() => {
                setError(null);
                setAppointmentsFilters({ page: 1 });
                setDoctorFilters({ ...doctorFilters, page: 1 });
                fetchAppointments(); fetchDoctors();
              }}
            >
              <RotateCcw aria-hidden /> {tc('retry')}
            </Button>
          </div>
        </Notice>
      )}

      {done ? <Notice tone="success">{done}</Notice> : null}

      {/* ====== Appointments ====== */}
      <Section
        title={t('myAppointments')}
        description={appointmentsPagination ? t('totalCount', { count: appointmentsPagination.total }) : undefined}
        flush
      >
        {loadingState.fetchingAppointments && appointments.length === 0 ? (
          <div className="p-5"><Loading /></div>
        ) : appointments.length === 0 ? (
          <Empty
            icon={Calendar}
            action={<Button asChild className="h-11"><a href="#book"><CalendarPlus aria-hidden /> {t('bookAppointment')}</a></Button>}
          >
            {t('noAppointments')}
          </Empty>
        ) : (
          <ul className="divide-y divide-border">
            {appointments.map(a => {
              const { month, day } = monthAndDay(a.scheduledDate);
              const isOpen = selectedAppointmentId === a.appointmentId;
              const panelId = `actions-${a.appointmentId}`;
              return (
                <li key={a.appointmentId} className="space-y-4 p-5">
                  <div className="flex flex-col gap-4 md:flex-row md:items-start">
                    <div className="flex min-w-0 flex-1 gap-4">
                      <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-700" aria-hidden>
                        <div className="text-center leading-tight">
                          <p className="text-[11px] font-semibold uppercase">{month}</p>
                          <p className="text-xl font-semibold">{day}</p>
                        </div>
                      </div>
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-medium text-slate-900">
                            {a.doctor ? tc('doctorName', { name: `${a.doctor.firstName} ${a.doctor.lastName}` }) : t('unknownDoctor')}
                          </p>
                          {a.appointmentStatus ? <StatusBadge value={a.appointmentStatus} /> : null}
                        </div>
                        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                          {a.doctor?.specialty ? (
                            <span className="inline-flex items-center gap-1"><Stethoscope className="size-3.5" aria-hidden />{a.doctor.specialty}</span>
                          ) : null}
                          <span className="inline-flex items-center gap-1"><Clock className="size-3.5" aria-hidden />{formatDate(a.scheduledDate)} · {formatTimeForDisplay(a.scheduledTime)}</span>
                          <span className="first-letter:uppercase">{typeText(a.appointmentType)}</span>
                        </p>
                        {a.facility ? (
                          <p className="text-sm text-slate-700">
                            <span className="text-muted-foreground">{t('at')}</span> {a.facility.name}
                            {a.service ? <> · {a.service.name}</> : null}
                          </p>
                        ) : null}
                        {a.facility?.status === 'suspended' && isOpenAppointment(a.appointmentStatus) ? (
                          <Notice tone="warning">{t('facilitySuspended')}</Notice>
                        ) : null}
                        {a.appointmentStatus === 'cancelled' && a.cancellationReason ? (
                          <p className="text-sm text-slate-700"><span className="text-muted-foreground">{t('cancelledBecause')}</span> {a.cancellationReason}</p>
                        ) : null}
                        {a.patientId && a.patientId !== user.userId && a.patient?.profile ? (
                          <p className="text-sm text-slate-700">{tb('bookedForName', { name: `${a.patient.profile.firstName ?? ''} ${a.patient.profile.lastName ?? ''}`.trim() })}</p>
                        ) : null}
                        {a.reason ? <p className="text-sm text-slate-700"><span className="text-muted-foreground">{t('reason')}</span> {a.reason}</p> : null}
                        {a.notes && <p className="text-sm text-slate-700"><span className="text-muted-foreground">{t('notes')}</span> {a.notes}</p>}
                      </div>
                    </div>

                    {isOpenAppointment(a.appointmentStatus) ? (
                    <div className="flex shrink-0 flex-wrap gap-2 md:justify-end">
                      <Button
                        variant={isOpen ? 'secondary' : 'outline'}
                        className="h-11"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => {
                          if (isOpen) return closePanel();
                          setActionError(null);
                          setSelectedAppointmentId(a.appointmentId);
                        }}
                      >
                        {isOpen ? t('hideActions') : t('moveOrCancel')}
                      </Button>
                    </div>
                    ) : null}
                  </div>

                  <AppointmentBillingPanel
                    appointmentId={a.appointmentId}
                    billing={a.billing}
                    open={isOpenAppointment(a.appointmentStatus)}
                    onChanged={fetchAppointments}
                  />

                  {isOpenAppointment(a.appointmentStatus) && (
                    <VideoCall appointmentId={a.appointmentId} />
                  )}

                  {isOpen && isOpenAppointment(a.appointmentStatus) && (
                    <div id={panelId} className="grid gap-6 rounded-xl border border-border bg-slate-50/70 p-4 md:grid-cols-2">
                      {actionError ? <Notice tone="error" className="md:col-span-2">{actionError}</Notice> : null}
                      {/* Reschedule */}
                      <div>
                        <h3 className="mb-3 text-sm font-semibold text-slate-900">{t('moveTitle')}</h3>
                        <form
                          onSubmit={(e) => { e.preventDefault(); handleRescheduleAppointment(a.appointmentId); }}
                          className="grid gap-3"
                        >
                          <label className="grid gap-1.5">
                            <span className={labelClass}>{t('newDate')} <Req /></span>
                            <Input
                              type="date"
                              name="scheduledDate"
                              className="h-11"
                              value={rescheduleAppointment.scheduledDate}
                              onChange={(e) => handleInputChange(e, setRescheduleAppointment, rescheduleAppointment)}
                              min={new Date().toISOString().split('T')[0]}
                              required
                            />
                          </label>
                          <label className="grid gap-1.5">
                            <span className={labelClass}>{t('newTime')} <Req /></span>
                            <Input
                              type="time"
                              name="scheduledTime"
                              className="h-11"
                              value={rescheduleAppointment.scheduledTime}
                              onChange={(e) => handleInputChange(e, setRescheduleAppointment, rescheduleAppointment)}
                              required
                            />
                          </label>
                          <div className="flex flex-wrap gap-2 pt-1">
                            <Button type="submit" className="h-11" disabled={loadingState.rescheduling}>
                              {loadingState.rescheduling ? t('moving') : t('move')}
                            </Button>
                            <Button type="button" variant="ghost" className="h-11" onClick={() => setRescheduleAppointment({ scheduledDate: '', scheduledTime: '' })}>
                              {t('clear')}
                            </Button>
                          </div>
                        </form>
                      </div>

                      {/* Cancel */}
                      <div>
                        <h3 className="mb-3 text-sm font-semibold text-slate-900">{t('cancelTitle')}</h3>
                        <form
                          onSubmit={(e) => { e.preventDefault(); handleCancelAppointment(a.appointmentId); }}
                          className="grid gap-3"
                        >
                          <p className="text-sm text-muted-foreground">{t('cutoffHint', { hours: a.patientChangeCutoffHours ?? cutoffHours })}</p>
                          {a.billing?.payerType ? <CancellationRule freeDateChangesLeft={a.billing.freeDateChangesLeft} /> : null}
                          <label className="grid gap-1.5">
                            <span className={labelClass}>{t('reasonOptional')}</span>
                            <Textarea
                              rows={2}
                              maxLength={500}
                              value={cancelAppointment.cancellationReason}
                              onChange={(e) => setCancelAppointment({ cancellationReason: e.target.value })}
                              placeholder={t('reasonPlaceholder')}
                            />
                          </label>
                          <div className="flex flex-wrap gap-2 pt-1">
                            <Button type="submit" variant="destructive" className="h-11" disabled={loadingState.canceling}>
                              <CalendarX2 aria-hidden /> {loadingState.canceling ? t('cancelling') : t('cancelAppointment')}
                            </Button>
                            <Button type="button" variant="ghost" className="h-11" onClick={() => setCancelAppointment({ cancellationReason: '' })}>
                              {t('clear')}
                            </Button>
                          </div>
                        </form>
                      </div>

                      <div className="flex justify-end md:col-span-2">
                        <Button type="button" variant="outline" className="h-11" onClick={closePanel}>
                          <X aria-hidden /> {tc('close')}
                        </Button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}

        {appointmentsPagination && appointments.length > 0 && (
          <Pager
            text={t('pageOf', { page: appointmentsPagination.page, pages: appointmentsPagination.pages })}
            prevDisabled={!appointmentsPagination.hasPrev || loadingState.fetchingAppointments}
            nextDisabled={!appointmentsPagination.hasNext || loadingState.fetchingAppointments}
            onPrev={() => setAppointmentsFilters({ ...appointmentsFilters, page: appointmentsPagination.page - 1 })}
            onNext={() => setAppointmentsFilters({ ...appointmentsFilters, page: appointmentsPagination.page + 1 })}
          />
        )}
      </Section>

      {/* ====== Book Appointment ====== */}
      <div id="book" className="scroll-mt-24">
        {facilityBooking ? (
          <Notice className="mb-4">
            {t('facilityNotice')}{' '}
            <a href="/patient/appointments/facility" className="font-medium text-brand-700 underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{t('facilityNoticeLink')}</a>
          </Notice>
        ) : null}
        <Section title={t('bookNewTitle')} description={t('bookNewDescription')}>
          <form onSubmit={handleCreateAppointment} className="grid grid-cols-1 gap-4 md:grid-cols-2" aria-describedby={bookError ? 'book-error' : undefined}>
            <div className="md:col-span-2"><PersonSwitcher value={bookFor} onChange={setBookFor} /></div>
            <label className="grid gap-1.5">
              <span className={labelClass}>{t('doctorLabel')} <Req /></span>
              <div className="relative">
                <Stethoscope className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
                <select
                  name="doctorId"
                  value={newAppointment.doctorId}
                  onChange={(e) => handleInputChange(e, setNewAppointment, newAppointment)}
                  className={cn(selectClass, 'pl-9')}
                  required
                >
                  <option value="">{t('selectDoctor')}</option>
                  {preselectedUnknown && <option value={newAppointment.doctorId}>{t('doctorFromSearch')}</option>}
                  {doctors.map(d => (
                    <option key={d.doctorId} value={d.doctorId}>
                      {t('doctorOption', { name: `${d.user.profile?.firstName ?? ''} ${d.user.profile?.lastName ?? ''}`.trim(), specialty: d.specialty, fee: formatRwf(d.consultationFee) })}
                    </option>
                  ))}
                </select>
              </div>
            </label>

            <label className="grid gap-1.5">
              <span className={labelClass}>{t('typeLabel')}</span>
              <select
                name="appointmentType"
                value={newAppointment.appointmentType}
                onChange={(e) => handleInputChange(e, setNewAppointment, newAppointment)}
                className={selectClass}
                required
              >
                <option value="consultation">{t('typeConsultation')}</option>
                <option value="follow_up">{t('typeFollowUp')}</option>
              </select>
            </label>

            <label className="grid gap-1.5">
              <span className={labelClass}>{t('dateLabel')} <Req /></span>
              <div className="relative">
                <Calendar className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
                <Input
                  type="date"
                  name="scheduledDate"
                  value={newAppointment.scheduledDate}
                  onChange={(e) => handleInputChange(e, setNewAppointment, newAppointment)}
                  className="h-11 pl-9"
                  min={new Date().toISOString().split('T')[0]}
                  required
                />
              </div>
            </label>

            <label className="grid gap-1.5">
              <span className={labelClass}>{t('timeLabel')} <Req /></span>
              <div className="relative">
                <Clock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
                <Input
                  type="time"
                  name="scheduledTime"
                  value={newAppointment.scheduledTime}
                  onChange={(e) => handleInputChange(e, setNewAppointment, newAppointment)}
                  className="h-11 pl-9"
                  required
                />
              </div>
            </label>

            {loadingState.fetchingAvailability && (
              <p className="text-sm text-muted-foreground md:col-span-2" aria-live="polite">{t('checkingSlots')}</p>
            )}

            {showNoSlots ? (
              <p className="text-sm text-muted-foreground md:col-span-2" aria-live="polite">{t('noSlots')}</p>
            ) : null}

            {availabilitySlots.length > 0 && (
              <div className="md:col-span-2">
                <span className={cn(labelClass, 'mb-2 block')} id="slots-label">{t('availableSlots')}</span>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6" role="group" aria-labelledby="slots-label">
                  {availabilitySlots.map(time => {
                    const selected = newAppointment.scheduledTime === formatTimeForDisplay(time);
                    return (
                      <button
                        key={time}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => handleTimeSlotSelect(time)}
                        className={cn(
                          'h-11 rounded-lg border text-sm font-medium tabular-nums transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                          selected
                            ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                            : 'border-brand-200 bg-brand-50 text-brand-700 hover:bg-brand-100',
                        )}
                      >
                        {formatTimeForDisplay(time)}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="grid gap-4 md:col-span-2">
              <PayerStep value={payer} onChange={setPayer} idPrefix="book-payer" />
              <BookingQuoteBox doctorId={newAppointment.doctorId} payer={payer} />
            </div>

            {/* No reason or notes here: appointments have nowhere to store them, so the doctor would never
                see what was typed. To ask for a reason for the visit, add it to the appointment contract first. */}
            {bookError ? (
              <p id="book-error" role="alert" className="text-sm font-medium text-rose-700 md:col-span-2">{bookError}</p>
            ) : null}
            <div className="flex justify-end md:col-span-2">
              <Button type="submit" disabled={loadingState.booking} className="h-11 w-full sm:w-auto">
                <CalendarPlus aria-hidden /> {loadingState.booking ? t('booking') : t('confirmBooking')}
              </Button>
            </div>
          </form>
        </Section>
      </div>

      {/* ====== Doctor Search ====== */}
      <Section
        title={t('findDoctor')}
        description={doctorsPagination ? t('doctorsAvailable', { count: doctorsPagination.total }) : undefined}
      >
        <form
          className="grid grid-cols-1 gap-4 sm:grid-cols-2"
          onSubmit={(e) => { e.preventDefault(); fetchDoctors(); }}
        >
          <label className="grid gap-1.5">
            <span className={labelClass}>{t('specialty')}</span>
            <Input type="text" name="specialty" className="h-11" value={doctorFilters.specialty} onChange={handleDoctorFilterChange} placeholder={t('specialtyPlaceholder')} />
          </label>
          <label className="grid gap-1.5">
            <span className={labelClass}>{t('search')}</span>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
              <Input type="text" name="search" value={doctorFilters.search} onChange={handleDoctorFilterChange} placeholder={t('searchPlaceholder')} className="h-11 pl-9" />
            </div>
          </label>

          <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
            <Button type="submit" className="h-11" disabled={loadingState.fetchingDoctors}>
              <Search aria-hidden /> {loadingState.fetchingDoctors ? t('searching') : t('searchDoctors')}
            </Button>
            <Button type="button" variant="outline" className="h-11" onClick={resetDoctorFilters}>{t('resetFilters')}</Button>
          </div>
        </form>

        {loadingState.fetchingDoctors && doctors.length === 0 ? (
          <div className="mt-5"><Loading /></div>
        ) : doctors.length > 0 ? (
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {doctors.map(d => (
              <div key={d.doctorId} className="flex flex-col gap-3 rounded-xl border border-border p-4">
                <div className="flex items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-50 text-sm font-semibold text-brand-700" aria-hidden>
                    {initials(d.user.profile?.firstName, d.user.profile?.lastName)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-medium text-slate-900">{d.user.profile?.firstName} {d.user.profile?.lastName}</p>
                    <p className="truncate text-xs text-muted-foreground">{d.specialty}</p>
                  </div>
                </div>
                <div>
                  <LicenceBadge licence={d.licence} />
                </div>
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="text-slate-700">{formatRwf(d.consultationFee)}</span>
                  <StatusBadge value={d.isActive ? 'active' : 'inactive'} />
                </div>
                <Button
                  variant="secondary"
                  className="h-11"
                  onClick={() => {
                    setNewAppointment({ ...newAppointment, doctorId: d.doctorId });
                    document.getElementById('book')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  <CalendarPlus aria-hidden /> {t('bookWithDoctor')}
                </Button>
              </div>
            ))}
          </div>
        ) : !loadingState.fetchingDoctors ? (
          <Empty
            icon={UserRound}
            action={<Button variant="outline" className="h-11" onClick={resetDoctorFilters}>{t('resetFilters')}</Button>}
          >
            {t('noDoctors')}
          </Empty>
        ) : null}

        {doctorsPagination && doctors.length > 0 && (
          <div className="-mx-5 -mb-5 mt-5">
            <Pager
              text={t('pageOf', { page: doctorsPagination.page, pages: doctorsPagination.pages })}
              prevDisabled={!doctorsPagination.hasPrev || loadingState.fetchingDoctors}
              nextDisabled={!doctorsPagination.hasNext || loadingState.fetchingDoctors}
              onPrev={() => setDoctorFilters({ ...doctorFilters, page: doctorsPagination.page - 1 })}
              onNext={() => setDoctorFilters({ ...doctorFilters, page: doctorsPagination.page + 1 })}
            />
          </div>
        )}
      </Section>
    </div>
  );
}

function Pager({
  text: label,
  prevDisabled,
  nextDisabled,
  onPrev,
  onNext,
}: {
  text: string;
  prevDisabled: boolean;
  nextDisabled: boolean;
  onPrev: () => void;
  onNext: () => void;
}) {
  const tc = useT(common);
  return (
    <div className="flex items-center justify-between gap-3 border-t border-border px-5 py-3">
      <p className="text-xs text-muted-foreground" aria-live="polite">{label}</p>
      <div className="flex gap-2">
        <Button variant="outline" className="h-11" disabled={prevDisabled} onClick={onPrev}>{tc('previous')}</Button>
        <Button variant="outline" className="h-11" disabled={nextDisabled} onClick={onNext}>{tc('next')}</Button>
      </div>
    </div>
  );
}
