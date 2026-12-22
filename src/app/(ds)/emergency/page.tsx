'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, ChevronRight, LifeBuoy, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Empty, Loading, Notice, PageHeader, Section, StatusBadge, errorText, formatDate } from '@/components/dashboard/common';
import { useConsoleCases, useIsResponder } from '@/hooks/useEmergency';
import { ATTENTION_LABEL } from '@/types/emergency';

// EM12: emergency alerts for staff on the responder roster, and admins. Open alerts come first,
// most serious first, then oldest. The list refreshes every 15 seconds.

const SCOPES = [
  { key: 'open', label: 'Open' },
  { key: 'closed', label: 'Closed' },
  { key: 'all', label: 'All' },
] as const;

const age = (iso: string) => {
  const minutes = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60_000));
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  return hours < 48 ? `${hours} h ago` : `${Math.round(hours / 24)} days ago`;
};

export default function EmergencyConsolePage() {
  const [scope, setScope] = useState<'open' | 'closed' | 'all'>('open');
  const isResponder = useIsResponder();
  const { data, isLoading, error, dataUpdatedAt } = useConsoleCases(scope);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Emergency console"
        description="Alerts from patients. Acknowledge an alert to take responsibility for it. IsanoMed is not an ambulance service: if a patient needs one, call it."
      />
      {!isResponder ? <Notice tone="info">You are not on the responder roster. Ask an admin to add you.</Notice> : null}

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Which alerts">
        {SCOPES.map((s) => (
          <Button key={s.key} type="button" size="sm" variant={scope === s.key ? 'default' : 'outline'} aria-pressed={scope === s.key} onClick={() => setScope(s.key)}>
            {s.label}
          </Button>
        ))}
      </div>

      <Section title="Alerts" description={dataUpdatedAt ? `Updated ${new Date(dataUpdatedAt).toLocaleTimeString('en-GB')}.` : undefined}>
        {error ? <Notice tone="error">{errorText(error)}</Notice> : null}
        {isLoading ? (
          <Loading rows={3} />
        ) : !data?.length ? (
          <Empty icon={LifeBuoy}>{scope === 'open' ? 'No open alerts.' : 'No alerts.'}</Empty>
        ) : (
          <ul className="divide-y divide-border">
            {data.map((c) => (
              <li key={c.caseId}>
                <Link href={`/emergency/cases/${c.caseId}`} className="flex items-center gap-3 py-3 text-sm hover:bg-slate-50">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium text-slate-900">{c.patientName}</span>
                      <StatusBadge value={c.level} />
                      <StatusBadge value={c.status} />
                      {c.locationShared ? <MapPin className="size-3.5 text-slate-400" aria-label="Location shared" /> : null}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {c.source.toUpperCase()} · {age(c.createdAt)} ({formatDate(c.createdAt)}){c.escalationTier >= 2 ? ' · escalated' : ''}
                      {c.ownerUserId ? ' · acknowledged' : ''}
                    </p>
                    {c.needsAttention ? (
                      <p className="flex items-center gap-1 text-xs font-semibold text-rose-700">
                        <AlertTriangle className="size-3.5" /> {ATTENTION_LABEL[c.needsAttention] ?? c.needsAttention.replace(/_/g, ' ')}
                      </p>
                    ) : null}
                  </div>
                  <ChevronRight className="size-4 text-slate-400" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
}
