'use client';

import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Activity, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { DataTable, Empty, Loading, Notice, PageHeader, Section, errorText } from '@/components/dashboard/common';
import TrendChart from '@/components/patient/TrendChart';
import { useAddMeasurement, useDeleteMeasurement, useMeasurementTypes, useMeasurements } from '@/hooks/usePatientHealth';
import type { Measurement, MeasurementTypeKey } from '@/types/patient-health';
import { CallEmergencyButton } from '@/components/emergency/CallEmergency';
import { useInBrowser } from '@/lib/local-time';

// PB04/PB05: enter readings and see their history and trend. The server rejects impossible values
// and wrong units, and flags readings outside the usual range.

// Shaded on the chart only; the server's flag is what counts. Same values as the server's ranges.
const BANDS: Record<string, { min: number; max: number }> = {
  heart_rate: { min: 50, max: 100 },
  temperature: { min: 36, max: 37.9 },
  oxygen_saturation: { min: 95, max: 100 },
  respiratory_rate: { min: 12, max: 20 },
};

const FLAG_TEXT: Record<Measurement['flag'], { label: string; className: string }> = {
  normal: { label: 'Usual range', className: 'text-emerald-700' },
  low: { label: 'Low', className: 'text-amber-700' },
  high: { label: 'High', className: 'text-amber-700' },
  urgent: { label: 'Urgent', className: 'font-semibold text-rose-700' },
  unassessed: { label: 'Not assessed', className: 'text-slate-500' },
};

const localNow = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};

export default function MeasurementsPage() {
  const inBrowser = useInBrowser();
  const { data: types } = useMeasurementTypes();
  const [type, setType] = useState<MeasurementTypeKey>('blood_pressure');
  const { data: readings, isLoading, error } = useMeasurements(type);
  const add = useAddMeasurement();
  const remove = useDeleteMeasurement();
  const current = types?.find((t) => t.type === type);
  const [form, setForm] = useState({ value: '', value2: '', unit: '', at: localNow(), notes: '' });
  const [advice, setAdvice] = useState<{ text: string; urgent: boolean } | null>(null);

  useEffect(() => {
    if (current) setForm((f) => ({ ...f, unit: current.units[0], value: '', value2: '' }));
  }, [current]);

  const points = useMemo(
    () =>
      (readings ?? [])
        // A chart mixes no units: glucose entered in mg/dL is converted to mmol/L for the trend only.
        .map((r) => ({
          at: r.measuredAt,
          values: [r.unit === 'mg/dL' ? Math.round((r.value / 18) * 10) / 10 : r.value, ...(r.value2 !== null ? [r.value2] : [])],
        })),
    [readings],
  );

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const saved = await add.mutateAsync({
        type,
        value: Number(form.value),
        ...(current?.twoValues ? { value2: Number(form.value2) } : {}),
        unit: form.unit,
        measuredAt: new Date(form.at).toISOString(),
        ...(form.notes.trim() ? { notes: form.notes.trim() } : {}),
      });
      setAdvice(saved.advice ? { text: saved.advice, urgent: saved.flag === 'urgent' } : null);
      toast.success('Reading saved');
      setForm((f) => ({ ...f, value: '', value2: '', notes: '', at: localNow() }));
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Measurements" description="Record readings such as blood pressure or temperature, and see how they change." />

      {advice ? (
        <Notice tone={advice.urgent ? 'error' : 'warning'}>
          {advice.text} {advice.urgent ? <CallEmergencyButton size="sm" className="mt-2" /> : null}
        </Notice>
      ) : null}

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Measurement type">
        {types?.map((t) => (
          <Button key={t.type} size="sm" role="tab" aria-selected={t.type === type} variant={t.type === type ? 'default' : 'outline'} onClick={() => { setType(t.type); setAdvice(null); }}>
            {t.label}
          </Button>
        ))}
      </div>

      <Section title={`Add a ${current?.label.toLowerCase() ?? 'reading'}`}>
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-4">
          <label className="grid gap-1.5 text-sm">
            <span className="font-medium text-slate-700">{current?.twoValues ? 'Systolic (top number)' : 'Value'}</span>
            <Input required type="number" step="any" inputMode="decimal" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} />
          </label>
          {current?.twoValues ? (
            <label className="grid gap-1.5 text-sm">
              <span className="font-medium text-slate-700">Diastolic (bottom number)</span>
              <Input required type="number" step="any" inputMode="decimal" value={form.value2} onChange={(e) => setForm({ ...form, value2: e.target.value })} />
            </label>
          ) : null}
          <label className="grid gap-1.5 text-sm">
            <span className="font-medium text-slate-700">Unit</span>
            <select className="h-10 rounded-lg border border-input bg-card px-3 text-sm" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })}>
              {current?.units.map((u) => <option key={u} value={u}>{u}</option>)}
            </select>
          </label>
          <label className="grid gap-1.5 text-sm">
            <span className="font-medium text-slate-700">Taken at</span>
            <Input required type="datetime-local" max={inBrowser ? localNow() : undefined} value={form.at} onChange={(e) => setForm({ ...form, at: e.target.value })} />
          </label>
          <label className="grid gap-1.5 text-sm sm:col-span-3">
            <span className="font-medium text-slate-700">Note <span className="font-normal text-muted-foreground">(optional)</span></span>
            <Input maxLength={500} placeholder="After exercise, before breakfast…" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </label>
          <div className="flex items-end">
            <Button type="submit" disabled={add.isPending}><Plus className="size-4" /> Save reading</Button>
          </div>
        </form>
      </Section>

      <Section title="Trend">
        {isLoading ? (
          <Loading rows={3} />
        ) : (
          <TrendChart
            points={points}
            seriesNames={current?.twoValues ? ['Systolic', 'Diastolic'] : [current?.label ?? '']}
            unit={current?.units[0] ?? ''}
            band={BANDS[type]}
          />
        )}
      </Section>

      <Section title="Readings" flush>
        {error ? <div className="p-5"><Notice tone="error">{errorText(error)}</Notice></div> : null}
        {!readings?.length ? (
          <Empty icon={Activity}>No readings yet.</Empty>
        ) : (
          <DataTable>
            <thead>
              <tr><th>Taken</th><th>Reading</th><th>Range</th><th>Recorded by</th><th>Note</th><th className="sr-only">Actions</th></tr>
            </thead>
            <tbody>
              {readings.map((r) => (
                <tr key={r.measurementId}>
                  <td className="whitespace-nowrap">{new Date(r.measuredAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}</td>
                  <td className="whitespace-nowrap font-medium text-slate-900 tabular-nums">{r.value}{r.value2 !== null ? `/${r.value2}` : ''} {r.unit}</td>
                  <td className={FLAG_TEXT[r.flag].className}>{FLAG_TEXT[r.flag].label}</td>
                  <td className="capitalize">{r.source === 'clinician' ? 'Clinician' : 'You'}</td>
                  <td className="max-w-56 truncate text-muted-foreground">{r.notes ?? ''}</td>
                  <td className="text-right">
                    {r.source === 'patient' ? (
                      <Button size="icon" variant="ghost" aria-label="Delete reading" onClick={() => window.confirm('Delete this reading?') && remove.mutateAsync(r.measurementId).catch((err) => toast.error(errorText(err)))}>
                        <Trash2 className="size-4" />
                      </Button>
                    ) : null}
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
