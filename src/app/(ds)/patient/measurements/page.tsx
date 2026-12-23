'use client';

import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Activity, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { DataTable, Empty, ErrorState, Loading, Notice, PageHeader, Section, errorText } from '@/components/dashboard/common';
import TrendChart from '@/components/patient/TrendChart';
import { useAddMeasurement, useDeleteMeasurement, useMeasurementTypes, useMeasurements } from '@/hooks/usePatientHealth';
import type { Measurement, MeasurementTypeKey } from '@/types/patient-health';
import { CallEmergencyButton } from '@/components/emergency/CallEmergency';
import { useInBrowser } from '@/lib/local-time';
import { useT, type TFunction } from '@/i18n/I18nProvider';
import { formatDateTime } from '@/i18n/format';
import text from '@/i18n/messages/measurements';
import common from '@/i18n/messages/common';

type Key = keyof typeof text.en;
// Type names in the person's language; an unknown type keeps the server's label.
const TYPE_KEY: Record<string, Key> = {
  blood_pressure: 'typeBloodPressure',
  heart_rate: 'typeHeartRate',
  temperature: 'typeTemperature',
  oxygen_saturation: 'typeOxygenSaturation',
  blood_glucose: 'typeBloodGlucose',
  respiratory_rate: 'typeRespiratoryRate',
  weight: 'typeWeight',
  height: 'typeHeight',
};
const typeName = (t: TFunction<typeof text.en>, type: string, label: string) => (TYPE_KEY[type] ? t(TYPE_KEY[type]) : label);

// PB04/PB05: enter readings and see their history and trend. The server rejects impossible values
// and wrong units, and flags readings outside the usual range.

// Shaded on the chart only; the server's flag is what counts. Same values as the server's ranges.
const BANDS: Record<string, { min: number; max: number }> = {
  heart_rate: { min: 50, max: 100 },
  temperature: { min: 36, max: 37.9 },
  oxygen_saturation: { min: 95, max: 100 },
  respiratory_rate: { min: 12, max: 20 },
};

const FLAG_TEXT: Record<Measurement['flag'], { label: Key; className: string }> = {
  normal: { label: 'flagNormal', className: 'text-emerald-700' },
  low: { label: 'flagLow', className: 'text-amber-700' },
  high: { label: 'flagHigh', className: 'text-amber-700' },
  urgent: { label: 'flagUrgent', className: 'font-semibold text-rose-700' },
  unassessed: { label: 'flagUnassessed', className: 'text-slate-500' },
};

const localNow = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};

