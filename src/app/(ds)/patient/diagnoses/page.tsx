'use client';

import { Stethoscope } from 'lucide-react';
import { Empty, ErrorState, Loading, PageHeader, Section, StatusBadge } from '@/components/dashboard/common';
import { when } from '@/components/clinical/shared';
import { useMyAssessments } from '@/hooks/useClinical';
import { useI18n, useT } from '@/i18n/I18nProvider';
import common from '@/i18n/messages/common';
import text from '@/i18n/messages/careRecords';

// CL10/CL11: what doctors concluded and planned, latest version only. A provisional diagnosis is a
// working idea the doctor may still change; it is marked clearly. Diagnoses and plans are written by
// the doctors and shown as they wrote them.

export default function MyDiagnosesPage() {
  const t = useT(text);
  const tc = useT(common);
  const { lang } = useI18n();
  const { data, isLoading, error, refetch } = useMyAssessments();
  return (
    <div className="space-y-6">
      <PageHeader title={t('dxTitle')} description={t('dxDescription')} />
      <Section title={t('dxSection')}>
        {isLoading ? (
          <Loading rows={2} />
        ) : error ? (
          <ErrorState error={error} onRetry={() => refetch()} />
        ) : !data?.length ? (
          <Empty icon={Stethoscope}>{t('dxEmpty')}</Empty>
        ) : (
          <>
            {lang !== 'en' ? <p className="mb-3 text-xs text-muted-foreground">{tc('onlyInEnglish')}</p> : null}
            <ul className="divide-y divide-border text-sm">
              {data.map((a) => (
                <li key={a.assessmentId} className="space-y-2 py-3 first:pt-0 last:pb-0">
                  <p className="text-xs text-muted-foreground">
                    {a.doctor ?? t('yourDoctor')} · {when(a.createdAt)}{a.amended ? <> · {t('dxUpdated')}</> : null}
                  </p>
                  {a.diagnoses.length ? (
                    <ul className="space-y-1">
                      {a.diagnoses.map((d, i) => (
                        <li key={i} className="flex flex-wrap items-center gap-2">
                          <span className="font-medium text-slate-900">{d.label}</span>
                          <StatusBadge value={d.certainty} />
                          {d.certainty === 'provisional' ? <span className="text-xs text-amber-800">{t('dxProvisional')}</span> : null}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-muted-foreground">{t('dxNone')}</p>
                  )}
                  {a.plan ? <p className="whitespace-pre-wrap text-slate-700"><span className="font-medium">{t('dxPlan')} </span>{a.plan}</p> : null}
                </li>
              ))}
            </ul>
          </>
        )}
      </Section>
    </div>
  );
}
