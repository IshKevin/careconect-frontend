'use client';

import Link from 'next/link';
import { Activity, ClipboardCheck, TriangleAlert } from 'lucide-react';
import { Empty, Loading, Section, formatDate } from '@/components/dashboard/common';
import { useCarePlans, useMeasurements } from '@/hooks/usePatientHealth';

// PB01: the dashboard's health part: readings outside the usual range in the last 14 days, and the
// patient's active care plans, straight from the server.

const RECENT_MS = 14 * 86_400_000;

export default function HealthHighlights() {
  const { data: readings, isLoading: loadingReadings } = useMeasurements();
  const { data: plans, isLoading: loadingPlans } = useCarePlans();
  const flagged = (readings ?? []).filter((r) => r.flag !== 'normal' && Date.now() - new Date(r.measuredAt).getTime() < RECENT_MS).slice(0, 4);
  const active = (plans ?? []).filter((p) => p.status === 'active').slice(0, 3);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Section title="Readings to watch" description="Outside the usual range in the last 14 days." action={<Link className="text-sm font-medium text-brand-700" href="/patient/measurements">All readings</Link>}>
        {loadingReadings ? (
          <Loading rows={2} />
        ) : !flagged.length ? (
          <Empty icon={Activity}>Nothing outside the usual range recently.</Empty>
        ) : (
          <ul className="space-y-2">
            {flagged.map((r) => (
              <li key={r.measurementId} className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2 text-sm">
                <span className="flex items-center gap-2">
                  <TriangleAlert className={r.flag === 'urgent' ? 'size-4 text-rose-600' : 'size-4 text-amber-600'} aria-hidden />
                  <span>
                    <span className="font-medium text-slate-900">{r.label}: {r.value}{r.value2 !== null ? `/${r.value2}` : ''} {r.unit}</span>
                    <span className="block text-xs text-muted-foreground">{formatDate(r.measuredAt)} · {r.flag === 'urgent' ? 'urgent' : r.flag}</span>
                  </span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </Section>
      <Section title="Care plans" action={<Link className="text-sm font-medium text-brand-700" href="/patient/care-plans">Open</Link>}>
        {loadingPlans ? (
          <Loading rows={2} />
        ) : !active.length ? (
          <Empty icon={ClipboardCheck}>No active care plan.</Empty>
        ) : (
          <ul className="space-y-2">
            {active.map((p) => (
              <li key={p.planId} className="rounded-xl border border-border px-3 py-2 text-sm">
                <p className="font-medium text-slate-900">{p.title}</p>
                <p className="text-xs text-muted-foreground">
                  {p.goals[0] ?? 'See instructions'}{p.reviewDate ? ` · review ${formatDate(p.reviewDate)}` : ''}
                </p>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
}
