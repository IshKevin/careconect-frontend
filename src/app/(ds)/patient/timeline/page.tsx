'use client';

import Link from 'next/link';
import { Activity, CalendarDays, ClipboardCheck, FileHeart, NotebookPen, Pill, ShieldAlert, Stethoscope } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Empty, Loading, Notice, PageHeader, Section, errorText } from '@/components/dashboard/common';
import { useTimeline } from '@/hooks/usePatientHealth';
import type { TimelineEvent } from '@/types/patient-health';

// PB02: every health event, newest first, each with its time and where it came from.

const ICONS: Record<TimelineEvent['kind'], typeof Activity> = {
  appointment: CalendarDays,
  consultation: NotebookPen,
  measurement: Activity,
  symptom_checkin: Stethoscope,
  care_plan: ClipboardCheck,
  condition: FileHeart,
  allergy: ShieldAlert,
  medication: Pill,
  lifestyle: Activity,
};
const SOURCE: Record<string, string> = { patient: 'You', clinician: 'Clinician', booking: 'Booking', device: 'Device', import: 'Imported' };

export default function TimelinePage() {
  const { data, isLoading, error, fetchNextPage, hasNextPage, isFetchingNextPage } = useTimeline();
  const events = data?.pages.flatMap((p) => p.events) ?? [];
  const byDay = events.reduce<Record<string, TimelineEvent[]>>((acc, e) => {
    const day = new Date(e.occurredAt).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });
    (acc[day] ??= []).push(e);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <PageHeader title="Health timeline" description="Your appointments, readings, check-ins, care plans and record changes in one place." />
      {error ? <Notice tone="error">{errorText(error)}</Notice> : null}
      <Section title="Events">
        {isLoading ? (
          <Loading rows={5} />
        ) : !events.length ? (
          <Empty icon={Activity}>Nothing yet. Book an appointment or add a reading to start your timeline.</Empty>
        ) : (
          <div className="space-y-6">
            {Object.entries(byDay).map(([day, list]) => (
              <div key={day}>
                <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">{day}</h4>
                <ul className="space-y-2">
                  {list.map((e) => {
                    const Icon = ICONS[e.kind];
                    const body = (
                      <>
                        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-600"><Icon className="size-4" /></span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-medium text-slate-900">{e.title}</span>
                          {e.detail ? <span className="block truncate text-xs text-slate-600">{e.detail}</span> : null}
                        </span>
                        <span className="shrink-0 text-right text-xs text-muted-foreground">
                          {new Date(e.occurredAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
                          <span className="block">{SOURCE[e.source] ?? e.source}</span>
                        </span>
                      </>
                    );
                    return (
                      <li key={e.id}>
                        {e.link ? (
                          <Link href={e.link} className="flex items-center gap-3 rounded-xl border border-border px-3 py-2.5 transition hover:bg-slate-50">{body}</Link>
                        ) : (
                          <div className="flex items-center gap-3 rounded-xl border border-border px-3 py-2.5">{body}</div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
            {hasNextPage ? (
              <Button variant="outline" onClick={() => fetchNextPage()} disabled={isFetchingNextPage}>
                {isFetchingNextPage ? 'Loading…' : 'Show older events'}
              </Button>
            ) : null}
          </div>
        )}
      </Section>
    </div>
  );
}
