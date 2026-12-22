'use client';

import { toast } from 'sonner';
import { ShieldCheck } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { DataTable, Empty, Loading, Notice, PageHeader, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { useConsentHistory, useConsents, useSetConsent } from '@/hooks/usePatientHealth';
import type { ConsentState } from '@/types/patient-health';

// PA06 (PF15/PF16): each purpose is a separate choice. Every change is stored, so the history below
// shows exactly what was agreed and when. The server enforces the choices (for example, no video
// call without the video consultation agreement).

const when = (value: string | null) => (value ? new Date(value).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : '—');

export default function ConsentsPage() {
  const { data: consents, isLoading, error } = useConsents();
  const { data: history } = useConsentHistory();
  const setConsent = useSetConsent();
  const titles = Object.fromEntries((consents ?? []).map((c) => [c.purpose, c.title]));

  const toggle = async (consent: ConsentState, on: boolean) => {
    try {
      await setConsent.mutateAsync({ purpose: consent.purpose, decision: on ? 'granted' : 'withdrawn' });
      toast.success(on ? `${consent.title}: agreed` : `${consent.title}: withdrawn`);
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Privacy & consent" description="Choose how your information may be used. You can change any choice at any time." />
      {error ? <Notice tone="error">{errorText(error)}</Notice> : null}

      <Section title="Your choices" description="Withdrawing stops future use. Records already made (for example, past consultation notes) are kept as the law requires.">
        {isLoading ? (
          <Loading rows={4} />
        ) : (
          <ul className="divide-y divide-border">
            {consents?.map((c) => (
              <li key={c.purpose} className="flex flex-wrap items-start justify-between gap-4 py-4 first:pt-0 last:pb-0">
                <div className="min-w-0 max-w-2xl">
                  <p className="flex flex-wrap items-center gap-2 font-medium text-slate-900">
                    {c.title}
                    {c.status === 'not_set' ? <StatusBadge value="not set" /> : <StatusBadge value={c.status === 'granted' ? 'active' : 'withdrawn'} />}
                    {c.needsReview ? <StatusBadge value="pending" className="normal-case" /> : null}
                  </p>
                  <p className="mt-1 text-sm text-slate-600">{c.description}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{c.enforced}</p>
                  {c.needsReview ? <p className="mt-1 text-xs text-amber-700">The wording changed since you agreed (version {c.agreedVersion}). Turn it off and on again to agree to version {c.currentVersion}.</p> : null}
                </div>
                {c.withdrawable ? (
                  <Switch
                    checked={c.status === 'granted'}
                    disabled={setConsent.isPending}
                    onCheckedChange={(on) => toggle(c, on)}
                    aria-label={c.title}
                  />
                ) : (
                  <span className="text-xs text-muted-foreground">{c.status === 'granted' ? `Read on ${when(c.recordedAt)}` : 'Read it on the welcome page'}</span>
                )}
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="History" description="Every choice you made, newest first." flush>
        {!history?.length ? (
          <Empty icon={ShieldCheck}>No choices recorded yet.</Empty>
        ) : (
          <DataTable>
            <thead>
              <tr><th>When</th><th>Purpose</th><th>Choice</th><th>Version</th></tr>
            </thead>
            <tbody>
              {history.map((h) => (
                <tr key={h.consentId}>
                  <td className="whitespace-nowrap">{when(h.recordedAt)}</td>
                  <td>{titles[h.purpose] ?? h.purpose}</td>
                  <td>{h.status === 'granted' ? 'Agreed' : 'Withdrawn'}</td>
                  <td className="text-muted-foreground">{h.policyVersion}</td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        )}
      </Section>
    </div>
  );
}
