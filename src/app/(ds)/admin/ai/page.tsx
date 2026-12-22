'use client';

import { useState } from 'react';
import { Bot } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { DataTable, Loading, Notice, PageHeader, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { ConfirmChange, Facts } from '@/components/platform/shared';
import { useAuthHooks } from '@/hooks/useAuth';
import { useAiConfiguration, usePlatformMutation } from '@/hooks/usePlatform';
import * as PA from '@/lib/api/platform';
import type { AiConfiguration } from '@/types/platform';

// AD07: the AI service, the model it runs, and the switches for each capability.

const NAMES: Record<string, { title: string; text: string }> = {
  extract: { title: 'Structure the patient’s description', text: 'Picks out symptoms for the doctor, and can prompt the patient to re-check warning signs.' },
  interview: { title: 'Choose follow-up questions', text: 'Chooses from the approved question list only. When off, patients see all applicable questions.' },
  summary: { title: 'Summary for the doctor', text: 'A labelled summary with sources, shown next to the patient’s own answers.' },
};

type Pending = { capability: string; enabled: boolean } | null;

export default function AdminAiPage() {
  const { user } = useAuthHooks();
  const isSuperAdmin = user?.userType === 'super_admin';
  const { data, isLoading, error, refetch } = useAiConfiguration();
  const [pending, setPending] = useState<Pending>(null);
  const change = usePlatformMutation(({ capability, enabled, reason, password }: { capability: string; enabled: boolean; reason: string; password?: string }) =>
    PA.setAiCapability(capability, { enabled, reason, password }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI configuration"
        description="The AI service behind patient intake, and a switch for each thing it does. Switching a capability off takes effect at once; intake carries on with the standard questions."
        actions={<Button variant="outline" onClick={() => refetch()}>Refresh</Button>}
      />
      {isLoading ? <Loading rows={4} /> : error || !data ? <Notice tone="error">{errorText(error, 'The AI configuration could not be loaded.')}</Notice> : (
        <>
          <ServiceSection data={data} />
          <Section title={<span className="flex items-center gap-2"><Bot className="size-4 text-slate-500" /> Capabilities</span>}
            description={isSuperAdmin ? 'A capability runs only when it is on here and on the AI service.' : 'Any admin can switch a capability off. Only a super admin can switch it back on.'}>
            <ul className="divide-y divide-border">
              {data.capabilities.map((c) => (
                <li key={c.capability} className="flex flex-wrap items-start justify-between gap-4 py-4 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900">{NAMES[c.capability]?.title ?? c.capability}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{NAMES[c.capability]?.text}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Here: <strong>{c.enabledHere ? 'on' : 'off'}</strong> · On the AI service: <strong>{c.enabledOnService === null ? 'unknown' : c.enabledOnService ? 'on' : 'off'}</strong>
                      {c.promptVersion ? <> · Instructions version <span className="font-mono">{c.promptVersion}</span></> : null}
                    </p>
                  </div>
                  {c.enabledHere ? (
                    <Button size="sm" variant="outline" onClick={() => setPending({ capability: c.capability, enabled: false })}>Switch off</Button>
                  ) : (
                    <Button size="sm" disabled={!isSuperAdmin} title={isSuperAdmin ? undefined : 'Only a super admin can switch this back on'} onClick={() => setPending({ capability: c.capability, enabled: true })}>Switch on</Button>
                  )}
                </li>
              ))}
            </ul>
          </Section>
          <UsageSection usage={data.usage} />
        </>
      )}
      <ConfirmChange
        open={!!pending}
        onOpenChange={(o) => !o && setPending(null)}
        title={pending?.enabled ? 'Switch this capability back on' : 'Switch this capability off'}
        description={pending ? NAMES[pending.capability]?.title : undefined}
        needsPassword={!!pending?.enabled}
        confirmLabel={pending?.enabled ? 'Switch on' : 'Switch off'}
        onConfirm={async (c) => { if (pending) await change.mutateAsync({ ...pending, ...c }); }}
      />
    </div>
  );
}

function ServiceSection({ data }: { data: AiConfiguration }) {
  const s = data.service;
  return (
    <Section title="AI service" action={<StatusBadge value={!s.configured ? 'not_configured' : s.reachable ? 'ok' : 'down'} />}>
      {!s.configured ? (
        <Notice>The AI service is not connected, so every intake uses the standard questions.</Notice>
      ) : !s.reachable ? (
        <Notice tone="error">The AI service is not answering ({s.error ?? 'no reply'}). Intake falls back to the standard questions until it is back.</Notice>
      ) : (
        <Facts rows={[
          ['Model', s.model ?? '—'],
          ['Response time', s.latencyMs !== undefined ? `${s.latencyMs} ms` : '—'],
          ['Contract version', s.schemaVersion ?? '—'],
          ['Configuration version', s.configVersion ?? '—'],
          ['Symptom list', s.symptomVocabulary ? `${s.symptomVocabulary.version ?? '?'} (${s.symptomVocabulary.status ?? 'unknown'})${s.symptomVocabulary.loaded === false ? ', not loaded' : ''}` : '—'],
        ]} />
      )}
    </Section>
  );
}

function UsageSection({ usage }: { usage: AiConfiguration['usage'] }) {
  const row = (cap: string, status: string) => usage.byCapability.find((r) => r.capability === cap && r.status === status);
  return (
    <Section flush title={`Use in the last ${usage.days} days`} description="Counts only; no patient information.">
      <DataTable>
        <thead><tr><th>Capability</th><th className="text-right">Succeeded</th><th className="text-right">Failed</th><th className="text-right">Average time</th><th>Errors</th></tr></thead>
        <tbody>
          {['extract', 'interview', 'summary'].map((cap) => {
            const ok = row(cap, 'succeeded');
            const bad = row(cap, 'failed');
            return (
              <tr key={cap}>
                <td>{NAMES[cap]?.title ?? cap}</td>
                <td className="text-right tabular-nums">{ok?.count ?? 0}</td>
                <td className="text-right tabular-nums">{bad?.count ?? 0}</td>
                <td className="text-right tabular-nums">{ok ? `${(ok.avgLatencyMs / 1000).toFixed(1)} s` : '—'}</td>
                <td className="text-xs">{usage.errors.filter((e) => e.capability === cap).map((e) => `${(e.errorCode ?? 'unknown').toLowerCase().replace(/_/g, ' ')} ${e.count}`).join(', ') || '—'}</td>
              </tr>
            );
          })}
        </tbody>
      </DataTable>
    </Section>
  );
}
