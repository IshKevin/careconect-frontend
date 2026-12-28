'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { Building2, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { DistrictSelect } from '@/components/ui/DistrictSelect';
import { Empty, ErrorState, Loading, Notice, PageHeader, Section, errorText, formatRwf } from '@/components/dashboard/common';
import { LABEL, SELECT, facilityTypeLabel, hhmm, kigaliToday, serviceModeLabel } from '@/components/facility/ops/shared';
import { useBookServiceAppointment, useDirectory, useDirectoryFacility, useServiceSlots } from '@/hooks/useFacilityOps';
import type { DirectoryService, Weekday } from '@/types/facility';
import type { FacilityType } from '@/types/admin-ops';
import { cn } from '@/lib/utils';
import { useFeatures } from '@/hooks/usePlatform';
import { useT } from '@/i18n/I18nProvider';
import { formatDate, weekdayShort } from '@/i18n/format';
import text from '@/i18n/messages/facilityBooking';
import billingText from '@/i18n/messages/billing';
import { BookingQuoteBox, EMPTY_PAYER, PayerStep } from '@/components/billing/BookingPayment';
import { PersonSwitcher } from '@/components/billing/PersonSwitcher';
import { payerFields, type PayerChoice } from '@/lib/api/billing';

/** Short weekday name for an opening-hours key ('0' = Sunday): 3 January 2027 was a Sunday. */
const dayName = (d: Weekday) => weekdayShort(`2027-01-${String(3 + Number(d)).padStart(2, '0')}`);

// FA06/FA07: book a facility's approved service. Facility → service and doctor → date → free slot → book.
// Booking a doctor directly stays on the main appointments page.

const TYPES: FacilityType[] = ['hospital', 'clinic', 'private_practice', 'health_center'];

// AD14: facility booking can be switched off.
export default function BookAtFacilityPage() {
  const { isOn } = useFeatures();
  const t = useT(text);
  if (!isOn('facility_booking')) {
    return (
      <div className="space-y-6">
        <PageHeader title={t('title')} />
        <Notice tone="warning">
          {t('paused')}{' '}
          <Link href="/patient/appointments" className="font-medium underline">{t('bookDoctorDirectly')}</Link>
        </Notice>
      </div>
    );
  }
  return <BookAtFacility />;
}

