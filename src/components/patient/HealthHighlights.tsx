'use client';

import Link from 'next/link';
import { Activity, ClipboardCheck, TriangleAlert } from 'lucide-react';
import { Empty, ErrorState, Loading, Section, formatDate } from '@/components/dashboard/common';
import { useCarePlans, useMeasurements } from '@/hooks/usePatientHealth';
import { useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/healthHighlights';
import measurementText from '@/i18n/messages/measurements';

type MKey = keyof typeof measurementText.en;
const TYPE_KEY: Record<string, MKey> = {
  blood_pressure: 'typeBloodPressure',
  heart_rate: 'typeHeartRate',
  temperature: 'typeTemperature',
  oxygen_saturation: 'typeOxygenSaturation',
  blood_glucose: 'typeBloodGlucose',
  respiratory_rate: 'typeRespiratoryRate',
  weight: 'typeWeight',
  height: 'typeHeight',
};
const FLAG_KEY: Record<string, MKey> = {
  normal: 'flagNormal',
  low: 'flagLow',
  high: 'flagHigh',
  urgent: 'flagUrgent',
  unassessed: 'flagUnassessed',
};

// PB01: the dashboard's health part: readings outside the usual range in the last 14 days, and the
// patient's active care plans, straight from the server.

const RECENT_MS = 14 * 86_400_000;
const linkClass =
  'inline-flex min-h-11 items-center rounded-lg px-2 text-sm font-medium text-brand-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

export default function HealthHighlights() {
  const t = useT(text);
  const tm = useT(measurementText);
  const { data: readings, isLoading: loadingReadings, error: readingsError, refetch: refetchReadings } = useMeasurements();
  const { data: plans, isLoading: loadingPlans, error: plansError, refetch: refetchPlans } = useCarePlans();
  const flagged = (readings ?? []).filter((r) => r.flag !== 'normal' && Date.now() - new Date(r.measuredAt).getTime() < RECENT_MS).slice(0, 4);
  const active = (plans ?? []).filter((p) => p.status === 'active').slice(0, 3);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Section
        title={t('readingsTitle')}
        description={t('readingsDescription')}
        action={<Link className={linkClass} href="/patient/measurements">{t('allReadings')}</Link>}
      >
        {loadingReadings ? (
          <Loading rows={2} />
        ) : readingsError && !readings ? (
          <ErrorState error={readingsError} onRetry={() => refetchReadings()} />
        ) : !flagged.length ? (
          <Empty icon={Activity}>{t('readingsEmpty')}</Empty>
        ) : (
          <ul className="space-y-2">
            {flagged.map((r) => (
              <li key={r.measurementId} className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2 text-sm">
                <span className="flex items-center gap-2">
                  <TriangleAlert className={r.flag === 'urgent' ? 'size-4 text-rose-600' : 'size-4 text-amber-600'} aria-hidden />
                  <span>
                    <span className="font-medium text-slate-900">
                      {t('readingLine', {
                        type: TYPE_KEY[r.type] ? tm(TYPE_KEY[r.type]) : r.label,
                        value: `${r.value}${r.value2 !== null ? `/${r.value2}` : ''}`,
                        unit: r.unit,
                      })}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {t('readingMeta', { date: formatDate(r.measuredAt), flag: FLAG_KEY[r.flag] ? tm(FLAG_KEY[r.flag]) : r.flag })}
                    </span>
                  </span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </Section>
      <Section title={t('carePlans')} action={<Link className={linkClass} href="/patient/care-plans">{t('openCarePlans')}</Link>}>
        {loadingPlans ? (
          <Loading rows={2} />
        ) : plansError && !plans ? (
          <ErrorState error={plansError} onRetry={() => refetchPlans()} />
        ) : !active.length ? (
          <Empty icon={ClipboardCheck}>{t('carePlansEmpty')}</Empty>
        ) : (
          <ul className="space-y-2">
            {active.map((p) => (
              <li key={p.planId} className="rounded-xl border border-border px-3 py-2 text-sm">
                <p className="font-medium text-slate-900">{p.title}</p>
                <p className="text-xs text-muted-foreground">
                  {[p.goals[0] ?? t('seeInstructions'), p.reviewDate ? t('reviewOn', { date: formatDate(p.reviewDate) }) : null].filter(Boolean).join(' · ')}
                </p>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
}
