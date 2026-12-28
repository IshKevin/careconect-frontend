'use client';

import { useMemo, useState } from 'react';
import { Pill, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Empty, ErrorState, Loading, PageHeader, Section, StatCard, StatGrid, errorText, formatDate } from '@/components/dashboard/common';
import { useMedications } from '@/hooks/usePatient';
import { ReadOnlyRecordNotice } from '@/components/patient/ReadOnlyRecordNotice';
import type { MedicationRoute } from '@/types/patient';
import { cn } from '@/lib/utils';
import RecordSource from '@/components/patient/RecordSource';
import { useT, type TFunction } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/healthRecordMedications';

// Medicines are recorded by the doctor during a consultation (ACC-6). The patient views them here; the API
// refuses patient changes (403 PATIENT_RECORD_READ_ONLY).

const ROUTES: { value: MedicationRoute; label: keyof typeof text.en }[] = [
  { value: 'oral', label: 'routeOral' },
  { value: 'injection', label: 'routeInjection' },
  { value: 'topical', label: 'routeTopical' },
  { value: 'inhalation', label: 'routeInhalation' },
  { value: 'other', label: 'routeOther' },
];
const routeText = (t: TFunction<typeof text.en>, v: MedicationRoute | null | undefined) => {
  const r = ROUTES.find((x) => x.value === v);
  return r ? t(r.label) : v ?? '';
};

export default function MedicationsPage() {
  const t = useT(text);
  const { data: medications = [], isLoading, error, refetch } = useMedications();
  const [query, setQuery] = useState('');
  const [show, setShow] = useState<'active' | 'all'>('active');

  const active = medications.filter((m) => m.isActive);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return medications
      .filter((m) => show === 'all' || m.isActive)
      .filter((m) => !q || [m.medicationName, m.dosage, m.frequency].some((v) => (v ?? '').toLowerCase().includes(q)));
  }, [medications, query, show]);

  return (
    <div className="space-y-6">
      <PageHeader title={t('title')} description={t('description')} />

      <StatGrid>
        <StatCard label={t('statCurrent')} value={isLoading || error ? '—' : active.length} icon={Pill} tone="green" />
        <StatCard label={t('statStopped')} value={isLoading || error ? '—' : medications.length - active.length} icon={Pill} tone="gray" />
        <StatCard label={t('statOnRecord')} value={isLoading || error ? '—' : medications.length} icon={Pill} tone="blue" />
      </StatGrid>

      <ReadOnlyRecordNotice />

      <Section
        flush
        title={t('listTitle')}
        action={
          medications.length > 0 ? (
            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
              <div className="inline-flex rounded-lg border border-border bg-slate-50 p-0.5 text-sm" role="group" aria-label={t('showLabel')}>
                {(['active', 'all'] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    aria-pressed={show === v}
                    onClick={() => setShow(v)}
                    className={cn('min-h-10 rounded-md px-4 font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', show === v ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-800')}
                  >
                    {v === 'active' ? t('showCurrent') : t('showAll')}
                  </button>
                ))}
              </div>
              <div className="relative sm:w-56">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
                <Input aria-label={t('searchLabel')} placeholder={t('searchPlaceholder')} value={query} onChange={(e) => setQuery(e.target.value)} className="h-11 pl-9" />
              </div>
            </div>
          ) : null
        }
      >
        {isLoading ? (
          <div className="p-5"><Loading /></div>
        ) : error ? (
          <ErrorState message={errorText(error, t('loadFailed'))} onRetry={() => refetch()} />
        ) : medications.length === 0 ? (
          <Empty icon={Pill}>{t('empty')}</Empty>
        ) : filtered.length === 0 ? (
          <Empty icon={Search}>{query ? t('noMatch', { query }) : t('noCurrent')}</Empty>
        ) : (
          <ul className="divide-y divide-border">
            {filtered.map((m) => {
              const details = [m.dosage, m.frequency, routeText(t, m.route)].filter(Boolean).join(' · ');
              return (
                <li key={m.medicationId} className={cn('px-5 py-4', !m.isActive && 'bg-slate-50/60')}>
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex min-w-0 gap-3">
                        <span className={cn('grid size-10 shrink-0 place-items-center rounded-xl', m.isActive ? 'bg-violet-50 text-violet-600' : 'bg-slate-100 text-slate-400')}>
                          <Pill className="size-5" aria-hidden />
                        </span>
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className={cn('font-medium', m.isActive ? 'text-slate-900' : 'text-slate-500')}>{m.medicationName}</p>
                            <span className={cn('inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset', m.isActive ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20' : 'bg-slate-50 text-slate-500 ring-slate-500/20')}>
                              {m.isActive ? t('badgeCurrent') : t('badgeStopped')}
                            </span>
                            <RecordSource item={m} />
                          </div>
                          {details ? <p className="text-sm text-slate-600">{details}</p> : null}
                          {m.startDate || m.endDate ? (
                            <p className="text-xs text-muted-foreground">
                              {m.startDate && m.endDate
                                ? t('sinceUntil', { start: formatDate(m.startDate), end: formatDate(m.endDate) })
                                : m.startDate
                                  ? t('since', { date: formatDate(m.startDate) })
                                  : t('until', { date: formatDate(m.endDate) })}
                            </p>
                          ) : null}
                        </div>
                      </div>
                    </div>
                </li>
              );
            })}
          </ul>
        )}
      </Section>
    </div>
  );
}