export default function MeasurementsPage() {
  const t = useT(text);
  const tc = useT(common);
  const inBrowser = useInBrowser();
  const { data: types } = useMeasurementTypes();
  const [type, setType] = useState<MeasurementTypeKey>('blood_pressure');
  const { data: readings, isLoading, error, refetch } = useMeasurements(type);
  const add = useAddMeasurement();
  const remove = useDeleteMeasurement();
  const current = types?.find((x) => x.type === type);
  const currentName = current ? typeName(t, current.type, current.label) : '';
  const [form, setForm] = useState({ value: '', value2: '', unit: '', at: localNow(), notes: '' });
  const [errors, setErrors] = useState<Partial<Record<'value' | 'value2' | 'at', string>>>({});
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
    const found: typeof errors = {};
    if (form.value.trim() === '' || !Number.isFinite(Number(form.value))) found.value = t('valueRequired');
    if (current?.twoValues && (form.value2.trim() === '' || !Number.isFinite(Number(form.value2)))) found.value2 = t('valueRequired');
    if (!form.at) found.at = t('takenAtRequired');
    setErrors(found);
    if (Object.keys(found).length) return;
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
      toast.success(t('readingSaved'));
      setForm((f) => ({ ...f, value: '', value2: '', notes: '', at: localNow() }));
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title={t('title')} description={t('description')} />

      {advice ? (
        <Notice tone={advice.urgent ? 'error' : 'warning'}>
          {advice.text} {advice.urgent ? <CallEmergencyButton className="mt-2 h-11" /> : null}
        </Notice>
      ) : null}

      <div className="flex flex-wrap gap-2" role="tablist" aria-label={t('typeTabs')}>
        {types?.map((x) => (
          <Button
            key={x.type}
            className="h-11"
            role="tab"
            aria-selected={x.type === type}
            variant={x.type === type ? 'default' : 'outline'}
            onClick={() => { setType(x.type); setAdvice(null); setErrors({}); }}
          >
            {typeName(t, x.type, x.label)}
          </Button>
        ))}
      </div>

      <Section title={current ? t('addReading', { type: currentName }) : t('addReadingGeneric')}>
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-4" noValidate>
          <div className="grid gap-1.5 text-sm">
            <label htmlFor="m-value" className="font-medium text-slate-700">{current?.twoValues ? t('systolic') : t('value')}</label>
            <Input
              id="m-value"
              className="h-11"
              required
              type="number"
              step="any"
              inputMode="decimal"
              aria-invalid={errors.value ? true : undefined}
              aria-describedby={errors.value ? 'm-value-error' : undefined}
              value={form.value}
              onChange={(e) => setForm({ ...form, value: e.target.value })}
            />
            {errors.value ? <span id="m-value-error" className="text-xs text-rose-700">{errors.value}</span> : null}
          </div>
          {current?.twoValues ? (
            <div className="grid gap-1.5 text-sm">
              <label htmlFor="m-value2" className="font-medium text-slate-700">{t('diastolic')}</label>
              <Input
                id="m-value2"
                className="h-11"
                required
                type="number"
                step="any"
                inputMode="decimal"
                aria-invalid={errors.value2 ? true : undefined}
                aria-describedby={errors.value2 ? 'm-value2-error' : undefined}
                value={form.value2}
                onChange={(e) => setForm({ ...form, value2: e.target.value })}
              />
              {errors.value2 ? <span id="m-value2-error" className="text-xs text-rose-700">{errors.value2}</span> : null}
            </div>
          ) : null}
          <div className="grid gap-1.5 text-sm">
            <label htmlFor="m-unit" className="font-medium text-slate-700">{t('unit')}</label>
            <select
              id="m-unit"
              className="h-11 rounded-lg border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              value={form.unit}
              onChange={(e) => setForm({ ...form, unit: e.target.value })}
            >
              {current?.units.map((u) => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
          <div className="grid gap-1.5 text-sm">
            <label htmlFor="m-at" className="font-medium text-slate-700">{t('takenAt')}</label>
            <Input
              id="m-at"
              className="h-11"
              required
              type="datetime-local"
              max={inBrowser ? localNow() : undefined}
              aria-invalid={errors.at ? true : undefined}
              aria-describedby={errors.at ? 'm-at-error' : undefined}
              value={form.at}
              onChange={(e) => setForm({ ...form, at: e.target.value })}
            />
            {errors.at ? <span id="m-at-error" className="text-xs text-rose-700">{errors.at}</span> : null}
          </div>
          <div className="grid gap-1.5 text-sm sm:col-span-3">
            <label htmlFor="m-notes" className="font-medium text-slate-700">
              {t('note')} <span className="font-normal text-muted-foreground">({tc('optional')})</span>
            </label>
            <Input id="m-notes" className="h-11" maxLength={500} placeholder={t('notePlaceholder')} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
          <div className="flex items-end">
            <Button type="submit" size="lg" disabled={add.isPending}><Plus className="size-4" aria-hidden /> {add.isPending ? tc('saving') : t('saveReading')}</Button>
          </div>
        </form>
      </Section>

      <Section title={t('trend')}>
        {isLoading ? (
          <Loading rows={3} />
        ) : (
          <TrendChart
            points={points}
            seriesNames={current?.twoValues ? [t('systolicShort'), t('diastolicShort')] : [currentName]}
            unit={current?.units[0] ?? ''}
            band={BANDS[type]}
          />
        )}
      </Section>

      <Section title={t('readings')} flush>
        {isLoading ? (
          <div className="p-5"><Loading rows={3} /></div>
        ) : error && !readings ? (
          <ErrorState error={error} onRetry={() => refetch()} />
        ) : !readings?.length ? (
          <Empty icon={Activity}>{t('empty')}</Empty>
        ) : (
          <DataTable>
            <thead>
              <tr><th>{t('colTaken')}</th><th>{t('colReading')}</th><th>{t('colRange')}</th><th>{t('colRecordedBy')}</th><th>{t('colNote')}</th><th><span className="sr-only">{t('colActions')}</span></th></tr>
            </thead>
            <tbody>
              {readings.map((r) => (
                <tr key={r.measurementId}>
                  <td className="whitespace-nowrap">{formatDateTime(r.measuredAt)}</td>
                  <td className="whitespace-nowrap font-medium text-slate-900 tabular-nums">{r.value}{r.value2 !== null ? `/${r.value2}` : ''} {r.unit}</td>
                  <td className={FLAG_TEXT[r.flag]?.className}>{FLAG_TEXT[r.flag] ? t(FLAG_TEXT[r.flag].label) : r.flag}</td>
                  <td>{r.source === 'clinician' ? t('byClinician') : t('byYou')}</td>
                  <td className="max-w-56 truncate text-muted-foreground">{r.notes ?? ''}</td>
                  <td className="text-right">
                    {r.source === 'patient' ? (
                      <Button className="size-11" variant="ghost" aria-label={t('deleteReading')} title={t('deleteReading')} onClick={() => window.confirm(t('confirmDelete')) && remove.mutateAsync(r.measurementId).catch((err) => toast.error(errorText(err)))}>
                        <Trash2 className="size-4" aria-hidden />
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
