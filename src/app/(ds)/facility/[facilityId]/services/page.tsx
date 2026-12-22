'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Stethoscope } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { DataTable, Empty, Loading, Notice, Section, StatusBadge, errorText, formatRwf } from '@/components/dashboard/common';
import { LABEL, SELECT, label, useWorkspace } from '@/components/facility/ops/shared';
import { useServiceMutations, useServices } from '@/hooks/useFacilityOps';
import { useDepartments } from '@/hooks/useFacilityWorkspace';
import type { FacilityService, ServiceInput, ServiceMode } from '@/types/facility';

// FA06: the services this facility offers. A platform admin approves each one before patients can book it.

type Form = { name: string; code: string; description: string; specialty: string; mode: ServiceMode; durationMinutes: string; price: string; departmentId: string };
const EMPTY: Form = { name: '', code: '', description: '', specialty: '', mode: 'in_person', durationMinutes: '30', price: '0', departmentId: '' };

const toForm = (s: FacilityService): Form => ({
  name: s.name,
  code: s.code ?? '',
  description: s.description ?? '',
  specialty: s.specialty ?? '',
  mode: s.mode,
  durationMinutes: String(s.durationMinutes),
  price: String(Number(s.price)),
  departmentId: s.departmentId ?? '',
});

const toBody = (f: Form): ServiceInput => ({
  name: f.name.trim(),
  code: f.code.trim() || null,
  description: f.description.trim() || null,
  specialty: f.specialty.trim() || null,
  mode: f.mode,
  durationMinutes: Number(f.durationMinutes),
  price: Number(f.price),
  departmentId: f.departmentId || null,
});

// Changing any of these on an approved service sends it back for approval.
const REVIEWED_FIELDS: (keyof Form)[] = ['name', 'price', 'durationMinutes', 'mode', 'departmentId', 'specialty'];

