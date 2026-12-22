'use client';

import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import Link from 'next/link';
import { Bot, RefreshCcw, Save, Siren, Wrench } from 'lucide-react';
import api from '@/lib/api/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Loading, Notice, PageHeader, Section, errorText } from '@/components/dashboard/common';
import { useAiUsage } from '@/hooks/useIntake';
import { useQueryClient } from '@tanstack/react-query';
import { useAuthHooks } from '@/hooks/useAuth';
import { useSettingsHistory } from '@/hooks/usePlatform';
import { ConfirmChange, show, when } from '@/components/platform/shared';

// Stored on the server (GET/PATCH /admin/settings, table system_settings). Each setting has a real effect;
// see careconect-bn/src/services/settings.service.ts.
type Settings = {
  supportEmail: string;
  allowSelfSignup: boolean;
  emailNotifications: boolean;
  maintenanceMode: boolean;
  maintenanceMessage: string;
  patientChangeCutoffHours: number;
  aiExtractEnabled: boolean;
  aiInterviewEnabled: boolean;
  aiSummaryEnabled: boolean;
  emergencyNumber: string;
  emergencyEscalationMinutes: number;
  updatedAt?: string | null;
};

const EDITABLE: (keyof Settings)[] = [
  'supportEmail',
  'allowSelfSignup',
  'emailNotifications',
  'maintenanceMode',
  'maintenanceMessage',
  'patientChangeCutoffHours',
  'aiExtractEnabled',
  'aiInterviewEnabled',
  'aiSummaryEnabled',
  'emergencyNumber',
  'emergencyEscalationMinutes',
];

// AD06: changing these asks for a reason and the admin's password (switching AI off needs only a reason).
const SENSITIVE: (keyof Settings)[] = [
  'allowSelfSignup',
  'emailNotifications',
  'maintenanceMode',
  'aiExtractEnabled',
  'aiInterviewEnabled',
  'aiSummaryEnabled',
  'emergencyNumber',
  'emergencyEscalationMinutes',
];
const AI_SWITCHES: (keyof Settings)[] = ['aiExtractEnabled', 'aiInterviewEnabled', 'aiSummaryEnabled'];

const LABELS: Record<string, string> = {
  supportEmail: 'Support email',
  allowSelfSignup: 'Self sign-up',
  emailNotifications: 'Appointment and payment emails',
  maintenanceMode: 'Maintenance mode',
  maintenanceMessage: 'Maintenance message',
  patientChangeCutoffHours: 'Change cut-off (hours)',
  aiExtractEnabled: 'AI: structure the description',
  aiInterviewEnabled: 'AI: follow-up questions',
  aiSummaryEnabled: 'AI: summary for the doctor',
  emergencyNumber: 'Emergency number',
  emergencyEscalationMinutes: 'Escalate after (minutes)',
};

