'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { Building2, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { DistrictSelect } from '@/components/ui/DistrictSelect';
import { Empty, Loading, Notice, PageHeader, Section, errorText, formatRwf } from '@/components/dashboard/common';
import { LABEL, SELECT, hhmm, kigaliToday, label } from '@/components/facility/ops/shared';
import { useBookServiceAppointment, useDirectory, useDirectoryFacility, useServiceSlots } from '@/hooks/useFacilityOps';
import { WEEKDAYS, type DirectoryService, type Weekday } from '@/types/facility';
import type { FacilityType } from '@/types/admin-ops';
import { cn } from '@/lib/utils';
import { useFeatures } from '@/hooks/usePlatform';

// FA06/FA07: book a facility's approved service. Facility → service and doctor → date → free slot → book.
// Booking a doctor directly stays on the main appointments page.

const TYPES: FacilityType[] = ['hospital', 'clinic', 'private_practice', 'health_center'];

// AD14: facility booking can be switched off.
export default function BookAtFacilityPage() {
  const { isOn } = useFeatures();
  if (!isOn('facility_booking')) {
    return (
      <div className="space-y-6">
        <PageHeader title="Book at a facility" />
        <Notice tone="warning">Booking at a facility is paused at the moment. You can still <Link href="/patient/appointments" className="underline">book a doctor directly</Link>.</Notice>
      </div>
    );
  }
  return <BookAtFacility />;
}

