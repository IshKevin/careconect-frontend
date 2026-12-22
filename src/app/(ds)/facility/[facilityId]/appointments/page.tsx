'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { CalendarDays } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { DataTable, Empty, Loading, Notice, Section, StatusBadge, errorText, isOpenAppointment } from '@/components/dashboard/common';
import { LABEL, SELECT, hhmm, isManager, kigaliToday, label, useWorkspace } from '@/components/facility/ops/shared';
import { useAppointmentAction, useFacilityAppointments } from '@/hooks/useFacilityOps';
import { useDepartments } from '@/hooks/useFacilityWorkspace';
import type { AppointmentAction, FacilityAppointment } from '@/types/facility';

// FA07: the facility's appointments (who and when, never why). Front desk confirms, checks in, marks missed and cancels.

const STATUSES = ['scheduled', 'confirmed', 'in_progress', 'completed', 'cancelled', 'rescheduled', 'no_show'];

export default function FacilityAppointmentsPage() {
  const { facilityId, role } = useWorkspace();
  const frontDesk = isManager(role) || role === 'receptionist';
  const today = kigaliToday();
  const [filters, setFilters] = useState({ from: today, to: today, status: '', departmentId: '' });
  const appointments = useFacilityAppointments(facilityId, {
    from: filters.from || undefined,
    to: filters.to || undefined,
    status: filters.status || undefined,
    departmentId: filters.departmentId || undefined,
  });
  const departments = useDepartments(facilityId);
  const act = useAppointmentAction(facilityId);
  const [cancelling, setCancelling] = useState<FacilityAppointment | null>(null);
  const [reason, setReason] = useState('');

  const run = async (a: FacilityAppointment, action: AppointmentAction, why?: string) => {
    try {
      await act.mutateAsync({ appointmentId: a.appointmentId, action, reason: why });
      toast.success({ confirm: 'Confirmed.', cancel: 'Cancelled. The patient is told.', 'no-show': 'Marked as missed.', 'check-in': 'Checked in. The patient is in the queue.' }[action]);
      return true;
    } catch (err) {
      // The server explains 400/409 refusals (wrong day, already checked in, etc.).
      toast.error(errorText(err));
      return false;
    }
  };

  const onCancel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cancelling) return;
    if (reason.trim().length < 3) return toast.error('Give a reason (at least 3 characters). The patient sees it.');
    if (await run(cancelling, 'cancel', reason.trim())) {
      setCancelling(null);
      setReason('');
    }
  };

  const setF = (key: keyof typeof filters) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setFilters((s) => ({ ...s, [key]: e.target.value }));

  return (
    <div className="space-y-6">
      <Section title="Filter">
        <div className="grid gap-4 sm:grid-cols-5">
          <label className="space-y-1.5"><span className={LABEL}>From</span><Input type="date" value={filters.from} onChange={setF('from')} /></label>
          <label className="space-y-1.5"><span className={LABEL}>To</span><Input type="date" value={filters.to} onChange={setF('to')} /></label>
          <label className="space-y-1.5">
            <span className={LABEL}>Status</span>
            <select className={SELECT} value={filters.status} onChange={setF('status')}>
              <option value="">Any</option>
              {STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}
            </select>
          </label>
          <label className="space-y-1.5">
            <span className={LABEL}>Department</span>
            <select className={SELECT} value={filters.departmentId} onChange={setF('departmentId')}>
              <option value="">Any</option>
              {(departments.data ?? []).map((d) => <option key={d.departmentId} value={d.departmentId}>{d.name}</option>)}
            </select>
          </label>
          <div className="flex items-end">
            <Button variant="outline" onClick={() => setFilters({ from: today, to: today, status: '', departmentId: '' })}>Today</Button>
          </div>
        </div>
      </Section>

      {cancelling ? (
        <Section title={`Cancel ${cancelling.patient.name ?? 'appointment'} at ${hhmm(cancelling.scheduledTime)}`}>
          <form onSubmit={onCancel} className="space-y-3">
            <label className="block space-y-1.5">
              <span className={LABEL}>Reason (the patient sees this)</span>
              <Input value={reason} onChange={(e) => setReason(e.target.value)} maxLength={500} required minLength={3} />
            </label>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setCancelling(null)}>Keep appointment</Button>
              <Button type="submit" variant="destructive" disabled={act.isPending}>Cancel appointment</Button>
            </div>
          </form>
        </Section>
      ) : null}

      <Section flush title="Appointments">
        {appointments.isLoading ? (
          <div className="p-5"><Loading /></div>
        ) : appointments.error ? (
          <div className="p-5"><Notice tone="error">{errorText(appointments.error, 'Appointments could not be loaded.')}</Notice></div>
        ) : !appointments.data?.length ? (
          <Empty icon={CalendarDays}>No appointments for these filters.</Empty>
        ) : (
          <DataTable>
            <thead>
              <tr><th>When</th><th>Patient</th><th>Doctor</th><th>Service</th><th>Status</th><th>Queue</th><th><span className="sr-only">Actions</span></th></tr>
            </thead>
            <tbody>
              {appointments.data.map((a) => {
                const open = isOpenAppointment(a.appointmentStatus);
                const isToday = a.scheduledDate === today;
                return (
                  <tr key={a.appointmentId}>
                    <td className="whitespace-nowrap">
                      <div className="font-medium text-slate-900">{hhmm(a.scheduledTime)}</div>
                      <div className="text-xs text-muted-foreground">{a.scheduledDate}</div>
                    </td>
                    <td>
                      <div>{a.patient.name ?? '—'}</div>
                      <div className="text-xs text-muted-foreground">{a.patient.phoneNumber ?? ''}</div>
                    </td>
                    <td>{a.doctor.name ?? '—'}</td>
                    <td>
                      <div>{a.service?.name ?? label(a.appointmentType)}</div>
                      <div className="text-xs text-muted-foreground">{a.department?.name ?? ''}</div>
                    </td>
                    <td>
                      <StatusBadge value={a.appointmentStatus} />
                      {a.cancellationReason ? <div className="mt-1 max-w-48 text-xs text-muted-foreground">{a.cancellationReason}</div> : null}
                    </td>
                    <td>{a.queue ? <StatusBadge value={a.queue.status} /> : <span className="text-xs text-muted-foreground">—</span>}</td>
                    <td className="text-right">
                      {open ? (
                        <span className="inline-flex flex-wrap justify-end gap-2">
                          {frontDesk && a.appointmentStatus === 'scheduled' ? (
                            <Button size="sm" variant="outline" disabled={act.isPending} onClick={() => run(a, 'confirm')}>Confirm</Button>
                          ) : null}
                          {isToday && !a.queue ? (
                            <Button size="sm" disabled={act.isPending} onClick={() => run(a, 'check-in')}>Check in</Button>
                          ) : null}
                          {frontDesk && !a.queue ? (
                            <Button size="sm" variant="ghost" disabled={act.isPending} onClick={() => run(a, 'no-show')}>Missed</Button>
                          ) : null}
                          {frontDesk ? (
                            <Button size="sm" variant="ghost" onClick={() => { setCancelling(a); setReason(''); }}>Cancel</Button>
                          ) : null}
                        </span>
                      ) : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </DataTable>
        )}
      </Section>
    </div>
  );
}
