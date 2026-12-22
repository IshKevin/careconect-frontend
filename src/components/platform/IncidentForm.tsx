'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { FIELD, words } from '@/components/platform/shared';
import { INCIDENT_CATEGORIES, INCIDENT_SEVERITIES, type IncidentInput } from '@/types/platform';

const SEVERITY_TEXT: Record<string, string> = {
  low: 'Low: no harm, a near miss',
  moderate: 'Moderate: some harm or a real risk of it',
  major: 'Major: serious harm (admins are alerted at once)',
  critical: 'Critical: death or lasting harm likely (admins are alerted at once)',
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** AD11: a safety incident report. The patient link is optional and takes the patient's account id. */
export function IncidentForm({ onSubmit, onCancel }: { onSubmit: (input: IncidentInput) => Promise<unknown>; onCancel?: () => void }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<IncidentInput['category']>('clinical');
  const [severity, setSeverity] = useState<IncidentInput['severity']>('moderate');
  const [patientUserId, setPatientUserId] = useState('');
  const [occurredAt, setOccurredAt] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 3) return toast.error('Give the incident a short title.');
    if (description.trim().length < 10) return toast.error('Describe what happened (at least 10 characters).');
    if (patientUserId.trim() && !UUID.test(patientUserId.trim())) return toast.error('The patient id is not valid. Leave it empty if you do not have it.');
    if (occurredAt && new Date(occurredAt) > new Date()) return toast.error('The time cannot be in the future.');
    setBusy(true);
    try {
      const ok = await onSubmit({
        title: title.trim(),
        description: description.trim(),
        category,
        severity,
        ...(patientUserId.trim() ? { patientUserId: patientUserId.trim() } : {}),
        ...(occurredAt ? { occurredAt: new Date(occurredAt).toISOString() } : {}),
      });
      if (ok !== undefined) {
        setTitle(''); setDescription(''); setPatientUserId(''); setOccurredAt('');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3 text-sm">
      <label className="block space-y-1"><span className="font-medium text-slate-700">Title</span><Input value={title} maxLength={200} onChange={(e) => setTitle(e.target.value)} /></label>
      <label className="block space-y-1">
        <span className="font-medium text-slate-700">What happened</span>
        <Textarea rows={5} maxLength={5000} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What happened, when, and what was done straight away. Avoid patient details you do not need." />
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1">
          <span className="font-medium text-slate-700">Kind of incident</span>
          <select className={FIELD} value={category} onChange={(e) => setCategory(e.target.value as IncidentInput['category'])}>
            {INCIDENT_CATEGORIES.map((c) => <option key={c} value={c}>{c === 'ai' ? 'AI assistance' : c === 'data_privacy' ? 'Data or privacy' : words(c).replace(/^./, (x) => x.toUpperCase())}</option>)}
          </select>
        </label>
        <label className="space-y-1">
          <span className="font-medium text-slate-700">How serious</span>
          <select className={FIELD} value={severity} onChange={(e) => setSeverity(e.target.value as IncidentInput['severity'])}>
            {INCIDENT_SEVERITIES.map((s) => <option key={s} value={s}>{SEVERITY_TEXT[s]}</option>)}
          </select>
        </label>
        <label className="space-y-1">
          <span className="font-medium text-slate-700">When it happened (optional)</span>
          <Input type="datetime-local" value={occurredAt} onChange={(e) => setOccurredAt(e.target.value)} />
        </label>
        <label className="space-y-1">
          <span className="font-medium text-slate-700">Patient account id (optional)</span>
          <Input value={patientUserId} onChange={(e) => setPatientUserId(e.target.value)} placeholder="Only if a patient was involved" className="font-mono" />
        </label>
      </div>
      <div className="flex justify-end gap-2">
        {onCancel ? <Button type="button" variant="outline" onClick={onCancel} disabled={busy}>Cancel</Button> : null}
        <Button type="submit" disabled={busy}>{busy ? 'Sending…' : 'Report incident'}</Button>
      </div>
    </form>
  );
}
