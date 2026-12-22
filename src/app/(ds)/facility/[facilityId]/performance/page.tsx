'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { DataTable, Loading, Notice, Section, StatCard, errorText } from '@/components/dashboard/common';
import { LABEL, kigaliToday, useWorkspace } from '@/components/facility/ops/shared';
import { usePerformance } from '@/hooks/useFacilityOps';
import type { PerformanceFigures } from '@/types/facility';

// FA10: attendance and waiting times. Small groups are hidden so no single patient can be picked out.

const TOO_FEW = 'Too few to show';
// The server returns null for any rate or wait time from too small a group; counts are always shown.
const pct = (v: number | null) => (v === null ? TOO_FEW : `${v}%`);
const mins = (v: number | null) => (v === null ? TOO_FEW : `${v} min`);

export default function FacilityPerformancePage() {
  const { facilityId } = useWorkspace();
  const [range, setRange] = useState({ from: kigaliToday(-30), to: kigaliToday() });
  const report = usePerformance(facilityId, range.from, range.to);
  const r = report.data;

  const row = (name: string, f: PerformanceFigures, key: string) => (
    <tr key={key}>
      <td className="font-medium text-slate-900">{name}</td>
      <td className="tabular-nums">{f.booked}</td>
      <td className="tabular-nums">{f.completed}</td>
      <td className="tabular-nums">{f.noShow}</td>
      <td className="tabular-nums">{f.cancelled}</td>
      <td>{pct(f.attendanceRate)}</td>
      <td>{mins(f.averageWaitMinutes)}</td>
      <td>{mins(f.medianWaitMinutes)}</td>
    </tr>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-3">
        <label className="space-y-1.5"><span className={LABEL}>From</span><Input type="date" value={range.from} onChange={(e) => setRange((s) => ({ ...s, from: e.target.value }))} /></label>
        <label className="space-y-1.5"><span className={LABEL}>To</span><Input type="date" value={range.to} onChange={(e) => setRange((s) => ({ ...s, to: e.target.value }))} /></label>
        <p className="pb-2 text-xs text-muted-foreground">Up to 366 days.</p>
      </div>

      {report.isLoading ? (
        <Loading />
      ) : report.error ? (
        <Notice tone="error">{errorText(report.error, 'The report could not be loaded.')}</Notice>
      ) : r ? (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard label="Booked" value={r.facility.booked} />
            <StatCard label="Attendance" value={pct(r.facility.attendanceRate)} />
            <StatCard label="Median wait" value={mins(r.facility.medianWaitMinutes)} />
          </div>
          <Section flush title={`${r.from} to ${r.to}`} description={`Rates and wait times from fewer than ${r.minimumGroupSize} appointments are shown as “${TOO_FEW}” to protect patients’ privacy.`}>
            <DataTable>
              <thead>
                <tr><th>Group</th><th>Booked</th><th>Completed</th><th>Missed</th><th>Cancelled</th><th>Attendance</th><th>Average wait</th><th>Median wait</th></tr>
              </thead>
              <tbody>
                {row('Whole facility', r.facility, 'facility')}
                {r.departments.map((d) => row(d.name, d, d.departmentId ?? 'none'))}
              </tbody>
            </DataTable>
          </Section>
        </>
      ) : null}
    </div>
  );
}
