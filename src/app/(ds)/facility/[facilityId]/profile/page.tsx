'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Section, errorText } from '@/components/dashboard/common';
import { LABEL, useWorkspace } from '@/components/facility/ops/shared';
import { useUpdateFacilityProfile } from '@/hooks/useFacilityOps';
import { WEEKDAYS, type OpeningHours, type ProfileInput, type Weekday } from '@/types/facility';

// FA02: the facility's public profile. Name, type and registration number change only through a platform admin.

type DayRow = { open: boolean; from: string; to: string };
const DAYS: Weekday[] = ['1', '2', '3', '4', '5', '6', '0'];

const toRows = (hours: OpeningHours | null): Record<Weekday, DayRow> =>
  Object.fromEntries(
    DAYS.map((d) => [d, hours?.[d] ? { open: true, from: hours[d]!.open.slice(0, 5), to: hours[d]!.close.slice(0, 5) } : { open: false, from: '08:00', to: '17:00' }]),
  ) as Record<Weekday, DayRow>;

const blank = (v: string) => (v.trim() ? v.trim() : null);

export default function FacilityProfilePage() {
  const { facilityId, profile } = useWorkspace();
  const update = useUpdateFacilityProfile(facilityId);
  const f = profile.data!;

  const [form, setForm] = useState({ district: '', address: '', latitude: '', longitude: '', description: '', contactEmail: '', contactPhone: '' });
  const [days, setDays] = useState<Record<Weekday, DayRow>>(toRows(null));

  useEffect(() => {
    setForm({
      district: f.district ?? '',
      address: f.address ?? '',
      latitude: f.latitude ?? '',
      longitude: f.longitude ?? '',
      description: f.description ?? '',
      contactEmail: f.contactEmail ?? '',
      contactPhone: f.contactPhone ?? '',
    });
    setDays(toRows(f.openingHours));
  }, [f]);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((s) => ({ ...s, [key]: e.target.value }));

  const onSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const lat = form.latitude.trim() ? Number(form.latitude) : null;
    const lng = form.longitude.trim() ? Number(form.longitude) : null;
    if ((lat !== null && (Number.isNaN(lat) || lat < -90 || lat > 90)) || (lng !== null && (Number.isNaN(lng) || lng < -180 || lng > 180))) {
      toast.error('Latitude must be between -90 and 90, longitude between -180 and 180.');
      return;
    }
    const openingHours: OpeningHours = {};
    for (const d of DAYS) {
      const row = days[d];
      if (!row.open) continue;
      if (row.from >= row.to) {
        toast.error(`${WEEKDAYS[Number(d)]}: closing time must be after opening time.`);
        return;
      }
      openingHours[d] = { open: row.from, close: row.to };
    }
    const body: ProfileInput = {
      district: blank(form.district),
      address: blank(form.address),
      latitude: lat,
      longitude: lng,
      description: blank(form.description),
      contactEmail: blank(form.contactEmail),
      contactPhone: blank(form.contactPhone),
      openingHours: Object.keys(openingHours).length ? openingHours : null,
    };
    try {
      const result = await update.mutateAsync(body);
      toast.success(result.changed.length ? `Saved: ${result.changed.join(', ')}` : 'Nothing changed');
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  return (
    <form onSubmit={onSave} className="space-y-6">
      <Section title="Registered details" description="These change only through a platform admin.">
        <dl className="grid gap-4 text-sm sm:grid-cols-3">
          <div><dt className="text-muted-foreground">Name</dt><dd className="font-medium">{f.name}</dd></div>
          <div><dt className="text-muted-foreground">Type</dt><dd className="capitalize">{f.facilityType.replace(/_/g, ' ')}</dd></div>
          <div><dt className="text-muted-foreground">Registration number</dt><dd>{f.registrationNumber}</dd></div>
        </dl>
      </Section>

      <Section title="Location and contact">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1.5"><span className={LABEL}>District</span><Input value={form.district} onChange={set('district')} maxLength={100} /></label>
          <label className="space-y-1.5"><span className={LABEL}>Address</span><Input value={form.address} onChange={set('address')} maxLength={300} /></label>
          <label className="space-y-1.5"><span className={LABEL}>Latitude</span><Input inputMode="decimal" value={form.latitude} onChange={set('latitude')} placeholder="-1.9441" /></label>
          <label className="space-y-1.5"><span className={LABEL}>Longitude</span><Input inputMode="decimal" value={form.longitude} onChange={set('longitude')} placeholder="30.0619" /></label>
          <label className="space-y-1.5"><span className={LABEL}>Contact email</span><Input type="email" value={form.contactEmail} onChange={set('contactEmail')} /></label>
          <label className="space-y-1.5"><span className={LABEL}>Contact phone</span><Input value={form.contactPhone} onChange={set('contactPhone')} maxLength={20} /></label>
          <label className="space-y-1.5 sm:col-span-2"><span className={LABEL}>Description</span><Textarea value={form.description} onChange={set('description')} maxLength={1000} rows={3} /></label>
        </div>
      </Section>

      <Section title="Opening hours" description="Patients see these in the facility directory.">
        <div className="space-y-2">
          {DAYS.map((d) => {
            const row = days[d];
            const change = (patch: Partial<DayRow>) => setDays((s) => ({ ...s, [d]: { ...s[d], ...patch } }));
            return (
              <div key={d} className="flex flex-wrap items-center gap-3 text-sm">
                <label className="flex w-36 items-center gap-2">
                  <input type="checkbox" checked={row.open} onChange={(e) => change({ open: e.target.checked })} />
                  {WEEKDAYS[Number(d)]}
                </label>
                {row.open ? (
                  <>
                    <Input type="time" className="w-32" value={row.from} onChange={(e) => change({ from: e.target.value })} aria-label={`${WEEKDAYS[Number(d)]} opens`} />
                    <span>to</span>
                    <Input type="time" className="w-32" value={row.to} onChange={(e) => change({ to: e.target.value })} aria-label={`${WEEKDAYS[Number(d)]} closes`} />
                  </>
                ) : (
                  <span className="text-muted-foreground">Closed</span>
                )}
              </div>
            );
          })}
        </div>
      </Section>

      <div className="flex justify-end">
        <Button type="submit" disabled={update.isPending}>{update.isPending ? 'Saving…' : 'Save profile'}</Button>
      </div>
    </form>
  );
}
