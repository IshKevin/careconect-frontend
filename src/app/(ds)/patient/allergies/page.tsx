'use client';

import { useMemo, useState } from 'react';
import { Search, ShieldAlert } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Empty, ErrorState, Loading, PageHeader, Section, errorText, formatDate } from '@/components/dashboard/common';
import { useAllergies } from '@/hooks/usePatient';
import { ReadOnlyRecordNotice } from '@/components/patient/ReadOnlyRecordNotice';
import type { AllergenType, Severity } from '@/types/patient';
import { cn } from '@/lib/utils';
import RecordSource from '@/components/patient/RecordSource';
import { useT, type TFunction } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/healthRecordAllergies';
import recordText from '@/i18n/messages/healthRecord';

// Allergies are recorded by the doctor during a consultation (ACC-6). The patient views them here; the API
// refuses patient changes (403 PATIENT_RECORD_READ_ONLY).

type Key = keyof typeof text.en;
const TYPES: { value: AllergenType; label: Key }[] = [
  { value: 'drug', label: 'typeDrug' },
  { value: 'food', label: 'typeFood' },
  { value: 'environmental', label: 'typeEnvironmental' },
  { value: 'other', label: 'typeOther' },
];
const typeText = (t: TFunction<typeof text.en>, v: AllergenType) => {
  const o = TYPES.find((x) => x.value === v);
  return o ? t(o.label) : v;
};
const SEVERITY_KEY: Record<Severity, keyof typeof recordText.en> = {
  mild: 'severityMild',
  moderate: 'severityModerate',
  severe: 'severitySevere',
  critical: 'severityCritical',
};
const severityText = (tr: TFunction<typeof recordText.en>, s: Severity) => (SEVERITY_KEY[s] ? tr(SEVERITY_KEY[s]) : s);

const SEVERITY_CLASS: Record<Severity, string> = {
  critical: 'bg-rose-100 text-rose-800 ring-rose-600/30',
  severe: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  moderate: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  mild: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
};

export default function AllergiesPage() {
  const t = useT(text);
  const tr = useT(recordText);
  const { data: allergies = [], isLoading, error, refetch } = useAllergies();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allergies;
    return allergies.filter((a) =>
      [a.allergenName, a.symptoms, a.treatmentNotes, a.reactionSeverity, a.allergenType].some((v) => (v ?? '').toLowerCase().includes(q)),
    );
  }, [allergies, query]);

  const severeCount = allergies.filter((a) => a.reactionSeverity === 'severe' || a.reactionSeverity === 'critical').length;

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('title')}
        description={t('description')}
      />

      <ReadOnlyRecordNotice />

      <Section
        flush
        title={t('listTitle')}
        description={isLoading || error ? undefined : severeCount ? t('countRecordedSevere', { count: allergies.length, severe: severeCount }) : t('countRecorded', { count: allergies.length })}
        action={
          allergies.length > 0 ? (
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
              <Input aria-label={t('searchLabel')} placeholder={t('searchPlaceholder')} value={query} onChange={(e) => setQuery(e.target.value)} className="h-11 pl-9" />
            </div>
          ) : null
        }
      >
        {isLoading ? (
          <div className="p-5"><Loading /></div>
        ) : error ? (
          <ErrorState message={errorText(error, t('loadFailed'))} onRetry={() => refetch()} />
        ) : allergies.length === 0 ? (
          <Empty icon={ShieldAlert}>{t('empty')}</Empty>
        ) : filtered.length === 0 ? (
          <Empty icon={Search}>{t('noMatch', { query })}</Empty>
        ) : (
          <ul className="divide-y divide-border">
            {filtered.map((a) => {
              const severity = a.reactionSeverity ?? 'mild';
              return (
                <li key={a.allergyId} className="px-5 py-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-medium text-slate-900">{a.allergenName}</p>
                          <span className={cn('inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset', SEVERITY_CLASS[severity])}>{severityText(tr, severity)}</span>
                          <span className="text-xs text-muted-foreground">{typeText(t, a.allergenType)}</span>
                          <RecordSource item={a} />
                        </div>
                        {a.symptoms ? <p className="text-sm text-slate-600">{t('reactionText', { reaction: a.symptoms })}</p> : null}
                        {a.treatmentNotes ? <p className="text-sm text-slate-600">{a.treatmentNotes}</p> : null}
                        {a.createdAt ? <p className="text-xs text-muted-foreground">{t('addedOn', { date: formatDate(a.createdAt) })}</p> : null}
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