function BookAtFacility() {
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
    try {
      await book.mutateAsync({
        doctorId,
        serviceId: service.serviceId,
        scheduledDate: date,
        scheduledTime: time,
        appointmentType: service.mode === 'telemedicine' ? 'telemedicine' : 'consultation',
      });
      toast.success('Appointment booked.');
      router.push('/patient/appointments');
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  const f = facility.data;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Book at a facility"
        description="Choose a clinic or hospital, then one of its services."
        actions={<Button asChild variant="outline"><Link href="/patient/appointments">Back to appointments</Link></Button>}
      />

      {!facilityId ? (
        <>
          <Section title="Find a facility">
            <form
              className="grid gap-4 sm:grid-cols-5"
              onSubmit={(e) => {
                e.preventDefault();
                setApplied(filters);
              }}
            >
              <label className="space-y-1.5 sm:col-span-2"><span className={LABEL}>Name</span><Input value={filters.q} onChange={(e) => setFilters((s) => ({ ...s, q: e.target.value }))} /></label>
              <label className="space-y-1.5"><span className={LABEL}>District</span><DistrictSelect value={filters.district} onChange={(d) => setFilters((s) => ({ ...s, district: d ?? '' }))} emptyLabel="Any district" /></label>
              <label className="space-y-1.5">
                <span className={LABEL}>Type</span>
                <select className={SELECT} value={filters.type} onChange={(e) => setFilters((s) => ({ ...s, type: e.target.value }))}>
                  <option value="">Any</option>
                  {TYPES.map((t) => <option key={t} value={t}>{label(t)}</option>)}
                </select>
              </label>
              <label className="space-y-1.5"><span className={LABEL}>Specialty</span><Input value={filters.specialty} onChange={(e) => setFilters((s) => ({ ...s, specialty: e.target.value }))} /></label>
              <div className="flex justify-end sm:col-span-5"><Button type="submit">Search</Button></div>
            </form>
          </Section>

          {directory.isLoading ? (
            <Loading />
          ) : directory.error ? (
            <Notice tone="error">{errorText(directory.error, 'Facilities could not be loaded.')}</Notice>
          ) : !directory.data?.length ? (
            <Section title="Facilities"><Empty icon={Building2}>No facilities match.</Empty></Section>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {directory.data.map((d) => (
                <button
                  key={d.facilityId}
                  type="button"
                  onClick={() => pickFacility(d.facilityId)}
                  className="rounded-2xl border border-border bg-card p-5 text-left shadow-[var(--shadow-card)] transition hover:border-brand-300"
                >
                  <div className="font-semibold text-slate-900">{d.name}</div>
                  <div className="mt-0.5 text-xs capitalize text-muted-foreground">{label(d.facilityType)} · {d.organizationName}</div>
                  {d.district || d.address ? (
                    <div className="mt-2 flex items-center gap-1 text-sm text-slate-700"><MapPin className="size-3.5" />{[d.address, d.district].filter(Boolean).join(', ')}</div>
                  ) : null}
                  <div className="mt-2 text-xs text-muted-foreground">
                    {d.services.length ? d.services.slice(0, 4).map((s) => s.name).join(' · ') + (d.services.length > 4 ? ` +${d.services.length - 4}` : '') : 'No bookable services yet'}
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
          <Notice tone="error">{errorText(facility.error, 'This facility could not be loaded.')}</Notice>
          <Button variant="outline" onClick={() => setFacilityId(undefined)}>Back to facilities</Button>
        </div>
      ) : (
        <>
          <Section
            title={f.name}
            description={[label(f.facilityType), f.address, f.district, f.contactPhone].filter(Boolean).join(' · ')}
            action={<Button size="sm" variant="outline" onClick={() => setFacilityId(undefined)}>Change facility</Button>}
          >
            {f.description ? <p className="mb-3 text-sm text-slate-700">{f.description}</p> : null}
            {f.openingHours && Object.keys(f.openingHours).length ? (
              <p className="text-xs text-muted-foreground">
                Open: {(Object.keys(f.openingHours) as Weekday[]).sort().map((d) => `${WEEKDAYS[Number(d)].slice(0, 3)} ${hhmm(f.openingHours![d]!.open)}–${hhmm(f.openingHours![d]!.close)}`).join(' · ')}
              </p>
            ) : null}
          </Section>

          <Section flush title="1. Choose a service">
            {!f.services.length ? (
              <Empty>No bookable services at this facility yet.</Empty>
            ) : (
              <ul className="divide-y divide-border text-sm">
                {f.services.map((s) => (
                  <li key={s.serviceId}>
                    <button
                      type="button"
                      onClick={() => pickService(s)}
                      className={cn('flex w-full flex-wrap items-center justify-between gap-3 px-5 py-3 text-left hover:bg-slate-50', service?.serviceId === s.serviceId && 'bg-brand-50/60')}
                    >
                      <span>
                        <span className="font-medium text-slate-900">{s.name}</span>
                        <span className="block text-xs text-muted-foreground">
                          {[s.specialty, s.departmentName, label(s.mode), `${s.durationMinutes} min`].filter(Boolean).join(' · ')}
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
            <Section title="2. Doctor and time">
              {!service.doctors?.length ? (
                <Notice tone="info">No doctor has approved working hours for this service yet. Try another service or facility.</Notice>
              ) : (
                <div className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="space-y-1.5">
                      <span className={LABEL}>Doctor</span>
                      <select className={SELECT} value={doctorId} onChange={(e) => { setDoctorId(e.target.value); setTime(''); }}>
                        <option value="">Choose…</option>
                        {service.doctors.map((d) => <option key={d.doctorId} value={d.doctorId}>{d.name}{d.specialty ? ` (${d.specialty})` : ''}</option>)}
                      </select>
                    </label>
                    <label className="space-y-1.5">
                      <span className={LABEL}>Date</span>
                      <Input type="date" min={kigaliToday()} value={date} onChange={(e) => { setDate(e.target.value); setTime(''); }} />
                    </label>
                  </div>

                  {doctorId ? (
                    slots.isLoading ? (
                      <Loading rows={1} />
                    ) : slots.error ? (
                      <Notice tone="error">{errorText(slots.error, 'Free times could not be loaded.')}</Notice>
                    ) : !slots.data?.length ? (
                      <Notice tone="info">No free times on this day. Try another date.</Notice>
                    ) : (
                      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Free times">
                        {slots.data.map((t) => (
                          <button
                            key={t}
                            type="button"
                            role="radio"
                            aria-checked={time === t}
                            onClick={() => setTime(t)}
                            className={cn('rounded-lg border px-3 py-1.5 text-sm tabular-nums', time === t ? 'border-brand-600 bg-brand-600 text-white' : 'border-border hover:bg-slate-50')}
                          >
                            {hhmm(t)}
                          </button>
                        ))}
                      </div>
                    )
                  ) : null}

                  <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-4">
                    {time ? (
                      <span className="text-sm text-slate-700">
                        {service.name} on {date} at {hhmm(time)} · {formatRwf(service.price)}
                      </span>
                    ) : null}
                    <Button disabled={!time || book.isPending} onClick={onBook}>{book.isPending ? 'Booking…' : 'Book appointment'}</Button>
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
