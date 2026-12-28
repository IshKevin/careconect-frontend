'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { CalendarPlus, FileText, Stethoscope } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ErrorState, Hero, Loading, Section } from '@/components/dashboard/common';
import { AiChip } from '@/components/ai/AiChip';
import { RequestStatus } from '@/components/patient/IsanoStatus';
import { PlanNotice } from '@/components/patient/PlanNotice';
import { useMyTreatmentRequest } from '@/hooks/useIsano';
import { cn } from '@/lib/utils';
import { formatDateTime } from '@/i18n/format';
import { useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/isano';

// One treatment request (from a talk with Isano or a video check). Isano prepares; the doctor checks
// the engine's plan, changes it if needed and signs. No medicine is named here before that: after
// signing, the medicines are on the prescription. Answering a doctor happens in the mobile app.

export default function TreatmentRequestPage() {
  const t = useT(text);
  const { requestId } = useParams<{ requestId: string }>();
  const request = useMyTreatmentRequest(requestId);
  const r = request.data;
  return (
    <div className="space-y-6">
      {request.isLoading ? <Loading rows={3} /> : null}
      {request.isError ? <ErrorState error={request.error} message={t('requestFailed')} onRetry={() => void request.refetch()} /> : null}
      {r ? (
        <>
          <Hero
            icon={Stethoscope}
            eyebrow={t('sentOn', { date: formatDateTime(r.createdAt) })}
            title={t('requestTitle')}
            description={r.doctor?.name ? t('doctor', { name: r.doctor.name }) : undefined}
            actions={<Link href="/patient/isano" className="text-sm font-semibold text-white underline-offset-4 hover:underline">{t('backToIsano')}</Link>}
          />
          <div className="flex flex-wrap items-center gap-2">
            <RequestStatus status={r.status} />
          </div>
          <PlanNotice request={r} />

          {r.decision ? (
            <Section title={t('decisionTitle')}>
              <div className="space-y-3">
                <p className="text-xs text-muted-foreground">{formatDateTime(r.decision.at)}</p>
                {r.decision.note ? <p className="whitespace-pre-wrap text-sm text-slate-800">{r.decision.note}</p> : null}
                <div className="flex flex-wrap gap-2">
                  {r.decision.prescriptionId && r.status === 'prescribed' ? (
                    <Button asChild className="h-11">
                      <Link href="/patient/prescriptions"><FileText aria-hidden /> {t('openPrescription')}</Link>
                    </Button>
                  ) : null}
                  {r.status === 'visit_booked' ? (
                    <Button asChild className="h-11">
                      <Link href="/patient/search"><CalendarPlus aria-hidden /> {t('bookVisit')}</Link>
                    </Button>
                  ) : null}
                </div>
              </div>
            </Section>
          ) : null}

          {r.thread.length ? (
            <Section title={t('threadTitle')} description={r.status === 'waiting_for_patient' ? t('answerInApp') : undefined}>
              <ul className="space-y-2">
                {r.thread.map((m, i) => (
                  <li
                    key={`${m.at}-${i}`}
                    className={cn('max-w-[85%] rounded-2xl px-4 py-2.5 text-sm', m.from === 'patient' ? 'ml-auto bg-brand-50 text-brand-950' : 'bg-muted text-foreground')}
                  >
                    <p className="text-xs text-muted-foreground">{`${m.from === 'patient' ? t('you') : (r.doctor?.name ?? t('theDoctor'))} · ${formatDateTime(m.at)}`}</p>
                    <p className="whitespace-pre-wrap">{m.text}</p>
                  </li>
                ))}
              </ul>
            </Section>
          ) : null}

          <Section title={t('whatSent')}>
            <div className="space-y-2">
              {r.summary.ai ? <AiChip /> : null}
              <p className="whitespace-pre-wrap text-sm text-slate-800">{r.summary.text}</p>
              {r.summary.symptoms.length ? (
                <ul className="flex flex-wrap gap-1.5">
                  {r.summary.symptoms.map((s) => (
                    <li key={s.label} className="rounded-full bg-muted px-2.5 py-0.5 text-xs text-foreground">{s.label}</li>
                  ))}
                </ul>
              ) : null}
              {r.patientNote ? <p className="text-sm text-slate-700"><span className="font-medium">{t('yourNote')}</span> {r.patientNote}</p> : null}
            </div>
          </Section>
        </>
      ) : null}
    </div>
  );
}
