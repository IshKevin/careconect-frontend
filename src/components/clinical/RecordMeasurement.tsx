'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Notice, StatusBadge } from '@/components/dashboard/common';
import { useClinicalMutation } from '@/hooks/useClinical';
import { useMeasurementTypes } from '@/hooks/usePatientHealth';
import { recordPatientMeasurement } from '@/lib/api/clinical';
import type { Measurement, MeasurementInput } from '@/types/patient-health';
import { field, localNow, localToIso, runWith } from './shared';

// CL18: a nurse (or doctor) on the care team records a reading for the patient. It is stored with
// source "clinician" and checked against the same ranges as the patient's own readings.

export default function RecordMeasurement({ patientUserId, onDone }: { patientUserId: string; onDone?: () => void }) {
  const { data: types } = useMeasurementTypes();
  const [type, setType] = useState('');
  const [form, setForm] = useState({ value: '', value2: '', unit: '', at: localNow(), notes: '' });
  const [last, setLast] = useState<Measurement | null>(null);
  const current = types?.find((t) => t.type === type);
  const add = useClinicalMutation((input: MeasurementInput) => recordPatientMeasurement(patientUserId, input));

  useEffect(() => {
    if (current) setForm((f) => ({ ...f, unit: current.units[0], value: '', value2: '' }));
  }, [current]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!current) return toast.error('Choose what you measured');
    if (form.value === '' || (current.twoValues && form.value2 === '')) return toast.error('Enter the reading');
    const saved = await runWith(
      add.mutateAsync({
        type: current.type,
        value: Number(form.value),
        ...(current.twoValues ? { value2: Number(form.value2) } : {}),
        unit: form.unit,
        measuredAt: localToIso(form.at),
        ...(form.notes.trim() ? { notes: form.notes.trim() } : {}),
      }),
      'Reading saved',
    );
    if (saved) {
      setLast(saved);
      setForm((f) => ({ ...f, value: '', value2: '', notes: '' }));
      onDone?.();
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3 text-sm">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block space-y-1">
          <span className="font-medium text-slate-700">Measurement</span>
          <select className={field} value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">Choose…</option>
            {(types ?? []).map((t) => <option key={t.type} value={t.type}>{t.label}</option>)}
          </select>
        </label>
        <label className="block space-y-1">
          <span className="font-medium text-slate-700">Taken at</span>
          <input type="datetime-local" className={field} value={form.at} max={localNow()} onChange={(e) => setForm({ ...form, at: e.target.value })} />
        </label>
      </div>
      {current ? (
        <div className="grid gap-3 sm:grid-cols-3">
          <input className={field} type="number" step="any" placeholder={current.twoValues ? 'First value' : 'Value'} value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} aria-label="Value" />
          {current.twoValues ? (
            <input className={field} type="number" step="any" placeholder="Second value" value={form.value2} onChange={(e) => setForm({ ...form, value2: e.target.value })} aria-label="Second value" />
          ) : null}
          <select className={field} value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} aria-label="Unit">
            {current.units.map((u) => <option key={u} value={u}>{u}</option>)}
          </select>
        </div>
      ) : null}
      <input className={field} placeholder="Notes (optional)" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} maxLength={500} aria-label="Notes" />
      <Button type="submit" size="sm" disabled={add.isPending}>Save reading</Button>
      {last ? (
        <Notice tone={last.flag === 'urgent' ? 'error' : 'info'}>
          <span className="flex flex-wrap items-center gap-2">Saved: {last.label} {last.value}{last.value2 !== null ? `/${last.value2}` : ''} {last.unit} <StatusBadge value={last.flag} /></span>
          {last.advice ? <span className="mt-1 block">{last.advice}</span> : null}
          {last.emergencyCaseId ? <span className="mt-1 block font-medium">An emergency alert was raised for this reading.</span> : null}
        </Notice>
      ) : null}
    </form>
  );
}
