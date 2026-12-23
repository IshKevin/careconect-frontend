'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Switch } from '@/components/ui/switch';
import { ErrorState, Loading, PageHeader, Section, errorText } from '@/components/dashboard/common';
import { applyTextSize } from '@/components/patient/TextSize';
import { usePatientPreferences, useSavePreferences } from '@/hooks/usePatientHealth';
import type { PatientPreferences } from '@/types/patient-health';
import { useI18n, useT } from '@/i18n/I18nProvider';
import { LANGS, LANG_NAMES, isLang } from '@/i18n/types';
import text from '@/i18n/messages/preferences';
import common from '@/i18n/messages/common';

// PB09: reminders, language and text size. Saved on the server, so they apply on every device.
// Consent choices (research, news, video) are on the Privacy & consent page.

const REMINDER_OPTIONS = [1, 2, 4, 12, 24, 48];
const select = 'h-11 w-full rounded-lg border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50';

export default function PreferencesPage() {
  const t = useT(text);
  const tc = useT(common);
  const { lang, setLang } = useI18n();
  const { data, isLoading, error, refetch } = usePatientPreferences();
  const save = useSavePreferences();
  const [form, setForm] = useState<PatientPreferences | null>(null);

  useEffect(() => {
    // The language shown is the one in use now (it may have been chosen on this browser before signing in).
    if (data) setForm({ ...data, language: lang });
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
      if (isLang(saved.language)) setLang(saved.language);
      toast.success(t('saved'));
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  const hoursLabel = (h: number) => (h === 1 ? t('oneHour') : h === 24 ? t('oneDay') : h < 24 ? t('hours', { count: h }) : t('days', { count: h / 24 }));

  return (
    <div className="space-y-6">
      <PageHeader title={t('title')} description={t('description')} />
      {error && !form ? (
        <Section title={t('title')}>
          <ErrorState error={error} onRetry={() => refetch()} />
        </Section>
      ) : isLoading || !form ? (
        <Loading rows={3} />
      ) : (
        <form onSubmit={submit} className="space-y-6">
          <Section title={t('languageTitle')}>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1.5 text-sm">
                <span className="font-medium text-slate-700">{t('language')}</span>
                <select
                  className={select}
                  value={form.language}
                  onChange={(e) => isLang(e.target.value) && setForm({ ...form, language: e.target.value as PatientPreferences['language'] })}
                >
                  {LANGS.map((l) => (
                    <option key={l} value={l} lang={l}>{LANG_NAMES[l]}</option>
                  ))}
                </select>
                <span className="text-xs text-muted-foreground">{t('languageHint')}</span>
                {form.language !== 'en' ? <span className="text-xs text-amber-800">{t('draftNote')}</span> : null}
              </label>
              <fieldset className="grid gap-1.5 text-sm">
                <legend className="mb-1.5 font-medium text-slate-700">{t('textSize')}</legend>
                <div className="flex flex-wrap gap-2">
                  {(['normal', 'large', 'larger'] as const).map((size, i) => (
                    <Button
                      key={size}
                      type="button"
                      variant={form.textSize === size ? 'default' : 'outline'}
                      aria-pressed={form.textSize === size}
                      onClick={() => setForm({ ...form, textSize: size })}
                      style={{ fontSize: `${0.875 + i * 0.125}rem` }}
                    >
                      Aa <span className="sr-only">{size === 'normal' ? t('sizeNormal') : size === 'large' ? t('sizeLarge') : t('sizeLarger')}</span>
                    </Button>
                  ))}
                </div>
              </fieldset>
            </div>
          </Section>

          <Section title={t('emergencyTitle')} description={t('emergencyDescription')}>
            <label className="flex items-start justify-between gap-3 rounded-xl border border-border p-3 text-sm">
              <span>
                <span className="font-medium text-slate-900">{t('emailContacts')}</span>
                <span className="mt-0.5 block text-xs text-muted-foreground">
                  {t('emailContactsHint')}{' '}
                  <Link href="/patient/emergency-contacts" className="underline">{t('manageContacts')}</Link>
                </span>
              </span>
              <Switch
                checked={Boolean(form.notifyContactsInEmergency)}
                onCheckedChange={(v) => setForm({ ...form, notifyContactsInEmergency: v })}
                aria-label={t('emailContactsAria')}
              />
            </label>
          </Section>

          <Section title={t('remindersTitle')} description={t('remindersDescription')}>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="flex min-h-11 items-center justify-between gap-3 rounded-xl border border-border p-3 text-sm sm:col-span-2">
                <span>{t('sendReminder')}</span>
                <Switch checked={form.appointmentReminders} onCheckedChange={(v) => setForm({ ...form, appointmentReminders: v })} aria-label={t('remindersAria')} />
              </label>
              <label className="grid gap-1.5 text-sm">
                <span className="font-medium text-slate-700">{t('howLongBefore')}</span>
                <select className={select} disabled={!form.appointmentReminders} value={form.appointmentReminderTiming} onChange={(e) => setForm({ ...form, appointmentReminderTiming: Number(e.target.value) })}>
                  {[...new Set([...REMINDER_OPTIONS, form.appointmentReminderTiming])].sort((a, b) => a - b).map((h) => (
                    <option key={h} value={h}>{hoursLabel(h)}</option>
                  ))}
                </select>
              </label>
              <label className="grid gap-1.5 text-sm">
                <span className="font-medium text-slate-700">{t('contactBy')}</span>
                <select className={select} value={form.preferredCommunicationMethod} onChange={(e) => setForm({ ...form, preferredCommunicationMethod: e.target.value as PatientPreferences['preferredCommunicationMethod'] })}>
                  <option value="email">{t('channelEmail')}</option>
                  <option value="sms">{t('channelSms')}</option>
                  <option value="phone">{t('channelPhone')}</option>
                  <option value="app_notification">{t('channelApp')}</option>
                </select>
                {form.preferredCommunicationMethod !== 'email' ? (
                  <span className="text-xs text-amber-800">{t('emailOnlyForNow')}</span>
                ) : null}
              </label>
            </div>
          </Section>

          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" disabled={save.isPending}>{save.isPending ? tc('saving') : t('savePreferences')}</Button>
            <Link className="inline-block py-2 text-sm text-brand-700 underline" href="/patient/consents">{t('consentLink')}</Link>
          </div>
        </form>
      )}
    </div>
  );
}
