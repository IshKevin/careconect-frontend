'use client';

import { useEffect, useState } from 'react';
import { Users } from 'lucide-react';
import { myDependents } from '@/lib/api/identity';
import type { Guardianship } from '@/contracts/generated/access/access.v1';
import { useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/billing';

// PD10: a parent, guardian or caregiver books and pays for a person they care for. '' means "me".
// Hidden when the patient cares for nobody.

const selectClass =
  'h-11 w-full rounded-lg border border-input bg-card px-3 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/20';

export function usePeopleICareFor() {
  const [people, setPeople] = useState<Guardianship[]>([]);
  useEffect(() => {
    myDependents()
      .then((list) => setPeople((list ?? []).filter((g) => g.status === 'active')))
      .catch(() => setPeople([]));
  }, []);
  return people;
}

export function PersonSwitcher({ value, onChange, label }: { value: string; onChange: (patientUserId: string) => void; label?: string }) {
  const t = useT(text);
  const people = usePeopleICareFor();
  if (people.length === 0) return null;
  return (
    <label className="grid gap-1.5">
      <span className="flex items-center gap-1.5 text-sm font-medium text-slate-700"><Users className="size-4" aria-hidden /> {label ?? t('bookingFor')}</span>
      <select className={selectClass} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{t('personMe')}</option>
        {people.map((p) => (
          <option key={p.guardianshipId} value={p.patientUserId}>{p.patientName ?? p.name}</option>
        ))}
      </select>
    </label>
  );
}
