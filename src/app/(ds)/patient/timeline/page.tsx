'use client';

import Link from 'next/link';
import { Activity, CalendarDays, ClipboardCheck, FileHeart, NotebookPen, Pill, ShieldAlert, Stethoscope } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Empty, ErrorState, Loading, PageHeader, Section } from '@/components/dashboard/common';
import { useTimeline } from '@/hooks/usePatientHealth';
import type { TimelineEvent } from '@/types/patient-health';
import { useI18n, useT } from '@/i18n/I18nProvider';
import { formatDate, formatTime } from '@/i18n/format';
import text from '@/i18n/messages/timeline';
import common from '@/i18n/messages/common';

// PB02: every health event, newest first, each with its time and where it came from.
// Event titles and details are written by the server and shown as they come.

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
const SOURCE: Record<string, keyof typeof text.en> = {
  patient: 'sourcePatient',
  clinician: 'sourceClinician',
  booking: 'sourceBooking',
  device: 'sourceDevice',
  import: 'sourceImport',
};

export default function TimelinePage() {
  const t = useT(text);
  const tc = useT(common);
  const { lang } = useI18n();
  const { data, isLoading, error, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } = useTimeline();
  const events = data?.pages.flatMap((p) => p.events) ?? [];
  // Grouped by calendar day in Rwanda time.
  const byDay = events.reduce<Record<string, TimelineEvent[]>>((acc, e) => {
    const day = formatDate(e.occurredAt, 'weekday', lang);
    (acc[day] ??= []).push(e);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <PageHeader title={t('title')} description={t('description')} />
      <Section title={t('events')}>
        {isLoading ? (
          <Loading rows={5} />
        ) : error && !events.length ? (
          <ErrorState error={error} onRetry={() => refetch()} />
        ) : !events.length ? (
          <Empty
            icon={Activity}
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <Button asChild size="lg">
                  <Link href="/patient/appointments">{t('bookAppointment')}</Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href="/patient/measurements">{t('addReading')}</Link>
                </Button>
              </div>
            }
          >
            {t('empty')}
          </Empty>
        ) : (
          <div className="space-y-6">
            {lang !== 'en' ? <p className="text-xs text-muted-foreground">{tc('onlyInEnglish')}</p> : null}
            {Object.entries(byDay).map(([day, list]) => (
              <div key={day}>
                <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">{day}</h4>
                <ul className="space-y-2">
                  {list.map((e) => {
                    const Icon = ICONS[e.kind] ?? Activity;
                    const body = (
                      <>
                        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-600"><Icon className="size-4" aria-hidden /></span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-medium text-slate-900">{e.title}</span>
                          {e.detail ? <span className="block truncate text-xs text-slate-600">{e.detail}</span> : null}
                        </span>
                        <span className="shrink-0 text-right text-xs text-muted-foreground">
                          {formatTime(e.occurredAt)}
                          <span className="block">{SOURCE[e.source] ? t(SOURCE[e.source]) : e.source}</span>
                        </span>
                      </>
                    );
                    return (
                      <li key={e.id}>
                        {e.link ? (
                          <Link
                            href={e.link}
                            className="flex min-h-11 items-center gap-3 rounded-xl border border-border px-3 py-2.5 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            {body}
                          </Link>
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
              <Button variant="outline" size="lg" onClick={() => fetchNextPage()} disabled={isFetchingNextPage}>
                {isFetchingNextPage ? tc('loading') : t('showOlder')}
              </Button>
            ) : null}
          </div>
        )}
      </Section>
    </div>
  );
}
