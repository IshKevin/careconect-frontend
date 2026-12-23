'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Plus, Stethoscope, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Empty, Loading, Notice, PageHeader, Section, errorText, formatDate } from '@/components/dashboard/common';
import { useAddSymptomCheckin, useSymptomCheckins, useWarningSigns } from '@/hooks/usePatientHealth';
import type { SymptomTrend, WarningSignKey } from '@/types/patient-health';
import { CallEmergencyButton, EmergencyBanner } from '@/components/emergency/CallEmergency';
import { useEmergencyNumber } from '@/hooks/useEmergency';
import { localDate, useInBrowser } from '@/lib/local-time';

// PB03: a check-in is a record for you and your doctor, not a diagnosis. Ticking a warning sign
// shows the emergency advice straight away, before anything is saved.

const TRENDS: { value: SymptomTrend; label: string }[] = [
  { value: 'new', label: 'New' },
  { value: 'better', label: 'Getting better' },
  { value: 'same', label: 'About the same' },
  { value: 'worse', label: 'Getting worse' },
];

export default function SymptomsPage() {
  const inBrowser = useInBrowser();
  const { data: signs } = useWarningSigns();
  const { data: checkins, isLoading, error } = useSymptomCheckins();
  const add = useAddSymptomCheckin();
  const [symptom, setSymptom] = useState('');
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [severity, setSeverity] = useState(3);
  const [trend, setTrend] = useState<SymptomTrend>('new');
  const [startedOn, setStartedOn] = useState('');
  const [warning, setWarning] = useState<WarningSignKey[]>([]);
  const [notes, setNotes] = useState('');
  const [result, setResult] = useState<{ urgent: boolean; level: 'urgent' | 'emergency' | null; advice: string } | null>(null);
  const { number } = useEmergencyNumber();
  const signLabel = Object.fromEntries((signs ?? []).map((s) => [s.key, s.label]));

  const addSymptom = () => {
    const s = symptom.trim();
    if (s && !symptoms.includes(s) && symptoms.length < 10) setSymptoms([...symptoms, s]);
    setSymptom('');
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const list = symptom.trim() ? [...symptoms, symptom.trim()] : symptoms;
    if (!list.length) return toast.error('Enter at least one symptom');
    try {
      const saved = await add.mutateAsync({
        symptoms: list,
        severity,
        trend,
        warningSigns: warning,
        ...(startedOn ? { startedOn } : {}),
        ...(notes.trim() ? { notes: notes.trim() } : {}),
      });
      const level = saved.triageLevel === 'emergency' || saved.triageLevel === 'urgent' ? saved.triageLevel : saved.urgent ? 'emergency' : null;
      setResult({ urgent: level !== null, level, advice: saved.advice ?? '' });
      setSymptoms([]);
      setSymptom('');
      setWarning([]);
      setNotes('');
      setStartedOn('');
      setSeverity(3);
      setTrend('new');
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Symptom check-in" description="Note how you feel. Your doctor can see your check-ins. IsanoMed does not diagnose." />

      {result?.urgent ? (
        <EmergencyBanner level={result.level ?? 'emergency'} advice={result.advice} />
      ) : warning.length ? (
        <Notice tone="error">
          <p className="font-semibold">This may be an emergency.</p>
          <p className="mt-1">Call {number} or go to the nearest hospital now. Do not wait for an online appointment.</p>
          <CallEmergencyButton size="sm" className="mt-2" />
        </Notice>
      ) : result ? (
        <Notice tone="success">{result.advice}</Notice>
      ) : null}

      <Section title="New check-in">
        <form onSubmit={submit} className="space-y-5">
          <div className="grid gap-1.5 text-sm">
            <span className="font-medium text-slate-700">Symptoms</span>
            <div className="flex flex-wrap gap-2">
              {symptoms.map((s) => (
                <span key={s} className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-sm">
                  {s}
                  <button type="button" aria-label={`Remove ${s}`} onClick={() => setSymptoms(symptoms.filter((x) => x !== s))}><X className="size-3.5" /></button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                maxLength={100}
                placeholder="Headache, cough, fever…"
                value={symptom}
                onChange={(e) => setSymptom(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSymptom();
                  }
                }}
              />
              <Button type="button" variant="outline" onClick={addSymptom}><Plus className="size-4" /> Add</Button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <label className="grid gap-1.5 text-sm">
              <span className="font-medium text-slate-700">How bad, 0 to 10: <strong>{severity}</strong></span>
              <input type="range" min={0} max={10} value={severity} onChange={(e) => setSeverity(Number(e.target.value))} aria-valuetext={`${severity} out of 10`} />
              <span className="flex justify-between text-xs text-muted-foreground"><span>None</span><span>Worst</span></span>
            </label>
            <label className="grid gap-1.5 text-sm">
              <span className="font-medium text-slate-700">Since</span>
              <Input type="date" max={inBrowser ? localDate() : undefined} value={startedOn} onChange={(e) => setStartedOn(e.target.value)} />
            </label>
            <label className="grid gap-1.5 text-sm">
              <span className="font-medium text-slate-700">Change</span>
              <select className="h-10 rounded-lg border border-input bg-card px-3 text-sm" value={trend} onChange={(e) => setTrend(e.target.value as SymptomTrend)}>
                {TRENDS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </label>
          </div>

          <fieldset className="space-y-2 text-sm">
            <legend className="font-medium text-slate-700">Do you have any of these now?</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {signs?.map((s) => (
                <label key={s.key} className="flex items-center gap-2 rounded-lg border border-border px-3 py-2">
                  <input
                    type="checkbox"
                    className="size-4"
                    checked={warning.includes(s.key)}
                    onChange={(e) => setWarning(e.target.checked ? [...warning, s.key] : warning.filter((k) => k !== s.key))}
                  />
                  {s.label}
                </label>
              ))}
            </div>
          </fieldset>

          <label className="grid gap-1.5 text-sm">
            <span className="font-medium text-slate-700">Anything else <span className="font-normal text-muted-foreground">(optional)</span></span>
            <textarea className="min-h-20 rounded-lg border border-input bg-card px-3 py-2 text-sm" maxLength={1000} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </label>
          <Button type="submit" disabled={add.isPending}>{add.isPending ? 'Saving…' : 'Save check-in'}</Button>
        </form>
      </Section>

      <Section title="Earlier check-ins">
        {error ? <Notice tone="error">{errorText(error)}</Notice> : null}
        {isLoading ? (
          <Loading rows={2} />
        ) : !checkins?.length ? (
          <Empty icon={Stethoscope}>No check-ins yet.</Empty>
        ) : (
          <ul className="divide-y divide-border">
            {checkins.map((c) => (
              <li key={c.checkinId} className="py-3 first:pt-0 last:pb-0 text-sm">
                <p className="font-medium text-slate-900">{c.symptoms.join(', ')}</p>
                <p className="text-muted-foreground">
                  {new Date(c.createdAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })} · severity {c.severity}/10 ·{' '}
                  {TRENDS.find((t) => t.value === c.trend)?.label.toLowerCase()}
                  {c.startedOn ? ` · since ${formatDate(c.startedOn)}` : ''}
                </p>
                {c.warningSigns.length ? <p className="mt-1 text-rose-700">Warning signs: {c.warningSigns.map((k) => signLabel[k] ?? k).join(', ')}</p> : null}
                {c.notes ? <p className="mt-1 text-slate-600">{c.notes}</p> : null}
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
}
