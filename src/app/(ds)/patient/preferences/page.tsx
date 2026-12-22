'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Switch } from '@/components/ui/switch';
import { Loading, Notice, PageHeader, Section, errorText } from '@/components/dashboard/common';
import { applyTextSize } from '@/components/patient/TextSize';
import { usePatientPreferences, useSavePreferences } from '@/hooks/usePatientHealth';
import type { PatientPreferences } from '@/types/patient-health';

// PB09: reminders, language and text size. Saved on the server, so they apply on every device.
// Consent choices (research, news, video) are on the Privacy & consent page.

const REMINDER_OPTIONS = [1, 2, 4, 12, 24, 48];
const select = 'h-10 w-full rounded-lg border border-input bg-card px-3 text-sm';

export default function PreferencesPage() {
  const { data, isLoading, error } = usePatientPreferences();
  const save = useSavePreferences();
  const [form, setForm] = useState<PatientPreferences | null>(null);

  useEffect(() => {
    if (data) setForm(data);
  }, [data]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    try {
      const saved = await save.mutateAsync({
        preferredCommunicationMethod: form.preferredCommunicationMethod,
        appointmentReminderTiming: form.appointmentReminderTiming,
        appointmentReminders: form.appointmentReminders,
        language: form.language,
        textSize: form.textSize,
        notifyContactsInEmergency: form.notifyContactsInEmergency,
      });
      applyTextSize(saved.textSize);
      toast.success('Preferences saved');
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Preferences" description="Reminders, language and text size." />
      {error ? <Notice tone="error">{errorText(error)}</Notice> : null}
      {isLoading || !form ? (
        <Loading rows={3} />
      ) : (
        <form onSubmit={submit} className="space-y-6">
          <Section title="In an emergency" description="When you send an SOS, or an emergency is detected from your check-ins or answers.">
            <label className="flex items-start justify-between gap-3 rounded-xl border border-border p-3 text-sm">
              <span>
                <span className="font-medium text-slate-900">Email my emergency contacts</span>
                <span className="mt-0.5 block text-xs text-muted-foreground">
                  Only contacts who confirmed their email are told. The email gives your name, the time and, if you share it, your location. It never says what is wrong.{' '}
                  <Link href="/patient/emergency-contacts" className="underline">Manage contacts</Link>
                </span>
              </span>
              <Switch
                checked={Boolean(form.notifyContactsInEmergency)}
                onCheckedChange={(v) => setForm({ ...form, notifyContactsInEmergency: v })}
                aria-label="Email my emergency contacts in an emergency"
              />
            </label>
          </Section>

          <Section title="Appointment reminders" description="Reminders say only the date and time, never why you are seeing a doctor.">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="flex items-center justify-between gap-3 rounded-xl border border-border p-3 text-sm sm:col-span-2">
                <span>Send me a reminder before each appointment</span>
                <Switch checked={form.appointmentReminders} onCheckedChange={(v) => setForm({ ...form, appointmentReminders: v })} aria-label="Appointment reminders" />
              </label>
              <label className="grid gap-1.5 text-sm">
                <span className="font-medium text-slate-700">How long before</span>
                <select className={select} disabled={!form.appointmentReminders} value={form.appointmentReminderTiming} onChange={(e) => setForm({ ...form, appointmentReminderTiming: Number(e.target.value) })}>
                  {[...new Set([...REMINDER_OPTIONS, form.appointmentReminderTiming])].sort((a, b) => a - b).map((h) => (
                    <option key={h} value={h}>{h < 24 ? `${h} hour${h === 1 ? '' : 's'}` : `${h / 24} day${h === 24 ? '' : 's'}`}</option>
                  ))}
                </select>
              </label>
              <label className="grid gap-1.5 text-sm">
                <span className="font-medium text-slate-700">Contact me by</span>
                <select className={select} value={form.preferredCommunicationMethod} onChange={(e) => setForm({ ...form, preferredCommunicationMethod: e.target.value as PatientPreferences['preferredCommunicationMethod'] })}>
                  <option value="email">Email</option>
                  <option value="sms">SMS</option>
                  <option value="phone">Phone call</option>
                  <option value="app_notification">App notification</option>
                </select>
                {form.preferredCommunicationMethod !== 'email' ? (
                  <span className="text-xs text-amber-700">For now, reminders are sent by email only. Your choice is saved for when other channels are added.</span>
                ) : null}
              </label>
            </div>
          </Section>

          <Section title="Language and text">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1.5 text-sm">
                <span className="font-medium text-slate-700">Language</span>
                <select className={select} value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value as PatientPreferences['language'] })}>
                  <option value="en">English</option>
                  <option value="rw">Kinyarwanda</option>
                </select>
                {form.language === 'rw' ? (
                  <span className="text-xs text-amber-700">Kinyarwanda screens are being translated and checked. Until then IsanoMed stays in English; your choice is saved.</span>
                ) : null}
              </label>
              <fieldset className="grid gap-1.5 text-sm">
                <legend className="mb-1.5 font-medium text-slate-700">Text size</legend>
                <div className="flex gap-2">
                  {(['normal', 'large', 'larger'] as const).map((size, i) => (
                    <Button
                      key={size}
                      type="button"
                      variant={form.textSize === size ? 'default' : 'outline'}
                      aria-pressed={form.textSize === size}
                      onClick={() => setForm({ ...form, textSize: size })}
                      style={{ fontSize: `${0.875 + i * 0.125}rem` }}
                    >
                      Aa <span className="sr-only">{size}</span>
                    </Button>
                  ))}
                </div>
              </fieldset>
            </div>
          </Section>

          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" disabled={save.isPending}>{save.isPending ? 'Saving…' : 'Save preferences'}</Button>
            <Link className="text-sm text-brand-700 underline" href="/patient/consents">Privacy &amp; consent choices</Link>
          </div>
        </form>
      )}
    </div>
  );
}
