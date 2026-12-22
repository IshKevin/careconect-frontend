'use client';

import { useEffect, useMemo, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Loading, Notice, errorText } from '@/components/dashboard/common';
import { SELECT } from '@/components/coordination/shared';
import { kigaliToday } from '@/components/facility/ops/shared';
import { useQuery } from '@tanstack/react-query';
import { getFacilityAppointments } from '@/lib/api/facility-workspace';
import { usePatientSearch } from '@/hooks/useCoordination';

// Choosing a patient for insurance and claims work.
//   - platform admins search all patients (GET /admin/users?userType=patient);
//   - facility staff choose among patients with an appointment at the facility (last 180 days and
//     the next 30), the same patients the server lets them handle.

export type PickedPatient = { userId: string; name: string };

export function AdminPatientPicker({ id, value, onChange }: { id: string; value: PickedPatient | null; onChange: (p: PickedPatient | null) => void }) {
  const [text, setText] = useState('');
  const [search, setSearch] = useState('');
  useEffect(() => {
    const t = setTimeout(() => setSearch(text.trim()), 300);
    return () => clearTimeout(t);
  }, [text]);
  const results = usePatientSearch(search, search.length >= 2);

  if (value) {
    return (
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="font-medium text-slate-900">{value.name}</span>
        <button type="button" className="text-xs text-brand-700 underline" onClick={() => onChange(null)}>Choose another patient</button>
      </div>
    );
  }
  return (
    <div className="space-y-2">
      <Input id={id} type="search" placeholder="Type a name or email" value={text} onChange={(e) => setText(e.target.value)} aria-describedby={`${id}-help`} />
      <p id={`${id}-help`} className="text-xs text-muted-foreground">At least 2 characters.</p>
      {search.length >= 2 ? (
        results.isLoading ? <Loading rows={1} /> : results.error ? (
          <Notice tone="error">{errorText(results.error)}</Notice>
        ) : !results.data?.length ? (
          <p className="text-xs text-muted-foreground">No patient found.</p>
        ) : (
          <ul className="divide-y divide-border rounded-lg ring-1 ring-border" aria-label="Matching patients">
            {results.data.map((p) => (
              <li key={p.userId}>
                <button type="button" className="w-full px-3 py-2 text-left text-sm hover:bg-slate-50" onClick={() => onChange({ userId: p.userId, name: p.name })}>
                  <span className="font-medium text-slate-900">{p.name}</span> <span className="text-xs text-muted-foreground">{p.email}</span>
                </button>
              </li>
            ))}
          </ul>
        )
      ) : null}
    </div>
  );
}

/** Patients with an appointment at the facility, by name. */
export const useFacilityPatients = (facilityId: string) => {
  const params = { from: kigaliToday(-180), to: kigaliToday(30) };
  // Same query key as useFacilityAppointments; disabled outside a facility (platform admin views).
  const appointments = useQuery({
    queryKey: ['fw', facilityId, 'appointments', params],
    queryFn: () => getFacilityAppointments(facilityId, params),
    enabled: !!facilityId,
    staleTime: 5 * 60_000,
  });
  const patients = useMemo(() => {
    const map = new Map<string, string>();
    for (const a of appointments.data ?? []) if (!map.has(a.patient.userId)) map.set(a.patient.userId, a.patient.name ?? 'Unnamed patient');
    return [...map.entries()].map(([userId, name]) => ({ userId, name })).sort((a, b) => a.name.localeCompare(b.name));
  }, [appointments.data]);
  return { ...appointments, patients };
};

export function FacilityPatientPicker({ id, facilityId, value, onChange }: { id: string; facilityId: string; value: PickedPatient | null; onChange: (p: PickedPatient | null) => void }) {
  const { patients, isLoading, error } = useFacilityPatients(facilityId);
  if (isLoading) return <Loading rows={1} />;
  if (error) return <Notice tone="error">{errorText(error, 'Patients could not be loaded.')}</Notice>;
  return (
    <select id={id} className={SELECT} value={value?.userId ?? ''} onChange={(e) => onChange(patients.find((p) => p.userId === e.target.value) ?? null)}>
      <option value="">{patients.length ? 'Choose a patient' : 'No patients with appointments here'}</option>
      {patients.map((p) => <option key={p.userId} value={p.userId}>{p.name}</option>)}
    </select>
  );
}
