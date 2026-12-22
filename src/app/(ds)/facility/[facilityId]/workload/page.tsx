'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { DataTable, Loading, Notice, Section, StatCard, errorText } from '@/components/dashboard/common';
import { LABEL, kigaliToday, label, useWorkspace } from '@/components/facility/ops/shared';
import { useWorkload } from '@/hooks/useFacilityOps';

// FA09: appointments and queue per department for one day.

export default function FacilityWorkloadPage() {
  const { facilityId } = useWorkspace();
  const [date, setDate] = useState(kigaliToday());
  const workload = useWorkload(facilityId, date);
  const w = workload.data;

  return (
    <div className="space-y-6">
      <div className="flex items-end gap-3">
        <label className="space-y-1.5"><span className={LABEL}>Date</span><Input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
      </div>

      {workload.isLoading ? (
        <Loading />
      ) : workload.error ? (
        <Notice tone="error">{errorText(workload.error, 'Workload could not be loaded.')}</Notice>
      ) : w ? (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard label="Appointments" value={w.totalAppointments} />
            <StatCard label="Waiting now" value={w.departments.reduce((n, d) => n + d.waiting + d.called, 0)} />
            <StatCard label="Being seen" value={w.departments.reduce((n, d) => n + d.inService, 0)} />
          </div>
          {!w.reconciles ? (
            <Notice tone="warning">The department totals do not add up to the facility total. Some appointments may be missing a department; please tell support.</Notice>
          ) : null}
          <Section flush title={`Departments on ${w.date}`}>
            <DataTable>
              <thead>
                <tr><th>Department</th><th>Appointments</th><th>By status</th><th>Waiting</th><th>Called</th><th>Being seen</th><th>Done</th><th>Left</th><th>Active staff</th></tr>
              </thead>
              <tbody>
                {w.departments.map((d) => (
                  <tr key={d.departmentId ?? 'none'}>
                    <td className="font-medium text-slate-900">{d.name}</td>
                    <td className="tabular-nums">{d.appointments}</td>
                    <td className="text-xs text-muted-foreground">
                      {Object.entries(d.byStatus).map(([k, v]) => `${label(k)} ${v}`).join(' · ') || '—'}
                    </td>
                    <td className="tabular-nums">{d.waiting}</td>
                    <td className="tabular-nums">{d.called}</td>
                    <td className="tabular-nums">{d.inService}</td>
                    <td className="tabular-nums">{d.done}</td>
                    <td className="tabular-nums">{d.left}</td>
                    <td className="tabular-nums">{d.activeStaff}</td>
                  </tr>
                ))}
              </tbody>
            </DataTable>
          </Section>
        </>
      ) : null}
    </div>
  );
}
