'use client';

import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Clock } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { DataTable, Empty, Loading, Notice, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { LABEL, SELECT, hhmm, isManager, label, useWorkspace } from '@/components/facility/ops/shared';
import { useScheduleMutations, useSchedules } from '@/hooks/useFacilityOps';
import { useMembers, useMyMemberships } from '@/hooks/useFacilityWorkspace';
import { WEEKDAYS, type FacilitySchedule } from '@/types/facility';

// FA05: working hours. A facility admin sets someone's hours (approved at once) or reviews proposed hours;
// everyone else proposes their own, which a facility admin approves.

export default function FacilitySchedulesPage() {
  const { facilityId, role } = useWorkspace();
  const manager = isManager(role);
  const mine = useMyMemberships();
  const myMembership = (mine.data ?? []).find((m) => m.facilityId === facilityId && m.givesAccess);
  const members = useMembers(facilityId);
  const schedules = useSchedules(facilityId, manager ? undefined : myMembership ? { membershipId: myMembership.membershipId } : undefined);
  const m = useScheduleMutations(facilityId);

  const [form, setForm] = useState({ membershipId: '', dayOfWeek: '1', startTime: '08:00', endTime: '12:00', slotMinutes: '30' });

  const bookable = useMemo(
    () => (members.data ?? []).filter((x) => x.status === 'active' && ['doctor', 'nurse'].includes(x.role)),
    [members.data],
  );
  const targetMembershipId = manager ? form.membershipId : myMembership?.membershipId ?? '';

  // Non-managers see only their own hours, even before the membership list loads.
  const rows = (schedules.data ?? []).filter((s) => manager || s.membershipId === myMembership?.membershipId);
  const proposed = rows.filter((s) => s.status === 'proposed');
  const approved = rows.filter((s) => s.status === 'approved');

  const onAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetMembershipId) return toast.error(manager ? 'Choose a person.' : 'Your membership here could not be found.');
    if (form.startTime >= form.endTime) return toast.error('The end time must be after the start time.');
    try {
      const result = await m.create.mutateAsync({
        membershipId: targetMembershipId,
        dayOfWeek: Number(form.dayOfWeek),
        startTime: form.startTime,
        endTime: form.endTime,
        slotMinutes: Number(form.slotMinutes),
      });
      toast.success(result.status === 'approved' ? 'Hours set.' : 'Hours proposed. A facility admin will review them.');
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  const onReview = async (s: FacilitySchedule, decision: 'approve' | 'reject') => {
    let note: string | undefined;
    if (decision === 'reject') {
      note = window.prompt('Why are these hours rejected?')?.trim();
      if (!note) return;
    }
    try {
      await m.review.mutateAsync({ scheduleId: s.scheduleId, decision, note });
      toast.success(decision === 'approve' ? 'Approved.' : 'Rejected.');
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  const onRetire = async (s: FacilitySchedule) => {
    const own = s.membershipId === myMembership?.membershipId;
    const verb = s.status === 'proposed' && own ? 'Withdraw' : 'Retire';
    if (!window.confirm(`${verb} ${WEEKDAYS[s.dayOfWeek]} ${hhmm(s.startTime)}–${hhmm(s.endTime)}? Appointments already booked stay.`)) return;
    try {
      const result = await m.retire.mutateAsync(s.scheduleId);
      toast.success(
        typeof result.upcomingAppointmentsKept === 'number' ? `${verb === 'Withdraw' ? 'Withdrawn' : 'Retired'}. ${result.upcomingAppointmentsKept} upcoming appointment(s) kept.` : 'Done.',
      );
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  const table = (list: FacilitySchedule[], kind: 'proposed' | 'approved') => (
    <DataTable>
      <thead>
        <tr><th>Person</th><th>Day</th><th>Hours</th><th>Slot</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr>
      </thead>
      <tbody>
        {list.map((s) => {
          const own = s.membershipId === myMembership?.membershipId;
          return (
            <tr key={s.scheduleId}>
              <td>
                <div className="font-medium text-slate-900">{s.memberName ?? 'Unnamed'}{own ? ' (you)' : ''}</div>
                <div className="text-xs capitalize text-muted-foreground">{label(s.role)}</div>
              </td>
              <td>{WEEKDAYS[s.dayOfWeek]}</td>
              <td className="whitespace-nowrap">{hhmm(s.startTime)}–{hhmm(s.endTime)}</td>
              <td>{s.slotMinutes} min</td>
              <td><StatusBadge value={s.status} /></td>
              <td className="text-right">
                <span className="inline-flex gap-2">
                  {kind === 'proposed' && manager && !own ? (
                    <>
                      <Button size="sm" disabled={m.review.isPending} onClick={() => onReview(s, 'approve')}>Approve</Button>
                      <Button size="sm" variant="outline" disabled={m.review.isPending} onClick={() => onReview(s, 'reject')}>Reject</Button>
                    </>
                  ) : null}
                  {manager || own ? (
                    <Button size="sm" variant="ghost" disabled={m.retire.isPending} onClick={() => onRetire(s)}>
                      {kind === 'proposed' && own ? 'Withdraw' : 'Retire'}
                    </Button>
                  ) : null}
                </span>
              </td>
            </tr>
          );
        })}
      </tbody>
    </DataTable>
  );

  return (
    <div className="space-y-6">
      <Section
        title={manager ? 'Set working hours' : 'Propose working hours'}
        description={manager ? 'Hours you set for someone else are approved at once. Your own hours need another facility admin.' : 'A facility admin approves your hours before patients can book them.'}
      >
        <form onSubmit={onAdd} className="grid gap-4 sm:grid-cols-5">
          {manager ? (
            <label className="space-y-1.5 sm:col-span-2">
              <span className={LABEL}>Person</span>
              <select className={SELECT} value={form.membershipId} onChange={(e) => setForm((s) => ({ ...s, membershipId: e.target.value }))}>
                <option value="">Choose…</option>
                {bookable.map((x) => (
                  <option key={x.membershipId} value={x.membershipId}>
                    {[x.firstName, x.lastName].filter(Boolean).join(' ') || x.email} ({label(x.role)})
                  </option>
                ))}
              </select>
            </label>
          ) : null}
          <label className="space-y-1.5">
            <span className={LABEL}>Day</span>
            <select className={SELECT} value={form.dayOfWeek} onChange={(e) => setForm((s) => ({ ...s, dayOfWeek: e.target.value }))}>
              {WEEKDAYS.map((d, i) => <option key={d} value={i}>{d}</option>)}
            </select>
          </label>
          <label className="space-y-1.5"><span className={LABEL}>From</span><Input type="time" value={form.startTime} onChange={(e) => setForm((s) => ({ ...s, startTime: e.target.value }))} /></label>
          <label className="space-y-1.5"><span className={LABEL}>To</span><Input type="time" value={form.endTime} onChange={(e) => setForm((s) => ({ ...s, endTime: e.target.value }))} /></label>
          <label className="space-y-1.5">
            <span className={LABEL}>Slot length</span>
            <select className={SELECT} value={form.slotMinutes} onChange={(e) => setForm((s) => ({ ...s, slotMinutes: e.target.value }))}>
              {[15, 20, 30, 45, 60].map((n) => <option key={n} value={n}>{n} min</option>)}
            </select>
          </label>
          <div className="flex items-end sm:col-span-5 sm:justify-end">
            <Button type="submit" disabled={m.create.isPending}>{manager ? 'Save hours' : 'Propose hours'}</Button>
          </div>
        </form>
      </Section>

      {schedules.isLoading ? (
        <Loading />
      ) : schedules.error ? (
        <Notice tone="error">{errorText(schedules.error, 'Working hours could not be loaded.')}</Notice>
      ) : (
        <>
          <Section flush title="Waiting for approval">
            {proposed.length ? table(proposed, 'proposed') : <Empty icon={Clock}>Nothing waiting.</Empty>}
          </Section>
          <Section flush title="Approved hours" description="Patients can book these through the facility's services.">
            {approved.length ? table(approved, 'approved') : <Empty icon={Clock}>No approved hours yet.</Empty>}
          </Section>
        </>
      )}
    </div>
  );
}
