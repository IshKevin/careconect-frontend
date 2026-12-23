'use client';

import { useEffect, useMemo, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Loading, Notice, errorText } from '@/components/dashboard/common';
import { SELECT } from '@/components/coordination/shared';
import { kigaliToday } from '@/components/facility/ops/shared';
import { useQuery } from '@tanstack/react-query';
import { getFacilityAppointments } from '@/lib/api/facility-workspace';
import { usePatientSearch } from '@/hooks/useCoordination';
import { useT } from '@/i18n/I18nProvider';
import { translate } from '@/i18n/runtime';
import text from '@/i18n/messages/insurance';

// Choosing a patient for insurance and claims work.
//   - platform admins search all patients (GET /admin/users?userType=patient);
//   - facility staff choose among patients with an appointment at the facility (last 180 days and
//     the next 30), the same patients the server lets them handle.

export type PickedPatient = { userId: string; name: string };

export function AdminPatientPicker({ id, value, onChange }: { id: string; value: PickedPatient | null; onChange: (p: PickedPatient | null) => void }) {
  const t = useT(text);
  const [query, setQuery] = useState('');
  const [search, setSearch] = useState('');
  useEffect(() => {
    const timer = setTimeout(() => setSearch(query.trim()), 300);
    return () => clearTimeout(timer);
  }, [query]);
  const results = usePatientSearch(search, search.length >= 2);

  if (value) {
    return (
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="font-medium text-slate-900">{value.name}</span>
        <button type="button" className="min-h-11 rounded px-1 text-xs text-brand-700 underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" onClick={() => onChange(null)}>{t('chooseAnotherPatient')}</button>
      </div>
    );
  }
  return (
    <div className="space-y-2">
      <Input id={id} className="h-11" type="search" placeholder={t('searchPatient')} value={query} onChange={(e) => setQuery(e.target.value)} aria-describedby={`${id}-help`} />
      <p id={`${id}-help`} className="text-xs text-muted-foreground">{t('atLeastTwo')}</p>
      {search.length >= 2 ? (
        results.isLoading ? <Loading rows={1} /> : results.error ? (
          <Notice tone="error">{errorText(results.error)}</Notice>
        ) : !results.data?.length ? (
          <p className="text-xs text-muted-foreground">{t('noPatientFound')}</p>
        ) : (
          <ul className="divide-y divide-border rounded-lg ring-1 ring-border" aria-label={t('matchingPatients')}>
            {results.data.map((p) => (
              <li key={p.userId}>
                <button type="button" className="min-h-11 w-full px-3 py-2 text-left text-sm hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring" onClick={() => onChange({ userId: p.userId, name: p.name })}>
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
    for (const a of appointments.data ?? []) if (!map.has(a.patient.userId)) map.set(a.patient.userId, a.patient.name ?? translate(text, 'unnamedPatient'));
    return [...map.entries()].map(([userId, name]) => ({ userId, name })).sort((a, b) => a.name.localeCompare(b.name));
  }, [appointments.data]);
  return { ...appointments, patients };
};

export function FacilityPatientPicker({ id, facilityId, value, onChange }: { id: string; facilityId: string; value: PickedPatient | null; onChange: (p: PickedPatient | null) => void }) {
  const t = useT(text);
  const { patients, isLoading, error } = useFacilityPatients(facilityId);
  if (isLoading) return <Loading rows={1} />;
  if (error) return <Notice tone="error">{errorText(error, t('patientsLoadFailed'))}</Notice>;
  return (
    <select id={id} className={SELECT} value={value?.userId ?? ''} onChange={(e) => onChange(patients.find((p) => p.userId === e.target.value) ?? null)}>
      <option value="">{patients.length ? t('choosePatient') : t('noPatientsHere')}</option>
      {patients.map((p) => <option key={p.userId} value={p.userId}>{p.name}</option>)}
    </select>
  );
}