export default function FacilityServicesPage() {
  const { facilityId } = useWorkspace();
  const [showRetired, setShowRetired] = useState(false);
  const services = useServices(facilityId, showRetired);
  const departments = useDepartments(facilityId);
  const m = useServiceMutations(facilityId);
  const [editing, setEditing] = useState<FacilityService | 'new' | null>(null);
  const [form, setForm] = useState<Form>(EMPTY);

  const open = (s: FacilityService | 'new') => {
    setEditing(s);
    setForm(s === 'new' ? EMPTY : toForm(s));
  };

  const original = editing && editing !== 'new' ? toForm(editing) : null;
  const sendsBack =
    editing && editing !== 'new' && editing.status === 'approved' && REVIEWED_FIELDS.some((k) => original![k] !== form[k]);

  const onSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const body = toBody(form);
    if (body.name.length < 2) return toast.error('Give the service a name.');
    if (!Number.isInteger(body.durationMinutes) || body.durationMinutes! < 15 || body.durationMinutes! > 480) return toast.error('Duration must be 15 to 480 minutes.');
    if (Number.isNaN(body.price) || body.price! < 0) return toast.error('Price must be 0 or more.');
    try {
      if (editing === 'new') {
        await m.create.mutateAsync(body);
        toast.success('Service saved as a draft. Submit it for approval when ready.');
      } else if (editing) {
        const changed = Object.fromEntries(
          (Object.keys(form) as (keyof Form)[]).filter((k) => original![k] !== form[k]).map((k) => [k, body[k as keyof ServiceInput]]),
        ) as Partial<ServiceInput>;
        if (!Object.keys(changed).length) {
          setEditing(null);
          return;
        }
        const result = await m.update.mutateAsync({ serviceId: editing.serviceId, body: changed });
        toast.success(result.sentForReview ? 'Saved. The service went back for approval.' : 'Saved.');
      }
      setEditing(null);
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  const onSubmit = async (s: FacilityService) => {
    try {
      await m.submit.mutateAsync(s.serviceId);
      toast.success('Sent for approval.');
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  const onRetire = async (s: FacilityService) => {
    if (!window.confirm(`Retire ${s.name}? Patients can no longer book it. Appointments already booked stay.`)) return;
    try {
      const result = await m.retire.mutateAsync(s.serviceId);
      toast.success(`Retired. ${result.upcomingAppointmentsKept} upcoming appointment(s) kept.`);
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  const set = (key: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((s) => ({ ...s, [key]: e.target.value }));

  return (
    <div className="space-y-6">
      {editing ? (
        <Section title={editing === 'new' ? 'New service' : `Edit ${editing.name}`}>
          <form onSubmit={onSave} className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1.5"><span className={LABEL}>Name</span><Input value={form.name} onChange={set('name')} maxLength={150} required /></label>
            <label className="space-y-1.5"><span className={LABEL}>Code (optional)</span><Input value={form.code} onChange={set('code')} maxLength={30} /></label>
            <label className="space-y-1.5"><span className={LABEL}>Specialty</span><Input value={form.specialty} onChange={set('specialty')} maxLength={100} placeholder="e.g. General Practice" /></label>
            <label className="space-y-1.5">
              <span className={LABEL}>Department</span>
              <select className={SELECT} value={form.departmentId} onChange={set('departmentId')}>
                <option value="">None</option>
                {(departments.data ?? []).filter((d) => d.status === 'active' || d.departmentId === form.departmentId).map((d) => (
                  <option key={d.departmentId} value={d.departmentId}>{d.name}</option>
                ))}
              </select>
            </label>
            <label className="space-y-1.5">
              <span className={LABEL}>Mode</span>
              <select className={SELECT} value={form.mode} onChange={set('mode')}>
                <option value="in_person">In person</option>
                <option value="telemedicine">Telemedicine</option>
              </select>
            </label>
            <label className="space-y-1.5"><span className={LABEL}>Duration (minutes)</span><Input type="number" min={15} max={480} value={form.durationMinutes} onChange={set('durationMinutes')} /></label>
            <label className="space-y-1.5"><span className={LABEL}>Price (RWF)</span><Input type="number" min={0} step="1" value={form.price} onChange={set('price')} /></label>
            <label className="space-y-1.5 sm:col-span-2"><span className={LABEL}>Description</span><Textarea value={form.description} onChange={set('description')} maxLength={1000} rows={2} /></label>
            {sendsBack ? (
              <Notice tone="warning" className="sm:col-span-2">
                This service is approved. Changing its name, price, duration, mode, department or specialty sends it back for approval, and patients cannot book it until a platform admin approves it again.
              </Notice>
            ) : null}
            <div className="flex justify-end gap-2 sm:col-span-2">
              <Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
              <Button type="submit" disabled={m.create.isPending || m.update.isPending}>Save</Button>
            </div>
          </form>
        </Section>
      ) : null}

      <Section
        flush
        title="Services"
        description="Drafts and rejected services can be edited and submitted. Patients see only approved services."
        action={
          <span className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => setShowRetired((v) => !v)}>{showRetired ? 'Hide retired' : 'Show retired'}</Button>
            <Button size="sm" onClick={() => open('new')}>New service</Button>
          </span>
        }
      >
        {services.isLoading ? (
          <div className="p-5"><Loading /></div>
        ) : services.error ? (
          <div className="p-5"><Notice tone="error">{errorText(services.error, 'Services could not be loaded.')}</Notice></div>
        ) : !services.data?.length ? (
          <Empty icon={Stethoscope}>No services yet.</Empty>
        ) : (
          <DataTable>
            <thead>
              <tr><th>Service</th><th>Department</th><th>Mode</th><th>Duration</th><th>Price</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr>
            </thead>
            <tbody>
              {services.data.map((s) => (
                <tr key={s.serviceId}>
                  <td>
                    <div className="font-medium text-slate-900">{s.name}</div>
                    <div className="text-xs text-muted-foreground">{[s.code, s.specialty].filter(Boolean).join(' · ')}</div>
                    {s.status === 'rejected' && s.reviewNote ? <div className="mt-1 text-xs text-rose-700">Rejected: {s.reviewNote}</div> : null}
                  </td>
                  <td>{s.departmentName ?? '—'}</td>
                  <td className="capitalize">{label(s.mode)}</td>
                  <td>{s.durationMinutes} min</td>
                  <td className="whitespace-nowrap">{formatRwf(s.price)}</td>
                  <td><StatusBadge value={s.status} /></td>
                  <td className="text-right">
                    <span className="inline-flex gap-2">
                      {s.status !== 'retired' ? <Button size="sm" variant="outline" onClick={() => open(s)}>Edit</Button> : null}
                      {s.status === 'draft' || s.status === 'rejected' ? (
                        <Button size="sm" disabled={m.submit.isPending} onClick={() => onSubmit(s)}>Submit</Button>
                      ) : null}
                      {s.status !== 'retired' ? (
                        <Button size="sm" variant="ghost" disabled={m.retire.isPending} onClick={() => onRetire(s)}>Retire</Button>
                      ) : null}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        )}
      </Section>
    </div>
  );
}