function BookAtFacility() {
  const t = useT(text);
  const router = useRouter();
  const [filters, setFilters] = useState({ q: '', district: '', type: '', specialty: '' });
  const [applied, setApplied] = useState(filters);
  const directory = useDirectory({
    q: applied.q.trim() || undefined,
    district: applied.district.trim() || undefined,
    type: applied.type || undefined,
    specialty: applied.specialty.trim() || undefined,
  });

  const [facilityId, setFacilityId] = useState<string | undefined>();
  const facility = useDirectoryFacility(facilityId);
  const [service, setService] = useState<DirectoryService | null>(null);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState(kigaliToday(1));
  const slots = useServiceSlots(service?.serviceId, doctorId || undefined, date);
  const [time, setTime] = useState('');
  const book = useBookServiceAppointment();
  const tb = useT(billingText);
  const [payer, setPayer] = useState<PayerChoice>(EMPTY_PAYER);
  const [bookFor, setBookFor] = useState('');

  const pickFacility = (id: string) => {
    setFacilityId(id);
    setService(null);
    setDoctorId('');
    setTime('');
  };

  const pickService = (s: DirectoryService) => {
    setService(s);
    setDoctorId(s.doctors?.length === 1 ? s.doctors[0].doctorId : '');
    setTime('');
  };

  const onBook = async () => {
    if (!service || !doctorId || !time) return;
    const paying = payerFields(payer);
    if (!paying) {
      toast.error(payer.payerType === 'insured' ? tb('errInsurerDetails') : tb('errChoosePayer'));
      return;
    }
    try {
      await book.mutateAsync({
        ...paying,
        ...(bookFor ? { patientUserId: bookFor } : {}),
        doctorId,
        serviceId: service.serviceId,
        scheduledDate: date,
        scheduledTime: time,
        appointmentType: service.mode === 'telemedicine' ? 'telemedicine' : 'consultation',
      });
      toast.success(t('booked'));
      router.push('/patient/appointments');
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  const f = facility.data;

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('title')}
        description={t('description')}
        actions={<Button asChild variant="outline" className="h-11"><Link href="/patient/appointments">{t('backToAppointments')}</Link></Button>}
      />

      {!facilityId ? (
        <>
          <Section title={t('findFacility')}>
            <form
              className="grid gap-4 sm:grid-cols-5"
              onSubmit={(e) => {
                e.preventDefault();
                setApplied(filters);
              }}
            >
              <label className="block space-y-1.5 sm:col-span-2"><span className={LABEL}>{t('name')}</span><Input className="h-11" value={filters.q} onChange={(e) => setFilters((s) => ({ ...s, q: e.target.value }))} /></label>
              <label className="block space-y-1.5"><span className={LABEL}>{t('district')}</span><DistrictSelect className="min-h-11" value={filters.district} onChange={(d) => setFilters((s) => ({ ...s, district: d ?? '' }))} emptyLabel={t('anyDistrict')} /></label>
              <label className="block space-y-1.5">
                <span className={LABEL}>{t('type')}</span>
                <select className={SELECT} value={filters.type} onChange={(e) => setFilters((s) => ({ ...s, type: e.target.value }))}>
                  <option value="">{t('any')}</option>
                  {TYPES.map((ty) => <option key={ty} value={ty}>{facilityTypeLabel(ty)}</option>)}
                </select>
              </label>
              <label className="block space-y-1.5"><span className={LABEL}>{t('specialty')}</span><Input className="h-11" value={filters.specialty} onChange={(e) => setFilters((s) => ({ ...s, specialty: e.target.value }))} /></label>
              <div className="flex justify-end sm:col-span-5"><Button type="submit" className="h-11">{t('search')}</Button></div>
            </form>
          </Section>

          {directory.isLoading ? (
            <Loading />
          ) : directory.error ? (
            <Section title={t('facilities')}><ErrorState message={errorText(directory.error, t('errFacilities'))} onRetry={() => directory.refetch()} /></Section>
          ) : !directory.data?.length ? (
            <Section title={t('facilities')}>
              <Empty
                icon={Building2}
                action={<Button type="button" variant="outline" className="h-11" onClick={() => { const none = { q: '', district: '', type: '', specialty: '' }; setFilters(none); setApplied(none); }}>{t('clearSearch')}</Button>}
              >
                {t('noFacilities')}
              </Empty>
            </Section>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {directory.data.map((d) => (
                <button
                  key={d.facilityId}
                  type="button"
                  onClick={() => pickFacility(d.facilityId)}
                  className="rounded-2xl border border-border bg-card p-5 text-left shadow-[var(--shadow-card)] transition hover:border-brand-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div className="font-semibold text-slate-900">{d.name}</div>
                  <div className="mt-0.5 text-xs text-muted-foreground">{facilityTypeLabel(d.facilityType)} · {d.organizationName}</div>
                  {d.district || d.address ? (
                    <div className="mt-2 flex items-center gap-1 text-sm text-slate-700"><MapPin className="size-3.5" aria-hidden />{[d.address, d.district].filter(Boolean).join(', ')}</div>
                  ) : null}
                  <div className="mt-2 text-xs text-muted-foreground">
                    {d.services.length ? d.services.slice(0, 4).map((s) => s.name).join(' · ') + (d.services.length > 4 ? ` ${t('moreServices', { count: d.services.length - 4 })}` : '') : t('noServicesYet')}
                  </div>
                </button>
              ))}
            </div>
          )}
        </>
      ) : facility.isLoading ? (
        <Loading />
      ) : facility.error || !f ? (
        <div className="space-y-3">
          <Section title={t('facilities')}>
            <ErrorState message={errorText(facility.error, t('errFacility'))} onRetry={facility.error ? () => facility.refetch() : undefined} />
          </Section>
          <Button variant="outline" className="h-11" onClick={() => setFacilityId(undefined)}>{t('backToFacilities')}</Button>
        </div>
      ) : (
        <>
          <Section
            title={f.name}
            description={[facilityTypeLabel(f.facilityType), f.address, f.district, f.contactPhone].filter(Boolean).join(' · ')}
            action={<Button variant="outline" className="h-11" onClick={() => setFacilityId(undefined)}>{t('changeFacility')}</Button>}
          >
            {f.description ? <p className="mb-3 text-sm text-slate-700">{f.description}</p> : null}
            {f.openingHours && Object.keys(f.openingHours).length ? (
              <p className="text-xs text-muted-foreground">
                {t('openHours', { hours: (Object.keys(f.openingHours) as Weekday[]).sort().map((d) => `${dayName(d)} ${hhmm(f.openingHours![d]!.open)}–${hhmm(f.openingHours![d]!.close)}`).join(' · ') })}
              </p>
            ) : null}
          </Section>

          <Section flush title={t('chooseService')}>
            {!f.services.length ? (
              <Empty action={<Button variant="outline" className="h-11" onClick={() => setFacilityId(undefined)}>{t('backToFacilities')}</Button>}>{t('noServicesHere')}</Empty>
            ) : (
              <ul className="divide-y divide-border text-sm">
                {f.services.map((s) => (
                  <li key={s.serviceId}>
                    <button
                      type="button"
                      onClick={() => pickService(s)}
                      aria-pressed={service?.serviceId === s.serviceId}
                      className={cn('flex min-h-11 w-full flex-wrap items-center justify-between gap-3 px-5 py-3 text-left hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring', service?.serviceId === s.serviceId && 'bg-brand-50/60')}
                    >
                      <span>
                        <span className="font-medium text-slate-900">{s.name}</span>
                        <span className="block text-xs text-muted-foreground">
                          {[s.specialty, s.departmentName, serviceModeLabel(s.mode), t('minutes', { count: s.durationMinutes })].filter(Boolean).join(' · ')}
                        </span>
                      </span>
                      <span className="font-medium tabular-nums">{formatRwf(s.price)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Section>

          {service ? (
            <Section title={t('doctorAndTime')}>
              {!service.doctors?.length ? (
                <Notice tone="info">{t('noDoctor')}</Notice>
              ) : (
                <div className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block space-y-1.5">
                      <span className={LABEL}>{t('doctor')}</span>
                      <select className={SELECT} value={doctorId} onChange={(e) => { setDoctorId(e.target.value); setTime(''); }}>
                        <option value="">{t('chooseDoctor')}</option>
                        {service.doctors.map((d) => <option key={d.doctorId} value={d.doctorId}>{d.name}{d.specialty ? ` (${d.specialty})` : ''}</option>)}
                      </select>
                    </label>
                    <label className="block space-y-1.5">
                      <span className={LABEL}>{t('date')}</span>
                      <Input type="date" className="h-11" min={kigaliToday()} value={date} onChange={(e) => { setDate(e.target.value); setTime(''); }} />
                    </label>
                  </div>

                  {doctorId ? (
                    slots.isLoading ? (
                      <Loading rows={1} />
                    ) : slots.error ? (
                      <ErrorState message={errorText(slots.error, t('errSlots'))} onRetry={() => slots.refetch()} />
                    ) : !slots.data?.length ? (
                      <Notice tone="info">{t('noSlotsDay')}</Notice>
                    ) : (
                      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t('freeTimes')}>
                        {slots.data.map((slot) => (
                          <button
                            key={slot}
                            type="button"
                            role="radio"
                            aria-checked={time === slot}
                            onClick={() => setTime(slot)}
                            className={cn('min-h-11 rounded-lg border px-4 text-sm tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', time === slot ? 'border-brand-600 bg-brand-600 text-white' : 'border-border hover:bg-slate-50')}
                          >
                            {hhmm(slot)}
                          </button>
                        ))}
                      </div>
                    )
                  ) : null}

                  {doctorId ? (
                    <div className="grid gap-4 border-t border-border pt-4">
                      <PersonSwitcher value={bookFor} onChange={setBookFor} />
                      <PayerStep value={payer} onChange={setPayer} idPrefix="facility-payer" />
                      <BookingQuoteBox doctorId={doctorId} serviceId={service.serviceId} payer={payer} />
                    </div>
                  ) : null}

                  <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-4">
                    {time ? (
                      <span className="text-sm text-slate-700" aria-live="polite">
                        {t('summary', { service: service.name, date: formatDate(date, 'medium'), time: hhmm(time), price: formatRwf(service.price) })}
                      </span>
                    ) : null}
                    <Button className="h-11" disabled={!time || !payerFields(payer) || book.isPending} onClick={onBook}>{book.isPending ? t('booking') : t('book')}</Button>
                  </div>
                </div>
              )}
            </Section>
          ) : null}
        </>
      )}
    </div>
  );
}