export default function SettingsPage() {
  const qc = useQueryClient();
  const { user } = useAuthHooks();
  const isSuperAdmin = user?.userType === 'super_admin';
  const [confirming, setConfirming] = useState(false);
  const [saved, setSaved] = useState<Settings | null>(null);
  const [form, setForm] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await api.get<{ success: boolean; data: Settings }>('/admin/settings');
      setSaved(res.data.data);
      setForm(res.data.data);
    } catch (err) {
      setLoadError(errorText(err, 'Settings could not be loaded.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  // Only the fields that changed are sent.
  const changes = useMemo(() => {
    if (!saved || !form) return {};
    return Object.fromEntries(EDITABLE.filter((k) => form[k] !== saved[k]).map((k) => [k, form[k]]));
  }, [saved, form]);
  const dirty = Object.keys(changes).length > 0;

  const set = <K extends keyof Settings>(key: K, value: Settings[K]) => setForm((f) => (f ? { ...f, [key]: value } : f));

  const changedKeys = Object.keys(changes) as (keyof Settings)[];
  const sensitive = changedKeys.filter((k) => SENSITIVE.includes(k));
  const onlyAiOff = sensitive.length > 0 && sensitive.every((k) => AI_SWITCHES.includes(k) && changes[k] === false);
  const superAdminOnly = changedKeys.filter((k) => (AI_SWITCHES.includes(k) && changes[k] === true) || k === 'emergencyNumber');

  const save = async (confirm?: { reason: string; password?: string }) => {
    const res = await api.patch<{ success: boolean; data: Settings }>('/admin/settings', { ...changes, ...(confirm ?? {}) });
    setSaved(res.data.data);
    setForm(res.data.data);
    qc.invalidateQueries({ queryKey: ['platform'] });
    toast.success('Settings saved');
  };

  const onSave = async () => {
    if (!dirty) return;
    if (sensitive.length) return setConfirming(true);
    setSaving(true);
    try {
      await save();
    } catch (err) {
      toast.error(errorText(err, 'Settings could not be saved.'));
    } finally {
      setSaving(false);
    }
  };

  const actions = (
    <>
      <Button type="button" variant="outline" onClick={() => setForm(saved)} disabled={!dirty || saving}>
        <RefreshCcw /> Discard
      </Button>
      <Button type="button" onClick={onSave} disabled={!dirty || saving}>
        <Save /> {saving ? 'Saving…' : 'Save changes'}
      </Button>
    </>
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description={
          saved?.updatedAt ? `System-wide options. Last changed ${new Date(saved.updatedAt).toLocaleString('en-GB')}.` : 'System-wide options for access, notifications and maintenance.'
        }
        actions={form ? actions : undefined}
      />

      {loadError ? (
        <Notice tone="error">
          {loadError}{' '}
          <button className="font-medium underline" onClick={load}>Try again</button>
        </Notice>
      ) : null}

      {superAdminOnly.length > 0 && !isSuperAdmin ? (
        <Notice tone="warning">Only a super admin can switch AI back on or change the emergency number. Undo that change, or ask a super admin.</Notice>
      ) : null}

      <ConfirmChange
        open={confirming}
        onOpenChange={setConfirming}
        title="Confirm this change"
        needsPassword={!onlyAiOff}
        confirmLabel="Save changes"
        description={
          <>
            You are changing {sensitive.map((k) => LABELS[k] ?? k).join(', ')}.
            {changes.maintenanceMode === true ? ' Patients, doctors and sponsors will not be able to make changes until maintenance mode is turned off.' : ''}
          </>
        }
        onConfirm={(c) => save(c)}
      />

      {form?.maintenanceMode && saved?.maintenanceMode ? (
        <Notice tone="warning">Maintenance mode is on. Only admins can make changes right now.</Notice>
      ) : null}

      {loading ? (
        <Section title="General"><Loading rows={4} /></Section>
      ) : form ? (
        <>
          <Section title="General" description="How people reach the IsanoMed team.">
            <SettingRow id="supportEmail" label="Support email" description="Shown in the app and in error messages.">
              <Input id="supportEmail" type="email" value={form.supportEmail} onChange={(e) => set('supportEmail', e.target.value)} />
            </SettingRow>
          </Section>

          <Section title="Access" description="Who can create an account.">
            <SettingRow id="allowSelfSignup" label="Allow self sign-up" description="When off, the registration page is closed. Admins can still create accounts." inline>
              <Switch id="allowSelfSignup" checked={form.allowSelfSignup} onCheckedChange={(v) => set('allowSelfSignup', v)} />
            </SettingRow>
          </Section>

          <Section title="Appointments" description="Facility policy for changes made by patients and sponsors.">
            <SettingRow
              id="patientChangeCutoffHours"
              label="Change cut-off (hours)"
              description="Patients cannot cancel or move an appointment that starts within this many hours (0 to 72). Doctors can still change it."
            >
              <Input
                id="patientChangeCutoffHours"
                type="number"
                min={0}
                max={72}
                step={1}
                value={form.patientChangeCutoffHours ?? 2}
                onChange={(e) => set('patientChangeCutoffHours', Math.max(0, Math.min(72, Math.round(Number(e.target.value) || 0))))}
              />
            </SettingRow>
          </Section>

          <Section title="Notifications" description="Emails sent to patients.">
            <SettingRow
              id="emailNotifications"
              label="Appointment and payment emails"
              description="Booking confirmations, changes, cancellations, reminders and payment receipts. Password-reset and verification emails are always sent."
              inline
            >
              <Switch id="emailNotifications" checked={form.emailNotifications} onCheckedChange={(v) => set('emailNotifications', v)} />
            </SettingRow>
          </Section>

          <Section
            title={<span className="flex items-center gap-2"><Siren className="size-4 text-slate-500" /> Emergencies</span>}
            description={<>The number patients are told to call, and how long an alert waits before it goes to the next responders. <Link href="/admin/emergency-responders" className="underline">Manage responders</Link></>}
          >
            <div className="divide-y divide-border">
              <SettingRow id="emergencyNumber" label="Emergency number" description="Shown on the SOS screen and in advice, and cached by the apps for use without a connection. 912 is SAMU in Rwanda.">
                <Input id="emergencyNumber" inputMode="tel" maxLength={16} value={form.emergencyNumber ?? '912'} onChange={(e) => set('emergencyNumber', e.target.value.replace(/[^\d+]/g, ''))} />
              </SettingRow>
              <SettingRow id="emergencyEscalationMinutes" label="Escalate after (minutes)" description="If no responder acknowledges an urgent or emergency alert within this time (1 to 60), it goes to the escalation responders.">
                <Input
                  id="emergencyEscalationMinutes"
                  type="number"
                  min={1}
                  max={60}
                  step={1}
                  value={form.emergencyEscalationMinutes ?? 5}
                  onChange={(e) => set('emergencyEscalationMinutes', Math.max(1, Math.min(60, Math.round(Number(e.target.value) || 1))))}
                />
              </SettingRow>
            </div>
          </Section>

          <Section
            title={<span className="flex items-center gap-2"><Bot className="size-4 text-slate-500" /> AI assistance</span>}
            description="Switch an AI capability off at once, without a release. Intake carries on with the standard questions."
          >
            <div className="divide-y divide-border">
              <SettingRow id="aiExtractEnabled" label="Structure the patient’s description" description="Picks out symptoms for the doctor, and can prompt the patient to re-check warning signs." inline>
                <Switch id="aiExtractEnabled" checked={form.aiExtractEnabled ?? true} onCheckedChange={(v) => set('aiExtractEnabled', v)} />
              </SettingRow>
              <SettingRow id="aiInterviewEnabled" label="Choose follow-up questions" description="Chooses from the approved question list only. When off, patients see all applicable questions." inline>
                <Switch id="aiInterviewEnabled" checked={form.aiInterviewEnabled ?? true} onCheckedChange={(v) => set('aiInterviewEnabled', v)} />
              </SettingRow>
              <SettingRow id="aiSummaryEnabled" label="Summary for the doctor" description="A labelled summary with sources, shown next to the patient’s own answers." inline>
                <Switch id="aiSummaryEnabled" checked={form.aiSummaryEnabled ?? true} onCheckedChange={(v) => set('aiSummaryEnabled', v)} />
              </SettingRow>
            </div>
            <AiUsageTable />
          </Section>

          <Section
            title={<span className="flex items-center gap-2"><Wrench className="size-4 text-slate-500" /> Maintenance</span>}
            description="Pause changes during updates. People can still sign in and view their information."
          >
            <div className="divide-y divide-border">
              <SettingRow id="maintenanceMode" label="Maintenance mode" description="Shows the message below to everyone and blocks changes from non-admins." inline>
                <Switch id="maintenanceMode" checked={form.maintenanceMode} onCheckedChange={(v) => set('maintenanceMode', v)} />
              </SettingRow>
              <SettingRow id="maintenanceMessage" label="Maintenance message" description="Up to 300 characters.">
                <Textarea id="maintenanceMessage" rows={3} maxLength={300} value={form.maintenanceMessage} onChange={(e) => set('maintenanceMessage', e.target.value)} />
              </SettingRow>
            </div>
          </Section>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">{actions}</div>

          <SettingsHistory />
        </>
      ) : null}
    </div>
  );
}

// One setting: label and description on the left, the control on the right (stacked on small screens).
// `inline` keeps short controls such as switches beside the label on every screen size.
function SettingRow({ id, label, description, inline = false, children }: { id: string; label: string; description?: string; inline?: boolean; children: React.ReactNode }) {
  return (
    <div
      className={
        inline
          ? 'flex items-start justify-between gap-4 py-4 first:pt-0 last:pb-0'
          : 'grid gap-2 py-4 first:pt-0 last:pb-0 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] md:gap-6'
      }
    >
      <div className="min-w-0">
        <label htmlFor={id} className="text-sm font-medium text-slate-900">{label}</label>
        {description ? <p className="mt-0.5 text-xs text-muted-foreground">{description}</p> : null}
      </div>
      <div className={inline ? 'shrink-0 pt-0.5' : 'min-w-0'}>{children}</div>
    </div>
  );
}

// AI01 monitoring: counts only, no patient information.
function AiUsageTable() {
  const { data, isLoading, error } = useAiUsage(7);
  if (isLoading) return <div className="mt-4"><Loading rows={2} /></div>;
  if (error || !data) return <Notice tone="error" className="mt-4">{errorText(error, 'AI usage could not be loaded.')}</Notice>;
  if (!data.configured) return <Notice tone="info" className="mt-4">The AI service is not connected (AI_SERVICE_URL is not set), so every intake uses the standard questions.</Notice>;
  const capabilities = ['extract', 'interview', 'summary'];
  const row = (cap: string, status: 'succeeded' | 'failed') => data.byCapability.find((r) => r.capability === cap && r.status === status);
  return (
    <div className="mt-4 overflow-x-auto">
      <p className="mb-2 text-xs font-medium text-slate-700">Last {data.days} days</p>
      <table className="w-full text-left text-xs">
        <thead className="text-muted-foreground">
          <tr><th className="py-1 pr-3 font-medium">Capability</th><th className="py-1 pr-3 text-right font-medium">Succeeded</th><th className="py-1 pr-3 text-right font-medium">Failed</th><th className="py-1 pr-3 text-right font-medium">Avg time</th><th className="py-1 pr-3 text-right font-medium">Items removed</th><th className="py-1 font-medium">Errors</th></tr>
        </thead>
        <tbody className="divide-y divide-border">
          {capabilities.map((cap) => {
            const ok = row(cap, 'succeeded');
            const bad = row(cap, 'failed');
            const errs = data.errors.filter((e) => e.capability === cap).map((e) => `${(e.errorCode ?? 'unknown').toLowerCase().replace(/_/g, ' ')} ${e.count}`);
            return (
              <tr key={cap}>
                <td className="py-1.5 pr-3 capitalize">{cap}</td>
                <td className="py-1.5 pr-3 text-right tabular-nums">{ok?.count ?? 0}</td>
                <td className="py-1.5 pr-3 text-right tabular-nums">{bad?.count ?? 0}</td>
                <td className="py-1.5 pr-3 text-right tabular-nums">{ok ? `${(ok.avgLatencyMs / 1000).toFixed(1)} s` : '—'}</td>
                <td className="py-1.5 pr-3 text-right tabular-nums">{(ok?.rejectedItems ?? 0) + (bad?.rejectedItems ?? 0)}</td>
                <td className="py-1.5">{errs.join(', ') || '—'}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="mt-2 text-xs text-muted-foreground">
        Intakes: {data.intakes.reduce((n, i) => n + i.count, 0)} started, {data.intakes.filter((i) => i.mode === 'fixed_form').reduce((n, i) => n + i.count, 0)} used the standard questions, {data.intakes.filter((i) => i.status === 'emergency').reduce((n, i) => n + i.count, 0)} ended as emergencies.
      </p>
    </div>
  );
}

// AD06: every change, who made it, why, and whether the password was asked.
function SettingsHistory() {
  const { data, isLoading, error } = useSettingsHistory();
  return (
    <Section flush title="Change history" description="Every settings change, newest first. Changes to protected settings show the reason given.">
      {isLoading ? <div className="p-5"><Loading rows={2} /></div> : error ? <div className="p-5"><Notice tone="error">{errorText(error)}</Notice></div> : !data?.length ? (
        <p className="p-5 text-sm text-muted-foreground">No changes recorded yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs text-muted-foreground">
              <tr><th className="px-5 py-2 font-medium">When</th><th className="px-5 py-2 font-medium">Change</th><th className="px-5 py-2 font-medium">Reason</th><th className="px-5 py-2 font-medium">By</th></tr>
            </thead>
            <tbody className="divide-y divide-border">
              {data.map((c, i) => (
                <tr key={c.changeId ?? i} className="align-top">
                  <td className="whitespace-nowrap px-5 py-2 text-xs">{when(c.changedAt)}</td>
                  <td className="px-5 py-2">
                    {Object.entries(c.changes).map(([k, v]) => (
                      <div key={k}><span className="font-medium">{LABELS[k] ?? k}</span>: {show(v.from)} → {show(v.to)}</div>
                    ))}
                  </td>
                  <td className="px-5 py-2">{c.reason ?? '—'}{c.stepUp ? <span className="ml-1 text-xs text-muted-foreground">(password confirmed)</span> : null}</td>
                  <td className="px-5 py-2 font-mono text-xs">{c.changedBy ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Section>
  );
}
