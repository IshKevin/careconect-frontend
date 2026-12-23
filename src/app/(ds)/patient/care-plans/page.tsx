'use client';

import { useState } from 'react';
import { ClipboardCheck, History } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Empty, ErrorState, Loading, PageHeader, Section, StatusBadge, formatDate } from '@/components/dashboard/common';
import { useCarePlanVersions, useCarePlans } from '@/hooks/usePatientHealth';
import type { CarePlan } from '@/types/patient-health';
import { useT } from '@/i18n/I18nProvider';
import common from '@/i18n/messages/common';
import text from '@/i18n/messages/careRecords';

// PB08: what is shown is the current version your doctor approved, with its version number,
// who approved it and when. Earlier versions are kept and can be opened.

function Versions({ planId }: { planId: string }) {
  const t = useT(text);
  const { data, isLoading, error, refetch } = useCarePlanVersions(planId);
  if (isLoading) return <Loading rows={2} />;
  if (error) return <ErrorState error={error} onRetry={() => refetch()} />;
  return (
    <ol className="space-y-3 border-l-2 border-slate-200 pl-4">
      {data?.map((v) => (
        <li key={v.version} className="text-sm">
          <p className="font-medium text-slate-900">{t('versionLine', { version: v.version, date: formatDate(v.approvedAt) })}</p>
          {v.changeNote ? <p className="text-muted-foreground">{t('versionChange', { note: v.changeNote })}</p> : null}
          <p className="mt-1 whitespace-pre-line text-slate-700">{v.instructions}</p>
        </li>
      ))}
    </ol>
  );
}

export default function CarePlansPage() {
  const t = useT(text);
  const tc = useT(common);
  const { data: plans, isLoading, error, refetch } = useCarePlans();
  const [open, setOpen] = useState<string | null>(null);
  const active = plans?.filter((p) => p.status === 'active') ?? [];
  const closed = plans?.filter((p) => p.status !== 'active') ?? [];

  const doctorName = (p: CarePlan) => (p.doctorFirstName ? tc('doctorName', { name: `${p.doctorFirstName} ${p.doctorLastName ?? ''}`.trim() }) : t('yourDoctor'));

  const render = (p: CarePlan) => (
    <Section
      key={p.planId}
      title={p.title}
      description={
        p.doctorSpecialty
          ? t('planMetaSpecialty', { doctor: doctorName(p), specialty: p.doctorSpecialty, version: p.version, date: formatDate(p.approvedAt) })
          : t('planMeta', { doctor: doctorName(p), version: p.version, date: formatDate(p.approvedAt) })
      }
      action={<StatusBadge value={p.status} />}
    >
      <div className="space-y-4 text-sm">
        {p.goals.length ? (
          <div>
            <h4 className="font-medium text-slate-900">{t('goals')}</h4>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-slate-700">{p.goals.map((g) => <li key={g}>{g}</li>)}</ul>
          </div>
        ) : null}
        <div>
          <h4 className="font-medium text-slate-900">{t('instructions')}</h4>
          <p className="mt-1 whitespace-pre-line text-slate-700">{p.instructions}</p>
        </div>
        {p.reviewDate ? <p className="text-muted-foreground">{t('nextReview', { date: formatDate(p.reviewDate) })}</p> : null}
        {p.version > 1 ? (
          <div>
            <Button
              variant="outline"
              className="h-11"
              aria-expanded={open === p.planId}
              onClick={() => setOpen(open === p.planId ? null : p.planId)}
            >
              <History className="size-4" aria-hidden /> {open === p.planId ? t('hideVersions') : t('showVersions')}
            </Button>
            {open === p.planId ? <div className="mt-3"><Versions planId={p.planId} /></div> : null}
          </div>
        ) : null}
      </div>
    </Section>
  );

  return (
    <div className="space-y-6">
      <PageHeader title={t('plansTitle')} description={t('plansDescription')} />
      {isLoading ? (
        <Loading rows={3} />
      ) : error ? (
        <Section title={t('plansTitle')}><ErrorState error={error} onRetry={() => refetch()} /></Section>
      ) : !plans?.length ? (
        <Section title={t('plansEmptyTitle')}><Empty icon={ClipboardCheck}>{t('plansEmpty')}</Empty></Section>
      ) : (
        <>
          {active.map(render)}
          {closed.length ? <h3 className="pt-2 text-sm font-semibold text-slate-500">{t('finishedPlans')}</h3> : null}
          {closed.map(render)}
        </>
      )}
    </div>
  );
}
